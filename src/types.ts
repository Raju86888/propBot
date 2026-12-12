export type Facing = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
export type Parking = 'none' | 'two-wheeler' | 'car' | 'car+two-wheeler';
export type WaterSupply = 'corporation' | 'borewell' | 'tanker' | '24x7' | 'corporation+borewell';
export type Role = 'user' | 'assistant';

export type Intent =
  | 'price' | 'area' | 'bhk' | 'floor' | 'facing' | 'parking'
  | 'water' | 'location' | 'amenities'
  | 'negotiate' | 'visit' | 'callback' | 'general' | 'unknown';

export interface Property {
  id: string;
  title: string;
  priceInINR: number;
  negotiable: boolean;
  carpetAreaSqFt: number;
  bhk: number;
  floor: string;
  facing: Facing;
  parking: Parking;
  waterSupply: WaterSupply;
  locality: string;
  city: string;
  mapsUrl: string;
  amenities: string[];
  notes: string;
  sellerPhone?: string;
  createdAt: string;
  isSample?: boolean;
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  timestamp: string;
  detectedIntent: Intent;
}

export interface Lead {
  id: string;
  propertyId: string;
  buyerName: string;
  buyerPhone: string;
  budgetOffer?: number;
  preferredVisitTime: string;
  intent: 'negotiate' | 'visit' | 'callback' | 'enquiry';
  createdAt: string;
  calledAt?: string;          // set when the seller marks the lead as called
  note?: string;              // seller's private note, max 300 chars
  isSample?: boolean;         // demo data from "Load sample data"
}

/** Used for both seller and buyer sign-in. */
export interface Profile {
  name: string;
  phone: string;
}

export interface AnalyticsEvent {
  id: string;
  propertyId: string;
  intent: Intent;
  source: 'chip' | 'typed';
  timestamp: string;
  isSample?: boolean;
}
