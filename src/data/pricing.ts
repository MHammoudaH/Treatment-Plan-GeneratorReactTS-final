/**
 * DutyAI official pricing catalog.
 * Ported verbatim from the legacy `Data/pricing.js` (`window.DUTY_PRICING`).
 * Source: Duty Clinic - Sales Price List.xlsx
 * Prices are official base prices. Coordinator markup/overrides are applied
 * separately by the pricing engine (see src/lib/pricing/engine.ts).
 *
 * MULTI-CURRENCY: EUR is the clinic's canonical price-list currency. All dental catalog
 * prices are stored in EUR and converted automatically to USD / AUD / GBP using live
 * "1 EUR = X" rates. Hotel prices remain in their existing USD catalog and conversion
 * flow; transfer is a EUR-priced service. The Bariatric / Plastic modules retain their
 * existing EUR-based catalog behaviour.
 */

export type Currency = 'USD' | 'EUR' | 'AUD' | 'GBP';

export const CURRENCIES: readonly Currency[] = ['USD', 'EUR', 'AUD', 'GBP'];

/** Price record retained for compatibility. EUR is the canonical clinic price; null in
 *  EUR means the item is not priced in the official list and requires a manual override. */
export interface PriceValue {
  usd: number | null;
  eur: number | null;
  aud: number | null;
  gbp: number | null;
}

/** Legacy USD-only price helper; not used for the authoritative dental catalog. */
export function usdOnly(usd: number): PriceValue {
  return { usd, eur: null, aud: null, gbp: null };
}

/** Legacy mixed-currency helper; the dental master list uses EUR-only prices. */
export function usdAndEur(usd: number, eur: number): PriceValue {
  return { usd, eur, aud: null, gbp: null };
}

/** A EUR master price; all display currencies derive from it automatically. */
export function eurOnly(eur: number): PriceValue {
  return { usd: null, eur, aud: null, gbp: null };
}

/** No price configured in any currency yet — the coordinator must enter a final price via
 *  `ProcedureSelection.finalUnitPriceOverride`. Never a stand-in for $0/€0. */
export function noPrice(): PriceValue {
  return { usd: null, eur: null, aud: null, gbp: null };
}

/** A EUR master price converted at the live EUR-to-display-currency rate. */
export function convertFromEur(eur: number, eurToCurrencyRate: number): number {
  return Math.round(eur * eurToCurrencyRate);
}

/** Kept for legacy callers outside the canonical dental catalog. */
export function convertFromUsd(usd: number, usdToCurrencyRate: number): number {
  return Math.round(usd * usdToCurrencyRate);
}

/**
 * Resolve every catalog price from its canonical EUR value. Non-EUR display currencies
 * are converted at the live "1 EUR = X currency" rate. Legacy USD-only values are not
 * silently used as a fallback for official dental prices.
 */
/** Legacy multi-currency resolver retained for the Plastic/Bariatric catalogs. */
export function priceFor(value: PriceValue, currency: Currency, usdToCurrencyRate = 1): number | null {
  const explicit = currency === 'USD' ? value.usd : currency === 'EUR' ? value.eur : currency === 'AUD' ? value.aud : value.gbp;
  if (explicit !== null) return explicit;
  if (currency === 'USD' || value.usd === null) return null;
  return convertFromUsd(value.usd, usdToCurrencyRate);
}

/** Dental resolver: every display currency derives from the official EUR master price. */
export function dentalPriceFor(value: PriceValue, currency: Currency, usdToCurrencyRate = 1, eurToUsdRate = 1.09): number | null {
  if (value.eur === null) return null;
  if (currency === 'EUR') return value.eur;
  return convertFromEur(value.eur, eurToUsdRate * usdToCurrencyRate);
}

export function hasPrice(value: PriceValue, currency: Currency, usdToCurrencyRate = 1): boolean {
  return priceFor(value, currency, usdToCurrencyRate) !== null;
}

