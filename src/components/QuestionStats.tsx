import type { AnalyticsEvent } from '../types';
import { FACT_INTENTS } from '../lib/analytics';

const LABELS: Record<string, string> = {
  price: 'Price', area: 'Carpet area', bhk: 'BHK', floor: 'Floor', facing: 'Facing',
  parking: 'Parking', water: 'Water supply', location: 'Location', amenities: 'Amenities',
};

export default function QuestionStats({ events }: { events: AnalyticsEvent[] }) {
  const counts = FACT_INTENTS.map((i) => ({ intent: i, n: events.filter((e) => e.intent === i).length }))
    .filter((c) => c.n > 0)
    .sort((a, b) => b.n - a.n);
  const total = counts.reduce((s, c) => s + c.n, 0);
  const max = counts[0]?.n ?? 1;

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4">
      <h2 className="font-semibold mb-1">Repetitive questions</h2>
      {total === 0 ? (
        <p className="text-sm text-slate-500">No buyer questions yet. Share your QR code to get started.</p>
      ) : (
        <>
          <p className="text-2xl font-bold text-indigo-600">{total}</p>
          <p className="text-sm text-slate-600">questions answered automatically</p>
          <p className="text-xs text-slate-400 mb-3">Estimated calls saved: {total} (estimate)</p>
          <ul className="space-y-2">
            {counts.map((c) => (
              <li key={c.intent} className="text-sm">
                <div className="flex justify-between"><span>{LABELS[c.intent]}</span><span className="font-medium">{c.n}</span></div>
                <div className="h-2 rounded bg-slate-100">
                  <div className="h-2 rounded bg-indigo-500" style={{ width: `${(c.n / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
