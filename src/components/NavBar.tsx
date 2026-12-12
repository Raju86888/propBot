import { NavLink } from 'react-router-dom';

const link = ({ isActive }: { isActive: boolean }) =>
  `px-4 py-2 rounded-lg text-sm font-medium min-h-[44px] flex items-center ${
    isActive ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
  }`;

export default function NavBar() {
  return (
    <header className="sticky top-0 z-10 bg-white border-b border-slate-200 print:hidden">
      <div className="max-w-3xl mx-auto flex items-center justify-between px-4 py-2">
        <span className="font-bold text-indigo-600 text-lg">PropBot</span>
        <nav className="flex gap-1">
          <NavLink to="/" end className={link}>Properties</NavLink>
          <NavLink to="/leads" className={link}>Leads</NavLink>
        </nav>
      </div>
    </header>
  );
}
