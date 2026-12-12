import type { Property } from '../types';

const MAX_URL = 1800;

function toBase64Url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeProperty(p: Property): string {
  return toBase64Url(JSON.stringify(p));
}

export function decodeProperty(payload: string): Property | null {
  try {
    const p = JSON.parse(fromBase64Url(payload));
    if (
      p && typeof p.id === 'string' && typeof p.title === 'string' &&
      typeof p.priceInINR === 'number' && Array.isArray(p.amenities)
    ) {
      return p as Property;
    }
    return null;
  } catch {
    return null;
  }
}

export interface ShareLink {
  url: string;
  /** true if notes/amenities had to be dropped to keep the URL scannable */
  trimmed: boolean;
}

/** Path + query for in-app navigation (no origin). `preview` marks the seller's own test view. */
export function buyerPath(p: Property, opts: { preview?: boolean } = {}): string {
  return `/p/${p.id}?d=${encodeProperty(p)}${opts.preview ? '&preview=1' : ''}`;
}

export function buildShareLink(p: Property): ShareLink {
  const make = (prop: Property) => `${window.location.origin}/p/${prop.id}?d=${encodeProperty(prop)}`;
  let url = make(p);
  if (url.length <= MAX_URL) return { url, trimmed: false };
  url = make({ ...p, notes: '' });
  if (url.length <= MAX_URL) return { url, trimmed: true };
  url = make({ ...p, notes: '', amenities: [] });
  return { url, trimmed: true };
}
