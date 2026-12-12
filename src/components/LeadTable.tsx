import type { Lead, Property } from '../types';
import { formatDateTime, formatINRFull } from '../lib/format';

interface Props {
  leads: Lead[];
  properties: Property[];
  onDelete: (id: string) => void;
}

const btn = 'min-h-[44px] px-3 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-800 flex items-center transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500';

export default function LeadTable({ leads, properties, onDelete }: Props) {
  if (leads.length === 0) {
    return (
      <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-500">
        No leads yet. They appear here when a buyer wants to negotiate or book a visit.
      </div>
    );
  }
  return (
    <ul className="space-y-3">
      {leads.map((l) => {
        const title = properties.find((p) => p.id === l.propertyId)?.title ?? '(deleted property)';
        const wa = `https://wa.me/91${l.buyerPhone}?text=${encodeURIComponent(`Hi ${l.buyerName}, regarding "${title}"`)}`;
        return (
          <li key={l.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold">{l.buyerName}</p>
                <a href={`tel:${l.buyerPhone}`} className="text-indigo-600 text-sm">{l.buyerPhone}</a>
              </div>
              <span className={`self-start text-xs font-medium px-2 py-1 rounded-full ${
                l.intent === 'negotiate' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {l.intent === 'negotiate' ? 'Negotiate' : 'Visit'}
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-2 truncate">{title}</p>
            <p className="text-sm text-slate-600">
              Visit: {formatDateTime(l.preferredVisitTime)}
              {l.budgetOffer ? ` · Offer: ${formatINRFull(l.budgetOffer)}` : ''}
            </p>
            <p className="text-xs text-slate-400">Received {formatDateTime(l.createdAt)}</p>
            <div className="flex gap-2 mt-3">
              <a href={`tel:${l.buyerPhone}`} className={btn}>Call</a>
              <a href={wa} target="_blank" rel="noreferrer" className={btn}>WhatsApp</a>
              <button onClick={() => onDelete(l.id)} className={`${btn} !text-red-600 hover:!bg-red-50 ml-auto`}>Delete</button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
