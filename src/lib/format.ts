import type { Facing, Parking, WaterSupply } from '../types';

/** ₹85 Lakh / ₹1.2 Cr / ₹45,000 */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return '₹0';
  const trim = (n: number) => String(parseFloat(n.toFixed(2)));
  if (amount >= 1e7) return `₹${trim(amount / 1e7)} Cr`;
  if (amount >= 1e5) return `₹${trim(amount / 1e5)} Lakh`;
  return `₹${amount.toLocaleString('en-IN')}`;
}

/** Full Indian grouping: ₹85,00,000 */
export const formatINRFull = (amount: number): string =>
  `₹${Math.round(amount).toLocaleString('en-IN')}`;

/** 12 Dec, 05:30 PM */
export function formatDateTime(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value; // free-text visit time
  const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${date}, ${time}`;
}

export const FACING_LABELS: Record<Facing, string> = {
  N: 'North', NE: 'North-East', E: 'East', SE: 'South-East',
  S: 'South', SW: 'South-West', W: 'West', NW: 'North-West',
};

export const PARKING_LABELS: Record<Parking, string> = {
  none: 'No parking',
  'two-wheeler': 'Two-wheeler parking',
  car: 'Car parking',
  'car+two-wheeler': 'Car and two-wheeler parking',
};

export const WATER_LABELS: Record<WaterSupply, string> = {
  corporation: 'Corporation water',
  borewell: 'Borewell',
  tanker: 'Tanker',
  '24x7': '24x7 supply',
  'corporation+borewell': 'Corporation water and borewell',
};
