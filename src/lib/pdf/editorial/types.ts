/**
 * Types for the 16:9 editorial proposal (11 slides), shared by the Dental wizard and the
 * Plastic Surgery module.
 *
 * `EditorialProposal` is a fully prepared view model: every amount is already formatted from
 * the pricing engine's (or the plastic module's) own figures, every name already resolved. The
 * renderer (`generateEditorialProposalPdf.ts`) only lays it out and translates the static text.
 */
import type { QuotationLanguage } from '../types';

/** Which treatment-specific text the slides use (priorities, consent, stages, warranty, …). */
export const EDITORIAL_VARIANTS = ['aesthetic', 'restorative', 'plastic'] as const;
export type EditorialVariant = (typeof EDITORIAL_VARIANTS)[number];

/** The offer badge on the cover, and the wording of the discount and price card. */
export const EDITORIAL_OFFER_TYPES = [
  'personal',
  'special',
  'limited',
  'earlyBooking',
  'referral',
  'loyalty',
  'holiday',
  'christmas',
  'newYear',
  'eid',
  'summer',
  'blackFriday',
] as const;
export type EditorialOfferType = (typeof EDITORIAL_OFFER_TYPES)[number];

/** Offers that use the "holiday" wording in the subtitle, the cost title and the price lock. */
export const FESTIVE_OFFERS: readonly EditorialOfferType[] = ['holiday', 'christmas', 'newYear', 'eid'];

/** Labels for the coordinator's offer-type dropdown (English UI), in groups. */
export const EDITORIAL_OFFER_LABELS: Record<EditorialOfferType, string> = {
  personal: 'Personalized proposal',
  special: 'Special offer',
  limited: 'Limited-time offer',
  earlyBooking: 'Early booking offer',
  referral: 'Friends & family offer (referral)',
  loyalty: 'Returning patient offer',
  holiday: 'Holiday offer',
  christmas: 'Christmas offer',
  newYear: 'New Year offer',
  eid: 'Eid / Ramadan offer',
  summer: 'Summer offer',
  blackFriday: 'Black Friday offer',
};

export const EDITORIAL_OFFER_GROUPS: Array<{ label: string; types: EditorialOfferType[] }> = [
  { label: 'General', types: ['personal', 'special', 'limited', 'earlyBooking'] },
  { label: 'Relationship', types: ['referral', 'loyalty'] },
  { label: 'Seasonal', types: ['holiday', 'christmas', 'newYear', 'eid', 'summer', 'blackFriday'] },
];

/** Standard offer conditions the coordinator can tick (printed in the proposal's language). */
export const OFFER_TERMS = ['fullPackage', 'travelWindow', 'notCombinable', 'limitedPlaces'] as const;
export type OfferTerm = (typeof OFFER_TERMS)[number];

export const OFFER_TERM_LABELS: Record<OfferTerm, string> = {
  fullPackage: 'Applies to the package exactly as presented (a changed plan is re-quoted)',
  travelWindow: 'Valid for treatment in the travel period above',
  notCombinable: 'Cannot be combined with other offers',
  limitedPlaces: 'Limited number of places at this price',
};

/** Gifts the coordinator can add to the offer; each prints as a "Gift — free" row. */
export const OFFER_BONUSES = ['whitening', 'cleaning', 'ctScan', 'extraNight', 'garment', 'massage'] as const;
export type OfferBonus = (typeof OFFER_BONUSES)[number];

export const OFFER_BONUS_LABELS: Record<OfferBonus, string> = {
  whitening: 'Professional teeth whitening',
  cleaning: 'Professional teeth cleaning',
  ctScan: '3D CT scan and consultation',
  extraNight: 'One extra hotel night',
  garment: 'Post-operative compression garment',
  massage: 'Post-operative lymphatic drainage massages',
};

/** Which gifts make sense in each module. */
export const OFFER_BONUSES_FOR: Record<'dental' | 'plastic', OfferBonus[]> = {
  dental: ['whitening', 'cleaning', 'ctScan', 'extraNight'],
  plastic: ['garment', 'massage', 'extraNight'],
};

/** What the coordinator sets for the editorial proposal, in either module. */
export interface EditorialSettings {
  offerType: EditorialOfferType;
  /** Printed exactly as typed, e.g. "early February 2027" (in the proposal's language).
   *  Empty: the plastic module falls back to the travel date's month; dental prints nothing. */
  travelPeriod: string;
  /** Deposit that locks the price, in the quotation currency; null = no deposit wording. */
  deposit: number | null;
  /** Dental only: the veneers/crowns are Ivoclar IPS e.max (adds the Ivoclar protocol slide). */
  emaxMaterial: boolean;
  /** The doctor's diagnosis / clinical plan, pasted as written (any language, several lines).
   *  Printed on the cover and on the clinical-conditions slide; '' prints nothing. */
  diagnosis: string;
  /** Last day of the offer, ISO yyyy-mm-dd; '' = no deadline printed. */
  validUntil: string;
  /** Standard conditions printed with the offer. */
  terms: OfferTerm[];
  /** The coordinator's own condition, in the proposal's language ('' = none). */
  customTerm: string;
  /** Gifts included in the offer. */
  bonuses: OfferBonus[];
  /** The coordinator's own gift, in the proposal's language ('' = none). */
  customBonus: string;
}

