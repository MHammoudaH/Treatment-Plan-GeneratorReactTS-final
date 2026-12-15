import { useState } from 'react';
import { DOCTORS, toEditorialDoctor, toPdfDoctor } from '../../data/doctors';
import { useQuotation } from '../../context/QuotationContext';
import { useAuth } from '../../context/AuthContext';
import { formatMoney } from '../../lib/formatMoney';
import { buildQuotationPdfData } from '../../lib/pricing/buildQuotationPdfData';
import { calculateOption } from '../../lib/pricing/engine';
import { generateSimpleQuotationPdf } from '../../lib/pdf/simple/generateSimpleQuotationPdf';
import { generatePremiumQuotationPdf } from '../../lib/pdf/premium/generatePremiumQuotationPdf';
import { resizeImageFiles } from '../../lib/pdf/imageUtils';
import { dentalQuoteSnapshot } from '../../lib/patientRecords';
import { dentalPlanFromState } from '../../lib/editablePlan';
import { useRecordSaver, type RecordSaveState } from '../../lib/recordSaver';
import { SaveToRecordsOption } from '../records/SaveToRecordsOption';
import { EditorialProposalFields } from '../EditorialProposalFields';
import { editorialFromDental } from '../../lib/pdf/editorial/buildEditorialProposal';
import { generateEditorialProposalPdf } from '../../lib/pdf/editorial/generateEditorialProposalPdf';
import { dentalCaseCategory, dentalCasePhotos, defaultDentalCases, hotelPhotosForStays } from '../../data/clinicPhotos';

