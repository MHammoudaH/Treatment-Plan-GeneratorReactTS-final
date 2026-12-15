import { useState, type ReactNode } from 'react';
import { resizeImageFiles } from '../lib/pdf/imageUtils';
import {
  EDITORIAL_OFFER_GROUPS,
  EDITORIAL_OFFER_LABELS,
  OFFER_BONUSES_FOR,
  OFFER_BONUS_LABELS,
  OFFER_TERMS,
  OFFER_TERM_LABELS,
  type EditorialImageKind,
  type EditorialOfferType,
  type EditorialSettings,
  type OfferBonus,
  type OfferTerm,
} from '../lib/pdf/editorial/types';

/** Most before/after photos the doctor slide shows. */
const MAX_CASES = 4;
const ARABIC_SCRIPT = /[؀-ۿ]/;

/** yyyy-mm-dd of a local date. */
function isoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Quick deadlines for "Offer valid until". */
function deadlines(): Array<[string, string]> {
  const today = new Date();
  const inDays = (days: number) => isoDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days));
  return [
    ['3 days', inDays(3)],
    ['7 days', inDays(7)],
    ['14 days', inDays(14)],
    ['End of this month', isoDate(new Date(today.getFullYear(), today.getMonth() + 1, 0))],
  ];
}

function toggled<T>(list: T[], item: T, on: boolean): T[] {
  return on ? (list.includes(item) ? list : [...list, item]) : list.filter((x) => x !== item);
}

interface Props {
  settings: EditorialSettings;
  onChange: (patch: Partial<EditorialSettings>) => void;
  /** Quotation currency code, shown next to the deposit field. */
  currency: string;
  /** Before/after photos chosen for this patient: bundled clinic cases (paths) and uploads (data URLs). */
  caseImages: string[];
  hotelImages: string[];
  onAddImages: (kind: EditorialImageKind, images: string[]) => void;
  onRemoveImage: (kind: EditorialImageKind, index: number) => void;
  /** Dental only: the "IPS e.max (Ivoclar)" checkbox. */
  showMaterialToggle: boolean;
  /** The clinic's bundled before/after cases matching this treatment, best match first. */
  bundledCases: string[];
  /** What the proposal prints when no case is chosen (pre-selected automatically). */
  autoCases: string[];
  /** Short name of the treatment category the bundled cases were matched to, e.g. "veneers". */
  caseCategoryLabel: string;
  /** Bundled photos of the selected hotel(s), used when no hotel photo is uploaded. */
  autoHotelImages: string[];
  /** Dental only: the text pasted in the Diagnosis step, offered as a one-click fill. */
  diagnosisSuggestion?: string;
  /** Which module's gifts to offer. */
  module: 'dental' | 'plastic';
  /** The package-discount control (it edits the price, so the caller owns it). */
  discount?: ReactNode;
}

/** Coordinator inputs for the 16:9 editorial proposal (offer, travel period, deposit, diagnosis,
 *  photos). Clinic photos are picked automatically; uploads stay available as overrides. */
