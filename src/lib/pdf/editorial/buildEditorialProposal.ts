/**
 * Builds the `EditorialProposal` view model the 16:9 renderer prints, from:
 *  - a dental `QuotationPdfData` (every figure comes from `calculateOption`, the pricing engine), or
 *  - a plastic `PlasticPremiumInput` (every figure comes from the plastic module's own totals).
 *
 * Nothing here prices anything. Amounts are only formatted for the proposal's language; the one
 * derived figure, the saving, is the difference between the two totals the engine already
 * produced (`calculatedTotal` before the coordinator's overrides and package discount,
 * `finalTotal` after them).
 */
import { HTML_LANG, type QuotationDisplayOptions, type QuotationLanguage, type QuotationPdfData, type QuotationVisit, type TreatmentLineItem } from '../types';
import type { PlasticPremiumInput } from '../plastic/generatePlasticPremiumPdf';
import { translatePlasticItem } from '../plastic/plasticContentTranslations';
import { heroImageForItem } from '../../../data/plasticImagery';
import { dentalCaseCategory, dentalHeroPhoto, defaultDentalCases, hotelPhotosForStays } from '../../../data/clinicPhotos';
import { EDITORIAL_CLINIC } from './clinicFacts';
import type {
  EditorialDentalPlan,
  EditorialDoctor,
  EditorialLine,
  EditorialLineKind,
  EditorialOffer,
  EditorialPrice,
  EditorialProposal,
  EditorialSettings,
  EditorialStay,
  EditorialTransfer,
  EditorialVariant,
} from './types';

const SYMBOLS: Record<string, string> = { USD: '$', EUR: '€', AUD: 'A$', GBP: '£' };

/** Digit grouping per language (Arabic keeps Western digits, like the app's other PDFs). */
const NUMBER_LOCALE: Record<QuotationLanguage, string> = {
  English: 'en-US',
  Russian: 'ru-RU',
  French: 'fr-FR',
  Italian: 'it-IT',
  Spanish: 'es-ES',
  Arabic: 'en-US',
};

/** "€3 600" (Russian/French), "€3,600" (English), "€3.600" (Italian) — symbol first, as in the
 *  clinic's reference proposal. Every space becomes a no-break space so an amount never wraps. */
export function formatEditorialMoney(amount: number, currency: string, language: QuotationLanguage): string {
  const value = Number(amount) || 0;
  const digits = value
    .toLocaleString(NUMBER_LOCALE[language] ?? 'en-US', { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })
    .replace(/[\s ]/g, ' ');
  return SYMBOLS[currency] ? `${SYMBOLS[currency]}${digits}` : `${currency} ${digits}`;
}

/** Month and year of an ISO date in `language`, e.g. "February 2027" / "февраль 2027 г.". */
export function formatTravelMonth(iso: string, language: QuotationLanguage): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const locale = language === 'Arabic' ? 'ar-u-nu-latn' : HTML_LANG[language];
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

/** Day, month and year of an ISO date in `language`, e.g. "31 January 2027"; '' when not set. */
export function formatOfferDate(iso: string, language: QuotationLanguage): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return '';
  const locale = language === 'Arabic' ? 'ar-u-nu-latn' : language === 'English' ? 'en-GB' : HTML_LANG[language];
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

function offerOf(settings: EditorialSettings, language: QuotationLanguage, module: 'dental' | 'plastic'): EditorialOffer {
  const allowed = module === 'dental' ? ['whitening', 'cleaning', 'ctScan', 'extraNight'] : ['garment', 'massage', 'extraNight'];
  return {
    validUntil: formatOfferDate(settings.validUntil ?? '', language),
    terms: [...(settings.terms ?? [])],
    customTerm: (settings.customTerm ?? '').trim(),
    bonuses: (settings.bonuses ?? []).filter((bonus) => allowed.includes(bonus)),
    customBonus: (settings.customBonus ?? '').trim(),
  };
}

/** The pasted diagnosis with its line breaks kept: Windows line endings normalized, trailing
 *  spaces and blank lines at either end removed. */
function cleanDiagnosis(text: string | undefined): string {
  return (text ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/^\n+|\n+$/g, '');
}

/** The discount between the engine's two totals, or 0 when the final price is not lower. */
function discountOf(calculated: number | null | undefined, final: number): number {
  if (calculated === null || calculated === undefined) return 0;
  const difference = Math.round((calculated - final) * 100) / 100;
  return difference > 0 ? difference : 0;
}

