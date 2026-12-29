/**
 * 16:9 editorial proposal — 11 widescreen slides (338.67 mm × 190.5 mm each), for both the
 * Dental wizard and the Plastic Surgery module, in all six quotation languages (Arabic right to
 * left). Same pipeline as the other PDFs: one HTML string, written into a pop-up window, printed
 * with `window.print()` ("Save as PDF").
 *
 *   01 cover · 02 priorities · 03 clinical conditions · 04 doctor & before/after ·
 *   05 materials / procedures · 06 mock-up or stages · 07 warranty or package + license ·
 *   08 Google reviews · 09 accommodation & transfers · 10 cost breakdown · 11 booking terms
 *
 * Input is an `EditorialProposal` (see `buildEditorialProposal.ts`): every amount is already
 * formatted from the pricing engine's figures, so nothing here calculates a price.
 */
import { HTML_LANG } from '../types';
import { formatStayCount } from '../plurals';
import { translateOrigin, withOrigin } from '../originLabels';
import { translateProcedureName, translateProductName } from '../contentTranslations';
import { assetUrl } from '../../assetUrl';
import { printHtmlDocument } from '../printHtml';
import { EDITORIAL_CLINIC, EDITORIAL_LOGO } from './clinicFacts';
import { getEditorialLabels, type EditorialLabels, type LeadText } from './labels';
import { getOfferLabels } from './offerLabels';
import { FESTIVE_OFFERS, type EditorialLine, type EditorialProposal } from './types';

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/** Latin letters (accented ones included, but not × U+00D7 or ÷ U+00F7), digits and currency
 *  signs. */
const LATIN = 'A-Za-z0-9€$£\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u024F';
/** A run of Latin text, digits and the punctuation between them: brand and hotel names, prices,
 *  measurements, license numbers, phone numbers. "·" separates items, so it ends a run
 *  ("فبراير 2027 · 7 ليالٍ" keeps the year and the nights apart). */
const LATIN_RUN = new RegExp(`[${LATIN}](?:[${LATIN}.,:;'’&+×\\-–/()#№★\\u00a0 ]*[${LATIN})+%])?`, 'g');

/** Trailing separators left when a run is cut short. */
const TRAILING_SEPARATORS = /[\s\u00a0.,:;·+\-–/]+$/;

/** The part of a Latin run whose parentheses pair up inside it: the run stops before a ")" that
 *  closes a "(" outside it, and before a "(" that it does not close. "Straumann) + 24" becomes
 *  "Straumann", so the parenthesis stays in the right-to-left text and mirrors correctly. */
function balancedRun(run: string): string {
  const open: number[] = [];
  for (let i = 0; i < run.length; i++) {
    if (run[i] === '(') open.push(i);
    else if (run[i] === ')') {
      if (!open.length) return run.slice(0, i).replace(TRAILING_SEPARATORS, '');
      open.pop();
    }
  }
  return open.length ? run.slice(0, open[0]).replace(TRAILING_SEPARATORS, '') : run;
}

/** Word joiners around the dash of a number range ("2009–2014"), so a line never breaks inside it. */
const keepRanges = (html: string): string => html.replace(/(\d)–(?=\d)/g, '$1\u2060–\u2060');

/** Escapes text; in Arabic, also isolates every Latin/number run left to right so prices,
 *  ranges and brand names never flip or scramble inside right-to-left text. A parenthesis
 *  whose partner lies outside the run stays outside it, so the right-to-left text mirrors it. */
/** Escapes `value` for HTML. In right-to-left text it isolates every Latin run (names, brands,
 *  numbers) in a left-to-right `<bdi>`; in every language it keeps number ranges on one line.
 *  Also used by the classic A4 proposal for the doctors' CVs. */
export function textFor(rtl: boolean): (value: string) => string {
  if (!rtl) return (value) => keepRanges(esc(value));
  return (value) => {
    const text = String(value ?? '');
    const pattern = new RegExp(LATIN_RUN.source, 'g');
    let out = '';
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text))) {
      const run = balancedRun(match[0]);
      if (!run) {
        pattern.lastIndex = match.index + 1;
        continue;
      }
      out += esc(text.slice(last, match.index)) + `<bdi dir="ltr">${esc(run)}</bdi>`;
      last = match.index + run.length;
      pattern.lastIndex = last;
    }
    return keepRanges(out + esc(text.slice(last)));
  };
}

/** A formatted amount, always isolated left to right. */
const amount = (value: string): string => `<bdi dir="ltr">${esc(value)}</bdi>`;

/** An image `src`: bundled files as absolute URLs (the pop-up document is about:blank), uploads
 *  (data URLs) unchanged. */
const src = (path: string): string => esc(assetUrl(path));

const ARABIC_SCRIPT = /[\u0600-\u06FF]/;

/** The doctor's pasted diagnosis, line breaks kept. Its direction follows its own script, not the
 *  proposal's language: Arabic notes are right to left with every number and Latin run isolated
 *  left to right (so "27", "13", "2-3" never flip); other notes are left to right. */
function diagnosisHtml(text: string, className: string): string {
  const arabic = ARABIC_SCRIPT.test(text);
  return `<div class="${className}" dir="${arabic ? 'rtl' : 'ltr'}">${textFor(arabic)(text)}</div>`;
}

const CROWN_SVG =
  '<svg viewBox="0 0 24 20" aria-hidden="true"><path fill="currentColor" d="M2 5.5l5.2 4.3L12 2.5l4.8 7.3L22 5.5l-2.2 10H4.2z"/><rect fill="currentColor" x="4.2" y="16.6" width="15.6" height="2.2" rx=".8"/></svg>';
