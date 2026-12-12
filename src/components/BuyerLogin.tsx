import type { Profile, Property } from '../types';
import { formatINR } from '../lib/format';
import ProfileForm from './ProfileForm';

interface Props {
  property: Property;
  onDone: (p: Profile) => void;
}

export default function BuyerLogin({ property, onDone }: Props) {
  return (
    <main className="min-h-full flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-3">
        <div className="text-center">
          <p className="font-semibold">{property.title}</p>
          <p className="text-sm text-slate-500">
            {formatINR(property.priceInINR)} · {property.locality}, {property.city}
          </p>
        </div>
        <ProfileForm
          title="Enter your details to chat"
          subtitle="So the seller can reach you if you want to negotiate or visit."
          submitLabel="Start chat"
          onSubmit={(p) => onDone(p)}
        />
      </div>
    </main>
  );
}
