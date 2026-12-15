/**
 * The coordinator's package discount: a percentage of the package, or a fixed amount off it,
 * with the resulting price rounded DOWN to a clean figure (so the patient never pays more than
 * the discount promises).
 *
 * The base is the package as already priced — every visit's final total (after any per-visit
 * override) in the dental wizard, the final total (after any manual total) in the plastic
 * module. The flight ticket is never part of it: it is a pass-through cost, not the clinic's.
 *
 * Used by the pricing engine (`calculateOption`) and by the plastic module's totals, so every
 * PDF, saved quote and on-screen total shows the same discounted price.
 */

export const PACKAGE_DISCOUNT_MODES = ['none', 'percent', 'amount'] as const;
export type PackageDiscountMode = (typeof PACKAGE_DISCOUNT_MODES)[number];

/** Round the discounted price down to a multiple of this (1 = whole currency units). */
export const PACKAGE_DISCOUNT_ROUNDING = [1, 10, 50, 100] as const;
export type PackageDiscountRounding = (typeof PACKAGE_DISCOUNT_ROUNDING)[number];

/** Quick-pick percentages offered in the UI. */
export const PACKAGE_DISCOUNT_PRESETS = [5, 7, 10, 12, 15, 20] as const;

/** The largest percentage the app accepts — a guard against typos (e.g. 100 instead of 10). */
export const MAX_DISCOUNT_PERCENT = 50;

export interface PackageDiscountInput {
  mode: PackageDiscountMode;
  /** Percent of the package (mode 'percent'). */
  percent: number | null;
  /** Amount off the package in the quotation currency (mode 'amount'). */
  amount: number | null;
  roundTo: PackageDiscountRounding;
}

export function emptyPackageDiscount(): PackageDiscountInput {
  return { mode: 'none', percent: null, amount: null, roundTo: 1 };
}

export interface PackageDiscountResult {
  /** The package before the discount. */
  base: number;
  /** Amount taken off (0 when there is no discount). */
  discount: number;
  /** `base - discount`. */
  final: number;
  /** The percentage the coordinator chose (mode 'percent' with a real discount), else null.
   *  Rounding down only ever adds to it, so it is always a true "at least" figure. */
  percent: number | null;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function positive(value: number | null | undefined): number {
  return value !== null && value !== undefined && Number.isFinite(value) && value > 0 ? value : 0;
}

/** The discount on `base`. With no usable discount the price is left exactly as it was (no
 *  rounding either), so turning the feature off never changes a quote. */
export function applyPackageDiscount(base: number, input: PackageDiscountInput | null | undefined): PackageDiscountResult {
  const none: PackageDiscountResult = { base: round2(base), discount: 0, final: round2(base), percent: null };
  if (!input || input.mode === 'none' || !(base > 0)) return none;

  const percent = input.mode === 'percent' ? Math.min(positive(input.percent), MAX_DISCOUNT_PERCENT) : 0;
  const raw = input.mode === 'percent' ? (base * percent) / 100 : Math.min(positive(input.amount), base);
  if (raw <= 0) return none;

  const step = PACKAGE_DISCOUNT_ROUNDING.includes(input.roundTo) ? input.roundTo : 1;
  // A tiny epsilon keeps e.g. 3595.0000001 from flooring to 3594.
  const final = Math.max(0, Math.floor((base - raw) / step + 1e-9) * step);
  const discount = round2(base - final);
  return { base: round2(base), discount, final: round2(final), percent: input.mode === 'percent' ? percent : null };
}

/** Splits `discount` across parts (e.g. visits) in proportion to their amounts; the last part
 *  takes the rounding remainder so the pieces always add up exactly. */
export function splitDiscount(discount: number, parts: number[]): number[] {
  const total = parts.reduce((sum, part) => sum + part, 0);
  if (!(discount > 0) || !(total > 0)) return parts.map(() => 0);
  let given = 0;
  return parts.map((part, index) => {
    if (index === parts.length - 1) return round2(discount - given);
    const share = round2((discount * part) / total);
    given = round2(given + share);
    return share;
  });
}
