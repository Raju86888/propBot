import type { AnalyticsEvent, Intent, Lead, Property } from '../types';
import { getEvents, getLeads, getProperties, saveEvent, saveLead, saveProperty } from './storage';

const SAMPLE_PROPERTY_ID = 'sample-prop';

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
/** datetime-local style string, `days` from now at the given hour. */
function visitAt(days: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

function sampleProperty(): Property {
  return {
    id: SAMPLE_PROPERTY_ID,
    title: '3BHK in Koramangala (sample)',
    priceInINR: 9_500_000,
    negotiable: true,
    carpetAreaSqFt: 1450,
    bhk: 3,
    floor: '5 of 12',
    facing: 'E',
    parking: 'car+two-wheeler',
    waterSupply: 'corporation+borewell',
    locality: 'Koramangala',
    city: 'Bengaluru',
    mapsUrl: '',
    amenities: ['Lift', 'Gym', 'Power backup'],
    notes: 'Sample property for demo purposes.',
    createdAt: hoursAgo(72),
    isSample: true,
  };
}

// Phone numbers are obviously fake (90000 0000x).
function sampleLeads(): Lead[] {
  const base = { propertyId: SAMPLE_PROPERTY_ID, isSample: true } as const;
  return [
    { ...base, id: 'sample-lead-1', buyerName: 'Rohan Mehta', buyerPhone: '9000000001', intent: 'negotiate',
      budgetOffer: 8_800_000, preferredVisitTime: visitAt(2, 11), createdAt: hoursAgo(2),
      note: 'Has a pre-approved home loan. Serious buyer.' },
    { ...base, id: 'sample-lead-2', buyerName: 'Priya Nair', buyerPhone: '9000000002', intent: 'visit',
      preferredVisitTime: visitAt(3, 17, 30), createdAt: hoursAgo(5) },
    { ...base, id: 'sample-lead-3', buyerName: 'Arjun Reddy', buyerPhone: '9000000003', intent: 'callback',
      preferredVisitTime: '', createdAt: hoursAgo(9), note: 'Prefers evening calls after 7 pm.',
      calledAt: hoursAgo(1) },
    { ...base, id: 'sample-lead-4', buyerName: 'Sneha Kulkarni', buyerPhone: '9000000004', intent: 'negotiate',
      budgetOffer: 9_000_000, preferredVisitTime: visitAt(1, 10), createdAt: hoursAgo(26),
      calledAt: hoursAgo(20), note: 'Visited once already, wants a second look with family.' },
    { ...base, id: 'sample-lead-5', buyerName: 'Imran Sheikh', buyerPhone: '9000000005', intent: 'callback',
      preferredVisitTime: visitAt(1, 18), createdAt: hoursAgo(30) },
    { ...base, id: 'sample-lead-6', buyerName: 'Kavya Iyer', buyerPhone: '9000000006', intent: 'enquiry',
      preferredVisitTime: '', createdAt: hoursAgo(48) },
    { ...base, id: 'sample-lead-7', buyerName: 'Vikas Gupta', buyerPhone: '9000000007', intent: 'visit',
      preferredVisitTime: visitAt(5, 9, 30), createdAt: hoursAgo(50), calledAt: hoursAgo(44) },
  ];
}

function sampleEvents(): AnalyticsEvent[] {
  const counts: [Intent, number][] = [
    ['price', 14], ['location', 9], ['area', 7], ['parking', 6], ['facing', 4], ['water', 3], ['amenities', 3],
  ];
  const events: AnalyticsEvent[] = [];
  for (const [intent, n] of counts) {
    for (let i = 0; i < n; i++) {
      events.push({
        id: `sample-ev-${intent}-${i}`, propertyId: SAMPLE_PROPERTY_ID, intent,
        source: i % 3 === 0 ? 'typed' : 'chip', timestamp: hoursAgo(1 + i * 3), isSample: true,
      });
    }
  }
  return events;
}

/** Adds the demo property, leads and question counts (idempotent). */
export function loadSampleData(): void {
  if (!getProperties().some((p) => p.id === SAMPLE_PROPERTY_ID)) saveProperty(sampleProperty());
  const existing = new Set(getLeads().map((l) => l.id));
  for (const lead of sampleLeads()) if (!existing.has(lead.id)) saveLead(lead);
  if (!getEvents().some((e) => e.isSample)) sampleEvents().forEach(saveEvent);
}