export interface CrownCatalogItem {
  id: string;
  name: string;
  displayName?: string;
  /** Informational EUR display text for catalog prices published as a range (e.g. €120–150+). */
  priceNote?: string;
  price: PriceValue;
}

export interface ImplantCatalogItem {
  id: string;
  name: string;
  displayName?: string;
  origin: string;
  price: PriceValue;
}

/** Groups `PRICING.procedures` for the coordinator's UI. Existing dental add-on procedures
 *  (bone grafting, sinus lifting, ...) are 'Dental'; the Bariatric and Plastic / Aesthetic
 *  catalogs added alongside them are their own categories so the option-builder UI can group,
 *  tab and search them instead of rendering one giant flat list. */
export type ProcedureCategory = 'Dental' | 'Bariatric' | 'Plastic';

/** Display-only reference range for procedures the clinic quotes as "€min–€max" rather than one
 *  fixed figure (e.g. Gastric Balloon). NEVER auto-selected as the final price — `price` stays
 *  unconfigured (`noPrice()`) for these, so the coordinator must still enter an explicit final
 *  price via `ProcedureSelection.finalUnitPriceOverride`; this is shown next to that field purely
 *  as the clinic's quoted range. */
export interface ProcedureCatalogItem {
  id: string;
  name: string;
  price: PriceValue;
  /** Present only for quantity-based procedures (e.g. "1 cc", "one side", "per arch"). */
  unit?: string;
  /** UI grouping — defaults to 'Dental' when omitted (all pre-existing entries). */
  category?: ProcedureCategory;
  /** Reference min–max, EUR, for procedures quoted as a range instead of one fixed price. See
   *  the interface doc comment — display-only, never used to compute a price. */
  priceRange?: { min: number; max: number };
  /** Informational note shown beside the procedure (e.g. J-Plasma's "must be combined with
   *  liposuction"). Purely explanatory — never affects pricing. */
  note?: string;
  /** False for procedures the clinic does not currently perform (e.g. Cat Eyes / Fox Eyes,
   *  Lip Lifting) — kept as catalog entries for completeness but must never be selectable.
   *  Defaults to true (selectable) when omitted. */
  available?: boolean;
  /** When set, the coordinator picks the quantity from these values (e.g. 1 or 2 jaws) instead
   *  of typing a free number. Only meaningful together with `unit`. */
  quantityChoices?: number[];
}

/** A full-arch prosthetic bridge, priced independently per currency and billed
 *  `unit price × quantity` (one bridge per arch treated, see engine.ts). */
export interface BridgeCatalogItem {
  id: string;
  name: string;
  price: PriceValue;
}

export interface HotelRoomOption {
  name: string;
  price: number;
}

export interface HotelCatalogItem {
  id: string;
  name: string;
  currency: 'USD';
  /** Nightly price per room type, for hotels with a simple single/double/triple structure. */
  single?: number | null;
  double?: number | null;
  triple?: number | null;
  /** Present instead of single/double/triple for hotels with a non-standard room list. */
  roomOptions?: HotelRoomOption[];
  /** Informational: original currency the hotel quoted in, before conversion to USD. */
  originalCurrency?: string;
  originalPrices?: { single?: number; double?: number };
  conversionRate?: number;
  /** Informational: free-text validity window for the quoted rate. */
  validity?: string;
}

export interface FinancingRules {
  eligibleCountries: string[];
  markupPercent: number;
  installmentAmount: number;
  maximumTermMonths: number;
}

/** Veneers share the crown item shape (no origin) but are a separate catalog/line — an option
 *  can carry crowns, veneers, both, or neither, independently of implants. */
export type VeneerCatalogItem = CrownCatalogItem;

export interface PricingCatalog {
  crowns: CrownCatalogItem[];
  veneers: VeneerCatalogItem[];
  implants: ImplantCatalogItem[];
  procedures: ProcedureCatalogItem[];
  bridges: BridgeCatalogItem[];
  hotels: HotelCatalogItem[];
  financing: FinancingRules;
}