export const DEFAULT_EDITORIAL_SETTINGS: EditorialSettings = {
  offerType: 'personal',
  travelPeriod: '',
  deposit: null,
  emaxMaterial: false,
  diagnosis: '',
  validUntil: '',
  terms: [],
  customTerm: '',
  bonuses: [],
  customBonus: '',
};

export type EditorialImageKind = 'case' | 'hotel';

/** Hero photo on slide 02. `lower-right` shows only the lower-right quarter of the image —
 *  the "after" close-up of the clinic's square before/after composites. */
export interface EditorialHeroImage {
  src: string;
  focus: 'cover' | 'lower-right';
}

export interface EditorialDoctor {
  name: string;
  /** Professional title under the name, e.g. "Aesthetic and Prosthetic Dentist". */
  title: string;
  /** The doctor's part in this treatment; '' when not recorded. */
  roleInTreatment: string;
  /** Portrait (public path or data URL); '' when there is none. */
  photoUrl: string;
  education: string[];
  specialization: string;
  experience: string[];
}

/** One procedure of a plastic quotation, already translated. */
export interface EditorialProcedure {
  name: string;
  category: string;
  stay: string;
  hospitalStay: string;
}

/** Dental plan quantities and product names (raw catalog names; translated when printed). */
export interface EditorialDentalPlan {
  implants: number;
  implantBrand: string | null;
  implantOrigin: string | null;
  crowns: number;
  crownName: string | null;
  veneers: number;
  veneerName: string | null;
  bridges: number;
  bridgeName: string | null;
  procedures: { name: string; quantity: number }[];
  emax: boolean;
}

export type EditorialLineKind =
  | 'implants'
  | 'crowns'
  | 'veneers'
  | 'bridge'
  | 'procedure'
  | 'hotel'
  | 'transfer'
  | 'prosthesis'
  | 'flight'
  | 'surgery'
  | 'mockup';

/** One row of the cost table (slide 10). Amounts are formatted strings, never recomputed. */
export interface EditorialLine {
  kind: EditorialLineKind;
  /** Product, procedure or hotel name (raw; translated when printed). */
  name: string;
  origin: string | null;
  /** Units, or nights for a hotel row. */
  quantity: number;
  /** Unit price or nightly rate; null when hidden or not priced. */
  unitPrice: string | null;
  cost: string | null;
  state: 'amount' | 'included' | 'tbd';
  /** Visit number when the plan has two visits, otherwise null. */
  visit: 1 | 2 | null;
}

export interface EditorialStay {
  visit: 1 | 2 | null;
  hotelName: string;
  nights: number;
  /** Null when hotel prices are hidden or there is no per-night rate (a total override). */
  nightly: string | null;
  total: string | null;
}

export interface EditorialTransfer {
  visit: 1 | 2 | null;
  /** Null when the transfer is free or its price is hidden. */
  amount: string | null;
}

export interface EditorialPayment {
  visit: 1 | 2;
  amount: string;
}

export interface EditorialPrice {
  final: string;
  /** Only set when there is a discount: the calculated price before it. */
  original: string | null;
  savings: string | null;
  /** The coordinator's package-discount percentage, shown only when it is the whole saving
   *  (no per-visit / manual price override besides it); else null. */
  percent: number | null;
  deposit: string | null;
}

/** The offer's deadline, conditions and gifts, as the proposal prints them. */
export interface EditorialOffer {
  /** Formatted in the proposal's language, e.g. "31 January 2027"; '' = no deadline. */
  validUntil: string;
  terms: OfferTerm[];
  customTerm: string;
  bonuses: OfferBonus[];
  customBonus: string;
}

export interface EditorialProposal {
  module: 'dental' | 'plastic';
  variant: EditorialVariant;
  language: QuotationLanguage;
  offerType: EditorialOfferType;
  patientName: string;
  travelPeriod: string;
  /** Nights of the (first) stay, for the cover; null when no hotel. */
  nights: number | null;
  /** Dental only: implants planned (picks the implant vs. crowns title). */
  dental: EditorialDentalPlan | null;
  /** Plastic only. */
  procedures: EditorialProcedure[];
  allBariatric: boolean;
  doctor: EditorialDoctor | null;
  /** Plastic only: the surgeon name the coordinator typed. */
  surgeonName: string;
  heroImage: EditorialHeroImage;
  caseImages: string[];
  hotelImages: string[];
  stays: EditorialStay[];
  transfers: EditorialTransfer[];
  lines: EditorialLine[];
  /** Authoritative per-visit amounts from the pricing engine, after visit overrides and discount allocation. */
  paymentSchedule: EditorialPayment[];
  /** Optional plan-level flight ticket; never included in a visit amount. */
  flightTicket: string | null;
  price: EditorialPrice;
  offer: EditorialOffer;
  /** Whether the warranty card is printed (veneer plans only). */
  warrantyYears: number | null;
  coordinatorName: string;
  notes: string;
  /** The doctor's diagnosis / clinical plan notes, exactly as pasted ('' when none). */
  diagnosis: string;
}