export function Step4Confirm() {
  const { state, dispatch } = useQuotation();
  const { display } = state;
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [selectedDoctorIds, setSelectedDoctorIds] = useState<number[]>([]);
  const [proposalOptionIndex, setProposalOptionIndex] = useState(0);
  const { user } = useAuth();
  const hasPhotos = state.patientPhotos.length > 0;
  const setRecordSave = (recordSave: RecordSaveState) => dispatch({ type: 'SET_RECORD_SAVE', recordSave });
  const recordSaver = useRecordSaver(state.recordSave, setRecordSave);

  // Clinic photos the 16:9 proposal picks by itself for the presented option: before/after cases
  // for its treatment category, and the photos of its hotel(s).
  const presented = state.options[Math.min(proposalOptionIndex, state.options.length - 1)];
  const caseCategory = dentalCaseCategory({
    implants: presented?.implant.count ?? 0,
    bridges: presented?.bridge.count ?? 0,
    veneers: presented?.veneer.count ?? 0,
    crowns: presented?.crown.count ?? 0,
  });
  const presentedVisits = presented ? (presented.visits === 2 && presented.visit2 ? [presented.visit1, presented.visit2] : [presented.visit1]) : [];
  const autoHotelImages = hotelPhotosForStays(presentedVisits.map((visit) => ({ id: visit.hotel.hotelId })));

  function handleSimplePdf() {
    const pdfData = buildQuotationPdfData(state);
    if (state.notes.trim()) pdfData.notes = state.notes.trim();
    generateSimpleQuotationPdf(pdfData);
    void recordSaver.save(pdfData.patient.name, dentalQuoteSnapshot(pdfData, 'simple'), dentalPlanFromState(state));
  }

  async function handlePhotosSelected(e: React.ChangeEvent<HTMLInputElement>) {
    // `e.target.files` is a LIVE FileList tied to the input — resetting `e.target.value` below
    // (so the same file can be re-selected later) clears that same list's contents too, not
    // just the displayed value. Snapshotting into a plain array first, before the reset, is
    // what makes the reset safe; capturing just the FileList reference was silently losing
    // every upload (files.length back to 0 before resizeImageFiles ever ran, no error).
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = ''; // allow selecting the same file again later
    if (files.length === 0) return;
    setUploadingPhotos(true);
    try {
      const photos = await resizeImageFiles(files);
      dispatch({ type: 'ADD_PATIENT_PHOTOS', photos });
    } finally {
      setUploadingPhotos(false);
    }
  }

  /** The 16:9 editorial proposal: one option (the coordinator's pick), led by the first
   *  selected doctor, with the uploaded before/after and hotel photos. */
  function handlePremiumPdf() {
    const pdfData = buildQuotationPdfData(state);
    if (state.notes.trim()) pdfData.notes = state.notes.trim();
    const lead = DOCTORS.find((doctor) => selectedDoctorIds.includes(doctor.id));
    const optionIndex = Math.min(proposalOptionIndex, Math.max(0, pdfData.options.length - 1));
    const proposal = editorialFromDental(pdfData, {
      optionIndex,
      settings: state.editorial,
      doctor: lead ? toEditorialDoctor(lead, state.patient.language) : null,
      caseImages: state.caseImages,
      hotelImages: state.hotelImages,
      coordinatorName: user?.name ?? '',
    });
    generateEditorialProposalPdf(proposal);
    const quoted = { ...pdfData, options: [pdfData.options[optionIndex]] };
    void recordSaver.save(pdfData.patient.name, dentalQuoteSnapshot(quoted, 'premium'), dentalPlanFromState(state));
  }

  /** The original multi-page A4 Premium Proposal (every option, doctor cards, photos page). */
  function handleClassicPremiumPdf() {
    const chosen = DOCTORS.filter((doctor) => selectedDoctorIds.includes(doctor.id));
    const doctors = (chosen.length > 0 ? chosen : DOCTORS).map((doctor) => toPdfDoctor(doctor, state.patient.language));
    const pdfData = buildQuotationPdfData(state);
    if (state.notes.trim()) pdfData.notes = state.notes.trim();
    // No more 3D implant map — the Photos section is built entirely from whatever the
    // coordinator uploaded here; the PDF omits the section altogether when nothing was
    // uploaded (see generatePremiumQuotationPdf.ts).
    if (hasPhotos) pdfData.patientPhotos = state.patientPhotos;

    generatePremiumQuotationPdf(pdfData, doctors);
    void recordSaver.save(pdfData.patient.name, dentalQuoteSnapshot(pdfData, 'premium'), dentalPlanFromState(state));
  }

  return (
    <section className="wizard-step">
      <h2>Confirmation</h2>
      <p className="step-intro">Review the quotation, choose the doctors for the Premium Proposal team page, then generate the patient-facing PDFs.</p>

      <div className="confirmation-summary">
        <div className="summary-row">
          <span>Patient</span>
          <strong>{state.patient.name}</strong>
        </div>
        <div className="summary-row">
          <span>Language</span>
          <strong>{state.patient.language}</strong>
        </div>
        <div className="summary-row">
          <span>Country</span>
          <strong>{state.patient.country || '—'}</strong>
        </div>

        {state.options.map((input) => {
          const fxRate = display.currency === 'USD' ? 1 : display.fxRate;
          const result = calculateOption(input, display.currency, fxRate);
          return (
            <div className="quotation-summary-option" key={input.id}>
              <h3>{input.name}</h3>
              <div className="summary-row">
                <span>Option total</span>
                <strong>{formatMoney(result.totals.total, display)}</strong>
              </div>
            </div>
          );
        })}
      </div>

      <h3>Doctor team (Premium Proposal)</h3>
      <p className="hint">Pick the doctor(s) to feature — each option shows the name and specialty. Hold Ctrl (Cmd on Mac) to select more than one. The 16:9 proposal presents the first selected doctor (none selected: "our medical team"); the classic A4 proposal lists all selected (none selected: the full team).</p>
      <label htmlFor="doctor-select">Doctors</label>
      <select
        id="doctor-select"
        multiple
        size={DOCTORS.length}
        value={selectedDoctorIds.map(String)}
        onChange={(e) => setSelectedDoctorIds(Array.from(e.target.selectedOptions, (option) => Number(option.value)))}
      >
        {DOCTORS.map((doctor) => (
          <option key={doctor.id} value={doctor.id}>
            {doctor.name} — {doctor.specialty}
          </option>
        ))}
      </select>

      <h3>Photos (classic A4 Premium Proposal)</h3>
      <p className="hint">
        <strong>Note for the coordinator:</strong> you may upload before &amp; after photos, X-rays, intraoral photos, or
        scans here — they'll be added as their own page in the Premium Proposal PDF. Nothing is uploaded to a server;
        photos are embedded directly into the generated PDF. Leave empty to omit this page.
      </p>
      <label htmlFor="patient-photos">Photos</label>
      <input id="patient-photos" type="file" accept="image/*" multiple onChange={handlePhotosSelected} disabled={uploadingPhotos} />
      {uploadingPhotos && <p className="hint">Processing photo(s)…</p>}

      {hasPhotos && (
        <div className="photo-thumb-grid">
          {state.patientPhotos.map((photo, index) => (
            <div className="photo-thumb" key={index}>
              <img src={photo} alt={`Upload ${index + 1}`} />
              <button type="button" className="photo-thumb-remove" onClick={() => dispatch({ type: 'REMOVE_PATIENT_PHOTO', index })} aria-label="Remove photo">
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <h3>Notes</h3>
      <p className="hint">Printed near the end of every PDF (on the last slide of the 16:9 proposal). Leave blank to omit.</p>
      <textarea
        rows={4}
        value={state.notes}
        onChange={(e) => dispatch({ type: 'SET_NOTES', notes: e.target.value })}
        placeholder="Anything else to include for the patient or the file…"
      />

      {state.options.length > 1 && (
        <>
          <label htmlFor="proposal-option">Option presented in the 16:9 proposal</label>
          <select id="proposal-option" value={Math.min(proposalOptionIndex, state.options.length - 1)} onChange={(e) => setProposalOptionIndex(Number(e.target.value))}>
            {state.options.map((option, index) => (
              <option key={option.id} value={index}>
                {option.name}
              </option>
            ))}
          </select>
        </>
      )}
      <EditorialProposalFields
        settings={state.editorial}
        onChange={(editorial) => dispatch({ type: 'SET_EDITORIAL', editorial })}
        currency={display.currency}
        caseImages={state.caseImages}
        hotelImages={state.hotelImages}
        onAddImages={(kind, images) => dispatch({ type: 'ADD_EDITORIAL_IMAGES', kind, images })}
        onRemoveImage={(kind, index) => dispatch({ type: 'REMOVE_EDITORIAL_IMAGE', kind, index })}
        showMaterialToggle
        bundledCases={dentalCasePhotos(caseCategory)}
        autoCases={defaultDentalCases(caseCategory)}
        caseCategoryLabel={caseCategory === 'implants' ? 'implants / full-mouth restoration' : caseCategory}
        autoHotelImages={autoHotelImages}
        diagnosisSuggestion={state.diagnosis.editedText || state.diagnosis.rawText}
      />

      <SaveToRecordsOption state={state.recordSave} onChange={setRecordSave} status={recordSaver.status} />

      <div className="wizard-actions">
        <button type="button" className="secondary" onClick={() => dispatch({ type: 'SET_STEP', step: 2 })}>
          Back
        </button>
        <button type="button" onClick={handleSimplePdf}>
          Generate Simple Quotation PDF
        </button>
        <button type="button" onClick={handlePremiumPdf} disabled={state.options.length === 0}>
          Generate Premium Proposal PDF
        </button>
        <button type="button" className="secondary" onClick={handleClassicPremiumPdf}>
          Classic A4 Premium Proposal
        </button>
      </div>
    </section>
  );
}