/** `percent`: the package-discount percentage when it is the whole saving, else null. */
function priceBlock(
  final: number,
  calculated: number | null | undefined,
  deposit: number | null,
  money: (n: number) => string,
  percent: number | null = null,
): EditorialPrice {
  const savings = discountOf(calculated, final);
  return {
    final: money(final),
    original: savings > 0 && calculated !== null && calculated !== undefined ? money(calculated) : null,
    savings: savings > 0 ? money(savings) : null,
    percent: savings > 0 ? percent : null,
    deposit: deposit !== null && deposit > 0 ? money(deposit) : null,
  };
}

/** The coordinator's percentage, when nothing but the package discount lowered the price
 *  (`priced` is the package total before the discount and `calculated` before any override). */
function wholeSavingPercent(discount: { base: number; percent: number | null } | null | undefined, calculated: number): number | null {
  if (!discount || discount.percent === null) return null;
  return Math.abs(discount.base - calculated) < 0.005 ? discount.percent : null;
}

// ---------------------------------------------------------------------------------------
// Dental
// ---------------------------------------------------------------------------------------

export interface DentalEditorialOptions {
  /** Which quotation option the proposal presents (default: the first). */
  optionIndex?: number;
  settings: EditorialSettings;
  /** Lead doctor for the doctor slide (see `toEditorialDoctor`), or null for "our team". */
  doctor: EditorialDoctor | null;
  /** Before/after photos the coordinator picked or uploaded; [] = the bundled case matching
   *  the treatment category. */
  caseImages: string[];
  /** Hotel photos the coordinator uploaded; [] = the bundled photos of the selected hotel(s). */
  hotelImages: string[];
  coordinatorName: string;
}

const DEFAULT_DISPLAY: QuotationDisplayOptions = { currency: 'USD', usdToCurrencyRate: 1, showProductPrices: true, showHotelPrices: true };

export function dentalVariant(data: QuotationPdfData, optionIndex = 0): EditorialVariant {
  const option = data.options[optionIndex] ?? data.options[0];
  if (!option) return 'restorative';
  const { implants, bridge, veneers } = option.treatment;
  if (implants.quantity > 0 || bridge.quantity > 0) return 'restorative';
  return veneers.quantity > 0 ? 'aesthetic' : 'restorative';
}

