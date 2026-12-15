/**
 * Shared print step of the proposal PDFs: write the HTML into a pop-up, wait until every image is
 * decoded (bundled clinic photos load from `assetUrl` paths, uploads are data URLs) and every web
 * font has loaded, then `window.print()` ("Save as PDF"). No PDF library is involved.
 */

/** Waits for every image to decode and every font to load, capped at `timeoutMs` so an offline
 *  font server or a broken image never blocks printing. */
export async function waitForAssets(win: Window, timeoutMs = 12000): Promise<void> {
  const images = Array.from(win.document.images);
  const decoded = Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          const decode = () => {
            img.decode().then(
              () => resolve(),
              () => resolve(),
            );
          };
          if (img.complete) {
            if (img.naturalWidth > 0) decode();
            else resolve();
            return;
          }
          img.addEventListener('load', decode, { once: true });
          img.addEventListener('error', () => resolve(), { once: true });
        }),
    ),
  );
  const fonts = win.document.fonts ? win.document.fonts.ready.then(() => undefined) : Promise.resolve();
  await Promise.race([Promise.all([decoded, fonts]), new Promise<void>((resolve) => win.setTimeout(resolve, timeoutMs))]);
  await new Promise<void>((resolve) => win.setTimeout(resolve, 150));
}

/** Opens `html` in a pop-up and prints it once its images and fonts are ready. Call it from a
 *  button's `onClick` (pop-up blockers allow `window.open` only there). */
export function printHtmlDocument(html: string, popupBlockedMessage: string): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert(popupBlockedMessage);
    return;
  }
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();

  const printWhenReady = () => {
    void waitForAssets(printWindow).then(() => {
      printWindow.focus();
      printWindow.print();
    });
  };
  if (printWindow.document.readyState === 'complete') printWhenReady();
  else printWindow.addEventListener('load', printWhenReady, { once: true });
}
