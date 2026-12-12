import { getSeller, registerSeller, signInSeller } from '../lib/auth';
import ProfileForm from './ProfileForm';

export default function SellerGate({ onAuthed }: { onAuthed: () => void }) {
  const hasAccount = getSeller() !== null;
  return (
    <main className="min-h-full flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-3">
        <p className="text-center font-bold text-indigo-600 text-2xl">PropBot</p>
        {hasAccount ? (
          <ProfileForm
            title="Seller sign in"
            subtitle="Enter the name and mobile number you registered with."
            submitLabel="Sign in"
            onSubmit={(p) => {
              if (!signInSeller(p)) return "Details don't match.";
              onAuthed();
            }}
          />
        ) : (
          <ProfileForm
            title="Create seller account"
            subtitle="Your name and mobile number. Your properties and leads stay on this device."
            submitLabel="Create account"
            onSubmit={(p) => {
              registerSeller(p);
              onAuthed();
            }}
          />
        )}
      </div>
    </main>
  );
}
