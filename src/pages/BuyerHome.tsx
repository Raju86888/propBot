import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Profile } from '../types';
import { clearBuyer, getBuyer, getProperties, saveBuyer } from '../lib/storage';
import { buyerPath } from '../lib/share';
import { formatINR } from '../lib/format';
import ProfileForm from '../components/ProfileForm';

export default function BuyerHome() {
  const [buyer, setBuyer] = useState<Profile | null>(getBuyer);
  const properties = getProperties();

  if (!buyer) {
    return (
      <main className="min-h-full flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-3">
          <Link to="/" className="text-sm text-indigo-600">← Back</Link>
          <ProfileForm
            title="Enter your details"
            subtitle="So the seller can reach you if you want to negotiate or visit."
            submitLabel="Continue"
            onSubmit={(p) => {
              saveBuyer(p);
              setBuyer(p);
            }}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-md mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/" className="text-sm text-indigo-600">← Switch role</Link>
          <h1 className="text-xl font-bold">Hi {buyer.name}</h1>
        </div>
        <button
          onClick={() => {
            clearBuyer();
            setBuyer(null);
          }}
          className="min-h-[44px] px-3 rounded-lg text-sm text-slate-500 hover:bg-slate-100"
        >
          Not you? Sign out
        </button>
      </div>

      <h2 className="font-semibold">Choose a property</h2>
      {properties.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-500">
          No properties on this device yet. Open the link or scan the QR the seller shared.
        </div>
      ) : (
        <ul className="space-y-3">
          {properties.map((p) => (
            <li key={p.id}>
              <Link
                to={buyerPath(p)}
                className="block bg-white rounded-xl border border-slate-200 p-4 shadow-sm transition-colors hover:border-indigo-400 hover:bg-indigo-50"
              >
                <div className="flex justify-between gap-3">
                  <p className="font-semibold truncate">{p.title}</p>
                  <p className="font-bold text-indigo-600 shrink-0">{formatINR(p.priceInINR)}</p>
                </div>
                <p className="text-sm text-slate-500">
                  {p.bhk} BHK · {p.carpetAreaSqFt} sq ft · {p.locality}, {p.city}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
