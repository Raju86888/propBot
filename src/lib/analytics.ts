import { nanoid } from 'nanoid';
import type { AnalyticsEvent, Intent } from '../types';
import { getEvents, saveEvent } from './storage';

/** Intents that count as "repetitive questions" in stats. */
export const FACT_INTENTS: Intent[] = [
  'price', 'area', 'bhk', 'floor', 'facing', 'parking', 'water', 'location', 'amenities',
];

export function logEvent(propertyId: string, intent: Intent, source: 'chip' | 'typed'): void {
  if (intent === 'general' || intent === 'unknown') return; // not classifiable
  saveEvent({ id: nanoid(), propertyId, intent, source, timestamp: new Date().toISOString() });
}

export function countByIntent(events: AnalyticsEvent[] = getEvents(), propertyId?: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of events) {
    if (propertyId && e.propertyId !== propertyId) continue;
    out[e.intent] = (out[e.intent] ?? 0) + 1;
  }
  return out;
}