export function editorialFromDental(data: QuotationPdfData, options: DentalEditorialOptions): EditorialProposal {
  const optionIndex = options.optionIndex ?? 0;
  const option = data.options[optionIndex] ?? data.options[0];
  if (!option) throw new Error('The quotation has no treatment option to present.');

  const language = data.patient.language || 'English';
  const display = data.display ?? DEFAULT_DISPLAY;
  const money = (n: number) => formatEditorialMoney(n, display.currency, language);
  const { treatment, visits, totals } = option;
  const variant = dentalVariant(data, optionIndex);
  const twoVisits = visits.count === 2 && visits.visit2 !== null;
  const visitList: Array<[1 | 2, QuotationVisit]> = [[1, visits.visit1]];
  if (twoVisits && visits.visit2) visitList.push([2, visits.visit2]);
  const visitTag = (n: 1 | 2): 1 | 2 | null => (twoVisits ? n : null);

  const lines: EditorialLine[] = [];
  const product = (kind: EditorialLineKind, item: TreatmentLineItem, visit: 1 | 2 | null, quantity = item.quantity) => {
    if (quantity <= 0) return;
    const state = !item.priceConfigured ? 'tbd' : display.showProductPrices ? 'amount' : 'included';
    lines.push({ kind, name: item.name ?? '', origin: item.origin, quantity,
      unitPrice: state === 'amount' ? money(item.finalUnitPrice) : null,
      cost: state === 'amount' ? money(quantity * item.finalUnitPrice) : null, state, visit });
  };
  product('implants', treatment.implants, visitTag(1));
  product('bridge', treatment.bridge, twoVisits ? visitTag(2) : null);
  product('crowns', treatment.crowns, twoVisits ? visitTag(1) : null, visits.visit1.crowns);
  if (twoVisits && visits.visit2) product('crowns', treatment.crowns, visitTag(2), visits.visit2.crowns);
  product('veneers', treatment.veneers, twoVisits ? visitTag(1) : null, visits.visit1.veneers);
  if (twoVisits && visits.visit2) product('veneers', treatment.veneers, visitTag(2), visits.visit2.veneers);
  for (const procedure of treatment.procedures) {
    const state = !procedure.priceConfigured ? 'tbd' : display.showProductPrices ? 'amount' : 'included';
    lines.push({ kind: 'procedure', name: procedure.name, origin: null, quantity: procedure.quantity,
      unitPrice: state === 'amount' ? money(procedure.unitPrice) : null,
      cost: state === 'amount' ? money(procedure.total) : null, state, visit: visitTag(1) });
  }

  const stays: EditorialStay[] = [];
  const transfers: EditorialTransfer[] = [];
  for (const [n, visit] of visitList) {
    if (visit.hotel) {
      const shown = display.showHotelPrices;
      stays.push({
        visit: visitTag(n),
        hotelName: visit.hotel.name,
        nights: visit.hotel.nights,
        nightly: shown ? money(visit.hotel.nightlyPrice) : null,
        total: shown ? money(visit.hotel.total) : null,
      });
      lines.push({
        kind: 'hotel',
        name: visit.hotel.name,
        origin: null,
        quantity: visit.hotel.nights,
        unitPrice: shown ? money(visit.hotel.nightlyPrice) : null,
        cost: shown ? money(visit.hotel.total) : null,
        state: shown ? 'amount' : 'included',
        visit: visitTag(n),
      });
    }
    const transfer = visit.services.transfer;
    const transferPriced = transfer.total > 0 && display.showHotelPrices;
    transfers.push({ visit: visitTag(n), amount: transferPriced ? money(transfer.total) : null });
    lines.push({
      kind: 'transfer',
      name: transfer.name,
      origin: null,
      quantity: 1,
      unitPrice: null,
      cost: transferPriced ? money(transfer.total) : null,
      state: transferPriced ? 'amount' : 'included',
      visit: visitTag(n),
    });
    const prosthesis = visit.services.prosthesis;
    if (prosthesis && prosthesis.total > 0) {
      const shown = display.showHotelPrices;
      lines.push({
        kind: 'prosthesis',
        name: prosthesis.name,
        origin: null,
        quantity: 1,
        unitPrice: null,
        cost: shown ? money(prosthesis.total) : null,
        state: shown ? 'amount' : 'included',
        visit: visitTag(n),
      });
    }
  }
  if (totals.flightTicket > 0) {
    lines.push({ kind: 'flight', name: '', origin: null, quantity: 1, unitPrice: null, cost: money(totals.flightTicket), state: 'amount', visit: null });
  }
  if (variant === 'aesthetic') {
    lines.push({ kind: 'mockup', name: '', origin: null, quantity: 1, unitPrice: null, cost: null, state: 'included', visit: null });
  }

  const dental: EditorialDentalPlan = {
    implants: treatment.implants.quantity,
    implantBrand: treatment.implants.quantity > 0 ? treatment.implants.name : null,
    implantOrigin: treatment.implants.quantity > 0 ? treatment.implants.origin : null,
    crowns: treatment.crowns.quantity,
    crownName: treatment.crowns.quantity > 0 ? treatment.crowns.name : null,
    veneers: treatment.veneers.quantity,
    veneerName: treatment.veneers.quantity > 0 ? treatment.veneers.name : null,
    bridges: treatment.bridge.quantity,
    bridgeName: treatment.bridge.quantity > 0 ? treatment.bridge.name : null,
    procedures: treatment.procedures.map((p) => ({ name: p.name, quantity: p.quantity })),
    emax: options.settings.emaxMaterial && (treatment.veneers.quantity > 0 || treatment.crowns.quantity > 0),
  };

  const category = dentalCaseCategory({ implants: dental.implants, bridges: dental.bridges, veneers: dental.veneers, crowns: dental.crowns });
  const caseImages = options.caseImages.length ? options.caseImages.slice(0, 4) : defaultDentalCases(category);
  const hero = dentalHeroPhoto(category);
  const hotels = visitList.flatMap(([, visit]) => (visit.hotel ? [{ id: visit.hotel.id, name: visit.hotel.name }] : []));
  const patientName = language === 'Arabic' ? data.patient.arabicName || data.patient.name : data.patient.name;

  return {
    module: 'dental',
    variant,
    language,
    offerType: options.settings.offerType,
    patientName,
    travelPeriod: options.settings.travelPeriod.trim(),
    nights: visits.visit1.hotel?.nights ?? null,
    dental,
    procedures: [],
    allBariatric: false,
    doctor: options.doctor,
    surgeonName: '',
    heroImage: hero ? { src: hero, focus: 'cover' } : { src: caseImages[0] ?? '', focus: 'lower-right' },
    caseImages,
    hotelImages: options.hotelImages.length ? options.hotelImages.slice(0, 4) : hotelPhotosForStays(hotels),
    stays,
    transfers,
    lines,
    paymentSchedule: [
      { visit: 1 as const, amount: money(visits.visit1.finalTotal) },
      ...(twoVisits && visits.visit2 ? [{ visit: 2 as const, amount: money(visits.visit2.finalTotal) }] : []),
    ],
    flightTicket: totals.flightTicket > 0 ? money(totals.flightTicket) : null,
    price: priceBlock(
      totals.finalTotal,
      totals.calculatedTotal,
      options.settings.deposit,
      money,
      wholeSavingPercent(totals.packageDiscount, totals.calculatedTotal - totals.flightTicket),
    ),
    offer: offerOf(options.settings, language, 'dental'),
    warrantyYears: treatment.veneers.quantity > 0 ? EDITORIAL_CLINIC.veneerWarrantyYears : null,
    coordinatorName: options.coordinatorName.trim(),
    notes: data.notes?.trim() ?? '',
    diagnosis: cleanDiagnosis(options.settings.diagnosis),
  };
}

