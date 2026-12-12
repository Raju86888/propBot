import type { Intent, Property } from '../types';
import { FACING_LABELS, PARKING_LABELS, WATER_LABELS, formatINR } from './format';

export type ChipKind = 'fact' | 'lead' | 'notes';

export interface Chip {
  id: string;
  label: string;
  intent: Intent;
  kind: ChipKind;
}

export const CHIPS: Chip[] = [
  { id: 'price', label: 'Price', intent: 'price', kind: 'fact' },
  { id: 'area', label: 'Carpet area', intent: 'area', kind: 'fact' },
  { id: 'bhk', label: 'BHK', intent: 'bhk', kind: 'fact' },
  { id: 'floor', label: 'Floor', intent: 'floor', kind: 'fact' },
  { id: 'facing', label: 'Facing', intent: 'facing', kind: 'fact' },
  { id: 'parking', label: 'Parking', intent: 'parking', kind: 'fact' },
  { id: 'water', label: 'Water supply', intent: 'water', kind: 'fact' },
  { id: 'location', label: 'Location', intent: 'location', kind: 'fact' },
  { id: 'amenities', label: 'Amenities', intent: 'amenities', kind: 'fact' },
  { id: 'negotiate', label: 'Negotiate price', intent: 'negotiate', kind: 'lead' },
  { id: 'visit', label: 'Book site visit', intent: 'visit', kind: 'lead' },
];

export const NOTES_CHIP: Chip = { id: 'notes', label: 'More details', intent: 'general', kind: 'notes' };

export const REFUSAL = "I don't have that information. The seller can confirm it during a visit or call.";
export const GREETING_REPLY = 'Hello! Tap a question below or type your own.';

export function welcomeMessage(p: Property): string {
  return `Hi! I can answer questions about ${p.title}. Tap a question below or type your own.`;
}

/** Deterministic answer from property data; null if the intent isn't a fact intent. */
export function answerFor(intent: Intent, p: Property): string | null {
  switch (intent) {
    case 'price':
      return `The asking price is ${formatINR(p.priceInINR)}. ${
        p.negotiable ? 'The seller is open to discussion.' : 'This is a fixed price.'
      }`;
    case 'area':
      return `The carpet area is ${p.carpetAreaSqFt} sq ft.`;
    case 'bhk':
      return `It's a ${p.bhk} BHK.`;
    case 'floor':
      return `It's on floor: ${p.floor}.`;
    case 'facing':
      return `The property faces ${FACING_LABELS[p.facing]}.`;
    case 'parking':
      return p.parking === 'none' ? 'No parking is listed.' : `Parking: ${PARKING_LABELS[p.parking]}.`;
    case 'water':
      return `Water supply: ${WATER_LABELS[p.waterSupply]}.`;
    case 'location':
      return `${p.locality}, ${p.city}.${p.mapsUrl ? ` Map: ${p.mapsUrl}` : ''}`;
    case 'amenities':
      return p.amenities.length ? `Amenities: ${p.amenities.join(', ')}.` : 'No amenities have been listed.';
    default:
      return null;
  }
}

export function notesAnswer(p: Property): string {
  return p.notes ? `Seller notes: ${p.notes}` : REFUSAL;
}
