import type { AnalyticsEvent, ChatMessage, Lead, Property } from '../types';

const KEYS = {
  properties: 'propbot:properties',
  leads: 'propbot:leads',
  events: 'propbot:events',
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
