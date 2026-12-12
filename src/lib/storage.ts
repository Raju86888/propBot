import type { AnalyticsEvent, ChatMessage, Lead, Profile, Property } from '../types';

const KEYS = {
  properties: 'propbot:properties',
  leads: 'propbot:leads',
  events: 'propbot:events',
  seller: 'propbot:seller',
  buyer: 'propbot:buyer',
  session: 'propbot:session',
  chat: (propertyId: string) => `propbot:chat:${propertyId}`,
} as const;

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, value: T[]): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Properties
export const getProperties = (): Property[] => read<Property>(KEYS.properties);
export const getProperty = (id: string): Property | undefined =>
  getProperties().find((p) => p.id === id);
export function saveProperty(p: Property): void {
  const all = getProperties();
  const i = all.findIndex((x) => x.id === p.id);
  if (i >= 0) all[i] = p;
  else all.unshift(p);
  write(KEYS.properties, all);
}
export function deleteProperty(id: string): void {
  write(KEYS.properties, getProperties().filter((p) => p.id !== id));
  localStorage.removeItem(KEYS.chat(id));
}

// Leads
export const getLeads = (): Lead[] => read<Lead>(KEYS.leads);
export function saveLead(l: Lead): void {
  write(KEYS.leads, [l, ...getLeads()]);
}
export function setLeadCalled(id: string, called: boolean): void {
  write(
    KEYS.leads,
    getLeads().map((l) =>
      l.id === id ? { ...l, calledAt: called ? new Date().toISOString() : undefined } : l,
    ),
  );
}
export function setLeadNote(id: string, note: string): void {
  const clean = note.trim().slice(0, 300);
  write(KEYS.leads, getLeads().map((l) => (l.id === id ? { ...l, note: clean || undefined } : l)));
}
export function deleteLead(id: string): void {
  write(KEYS.leads, getLeads().filter((l) => l.id !== id));
}

// Analytics events
export const getEvents = (): AnalyticsEvent[] => read<AnalyticsEvent>(KEYS.events);
export function saveEvent(e: AnalyticsEvent): void {
  write(KEYS.events, [...getEvents(), e]);
}

// Chat history (per property)
export const getChat = (propertyId: string): ChatMessage[] =>
  read<ChatMessage>(KEYS.chat(propertyId));
export const saveChat = (propertyId: string, messages: ChatMessage[]): void =>
  write(KEYS.chat(propertyId), messages);

// Profiles + seller session (name + mobile sign-in, no OTP)
function readProfile(key: string): Profile | null {
  try {
    const p = JSON.parse(localStorage.getItem(key) ?? 'null');
    return p && typeof p.name === 'string' && typeof p.phone === 'string' ? (p as Profile) : null;
  } catch {
    return null;
  }
}
export const getSeller = (): Profile | null => readProfile(KEYS.seller);
export const saveSeller = (p: Profile): void => localStorage.setItem(KEYS.seller, JSON.stringify(p));
export const getBuyer = (): Profile | null => readProfile(KEYS.buyer);
export const saveBuyer = (p: Profile): void => localStorage.setItem(KEYS.buyer, JSON.stringify(p));
export const clearBuyer = (): void => localStorage.removeItem(KEYS.buyer);
export const isSessionActive = (): boolean => localStorage.getItem(KEYS.session) === '1';
export function setSessionActive(active: boolean): void {
  if (active) localStorage.setItem(KEYS.session, '1');
  else localStorage.removeItem(KEYS.session);
}

// Demo data: everything flagged isSample can be removed without touching real data
export function removeSamples(): void {
  write(KEYS.properties, getProperties().filter((p) => !p.isSample));
  write(KEYS.leads, getLeads().filter((l) => !l.isSample));
  write(KEYS.events, getEvents().filter((e) => !e.isSample));
}
export const hasSamples = (): boolean =>
  getProperties().some((p) => p.isSample) || getLeads().some((l) => l.isSample);
