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
export const EDITORIAL_OFFER_TYPES = ['personal', 'special', 'holiday', 'christmas'] as const;
export type EditorialOfferType = (typeof EDITORIAL_OFFER_TYPES)[number];

/** Labels for the coordinator's offer-type dropdown (English UI). */
export const EDITORIAL_OFFER_LABELS: Record<EditorialOfferType, string> = {
  personal: 'Personalized proposal',
  special: 'Special offer',
  holiday: 'Holiday offer',
  christmas: 'Christmas offer',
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
}

export const DEFAULT_EDITORIAL_SETTINGS: EditorialSettings = {
  offerType: 'personal',
  travelPeriod: '',
  deposit: null,
  emaxMaterial: false,
  diagnosis: '',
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

export interface EditorialPrice {
  final: string;
  /** Only set when there is a discount: the calculated price before it. */
  original: string | null;
  savings: string | null;
  deposit: string | null;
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
  price: EditorialPrice;
  /** Whether the warranty card is printed (veneer plans only). */
  warrantyYears: number | null;
  coordinatorName: string;
  notes: string;
  /** The doctor's diagnosis / clinical plan notes, exactly as pasted ('' when none). */
  diagnosis: string;
}
