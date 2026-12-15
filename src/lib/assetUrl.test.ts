import { afterEach, describe, expect, it, vi } from 'vitest';
import { assetUrl } from './assetUrl';

describe('assetUrl', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('makes bundled paths absolute against the app origin, so they load inside the print pop-up', () => {
    vi.stubGlobal('window', { location: { origin: 'https://app.example' } });
    expect(assetUrl('/assets/brand/duty-clinic-logo.png')).toBe('https://app.example/assets/brand/duty-clinic-logo.png');
  });

  it('leaves uploads (data URLs) and absolute URLs alone', () => {
    vi.stubGlobal('window', { location: { origin: 'https://app.example' } });
    expect(assetUrl('data:image/jpeg;base64,AAA')).toBe('data:image/jpeg;base64,AAA');
    expect(assetUrl('https://cdn.example/x.jpg')).toBe('https://cdn.example/x.jpg');
    expect(assetUrl('')).toBe('');
  });

  it('keeps the path root-relative where there is no window (tests, server rendering)', () => {
    expect(assetUrl('/assets/x.jpg')).toBe('/assets/x.jpg');
  });
});
