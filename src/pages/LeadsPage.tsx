import { useEffect, useState } from 'react';
import { deleteLead, getEvents, getLeads, getProperties } from '../lib/storage';
import { downloadCsv, leadsToCsv } from '../lib/csv';
import PropertyFilter from '../components/PropertyFilter';
import QuestionStats from '../components/QuestionStats';
import LeadTable from '../components/LeadTable';

export default function LeadsPage() {
  const [properties, setProperties] = useState(getProperties);
  const [events, setEvents] = useState(getEvents);
  const [allLeads, setAllLeads] = useState(getLeads);

  // Re-read when another tab writes, or when this tab regains focus.
  useEffect(() => {
    const reload = () => {
      setProperties(getProperties());
      setEvents(getEvents());
      setAllLeads(getLeads());
    };
    window.addEventListener('storage', reload);
    window.addEventListener('focus', reload);
    return () => {
      window.removeEventListener('storage', reload);
      window.removeEventListener('focus', reload);
    };
  }, []);
  const [filter, setFilter] = useState('');

  const byProp = <T extends { propertyId: string }>(xs: T[]) => (filter ? xs.filter((x) => x.propertyId === filter) : xs);
  const leads = [...byProp(allLeads)].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  function remove(id: string) {
    deleteLead(id);
    setAllLeads(getLeads());
  }

  return (
    <main className="max-w-3xl mx-auto p-4 space-y-4">
      <h1 className="text-xl font-bold">Leads</h1>
      <PropertyFilter properties={properties} value={filter} onChange={setFilter} />
      <QuestionStats events={byProp(events)} />
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Qualified leads ({leads.length})</h2>
        <button
          disabled={leads.length === 0}
          onClick={() => downloadCsv('propbot-leads.csv', leadsToCsv(leads, properties))}
          className="min-h-[44px] px-4 rounded-lg border border-slate-200 bg-white text-sm font-medium disabled:opacity-40"
        >
          Export CSV
        </button>
      </div>
      <LeadTable leads={leads} properties={properties} onDelete={remove} />
    </main>
  );
}
