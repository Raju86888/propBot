import { Link, NavLink } from 'react-router-dom';

const link = ({ isActive }: { isActive: boolean }) =>
  `px-4 py-2 rounded-lg text-sm font-medium min-h-[44px] flex items-center ${
    isActive ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
  }`;

interface Props {
  name: string;
  onSignOut: () => void;
}

export default function NavBar({ name, onSignOut }: Props) {
  return (
    <header className="sticky top-0 z-10 bg-white border-b border-slate-200 print:hidden">
      <div className="max-w-3xl mx-auto flex items-center justify-between px-4 py-2">
        <Link to="/" className="font-bold text-indigo-600 text-lg" title="Switch role">PropBot</Link>
        <nav className="flex items-center gap-1">
          <NavLink to="/seller" end className={link}>Properties</NavLink>
          <NavLink to="/leads" className={link}>Leads</NavLink>
          <button
            onClick={onSignOut}
            title={`Signed in as ${name}`}
            className="px-3 min-h-[44px] rounded-lg text-sm text-slate-500 hover:bg-slate-100"
          >
            Sign out
          </button>
        </nav>
      </div>
    </header>
  );
}