export function EditorialProposalFields({
  settings,
  onChange,
  currency,
  caseImages,
  hotelImages,
  onAddImages,
  onRemoveImage,
  showMaterialToggle,
  bundledCases,
  autoCases,
  caseCategoryLabel,
  autoHotelImages,
  diagnosisSuggestion,
  module,
  discount,
}: Props) {
  const [busy, setBusy] = useState<EditorialImageKind | null>(null);
  const [showAllCases, setShowAllCases] = useState(false);

  async function handleFiles(kind: EditorialImageKind, e: React.ChangeEvent<HTMLInputElement>) {
    // Snapshot the live FileList before resetting the input (resetting clears it).
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;
    setBusy(kind);
    try {
      onAddImages(kind, await resizeImageFiles(files));
    } finally {
      setBusy(null);
    }
  }

  function toggleCase(photo: string) {
    const index = caseImages.indexOf(photo);
    if (index >= 0) onRemoveImage('case', index);
    else if (caseImages.length < MAX_CASES) onAddImages('case', [photo]);
  }

  /** Thumbnails of `images`, skipping the bundled clinic cases (shown in the picker); removal
   *  uses each photo's index in the full list. */
  const gallery = (kind: EditorialImageKind, images: string[]) => {
    const uploads = images.map((photo, index) => ({ photo, index })).filter(({ photo }) => !bundledCases.includes(photo));
    return (
      uploads.length > 0 && (
        <div className="photo-thumb-grid">
          {uploads.map(({ photo, index }) => (
            <div className="photo-thumb" key={`${index}-${photo.slice(-24)}`}>
              <img src={photo} alt={`Photo ${index + 1}`} />
              <button type="button" className="photo-thumb-remove" onClick={() => onRemoveImage(kind, index)} aria-label="Remove photo">
                ×
              </button>
            </div>
          ))}
        </div>
      )
    );
  };

  const shownCases = showAllCases ? bundledCases : bundledCases.slice(0, 12);
  const usingAuto = caseImages.length === 0;
  const diagnosisRtl = ARABIC_SCRIPT.test(settings.diagnosis);
  const suggestion = diagnosisSuggestion?.trim() ?? '';

  return (
    <div className="coordinator-pricing">
      <h4>Premium Proposal (16:9 slides)</h4>
      <div className="grid-2">
        <div>
          <label htmlFor="editorial-offer">Offer badge</label>
          <select id="editorial-offer" value={settings.offerType} onChange={(e) => onChange({ offerType: e.target.value as EditorialOfferType })}>
            {EDITORIAL_OFFER_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.types.map((type) => (
                  <option key={type} value={type}>
                    {EDITORIAL_OFFER_LABELS[type]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <small className="hint">Sets the cover badge and the names of the price card and the discount row.</small>
        </div>
        <div>
          <label htmlFor="editorial-period">Travel period (printed as typed)</label>
          <input
            id="editorial-period"
            value={settings.travelPeriod}
            onChange={(e) => onChange({ travelPeriod: e.target.value })}
            placeholder="e.g. early February 2027 — in the proposal's language"
          />
        </div>
        <div>
          <label htmlFor="editorial-deposit">Deposit that locks the price ({currency}) — optional</label>
          <input
            id="editorial-deposit"
            type="number"
            min={0}
            step={1}
            value={settings.deposit ?? ''}
            onChange={(e) => onChange({ deposit: e.target.value.trim() === '' ? null : Math.max(0, Number(e.target.value) || 0) })}
            placeholder="Leave empty for no deposit wording"
          />
        </div>
      </div>
      {showMaterialToggle && (
        <label className="inline-check">
          <input type="checkbox" checked={settings.emaxMaterial} onChange={(e) => onChange({ emaxMaterial: e.target.checked })} /> Veneers / crowns
          are Ivoclar IPS e.max (adds the Ivoclar protocol slide)
        </label>
      )}

      <div className="offer-section">
        <h5>Discount</h5>
        <small className="hint">
          The proposal shows the original price crossed out, the discount row and “Save …” on the price card. The saving is
          the calculated price minus the price the patient pays: your package discount below, plus any final-price override
          you typed.
        </small>
        {discount}
      </div>

      <div className="offer-section">
        <h5>Offer deadline</h5>
        <div className="discount-row">
          <label htmlFor="editorial-valid" className="sr-only">
            Offer valid until
          </label>
          <input id="editorial-valid" className="discount-input" type="date" value={settings.validUntil} onChange={(e) => onChange({ validUntil: e.target.value })} />
          <div className="chips">
            {deadlines().map(([label, iso]) => (
              <button type="button" key={label} className={`chip${settings.validUntil === iso ? ' active' : ''}`} onClick={() => onChange({ validUntil: iso })}>
                {label}
              </button>
            ))}
            {settings.validUntil && (
              <button type="button" className="chip" onClick={() => onChange({ validUntil: '' })}>
                No deadline
              </button>
            )}
          </div>
        </div>
        <small className="hint">Printed under the price (“Offer valid until …”) and in the price-lock terms, in the proposal’s language.</small>
      </div>

      <div className="offer-section">
        <h5>Offer conditions</h5>
        <div className="check-grid">
          {OFFER_TERMS.map((term: OfferTerm) => (
            <label className="inline-check" key={term}>
              <input type="checkbox" checked={settings.terms.includes(term)} onChange={(e) => onChange({ terms: toggled(settings.terms, term, e.target.checked) })} />
              {OFFER_TERM_LABELS[term]}
            </label>
          ))}
        </div>
        <label htmlFor="editorial-term">Your own condition (in the proposal’s language) — optional</label>
        <input id="editorial-term" value={settings.customTerm} onChange={(e) => onChange({ customTerm: e.target.value })} placeholder="e.g. Valid when booking with a deposit within 5 days" />
        <small className="hint">Ticked conditions are listed under the price card on the cost slide.</small>
      </div>

      <div className="offer-section">
        <h5>Gifts included in the offer</h5>
        <div className="check-grid">
          {OFFER_BONUSES_FOR[module].map((bonus: OfferBonus) => (
            <label className="inline-check" key={bonus}>
              <input type="checkbox" checked={settings.bonuses.includes(bonus)} onChange={(e) => onChange({ bonuses: toggled(settings.bonuses, bonus, e.target.checked) })} />
              {OFFER_BONUS_LABELS[bonus]}
            </label>
          ))}
        </div>
        <label htmlFor="editorial-bonus">Your own gift (in the proposal’s language) — optional</label>
        <input id="editorial-bonus" value={settings.customBonus} onChange={(e) => onChange({ customBonus: e.target.value })} placeholder="e.g. Free photo session of your new smile" />
        <small className="hint">Each gift is its own row in the cost table: “Gift from the clinic — Free”. Gifts are not priced and do not change the total.</small>
      </div>

      <label htmlFor="editorial-diagnosis">Doctor&apos;s diagnosis / clinical plan notes</label>
      <textarea
        id="editorial-diagnosis"
        rows={5}
        dir={diagnosisRtl ? 'rtl' : 'auto'}
        value={settings.diagnosis}
        onChange={(e) => onChange({ diagnosis: e.target.value })}
        placeholder={'Paste the doctor\'s notes as written, e.g.\n4 implants for the upper jaw.\n+ 24 zirconia crowns.'}
      />
      <small className="hint">
        Printed as pasted (line breaks kept) on the cover and on the clinical-conditions slide. Arabic notes are printed right
        to left in any proposal language. Leave empty to print nothing.
      </small>
      {suggestion && settings.diagnosis.trim() !== suggestion && (
        <button type="button" className="secondary small-button" onClick={() => onChange({ diagnosis: suggestion })}>
          Use the text from the Diagnosis step
        </button>
      )}

      <label>Before &amp; after photos (doctor slide)</label>
      <small className="hint">
        {usingAuto
          ? `Pre-selected automatically for ${caseCategoryLabel} (marked "Auto"). Click any case to choose your own — up to ${MAX_CASES}.`
          : `${caseImages.length} of ${MAX_CASES} chosen. Click a highlighted case to remove it; remove all to go back to the automatic pick.`}
      </small>
      {bundledCases.length > 0 && (
        <div className="case-picker">
          {shownCases.map((photo) => {
            const chosen = caseImages.includes(photo);
            const auto = usingAuto && autoCases.includes(photo);
            return (
              <button
                type="button"
                key={photo}
                className={`case-pick${chosen ? ' chosen' : ''}${auto ? ' auto' : ''}`}
                onClick={() => toggleCase(photo)}
                disabled={!chosen && caseImages.length >= MAX_CASES}
                aria-pressed={chosen}
              >
                <img src={photo} alt="" loading="lazy" />
                {(chosen || auto) && <span className="case-pick-badge">{chosen ? caseImages.indexOf(photo) + 1 : 'Auto'}</span>}
              </button>
            );
          })}
        </div>
      )}
      {bundledCases.length > 12 && (
        <button type="button" className="secondary small-button" onClick={() => setShowAllCases((all) => !all)}>
          {showAllCases ? 'Show fewer cases' : `Show all ${bundledCases.length} clinic cases`}
        </button>
      )}
      <label htmlFor="editorial-case">Or upload this patient&apos;s own photos</label>
      <input id="editorial-case" type="file" accept="image/*" multiple onChange={(e) => handleFiles('case', e)} disabled={busy !== null} />
      {busy === 'case' && <p className="hint">Processing photo(s)…</p>}
      {gallery('case', caseImages)}

      <label htmlFor="editorial-hotel">Hotel photos (logistics slide)</label>
      {hotelImages.length === 0 && autoHotelImages.length > 0 && (
        <>
          <small className="hint">The clinic&apos;s photos of the selected hotel are used automatically. Upload to replace them.</small>
          <div className="photo-thumb-grid">
            {autoHotelImages.map((photo) => (
              <div className="photo-thumb" key={photo}>
                <img src={photo} alt="" />
                <span className="case-pick-badge">Auto</span>
              </div>
            ))}
          </div>
        </>
      )}
      <input id="editorial-hotel" type="file" accept="image/*" multiple onChange={(e) => handleFiles('hotel', e)} disabled={busy !== null} />
      <small className="hint">
        {autoHotelImages.length === 0 && hotelImages.length === 0
          ? 'No clinic photo of this hotel yet (add one under public/assets/hotels/ to use it for every patient). Without photos the slide shows the hotel name on a dark card.'
          : 'The first photo is the large one; up to 3 more appear as thumbnails.'}
      </small>
      {busy === 'hotel' && <p className="hint">Processing photo(s)…</p>}
      {gallery('hotel', hotelImages)}
    </div>
  );
}
