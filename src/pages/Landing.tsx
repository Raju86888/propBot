import { Link } from 'react-router-dom';

function RoleCard({ to, title, text, emoji }: { to: string; title: string; text: string; emoji: string }) {
  return (
    <Link
      to={to}
      className="block bg-white rounded-2xl border border-slate-200 shadow-sm p-5 transition-colors hover:border-indigo-400 hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      <span className="text-3xl" aria-hidden>{emoji}</span>
      <p className="mt-2 text-lg font-semibold">{title}</p>
      <p className="text-sm text-slate-500">{text}</p>
    </Link>
  );
}

export default function Landing() {
  return (
    <main className="min-h-full flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-indigo-600">PropBot</h1>
          <p className="text-slate-500">Who are you?</p>
        </div>
        <RoleCard to="/buyer" emoji="🏠" title="I'm a Buyer" text="Ask about a property and book a visit." />
        <RoleCard to="/seller" emoji="🔑" title="I'm a Seller" text="List a property, share the QR, manage leads." />
      </div>
    </main>
  );
}
