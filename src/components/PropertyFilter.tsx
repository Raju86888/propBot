import type { Property } from '../types';

interface Props {
  properties: Property[];
  value: string;
  onChange: (id: string) => void;
}

export default function PropertyFilter({ properties, value, onChange }: Props) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Filter by property"
      className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-base"
    >
      <option value="">All properties</option>
      {properties.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
    </select>
  );
}
