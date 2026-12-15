import { describe, expect, it } from 'vitest';
import { PRICING } from './pricing';
import { HOTEL_PHOTOS } from './assetManifest';
import { hotelPhotos } from './clinicPhotos';

// Against the real photos in public/assets/hotels/ (file names written by a slug tool that drops
// accented letters: "akg-n-istanbul-hotel", "ottoman-s-life-hotel-deluxe", "eresin-hotels-topkap-5").
describe('bundled hotel photos', () => {
  it('every photo belongs to exactly one hotel in the selector', () => {
    for (const [file, [url]] of Object.entries(HOTEL_PHOTOS)) {
      const owners = PRICING.hotels.filter((hotel) => hotelPhotos({ id: hotel.id }).includes(url));
      expect(owners.map((hotel) => hotel.id), file).toHaveLength(1);
    }
  });

  it('the hotels from the clinic list find their photo by id and by name', () => {
    for (const [id, file] of [
      ['ottomans-life-deluxe', 'ottoman-s-life-hotel-deluxe'],
      ['akgun-istanbul', 'akg-n-istanbul-hotel'],
      ['eresin-topkapi', 'eresin-hotels-topkap-5'],
      ['tryp-wyndham-topkapi', 'tryp-by-wyndham-istanbul-topkapi'],
      ['hampton-merter', 'hampton-by-hilton-istanbul-merter'],
    ] as const) {
      const name = PRICING.hotels.find((hotel) => hotel.id === id)!.name;
      expect(hotelPhotos({ id }), id).toEqual([`/assets/hotels/${file}.jpg`]);
      expect(hotelPhotos({ name }), name).toEqual([`/assets/hotels/${file}.jpg`]);
    }
  });
});
