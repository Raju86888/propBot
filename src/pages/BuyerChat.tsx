import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { nanoid } from 'nanoid';
import type { ChatMessage, Intent, Lead, Profile, Property } from '../types';
import { getChat, getProperty, saveChat, saveLead } from '../lib/storage';
import { askAssistant, isLLMAvailable } from '../lib/ai';
import { formatDateTime, formatINRFull } from '../lib/format';
import { decodeProperty } from '../lib/share';
import { GREETING_REPLY, REFUSAL, answerFor, notesAnswer, welcomeMessage, type Chip } from '../lib/faq';
import { GREETING, classifyIntent, type LeadIntent } from '../lib/intent';
import { logEvent } from '../lib/analytics';
import PropertyHeader from '../components/PropertyHeader';
import CallbackBar from '../components/CallbackBar';
import BuyerLogin from '../components/BuyerLogin';
import { getBuyer, isSellerPreview, recordEnquiry, saveBuyer } from '../lib/auth';
import ChatBubble from '../components/ChatBubble';
import FaqChips from '../components/FaqChips';
import ChatInput from '../components/ChatInput';
import LeadForm, { type LeadFormValues } from '../components/LeadForm';

const msg = (role: ChatMessage['role'], content: string, detectedIntent: Intent): ChatMessage => ({
  id: nanoid(),
  role,
  content,
  timestamp: new Date().toISOString(),
  detectedIntent,
});

export default function BuyerChat() {
  const { propertyId = '' } = useParams();
  const [params] = useSearchParams();
  const d = params.get('d');

  // localStorage first, else the ?d= payload (spec §1 / §3.2 step 1)
  const property: Property | null = useMemo(
    () => getProperty(propertyId) ?? (d ? decodeProperty(d) : null),
    [propertyId, d],
  );
  const preview = params.get('preview') === '1' && isSellerPreview(propertyId);
  const [buyer, setBuyer] = useState<Profile | null>(getBuyer);

  // Every signed-in buyer who opens a property becomes an enquiry lead (once per property + mobile).
  useEffect(() => {
    if (property && buyer && !preview) recordEnquiry(property.id, buyer);
  }, [property, buyer, preview]);

  if (!property) {
    return (
      <main className="h-full flex items-center justify-center p-8 text-center">
        <div>
          <h1 className="text-xl font-semibold mb-1">Property not found</h1>
          <p className="text-slate-500">This link may be incomplete. Ask the seller to share it again.</p>
        </div>
      </main>
    );
  }
  if (!buyer && !preview) {
    return (
      <BuyerLogin
        property={property}
        onDone={(p) => {
          saveBuyer(p);
          setBuyer(p);
        }}
      />
    );
  }
  return <Chat property={property} buyer={preview ? null : buyer} preview={preview} />;
}

