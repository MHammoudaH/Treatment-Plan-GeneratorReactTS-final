import { useState } from 'react';
import { resizeImageFiles } from '../lib/pdf/imageUtils';
import { EDITORIAL_OFFER_LABELS, EDITORIAL_OFFER_TYPES, type EditorialImageKind, type EditorialOfferType, type EditorialSettings } from '../lib/pdf/editorial/types';

interface Props {
  settings: EditorialSettings;
  onChange: (patch: Partial<EditorialSettings>) => void;
  /** Quotation currency code, shown next to the deposit field. */
  currency: string;
  caseImages: string[];
  hotelImages: string[];
  onAddImages: (kind: EditorialImageKind, images: string[]) => void;
  onRemoveImage: (kind: EditorialImageKind, index: number) => void;
  /** Dental only: the "IPS e.max (Ivoclar)" checkbox. */
  showMaterialToggle: boolean;
  /** What is used when no before/after photo is uploaded. */
  caseFallbackHint: string;
}

/** Coordinator inputs for the 16:9 editorial proposal (offer, travel period, deposit, photos). */
export function EditorialProposalFields({ settings, onChange, currency, caseImages, hotelImages, onAddImages, onRemoveImage, showMaterialToggle, caseFallbackHint }: Props) {
  const [busy, setBusy] = useState<EditorialImageKind | null>(null);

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

  const gallery = (kind: EditorialImageKind, images: string[]) =>
    images.length > 0 && (
      <div className="photo-thumb-grid">
        {images.map((photo, index) => (
          <div className="photo-thumb" key={index}>
            <img src={photo} alt={`Photo ${index + 1}`} />
            <button type="button" className="photo-thumb-remove" onClick={() => onRemoveImage(kind, index)} aria-label="Remove photo">
              ×
            </button>
          </div>
        ))}
      </div>
    );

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

      <label htmlFor="editorial-case">Before &amp; after photos (doctor slide)</label>
      <input id="editorial-case" type="file" accept="image/*" multiple onChange={(e) => handleFiles('case', e)} disabled={busy !== null} />
      <small className="hint">Up to 4 are shown. {caseFallbackHint}</small>
      {busy === 'case' && <p className="hint">Processing photo(s)…</p>}
      {gallery('case', caseImages)}

      <label htmlFor="editorial-hotel">Hotel photos (logistics slide)</label>
      <input id="editorial-hotel" type="file" accept="image/*" multiple onChange={(e) => handleFiles('hotel', e)} disabled={busy !== null} />
      <small className="hint">The first photo is the large one; up to 3 more appear as thumbnails. Without photos the slide shows the hotel name on a dark card.</small>
      {busy === 'hotel' && <p className="hint">Processing photo(s)…</p>}
      {gallery('hotel', hotelImages)}
    </div>
  );
}
