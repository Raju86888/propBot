import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Property } from '../types';
import { formatINR } from '../lib/format';
import { buyerPath } from '../lib/share';

interface Props {
  property: Property;
  onShare: (p: Property) => void;
  onEdit: (p: Property) => void;
  onDelete: (id: string) => void;
}

const base = 'min-h-[44px] px-3 rounded-lg text-sm font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500';
const outline = `${base} border-slate-200 bg-white text-slate-800 hover:bg-slate-100`;
const primary = `${base} border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700`;
const danger = `${base} border-red-600 bg-red-600 text-white hover:bg-red-700`;
const dangerOutline = `${base} border-slate-200 bg-white text-red-600 hover:bg-red-50`;

export default function PropertyCard({ property: p, onShare, onEdit, onDelete }: Props) {
  const [confirming, setConfirming] = useState(false);

  return (
    <li className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold truncate">{p.title}</h2>
          <p className="text-sm text-slate-500">
            {p.bhk} BHK · {p.carpetAreaSqFt} sq ft · {p.locality}, {p.city}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="font-bold text-indigo-600">{formatINR(p.priceInINR)}</p>
          <p className="text-xs text-slate-400">{new Date(p.createdAt).toLocaleDateString('en-GB')}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        <button className={primary} onClick={() => onShare(p)}>
          Share / QR
        </button>
        <Link to={buyerPath(p, { preview: true })} className={`${outline} flex items-center`}>Open buyer view</Link>
        <button className={outline} onClick={() => onEdit(p)}>Edit</button>
        {confirming ? (
          <>
            <button
              className={danger}
              onClick={() => onDelete(p.id)}
            >
              Confirm delete
            </button>
            <button className={outline} onClick={() => setConfirming(false)}>Cancel</button>
          </>
        ) : (
          <button className={dangerOutline} onClick={() => setConfirming(true)}>Delete</button>
        )}
      </div>
    </li>
  );
}
