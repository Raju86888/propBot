import { nanoid } from 'nanoid';
import type { Profile } from '../types';
import {
  getBuyer, getLeads, getProperty, getSeller, isSessionActive, saveBuyer, saveLead, saveSeller,
  setSessionActive,
} from './storage';

export const PHONE_RE = /^[6-9]\d{9}$/;

export function validateProfile(name: string, phone: string): { name?: string; phone?: string } {
  const e: { name?: string; phone?: string } = {};
  if (name.trim().length < 2) e.name = 'Enter your name (min 2 characters)';
  if (!PHONE_RE.test(phone)) e.phone = 'Enter a valid 10-digit mobile number';
  return e;
}

// Seller: convenience gate only. Numbers are not verified (no OTP).
export const isSellerSignedIn = (): boolean => getSeller() !== null && isSessionActive();

export function registerSeller(p: Profile): void {
  saveSeller({ name: p.name.trim(), phone: p.phone });
  setSessionActive(true);
}

export function signInSeller(p: Profile): boolean {
  const s = getSeller();
  const ok = !!s && s.phone === p.phone && s.name.trim().toLowerCase() === p.name.trim().toLowerCase();
  if (ok) setSessionActive(true);
  return ok;
}

export const signOutSeller = (): void => setSessionActive(false);

/** Seller is signed in on this device and the property is theirs (stored locally). */
export const isSellerPreview = (propertyId: string): boolean =>
  isSellerSignedIn() && getProperty(propertyId) !== undefined;

export { getBuyer, saveBuyer, getSeller };

/** One enquiry lead per (property, mobile), skipped if the buyer already has any lead there. */
export function recordEnquiry(propertyId: string, buyer: Profile): void {
  if (getLeads().some((l) => l.propertyId === propertyId && l.buyerPhone === buyer.phone)) return;
  saveLead({
    id: nanoid(),
    propertyId,
    buyerName: buyer.name,
    buyerPhone: buyer.phone,
    preferredVisitTime: '',
    intent: 'enquiry',
    createdAt: new Date().toISOString(),
  });
}
