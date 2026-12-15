import { describe, expect, it, vi } from 'vitest';

// A manifest with one hotel photographed under its catalog id and one under its kebab-case name.
vi.mock('./assetManifest', () => ({
  DENTAL_PHOTOS: {
    'smile-makeover': ['/assets/marketing/dental/smile-makeover/01.jpg', '/assets/marketing/dental/smile-makeover/02.jpg'],
    'full-mouth-restoration': ['/assets/marketing/dental/full-mouth-restoration/01.jpg'],
    'smile-hero': ['/assets/marketing/dental/smile-hero/01.jpg', '/assets/marketing/dental/smile-hero/02.jpg'],
  },
  HOTEL_PHOTOS: {
    'ottomans-life-deluxe-2': ['/assets/hotels/ottomans-life-deluxe-2.jpg'],
    'ottomans-life-deluxe': ['/assets/hotels/ottomans-life-deluxe.jpg'],
    'ramada-merter': ['/assets/hotels/ramada-merter.jpg'],
    'akgun-istanbul-hotel': ['/assets/hotels/akgun-istanbul-hotel.jpg'],
    'eresin-hotels-topkap-5': ['/assets/hotels/eresin-hotels-topkap-5.jpg'],
  },
}));

const { dentalCaseCategory, dentalCasePhotos, defaultDentalCases, dentalHeroPhoto, hotelPhotos, hotelPhotosForStays, hotelSlug } = await import('./clinicPhotos');

describe('clinic photos', () => {
  it('matches hotel photos by catalog id or by the hotel name in kebab case', () => {
    expect(hotelSlug("Ottoman's Life Hotel Deluxe")).toBe('ottomans-life-hotel-deluxe');
    expect(hotelSlug('Akgün İstanbul Hotel')).toBe('akgun-istanbul-hotel');
    expect(hotelPhotos({ id: 'ottomans-life-deluxe' })).toHaveLength(2);
    expect(hotelPhotos({ name: "Ottoman's Life Hotel Deluxe" })[0]).toBe('/assets/hotels/ottomans-life-deluxe.jpg');
    expect(hotelPhotos({ id: 'akgun-istanbul' })).toEqual(['/assets/hotels/akgun-istanbul-hotel.jpg']);
    expect(hotelPhotos({ id: 'ibis-merter' })).toEqual([]);
    // A trailing number that is part of the name is not an extra photo of another hotel.
    expect(hotelPhotos({ id: 'eresin-topkapi' })).toEqual(['/assets/hotels/eresin-hotels-topkap-5.jpg']);
    expect(hotelPhotos({ id: null })).toEqual([]);
  });

  it('collects the photos of every stay without repeats, at most four', () => {
    expect(hotelPhotosForStays([{ id: 'ottomans-life-deluxe' }, { id: 'ottomans-life-deluxe' }, { id: 'ramada-merter' }])).toEqual([
      '/assets/hotels/ottomans-life-deluxe.jpg',
      '/assets/hotels/ottomans-life-deluxe-2.jpg',
      '/assets/hotels/ramada-merter.jpg',
    ]);
  });

  it('chooses before/after cases by treatment: implants → full-mouth first, veneers/crowns → smile makeovers first', () => {
    expect(dentalCaseCategory({ implants: 4, bridges: 0, veneers: 20, crowns: 0 })).toBe('implants');
    expect(dentalCaseCategory({ implants: 0, bridges: 0, veneers: 20, crowns: 4 })).toBe('veneers');
    expect(dentalCaseCategory({ implants: 0, bridges: 0, veneers: 0, crowns: 24 })).toBe('crowns');
    expect(defaultDentalCases('implants')).toEqual(['/assets/marketing/dental/full-mouth-restoration/01.jpg']);
    expect(defaultDentalCases('veneers')).toEqual(['/assets/marketing/dental/smile-makeover/01.jpg']);
    expect(dentalCasePhotos('crowns')).toHaveLength(3);
    expect(dentalHeroPhoto('veneers')).toBe('/assets/marketing/dental/smile-hero/01.jpg');
    expect(dentalHeroPhoto('implants')).toBe('/assets/marketing/dental/smile-hero/02.jpg');
  });
});
