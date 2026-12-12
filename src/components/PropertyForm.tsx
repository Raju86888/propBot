import { useEffect, useState } from 'react';
import { nanoid } from 'nanoid';
import type { Facing, Parking, Property, WaterSupply } from '../types';
import { FACING_LABELS, PARKING_LABELS, WATER_LABELS, formatINR } from '../lib/format';

interface Props {
  initial?: Property;
  defaultPhone?: string;
  onSave: (p: Property) => void;
  onCancel: () => void;
}

interface FormState {
  title: string;
  priceInINR: string;
  negotiable: boolean;
  carpetAreaSqFt: string;
  bhk: string;
  floor: string;
  facing: Facing | '';
  parking: Parking | '';
  waterSupply: WaterSupply | '';
  locality: string;
  city: string;
  mapsUrl: string;
  amenities: string;
  notes: string;
  sellerPhone: string;
}

type Errors = Partial<Record<keyof FormState, string>>;

function toState(p?: Property, defaultPhone = ''): FormState {
  return {
    title: p?.title ?? '',
    priceInINR: p ? String(p.priceInINR) : '',
    negotiable: p?.negotiable ?? false,
    carpetAreaSqFt: p ? String(p.carpetAreaSqFt) : '',
    bhk: p ? String(p.bhk) : '',
    floor: p?.floor ?? '',
    facing: p?.facing ?? '',
    parking: p?.parking ?? '',
    waterSupply: p?.waterSupply ?? '',
    locality: p?.locality ?? '',
    city: p?.city ?? '',
    mapsUrl: p?.mapsUrl ?? '',
    amenities: p?.amenities.join(', ') ?? '',
    notes: p?.notes ?? '',
    sellerPhone: p?.sellerPhone ?? defaultPhone,
  };
}

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (!f.title.trim()) e.title = 'Title is required';
  else if (f.title.trim().length > 80) e.title = 'Max 80 characters';
  if (!(Number(f.priceInINR) > 0)) e.priceInINR = 'Enter a price greater than 0';
  if (!(Number(f.carpetAreaSqFt) > 0)) e.carpetAreaSqFt = 'Enter an area greater than 0';
  if (!f.bhk) e.bhk = 'Select BHK';
  if (!f.floor.trim()) e.floor = 'Floor is required';
  if (!f.facing) e.facing = 'Select facing';
  if (!f.parking) e.parking = 'Select parking';
  if (!f.waterSupply) e.waterSupply = 'Select water supply';
  if (!f.locality.trim()) e.locality = 'Locality is required';
  if (!f.city.trim()) e.city = 'City is required';
  if (f.mapsUrl.trim() && !/^https?:\/\//i.test(f.mapsUrl.trim())) e.mapsUrl = 'Must start with http';
  if (f.notes.length > 500) e.notes = 'Max 500 characters';
  if (f.sellerPhone.trim() && !/^\d{10}$/.test(f.sellerPhone.trim())) e.sellerPhone = 'Enter 10 digits';
  return e;
}

const input = 'w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500';

/** Native select with a custom, evenly padded chevron (the browser default sits hard against the edge). */
function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select {...props} className={`${input} appearance-none bg-white pr-10`} />
      <svg
        className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
        viewBox="0 0 20 20" fill="currentColor" aria-hidden
      >
        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
      </svg>
    </div>
  );
}

