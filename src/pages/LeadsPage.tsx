import { useEffect, useState } from 'react';
import {
  deleteLead, getEvents, getLeads, getProperties, hasSamples, removeSamples, setLeadCalled, setLeadNote,
} from '../lib/storage';
import { loadSampleData } from '../lib/sampleData';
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
  const [status, setStatus] = useState<'all' | 'todo' | 'called'>('all');

  // An enquiry is redundant once the same buyer has a real lead for that property.
  const visibleLeads = allLeads.filter(
    (l) =>
      l.intent !== 'enquiry' ||
      l.note ||
      l.calledAt ||
      !allLeads.some((o) => o.intent !== 'enquiry' && o.propertyId === l.propertyId && o.buyerPhone === l.buyerPhone),
  );
  const byProp = <T extends { propertyId: string }>(xs: T[]) => (filter ? xs.filter((x) => x.propertyId === filter) : xs);
  const propLeads = [...byProp(visibleLeads)].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const counts = {
    all: propLeads.length,
    todo: propLeads.filter((l) => !l.calledAt).length,
    called: propLeads.filter((l) => l.calledAt).length,
  };
  const leads = propLeads.filter((l) => (status === 'all' ? true : status === 'todo' ? !l.calledAt : !!l.calledAt));

  function toggleCalled(id: string, called: boolean) {
    setLeadCalled(id, called);
    setAllLeads(getLeads());
  }

  function reloadAll() {
    setProperties(getProperties());
    setEvents(getEvents());
    setAllLeads(getLeads());
  }

  function saveNote(id: string, note: string) {
    setLeadNote(id, note);
    setAllLeads(getLeads());
  }

  function remove(id: string) {
    deleteLead(id);
    setAllLeads(getLeads());
  }

  return (
    <main className="max-w-3xl mx-auto p-4 space-y-4">
      <h1 className="text-xl font-bold">Leads</h1>
      <PropertyFilter properties={properties} value={filter} onChange={setFilter} />
      {hasSamples() ? (
        <button
          onClick={() => { removeSamples(); setFilter(''); reloadAll(); }}
          className="min-h-[44px] px-4 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Remove sample data
        </button>
      ) : allLeads.length === 0 ? (
        <button
          onClick={() => { loadSampleData(); reloadAll(); }}
          className="min-h-[44px] px-4 rounded-lg border border-indigo-200 bg-indigo-50 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
        >
          Load sample data
        </button>
      ) : null}
      <QuestionStats events={byProp(events)} />
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Qualified leads</h2>
        <button
          disabled={leads.length === 0}
          onClick={() => downloadCsv('propbot-leads.csv', leadsToCsv(leads, properties))}
          className="min-h-[44px] px-4 rounded-lg border border-slate-200 bg-white text-sm font-medium disabled:opacity-40"
        >
          Export CSV
        </button>
      </div>
      <div className="flex gap-2" role="tablist" aria-label="Filter by call status">
        {([['all', 'All'], ['todo', 'To call'], ['called', 'Called']] as const).map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={status === k}
            onClick={() => setStatus(k)}
            className={`min-h-[44px] px-4 rounded-full text-sm font-medium border transition-colors ${
              status === k ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            {label} ({counts[k]})
          </button>
        ))}
      </div>
      <LeadTable
        leads={leads}
        properties={properties}
        onDelete={remove}
        onToggleCalled={toggleCalled}
        onSaveNote={saveNote}
        emptyText={status === 'todo' && counts.all > 0 ? 'All caught up. Everyone has been called.' : undefined}
      />
    </main>
  );
}