const SHIELD_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l8 3v6.2c0 5-3.4 9.3-8 10.8-4.6-1.5-8-5.8-8-10.8V5z"/><path fill="#fff" opacity=".28" d="M12 4.2v15.6c3.4-1.4 5.9-4.8 5.9-8.6V6.4z"/></svg>';
const SEAL_SVG = (() => {
  const points = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 ? 9.2 : 11.5;
    const a = (i * Math.PI) / 12;
    return `${(12 + r * Math.sin(a)).toFixed(2)},${(12 - r * Math.cos(a)).toFixed(2)}`;
  }).join(' ');
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon fill="currentColor" points="${points}"/><circle cx="12" cy="12" r="5.2" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/></svg>`;
})();

const FONTS: Record<'latin' | 'arabic', string> = {
  latin: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Montserrat:wght@400;500;600;700&display=swap',
  arabic: 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;500;600;700&display=swap',
};

const CSS = `
  @page { size: 338.67mm 190.5mm; margin: 0; }
  :root {
    --serif: 'Playfair Display', 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
    --sans: 'Montserrat', 'Plus Jakarta Sans', 'Inter', Arial, sans-serif;
    --gold: #C4A152; --teal: #0F5052; --ink: #0D1520; --ink2: #2B3746; --muted: #526071;
    --dark: #060D15; --dark2: #152131; --light: #EAEFF3; --card: #DEE4EC; --line: #CBD5E1; --ondark: #C8D1DC;
  }
  html[lang="ar"] { --serif: 'Amiri', 'Cairo', Georgia, serif; --sans: 'Cairo', 'Tajawal', Arial, sans-serif; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { background: #1d232b; font-family: var(--sans); color: var(--ink); font-variant-numeric: lining-nums; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  h1, h2, h3, p { margin: 0; }
  .slide {
    width: 338.67mm; height: 190.5mm; padding: 18mm 22mm; position: relative; overflow: hidden;
    display: flex; flex-direction: column; justify-content: space-between; gap: 7mm;
    background: var(--light); margin: 0 auto 8mm;
    page-break-after: always; break-after: page; break-inside: avoid;
    -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
  }
  .slide:last-child { page-break-after: auto; break-after: auto; margin-bottom: 0; }
  .slide.dark { background: var(--dark); color: #fff; }
  @media screen { body { padding: 8mm 0; } .slide { box-shadow: 0 12px 40px rgba(0,0,0,.4); } }
  @media print { body { background: none; } .slide { margin: 0; box-shadow: none; } }

  .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 14mm; }
  .head h1 { font-family: var(--serif); font-weight: 700; font-size: 28pt; line-height: 1.12; color: var(--ink); max-width: 200mm; }
  .tag { font-size: 9.5pt; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--teal); line-height: 1.5; max-width: 100mm; padding-top: 2.5mm; }
  .dark .tag { color: var(--gold); }
  .tag.wide { max-width: none; padding-top: 0; }
  .body { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: 6mm; }
  .body.fill { justify-content: stretch; }
  .split { display: grid; column-gap: 4%; align-items: center; }

  .photo, .cell { position: relative; overflow: hidden; background: var(--card); }
  .photo { border-radius: 22px; }
  .photo img, .cell img { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
  /* The "after" close-up in the lower-right quarter of the clinic's square composites, cropped
     just inside the thin frame line those images carry. */
  .photo.lower-right img { top: auto; left: auto; right: -16%; bottom: -16%; width: 230%; height: 230%; }
  .media { display: grid; gap: 3mm; }
  .media .cell { border-radius: 14px; }
  .media.single .cell { border-radius: 22px; }

  .lead { font-size: 12.5pt; line-height: 1.55; color: var(--ink2); margin-bottom: 7mm; }
  .item { font-size: 12pt; line-height: 1.48; color: var(--ink2); margin-bottom: 14px; }
  .item:last-child { margin-bottom: 0; }
  .item strong { color: var(--teal); font-weight: 700; }
  .caption { font-size: 9.5pt; line-height: 1.45; color: var(--muted); margin-top: 4mm; }
  .note { font-size: 10pt; line-height: 1.5; color: var(--ink2); }
  .note strong { color: var(--ink); }

  /* 01 cover */
  /* Cover header: the official logo centred, the city and travel period centred beneath it. */
  .cover-top { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 9px; }
  .logo { display: block; height: 50px; width: auto; }
  .logo.small { height: 40px; }
  /* The logo sits bottom-right on the last slide in every language. */
  .footer { direction: ltr; }
  html[dir="rtl"] .footer > div:first-child { direction: rtl; }
  /* The logo's own shape in one colour (CSS mask over the official file, see .logo-mask below). */
  .logo-mask { display: block; aspect-ratio: 600 / 293; }
  /* Brand signature on the light slides 02–10: bottom-left (bottom-right in Arabic), in the
     bottom margin, so a slide shared on its own still carries the clinic's name. */
  .slide-mark { position: absolute; bottom: 7mm; left: 22mm; display: flex; align-items: center; gap: 8px; opacity: .55; direction: ltr; }
  html[dir="rtl"] .slide-mark { left: auto; right: 22mm; }
  .slide-mark .logo-mask { height: 15px; background: var(--muted); }
  .slide-mark span { font-size: 7.5pt; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); }
  .price-card .logo-mask { height: 22px; margin: 0 auto 14px; background: var(--gold); }
  .assessment { margin-top: 7mm; max-width: 72%; border-inline-start: 2.5px solid var(--gold); padding: 2mm 0; padding-inline-start: 6mm; }
  .assessment span { display: block; font-size: 9pt; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--gold); margin-bottom: 6px; }
  .diagnosis { white-space: pre-line; unicode-bidi: plaintext; text-align: start; }
  .assessment .diagnosis { font-size: 12pt; line-height: 1.5; color: #fff; max-height: 40mm; overflow: hidden; }
  .cover.with-dx h1 { font-size: 34pt; }
  .cover.with-dx .sub { font-size: 12.5pt; margin-top: 12px; }
  .dx-card { background: #fff; border: 1px solid var(--line); border-inline-start: 4px solid var(--teal); border-radius: 16px; padding: 16px 24px; }
  .dx-card .eyebrow { margin-bottom: 6px; }
  .dx-card .diagnosis { font-size: 11.5pt; line-height: 1.5; color: var(--ink); max-height: 34mm; overflow: hidden; }
  .with-dx .card { padding: 20px 26px; }
  .with-dx .card p { font-size: 10.5pt; line-height: 1.5; }
  .with-dx .big { font-size: 21pt; margin-bottom: 10px; }
  .with-dx .big.sm { font-size: 16pt; }
  .with-dx .big.xs { font-size: 12.5pt; }
  .with-dx .banner { padding: 14px 24px; font-size: 10.5pt; }
  .cover-meta { font-size: 9.5pt; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--gold); }
  .cover-hero { flex: 1; display: flex; flex-direction: column; justify-content: center; }
  .badge { font-size: 9.5pt; font-weight: 700; letter-spacing: .18em; text-transform: uppercase; color: var(--gold); }
  .rule { width: 44px; height: 2.5px; background: var(--gold); margin: 10px 0 20px; }
  .cover h1 { font-family: var(--serif); font-weight: 700; font-size: 42pt; line-height: 1.12; color: #fff; max-width: 88%; }
  .sub { margin-top: 18px; font-size: 14pt; line-height: 1.5; color: var(--ondark); max-width: 68%; }
  .kpis { display: grid; grid-template-columns: 1.25fr 1fr 1fr; gap: 10mm; border-top: 1px solid rgba(255,255,255,.12); padding-top: 18px; }
  .kpis.two { grid-template-columns: 1.25fr 1fr; }
  .kpis span { display: block; font-size: 9pt; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--gold); margin-bottom: 6px; }
  .kpis strong { display: block; font-size: 13pt; font-weight: 500; line-height: 1.35; color: #fff; }

  /* cards */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
  .card { background: var(--card); border-radius: 20px; padding: 26px 30px; }
  .eyebrow { font-size: 9.5pt; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--teal); margin-bottom: 10px; }
  .big { font-family: var(--serif); font-weight: 700; font-size: 26pt; line-height: 1.15; color: var(--ink); text-transform: uppercase; margin-bottom: 14px; }
  .big.sm { font-size: 19pt; }
  .big.xs { font-size: 14pt; }
  .card p { font-size: 11.5pt; line-height: 1.55; color: var(--ink2); }
  .banner { background: var(--card); border-radius: 16px; padding: 18px 26px; font-size: 11.5pt; line-height: 1.5; color: var(--ink2); }
  .banner strong { color: var(--ink); }

  /* 04 doctor */
  .dossier h2 { font-size: 15pt; font-weight: 700; color: var(--ink); line-height: 1.3; margin-bottom: 14px; }
  .dossier .item { font-size: 11.5pt; }
  .dossier-head { display: flex; align-items: center; gap: 6mm; margin-bottom: 14px; }
  .dossier-head h2 { margin-bottom: 4px; }
  .portrait { flex: none; width: 30mm; height: 36mm; border-radius: 16px; overflow: hidden; background: var(--card); position: relative; }
  .portrait img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 15%; }
  .doctor-title { font-size: 10.5pt; font-weight: 600; letter-spacing: .04em; color: var(--teal); line-height: 1.4; }
  .dossier.compact .item { font-size: 10pt; line-height: 1.42; margin-bottom: 9px; }
  .dossier.compact .portrait { width: 26mm; height: 31mm; }

  /* tables */
  .table-wrap { border-radius: 16px; overflow: hidden; }
  .table { width: 100%; border-collapse: separate; border-spacing: 0; }
  .table th { background: var(--dark); color: #fff; font-weight: 700; font-size: 10.5pt; text-align: start; padding: 14px 18px; line-height: 1.3; }
  .table td { background: var(--card); color: var(--ink); font-size: 10.5pt; padding: 14px 18px; border-bottom: 1px solid var(--line); vertical-align: middle; line-height: 1.35; }
  .table tr:last-child td { border-bottom: 0; }
  .table td:first-child { font-weight: 700; }
  .table .num { text-align: end; white-space: nowrap; }
  .table td.num { font-weight: 700; }
  .table.dense th, .table.dense td { padding: 9px 16px; font-size: 9.5pt; }
  .table.xdense th, .table.xdense td { padding: 6px 14px; font-size: 8.5pt; }
  .table tr.summary td { background: #D3DBE5; }
  .table tr.discount td { color: var(--teal); }
  .incl { color: var(--teal); font-weight: 700; }
  s { color: var(--muted); }

  /* 06 steps */
  .steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
  .step { background: var(--card); border-radius: 18px; padding: 24px 20px; min-height: 60mm; }
  .step .n { font-family: var(--serif); font-weight: 700; font-size: 20pt; color: var(--gold); margin-bottom: 10px; }
  .step h3 { font-size: 12.5pt; font-weight: 700; color: var(--ink); line-height: 1.3; margin-bottom: 8px; }
  .step p { font-size: 10.5pt; line-height: 1.48; color: var(--ink2); }

  /* 07 warranty / license */
  .wcard { background: var(--card); border-radius: 20px; padding: 26px 28px; }
  .wcard h3 { display: flex; align-items: center; gap: 10px; font-size: 14pt; font-weight: 700; color: var(--ink); margin-bottom: 14px; }
  .wcard h3 svg { width: 22px; height: 22px; color: var(--gold); flex: none; }
  .wcard p { font-size: 10.5pt; line-height: 1.45; color: var(--ink2); margin-bottom: 10px; }
  .wcard p strong { color: var(--ink); }
  .body.fill .grid-2 { flex: 1; }

  /* 08 reviews */
  .reviews { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
  .review { background: var(--card); border-radius: 18px; padding: 22px; }
  .stars { color: var(--gold); font-size: 10pt; font-weight: 600; margin-bottom: 10px; }
  .review h3 { font-size: 11.5pt; font-weight: 700; color: var(--ink); margin-bottom: 10px; }
  .review p { font-size: 10.5pt; line-height: 1.48; color: var(--ink2); }

  /* 09 hotel */
  .hotel-name { font-family: var(--serif); font-weight: 700; font-size: 26pt; line-height: 1.15; color: var(--ink); font-variant: small-caps; margin: 6px 0 16px; }
  .hotel-name.sm { font-size: 19pt; }
  .thumbs { display: grid; gap: 8px; margin-top: 8px; }
  .thumbs .cell { height: 24mm; border-radius: 12px; }
  .placeholder { background: var(--dark); border-radius: 22px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 20px; text-align: center; }
  .placeholder svg { width: 54px; height: 46px; color: var(--gold); }
  .placeholder strong { font-family: var(--serif); font-size: 18pt; color: #fff; font-variant: small-caps; }

  /* 10 price card */
  .price-card { background: var(--dark); color: #fff; border-radius: 20px; padding: 32px 26px; text-align: center; }
  .price-card .eyebrow { color: var(--gold); margin-bottom: 0; }
  .price-card .amount { font-family: var(--serif); font-weight: 700; font-size: 46pt; line-height: 1.1; margin: 10px 0; }
  .price-card .save { color: var(--gold); font-size: 11pt; font-weight: 600; line-height: 1.4; }
  .price-card hr { border: 0; border-top: 1px solid rgba(255,255,255,.14); margin: 20px 0; }
  .price-card p { font-size: 10pt; line-height: 1.5; color: var(--ondark); }
  .price-card .valid { margin-top: 8px; font-size: 9.5pt; font-weight: 700; letter-spacing: .06em; color: #fff; }
  .payment-schedule { margin: 12px 0; padding: 10px 12px; border: 1px solid rgba(255,255,255,.16); border-radius: 10px; text-align: start; }
  .payment-schedule .eyebrow { margin-bottom: 7px; font-size: 8pt; }
  .payment-row { display: flex; justify-content: space-between; gap: 8px; font-size: 9.5pt; line-height: 1.45; color: var(--ondark); margin-top: 4px; }
  .payment-row strong { color: #fff; white-space: nowrap; }
  .price-col { display: flex; flex-direction: column; gap: 12px; }
  .price-col.tight .price-card { padding: 22px 24px; }
  .price-col.tight .price-card .amount { font-size: 38pt; margin: 6px 0; }
  .price-col.tight .price-card hr { margin: 12px 0; }
  .conditions { background: var(--card); border-radius: 16px; padding: 12px 18px; }
  .conditions .eyebrow { margin-bottom: 4px; }
  .conditions ul { list-style: none; margin: 0; padding: 0; }
  .conditions li { position: relative; font-size: 8.8pt; line-height: 1.42; color: var(--ink2); padding-inline-start: 12px; margin-top: 3px; }
  .conditions li::before { content: ''; position: absolute; inset-inline-start: 0; top: .55em; width: 5px; height: 5px; border-radius: 50%; background: var(--gold); }
  .table tr.bonus td { color: var(--teal); }
  .table tr.bonus td:first-child { color: var(--ink); }
  .badge .pct { display: inline-block; margin-inline-start: 10px; padding: 2px 9px; border: 1px solid var(--gold); border-radius: 999px; letter-spacing: .06em; }

  /* 11 booking */
  .title-dark { font-family: var(--serif); font-weight: 700; font-size: 32pt; line-height: 1.12; color: #fff; margin-top: 10px; }
  .terms { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
  .term { background: var(--dark2); border: 1px solid rgba(255,255,255,.08); border-radius: 18px; padding: 26px 24px; }
  .term h3 { font-family: var(--serif); font-weight: 700; font-size: 14pt; line-height: 1.3; color: var(--gold); margin-bottom: 12px; }
  .term p { font-size: 10.5pt; line-height: 1.55; color: var(--ondark); }
  .notes { margin-top: 14px; font-size: 10pt; line-height: 1.5; color: var(--ondark); white-space: pre-wrap; max-height: 22mm; overflow: hidden; }
  .notes strong { color: var(--gold); }
  .footer { display: flex; justify-content: space-between; align-items: center; gap: 10mm; border-top: 1px solid rgba(255,255,255,.12); padding-top: 16px; }
  .footer .who { font-size: 12pt; color: #fff; }
  .footer .meta { font-size: 9.5pt; color: #8E9BAE; margin-top: 4px; }

  /* Arabic: no letter-spacing (it breaks the joined script) */
  html[lang="ar"] .tag, html[lang="ar"] .badge, html[lang="ar"] .eyebrow, html[lang="ar"] .kpis span, html[lang="ar"] .cover-meta, html[lang="ar"] .assessment span, html[lang="ar"] .doctor-title, html[lang="ar"] .price-card .valid, html[lang="ar"] .badge .pct { letter-spacing: 0; }
  .diagnosis[dir="rtl"] { font-family: 'Cairo', 'Amiri', 'Tajawal', Arial, sans-serif; line-height: 1.75; }
  html[lang="ar"] .item, html[lang="ar"] .card p, html[lang="ar"] .term p { line-height: 1.7; }
`;

function bigClass(text: string): string {
  return text.length > 48 ? 'big xs' : text.length > 26 ? 'big sm' : 'big';
}

function tableDensity(rows: number): string {
  return rows > 10 ? 'table xdense' : rows > 7 ? 'table dense' : 'table';
}

/** Up to four photos in one rounded frame: 1 → full, 2 → side by side, 3 → one tall + two,
 *  4 → 2 × 2. */
function mediaHtml(images: string[], heightMm: number): string {
  const list = images.slice(0, 4);
  const count = list.length;
  const cols = count === 1 ? 1 : 2;
  const rows = count <= 2 ? 1 : 2;
  const cells = list
    .map((image, i) => `<div class="cell"${count === 3 && i === 0 ? ' style="grid-row: span 2"' : ''}><img src="${src(image)}" alt=""></div>`)
    .join('');
  return `<div class="media${count === 1 ? ' single' : ''}" style="height:${heightMm}mm;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${cells}</div>`;
}

function planSummary(p: EditorialProposal, L: EditorialLabels): string {
  const d = p.dental;
  if (!d) return p.procedures.map((item) => item.name).join(' + ');
  const parts: string[] = [];
  if (d.implants) parts.push(d.implantBrand ? `${L.plan.implants(d.implants)} (${d.implantBrand})` : L.plan.implants(d.implants));
  if (d.veneers) parts.push(L.plan.veneers(d.veneers, d.emax));
  if (d.crowns) parts.push(L.plan.crowns(d.crowns));
  if (d.bridges) parts.push(L.plan.bridges(d.bridges));
  return parts.join(' + ');
}

function primaryMaterial(p: EditorialProposal, L: EditorialLabels): string {
  const d = p.dental;
  if (!d) return p.procedures.map((item) => item.name).join(' + ');
  if (d.emax) return 'IPS e.max CAD';
  if (d.implants && d.implantBrand) return d.implantBrand;
  if (d.crowns && d.crownName) return translateProductName(d.crownName, p.language);
  if (d.veneers && d.veneerName) return translateProductName(d.veneerName, p.language);
  if (d.bridges && d.bridgeName) return d.bridgeName;
  return planSummary(p, L);
}

/** Service and calculation cells of one cost-table row, in plain text. */
function lineText(line: EditorialLine, p: EditorialProposal, L: EditorialLabels): [string, string] {
  const lang = p.language;
  const suffix = line.visit ? L.cost.visitSuffix(line.visit) : '';
  const perUnit = line.unitPrice ? `${line.quantity} × ${line.unitPrice}` : String(line.quantity);
  switch (line.kind) {
    case 'implants': {
      const brand = lang === 'Arabic' ? [line.name, translateOrigin(line.origin, 'Arabic')].filter(Boolean).join(' · ') : withOrigin(line.name, line.origin, lang);
      return [`${L.plan.implants(line.quantity)}${brand ? ` — ${brand}` : ''}${suffix}`, perUnit];
    }
    case 'veneers': {
      const specific = line.name && line.name.toLowerCase() !== 'veneers' && !p.dental?.emax ? ` — ${translateProductName(line.name, lang)}` : '';
      return [`${L.plan.veneers(line.quantity, Boolean(p.dental?.emax))}${specific}${suffix}`, perUnit];
    }
    case 'crowns':
      return [`${L.plan.crowns(line.quantity)}${line.name ? ` — ${translateProductName(line.name, lang)}` : ''}${suffix}`, perUnit];
    case 'bridge':
      return [`${L.plan.bridges(line.quantity)}${line.name ? ` — ${line.name}` : ''}${suffix}`, perUnit];
    case 'procedure':
      return [`${translateProcedureName(line.name, lang)}${suffix}`, perUnit];
    case 'hotel': {
      const nights = formatStayCount(line.quantity, 'night', lang);
      return [`${L.cost.hotelAt(line.name)}${suffix}`, line.unitPrice ? `${nights} × ${line.unitPrice}` : nights];
    }
    case 'transfer':
      return [`${L.cost.transfers}${suffix}`, L.cost.transfersCalc];
    case 'prosthesis':
      return [`${L.cost.prosthesis}${suffix}`, '—'];
    case 'flight':
      return [L.cost.flight, '—'];
    case 'surgery':
      return [line.name, L.cost.surgery];
    case 'mockup':
      return [L.cost.mockup, L.cost.mockupCalc];
  }
}

/** Builds the complete 11-slide HTML document for `p`, in `p.language`. */
export function generateEditorialProposalHtml(p: EditorialProposal): string {
  const L = getEditorialLabels(p.language);
  const V = L.variants[p.variant];
  const rtl = p.language === 'Arabic';
  const t = textFor(rtl);
  const offer = L.offers[p.offerType];
  const O = getOfferLabels(p.language);
  const festive = FESTIVE_OFFERS.includes(p.offerType);
  const pct = p.price.percent ? O.percentOff(p.price.percent) : '';
  const period = p.travelPeriod;
  const listSep = rtl ? '، ' : ', ';
  const [qOpen, qClose] = L.quotes;
  const summary = planSummary(p, L);
  const nightsText = (n: number) => formatStayCount(n, 'night', p.language);

  const head = (title: string, tag: string) => `<header class="head"><h1>${t(title)}</h1><div class="tag">${t(tag)}</div></header>`;
  const item = (lead: string, body: string) => `<p class="item"><strong>${t(lead)}</strong> ${t(body)}</p>`;
  const sentence = (parts: string[]) => `${parts.join(listSep)}.`;

  const title =
    p.variant === 'plastic' ? (p.allBariatric ? L.bariatricTitle : V.title) : p.variant === 'restorative' && !p.dental?.implants ? V.titleAlt : V.title;

  // ---- 01 cover -------------------------------------------------------------------------
  const priceValue = p.price.savings && p.price.original ? L.cover.priceWithSavings(p.price.final, p.price.savings, p.price.original) : p.price.final;
  const periodValue = [period, p.nights ? nightsText(p.nights) : ''].filter(Boolean).join(' · ');
  const kpis: Array<[string, string]> = [
    [L.cover.plan, summary],
    [p.price.savings ? L.cover.specialPrice : L.cover.packagePrice, priceValue],
  ];
  if (periodValue) kpis.push([L.cover.period, periodValue]);
  const slide01 = `
<section class="slide dark cover${p.diagnosis ? ' with-dx' : ''}">
  <div class="cover-top">
    <img class="logo" src="${src(EDITORIAL_LOGO)}" alt="Duty Clinic">
    <div class="cover-meta">${t([L.cover.city, period].filter(Boolean).join(' · '))}</div>
  </div>
  <div class="cover-hero">
    <div class="badge">${t(offer.badge)}${pct ? `<span class="pct">${amount(pct)}</span>` : ''}</div>
    <div class="rule"></div>
    <h1>${t(title)}</h1>
    <p class="sub">${t(V.subtitle(festive))}</p>
    ${p.diagnosis ? `<div class="assessment"><span>${t(L.cover.assessment)}</span>${diagnosisHtml(p.diagnosis, 'diagnosis')}</div>` : ''}
  </div>
  <div class="kpis${kpis.length === 2 ? ' two' : ''}">
    ${kpis.map(([k, v]) => `<div><span>${t(k)}</span><strong>${t(v)}</strong></div>`).join('')}
  </div>
</section>`;

  // ---- 02 priorities --------------------------------------------------------------------
  const slide02 = `
<section class="slide">
  ${head(V.prioritiesTitle, L.eyebrows.priorities)}
  <div class="body">
    <div class="split" style="grid-template-columns: 42% 54%">
      <div class="photo ${p.heroImage.focus}" style="height:118mm"><img src="${src(p.heroImage.src)}" alt=""></div>
      <div>
        <p class="lead">${t(V.prioritiesLead)}</p>
        ${V.priorities.map((x: LeadText) => item(x.lead, x.body)).join('')}
      </div>
    </div>
  </div>
</section>`;

  // ---- 03 clinical conditions -----------------------------------------------------------
  const material = primaryMaterial(p, L);
  const slide03 = `
<section class="slide">
  ${head(L.consent.title, L.eyebrows.consent)}
  <div class="body${p.diagnosis ? ' with-dx' : ''}">
    ${p.diagnosis ? `<div class="dx-card"><div class="eyebrow">${t(L.consent.diagnosisTitle)}</div>${diagnosisHtml(p.diagnosis, 'diagnosis')}</div>` : ''}
    <div class="grid-2">
      <div class="card">
        <div class="eyebrow">${t(V.materialEyebrow)}</div>
        <div class="${bigClass(material)}">${t(material)}</div>
        <p>${t(V.materialBody(summary))}</p>
      </div>
      <div class="card">
        <div class="eyebrow">${t(V.diagnosticsEyebrow)}</div>
        <div class="${bigClass(V.diagnosticsValue)}">${t(V.diagnosticsValue)}</div>
        <p>${t(V.diagnosticsBody)}</p>
      </div>
    </div>
    <div class="banner"><strong>${t(L.consent.protectionLead)}</strong> ${t(V.protection)}</div>
  </div>
</section>`;

  // ---- 04 doctor & before/after ---------------------------------------------------------
  const leadName = p.module === 'plastic' ? p.surgeonName : (p.doctor?.name ?? '');
  const doctorRows: string[] = [];
  const doctor = p.module === 'dental' ? p.doctor : null;
  const entries = (list: string[]) => `${list.join(rtl ? '؛ ' : '; ')}.`;
  if (p.module === 'plastic') {
    doctorRows.push(item(L.doctor.surgeonLead, p.surgeonName || L.doctor.pending));
    doctorRows.push(item(L.doctor.executionLead, V.execution));
    doctorRows.push(item(L.doctor.proceduresLead, sentence(p.procedures.map((x) => x.name))));
  } else {
    if (doctor?.roleInTreatment) doctorRows.push(item(L.doctor.roleLead, `${doctor.roleInTreatment}.`));
    doctorRows.push(item(L.doctor.executionLead, V.execution));
    if (doctor?.education.length) doctorRows.push(item(L.doctor.educationLead, entries(doctor.education)));
    if (doctor?.specialization) doctorRows.push(item(L.doctor.specializationLead, `${doctor.specialization}.`));
    if (doctor?.experience.length) doctorRows.push(item(L.doctor.experienceLead, entries(doctor.experience)));
  }
  const dossierLength = doctor
    ? [doctor.roleInTreatment, V.execution, doctor.specialization, ...doctor.education, ...doctor.experience].join('').length
    : 0;
  const dossierTitle = `<h2>${t(leadName ? L.doctor.dossier(leadName) : L.doctor.team)}</h2>`;
  const dossierHead = doctor?.photoUrl
    ? `<div class="dossier-head"><div class="portrait"><img src="${src(doctor.photoUrl)}" alt=""></div><div>${dossierTitle}${doctor.title ? `<div class="doctor-title">${t(doctor.title)}</div>` : ''}</div></div>`
    : `${dossierTitle}${doctor?.title ? `<div class="doctor-title" style="margin:-8px 0 14px">${t(doctor.title)}</div>` : ''}`;
  const slide04 = `
<section class="slide">
  ${head(leadName ? L.doctor.title(leadName) : L.doctor.titleTeam, p.module === 'plastic' ? L.eyebrows.surgeon : L.eyebrows.doctor)}
  <div class="body">
    <div class="split" style="grid-template-columns: 44% 52%">
      <div>
        ${mediaHtml(p.caseImages, 92)}
        <p class="caption">${t(L.doctor.caption)}</p>
      </div>
      <div class="dossier${dossierLength > 520 ? ' compact' : ''}">
        ${dossierHead}
        ${doctorRows.join('')}
      </div>
    </div>
  </div>
</section>`;

  // ---- 05 materials / procedures --------------------------------------------------------
  let slide05: string;
  if (p.dental?.emax) {
    const rows = EDITORIAL_CLINIC.ivoclar.products
      .map((product, i) => `<tr><td>${t(product)}</td>${L.protocol.ivoclarRows[i].map((cell) => `<td>${t(cell)}</td>`).join('')}</tr>`)
      .join('');
    slide05 = `
<section class="slide">
  ${head(L.protocol.ivoclarTitle, L.eyebrows.protocol)}
  <div class="body">
    <div class="table-wrap"><table class="table">
      <thead><tr>${L.protocol.ivoclarHeaders.map((h) => `<th>${t(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="note"><strong>${t(L.protocol.noteLead)}</strong> ${t(L.protocol.ivoclarNote(EDITORIAL_CLINIC.ivoclar.reference))}</p>
  </div>
</section>`;
  } else if (p.dental) {
    const d = p.dental;
    const lang = p.language;
    const rows: string[][] = [];
    const brand = d.implantBrand
      ? lang === 'Arabic'
        ? [d.implantBrand, translateOrigin(d.implantOrigin, 'Arabic')].filter(Boolean).join(' · ')
        : withOrigin(d.implantBrand, d.implantOrigin, lang)
      : '';
    if (d.implants) rows.push([brand || L.protocol.categories.implant, L.protocol.categories.implant, L.protocol.purposes.implant, String(d.implants)]);
    if (d.crowns) rows.push([d.crownName ? translateProductName(d.crownName, lang) : L.protocol.categories.crown, L.protocol.categories.crown, L.protocol.purposes.crown, String(d.crowns)]);
    if (d.veneers) rows.push([d.veneerName ? translateProductName(d.veneerName, lang) : L.protocol.categories.veneer, L.protocol.categories.veneer, L.protocol.purposes.veneer, String(d.veneers)]);
    if (d.bridges) rows.push([d.bridgeName || L.protocol.categories.bridge, L.protocol.categories.bridge, L.protocol.purposes.bridge, String(d.bridges)]);
    for (const procedure of d.procedures) {
      rows.push([translateProcedureName(procedure.name, lang), L.protocol.categories.procedure, L.protocol.purposes.procedure, String(procedure.quantity)]);
    }
    const system = d.implantBrand ?? (d.crownName ? translateProductName(d.crownName, lang) : d.veneerName ? translateProductName(d.veneerName, lang) : '');
    slide05 = `
<section class="slide">
  ${head(system ? L.protocol.materialsTitle(system) : L.protocol.materialsTitleGeneric, L.eyebrows.materials)}
  <div class="body">
    <div class="table-wrap"><table class="${tableDensity(rows.length)}">
      <thead><tr>${L.protocol.materialsHeaders.map((h, i) => `<th${i === 3 ? ' class="num"' : ''}>${t(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((row) => `<tr>${row.map((cell, i) => `<td${i === 3 ? ' class="num"' : ''}>${t(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>
    <p class="note"><strong>${t(L.protocol.noteLead)}</strong> ${t(L.protocol.materialsNote)}</p>
  </div>
</section>`;
  } else {
    slide05 = `
<section class="slide">
  ${head(L.protocol.proceduresTitle, L.eyebrows.procedures)}
  <div class="body">
    <div class="table-wrap"><table class="${tableDensity(p.procedures.length)}">
      <thead><tr>${L.protocol.proceduresHeaders.map((h) => `<th>${t(h)}</th>`).join('')}</tr></thead>
      <tbody>${p.procedures
        .map((x) => `<tr><td>${t(x.name)}</td><td>${t(x.category)}</td><td>${t(x.hospitalStay)}</td><td>${t(x.stay)}</td></tr>`)
        .join('')}</tbody>
    </table></div>
    <p class="note"><strong>${t(L.protocol.noteLead)}</strong> ${t(L.protocol.proceduresNote)}</p>
  </div>
</section>`;
  }

  // ---- 06 mock-up / stages --------------------------------------------------------------
  const slide06 = `
<section class="slide">
  ${head(V.stagesTitle, V.stagesEyebrow)}
  <div class="body">
    <div class="steps">
      ${V.stages
        .map((step, i) => `<div class="step"><div class="n">${String(i + 1).padStart(2, '0')}</div><h3>${t(step.lead)}</h3><p>${t(step.body)}</p></div>`)
        .join('')}
    </div>
    <p class="note">${t(V.stagesNote)}</p>
  </div>
</section>`;

  // ---- 07 warranty or package + license -------------------------------------------------
  const years = p.warrantyYears;
  let leftCard: string;
  if (years) {
    leftCard = `<div class="wcard">
      <h3>${SHIELD_SVG}<span>${t(L.warranty.card(years))}</span></h3>
      <p><strong>${t(L.warranty.coveredLead(years))}</strong> ${t(L.warranty.covered)}</p>
      <p><strong>${t(L.warranty.exclusionsLead)}</strong> ${t(L.warranty.exclusions)}</p>
      <p><strong>${t(L.warranty.issuanceLead)}</strong> ${t(L.warranty.issuance)}</p>
    </div>`;
  } else {
    const rows = [`<p><strong>${t(L.warranty.treatmentLead)}</strong> ${t(summary)}</p>`];
    if (p.stays.length) {
      rows.push(`<p><strong>${t(L.warranty.accommodationLead)}</strong> ${t(p.stays.map((s) => `${s.hotelName} · ${nightsText(s.nights)}`).join('; '))}</p>`);
    }
    if (p.transfers.length) rows.push(`<p><strong>${t(L.warranty.transfersLead)}</strong> ${t(L.warranty.transfersBody)}</p>`);
    if (p.module === 'dental') rows.push(`<p><strong>${t(L.warranty.translatorLead)}</strong> ${t(L.warranty.translatorBody)}</p>`);
    leftCard = `<div class="wcard"><h3>${SHIELD_SVG}<span>${t(L.warranty.includedCard)}</span></h3>${rows.join('')}</div>`;
  }
  const license = EDITORIAL_CLINIC.license;
  const slide07 = `
<section class="slide">
  ${head(years ? L.warranty.title(years) : L.warranty.titleNoWarranty, years ? L.eyebrows.warranty : L.eyebrows.package)}
  <div class="body fill">
    <div class="grid-2">
      ${leftCard}
      <div class="wcard">
        <h3>${SEAL_SVG}<span>${t(L.warranty.licenseCard(license.number))}</span></h3>
        <p><strong>${t(L.warranty.registryLead)}</strong> ${t(L.warranty.registry(license.issued))}</p>
        <p><strong>${t(L.warranty.legalLead)}</strong> ${t(license.legalEntity)}.</p>
        <p><strong>${t(L.warranty.statusLead)}</strong> ${t(L.warranty.status(license.decree))}</p>
      </div>
    </div>
  </div>
</section>`;

  // ---- 08 reviews -----------------------------------------------------------------------
  const google = EDITORIAL_CLINIC.google;
  const slide08 = `
<section class="slide">
  ${head(L.reviews.title, L.eyebrows.reviews(google.rating, google.reviews))}
  <div class="body">
    <div class="reviews">
      ${google.reviewers
        .map(
          (name, i) =>
            `<div class="review"><div class="stars">★★★★★ ${t(L.reviews.tag)}</div><h3>${t(`${name} · Google`)}</h3><p>${t(`${qOpen}${L.reviews.quotes[i]}${qClose}`)}</p></div>`,
        )
        .join('')}
    </div>
    <p class="caption">${t(L.reviews.source(google.rating, google.reviews))}</p>
  </div>
</section>`;

  // ---- 09 accommodation & transfers -----------------------------------------------------
  const hotelNames = Array.from(new Set(p.stays.map((s) => s.hotelName)));
  let hotelMedia: string;
  if (p.hotelImages.length > 1) {
    const thumbs = p.hotelImages.slice(1, 4);
    hotelMedia = `${mediaHtml([p.hotelImages[0]], 88)}<div class="thumbs" style="grid-template-columns:repeat(${thumbs.length},1fr)">${thumbs
      .map((image) => `<div class="cell"><img src="${src(image)}" alt=""></div>`)
      .join('')}</div>`;
  } else if (p.hotelImages.length === 1) {
    hotelMedia = mediaHtml(p.hotelImages, 115);
  } else {
    hotelMedia = `<div class="placeholder" style="height:115mm">${CROWN_SVG}<strong>${t(hotelNames.join(' / ') || L.logistics.noHotel)}</strong></div>`;
  }
  const logisticsRows: string[] = [];
  for (const stay of p.stays) {
    const leadText = `${stay.visit ? `${L.logistics.visit(stay.visit)} · ` : ''}${L.logistics.accommodationLead(nightsText(stay.nights))}`;
    const body = stay.nightly && stay.total ? L.logistics.accommodationPriced(`${nightsText(stay.nights)} × ${stay.nightly}`, stay.total) : L.logistics.accommodationIncluded;
    logisticsRows.push(item(leadText, body));
  }
  if (!p.stays.length) logisticsRows.push(`<p class="item">${t(L.logistics.noHotelBody)}</p>`);
  if (p.transfers.length) {
    const priced = p.transfers.map((x) => x.amount).filter((x): x is string => Boolean(x));
    logisticsRows.push(item(L.logistics.transfersLead, priced.length ? L.logistics.transfersPriced(priced.join(' + ')) : L.logistics.transfersIncluded));
  }
  logisticsRows.push(item(L.logistics.periodLead, period ? L.logistics.period(period) : L.logistics.periodTbd));
  const hotelTitle = hotelNames.join(' / ') || L.logistics.noHotel;
  const slide09 = `
<section class="slide">
  ${head(L.logistics.title, L.eyebrows.logistics(period))}
  <div class="body">
    <div class="split" style="grid-template-columns: 46% 50%">
      <div>${hotelMedia}</div>
      <div>
        ${p.stays.length ? `<div class="eyebrow">${t(L.logistics.hotelEyebrow(period))}</div>` : ''}
        <div class="hotel-name${hotelTitle.length > 30 ? ' sm' : ''}">${t(hotelTitle)}</div>
        ${logisticsRows.join('')}
      </div>
    </div>
  </div>
</section>`;

  // ---- 10 cost breakdown ----------------------------------------------------------------
  const costCell = (line: EditorialLine): string => {
    if (line.state === 'amount' && line.cost) return amount(line.cost);
    if (line.state === 'tbd') return t(L.cost.tbd);
    return `<span class="incl">${t(line.kind === 'mockup' ? L.cost.mockupIncluded : L.cost.included)}</span>`;
  };
  const tableRows = p.lines.map((line) => {
    const [service, calculation] = lineText(line, p, L);
    return `<tr><td>${t(service)}</td><td>${t(calculation)}</td><td class="num">${costCell(line)}</td></tr>`;
  });
  // Gifts of the offer: their own rows, marked free (never priced, never in the total).
  const gifts = [...p.offer.bonuses.map((bonus) => O.bonuses[bonus]), ...(p.offer.customBonus ? [p.offer.customBonus] : [])];
  for (const gift of gifts) {
    tableRows.push(`<tr class="bonus"><td>${t(gift)}</td><td>${t(O.bonusCalc)}</td><td class="num">${t(O.bonusFree)}</td></tr>`);
  }
  if (p.price.savings && p.price.original) {
    const discountLabel = pct ? `${t(offer.discountRow)} (${amount(pct)})` : t(offer.discountRow);
    tableRows.push(`<tr class="summary"><td colspan="2">${t(L.cost.original)}</td><td class="num"><s>${amount(p.price.original)}</s></td></tr>`);
    tableRows.push(`<tr class="summary discount"><td colspan="2">${discountLabel}</td><td class="num"><bdi dir="ltr">− ${esc(p.price.savings)}</bdi></td></tr>`);
  } else {
    tableRows.push(`<tr class="summary"><td colspan="2">${t(L.cost.total)}</td><td class="num">${amount(p.price.final)}</td></tr>`);
  }
  const conditions = [
    ...p.offer.terms.map((term) => (term === 'travelWindow' ? O.travelWindow(period) : O.terms[term])),
    ...(p.offer.customTerm ? [p.offer.customTerm] : []),
  ];
  const slide10 = `
<section class="slide">
  ${head(L.cost.title(festive), L.eyebrows.cost)}
  <div class="body">
    <div class="split" style="grid-template-columns: 58% 38%">
      <div>
        <div class="table-wrap"><table class="${tableDensity(tableRows.length)}">
          <thead><tr><th>${t(L.cost.headers[0])}</th><th>${t(L.cost.headers[1])}</th><th class="num">${t(L.cost.headers[2])}</th></tr></thead>
          <tbody>${tableRows.join('')}</tbody>
        </table></div>
        <p class="caption">${t(p.variant === 'aesthetic' ? L.cost.captionMockup : L.cost.caption)}</p>
      </div>
      <div class="price-col${conditions.length ? ' tight' : ''}">
        <div class="price-card">
          <div class="logo-mask" role="img" aria-label="Duty Clinic"></div>
          <div class="eyebrow">${t(p.price.savings ? offer.priceCard : L.cost.packagePrice)}</div>
          <div class="amount">${amount(p.price.final)}</div>
          ${p.price.savings ? `<div class="save">${t(O.savings(p.price.savings, p.price.percent))}</div>` : ''}
          ${p.offer.validUntil ? `<div class="valid">${t(O.validUntil(p.offer.validUntil))}</div>` : ''}
          <hr>
          ${p.paymentSchedule.length ? `<div class="payment-schedule"><div class="eyebrow">${t(L.cost.paymentSchedule)}</div>${p.paymentSchedule.map((payment) => `<div class="payment-row"><span>${t(L.cost.visitSuffix(payment.visit).replace(/[()]/g, '').trim())}</span><strong>${amount(payment.amount)}</strong></div>`).join('')}${p.flightTicket ? `<div class="payment-row"><span>${t(L.cost.flight)}</span><strong>${amount(p.flightTicket)}</strong></div>` : ''}</div>` : ''}
          <p>${t(p.price.deposit ? L.cost.deposit(p.price.final, p.price.deposit) : L.cost.noDeposit(p.price.final))}</p>
        </div>
        ${conditions.length ? `<div class="conditions"><div class="eyebrow">${t(O.conditionsTitle)}</div><ul>${conditions.map((c) => `<li>${t(c)}</li>`).join('')}</ul></div>` : ''}
      </div>
    </div>
  </div>
</section>`;

  // ---- 11 booking terms -----------------------------------------------------------------
  const footerMeta = [EDITORIAL_CLINIC.website, EDITORIAL_CLINIC.phone, L.booking.preliminary(period)].join(' · ');
  const slide11 = `
<section class="slide dark">
  <div>
    <div class="tag wide">${t(L.eyebrows.booking)}</div>
    <h1 class="title-dark">${t(L.booking.title)}</h1>
  </div>
  <div class="body" style="justify-content:flex-start">
    <div class="terms">
      <div class="term"><h3>${t(L.booking.cards[0])}</h3><p>${t(
        (p.price.deposit ? L.booking.priceLock(p.price.final, p.price.deposit, festive) : L.booking.priceLockNoDeposit(p.price.final)) +
          (p.offer.validUntil ? ` ${O.validUntil(p.offer.validUntil)}.` : ''),
      )}</p></div>
      <div class="term"><h3>${t(L.booking.cards[1])}</h3><p>${t(V.refund)}</p></div>
      <div class="term"><h3>${t(L.booking.cards[2])}</h3><p>${t(L.booking.confirmation(period, Boolean(years), Boolean(p.price.deposit)))}</p></div>
    </div>
    ${p.notes ? `<div class="notes"><strong>${t(L.booking.notes)}:</strong> ${t(p.notes)}</div>` : ''}
  </div>
  <div class="footer">
    <div>
      <div class="who">${t(p.coordinatorName ? L.booking.regards(p.coordinatorName) : 'Duty Clinic Istanbul')}</div>
      <div class="meta">${t(footerMeta)}</div>
    </div>
    <img class="logo small" src="${src(EDITORIAL_LOGO)}" alt="Duty Clinic">
  </div>
</section>`;

  // The light slides 02–10 each end with the brand signature.
  const mark = `<div class="slide-mark"><div class="logo-mask"></div><span>Duty Clinic Istanbul</span></div>`;
  const withMark = (slide: string) => slide.replace(/<\/section>\s*$/, `  ${mark}\n</section>`);
  const logoCss = JSON.stringify(assetUrl(EDITORIAL_LOGO));

  const fonts = rtl ? FONTS.arabic : FONTS.latin;
  return `<!DOCTYPE html>
<html lang="${HTML_LANG[p.language]}" dir="${rtl ? 'rtl' : 'ltr'}">
<head>
<meta charset="UTF-8">
<title>Duty Clinic — ${esc(p.patientName || title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fonts}">
<style>${CSS}
  .logo-mask { -webkit-mask: url(${logoCss}) center / contain no-repeat; mask: url(${logoCss}) center / contain no-repeat; }
</style>
</head>
<body>
${slide01}${[slide02, slide03, slide04, slide05, slide06, slide07, slide08, slide09, slide10].map(withMark).join('')}${slide11}
</body>
</html>`;
}

/**
 * Renders the proposal, opens it in a pop-up, waits for every photo (uploads are data URLs,
 * clinic photos are decoded) and font, then prints. Call it from a button's `onClick`.
 */
export function generateEditorialProposalPdf(proposal: EditorialProposal): void {
  printHtmlDocument(generateEditorialProposalHtml(proposal), 'Please allow pop-ups for DutyAI to generate the proposal.');
}
