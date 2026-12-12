import type { Property } from '../types';
import { CHIPS, NOTES_CHIP, type Chip } from '../lib/faq';

interface Props {
  property: Property;
  onSelect: (chip: Chip) => void;
}

export default function FaqChips({ property, onSelect }: Props) {
  const chips = property.notes ? [...CHIPS, NOTES_CHIP] : CHIPS;
  return (
    <div className="flex gap-2 overflow-x-auto px-3 py-2 border-t border-slate-200 bg-white">
      {chips.map((c) => (
        <button
          key={c.id}
          onClick={() => onSelect(c)}
          className={`shrink-0 min-h-[44px] px-4 rounded-full text-sm font-medium border ${
            c.kind === 'lead'
              ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
              : 'bg-white border-slate-300 text-slate-700'
          }`}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}
