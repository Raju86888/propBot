import type { Lead, Property } from '../types';
import { formatDateTime, formatINRFull } from '../lib/format';
import LeadNote from './LeadNote';

interface Props {
  leads: Lead[];
  properties: Property[];
  onDelete: (id: string) => void;
  onToggleCalled: (id: string, called: boolean) => void;
  onSaveNote: (id: string, note: string) => void;
  emptyText?: string;
}

const LABEL = { negotiate: 'Negotiate', callback: 'Callback', visit: 'Visit', enquiry: 'Enquiry' } as const;

const base = 'min-h-[44px] px-3 rounded-lg text-sm font-medium border flex items-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500';
const outline = `${base} border-slate-200 bg-white text-slate-800 hover:bg-slate-100`;
const primary = `${base} border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700`;
const success = `${base} border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700`;
const dangerOutline = `${base} border-slate-200 bg-white text-red-600 hover:bg-red-50`;

export default function LeadTable({ leads, properties, onDelete, onToggleCalled, onSaveNote, emptyText }: Props) {
  if (leads.length === 0) {
    return (
      <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-500">
        {emptyText ?? 'No leads yet. They appear here when a buyer wants to negotiate, book a visit or asks for a call.'}
      </div>
    );
  }
  return (
    <ul className="space-y-3">
      {leads.map((l) => {
        const title = properties.find((p) => p.id === l.propertyId)?.title ?? '(deleted property)';
        const wa = `https://wa.me/91${l.buyerPhone}?text=${encodeURIComponent(`Hi ${l.buyerName}, regarding "${title}"`)}`;
        return (
          <li
            key={l.id}
            className={`rounded-xl border p-4 shadow-sm ${l.calledAt ? 'bg-slate-50 border-slate-200 opacity-80' : 'bg-white border-slate-200'}`}
          >
            <div className="flex justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold">
                  {l.buyerName}
                  {l.isSample && <span className="ml-2 align-middle text-[10px] font-medium uppercase tracking-wide bg-slate-200 text-slate-600 rounded px-1.5 py-0.5">Sample</span>}
                </p>
                <a href={`tel:${l.buyerPhone}`} className="text-indigo-600 text-sm">{l.buyerPhone}</a>
              </div>
              <span className={`self-start text-xs font-medium px-2 py-1 rounded-full ${
                l.intent === 'negotiate'
                  ? 'bg-amber-100 text-amber-800'
                  : l.intent === 'callback'
                    ? 'bg-sky-100 text-sky-800'
                    : l.intent === 'enquiry'
                      ? 'bg-slate-200 text-slate-700'
                      : 'bg-emerald-100 text-emerald-800'
              }`}>
                {LABEL[l.intent]}
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-2 truncate">{title}</p>
            <p className="text-sm text-slate-600">
              {l.intent === 'enquiry'
                ? 'Opened the chat'
                : `${l.intent === 'callback' ? 'Call at' : 'Visit'}: ${l.preferredVisitTime ? formatDateTime(l.preferredVisitTime) : 'Any time'}`}
              {l.budgetOffer ? ` · Offer: ${formatINRFull(l.budgetOffer)}` : ''}
            </p>
            <p className="text-xs text-slate-400">Received {formatDateTime(l.createdAt)}</p>
            {l.calledAt && <p className="text-xs text-emerald-700 font-medium">Called {formatDateTime(l.calledAt)}</p>}
            <LeadNote key={`${l.id}:${l.note ?? ''}`} note={l.note} onSave={(n) => onSaveNote(l.id, n)} />
            <div className="flex gap-2 mt-3">
              <a href={`tel:${l.buyerPhone}`} className={outline}>Call</a>
              <a href={wa} target="_blank" rel="noreferrer" className={outline}>WhatsApp</a>
              <button
                onClick={() => onToggleCalled(l.id, !l.calledAt)}
                aria-pressed={!!l.calledAt}
                className={l.calledAt
                  ? success
                  : primary}
              >
                {l.calledAt ? '✓ Called' : 'Mark as called'}
              </button>
              <button onClick={() => onDelete(l.id)} className={`${dangerOutline} ml-auto`}>Delete</button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
