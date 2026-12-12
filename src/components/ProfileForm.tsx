import { useState } from 'react';
import type { Profile } from '../types';
import { validateProfile } from '../lib/auth';

interface Props {
  title: string;
  subtitle?: string;
  submitLabel: string;
  /** Return an error message to show under the form, or nothing on success. */
  onSubmit: (p: Profile) => string | void;
}

const input = 'w-full min-h-[44px] rounded-lg border border-slate-300 px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500';

export default function ProfileForm({ title, subtitle, submitLabel, onSubmit }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [formError, setFormError] = useState('');
  const errors = validateProfile(name, phone);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    setFormError('');
    if (errors.name || errors.phone) return;
    const err = onSubmit({ name: name.trim(), phone });
    if (err) setFormError(err);
  }

  return (
    <form onSubmit={submit} noValidate className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
      <div>
        <h1 className="text-lg font-semibold">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Your name</span>
        <input className={input} value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        {touched && errors.name && <span className="text-xs text-red-600">{errors.name}</span>}
      </label>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Mobile number</span>
        <input
          className={input} type="tel" inputMode="numeric" maxLength={10} autoComplete="tel"
          value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
        />
        {touched && errors.phone && <span className="text-xs text-red-600">{errors.phone}</span>}
      </label>
      {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}
      <button
        type="submit"
        className="w-full min-h-[44px] rounded-lg bg-indigo-600 text-white font-medium transition-colors hover:bg-indigo-700"
      >
        {submitLabel}
      </button>
    </form>
  );
}
