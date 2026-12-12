import type { Lead, Property } from '../types';
import { formatDateTime } from './format';

const esc = (v: string | number | undefined): string => {
  let s = v === undefined ? '' : String(v);
  // Neutralise spreadsheet formula injection from buyer-entered text
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export function leadsToCsv(leads: Lead[], properties: Property[]): string {
  const title = (id: string) => properties.find((p) => p.id === id)?.title ?? '(deleted property)';
  const rows = [
    ['name', 'phone', 'property', 'intent', 'offer', 'visit time', 'created', 'called', 'note'],
    ...leads.map((l) => [
      l.buyerName, l.buyerPhone, title(l.propertyId), l.intent,
      l.budgetOffer, formatDateTime(l.preferredVisitTime), new Date(l.createdAt).toLocaleString('en-GB'),
      l.calledAt ? formatDateTime(l.calledAt) : 'no',
      l.note,
    ]),
  ];
  return rows.map((r) => r.map(esc).join(',')).join('\n');
}

export function downloadCsv(filename: string, csv: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
