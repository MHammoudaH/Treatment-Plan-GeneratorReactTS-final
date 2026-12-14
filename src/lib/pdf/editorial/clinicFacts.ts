/**
 * Clinic facts printed by the 16:9 editorial proposal, in one place so they can be updated
 * without touching the layout or the translations. Copied from the clinic's own reference
 * proposal ("Duty Clinic — Индивидуальное предложение", December 2026).
 *
 * Keep these current: the Google rating/review count and the license details are printed as
 * fact on every proposal.
 */
export const EDITORIAL_CLINIC = {
  phone: '+90 536 779 07 91',
  website: 'dutyclinic.com',
  email: 'info@dutyclinic.com',
  license: {
    number: 'AK-1355',
    issued: '13.01.2025',
    legalEntity: 'Alfa World Travel Agency (Duty Medical Sağlık Turizmi San. Tic. ve Ltd. Şti.)',
    decree: '663',
  },
  /** Warranty the clinic gives on veneers. Only printed for plans that include veneers —
   *  no other treatment gets a warranty claim, because none is documented. */
  veneerWarrantyYears: 15,
  google: {
    rating: '4.8–4.9',
    reviews: '215+',
    /** Reviewer names, in the same order as `reviews.quotes` in every language. */
    reviewers: ['Alla Sydorchenko', 'Sam Taleb', 'Isham Dahir'],
  },
  ivoclar: {
    reference: '602842/DE',
    products: ['IPS e.max CAD / Press', 'IPS e.max Ceram', 'IPS e.max ZirCAD'],
  },
} as const;

/** Default photos (the clinic's own before/after work in `public/assets/marketing`) used when
 *  the coordinator has not uploaded any for this patient. */
export const EDITORIAL_DEFAULT_IMAGES = {
  aestheticHero: '/assets/marketing/before-after-1.jpg',
  restorativeHero: '/assets/marketing/before-after-1.jpg',
  aestheticCase: '/assets/marketing/before-after-4.jpg',
  restorativeCase: '/assets/marketing/before-after-2.jpg',
} as const;
