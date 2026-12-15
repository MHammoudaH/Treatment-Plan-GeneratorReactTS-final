import { useState } from 'react';
import { resizeImageFiles } from '../lib/pdf/imageUtils';
import { EDITORIAL_OFFER_LABELS, EDITORIAL_OFFER_TYPES, type EditorialImageKind, type EditorialOfferType, type EditorialSettings } from '../lib/pdf/editorial/types';

/** Most before/after photos the doctor slide shows. */
const MAX_CASES = 4;
const ARABIC_SCRIPT = /[؀-ۿ]/;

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
            {EDITORIAL_OFFER_TYPES.map((type) => (
              <option key={type} value={type}>
                {EDITORIAL_OFFER_LABELS[type]}
              </option>
            ))}
          </select>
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
      <p className="hint">
        The discount on the proposal is the difference between the calculated total and the final price you set (per-visit or
        total override). With no override, no discount is shown.
      </p>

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
