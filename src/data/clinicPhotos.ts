/**
 * The clinic's own photos bundled with the app (see scripts/build-asset-manifest.mjs), picked
 * automatically for the proposals so coordinators never have to upload them:
 *  - dental before/after cases, by treatment category;
 *  - "after" smile close-ups for the hero photo;
 *  - hotel photos, by the hotel selected in the quotation.
 * Plastic-surgery before/after sets live in the gallery manifest (`plasticGallery.ts`).
 */
import { DENTAL_PHOTOS, HOTEL_PHOTOS } from './assetManifest';
import { PRICING } from './pricing';

export const DENTAL_CASE_CATEGORIES = ['veneers', 'crowns', 'implants'] as const;
export type DentalCaseCategory = (typeof DENTAL_CASE_CATEGORIES)[number];

/** Smile makeovers on the patient's own teeth (veneers, crowns) and full-mouth restorations
 *  (missing teeth before: implants, bridges, full-arch work). */
const SMILE_MAKEOVER = DENTAL_PHOTOS['smile-makeover'] ?? [];
const FULL_MOUTH = DENTAL_PHOTOS['full-mouth-restoration'] ?? [];
const SMILE_HERO = DENTAL_PHOTOS['smile-hero'] ?? [];

/** The treatment category a dental plan's photos are chosen by: implants or a bridge first,
 *  then veneers, then crowns. */
export function dentalCaseCategory(plan: { implants: number; bridges: number; veneers: number; crowns: number }): DentalCaseCategory {
  if (plan.implants > 0 || plan.bridges > 0) return 'implants';
  if (plan.veneers > 0) return 'veneers';
  return 'crowns';
}

/** Every bundled before/after case for `category`, best match first. */
export function dentalCasePhotos(category: DentalCaseCategory): string[] {
  return category === 'implants' ? [...FULL_MOUTH, ...SMILE_MAKEOVER] : [...SMILE_MAKEOVER, ...FULL_MOUTH];
}

/** The pre-selected before/after case(s) for `category`, used when the coordinator picks none. */
export function defaultDentalCases(category: DentalCaseCategory): string[] {
  return dentalCasePhotos(category).slice(0, 1);
}

/** Hero smile for the priorities slide (an "after" close-up). */
export function dentalHeroPhoto(category: DentalCaseCategory): string | null {
  if (!SMILE_HERO.length) return null;
  return SMILE_HERO[category === 'veneers' ? 0 : Math.min(1, SMILE_HERO.length - 1)];
}

/** "Ottoman's Life Hotel Deluxe" -> "ottomans-life-hotel-deluxe". */
export function hotelSlug(name: string): string {
  return name
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Letters and digits only: "ottoman-s-life-hotel-deluxe" -> "ottomanslifehoteldeluxe". */
const compact = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** The forms a hotel's photo may be named by, compacted: its catalog id; its name with accents
 *  folded ("Akgün İstanbul" -> "akgunistanbul"); and its name with every non-ASCII letter
 *  dropped instead ("akgnistanbul", "Topkapı 5" -> "topkap5"), as some slug tools write it. */
function hotelKeys(id: string, name: string): string[] {
  const dropped = name.normalize('NFC').toLowerCase().replace(/[^\p{ASCII}]/gu, '');
  return Array.from(new Set([compact(id), compact(hotelSlug(name)), compact(dropped)].filter(Boolean)));
}

/** Bundled photos of a hotel, found by its catalog id or its name. `<hotel>.jpg` is the main
 *  photo; `<hotel>-2.jpg`, `-3.jpg` … are extra ones, in that order. */
export function hotelPhotos(hotel: { id?: string | null; name?: string | null }): string[] {
  const catalog = PRICING.hotels.find((item) => (hotel.id ? item.id === hotel.id : item.name === hotel.name));
  const id = catalog?.id ?? hotel.id ?? '';
  const name = catalog?.name ?? hotel.name ?? '';
  const keys = hotelKeys(id, name);
  if (!keys.length) return [];
  // Names that belong to another hotel exactly are never taken as numbered extras.
  const otherHotels = new Set(PRICING.hotels.filter((item) => item.id !== id).flatMap((item) => hotelKeys(item.id, item.name)));
  const found: { order: number; urls: string[] }[] = [];
  for (const [file, urls] of Object.entries(HOTEL_PHOTOS)) {
    const key = compact(file);
    if (keys.includes(key)) {
      found.push({ order: 1, urls });
      continue;
    }
    const extra = /-(\d+)$/.exec(file);
    if (extra && !otherHotels.has(key) && keys.includes(compact(file.slice(0, extra.index)))) found.push({ order: Number(extra[1]), urls });
  }
  return found.sort((a, b) => a.order - b.order).flatMap((entry) => entry.urls);
}

/** Photos of every hotel in a quotation, in stay order, without repeats (at most `limit`). */
export function hotelPhotosForStays(hotels: { id?: string | null; name?: string | null }[], limit = 4): string[] {
  const urls: string[] = [];
  for (const hotel of hotels) {
    for (const url of hotelPhotos(hotel)) if (!urls.includes(url)) urls.push(url);
  }
  return urls.slice(0, limit);
}
