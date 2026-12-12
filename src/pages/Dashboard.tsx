import { useState } from 'react';
import type { Property } from '../types';
import { deleteProperty, getProperties, getSeller, saveProperty } from '../lib/storage';
import PropertyCard from '../components/PropertyCard';
import PropertyForm from '../components/PropertyForm';
import QRPanel from '../components/QRPanel';

export default function Dashboard() {
  const [properties, setProperties] = useState<Property[]>(getProperties);
  const [editing, setEditing] = useState<Property | 'new' | null>(null);
  const [sharing, setSharing] = useState<Property | null>(null);

  const refresh = () => setProperties(getProperties());

  function handleSave(p: Property) {
    saveProperty(p);
    refresh();
    setEditing(null);
  }

  function handleDelete(id: string) {
    deleteProperty(id);
    refresh();
  }

  return (
    <main className="max-w-3xl mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">Your properties</h1>
        <button
          onClick={() => setEditing('new')}
          className="min-h-[44px] px-4 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          Add Property
        </button>
      </div>

      {properties.length === 0 ? (
        <div className="text-center bg-white border border-dashed border-slate-300 rounded-xl p-10">
          <p className="text-slate-600 mb-4">No properties yet. Add your first property to get a shareable link and QR code.</p>
          <button
            onClick={() => setEditing('new')}
            className="min-h-[44px] px-5 rounded-lg bg-indigo-600 text-white text-sm font-medium"
          >
            Add your first property
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {properties.map((p) => (
            <PropertyCard key={p.id} property={p} onShare={setSharing} onEdit={setEditing} onDelete={handleDelete} />
          ))}
        </ul>
      )}

      {editing && (
        <PropertyForm
          initial={editing === 'new' ? undefined : editing}
          defaultPhone={getSeller()?.phone}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}
      {sharing && <QRPanel property={sharing} onClose={() => setSharing(null)} />}
    </main>
  );
}
