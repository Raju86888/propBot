import type { Intent } from '../types';

export type LeadIntent = 'negotiate' | 'visit' | 'callback';

const FACT_PATTERNS: [Intent, RegExp][] = [
  ['price', /\b(price|cost|rate|how much|budget|amount|lakh|crore|cr)\b|₹/i],
  ['area', /\b(area|sq\.?\s?ft|sqft|square|carpet|size)\b/i],
  ['bhk', /\b(bhk|bedrooms?|rooms?)\b/i],
  ['floor', /\b(floor|storey|story)\b/i],
  ['facing', /\b(facing|faces?|direction)\b/i],
  ['parking', /\bpark\w*/i],
  ['water', /\b(water|borewell|tanker)\b/i],
  ['location', /\b(location|located|where|address|locality|city|map)\b/i],
  ['amenities', /\b(amenit\w*|facilit\w*|gym|pool|lift|elevator|clubhouse)\b/i],
];

// Things the property data can never answer; never map these to a fact intent.
const OUT_OF_DATA = /\b(nearby|near|distance|metro|school|hospital|station|airport|mall)\b/i;

// Strong lead triggers (spec §4.3 T3/T4).
const NEGOTIATE_STRONG =
  /\b(negotiat\w*|bargain|discount|best price|final price|lowest|reduce|come down|lower price|can you do|last price)\b/i;
const CALLBACK_STRONG =
  /\b(call me|call back|callback|talk to (the )?(seller|owner)|speak (to|with) (the )?(seller|owner)|contact (the )?(seller|owner))\b/i;
const VISIT_STRONG =
  /\b(visit|see (it|the (flat|house|property))|viewing|come (over|see)|schedule|book|appointment|site visit|tour|when can i)\b/i;

// Weak triggers: ambiguous words ("offer parking", "available for 2 cars", "less than").
// Only count when the text does not also ask about a known fact.
const NEGOTIATE_WEAK = /\b(offer|less)\b/i;
const VISIT_WEAK = /\bavailable (on|for)\b/i;

export const GREETING = /^\s*(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/i;

function factIntent(text: string): Intent | null {
  for (const [intent, re] of FACT_PATTERNS) if (re.test(text)) return intent;
  return null;
}

export function detectLeadTrigger(text: string): LeadIntent | null {
  if (NEGOTIATE_STRONG.test(text)) return 'negotiate';
  if (CALLBACK_STRONG.test(text)) return 'callback';
  if (VISIT_STRONG.test(text)) return 'visit';
  const fact = factIntent(text);
  // price words don't suppress weak triggers: "any offer on the price?" is a negotiation
  const hasFact = !OUT_OF_DATA.test(text) && fact !== null && fact !== 'price';
  if (!hasFact) {
    if (NEGOTIATE_WEAK.test(text)) return 'negotiate';
    if (VISIT_WEAK.test(text)) return 'visit';
  }
  return null;
}

export function classifyIntent(text: string): Intent {
  const lead = detectLeadTrigger(text);
  if (lead) return lead;
  if (OUT_OF_DATA.test(text)) return 'unknown';
  const fact = factIntent(text);
  if (fact) return fact;
  if (GREETING.test(text)) return 'general';
  return 'unknown';
}
