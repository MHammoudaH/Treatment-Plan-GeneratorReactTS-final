/**
 * Absolute URL of a file bundled under `public/` ("/assets/…"), for HTML that is written into a
 * print pop-up: that document starts as about:blank, so its images must not depend on relative
 * resolution, and the app may be served from a sub-path (Vite `base`, `import.meta.env.BASE_URL`).
 * Data URLs (coordinator uploads), blob URLs and absolute URLs pass through unchanged.
 */
export function assetUrl(path: string): string {
  if (!path || /^(data:|blob:|https?:)/i.test(path)) return path;
  const base = import.meta.env?.BASE_URL ?? '/';
  const joined = `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
  const origin = typeof window !== 'undefined' ? window.location?.origin : undefined;
  return origin && origin !== 'null' ? new URL(joined, origin).href : joined;
}