function Field({ label, error, onBlur, children }: { label: string; error?: string; onBlur?: () => void; children: React.ReactNode }) {
  return (
    <label className="block" onBlur={onBlur}>
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="mt-1">{children}</div>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}

export default function PropertyForm({ initial, defaultPhone, onSave, onCancel }: Props) {
  const [f, setF] = useState<FormState>(() => toState(initial, defaultPhone));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);
  const errors = validate(f);
  const valid = Object.keys(errors).length === 0;
  const [touched, setTouched] = useState(false);
  const [visited, setVisited] = useState<Set<keyof FormState>>(new Set());
  const touch = (k: keyof FormState) => setVisited((v) => (v.has(k) ? v : new Set(v).add(k)));
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }));
  const err = (k: keyof FormState) => (touched || visited.has(k) ? errors[k] : undefined);

  function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setTouched(true);
    if (!valid) return;
    onSave({
      id: initial?.id ?? nanoid(8),
      title: f.title.trim(),
      priceInINR: Math.round(Number(f.priceInINR)),
      negotiable: f.negotiable,
      carpetAreaSqFt: Number(f.carpetAreaSqFt),
      bhk: Number(f.bhk),
      floor: f.floor.trim(),
      facing: f.facing as Facing,
      parking: f.parking as Parking,
      waterSupply: f.waterSupply as WaterSupply,
      locality: f.locality.trim(),
      city: f.city.trim(),
      mapsUrl: f.mapsUrl.trim(),
      amenities: f.amenities.split(',').map((a) => a.trim()).filter(Boolean),
      notes: f.notes.trim(),
      sellerPhone: f.sellerPhone.trim() || undefined,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    });
  }

  const pricePreview = Number(f.priceInINR) > 0 ? formatINR(Number(f.priceInINR)) : '';

  return (
    <div className="fixed inset-0 z-20 bg-black/50 flex items-end sm:items-center justify-center">
      <form
        onSubmit={submit}
        noValidate
        className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[95vh] flex flex-col"
      >
        <h2 className="text-lg font-semibold px-5 pt-5 pb-2">
          {initial ? 'Edit property' : 'Add property'}
        </h2>

        <div className="overflow-y-auto px-5 pb-3 space-y-3">
          <Field label="Title" error={err('title')} onBlur={() => touch('title')}>
            <input className={input} maxLength={80} placeholder="2BHK in Indiranagar" value={f.title} onChange={(e) => set('title', e.target.value)} />
          </Field>

          <Field label={`Price (₹)${pricePreview ? ` — ${pricePreview}` : ''}`} error={err('priceInINR')} onBlur={() => touch('priceInINR')}>
            <input className={input} type="number" inputMode="numeric" min={1} placeholder="8500000" value={f.priceInINR} onChange={(e) => set('priceInINR', e.target.value)} />
          </Field>

          <label className="flex items-center gap-3 min-h-[44px]">
            <input type="checkbox" className="h-5 w-5" checked={f.negotiable} onChange={(e) => set('negotiable', e.target.checked)} />
            <span className="text-sm font-medium text-slate-700">Price is negotiable</span>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Carpet area (sq ft)" error={err('carpetAreaSqFt')} onBlur={() => touch('carpetAreaSqFt')}>
              <input className={input} type="number" inputMode="numeric" min={1} value={f.carpetAreaSqFt} onChange={(e) => set('carpetAreaSqFt', e.target.value)} />
            </Field>
            <Field label="BHK" error={err('bhk')} onBlur={() => touch('bhk')}>
              <Select value={f.bhk} onChange={(e) => set('bhk', e.target.value)}>
                <option value="">Select</option>
                {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} BHK</option>)}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Floor" error={err('floor')} onBlur={() => touch('floor')}>
              <input className={input} placeholder="3 of 8" value={f.floor} onChange={(e) => set('floor', e.target.value)} />
            </Field>
            <Field label="Facing" error={err('facing')} onBlur={() => touch('facing')}>
              <Select value={f.facing} onChange={(e) => set('facing', e.target.value as Facing | '')}>
                <option value="">Select</option>
                {(Object.keys(FACING_LABELS) as Facing[]).map((k) => <option key={k} value={k}>{FACING_LABELS[k]}</option>)}
              </Select>
            </Field>
          </div>

          <Field label="Parking" error={err('parking')} onBlur={() => touch('parking')}>
            <Select value={f.parking} onChange={(e) => set('parking', e.target.value as Parking | '')}>
              <option value="">Select</option>
              {(Object.keys(PARKING_LABELS) as Parking[]).map((k) => <option key={k} value={k}>{PARKING_LABELS[k]}</option>)}
            </Select>
          </Field>

          <Field label="Water supply" error={err('waterSupply')} onBlur={() => touch('waterSupply')}>
            <Select value={f.waterSupply} onChange={(e) => set('waterSupply', e.target.value as WaterSupply | '')}>
              <option value="">Select</option>
              {(Object.keys(WATER_LABELS) as WaterSupply[]).map((k) => <option key={k} value={k}>{WATER_LABELS[k]}</option>)}
            </Select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Locality" error={err('locality')} onBlur={() => touch('locality')}>
              <input className={input} value={f.locality} onChange={(e) => set('locality', e.target.value)} />
            </Field>
            <Field label="City" error={err('city')} onBlur={() => touch('city')}>
              <input className={input} value={f.city} onChange={(e) => set('city', e.target.value)} />
            </Field>
          </div>

          <Field label="Google Maps URL (optional)" error={err('mapsUrl')} onBlur={() => touch('mapsUrl')}>
            <input className={input} type="url" placeholder="https://maps.app.goo.gl/..." value={f.mapsUrl} onChange={(e) => set('mapsUrl', e.target.value)} />
          </Field>

          <Field label="Amenities (comma-separated)" error={err('amenities')} onBlur={() => touch('amenities')}>
            <input className={input} placeholder="Lift, Gym, Power backup" value={f.amenities} onChange={(e) => set('amenities', e.target.value)} />
          </Field>

          <Field label={`Notes (optional) — ${f.notes.length}/500`} error={err('notes')} onBlur={() => touch('notes')}>
            <textarea className={input} rows={3} value={f.notes} onChange={(e) => set('notes', e.target.value)} />
          </Field>

          <Field label="Your phone (optional, for WhatsApp hand-off)" error={err('sellerPhone')} onBlur={() => touch('sellerPhone')}>
            <input className={input} type="tel" inputMode="numeric" maxLength={10} placeholder="9876543210" value={f.sellerPhone} onChange={(e) => set('sellerPhone', e.target.value.replace(/\D/g, ''))} />
          </Field>
        </div>

        <div className="flex gap-2 justify-end px-5 py-3 border-t border-slate-200">
          <button type="button" onClick={onCancel} className="min-h-[44px] px-4 rounded-lg border border-slate-200 text-sm font-medium">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!valid}
            className="min-h-[44px] px-5 rounded-lg bg-indigo-600 text-white text-sm font-medium disabled:opacity-40"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