function Chat({ property, buyer, preview }: { property: Property; buyer: Profile | null; preview: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = getChat(property.id);
    return saved.length ? saved : [msg('assistant', welcomeMessage(property), 'general')];
  });
  const bottomRef = useRef<HTMLDivElement>(null);
  const [typing, setTyping] = useState(false);
  const [card, setCard] = useState<
    { mode: 'form'; intent: LeadIntent } | { mode: 'done'; lead: Lead } | null
  >(null);
  // Session-only: leads already captured, keyed by phone+intent, and intents done.
  const captured = useRef(new Map<string, Lead>());
  const doneIntents = useRef(new Set<LeadIntent>());

  useEffect(() => {
    saveChat(property.id, messages);
  }, [messages, property.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, card]);

  const push = (...m: ChatMessage[]) => setMessages((prev) => [...prev, ...m]);

  function startLeadCapture(intent: LeadIntent, userText?: ChatMessage) {
    const user = userText ? [userText] : [];
    if (doneIntents.current.has(intent)) {
      return push(...user, msg('assistant', 'Your details are already with the seller. They will contact you soon.', intent));
    }
    if (card?.mode === 'form' && card.intent === intent) return push(...user);
    push(
      ...user,
      msg(
        'assistant',
        intent === 'negotiate'
          ? "Happy to pass your offer to the seller. I'll need a few details first."
          : intent === 'callback'
            ? "Sure! Share your number and the seller will call you back. You don't need to wait here."
            : "Happy to arrange a site visit. I'll need a few details first.",
        intent,
      ),
    );
    setCard({ mode: 'form', intent });
  }

  function submitLead(intent: LeadIntent, v: LeadFormValues) {
    const key = `${v.buyerPhone}:${intent}`;
    let lead = captured.current.get(key);
    if (!lead) {
      lead = { id: nanoid(), propertyId: property.id, intent, createdAt: new Date().toISOString(), ...v };
      saveLead(lead);
      captured.current.set(key, lead);
    }
    doneIntents.current.add(intent);
    push(
      msg(
        'assistant',
        lead.intent === 'callback'
          ? `Thanks ${lead.buyerName}! The seller will call you on ${lead.buyerPhone}${
              lead.preferredVisitTime ? ` around ${formatDateTime(lead.preferredVisitTime)}` : ' as soon as they are free'
            }.`
          : `Thanks ${lead.buyerName}! The seller will contact you on ${lead.buyerPhone} about ${formatDateTime(lead.preferredVisitTime)}.`,
        intent,
      ),
    );
    setCard({ mode: 'done', lead });
  }

  function whatsappUrl(lead: Lead): string {
    const text = [
      `Hi, I'm ${lead.buyerName} (${lead.buyerPhone}) interested in "${property.title}".`,
      lead.intent === 'negotiate'
        ? 'I would like to negotiate.'
        : lead.intent === 'callback'
          ? 'Please call me back.'
          : 'I would like to visit.',
      lead.budgetOffer ? `My offer: ${formatINRFull(lead.budgetOffer)}.` : '',
      lead.preferredVisitTime ? `Preferred time: ${formatDateTime(lead.preferredVisitTime)}.` : '',
    ].filter(Boolean).join(' ');
    return `https://wa.me/91${property.sellerPhone}?text=${encodeURIComponent(text)}`;
  }

  function handleChip(chip: Chip) {
    const userMsg = msg('user', chip.label, chip.intent);
    logEvent(property.id, chip.intent, 'chip');
    if (chip.kind === 'lead') return startLeadCapture(chip.intent as LeadIntent, userMsg);
    const text = chip.kind === 'notes' ? notesAnswer(property) : answerFor(chip.intent, property) ?? REFUSAL;
    push(userMsg, msg('assistant', text, chip.intent));
  }

  async function handleSend(text: string) {
    const intent = classifyIntent(text);
    const userMsg = msg('user', text, intent);
    logEvent(property.id, intent, 'typed');

    if (intent === 'negotiate' || intent === 'visit' || intent === 'callback') return startLeadCapture(intent, userMsg);

    const fact = answerFor(intent, property);
    if (fact) return push(userMsg, msg('assistant', fact, intent));
    if (GREETING.test(text) && intent === 'general') {
      return push(userMsg, msg('assistant', GREETING_REPLY, 'general'));
    }
    // Free-form question: ask the LLM if configured; any failure falls back to the refusal.
    push(userMsg);
    if (!isLLMAvailable()) return push(msg('assistant', REFUSAL, intent));
    setTyping(true);
    try {
      const r = await askAssistant(property, messages, text);
      push(msg('assistant', r.reply, intent));
    } catch {
      push(msg('assistant', REFUSAL, intent));
    } finally {
      setTyping(false);
    }
  }

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {preview && (
        <p className="bg-amber-100 text-amber-900 text-xs text-center py-1">
          Seller preview. Buyer sign-in is skipped and nothing is recorded as an enquiry.
        </p>
      )}
      <PropertyHeader property={property} />
      <CallbackBar onRequest={() => startLeadCapture('callback')} />
      <main className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((m, i) => (
          <ChatBubble
            key={m.id}
            message={m}
            onBookVisit={i === messages.length - 1 && !card ? () => startLeadCapture('visit') : undefined}
          />
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-2 text-slate-400">Typing…</div>
          </div>
        )}
        {card?.mode === 'form' && (
          <LeadForm key={card.intent} intent={card.intent} initialName={buyer?.name} initialPhone={buyer?.phone} onSubmit={(v) => submitLead((card as { intent: LeadIntent }).intent, v)} />
        )}
        {card?.mode === 'done' && property.sellerPhone && (
          <a
            href={whatsappUrl(card.lead)}
            target="_blank"
            rel="noreferrer"
            className="block text-center min-h-[44px] leading-[44px] rounded-lg bg-green-600 text-white font-medium"
          >
            Send details on WhatsApp
          </a>
        )}
        <div ref={bottomRef} />
      </main>
      <FaqChips property={property} onSelect={handleChip} />
      <ChatInput onSend={handleSend} />
    </div>
  );
}