export const PRICING: PricingCatalog = {
  crowns: [
    { id: 'ivoclar-zirconia', name: 'Zirconium · Ivoclar (Swiss)', price: noPrice(), priceNote: '€120–150+ — coordinator confirms the final unit price' },
    { id: 'emax', name: 'E-Max Crown', price: eurOnly(165) },
    { id: 'katana-zirconia', name: 'Zirconium · Katana (Japan)', price: eurOnly(150) },
    { id: 'monolithic', name: 'Zirconium Crown · Monolithic zirconia', price: eurOnly(170) },
    { id: 'multilayer', name: 'Zirconium Crowns Multilayer', price: noPrice() },
    { id: 'porcelain-crown', name: 'Porcelain Crown', price: eurOnly(120) },
    { id: 'straumann-zirconia', name: 'Straumann Crown', displayName: 'Straumann Crown', price: eurOnly(175) },
  ],
  veneers: [
    { id: 'veneers', name: 'E-Max Veneer', price: eurOnly(165) },
  ],
  implants: [
    { id: 'venus', name: 'Turkish Implants Venus', displayName: 'Venus · Turkey', origin: 'Turkish', price: eurOnly(200) },
    { id: 'medigma', name: 'German Implants Medigma', displayName: 'Medigma · Germany', origin: 'German', price: eurOnly(250) },
    { id: 'bego', name: 'German Implants Bego', displayName: 'BEGO · Germany', origin: 'German', price: eurOnly(350) },
    { id: 'iml-swiss', name: 'IML · Swiss', displayName: 'IML', origin: 'Swiss', price: eurOnly(350) },
    { id: 'neodent', name: 'Neodent by Straumann', origin: 'Swiss', price: eurOnly(400) },
    { id: 'medentika', name: 'Medentika by Straumann', displayName: 'Medentika by Straumann', origin: 'Swiss', price: eurOnly(450) },
    { id: 'straumann', name: 'Swiss Implants Straumann', displayName: 'Straumann · Swiss', origin: 'Swiss', price: eurOnly(650) },
    { id: 'zygomatic-straumann', name: 'Zygomatic Implant · Straumann', displayName: 'Zygomatic Straumann Implant', origin: 'Swiss', price: eurOnly(2900) },
    { id: 'zygomatic-nobel-biocare', name: 'Zygomatic Implant · Nobel Biocare', displayName: 'Zygomatic Nobel Biocare', origin: 'Other', price: eurOnly(3000) },
    // Legacy brands absent from the confirmed list stay selectable only with a coordinator-entered price.
    { id: 'hiossen', name: 'American Implants Hiossen', displayName: 'Hiossen', origin: 'American', price: noPrice() },
    { id: 'zimmer', name: 'American Implants Zimmer', displayName: 'Zimmer', origin: 'American', price: noPrice() },
    { id: 'nobel-biocare', name: 'Nobel Biocare', origin: 'Other', price: noPrice() },
    { id: 'megagen', name: 'Korean Implants Megagen', displayName: 'Megagen', origin: 'Korean', price: noPrice() },
    { id: 'osstem', name: 'Korean Implants Osstem', displayName: 'Osstem', origin: 'Korean', price: noPrice() },
    { id: 'straumann-blt', name: 'Swiss Implants Straumann BLT', displayName: 'Straumann BLT', origin: 'Swiss', price: noPrice() },
    { id: 'straumann-blx', name: 'Swiss Implants Straumann BLX', displayName: 'Straumann BLX', origin: 'Swiss', price: noPrice() },
  ],
  procedures: [
    { id: 'bone-graft', name: 'Bone Grafting', price: noPrice(), unit: '1 cc', category: 'Dental' },
    { id: 'sinus-1', name: 'Sinus Lifting · Simple', price: eurOnly(300), category: 'Dental' },
    { id: 'sinus-2', name: 'Sinus Lifting + Bone Graft · Complicated', price: eurOnly(450), category: 'Dental' },
    { id: 'surgical-extraction', name: 'Surgical Extraction', price: eurOnly(125), category: 'Dental' },
    { id: 'normal-extraction', name: 'Normal Extraction', price: eurOnly(60), category: 'Dental' },
    { id: 'implant-removal', name: 'Implants Removal', price: noPrice(), category: 'Dental' },
    { id: 'root-canal', name: 'Root Canal', price: eurOnly(60), category: 'Dental' },
    { id: 're-treatment', name: 'Root Canal Re-treatment', price: eurOnly(125), category: 'Dental' },
    { id: 'teeth-cleaning', name: 'Teeth Cleaning', price: eurOnly(60), category: 'Dental' },
    { id: 'zoom-whitening', name: 'Zoom Whitening', price: eurOnly(300), category: 'Dental' },
    { id: 'temporary-denture', name: 'Temporary Denture', price: eurOnly(125), unit: 'per jaw', quantityChoices: [1, 2], category: 'Dental' },
    { id: 'gingivectomy', name: 'Gingivectomy', price: eurOnly(350), category: 'Dental' },
    {
      id: 'titanium-bar',
      name: 'Titanium Bar (Not a Bridge) — Full Arch',
      price: noPrice(),
      unit: 'per jaw',
      quantityChoices: [1, 2],
      category: 'Dental',
    },
    { id: 'fillings', name: 'Fillings', price: noPrice(), category: 'Dental' },
    // Added by coordinator-updates.js in production (procedureSource()) — kept here as
    // first-class catalog entries rather than a runtime patch.
    { id: 'general-anesthesia', name: 'General Anesthesia', price: noPrice(), category: 'Dental' },
    { id: 'hiv-protocol', name: 'HIV Protocol for a patient with HIV', price: noPrice(), category: 'Dental' },

    // -----------------------------------------------------------------------------------
    // BARIATRIC — source: Duty Clinic Sales Price List (Bariatric section). All prices are
    // the clinic's official EUR list; USD/AUD are intentionally left unconfigured (`noPrice()`
    // components stay null) rather than derived from EUR — see the module doc comment and
    // `priceFor()`. Ranges are display-only reference figures (`priceRange`); the coordinator
    // must still enter one explicit final price via `finalUnitPriceOverride`.
    // -----------------------------------------------------------------------------------
    { id: 'gastric_botox', name: 'Gastric Botox', price: noPrice(), priceRange: { min: 1350, max: 2700 }, category: 'Bariatric' },
    { id: 'gastric_balloon', name: 'Gastric Balloon', price: noPrice(), priceRange: { min: 1300, max: 4000 }, category: 'Bariatric' },
    { id: 'elipse_balloon', name: 'Elipse Balloon', price: noPrice(), priceRange: { min: 3000, max: 3500 }, category: 'Bariatric' },
    { id: 'gastric_sleeve', name: 'Gastric Sleeve', price: eurOnly(2700), category: 'Bariatric' },
    { id: 'gastric_plication', name: 'Gastric Plication', price: noPrice(), priceRange: { min: 3000, max: 5000 }, category: 'Bariatric' },
    { id: 'gastric_bypass', name: 'Gastric Bypass', price: eurOnly(3400), category: 'Bariatric' },
    { id: 'gastric_mini_bypass', name: 'Gastric Mini-Bypass', price: eurOnly(2900), category: 'Bariatric' },
    { id: 'sadi_s', name: 'SADI-S / Bypass SADI-S', price: eurOnly(3600), category: 'Bariatric' },
    { id: 'bari_clip', name: 'Bari-Clip', price: eurOnly(7000), category: 'Bariatric' },
    { id: 'gastric_band', name: 'Gastric Band', price: noPrice(), category: 'Bariatric' },

    // -----------------------------------------------------------------------------------
    // PLASTIC / AESTHETIC — source: Duty Clinic Sales Price List (Plastic/Aesthetic section).
    // Same EUR-only / no-conversion rule as Bariatric above.
    // -----------------------------------------------------------------------------------
    { id: 'vaser_liposuction_4d', name: 'Vaser Liposuction 4D', price: noPrice(), category: 'Plastic' },
    { id: 'bbl_fat_transfer', name: 'BBL / Brazilian Butt Lift by Fat Transfer', price: noPrice(), category: 'Plastic' },
    { id: 'abdominoplasty', name: 'Abdominoplasty / Tummy Tuck', price: noPrice(), category: 'Plastic' },
    { id: 'arm_lifting', name: 'Arm Lifting / Brachioplasty', price: noPrice(), category: 'Plastic' },
    { id: 'thigh_lifting', name: 'Thigh Lifting', price: noPrice(), category: 'Plastic' },
    {
      id: 'breast_augmentation_silicone',
      name: 'Breast Augmentation / Silicone Implant',
      price: noPrice(),
      category: 'Plastic',
      note: 'No standalone catalog price — choose a specific implant brand/lift variant (Silimed, Motiva, Mentor, Cereform) below.',
    },
    { id: 'breast_reduction', name: 'Breast Reduction', price: noPrice(), category: 'Plastic' },
    { id: 'breast_lifting_mastopexy', name: 'Breast Lifting / Mastopexy', price: eurOnly(2900), category: 'Plastic', note: 'Without silicone.' },
    { id: 'gynecomastia', name: 'Gynecomastia', price: eurOnly(2900), category: 'Plastic' },
    { id: 'face_neck_lifting', name: 'Face & Neck Lifting', price: noPrice(), category: 'Plastic' },
    { id: 'blepharoplasty', name: 'Blepharoplasty', price: eurOnly(2000), category: 'Plastic' },
    { id: 'rhinoplasty', name: 'Rhinoplasty / Nose Job', price: eurOnly(2900), category: 'Plastic' },
    { id: 'septoplasty', name: 'Septoplasty', price: eurOnly(2900), category: 'Plastic' },
    { id: 'otoplasty', name: 'Otoplasty / Ear Reshaping', price: noPrice(), category: 'Plastic' },
    { id: 'mommy_makeover', name: 'Mommy Makeover', price: noPrice(), category: 'Plastic' },
    { id: 'bichectomy', name: 'Bichectomy / Buccal Fat Removal', price: noPrice(), category: 'Plastic' },
    { id: 'six_pack_surgery', name: 'Six-Pack Surgery / Abdominal Etching & Sculpting', price: eurOnly(3200), category: 'Plastic' },
    {
      id: 'j_plasma',
      name: 'J-Plasma',
      price: noPrice(),
      category: 'Plastic',
      note: 'Must be combined with liposuction. No standalone price — see "1–3 Areas Liposuction + 1–3 Areas J-Plasma" below.',
    },
    { id: 'labiaplasty', name: 'Labiaplasty', price: eurOnly(1900), category: 'Plastic' },
    { id: 'vaginoplasty', name: 'Vaginoplasty / Vaginal Rejuvenation', price: eurOnly(1900), category: 'Plastic' },
    { id: 'rhinoplasty_cartilage', name: 'Rhinoplasty with Cartilage', price: eurOnly(3600), category: 'Plastic' },
    { id: 'varicose_veins_ablation', name: 'Varicose Veins / Endovenous Ablation', price: noPrice(), category: 'Plastic' },
    { id: 'penis_enlargement_fat', name: 'Penis Enlargement by Fat / Penile Fat Injection', price: eurOnly(1900), category: 'Plastic' },
    { id: 'penis_extension', name: 'Penis Extension / Lengthening', price: eurOnly(1900), category: 'Plastic' },
    { id: 'penis_lengthening_enlargement', name: 'Penis Lengthening + Enlargement with Fat', price: eurOnly(3500), category: 'Plastic' },
    { id: 'fat_injection_hands', name: 'Fat Injection into Hands', price: noPrice(), category: 'Plastic' },
    { id: 'eyebrow_lift', name: 'Eyebrow Lift', price: noPrice(), category: 'Plastic' },
    { id: 'umbilical_hernia', name: 'Umbilical Hernia', price: noPrice(), category: 'Plastic', note: 'No standalone price — quoted together with the combined procedure.' },
    { id: 'hymen_repair', name: 'Hymen Repair / Hymenoplasty', price: eurOnly(1900), category: 'Plastic' },
    { id: 'jaw_silicone', name: 'Jaw Silicone', price: eurOnly(1600), category: 'Plastic' },
    { id: 'jaw_line_filler', name: 'Jaw Line — Jaw Silicone + 4 ml Filler', price: eurOnly(2500), category: 'Plastic' },
    { id: 'butt_silicone_sebbin_polytech', name: 'Butt Silicone — Sebbin / Polytech', price: eurOnly(4500), category: 'Plastic' },
    { id: 'butt_silicone_implantech_fda', name: 'Butt Silicone — Implantech American FDA Approved', price: eurOnly(4950), category: 'Plastic' },

    // Priced variants / combinations — kept as separate catalog entries (never collapsed into
    // a generic procedure), per the source price list.
    { id: 'dimple_one_side', name: 'Dimple — One Side', price: eurOnly(400), category: 'Plastic' },
    { id: 'dimple_two_sides', name: 'Dimple — Two Sides', price: eurOnly(700), category: 'Plastic' },
    { id: 'rhinoplasty_double_chin_lipo', name: 'Rhinoplasty + Double Chin Liposuction', price: eurOnly(4000), category: 'Plastic' },
    { id: 'revision_rhinoplasty', name: 'Second Rhinoplasty / Revision Rhinoplasty', price: eurOnly(4000), category: 'Plastic' },
    { id: 'laser_rhinoplasty', name: 'Laser Rhinoplasty', price: eurOnly(2900), category: 'Plastic' },
    { id: 'breast_nipple', name: 'Breast Nipple', price: eurOnly(1100), category: 'Plastic' },
    { id: 'breast_aug_silimed_circular', name: 'Breast Augmentation — Silimed Circular', price: eurOnly(2950), category: 'Plastic' },
    { id: 'breast_lift_silimed_circular', name: 'Breast Silicone + Lifting — Silimed Circular', price: eurOnly(3500), category: 'Plastic' },
    { id: 'breast_aug_motiva_circular', name: 'Breast Augmentation — Motiva Circular', price: eurOnly(3200), category: 'Plastic' },
    { id: 'breast_aug_motiva_teardrop', name: 'Breast Augmentation — Motiva Teardrop', price: eurOnly(3400), category: 'Plastic' },
    { id: 'breast_lift_motiva_circular', name: 'Breast Silicone + Lifting — Motiva Circular', price: eurOnly(3700), category: 'Plastic' },
    { id: 'breast_lift_motiva_teardrop', name: 'Breast Silicone + Lifting — Motiva Teardrop', price: eurOnly(3900), category: 'Plastic' },
    { id: 'breast_aug_mentor_circular', name: 'Breast Augmentation — Mentor Circular', price: eurOnly(3400), category: 'Plastic' },
    { id: 'breast_aug_mentor_teardrop', name: 'Breast Augmentation — Mentor Teardrop', price: eurOnly(3600), category: 'Plastic' },
    { id: 'breast_lift_mentor_circular', name: 'Breast Silicone + Lifting — Mentor Circular', price: eurOnly(3900), category: 'Plastic' },
    { id: 'breast_lift_mentor_teardrop', name: 'Breast Silicone + Lifting — Mentor Teardrop', price: eurOnly(4100), category: 'Plastic' },
    { id: 'breast_aug_cereform_circular', name: 'Breast Augmentation — Cereform Circular', price: eurOnly(4400), category: 'Plastic' },
    { id: 'breast_aug_cereform_teardrop', name: 'Breast Augmentation — Cereform Teardrop', price: eurOnly(4600), category: 'Plastic' },
    { id: 'breast_lift_cereform_circular', name: 'Breast Silicone + Lifting — Cereform Circular', price: eurOnly(4900), category: 'Plastic' },
    { id: 'breast_lift_cereform_teardrop', name: 'Breast Silicone + Lifting — Cereform Teardrop', price: eurOnly(5000), category: 'Plastic' },
    { id: 'lifting_without_liposuction', name: 'Only Lifting Without Liposuction', price: eurOnly(2500), category: 'Plastic' },
    { id: 'liposuction_3_areas', name: '3 Areas Liposuction', price: eurOnly(2500), category: 'Plastic' },
    { id: 'liposuction_3_areas_bbl', name: '3 Areas Liposuction + BBL', price: eurOnly(3500), category: 'Plastic' },
    { id: 'liposuction_jplasma_combo', name: '1–3 Areas Liposuction + 1–3 Areas J-Plasma', price: eurOnly(3600), category: 'Plastic' },
    { id: 'lipo3_motiva_circular_no_lift', name: '3 Areas Lipo + Motiva Circular Breast Silicone Without Lifting', price: eurOnly(4700), category: 'Plastic' },
    { id: 'lipo3_motiva_circular_with_lift', name: '3 Areas Lipo + Motiva Circular Breast Silicone With Lifting', price: eurOnly(5200), category: 'Plastic' },
    { id: 'lipo3_breast_bbl', name: '3 Areas Lipo + Breast Silicone ± Lifting + BBL', price: eurOnly(5500), category: 'Plastic' },
    { id: 'lipo3_rhinoplasty', name: '3 Areas Lipo + Rhinoplasty', price: eurOnly(4100), category: 'Plastic' },
    { id: 'lipo3_breast_rhinoplasty', name: '3 Areas Lipo + Breast Silicone ± Lifting + Rhinoplasty', price: eurOnly(6500), category: 'Plastic' },
    { id: 'vaginal_rejuvenation_labiaplasty', name: 'Vaginal Rejuvenation + Labiaplasty', price: eurOnly(3500), category: 'Plastic' },
    { id: 'vaginal_rejuvenation_labiaplasty_hymen', name: 'Vaginal Rejuvenation + Labiaplasty + Hymen Repair', price: eurOnly(5000), category: 'Plastic' },

    // Not currently performed — kept as catalog entries for completeness; `available: false`
    // means the coordinator UI must never let these be selected (see OptionCard.tsx).
    { id: 'cat_eyes_fox_eyes', name: 'Cat Eyes / Fox Eyes (surgical)', price: noPrice(), category: 'Plastic', available: false, note: 'Not currently offered by the clinic.' },
    { id: 'lip_lifting', name: 'Lip Lifting', price: noPrice(), category: 'Plastic', available: false, note: 'Not currently offered by the clinic.' },
  ],
  // The full-arch bridge is no longer offered — the Titanium Bar (per jaw, in `procedures`)
  // replaces it. Kept as an empty list so the engine's dormant bridge line still type-checks.
  bridges: [],
  hotels: [
    { id: 'tryp-wyndham-topkapi', name: 'Tryp by Wyndham Istanbul Topkapi', single: 65, double: 65, triple: 95, currency: 'USD' },
    { id: 'ibis-merter', name: 'IBIS Merter', single: 75, double: 75, triple: 105, currency: 'USD', validity: 'Until 30.8' },
    { id: 'hampton-merter', name: 'Hampton by Hilton Istanbul Merter', single: 65, double: 65, triple: 90, currency: 'USD', validity: 'Until 30.8' },
    { id: 'ramada-merter', name: 'Ramada Merter', single: 75, double: 75, triple: 95, currency: 'USD' },
    {
      id: 'rios-edition',
      name: 'Rios Edition Hotel',
      roomOptions: [
        { name: 'Single/Double — Standard', price: 55 },
        { name: 'Single/Double — Jacuzzi', price: 95 },
        { name: 'Triple — Standard', price: 75 },
      ],
      currency: 'USD',
    },
    { id: 'gunes-merter', name: 'Güneş Hotel Merter', single: 60, double: 60, triple: null, currency: 'USD', validity: 'Until 30.8' },
    {
      id: 'eresin-topkapi',
      name: 'Eresin Hotels Topkapı 5',
      single: 81.2,
      double: 92.8,
      triple: null,
      currency: 'USD',
      originalCurrency: 'EUR',
      originalPrices: { single: 70, double: 80 },
      conversionRate: 1.16,
      validity: 'Until 30.8',
    },
    {
      id: 'novotel-zeytinburnu',
      name: 'Novotel Zeytinburnu',
      single: 87,
      double: 98.6,
      triple: null,
      currency: 'USD',
      originalCurrency: 'EUR',
      originalPrices: { single: 75, double: 85 },
      conversionRate: 1.16,
      validity: 'Until 30.08',
    },
    {
      id: 'ottoperla',
      name: 'Ottoperla Hotel',
      single: 81.2,
      double: 92.8,
      triple: null,
      currency: 'USD',
      originalCurrency: 'EUR',
      originalPrices: { single: 70, double: 80 },
      conversionRate: 1.16,
      validity: 'Until 1.09',
    },
    { id: 'business-life-bakirkoy', name: 'Business Life Hotel & SPA Bakırköy', single: 45, double: 50, triple: 65, currency: 'USD', validity: '31.8' },
    { id: 'holiday-inn-old-city-fatih', name: 'Holiday Inn Old City Fatih', single: 75, double: 75, triple: 115, currency: 'USD', validity: 'Until 30.07' },
    { id: 'akgun-istanbul', name: 'Akgün İstanbul Hotel', single: 75, double: 85, triple: 110, currency: 'USD', validity: '31.10' },
    {
      id: 'ottomans-life-deluxe',
      name: "Ottoman's Life Hotel Deluxe",
      single: 98.6,
      double: 110.2,
      triple: null,
      currency: 'USD',
      originalCurrency: 'EUR',
      originalPrices: { single: 85, double: 95 },
      conversionRate: 1.16,
      validity: '31.10',
    },
  ],
  financing: {
    eligibleCountries: ['United States', 'Canada'],
    markupPercent: 20,
    installmentAmount: 3900,
    maximumTermMonths: 24,
  },
};

/** Flat clinic-standard prices used by the pricing engine's defaults (legacy: hardcoded
 *  constants inside coordinator-final-pricing.js, now first-class catalog values).
 *  Hotel/transfer/prosthesis logistics pricing is USD-only by design (unchanged from the
 *  legacy app) — the multi-currency architecture below applies to the clinical treatment
 *  items (implants, crowns, procedures, bridges) named in the pricing brief. */
export const STANDARD_TRANSFER_USD = 150; // Legacy USD logistics value; standard transfer is now EUR-priced at €140.
export const STANDARD_TRANSFER_EUR = 140;
export const STANDARD_PROSTHESIS_USD = 200;

/** Coordinator markup-percent presets, keyed by base unit price band.
 *  Legacy source: `getUnitMarkupOptions()` / `updateMarkupOptions()` in app.js. */
export function markupPresetsForPrice(price: number): number[] {
  if (price >= 50 && price <= 350) return [20, 25, 30, 35];
  if (price > 350 && price <= 750) return [10, 12, 15];
  if (price > 750) return [5, 7];
  return [0];
}