// ---------------------------------------------------------------------------------------
// Plastic surgery
// ---------------------------------------------------------------------------------------

export interface PlasticEditorialOptions {
  settings: EditorialSettings;
  caseImages: string[];
  hotelImages: string[];
  coordinatorName: string;
}

export function editorialFromPlastic(input: PlasticPremiumInput, options: PlasticEditorialOptions): EditorialProposal {
  if (input.items.length === 0) throw new Error('No procedure selected.');
  const language = input.language;
  const money = (n: number) => formatEditorialMoney(n, input.currency, language);
  const packaged = Boolean(input.packagePrice);
  const translated = input.items.map((item) => translatePlasticItem(item, language));

  const lines: EditorialLine[] = input.amounts.surgeryItems.map((surgery) => {
    const index = input.items.findIndex((item) => item.name === surgery.name);
    return {
      kind: 'surgery',
      name: index >= 0 ? translated[index].name : surgery.name,
      origin: null,
      quantity: 1,
      unitPrice: null,
      cost: packaged ? null : money(surgery.amount),
      state: packaged ? 'included' : 'amount',
      visit: null,
    };
  });

  const stays: EditorialStay[] = [];
  if (input.hotelName && input.hotelNights > 0) {
    const nightly = !packaged && input.amounts.hotelNightly !== null && input.amounts.hotelNightly !== undefined ? money(input.amounts.hotelNightly) : null;
    stays.push({ visit: null, hotelName: input.hotelName, nights: input.hotelNights, nightly, total: packaged ? null : money(input.amounts.hotel) });
    lines.push({
      kind: 'hotel',
      name: input.hotelName,
      origin: null,
      quantity: input.hotelNights,
      unitPrice: nightly,
      cost: packaged ? null : money(input.amounts.hotel),
      state: packaged ? 'included' : 'amount',
      visit: null,
    });
  }

  const transfers: EditorialTransfer[] = [];
  if (input.transferIncluded) {
    const amount = !packaged && input.amounts.transfer > 0 ? money(input.amounts.transfer) : null;
    transfers.push({ visit: null, amount });
    lines.push({ kind: 'transfer', name: '', origin: null, quantity: 1, unitPrice: null, cost: amount, state: amount ? 'amount' : 'included', visit: null });
  }

  const hero = heroImageForItem(input.items[0]);
  const gallery = options.caseImages.length ? options.caseImages : input.gallery;

  return {
    module: 'plastic',
    variant: 'plastic',
    language,
    offerType: options.settings.offerType,
    patientName: input.patientName,
    travelPeriod: options.settings.travelPeriod.trim() || formatTravelMonth(input.travelDate, language),
    nights: input.hotelName && input.hotelNights > 0 ? input.hotelNights : null,
    dental: null,
    procedures: translated.map((item) => ({ name: item.name, category: item.category, stay: item.stay, hospitalStay: item.hospitalStay })),
    allBariatric: input.items.every((item) => item.category === 'Bariatric'),
    doctor: null,
    surgeonName: input.doctorName.trim(),
    heroImage: { src: hero, focus: 'cover' },
    caseImages: gallery.length ? gallery.slice(0, 4) : [hero],
    hotelImages: options.hotelImages.length ? options.hotelImages.slice(0, 4) : hotelPhotosForStays(input.hotelName ? [{ name: input.hotelName }] : []),
    stays,
    transfers,
    lines,
    paymentSchedule: [],
    flightTicket: null,
    price: priceBlock(
      input.amounts.total,
      input.amounts.calculatedTotal,
      options.settings.deposit,
      money,
      wholeSavingPercent(input.amounts.packageDiscount, input.amounts.calculatedTotal ?? input.amounts.total),
    ),
    offer: offerOf(options.settings, language, 'plastic'),
    warrantyYears: null,
    coordinatorName: options.coordinatorName.trim(),
    notes: input.coordinatorNote.trim(),
    diagnosis: cleanDiagnosis(options.settings.diagnosis),
  };
}
