import type { Property } from '../types';
import { formatINR } from '../lib/format';

export default function PropertyHeader({ property: p }: { property: Property }) {
  return (
    <header className="sticky top-0 z-10 bg-indigo-600 text-white px-4 py-3">
      <div className="flex justify-between items-start gap-3">
        <h1 className="font-semibold leading-tight">{p.title}</h1>
        <span className="font-bold shrink-0">{formatINR(p.priceInINR)}</span>
      </div>
      <p className="text-sm text-indigo-100">
        {p.bhk} BHK · {p.carpetAreaSqFt} sq ft · {p.locality}
      </p>
    </header>
  );
}
