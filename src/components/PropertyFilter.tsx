import { useEffect, useRef, useState } from 'react';
import type { Property } from '../types';
import { formatINR } from '../lib/format';

interface Props {
  properties: Property[];
  value: string;
  onChange: (id: string) => void;
}

/** Custom listbox: large tap targets, shows price + locality, keyboard accessible. */
export default function PropertyFilter({ properties, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  const options = [{ id: '', label: 'All properties', sub: `${properties.length} listed` },
    ...properties.map((p) => ({ id: p.id, label: p.title, sub: `${formatINR(p.priceInINR)} · ${p.locality}` }))];
  const selected = options.find((o) => o.id === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  function pick(id: string) {
    onChange(id);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') return setOpen(false);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setActive(Math.max(0, options.findIndex((o) => o.id === value)));
        return setOpen(true);
      }
      setActive((i) => (e.key === 'ArrowDown' ? Math.min(i + 1, options.length - 1) : Math.max(i - 1, 0)));
    }
    if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault();
      pick(options[active].id);
    }
  }

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Filter by property"
        onClick={() => {
          setActive(Math.max(0, options.findIndex((o) => o.id === value)));
          setOpen((o) => !o);
        }}
        className="w-full min-h-[52px] flex items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 text-left shadow-sm hover:border-indigo-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <span className="min-w-0">
          <span className="block text-xs text-slate-500">Property</span>
          <span className="block font-medium truncate">{selected.label}</span>
        </span>
        <svg className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute z-20 mt-2 w-full max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
        >
          {options.map((o, i) => {
            const isSel = o.id === value;
            return (
              <li
                key={o.id || 'all'}
                role="option"
                aria-selected={isSel}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(o.id)}
                className={`min-h-[52px] flex items-center justify-between gap-3 rounded-lg px-3 py-2 cursor-pointer ${
                  i === active ? 'bg-indigo-50' : ''
                }`}
              >
                <span className="min-w-0">
                  <span className={`block truncate ${isSel ? 'font-semibold text-indigo-700' : 'font-medium'}`}>{o.label}</span>
                  <span className="block text-xs text-slate-500 truncate">{o.sub}</span>
                </span>
                {isSel && <span className="text-indigo-600" aria-hidden>✓</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
