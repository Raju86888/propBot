import { useState } from 'react';
import type { LeadIntent } from '../lib/intent';

export interface LeadFormValues {
  buyerName: string;
  buyerPhone: string;
  preferredVisitTime: string;
  budgetOffer?: number;
}

interface Props {
  intent: LeadIntent;
  initialName?: string;
  initialPhone?: string;
  onSubmit: (v: LeadFormValues) => void;
}

const input = 'w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500';

function nowLocal(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export default function LeadForm({ intent, initialName = '', initialPhone = '', onSubmit }: Props) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [time, setTime] = useState('');
  const [offer, setOffer] = useState('');
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);

  const errors = {
    name: name.trim().length < 2 ? 'Enter your name (min 2 characters)' : '',
    phone: /^[6-9]\d{9}$/.test(phone) ? '' : 'Enter a valid 10-digit mobile number',
    time:
      !time
        ? intent === 'callback' ? '' : 'Pick a preferred visit time'
        : new Date(time).getTime() < Date.now() - 60_000 ? 'Pick a future time' : '',
    offer: offer && !(Number(offer) > 0) ? 'Enter a valid amount' : '',
  };
  const valid = !Object.values(errors).some(Boolean);
  const show = (k: keyof typeof errors) => (touched ? errors[k] : '');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!valid || done) return;
    setDone(true); // blocks double-submit
    onSubmit({
      buyerName: name.trim(),
      buyerPhone: phone,
      preferredVisitTime: time,
      budgetOffer: intent === 'negotiate' && offer ? Math.round(Number(offer)) : undefined,
    });
  }

  return (
    <form onSubmit={submit} noValidate className="bg-white border border-indigo-200 rounded-2xl p-4 space-y-3">
      <p className="font-medium">{intent === 'negotiate' ? 'Share your offer' : intent === 'callback' ? 'Request a call from the seller' : 'Book a site visit'}</p>
      <label className="block">
        <span className="text-sm text-slate-700">Your name</span>
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        {show('name') && <span className="text-xs text-red-600">{show('name')}</span>}
      </label>
      <label className="block">
        <span className="text-sm text-slate-700">Mobile number</span>
        <input
          className={input} type="tel" inputMode="numeric" maxLength={10} autoComplete="tel"
          value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
        />
        {show('phone') && <span className="text-xs text-red-600">{show('phone')}</span>}
      </label>
      <label className="block">
        <span className="text-sm text-slate-700">{intent === 'callback' ? 'Best time to call (optional)' : 'Preferred visit time'}</span>
        <input className={input} type="datetime-local" min={nowLocal()} value={time} onChange={(e) => setTime(e.target.value)} />
        {show('time') && <span className="text-xs text-red-600">{show('time')}</span>}
      </label>
      {intent === 'negotiate' && (
        <label className="block">
          <span className="text-sm text-slate-700">Your offer in ₹ (optional)</span>
          <input className={input} type="number" inputMode="numeric" min={1} value={offer} onChange={(e) => setOffer(e.target.value)} />
          {show('offer') && <span className="text-xs text-red-600">{show('offer')}</span>}
        </label>
      )}
      <button
        type="submit"
        disabled={done}
        className="w-full min-h-[44px] rounded-lg bg-indigo-600 text-white font-medium disabled:opacity-40"
      >
        Submit
      </button>
    </form>
  );
}
