/**
 * Every static string of the 16:9 editorial proposal, in all six languages.
 *
 * Russian follows the clinic's reference proposal word for word where the reference has the
 * same content. Where the reference named one doctor inside a sentence ("доктором Умутом"),
 * the text says "the treating doctor" instead, so it stays grammatical for any doctor.
 *
 * Function labels take plain text (names, formatted amounts) and return plain text; the
 * renderer escapes everything and isolates Latin/number runs for Arabic.
 *
 * A good-faith professional translation: have a native-speaking clinician review the medical
 * wording before relying on it at scale.
 */
import type { QuotationLanguage } from '../types';
import { AR_CROWNS, AR_IMPLANTS, AR_VENEERS, RU_CROWNS, RU_IMPLANTS, RU_VENEERS, arabicCount, russianCount, russianWord, type ArabicForms, type RussianForms } from '../plurals';
import type { EditorialOfferType, EditorialVariant } from './types';

export interface LeadText {
  lead: string;
  body: string;
}

type Four<T> = readonly [T, T, T, T];
type Three<T> = readonly [T, T, T];

/** Text that changes with the kind of treatment. */
export interface EditorialVariantLabels {
  title: string;
  /** Restorative only: title when the plan has no implants (crowns / bridge only). */
  titleAlt: string;
  /** `festive`: a holiday offer (holiday, Christmas, New Year, Eid — see `FESTIVE_OFFERS`). */
  subtitle: (festive: boolean) => string;
  prioritiesTitle: string;
  prioritiesLead: string;
  priorities: Four<LeadText>;
  materialEyebrow: string;
  materialBody: (summary: string) => string;
  diagnosticsEyebrow: string;
  diagnosticsValue: string;
  diagnosticsBody: string;
  /** Follows the bold "Patient protection:". */
  protection: string;
  /** Follows the bold "Personal execution of stages:". */
  execution: string;
  stagesTitle: string;
  stagesEyebrow: string;
  stages: Four<LeadText>;
  stagesNote: string;
  refund: string;
}

export interface EditorialLabels {
  quotes: readonly [open: string, close: string];
  offers: Record<EditorialOfferType, { badge: string; priceCard: string; discountRow: string }>;
  variants: Record<EditorialVariant, EditorialVariantLabels>;
  bariatricTitle: string;
  cover: {
    city: string;
    plan: string;
    specialPrice: string;
    packagePrice: string;
    period: string;
    priceWithSavings: (final: string, savings: string, original: string) => string;
    /** Heading of the pasted diagnosis on the cover. */
    assessment: string;
  };
  plan: {
    veneers: (n: number, emax: boolean) => string;
    crowns: (n: number) => string;
    implants: (n: number) => string;
    bridges: (n: number) => string;
  };
  eyebrows: {
    priorities: string;
    consent: string;
    doctor: string;
    surgeon: string;
    protocol: string;
    materials: string;
    procedures: string;
    warranty: string;
    package: string;
    reviews: (rating: string, count: string) => string;
    logistics: (period: string) => string;
    cost: string;
    booking: string;
  };
  consent: { title: string; protectionLead: string; diagnosisTitle: string };
  doctor: {
    title: (name: string) => string;
    titleTeam: string;
    dossier: (name: string) => string;
    team: string;
    executionLead: string;
    educationLead: string;
    specializationLead: string;
    experienceLead: string;
    roleLead: string;
    caption: string;
    surgeonLead: string;
    proceduresLead: string;
    hospitalLead: string;
    stayLead: string;
    pending: string;
  };
  protocol: {
    ivoclarTitle: string;
    ivoclarHeaders: Four<string>;
    /** [ceramic type, indications, protocol] for each product in `EDITORIAL_CLINIC.ivoclar.products`. */
    ivoclarRows: Three<Three<string>>;
    noteLead: string;
    ivoclarNote: (reference: string) => string;
    materialsTitle: (system: string) => string;
    materialsTitleGeneric: string;
    materialsHeaders: Four<string>;
    categories: Record<'implant' | 'crown' | 'veneer' | 'bridge' | 'procedure', string>;
    purposes: Record<'implant' | 'crown' | 'veneer' | 'bridge' | 'procedure', string>;
    materialsNote: string;
    proceduresTitle: string;
    proceduresHeaders: Four<string>;
    proceduresNote: string;
  };
  warranty: {
    title: (years: number) => string;
    titleNoWarranty: string;
    card: (years: number) => string;
    coveredLead: (years: number) => string;
    covered: string;
    exclusionsLead: string;
    exclusions: string;
    issuanceLead: string;
    issuance: string;
    includedCard: string;
    treatmentLead: string;
    accommodationLead: string;
    transfersLead: string;
    transfersBody: string;
    translatorLead: string;
    translatorBody: string;
    hospitalLead: string;
    licenseCard: (number: string) => string;
    registryLead: string;
    registry: (date: string) => string;
    legalLead: string;
    statusLead: string;
    status: (decree: string) => string;
  };
  reviews: {
    title: string;
    tag: string;
    /** In the order of `EDITORIAL_CLINIC.google.reviewers`. */
    quotes: Three<string>;
    source: (rating: string, count: string) => string;
  };
  logistics: {
    title: string;
    hotelEyebrow: (period: string) => string;
    accommodationLead: (nights: string) => string;
    accommodationPriced: (calculation: string, total: string) => string;
    accommodationIncluded: string;
    visit: (n: number) => string;
    transfersLead: string;
    transfersPriced: (amount: string) => string;
    transfersIncluded: string;
    periodLead: string;
    period: (period: string) => string;
    periodTbd: string;
    noHotel: string;
    noHotelBody: string;
  };
  cost: {
    title: (festive: boolean) => string;
    headers: Three<string>;
    mockup: string;
    mockupCalc: string;
    mockupIncluded: string;
    included: string;
    original: string;
    total: string;
    tbd: string;
    captionMockup: string;
    caption: string;
    packagePrice: string;
    savings: (savings: string) => string;
    deposit: (final: string, deposit: string) => string;
    noDeposit: (final: string) => string;
    hotelAt: (name: string) => string;
    transfers: string;
    transfersCalc: string;
    prosthesis: string;
    flight: string;
    surgery: string;
    visitSuffix: (n: number) => string;
    paymentSchedule: string;
  };
  booking: {
    title: string;
    cards: Three<string>;
    priceLock: (final: string, deposit: string, festive: boolean) => string;
    priceLockNoDeposit: (final: string) => string;
    confirmation: (period: string, warranty: boolean, deposit: boolean) => string;
    regards: (name: string) => string;
    preliminary: (period: string) => string;
    notes: string;
  };
}

const s = (n: number, one: string, many: string): string => (n === 1 ? one : many);

const RU_CERAMIC_VENEERS: RussianForms = ['керамический винир', 'керамических винира', 'керамических виниров'];
const RU_BRIDGES: RussianForms = ['мост', 'моста', 'мостов'];
const RU_YEARS: RussianForms = ['год', 'года', 'лет'];
const AR_CERAMIC_VENEERS: ArabicForms = { one: 'قشرة خزفية واحدة', two: 'قشرتان خزفيتان', few: 'قشور خزفية', many: 'قشرة خزفية' };
const AR_BRIDGES: ArabicForms = { one: 'جسر واحد', two: 'جسران', few: 'جسور', many: 'جسرًا' };

// ---------------------------------------------------------------------------------------
// English
// ---------------------------------------------------------------------------------------

const EN: EditorialLabels = {
  quotes: ['“', '”'],
  offers: {
    personal: { badge: 'PERSONALIZED PROPOSAL', priceCard: 'YOUR PERSONAL PRICE', discountRow: 'Personal discount' },
    special: { badge: 'SPECIAL OFFER', priceCard: 'SPECIAL OFFER PRICE', discountRow: 'Special offer discount' },
    holiday: { badge: 'HOLIDAY OFFER', priceCard: 'HOLIDAY OFFER PRICE', discountRow: 'Special holiday discount' },
    christmas: { badge: 'CHRISTMAS OFFER', priceCard: 'CHRISTMAS OFFER PRICE', discountRow: 'Special Christmas discount' },
    limited: { badge: 'LIMITED-TIME OFFER', priceCard: 'LIMITED-TIME PRICE', discountRow: 'Limited-time discount' },
    earlyBooking: { badge: 'EARLY BOOKING OFFER', priceCard: 'EARLY BOOKING PRICE', discountRow: 'Early booking discount' },
    referral: { badge: 'FRIENDS & FAMILY OFFER', priceCard: 'FRIENDS & FAMILY PRICE', discountRow: 'Friends & family discount' },
    loyalty: { badge: 'RETURNING PATIENT OFFER', priceCard: 'YOUR RETURNING PATIENT PRICE', discountRow: 'Returning patient discount' },
    newYear: { badge: 'NEW YEAR OFFER', priceCard: 'NEW YEAR OFFER PRICE', discountRow: 'Special New Year discount' },
    eid: { badge: 'EID OFFER', priceCard: 'EID OFFER PRICE', discountRow: 'Special Eid discount' },
    summer: { badge: 'SUMMER OFFER', priceCard: 'SUMMER OFFER PRICE', discountRow: 'Summer discount' },
    blackFriday: { badge: 'BLACK FRIDAY OFFER', priceCard: 'BLACK FRIDAY PRICE', discountRow: 'Black Friday discount' },
  },
  variants: {
    aesthetic: {
      title: 'Aesthetic dental restoration package',
      titleAlt: 'Aesthetic dental restoration package',
      subtitle: (festive) => `Natural smile. Gentle approach. Enamel preservation first and a transparent ${festive ? 'holiday ' : ''}cost breakdown.`,
      prioritiesTitle: 'A smile that remains yours',
      prioritiesLead: 'Gentle whitening and shape correction without excess bulk or the “identical teeth” effect.',
      priorities: [
        { lead: 'Enamel preservation:', body: 'no-prep or minimal preparation as clinically indicated.' },
        { lead: 'Natural proportions:', body: 'a natural shade without excessive whiteness.' },
        { lead: 'Gentle diagnostics:', body: 'assessment of enamel, gums, sensitivity and bite.' },
        { lead: 'No unnecessary crowns:', body: 'no grinding of healthy teeth without clinical indication.' },
      ],
      materialEyebrow: 'PLANNED MATERIAL',
      materialBody: (summary) => `${summary}. The final choice of material is confirmed by the treating doctor after assessing the occlusion and jaw position.`,
      diagnosticsEyebrow: 'IN-PERSON DIAGNOSTICS',
      diagnosticsValue: '0.2–0.3 mm / No-prep',
      diagnosticsBody: 'The number of veneers, the indications and the possibility of minimal preparation are confirmed after an in-person examination of enamel, gums, sensitivity and bite.',
      protection: 'no irreversible tooth preparation begins before the treatment plan has been discussed and you have given your consent. Any change in scope or additional procedures are agreed in advance.',
      execution: 'the doctor personally performs the tooth preparation, the mock-up try-in and the final bonding of the veneers.',
      stagesTitle: 'Physical MOCK-UP before any preparation',
      stagesEyebrow: '03 / SMILE TRY-IN (INCLUDED IN PACKAGE)',
      stages: [
        { lead: 'Shape modelling', body: 'Creating a prototype of the shape and proportions of your future teeth.' },
        { lead: 'Physical try-in', body: 'The doctor performs an in-mouth try-in before any tooth reduction.' },
        { lead: 'Detail adjustments', body: 'Every change is discussed with you before the irreversible stages.' },
        { lead: 'No extra cost', body: 'The mock-up is included in the package; it is not charged separately.' },
      ],
      stagesNote: 'A physical mock-up lets you evaluate the planned shape and proportions of your smile before preparation begins and before moving on to irreversible treatment stages.',
      refund: 'If you decide not to proceed after the examination because minimal preparation is not possible, the clinic retains the accommodation and transfer costs and refunds the remaining amount.',
    },
    restorative: {
      title: 'Implant and restoration treatment package',
      titleAlt: 'Dental restoration package',
      subtitle: (festive) => `A stable bite. A natural look. Certified materials and a transparent ${festive ? 'holiday ' : ''}cost breakdown.`,
      prioritiesTitle: 'A stable, natural-looking smile',
      prioritiesLead: 'A treatment plan built around your bone, gums and bite — not around a template.',
      priorities: [
        { lead: 'Thorough diagnostics:', body: 'X-ray / 3D CT assessment of bone, gums and bite before treatment.' },
        { lead: 'Certified materials:', body: 'brand-name implant systems and crowns with documented origin.' },
        { lead: 'Tissue preservation:', body: 'bone grafting or sinus lift only when clinically indicated.' },
        { lead: 'Natural result:', body: 'crown shape and shade matched to your face and smile.' },
      ],
      materialEyebrow: 'PLANNED SYSTEM',
      materialBody: (summary) => `${summary}. The final choice of system and materials is confirmed by the treating doctor after the examination and imaging.`,
      diagnosticsEyebrow: 'IN-PERSON DIAGNOSTICS',
      diagnosticsValue: 'X-ray / 3D CT',
      diagnosticsBody: 'The number of implants and crowns, any bone grafting and the timing are confirmed after an in-person examination and imaging.',
      protection: 'no surgical stage or irreversible tooth preparation begins before the treatment plan has been discussed and you have given your consent. Any change in scope or additional procedures are agreed in advance.',
      execution: 'the doctor personally leads the examination, the treatment planning and the key clinical stages.',
      stagesTitle: 'Your treatment, step by step',
      stagesEyebrow: '03 / TREATMENT STAGES',
      stages: [
        { lead: 'Examination & imaging', body: 'In-person examination, X-ray / CT and the final treatment plan.' },
        { lead: 'Treatment', body: 'Implant placement and / or tooth preparation, as planned.' },
        { lead: 'Healing', body: 'Time for the bone and gums to heal, with temporary teeth where planned.' },
        { lead: 'Final restoration', body: 'Fitting and adjustment of the final crowns or bridge.' },
      ],
      stagesNote: 'The time between stages depends on healing and is confirmed by the doctor; every stage is discussed with you before it begins.',
      refund: 'If, after the in-person examination, the planned treatment cannot go ahead, the clinic retains the accommodation and transfer costs and refunds the remaining amount.',
    },
    plastic: {
      title: 'Aesthetic surgery package',
      titleAlt: 'Aesthetic surgery package',
      subtitle: (festive) => `A natural-looking result. Safety first. An honest consultation and a transparent ${festive ? 'holiday ' : ''}cost breakdown.`,
      prioritiesTitle: 'A result that looks like you',
      prioritiesLead: 'A surgical plan centred on your safety, your proportions and realistic expectations.',
      priorities: [
        { lead: 'Safety first:', body: 'pre-operative tests and an anaesthesia assessment before any surgery.' },
        { lead: 'Personal plan:', body: 'a technique chosen for your body and your goals.' },
        { lead: 'Honest consultation:', body: 'realistic expectations discussed in person with the surgeon.' },
        { lead: 'Supported recovery:', body: 'hospital stay and time in Istanbul planned around your healing.' },
      ],
      materialEyebrow: 'PLANNED PROCEDURE',
      materialBody: (summary) => `${summary}. The final technique and suitability are confirmed by the surgeon after the in-person consultation.`,
      diagnosticsEyebrow: 'BEFORE SURGERY',
      diagnosticsValue: 'Consultation + tests',
      diagnosticsBody: 'Suitability, technique and hospital stay are confirmed after the in-person consultation, pre-operative tests and the anaesthesia assessment.',
      protection: 'no surgery takes place before the plan has been discussed with the surgeon and you have given your written consent. Any change in scope or additional procedures are agreed in advance.',
      execution: 'the surgeon personally holds the consultation and performs the operation.',
      stagesTitle: 'Your surgical journey',
      stagesEyebrow: '03 / YOUR JOURNEY',
      stages: [
        { lead: 'Consultation', body: 'In-person consultation with the surgeon and agreement of the plan.' },
        { lead: 'Tests', body: 'Pre-operative tests and anaesthesia assessment.' },
        { lead: 'Surgery', body: 'The operation and your hospital stay, as planned.' },
        { lead: 'Recovery', body: 'Recovery in Istanbul for the recommended stay.' },
      ],
      stagesNote: 'Each step is agreed with you in advance; nothing irreversible happens before your consultation and written consent.',
      refund: 'If, after the in-person consultation, the planned surgery cannot go ahead, the clinic retains the accommodation and transfer costs and refunds the remaining amount.',
    },
  },
  bariatricTitle: 'Bariatric surgery package',
  cover: {
    city: 'ISTANBUL',
    plan: 'PRELIMINARY PLAN',
    specialPrice: 'SPECIAL PRICE',
    packagePrice: 'PACKAGE PRICE',
    period: 'TRAVEL PERIOD',
    priceWithSavings: (final, savings, original) => `${final} (save ${savings} off ${original})`,
    assessment: 'PRELIMINARY PLAN · CLINICAL ASSESSMENT',
  },
  plan: {
    veneers: (n, emax) => `${n} ${emax ? 'IPS e.max CAD ceramic ' : ''}${s(n, 'veneer', 'veneers')}`,
    crowns: (n) => `${n} ${s(n, 'crown', 'crowns')}`,
    implants: (n) => `${n} ${s(n, 'implant', 'implants')}`,
    bridges: (n) => `${n} full-arch ${s(n, 'bridge', 'bridges')}`,
  },
  eyebrows: {
    priorities: '01 / YOUR PRIORITIES',
    consent: '01 / INFORMED CONSENT',
    doctor: '02 / LEAD DOCTOR & EXAMPLES',
    surgeon: '02 / SURGEON & EXAMPLES',
    protocol: '03 / OFFICIAL IVOCLAR PROTOCOL',
    materials: '03 / PLANNED MATERIALS',
    procedures: '03 / PROCEDURE DETAILS',
    warranty: '04 / WARRANTY & DOCUMENTS',
    package: '04 / PACKAGE & DOCUMENTS',
    reviews: (rating, count) => `RATING ${rating} ★ GOOGLE · ${count} REVIEWS`,
    logistics: (period) => `05 / TRIP LOGISTICS${period ? ` · ${period}` : ''}`,
    cost: '06 / FULL COST BREAKDOWN',
    booking: '06 / BOOKING CONFIRMATION & CANCELLATION',
  },
  consent: { title: 'Clinical conditions and important clarifications', protectionLead: 'Patient protection:', diagnosisTitle: 'Clinical diagnosis & doctor’s assessment' },
  doctor: {
    title: (name) => `Personal treatment management: ${name}`,
    titleTeam: 'Personal treatment management by our medical team',
    dossier: (name) => `${name} — Dossier and role in treatment`,
    team: 'Duty Clinic medical team',
    executionLead: 'Personal execution of stages:',
    educationLead: 'Education:',
    specializationLead: 'Specialization:',
    experienceLead: 'Work experience:',
    roleLead: 'Role in your treatment:',
    caption: 'Illustrative Duty Clinic clinical case (before / after) — not a guarantee of an identical individual result.',
    surgeonLead: 'Surgeon:',
    proceduresLead: 'Procedures:',
    hospitalLead: 'Hospital stay:',
    stayLead: 'Recommended stay:',
    pending: 'to be confirmed by your coordinator',
  },
  protocol: {
    ivoclarTitle: 'Material documentation: Ivoclar IPS e.max',
    ivoclarHeaders: ['Ivoclar product', 'Ceramic type', 'Indications', 'Bonding and preparation protocol'],
    ivoclarRows: [
      ['Lithium disilicate (LS₂)', 'Veneers (primary plan), inlays', 'Variolink Esthetic / SpeedCEM Plus; Monobond Etch & Prime (20 s + 40 s)'],
      ['Fluorapatite glass-ceramic', 'Veneers, layered restorations', 'Adhesive Variolink Esthetic; IPS Ceramic Etching Gel + Monobond Plus'],
      ['Zirconium oxide (ZrO₂)', 'Crowns and bridges', 'SpeedCEM Plus / ZirCAD Cement; Al₂O₃ air abrasion (1–1.5 bar)'],
    ],
    noteLead: 'Important clarification:',
    ivoclarNote: (ref) => `IPS e.max CAD is listed as the preliminary planned material until the doctor has checked the occlusion. The official Ivoclar documentation (Ref. ${ref}) is available on request; the clinic confirms the exact brand and traceability before fabrication.`,
    materialsTitle: (system) => `Planned materials: ${system}`,
    materialsTitleGeneric: 'Planned materials',
    materialsHeaders: ['Product', 'Category', 'Purpose', 'Quantity'],
    categories: { implant: 'Implant system', crown: 'Crown', veneer: 'Veneer', bridge: 'Full-arch bridge', procedure: 'Additional procedure' },
    purposes: {
      implant: 'Replacing missing tooth roots',
      crown: 'Restoring tooth shape and function',
      veneer: 'Correcting tooth shape and shade',
      bridge: 'Fixed restoration of the whole arch',
      procedure: 'As planned by the doctor',
    },
    materialsNote: 'brands and materials are listed as planned; the clinic confirms the exact product and its traceability before treatment.',
    proceduresTitle: 'Your procedures in detail',
    proceduresHeaders: ['Procedure', 'Area', 'Hospital stay', 'Recommended stay'],
    proceduresNote: 'the final technique and suitability are confirmed by the surgeon after the in-person consultation; the stays shown are typical and may change.',
  },
  warranty: {
    title: (y) => `${y}-year warranty on veneers and USHAŞ license`,
    titleNoWarranty: 'Your package and USHAŞ license',
    card: (y) => `${y}-year warranty on veneers`,
    coveredLead: (y) => `What is covered (${y} years):`,
    covered: 'material defects, incorrect placement or bonding, and improper execution of the treatment.',
    exclusionsLead: 'Exclusions:',
    exclusions: 'force majeure, improper use, damage caused by the patient’s actions or failure to follow the doctor’s recommendations.',
    issuanceLead: 'Issuance:',
    issuance: 'an individual certificate is issued after treatment; the full written terms are agreed before booking.',
    includedCard: 'Included in your package',
    treatmentLead: 'Treatment:',
    accommodationLead: 'Accommodation:',
    transfersLead: 'Transfers:',
    transfersBody: 'airport — hotel — clinic',
    translatorLead: 'Translator:',
    translatorBody: 'included at every visit',
    hospitalLead: 'Hospital stay:',
    licenseCard: (no) => `USHAŞ License No. ${no}`,
    registryLead: 'State registry:',
    registry: (date) => `certificate issued by the Ministry of Health of Türkiye (USHAŞ) on ${date}.`,
    legalLead: 'Legal entity:',
    statusLead: 'Status:',
    status: (decree) => `official accreditation for international medical tourism (Decree No. ${decree}, Art. 2).`,
  },
  reviews: {
    title: 'Verified Google patient reviews',
    tag: 'Google Review',
    quotes: [
      'A wonderful experience at Duty Clinic. Doctor Umut and manager Umaima are true professionals — very attentive and caring. Modern equipment, impeccable cleanliness and an excellent result.',
      'Impeccable service from the airport pickup to the end of treatment. Doctor Umut and assistant Elisar explained every step in detail, supported me and helped me feel at ease.',
      'An outstanding dental restoration experience. The team is exceptionally professional and friendly, the organisation is first-class, and Doctor Umut made my smile look as natural as possible.',
    ],
    source: (rating, count) => `Source: official Duty Clinic Istanbul Google profile (${rating} ★ rating based on ${count} verified patient reviews).`,
  },
  logistics: {
    title: 'Accommodation and transfers in Istanbul',
    hotelEyebrow: (period) => `PACKAGE HOTEL${period ? ` · ${period}` : ''}`,
    accommodationLead: (nights) => `Accommodation (${nights}):`,
    accommodationPriced: (calc, total) => `${calc} = ${total}, included in the package.`,
    accommodationIncluded: 'included in the package.',
    visit: (n) => `Visit ${n}`,
    transfersLead: 'Package transfers:',
    transfersPriced: (amount) => `airport — hotel — clinic route (${amount} included in the package).`,
    transfersIncluded: 'airport — hotel — clinic route, included in the package.',
    periodLead: 'Planned period:',
    period: (period) => `${period}; exact dates are confirmed upon booking.`,
    periodTbd: 'exact dates are agreed with your coordinator upon booking.',
    noHotel: 'Accommodation on request',
    noHotelBody: 'Accommodation is not included in this proposal; your coordinator can arrange it.',
  },
  cost: {
    title: (festive) => (festive ? 'Holiday package composition and cost' : 'Package composition and cost'),
    headers: ['Service', 'Calculation', 'Cost'],
    mockup: 'Physical mock-up',
    mockupCalc: 'Preliminary try-in before preparation',
    mockupIncluded: 'Included',
    included: 'Included',
    original: 'Original price',
    total: 'Total',
    tbd: 'Price to be confirmed',
    captionMockup: 'The mock-up is included in the package; it is not charged separately (listed without artificial price allocation).',
    caption: 'The final scope and price are confirmed after the in-person consultation.',
    packagePrice: 'PACKAGE PRICE',
    savings: (amount) => `Save ${amount} compared with the original price`,
    deposit: (final, deposit) => `The ${final} price is held when you confirm your booking with a deposit from ${deposit} or by providing a flight ticket.`,
    noDeposit: (final) => `The ${final} price is confirmed in writing when you book.`,
    hotelAt: (name) => `Accommodation at ${name}`,
    transfers: 'Transfers',
    transfersCalc: 'Airport — hotel — clinic',
    prosthesis: 'Dental prosthesis',
    flight: 'Flight ticket',
    surgery: 'Surgery',
    visitSuffix: (n) => ` (visit ${n})`,
    paymentSchedule: 'Payment by visit',
  },
  booking: {
    title: 'Transparent booking terms',
    cards: ['01 · Price lock', '02 · Refund policy', '03 · Written confirmation'],
    priceLock: (final, deposit, festive) => `To keep the ${festive ? 'offer ' : ''}price of ${final}, the booking is confirmed with a deposit from ${deposit} or by providing a flight ticket.`,
    priceLockNoDeposit: (final) => `The ${final} price is held once your booking is confirmed in writing.`,
    confirmation: (period, warranty, deposit) =>
      `Exact deduction amounts, travel dates${period ? ` (${period})` : ''} and the full written ${warranty ? 'warranty terms' : 'terms'} are confirmed by the administration before ${deposit ? 'the deposit is paid' : 'booking'}.`,
    regards: (name) => `Best regards, ${name} | Duty Clinic Istanbul`,
    preliminary: (period) => (period ? `Preliminary proposal (${period})` : 'Preliminary proposal'),
    notes: 'Coordinator notes',
  },
};

// ---------------------------------------------------------------------------------------
// Russian (follows the clinic's reference proposal)
// ---------------------------------------------------------------------------------------

const RU: EditorialLabels = {
  quotes: ['«', '»'],
  offers: {
    personal: { badge: 'ПЕРСОНАЛЬНОЕ ПРЕДЛОЖЕНИЕ', priceCard: 'ВАША ПЕРСОНАЛЬНАЯ ЦЕНА', discountRow: 'Персональная скидка' },
    special: { badge: 'СПЕЦИАЛЬНОЕ ПРЕДЛОЖЕНИЕ', priceCard: 'СТОИМОСТЬ ПО СПЕЦИАЛЬНОМУ ПРЕДЛОЖЕНИЮ', discountRow: 'Специальная скидка' },
    holiday: { badge: 'ПРАЗДНИЧНОЕ ПРЕДЛОЖЕНИЕ', priceCard: 'СТОИМОСТЬ ПО ПРАЗДНИЧНОМУ ПРЕДЛОЖЕНИЮ', discountRow: 'Специальная праздничная скидка' },
    christmas: { badge: 'РОЖДЕСТВЕНСКОЕ ПРЕДЛОЖЕНИЕ', priceCard: 'СТОИМОСТЬ ПО РОЖДЕСТВЕНСКОМУ ПРЕДЛОЖЕНИЮ', discountRow: 'Специальная рождественская скидка' },
    limited: { badge: 'ОГРАНИЧЕННОЕ ПРЕДЛОЖЕНИЕ', priceCard: 'СТОИМОСТЬ ПО ОГРАНИЧЕННОМУ ПРЕДЛОЖЕНИЮ', discountRow: 'Скидка ограниченного предложения' },
    earlyBooking: { badge: 'РАННЕЕ БРОНИРОВАНИЕ', priceCard: 'СТОИМОСТЬ ПРИ РАННЕМ БРОНИРОВАНИИ', discountRow: 'Скидка за раннее бронирование' },
    referral: { badge: 'ПРЕДЛОЖЕНИЕ ДЛЯ ДРУЗЕЙ И СЕМЬИ', priceCard: 'СТОИМОСТЬ ДЛЯ ДРУЗЕЙ И СЕМЬИ', discountRow: 'Скидка для друзей и семьи' },
    loyalty: { badge: 'ПРЕДЛОЖЕНИЕ ДЛЯ ПОСТОЯННЫХ ПАЦИЕНТОВ', priceCard: 'ВАША ЦЕНА ПОСТОЯННОГО ПАЦИЕНТА', discountRow: 'Скидка постоянного пациента' },
    newYear: { badge: 'НОВОГОДНЕЕ ПРЕДЛОЖЕНИЕ', priceCard: 'СТОИМОСТЬ ПО НОВОГОДНЕМУ ПРЕДЛОЖЕНИЮ', discountRow: 'Специальная новогодняя скидка' },
    eid: { badge: 'ПРЕДЛОЖЕНИЕ К БАЙРАМУ', priceCard: 'СТОИМОСТЬ ПО ПРЕДЛОЖЕНИЮ К БАЙРАМУ', discountRow: 'Праздничная скидка к Байраму' },
    summer: { badge: 'ЛЕТНЕЕ ПРЕДЛОЖЕНИЕ', priceCard: 'СТОИМОСТЬ ПО ЛЕТНЕМУ ПРЕДЛОЖЕНИЮ', discountRow: 'Летняя скидка' },
    blackFriday: { badge: 'ПРЕДЛОЖЕНИЕ ЧЁРНОЙ ПЯТНИЦЫ', priceCard: 'СТОИМОСТЬ В ЧЁРНУЮ ПЯТНИЦУ', discountRow: 'Скидка Чёрной пятницы' },
  },
  variants: {
    aesthetic: {
      title: 'Пакет эстетической реставрации зубов',
      titleAlt: 'Пакет эстетической реставрации зубов',
      subtitle: (festive) => `Естественная улыбка. Бережный подход. Приоритет сохранения эмали и прозрачный ${festive ? 'праздничный ' : ''}расчёт.`,
      prioritiesTitle: 'Улыбка, которая остаётся вашей',
      prioritiesLead: 'Деликатное осветление и коррекция формы без лишнего объёма и эффекта «одинаковых» зубов.',
      priorities: [
        { lead: 'Сохранение эмали:', body: 'no-prep или минимальная препаровка по показаниям.' },
        { lead: 'Природные пропорции:', body: 'естественный оттенок без чрезмерной белизны.' },
        { lead: 'Бережная диагностика:', body: 'оценка эмали, десны, чувствительности и прикуса.' },
        { lead: 'Никаких лишних коронок:', body: 'отказ от обточки здоровых зубов без показаний.' },
      ],
      materialEyebrow: 'ПЛАНИРУЕМЫЙ МАТЕРИАЛ',
      materialBody: (summary) => `${summary}. Окончательный выбор материала подтверждается лечащим врачом после оценки окклюзии и положения челюстей.`,
      diagnosticsEyebrow: 'ОЧНАЯ ДИАГНОСТИКА',
      diagnosticsValue: '0,2–0,3 мм / No-prep',
      diagnosticsBody: 'Количество виниров, показания и возможность минимальной препаровки подтверждаются после очного осмотра эмали, десны, чувствительности и прикуса.',
      protection: 'никакая необратимая обработка зубов не начинается до обсуждения плана лечения и получения вашего согласия. Изменения объёма или дополнительные процедуры согласуются заранее.',
      execution: 'врач лично выполняет подготовку зубов, примерку mock-up и окончательную фиксацию виниров.',
      stagesTitle: 'Физический MOCK-UP до любой препаровки',
      stagesEyebrow: '03 / ПРИМЕРКА УЛЫБКИ (ВКЛЮЧЕНО В ПАКЕТ)',
      stages: [
        { lead: 'Моделирование формы', body: 'Создание прототипа формы и пропорций будущих зубов.' },
        { lead: 'Физическая примерка', body: 'Врач проводит примерку во рту до любой обточки.' },
        { lead: 'Коррекция деталей', body: 'Обсуждение всех изменений с пациентом до необратимых этапов.' },
        { lead: 'Без доплат', body: 'Mock-up включён в пакет; отдельная стоимость не начисляется.' },
      ],
      stagesNote: 'Физический mock-up позволяет оценить предполагаемую форму и пропорции улыбки до начала препаровки и перехода к необратимым этапам лечения.',
      refund: 'При отказе от лечения после осмотра, если минимальная подготовка невозможна, клиника удерживает расходы на проживание и трансферы, а оставшуюся сумму возвращает.',
    },
    restorative: {
      title: 'Пакет имплантации и восстановления зубов',
      titleAlt: 'Пакет восстановления зубов',
      subtitle: (festive) => `Надёжный прикус. Естественный вид. Сертифицированные материалы и прозрачный ${festive ? 'праздничный ' : ''}расчёт.`,
      prioritiesTitle: 'Надёжная и естественная улыбка',
      prioritiesLead: 'План лечения строится вокруг вашей кости, дёсен и прикуса, а не по шаблону.',
      priorities: [
        { lead: 'Тщательная диагностика:', body: 'оценка кости, дёсен и прикуса по рентгену / 3D КТ до начала лечения.' },
        { lead: 'Сертифицированные материалы:', body: 'брендовые имплант-системы и коронки с подтверждённым происхождением.' },
        { lead: 'Сохранение тканей:', body: 'костная пластика или синус-лифтинг только по показаниям.' },
        { lead: 'Естественный результат:', body: 'форма и оттенок коронок подбираются под ваше лицо и улыбку.' },
      ],
      materialEyebrow: 'ПЛАНИРУЕМАЯ СИСТЕМА',
      materialBody: (summary) => `${summary}. Окончательный выбор системы и материалов подтверждается лечащим врачом после осмотра и снимков.`,
      diagnosticsEyebrow: 'ОЧНАЯ ДИАГНОСТИКА',
      diagnosticsValue: 'Рентген / 3D КТ',
      diagnosticsBody: 'Количество имплантов и коронок, необходимость костной пластики и сроки подтверждаются после очного осмотра и снимков.',
      protection: 'ни один хирургический этап и никакая необратимая обработка зубов не начинаются до обсуждения плана лечения и получения вашего согласия. Изменения объёма или дополнительные процедуры согласуются заранее.',
      execution: 'врач лично проводит осмотр, планирование лечения и ключевые клинические этапы.',
      stagesTitle: 'Ваше лечение шаг за шагом',
      stagesEyebrow: '03 / ЭТАПЫ ЛЕЧЕНИЯ',
      stages: [
        { lead: 'Осмотр и снимки', body: 'Очный осмотр, рентген / КТ и окончательный план лечения.' },
        { lead: 'Лечение', body: 'Установка имплантов и / или подготовка зубов по плану.' },
        { lead: 'Заживление', body: 'Время на заживление кости и дёсен, с временными зубами, если это предусмотрено планом.' },
        { lead: 'Финальная реставрация', body: 'Установка и подгонка постоянных коронок или моста.' },
      ],
      stagesNote: 'Сроки между этапами зависят от заживления и подтверждаются врачом; каждый этап обсуждается с вами до его начала.',
      refund: 'Если после очного осмотра запланированное лечение невозможно, клиника удерживает расходы на проживание и трансферы, а оставшуюся сумму возвращает.',
    },
    plastic: {
      title: 'Пакет эстетической хирургии',
      titleAlt: 'Пакет эстетической хирургии',
      subtitle: (festive) => `Естественный результат. Безопасность прежде всего. Честная консультация и прозрачный ${festive ? 'праздничный ' : ''}расчёт.`,
      prioritiesTitle: 'Результат, в котором вы узнаёте себя',
      prioritiesLead: 'Хирургический план, в центре которого — ваша безопасность, ваши пропорции и реалистичные ожидания.',
      priorities: [
        { lead: 'Безопасность прежде всего:', body: 'предоперационные анализы и оценка анестезиолога до любой операции.' },
        { lead: 'Индивидуальный план:', body: 'методика подбирается под ваше тело и ваши цели.' },
        { lead: 'Честная консультация:', body: 'реалистичные ожидания обсуждаются лично с хирургом.' },
        { lead: 'Сопровождение восстановления:', body: 'пребывание в больнице и в Стамбуле планируется с учётом заживления.' },
      ],
      materialEyebrow: 'ПЛАНИРУЕМАЯ ОПЕРАЦИЯ',
      materialBody: (summary) => `${summary}. Окончательная методика и показания подтверждаются хирургом после очной консультации.`,
      diagnosticsEyebrow: 'ДО ОПЕРАЦИИ',
      diagnosticsValue: 'Консультация + анализы',
      diagnosticsBody: 'Показания, методика и срок пребывания в больнице подтверждаются после очной консультации, предоперационных анализов и оценки анестезиолога.',
      protection: 'никакая операция не проводится до обсуждения плана с хирургом и получения вашего письменного согласия. Изменения объёма или дополнительные процедуры согласуются заранее.',
      execution: 'хирург лично проводит консультацию и выполняет операцию.',
      stagesTitle: 'Ваш путь: от консультации до восстановления',
      stagesEyebrow: '03 / ВАШ ПУТЬ',
      stages: [
        { lead: 'Консультация', body: 'Очная консультация с хирургом и согласование плана.' },
        { lead: 'Анализы', body: 'Предоперационные анализы и оценка анестезиолога.' },
        { lead: 'Операция', body: 'Операция и пребывание в больнице по плану.' },
        { lead: 'Восстановление', body: 'Восстановление в Стамбуле в течение рекомендуемого срока.' },
      ],
      stagesNote: 'Каждый шаг заранее согласуется с вами; ничего необратимого не происходит до консультации и вашего письменного согласия.',
      refund: 'Если после очной консультации запланированная операция невозможна, клиника удерживает расходы на проживание и трансферы, а оставшуюся сумму возвращает.',
    },
  },
  bariatricTitle: 'Пакет бариатрической хирургии',
  cover: {
    city: 'ISTANBUL',
    plan: 'ПРЕДВАРИТЕЛЬНЫЙ ПЛАН',
    specialPrice: 'СПЕЦИАЛЬНАЯ ЦЕНА',
    packagePrice: 'СТОИМОСТЬ ПАКЕТА',
    period: 'ПЕРИОД ПОЕЗДКИ',
    priceWithSavings: (final, savings, original) => `${final} (экономия ${savings} от ${original})`,
    assessment: 'ПРЕДВАРИТЕЛЬНЫЙ ПЛАН · КЛИНИЧЕСКАЯ ОЦЕНКА',
  },
  plan: {
    veneers: (n, emax) => (emax ? `${russianCount(n, RU_CERAMIC_VENEERS)} IPS e.max CAD` : russianCount(n, RU_VENEERS)),
    crowns: (n) => russianCount(n, RU_CROWNS),
    implants: (n) => russianCount(n, RU_IMPLANTS),
    bridges: (n) => russianCount(n, RU_BRIDGES),
  },
  eyebrows: {
    priorities: '01 / ВАШИ ПРИОРИТЕТЫ',
    consent: '01 / ИНФОРМИРОВАННОЕ СОГЛАСИЕ',
    doctor: '02 / ОТВЕТСТВЕННЫЙ ВРАЧ И ПРИМЕРЫ',
    surgeon: '02 / ХИРУРГ И ПРИМЕРЫ',
    protocol: '03 / ОФИЦИАЛЬНЫЙ ПРОТОКОЛ IVOCLAR',
    materials: '03 / ПЛАНИРУЕМЫЕ МАТЕРИАЛЫ',
    procedures: '03 / ДЕТАЛИ ОПЕРАЦИЙ',
    warranty: '04 / ГАРАНТИЙНЫЕ ОБЯЗАТЕЛЬСТВА И ДОКУМЕНТЫ',
    package: '04 / СОСТАВ ПАКЕТА И ДОКУМЕНТЫ',
    reviews: (rating, count) => `РЕЙТИНГ ${rating} ★ GOOGLE · ${count} ОТЗЫВОВ`,
    logistics: (period) => `05 / ЛОГИСТИКА ПОЕЗДКИ${period ? ` · ${period}` : ''}`,
    cost: '06 / ПОЛНЫЙ РАСЧЁТ СТОИМОСТИ',
    booking: '06 / ПОДТВЕРЖДЕНИЕ БРОНИРОВАНИЯ И ОТМЕНА',
  },
  consent: { title: 'Клинические условия и важные уточнения', protectionLead: 'Защита пациента:', diagnosisTitle: 'Клинический диагноз и заключение врача' },
  doctor: {
    title: (name) => `Личное ведение лечения: ${name}`,
    titleTeam: 'Личное ведение лечения нашей медицинской командой',
    dossier: (name) => `${name} — Досье и роль в лечении`,
    team: 'Медицинская команда Duty Clinic',
    executionLead: 'Личное выполнение этапов:',
    educationLead: 'Образование:',
    specializationLead: 'Специализация:',
    experienceLead: 'Опыт работы:',
    roleLead: 'Роль в вашем лечении:',
    caption: 'Иллюстративный клинический пример Duty Clinic (до / после) — не является гарантией идентичного индивидуального результата.',
    surgeonLead: 'Хирург:',
    proceduresLead: 'Операции:',
    hospitalLead: 'Пребывание в больнице:',
    stayLead: 'Рекомендуемое пребывание:',
    pending: 'уточняется координатором',
  },
  protocol: {
    ivoclarTitle: 'Документация материалов Ivoclar IPS e.max',
    ivoclarHeaders: ['Продукт Ivoclar', 'Тип керамики', 'Показания', 'Протокол фиксации и подготовки'],
    ivoclarRows: [
      ['Дисиликат лития (LS₂)', 'Виниры (основной план), вкладки', 'Variolink Esthetic / SpeedCEM Plus; Monobond Etch & Prime (20с + 40с)'],
      ['Фторапатитовая стеклокерамика', 'Виниры, слоистые реставрации', 'Адгезивная Variolink Esthetic; IPS Ceramic Etching Gel + Monobond Plus'],
      ['Оксид циркония (ZrO₂)', 'Коронки и мосты', 'SpeedCEM Plus / ZirCAD Cement; очистка Al₂O₃ (1–1.5 бар)'],
    ],
    noteLead: 'Важное уточнение:',
    ivoclarNote: (ref) => `IPS e.max CAD указан как предварительно планируемый материал до проверки окклюзии врачом. Официальная документация Ivoclar (Ref. ${ref}) предоставляется по запросу; точную марку и прослеживаемость клиника подтверждает до изготовления.`,
    materialsTitle: (system) => `Планируемые материалы: ${system}`,
    materialsTitleGeneric: 'Планируемые материалы',
    materialsHeaders: ['Продукт', 'Категория', 'Назначение', 'Количество'],
    categories: { implant: 'Имплант-система', crown: 'Коронка', veneer: 'Винир', bridge: 'Мост на всю челюсть', procedure: 'Дополнительная процедура' },
    purposes: {
      implant: 'Замещение корней утраченных зубов',
      crown: 'Восстановление формы и функции зуба',
      veneer: 'Коррекция формы и оттенка зубов',
      bridge: 'Несъёмное восстановление всей челюсти',
      procedure: 'По плану врача',
    },
    materialsNote: 'бренды и материалы указаны как планируемые; точный продукт и его прослеживаемость клиника подтверждает до начала лечения.',
    proceduresTitle: 'Ваши операции в деталях',
    proceduresHeaders: ['Операция', 'Зона', 'Пребывание в больнице', 'Рекомендуемое пребывание'],
    proceduresNote: 'окончательная методика и показания подтверждаются хирургом после очной консультации; указанные сроки типичны и могут меняться.',
  },
  warranty: {
    title: (y) => `Гарантия ${y} ${russianWord(y, RU_YEARS)} на виниры и лицензия USHAŞ`,
    titleNoWarranty: 'Состав пакета и лицензия USHAŞ',
    card: (y) => `Гарантия ${y} ${russianWord(y, RU_YEARS)} на виниры`,
    coveredLead: (y) => `Что покрывает (${y} ${russianWord(y, RU_YEARS)}):`,
    covered: 'дефекты материалов, неправильную установку или фиксацию, а также ненадлежащее выполнение лечения.',
    exclusionsLead: 'Исключения:',
    exclusions: 'форс-мажорные обстоятельства, неправильное использование, повреждения вследствие действий пациента или несоблюдение рекомендаций врача.',
    issuanceLead: 'Оформление:',
    issuance: 'индивидуальный сертификат выдаётся после лечения; полные письменные условия согласуются до бронирования.',
    includedCard: 'Что входит в пакет',
    treatmentLead: 'Лечение:',
    accommodationLead: 'Проживание:',
    transfersLead: 'Трансферы:',
    transfersBody: 'аэропорт — отель — клиника',
    translatorLead: 'Переводчик:',
    translatorBody: 'включён на каждом визите',
    hospitalLead: 'Пребывание в больнице:',
    licenseCard: (no) => `Лицензия USHAŞ № ${no}`,
    registryLead: 'Государственный реестр:',
    registry: (date) => `сертификат выдан Министерством здравоохранения Турции (USHAŞ) ${date}.`,
    legalLead: 'Юридическое лицо:',
    statusLead: 'Статус:',
    status: (decree) => `официальная аккредитация на международный медицинский туризм (Указ № ${decree}, ст. 2).`,
  },
  reviews: {
    title: 'Подтверждённые отзывы пациентов Google',
    tag: 'Google Review',
    quotes: [
      'Прекрасный опыт в Duty Clinic. Доктор Умут и менеджер Умайма — настоящие профессионалы, очень внимательные и заботливые. Современное оборудование, безупречная чистота и отличный результат.',
      'Безупречный сервис от встречи в аэропорту до завершения лечения. Доктор Умут и ассистент Элисар подробно объясняли каждый шаг, поддерживали и помогли чувствовать себя спокойно.',
      'Выдающийся опыт реставрации зубов. Команда исключительно профессиональна и доброжелательна, организация на высшем уровне, а доктор Умут сделал улыбку максимально естественной.',
    ],
    source: (rating, count) => `Источник: официальный профиль Duty Clinic Istanbul в Google (рейтинг ${rating} ★ на основе ${count} проверенных отзывов пациентов).`,
  },
  logistics: {
    title: 'Проживание и трансферы в Стамбуле',
    hotelEyebrow: (period) => `ОТЕЛЬ ПАКЕТА${period ? ` · ${period}` : ''}`,
    accommodationLead: (nights) => `Проживание (${nights}):`,
    accommodationPriced: (calc, total) => `${calc} = ${total} включено в состав пакета.`,
    accommodationIncluded: 'включено в состав пакета.',
    visit: (n) => `Визит ${n}`,
    transfersLead: 'Пакетные трансферы:',
    transfersPriced: (amount) => `маршрут аэропорт — отель — клиника (${amount} в составе пакета).`,
    transfersIncluded: 'маршрут аэропорт — отель — клиника, включено в пакет.',
    periodLead: 'Планируемый период:',
    period: (period) => `${period}; точные даты согласуются при бронировании.`,
    periodTbd: 'точные даты согласуются с координатором при бронировании.',
    noHotel: 'Проживание по запросу',
    noHotelBody: 'Проживание не входит в это предложение; координатор может его организовать.',
  },
  cost: {
    title: (festive) => (festive ? 'Состав и стоимость праздничного пакета' : 'Состав и стоимость пакета'),
    headers: ['Услуга', 'Расчёт', 'Стоимость'],
    mockup: 'Физический mock-up',
    mockupCalc: 'Предварительная примерка до препаровки',
    mockupIncluded: 'Включён',
    included: 'Включено',
    original: 'Первоначальная стоимость',
    total: 'Итого',
    tbd: 'Цена уточняется',
    captionMockup: 'Mock-up включён в пакет; отдельная стоимость за него не начисляется (указан без искусственного распределения цены).',
    caption: 'Окончательный объём и стоимость подтверждаются после очной консультации.',
    packagePrice: 'СТОИМОСТЬ ПАКЕТА',
    savings: (amount) => `Экономия ${amount} по сравнению с первоначальной стоимостью`,
    deposit: (final, deposit) => `Цена ${final} сохраняется при подтверждении бронирования депозитом от ${deposit} или предоставлением авиабилета.`,
    noDeposit: (final) => `Цена ${final} подтверждается письменно при бронировании.`,
    hotelAt: (name) => `Проживание в ${name}`,
    transfers: 'Трансферы',
    transfersCalc: 'Аэропорт — отель — клиника',
    prosthesis: 'Зубной протез',
    flight: 'Авиабилет',
    surgery: 'Операция',
    visitSuffix: (n) => ` (визит ${n})`,
    paymentSchedule: 'Оплата по визитам',
  },
  booking: {
    title: 'Прозрачные условия бронирования',
    cards: ['01 · Фиксация цены', '02 · Условия возврата', '03 · Письменное подтверждение'],
    priceLock: (final, deposit, festive) => `Для сохранения ${festive ? 'праздничной ' : ''}цены ${final} предусмотрено подтверждение бронирования депозитом от ${deposit} или предоставлением авиабилета.`,
    priceLockNoDeposit: (final) => `Цена ${final} сохраняется после письменного подтверждения бронирования.`,
    confirmation: (period, warranty, deposit) =>
      `Точные суммы удержаний, даты поездки${period ? ` (${period})` : ''} и полные письменные условия${warranty ? ' гарантии' : ''} подтверждаются администрацией до ${deposit ? 'внесения депозита' : 'бронирования'}.`,
    regards: (name) => `С уважением, ${name} | Duty Clinic Istanbul`,
    preliminary: (period) => (period ? `Предварительное предложение (${period})` : 'Предварительное предложение'),
    notes: 'Примечания координатора',
  },
};

// ---------------------------------------------------------------------------------------
// French
// ---------------------------------------------------------------------------------------

const FR: EditorialLabels = {
  quotes: ['« ', ' »'],
  offers: {
    personal: { badge: 'PROPOSITION PERSONNALISÉE', priceCard: 'VOTRE PRIX PERSONNALISÉ', discountRow: 'Remise personnelle' },
    special: { badge: 'OFFRE SPÉCIALE', priceCard: 'PRIX DE L’OFFRE SPÉCIALE', discountRow: 'Remise de l’offre spéciale' },
    holiday: { badge: 'OFFRE DES FÊTES', priceCard: 'PRIX DE L’OFFRE DES FÊTES', discountRow: 'Remise spéciale des fêtes' },
    christmas: { badge: 'OFFRE DE NOËL', priceCard: 'PRIX DE L’OFFRE DE NOËL', discountRow: 'Remise spéciale de Noël' },
    limited: { badge: 'OFFRE À DURÉE LIMITÉE', priceCard: 'PRIX DE L’OFFRE LIMITÉE', discountRow: 'Remise à durée limitée' },
    earlyBooking: { badge: 'OFFRE RÉSERVATION ANTICIPÉE', priceCard: 'PRIX RÉSERVATION ANTICIPÉE', discountRow: 'Remise pour réservation anticipée' },
    referral: { badge: 'OFFRE AMIS ET FAMILLE', priceCard: 'PRIX AMIS ET FAMILLE', discountRow: 'Remise amis et famille' },
    loyalty: { badge: 'OFFRE PATIENT FIDÈLE', priceCard: 'VOTRE PRIX PATIENT FIDÈLE', discountRow: 'Remise fidélité' },
    newYear: { badge: 'OFFRE DU NOUVEL AN', priceCard: 'PRIX DE L’OFFRE DU NOUVEL AN', discountRow: 'Remise spéciale du Nouvel An' },
    eid: { badge: 'OFFRE DE L’AÏD', priceCard: 'PRIX DE L’OFFRE DE L’AÏD', discountRow: 'Remise spéciale de l’Aïd' },
    summer: { badge: 'OFFRE D’ÉTÉ', priceCard: 'PRIX DE L’OFFRE D’ÉTÉ', discountRow: 'Remise d’été' },
    blackFriday: { badge: 'OFFRE BLACK FRIDAY', priceCard: 'PRIX BLACK FRIDAY', discountRow: 'Remise Black Friday' },
  },
  variants: {
    aesthetic: {
      title: 'Forfait de restauration dentaire esthétique',
      titleAlt: 'Forfait de restauration dentaire esthétique',
      subtitle: (festive) => `Un sourire naturel. Une approche douce. La préservation de l’émail en priorité et un devis ${festive ? 'des fêtes ' : ''}transparent.`,
      prioritiesTitle: 'Un sourire qui reste le vôtre',
      prioritiesLead: 'Éclaircissement délicat et correction de la forme, sans volume superflu ni effet « dents identiques ».',
      priorities: [
        { lead: 'Préservation de l’émail :', body: 'sans préparation ou avec une préparation minimale selon l’indication.' },
        { lead: 'Proportions naturelles :', body: 'une teinte naturelle, sans blancheur excessive.' },
        { lead: 'Diagnostic attentif :', body: 'évaluation de l’émail, de la gencive, de la sensibilité et de l’occlusion.' },
        { lead: 'Aucune couronne inutile :', body: 'pas de taille de dents saines sans indication clinique.' },
      ],
      materialEyebrow: 'MATÉRIAU PRÉVU',
      materialBody: (summary) => `${summary}. Le choix définitif du matériau est confirmé par le médecin traitant après évaluation de l’occlusion et de la position des mâchoires.`,
      diagnosticsEyebrow: 'DIAGNOSTIC EN PRÉSENTIEL',
      diagnosticsValue: '0,2–0,3 mm / No-prep',
      diagnosticsBody: 'Le nombre de facettes, les indications et la possibilité d’une préparation minimale sont confirmés après un examen en présentiel de l’émail, de la gencive, de la sensibilité et de l’occlusion.',
      protection: 'aucune préparation irréversible des dents ne commence avant que le plan de traitement ait été discuté et que vous ayez donné votre accord. Tout changement de périmètre ou toute procédure supplémentaire est convenu à l’avance.',
      execution: 'le médecin réalise personnellement la préparation des dents, l’essayage du mock-up et le collage définitif des facettes.',
      stagesTitle: 'MOCK-UP physique avant toute préparation',
      stagesEyebrow: '03 / ESSAYAGE DU SOURIRE (INCLUS DANS LE FORFAIT)',
      stages: [
        { lead: 'Modélisation de la forme', body: 'Création d’un prototype de la forme et des proportions de vos futures dents.' },
        { lead: 'Essayage physique', body: 'Le médecin réalise un essayage en bouche avant toute réduction des dents.' },
        { lead: 'Ajustement des détails', body: 'Chaque modification est discutée avec vous avant les étapes irréversibles.' },
        { lead: 'Sans supplément', body: 'Le mock-up est inclus dans le forfait ; aucun frais séparé n’est facturé.' },
      ],
      stagesNote: 'Le mock-up physique vous permet d’évaluer la forme et les proportions prévues de votre sourire avant le début de la préparation et avant de passer aux étapes irréversibles du traitement.',
      refund: 'Si vous renoncez au traitement après l’examen parce qu’une préparation minimale n’est pas possible, la clinique retient les frais d’hébergement et de transferts et rembourse le montant restant.',
    },
    restorative: {
      title: 'Forfait implants et restauration dentaire',
      titleAlt: 'Forfait de restauration dentaire',
      subtitle: (festive) => `Une occlusion stable. Un aspect naturel. Des matériaux certifiés et un devis ${festive ? 'des fêtes ' : ''}transparent.`,
      prioritiesTitle: 'Un sourire stable et naturel',
      prioritiesLead: 'Un plan de traitement construit autour de votre os, de vos gencives et de votre occlusion — pas autour d’un modèle.',
      priorities: [
        { lead: 'Diagnostic approfondi :', body: 'évaluation de l’os, des gencives et de l’occlusion par radiographie / scanner 3D avant le traitement.' },
        { lead: 'Matériaux certifiés :', body: 'systèmes d’implants et couronnes de marque à l’origine documentée.' },
        { lead: 'Préservation des tissus :', body: 'greffe osseuse ou sinus lift uniquement sur indication clinique.' },
        { lead: 'Résultat naturel :', body: 'forme et teinte des couronnes adaptées à votre visage et à votre sourire.' },
      ],
      materialEyebrow: 'SYSTÈME PRÉVU',
      materialBody: (summary) => `${summary}. Le choix définitif du système et des matériaux est confirmé par le médecin traitant après l’examen et l’imagerie.`,
      diagnosticsEyebrow: 'DIAGNOSTIC EN PRÉSENTIEL',
      diagnosticsValue: 'Radio / scanner 3D',
      diagnosticsBody: 'Le nombre d’implants et de couronnes, une éventuelle greffe osseuse et le calendrier sont confirmés après un examen en présentiel et l’imagerie.',
      protection: 'aucune étape chirurgicale ni préparation irréversible des dents ne commence avant que le plan de traitement ait été discuté et que vous ayez donné votre accord. Tout changement de périmètre ou toute procédure supplémentaire est convenu à l’avance.',
      execution: 'le médecin dirige personnellement l’examen, la planification du traitement et les étapes cliniques clés.',
      stagesTitle: 'Votre traitement, étape par étape',
      stagesEyebrow: '03 / ÉTAPES DU TRAITEMENT',
      stages: [
        { lead: 'Examen et imagerie', body: 'Examen en présentiel, radiographie / scanner et plan de traitement définitif.' },
        { lead: 'Traitement', body: 'Pose des implants et / ou préparation des dents, selon le plan.' },
        { lead: 'Cicatrisation', body: 'Temps de cicatrisation de l’os et des gencives, avec des dents provisoires si prévu.' },
        { lead: 'Restauration définitive', body: 'Pose et ajustement des couronnes ou du bridge définitifs.' },
      ],
      stagesNote: 'Le délai entre les étapes dépend de la cicatrisation et est confirmé par le médecin ; chaque étape est discutée avec vous avant de commencer.',
      refund: 'Si, après l’examen en présentiel, le traitement prévu ne peut pas être réalisé, la clinique retient les frais d’hébergement et de transferts et rembourse le montant restant.',
    },
    plastic: {
      title: 'Forfait de chirurgie esthétique',
      titleAlt: 'Forfait de chirurgie esthétique',
      subtitle: (festive) => `Un résultat naturel. La sécurité d’abord. Une consultation honnête et un devis ${festive ? 'des fêtes ' : ''}transparent.`,
      prioritiesTitle: 'Un résultat qui vous ressemble',
      prioritiesLead: 'Un plan chirurgical centré sur votre sécurité, vos proportions et des attentes réalistes.',
      priorities: [
        { lead: 'La sécurité d’abord :', body: 'bilan préopératoire et évaluation anesthésique avant toute intervention.' },
        { lead: 'Plan personnalisé :', body: 'une technique choisie selon votre morphologie et vos objectifs.' },
        { lead: 'Consultation honnête :', body: 'des attentes réalistes discutées en personne avec le chirurgien.' },
        { lead: 'Convalescence accompagnée :', body: 'hospitalisation et séjour à Istanbul planifiés selon votre cicatrisation.' },
      ],
      materialEyebrow: 'INTERVENTION PRÉVUE',
      materialBody: (summary) => `${summary}. La technique définitive et l’indication sont confirmées par le chirurgien après la consultation en présentiel.`,
      diagnosticsEyebrow: 'AVANT L’INTERVENTION',
      diagnosticsValue: 'Consultation + bilan',
      diagnosticsBody: 'L’indication, la technique et la durée d’hospitalisation sont confirmées après la consultation en présentiel, le bilan préopératoire et l’évaluation anesthésique.',
      protection: 'aucune intervention n’a lieu avant que le plan ait été discuté avec le chirurgien et que vous ayez donné votre consentement écrit. Tout changement de périmètre ou toute procédure supplémentaire est convenu à l’avance.',
      execution: 'le chirurgien mène personnellement la consultation et réalise l’intervention.',
      stagesTitle: 'Votre parcours chirurgical',
      stagesEyebrow: '03 / VOTRE PARCOURS',
      stages: [
        { lead: 'Consultation', body: 'Consultation en présentiel avec le chirurgien et validation du plan.' },
        { lead: 'Bilan', body: 'Bilan préopératoire et évaluation anesthésique.' },
        { lead: 'Intervention', body: 'L’opération et votre hospitalisation, selon le plan.' },
        { lead: 'Convalescence', body: 'Récupération à Istanbul pendant la durée de séjour recommandée.' },
      ],
      stagesNote: 'Chaque étape est validée avec vous à l’avance ; rien d’irréversible n’a lieu avant votre consultation et votre consentement écrit.',
      refund: 'Si, après la consultation en présentiel, l’intervention prévue ne peut pas être réalisée, la clinique retient les frais d’hébergement et de transferts et rembourse le montant restant.',
    },
  },
  bariatricTitle: 'Forfait de chirurgie bariatrique',
  cover: {
    city: 'ISTANBUL',
    plan: 'PLAN PRÉLIMINAIRE',
    specialPrice: 'PRIX SPÉCIAL',
    packagePrice: 'PRIX DU FORFAIT',
    period: 'PÉRIODE DU SÉJOUR',
    priceWithSavings: (final, savings, original) => `${final} (économie de ${savings} sur ${original})`,
    assessment: 'PLAN PRÉLIMINAIRE · ÉVALUATION CLINIQUE',
  },
  plan: {
    veneers: (n, emax) => (emax ? `${n} ${s(n, 'facette céramique', 'facettes céramiques')} IPS e.max CAD` : `${n} ${s(n, 'facette', 'facettes')}`),
    crowns: (n) => `${n} ${s(n, 'couronne', 'couronnes')}`,
    implants: (n) => `${n} ${s(n, 'implant', 'implants')}`,
    bridges: (n) => `${n} ${s(n, 'bridge complet', 'bridges complets')}`,
  },
  eyebrows: {
    priorities: '01 / VOS PRIORITÉS',
    consent: '01 / CONSENTEMENT ÉCLAIRÉ',
    doctor: '02 / MÉDECIN RÉFÉRENT ET EXEMPLES',
    surgeon: '02 / CHIRURGIEN ET EXEMPLES',
    protocol: '03 / PROTOCOLE OFFICIEL IVOCLAR',
    materials: '03 / MATÉRIAUX PRÉVUS',
    procedures: '03 / DÉTAIL DES INTERVENTIONS',
    warranty: '04 / GARANTIE ET DOCUMENTS',
    package: '04 / FORFAIT ET DOCUMENTS',
    reviews: (rating, count) => `NOTE ${rating} ★ GOOGLE · ${count} AVIS`,
    logistics: (period) => `05 / LOGISTIQUE DU SÉJOUR${period ? ` · ${period}` : ''}`,
    cost: '06 / DÉTAIL COMPLET DES COÛTS',
    booking: '06 / CONFIRMATION DE RÉSERVATION ET ANNULATION',
  },
  consent: { title: 'Conditions cliniques et précisions importantes', protectionLead: 'Protection du patient :', diagnosisTitle: 'Diagnostic clinique et avis du médecin' },
  doctor: {
    title: (name) => `Suivi personnel du traitement : ${name}`,
    titleTeam: 'Suivi personnel du traitement par notre équipe médicale',
    dossier: (name) => `${name} — Parcours et rôle dans le traitement`,
    team: 'Équipe médicale Duty Clinic',
    executionLead: 'Réalisation personnelle des étapes :',
    educationLead: 'Formation :',
    specializationLead: 'Spécialisation :',
    experienceLead: 'Expérience professionnelle :',
    roleLead: 'Rôle dans votre traitement :',
    caption: 'Cas clinique illustratif de Duty Clinic (avant / après) — ne garantit pas un résultat individuel identique.',
    surgeonLead: 'Chirurgien :',
    proceduresLead: 'Interventions :',
    hospitalLead: 'Hospitalisation :',
    stayLead: 'Séjour recommandé :',
    pending: 'à confirmer par votre coordinateur',
  },
  protocol: {
    ivoclarTitle: 'Documentation des matériaux Ivoclar IPS e.max',
    ivoclarHeaders: ['Produit Ivoclar', 'Type de céramique', 'Indications', 'Protocole d’assemblage et de préparation'],
    ivoclarRows: [
      ['Disilicate de lithium (LS₂)', 'Facettes (plan principal), inlays', 'Variolink Esthetic / SpeedCEM Plus ; Monobond Etch & Prime (20 s + 40 s)'],
      ['Vitrocéramique à la fluorapatite', 'Facettes, restaurations stratifiées', 'Variolink Esthetic adhésif ; IPS Ceramic Etching Gel + Monobond Plus'],
      ['Oxyde de zirconium (ZrO₂)', 'Couronnes et bridges', 'SpeedCEM Plus / ZirCAD Cement ; sablage Al₂O₃ (1–1,5 bar)'],
    ],
    noteLead: 'Précision importante :',
    ivoclarNote: (ref) => `L’IPS e.max CAD est indiqué comme matériau prévu à titre préliminaire jusqu’à la vérification de l’occlusion par le médecin. La documentation officielle Ivoclar (Ref. ${ref}) est disponible sur demande ; la clinique confirme la marque exacte et la traçabilité avant la fabrication.`,
    materialsTitle: (system) => `Matériaux prévus : ${system}`,
    materialsTitleGeneric: 'Matériaux prévus',
    materialsHeaders: ['Produit', 'Catégorie', 'Rôle', 'Quantité'],
    categories: { implant: 'Système d’implants', crown: 'Couronne', veneer: 'Facette', bridge: 'Bridge complet', procedure: 'Acte complémentaire' },
    purposes: {
      implant: 'Remplacer les racines des dents manquantes',
      crown: 'Restaurer la forme et la fonction de la dent',
      veneer: 'Corriger la forme et la teinte des dents',
      bridge: 'Restauration fixe de toute l’arcade',
      procedure: 'Selon le plan du médecin',
    },
    materialsNote: 'les marques et matériaux sont indiqués à titre prévisionnel ; la clinique confirme le produit exact et sa traçabilité avant le traitement.',
    proceduresTitle: 'Vos interventions en détail',
    proceduresHeaders: ['Intervention', 'Zone', 'Hospitalisation', 'Séjour recommandé'],
    proceduresNote: 'la technique définitive et l’indication sont confirmées par le chirurgien après la consultation en présentiel ; les durées indiquées sont habituelles et peuvent varier.',
  },
  warranty: {
    title: (y) => `Garantie ${y} ans sur les facettes et licence USHAŞ`,
    titleNoWarranty: 'Votre forfait et la licence USHAŞ',
    card: (y) => `Garantie ${y} ans sur les facettes`,
    coveredLead: (y) => `Ce qui est couvert (${y} ans) :`,
    covered: 'défauts des matériaux, mauvaise pose ou mauvais collage, ainsi qu’une exécution inappropriée du traitement.',
    exclusionsLead: 'Exclusions :',
    exclusions: 'force majeure, usage inapproprié, dommages causés par le patient ou non-respect des recommandations du médecin.',
    issuanceLead: 'Délivrance :',
    issuance: 'un certificat individuel est remis après le traitement ; les conditions écrites complètes sont convenues avant la réservation.',
    includedCard: 'Inclus dans votre forfait',
    treatmentLead: 'Traitement :',
    accommodationLead: 'Hébergement :',
    transfersLead: 'Transferts :',
    transfersBody: 'aéroport — hôtel — clinique',
    translatorLead: 'Interprète :',
    translatorBody: 'inclus à chaque visite',
    hospitalLead: 'Hospitalisation :',
    licenseCard: (no) => `Licence USHAŞ n° ${no}`,
    registryLead: 'Registre officiel :',
    registry: (date) => `certificat délivré par le ministère de la Santé de Turquie (USHAŞ) le ${date}.`,
    legalLead: 'Entité juridique :',
    statusLead: 'Statut :',
    status: (decree) => `accréditation officielle pour le tourisme médical international (décret n° ${decree}, art. 2).`,
  },
  reviews: {
    title: 'Avis patients vérifiés Google',
    tag: 'Avis Google',
    quotes: [
      'Une expérience formidable chez Duty Clinic. Le docteur Umut et la responsable Umaima sont de vrais professionnels, très attentifs et bienveillants. Équipement moderne, propreté irréprochable et excellent résultat.',
      'Un service irréprochable, de l’accueil à l’aéroport jusqu’à la fin du traitement. Le docteur Umut et son assistante Elisar ont expliqué chaque étape en détail, m’ont soutenu et m’ont aidé à me sentir serein.',
      'Une expérience exceptionnelle de restauration dentaire. L’équipe est extrêmement professionnelle et chaleureuse, l’organisation est irréprochable, et le docteur Umut a rendu mon sourire aussi naturel que possible.',
    ],
    source: (rating, count) => `Source : profil Google officiel de Duty Clinic Istanbul (note de ${rating} ★ sur la base de ${count} avis patients vérifiés).`,
  },
  logistics: {
    title: 'Hébergement et transferts à Istanbul',
    hotelEyebrow: (period) => `HÔTEL DU FORFAIT${period ? ` · ${period}` : ''}`,
    accommodationLead: (nights) => `Hébergement (${nights}) :`,
    accommodationPriced: (calc, total) => `${calc} = ${total}, inclus dans le forfait.`,
    accommodationIncluded: 'inclus dans le forfait.',
    visit: (n) => `Visite ${n}`,
    transfersLead: 'Transferts du forfait :',
    transfersPriced: (amount) => `trajet aéroport — hôtel — clinique (${amount} inclus dans le forfait).`,
    transfersIncluded: 'trajet aéroport — hôtel — clinique, inclus dans le forfait.',
    periodLead: 'Période prévue :',
    period: (period) => `${period} ; les dates exactes sont confirmées lors de la réservation.`,
    periodTbd: 'les dates exactes sont convenues avec votre coordinateur lors de la réservation.',
    noHotel: 'Hébergement sur demande',
    noHotelBody: 'L’hébergement n’est pas inclus dans cette proposition ; votre coordinateur peut l’organiser.',
  },
  cost: {
    title: (festive) => (festive ? 'Composition et prix du forfait des fêtes' : 'Composition et prix du forfait'),
    headers: ['Prestation', 'Calcul', 'Coût'],
    mockup: 'Mock-up physique',
    mockupCalc: 'Essayage préalable avant la préparation',
    mockupIncluded: 'Inclus',
    included: 'Inclus',
    original: 'Prix initial',
    total: 'Total',
    tbd: 'Prix à confirmer',
    captionMockup: 'Le mock-up est inclus dans le forfait ; il n’est pas facturé séparément (indiqué sans répartition artificielle du prix).',
    caption: 'Le périmètre et le prix définitifs sont confirmés après la consultation en présentiel.',
    packagePrice: 'PRIX DU FORFAIT',
    savings: (amount) => `Économie de ${amount} par rapport au prix initial`,
    deposit: (final, deposit) => `Le prix de ${final} est garanti à la confirmation de la réservation par un acompte à partir de ${deposit} ou par la présentation d’un billet d’avion.`,
    noDeposit: (final) => `Le prix de ${final} est confirmé par écrit lors de la réservation.`,
    hotelAt: (name) => `Hébergement : ${name}`,
    transfers: 'Transferts',
    transfersCalc: 'Aéroport — hôtel — clinique',
    prosthesis: 'Prothèse dentaire',
    flight: 'Billet d’avion',
    surgery: 'Chirurgie',
    visitSuffix: (n) => ` (visite ${n})`,
    paymentSchedule: 'Paiement par visite',
  },
  booking: {
    title: 'Conditions de réservation transparentes',
    cards: ['01 · Garantie du prix', '02 · Conditions de remboursement', '03 · Confirmation écrite'],
    priceLock: (final, deposit, festive) => `Pour conserver le prix ${festive ? 'de l’offre ' : ''}de ${final}, la réservation est confirmée par un acompte à partir de ${deposit} ou par la présentation d’un billet d’avion.`,
    priceLockNoDeposit: (final) => `Le prix de ${final} est garanti dès la confirmation écrite de votre réservation.`,
    confirmation: (period, warranty, deposit) =>
      `Les montants exacts retenus, les dates du séjour${period ? ` (${period})` : ''} et les conditions écrites complètes${warranty ? ' de la garantie' : ''} sont confirmés par l’administration avant ${deposit ? 'le versement de l’acompte' : 'la réservation'}.`,
    regards: (name) => `Bien cordialement, ${name} | Duty Clinic Istanbul`,
    preliminary: (period) => (period ? `Proposition préliminaire (${period})` : 'Proposition préliminaire'),
    notes: 'Notes du coordinateur',
  },
};

// ---------------------------------------------------------------------------------------
// Italian (formal "Lei", like the app's other Italian PDFs)
// ---------------------------------------------------------------------------------------

const IT: EditorialLabels = {
  quotes: ['«', '»'],
  offers: {
    personal: { badge: 'PROPOSTA PERSONALIZZATA', priceCard: 'IL SUO PREZZO PERSONALIZZATO', discountRow: 'Sconto personale' },
    special: { badge: 'OFFERTA SPECIALE', priceCard: 'PREZZO OFFERTA SPECIALE', discountRow: 'Sconto offerta speciale' },
    holiday: { badge: 'OFFERTA DELLE FESTE', priceCard: 'PREZZO OFFERTA DELLE FESTE', discountRow: 'Sconto speciale delle feste' },
    christmas: { badge: 'OFFERTA DI NATALE', priceCard: 'PREZZO OFFERTA DI NATALE', discountRow: 'Sconto speciale di Natale' },
    limited: { badge: 'OFFERTA A TEMPO LIMITATO', priceCard: 'PREZZO OFFERTA LIMITATA', discountRow: 'Sconto a tempo limitato' },
    earlyBooking: { badge: 'OFFERTA PRENOTAZIONE ANTICIPATA', priceCard: 'PREZZO PRENOTAZIONE ANTICIPATA', discountRow: 'Sconto prenotazione anticipata' },
    referral: { badge: 'OFFERTA AMICI E FAMIGLIA', priceCard: 'PREZZO AMICI E FAMIGLIA', discountRow: 'Sconto amici e famiglia' },
    loyalty: { badge: 'OFFERTA PAZIENTE FEDELE', priceCard: 'IL SUO PREZZO PAZIENTE FEDELE', discountRow: 'Sconto fedeltà' },
    newYear: { badge: 'OFFERTA DI CAPODANNO', priceCard: 'PREZZO OFFERTA DI CAPODANNO', discountRow: 'Sconto speciale di Capodanno' },
    eid: { badge: 'OFFERTA EID', priceCard: 'PREZZO OFFERTA EID', discountRow: 'Sconto speciale Eid' },
    summer: { badge: 'OFFERTA ESTATE', priceCard: 'PREZZO OFFERTA ESTATE', discountRow: 'Sconto estate' },
    blackFriday: { badge: 'OFFERTA BLACK FRIDAY', priceCard: 'PREZZO BLACK FRIDAY', discountRow: 'Sconto Black Friday' },
  },
  variants: {
    aesthetic: {
      title: 'Pacchetto di restauro dentale estetico',
      titleAlt: 'Pacchetto di restauro dentale estetico',
      subtitle: (festive) => `Un sorriso naturale. Un approccio delicato. La tutela dello smalto al primo posto e un preventivo ${festive ? 'delle feste ' : ''}trasparente.`,
      prioritiesTitle: 'Un sorriso che resta il Suo',
      prioritiesLead: 'Sbiancamento delicato e correzione della forma, senza volume superfluo né effetto «denti tutti uguali».',
      priorities: [
        { lead: 'Tutela dello smalto:', body: 'no-prep o preparazione minima secondo indicazione clinica.' },
        { lead: 'Proporzioni naturali:', body: 'una tonalità naturale, senza bianchezza eccessiva.' },
        { lead: 'Diagnosi accurata:', body: 'valutazione di smalto, gengive, sensibilità e occlusione.' },
        { lead: 'Nessuna corona superflua:', body: 'nessuna limatura di denti sani senza indicazione clinica.' },
      ],
      materialEyebrow: 'MATERIALE PREVISTO',
      materialBody: (summary) => `${summary}. La scelta definitiva del materiale è confermata dal medico curante dopo la valutazione dell’occlusione e della posizione delle arcate.`,
      diagnosticsEyebrow: 'DIAGNOSI IN PRESENZA',
      diagnosticsValue: '0,2–0,3 mm / No-prep',
      diagnosticsBody: 'Il numero di faccette, le indicazioni e la possibilità di una preparazione minima sono confermati dopo una visita in presenza di smalto, gengive, sensibilità e occlusione.',
      protection: 'nessuna preparazione irreversibile dei denti inizia prima che il piano di trattamento sia stato discusso e Lei abbia dato il Suo consenso. Eventuali modifiche o procedure aggiuntive vengono concordate in anticipo.',
      execution: 'il medico esegue personalmente la preparazione dei denti, la prova del mock-up e la cementazione definitiva delle faccette.',
      stagesTitle: 'MOCK-UP fisico prima di qualsiasi preparazione',
      stagesEyebrow: '03 / PROVA DEL SORRISO (INCLUSA NEL PACCHETTO)',
      stages: [
        { lead: 'Modellazione della forma', body: 'Creazione di un prototipo della forma e delle proporzioni dei futuri denti.' },
        { lead: 'Prova fisica', body: 'Il medico esegue una prova in bocca prima di qualsiasi riduzione dei denti.' },
        { lead: 'Rifinitura dei dettagli', body: 'Ogni modifica viene discussa con Lei prima delle fasi irreversibili.' },
        { lead: 'Nessun costo aggiuntivo', body: 'Il mock-up è incluso nel pacchetto; non viene addebitato separatamente.' },
      ],
      stagesNote: 'Il mock-up fisico Le permette di valutare la forma e le proporzioni previste del sorriso prima dell’inizio della preparazione e prima di passare alle fasi irreversibili del trattamento.',
      refund: 'Se, dopo la visita, rinuncia al trattamento perché una preparazione minima non è possibile, la clinica trattiene i costi di alloggio e transfer e rimborsa l’importo restante.',
    },
    restorative: {
      title: 'Pacchetto implantologia e riabilitazione dentale',
      titleAlt: 'Pacchetto di riabilitazione dentale',
      subtitle: (festive) => `Un morso stabile. Un aspetto naturale. Materiali certificati e un preventivo ${festive ? 'delle feste ' : ''}trasparente.`,
      prioritiesTitle: 'Un sorriso stabile e naturale',
      prioritiesLead: 'Un piano di trattamento costruito intorno al Suo osso, alle Sue gengive e alla Sua occlusione, non su un modello standard.',
      priorities: [
        { lead: 'Diagnosi approfondita:', body: 'valutazione di osso, gengive e occlusione con radiografia / TAC 3D prima del trattamento.' },
        { lead: 'Materiali certificati:', body: 'sistemi implantari e corone di marca con origine documentata.' },
        { lead: 'Tutela dei tessuti:', body: 'innesto osseo o rialzo del seno mascellare solo su indicazione clinica.' },
        { lead: 'Risultato naturale:', body: 'forma e colore delle corone adattati al Suo viso e al Suo sorriso.' },
      ],
      materialEyebrow: 'SISTEMA PREVISTO',
      materialBody: (summary) => `${summary}. La scelta definitiva del sistema e dei materiali è confermata dal medico curante dopo la visita e gli esami radiologici.`,
      diagnosticsEyebrow: 'DIAGNOSI IN PRESENZA',
      diagnosticsValue: 'RX / TAC 3D',
      diagnosticsBody: 'Il numero di impianti e corone, l’eventuale innesto osseo e i tempi sono confermati dopo la visita in presenza e gli esami radiologici.',
      protection: 'nessuna fase chirurgica né preparazione irreversibile dei denti inizia prima che il piano di trattamento sia stato discusso e Lei abbia dato il Suo consenso. Eventuali modifiche o procedure aggiuntive vengono concordate in anticipo.',
      execution: 'il medico segue personalmente la visita, la pianificazione del trattamento e le fasi cliniche principali.',
      stagesTitle: 'Il Suo trattamento, passo dopo passo',
      stagesEyebrow: '03 / FASI DEL TRATTAMENTO',
      stages: [
        { lead: 'Visita ed esami', body: 'Visita in presenza, radiografia / TAC e piano di trattamento definitivo.' },
        { lead: 'Trattamento', body: 'Inserimento degli impianti e / o preparazione dei denti, secondo il piano.' },
        { lead: 'Guarigione', body: 'Tempo di guarigione di osso e gengive, con denti provvisori se previsti.' },
        { lead: 'Riabilitazione definitiva', body: 'Applicazione e rifinitura delle corone o del ponte definitivi.' },
      ],
      stagesNote: 'I tempi tra le fasi dipendono dalla guarigione e sono confermati dal medico; ogni fase viene discussa con Lei prima di iniziare.',
      refund: 'Se, dopo la visita in presenza, il trattamento previsto non può essere eseguito, la clinica trattiene i costi di alloggio e transfer e rimborsa l’importo restante.',
    },
    plastic: {
      title: 'Pacchetto di chirurgia estetica',
      titleAlt: 'Pacchetto di chirurgia estetica',
      subtitle: (festive) => `Un risultato naturale. La sicurezza prima di tutto. Una visita onesta e un preventivo ${festive ? 'delle feste ' : ''}trasparente.`,
      prioritiesTitle: 'Un risultato che Le somiglia',
      prioritiesLead: 'Un piano chirurgico incentrato sulla Sua sicurezza, sulle Sue proporzioni e su aspettative realistiche.',
      priorities: [
        { lead: 'La sicurezza prima di tutto:', body: 'esami preoperatori e valutazione anestesiologica prima di qualsiasi intervento.' },
        { lead: 'Piano personalizzato:', body: 'una tecnica scelta in base al Suo corpo e ai Suoi obiettivi.' },
        { lead: 'Visita onesta:', body: 'aspettative realistiche discusse di persona con il chirurgo.' },
        { lead: 'Recupero assistito:', body: 'degenza e soggiorno a Istanbul pianificati in base alla guarigione.' },
      ],
      materialEyebrow: 'INTERVENTO PREVISTO',
      materialBody: (summary) => `${summary}. La tecnica definitiva e l’idoneità sono confermate dal chirurgo dopo la visita in presenza.`,
      diagnosticsEyebrow: 'PRIMA DELL’INTERVENTO',
      diagnosticsValue: 'Visita + esami',
      diagnosticsBody: 'Idoneità, tecnica e durata della degenza sono confermate dopo la visita in presenza, gli esami preoperatori e la valutazione anestesiologica.',
      protection: 'nessun intervento viene eseguito prima che il piano sia stato discusso con il chirurgo e Lei abbia dato il Suo consenso scritto. Eventuali modifiche o procedure aggiuntive vengono concordate in anticipo.',
      execution: 'il chirurgo conduce personalmente la visita ed esegue l’intervento.',
      stagesTitle: 'Il Suo percorso chirurgico',
      stagesEyebrow: '03 / IL SUO PERCORSO',
      stages: [
        { lead: 'Visita', body: 'Visita in presenza con il chirurgo e conferma del piano.' },
        { lead: 'Esami', body: 'Esami preoperatori e valutazione anestesiologica.' },
        { lead: 'Intervento', body: 'L’operazione e la degenza, secondo il piano.' },
        { lead: 'Recupero', body: 'Recupero a Istanbul per il soggiorno consigliato.' },
      ],
      stagesNote: 'Ogni passo viene concordato con Lei in anticipo; nulla di irreversibile avviene prima della visita e del Suo consenso scritto.',
      refund: 'Se, dopo la visita in presenza, l’intervento previsto non può essere eseguito, la clinica trattiene i costi di alloggio e transfer e rimborsa l’importo restante.',
    },
  },
  bariatricTitle: 'Pacchetto di chirurgia bariatrica',
  cover: {
    city: 'ISTANBUL',
    plan: 'PIANO PRELIMINARE',
    specialPrice: 'PREZZO SPECIALE',
    packagePrice: 'PREZZO DEL PACCHETTO',
    period: 'PERIODO DEL VIAGGIO',
    priceWithSavings: (final, savings, original) => `${final} (risparmio di ${savings} su ${original})`,
    assessment: 'PIANO PRELIMINARE · VALUTAZIONE CLINICA',
  },
  plan: {
    veneers: (n, emax) => (emax ? `${n} ${s(n, 'faccetta', 'faccette')} in ceramica IPS e.max CAD` : `${n} ${s(n, 'faccetta', 'faccette')}`),
    crowns: (n) => `${n} ${s(n, 'corona', 'corone')}`,
    implants: (n) => `${n} ${s(n, 'impianto', 'impianti')}`,
    bridges: (n) => `${n} ${s(n, 'ponte', 'ponti')} su arcata completa`,
  },
  eyebrows: {
    priorities: '01 / LE SUE PRIORITÀ',
    consent: '01 / CONSENSO INFORMATO',
    doctor: '02 / MEDICO RESPONSABILE ED ESEMPI',
    surgeon: '02 / CHIRURGO ED ESEMPI',
    protocol: '03 / PROTOCOLLO UFFICIALE IVOCLAR',
    materials: '03 / MATERIALI PREVISTI',
    procedures: '03 / DETTAGLI DEGLI INTERVENTI',
    warranty: '04 / GARANZIA E DOCUMENTI',
    package: '04 / PACCHETTO E DOCUMENTI',
    reviews: (rating, count) => `VALUTAZIONE ${rating} ★ GOOGLE · ${count} RECENSIONI`,
    logistics: (period) => `05 / LOGISTICA DEL VIAGGIO${period ? ` · ${period}` : ''}`,
    cost: '06 / CALCOLO COMPLETO DEI COSTI',
    booking: '06 / CONFERMA DELLA PRENOTAZIONE E CANCELLAZIONE',
  },
  consent: { title: 'Condizioni cliniche e chiarimenti importanti', protectionLead: 'Tutela del paziente:', diagnosisTitle: 'Diagnosi clinica e valutazione del medico' },
  doctor: {
    title: (name) => `Gestione personale del trattamento: ${name}`,
    titleTeam: 'Gestione personale del trattamento da parte della nostra équipe medica',
    dossier: (name) => `${name} — Profilo e ruolo nel trattamento`,
    team: 'Équipe medica Duty Clinic',
    executionLead: 'Esecuzione personale delle fasi:',
    educationLead: 'Formazione:',
    specializationLead: 'Specializzazione:',
    experienceLead: 'Esperienza professionale:',
    roleLead: 'Ruolo nel suo trattamento:',
    caption: 'Caso clinico illustrativo di Duty Clinic (prima / dopo) — non garantisce un risultato individuale identico.',
    surgeonLead: 'Chirurgo:',
    proceduresLead: 'Interventi:',
    hospitalLead: 'Degenza ospedaliera:',
    stayLead: 'Soggiorno consigliato:',
    pending: 'da confermare dal Suo coordinatore',
  },
  protocol: {
    ivoclarTitle: 'Documentazione dei materiali Ivoclar IPS e.max',
    ivoclarHeaders: ['Prodotto Ivoclar', 'Tipo di ceramica', 'Indicazioni', 'Protocollo di cementazione e preparazione'],
    ivoclarRows: [
      ['Disilicato di litio (LS₂)', 'Faccette (piano principale), intarsi', 'Variolink Esthetic / SpeedCEM Plus; Monobond Etch & Prime (20 s + 40 s)'],
      ['Vetroceramica alla fluorapatite', 'Faccette, restauri stratificati', 'Variolink Esthetic adesivo; IPS Ceramic Etching Gel + Monobond Plus'],
      ['Ossido di zirconio (ZrO₂)', 'Corone e ponti', 'SpeedCEM Plus / ZirCAD Cement; sabbiatura Al₂O₃ (1–1,5 bar)'],
    ],
    noteLead: 'Chiarimento importante:',
    ivoclarNote: (ref) => `IPS e.max CAD è indicato come materiale previsto in via preliminare fino alla verifica dell’occlusione da parte del medico. La documentazione ufficiale Ivoclar (Ref. ${ref}) è disponibile su richiesta; la clinica conferma la marca esatta e la tracciabilità prima della realizzazione.`,
    materialsTitle: (system) => `Materiali previsti: ${system}`,
    materialsTitleGeneric: 'Materiali previsti',
    materialsHeaders: ['Prodotto', 'Categoria', 'Funzione', 'Quantità'],
    categories: { implant: 'Sistema implantare', crown: 'Corona', veneer: 'Faccetta', bridge: 'Ponte su arcata completa', procedure: 'Procedura aggiuntiva' },
    purposes: {
      implant: 'Sostituire le radici dei denti mancanti',
      crown: 'Ripristinare forma e funzione del dente',
      veneer: 'Correggere forma e colore dei denti',
      bridge: 'Riabilitazione fissa dell’intera arcata',
      procedure: 'Secondo il piano del medico',
    },
    materialsNote: 'marche e materiali sono indicati come previsti; la clinica conferma il prodotto esatto e la sua tracciabilità prima del trattamento.',
    proceduresTitle: 'I Suoi interventi nel dettaglio',
    proceduresHeaders: ['Intervento', 'Zona', 'Degenza ospedaliera', 'Soggiorno consigliato'],
    proceduresNote: 'la tecnica definitiva e l’idoneità sono confermate dal chirurgo dopo la visita in presenza; le durate indicate sono tipiche e possono variare.',
  },
  warranty: {
    title: (y) => `Garanzia di ${y} anni sulle faccette e licenza USHAŞ`,
    titleNoWarranty: 'Il Suo pacchetto e la licenza USHAŞ',
    card: (y) => `Garanzia di ${y} anni sulle faccette`,
    coveredLead: (y) => `Cosa copre (${y} anni):`,
    covered: 'difetti dei materiali, applicazione o cementazione errate e un’esecuzione non corretta del trattamento.',
    exclusionsLead: 'Esclusioni:',
    exclusions: 'cause di forza maggiore, uso improprio, danni causati da azioni del paziente o mancato rispetto delle indicazioni del medico.',
    issuanceLead: 'Rilascio:',
    issuance: 'un certificato individuale viene rilasciato dopo il trattamento; le condizioni scritte complete vengono concordate prima della prenotazione.',
    includedCard: 'Incluso nel Suo pacchetto',
    treatmentLead: 'Trattamento:',
    accommodationLead: 'Alloggio:',
    transfersLead: 'Transfer:',
    transfersBody: 'aeroporto — hotel — clinica',
    translatorLead: 'Interprete:',
    translatorBody: 'incluso a ogni visita',
    hospitalLead: 'Degenza ospedaliera:',
    licenseCard: (no) => `Licenza USHAŞ n. ${no}`,
    registryLead: 'Registro statale:',
    registry: (date) => `certificato rilasciato dal Ministero della Salute della Turchia (USHAŞ) il ${date}.`,
    legalLead: 'Soggetto giuridico:',
    statusLead: 'Stato:',
    status: (decree) => `accreditamento ufficiale per il turismo medico internazionale (Decreto n. ${decree}, art. 2).`,
  },
  reviews: {
    title: 'Recensioni verificate dei pazienti su Google',
    tag: 'Recensione Google',
    quotes: [
      'Un’esperienza meravigliosa alla Duty Clinic. Il dottor Umut e la manager Umaima sono veri professionisti, molto attenti e premurosi. Attrezzature moderne, pulizia impeccabile e un risultato eccellente.',
      'Un servizio impeccabile dall’accoglienza in aeroporto fino alla fine del trattamento. Il dottor Umut e l’assistente Elisar hanno spiegato ogni passaggio nel dettaglio, mi hanno sostenuto e mi hanno fatto sentire tranquillo.',
      'Un’esperienza eccezionale di restauro dentale. Il team è estremamente professionale e cordiale, l’organizzazione è di altissimo livello e il dottor Umut ha reso il mio sorriso il più naturale possibile.',
    ],
    source: (rating, count) => `Fonte: profilo Google ufficiale di Duty Clinic Istanbul (valutazione ${rating} ★ basata su ${count} recensioni verificate di pazienti).`,
  },
  logistics: {
    title: 'Alloggio e transfer a Istanbul',
    hotelEyebrow: (period) => `HOTEL DEL PACCHETTO${period ? ` · ${period}` : ''}`,
    accommodationLead: (nights) => `Alloggio (${nights}):`,
    accommodationPriced: (calc, total) => `${calc} = ${total}, incluso nel pacchetto.`,
    accommodationIncluded: 'incluso nel pacchetto.',
    visit: (n) => `Visita ${n}`,
    transfersLead: 'Transfer del pacchetto:',
    transfersPriced: (amount) => `percorso aeroporto — hotel — clinica (${amount} incluso nel pacchetto).`,
    transfersIncluded: 'percorso aeroporto — hotel — clinica, incluso nel pacchetto.',
    periodLead: 'Periodo previsto:',
    period: (period) => `${period}; le date esatte vengono confermate alla prenotazione.`,
    periodTbd: 'le date esatte vengono concordate con il Suo coordinatore alla prenotazione.',
    noHotel: 'Alloggio su richiesta',
    noHotelBody: 'L’alloggio non è incluso in questa proposta; il Suo coordinatore può organizzarlo.',
  },
  cost: {
    title: (festive) => (festive ? 'Composizione e costo del pacchetto delle feste' : 'Composizione e costo del pacchetto'),
    headers: ['Servizio', 'Calcolo', 'Costo'],
    mockup: 'Mock-up fisico',
    mockupCalc: 'Prova preliminare prima della preparazione',
    mockupIncluded: 'Incluso',
    included: 'Incluso',
    original: 'Prezzo originale',
    total: 'Totale',
    tbd: 'Prezzo da confermare',
    captionMockup: 'Il mock-up è incluso nel pacchetto; non viene addebitato separatamente (indicato senza ripartizione artificiale del prezzo).',
    caption: 'L’entità definitiva del trattamento e il prezzo vengono confermati dopo la visita in presenza.',
    packagePrice: 'PREZZO DEL PACCHETTO',
    savings: (amount) => `Risparmio di ${amount} rispetto al prezzo originale`,
    deposit: (final, deposit) => `Il prezzo di ${final} viene bloccato alla conferma della prenotazione con un acconto a partire da ${deposit} o presentando il biglietto aereo.`,
    noDeposit: (final) => `Il prezzo di ${final} viene confermato per iscritto alla prenotazione.`,
    hotelAt: (name) => `Alloggio presso ${name}`,
    transfers: 'Transfer',
    transfersCalc: 'Aeroporto — hotel — clinica',
    prosthesis: 'Protesi dentale',
    flight: 'Biglietto aereo',
    surgery: 'Chirurgia',
    visitSuffix: (n) => ` (visita ${n})`,
    paymentSchedule: 'Pagamento per visita',
  },
  booking: {
    title: 'Condizioni di prenotazione trasparenti',
    cards: ['01 · Blocco del prezzo', '02 · Condizioni di rimborso', '03 · Conferma scritta'],
    priceLock: (final, deposit, festive) => `Per mantenere il prezzo ${festive ? 'dell’offerta ' : ''}di ${final}, la prenotazione si conferma con un acconto a partire da ${deposit} o presentando il biglietto aereo.`,
    priceLockNoDeposit: (final) => `Il prezzo di ${final} resta bloccato dopo la conferma scritta della prenotazione.`,
    confirmation: (period, warranty, deposit) =>
      `Gli importi esatti trattenuti, le date del viaggio${period ? ` (${period})` : ''} e le condizioni scritte complete${warranty ? ' della garanzia' : ''} vengono confermati dall’amministrazione prima ${deposit ? 'del versamento dell’acconto' : 'della prenotazione'}.`,
    regards: (name) => `Cordiali saluti, ${name} | Duty Clinic Istanbul`,
    preliminary: (period) => (period ? `Proposta preliminare (${period})` : 'Proposta preliminare'),
    notes: 'Note del coordinatore',
  },
};

// ---------------------------------------------------------------------------------------
// Spanish (formal "usted")
// ---------------------------------------------------------------------------------------

const ES: EditorialLabels = {
  quotes: ['«', '»'],
  offers: {
    personal: { badge: 'PROPUESTA PERSONALIZADA', priceCard: 'SU PRECIO PERSONALIZADO', discountRow: 'Descuento personal' },
    special: { badge: 'OFERTA ESPECIAL', priceCard: 'PRECIO DE LA OFERTA ESPECIAL', discountRow: 'Descuento de la oferta especial' },
    holiday: { badge: 'OFERTA FESTIVA', priceCard: 'PRECIO DE LA OFERTA FESTIVA', discountRow: 'Descuento festivo especial' },
    christmas: { badge: 'OFERTA DE NAVIDAD', priceCard: 'PRECIO DE LA OFERTA DE NAVIDAD', discountRow: 'Descuento especial de Navidad' },
    limited: { badge: 'OFERTA POR TIEMPO LIMITADO', priceCard: 'PRECIO DE LA OFERTA LIMITADA', discountRow: 'Descuento por tiempo limitado' },
    earlyBooking: { badge: 'OFERTA DE RESERVA ANTICIPADA', priceCard: 'PRECIO DE RESERVA ANTICIPADA', discountRow: 'Descuento por reserva anticipada' },
    referral: { badge: 'OFERTA AMIGOS Y FAMILIA', priceCard: 'PRECIO AMIGOS Y FAMILIA', discountRow: 'Descuento amigos y familia' },
    loyalty: { badge: 'OFERTA PACIENTE HABITUAL', priceCard: 'SU PRECIO DE PACIENTE HABITUAL', discountRow: 'Descuento de fidelidad' },
    newYear: { badge: 'OFERTA DE AÑO NUEVO', priceCard: 'PRECIO DE LA OFERTA DE AÑO NUEVO', discountRow: 'Descuento especial de Año Nuevo' },
    eid: { badge: 'OFERTA DEL EID', priceCard: 'PRECIO DE LA OFERTA DEL EID', discountRow: 'Descuento especial del Eid' },
    summer: { badge: 'OFERTA DE VERANO', priceCard: 'PRECIO DE LA OFERTA DE VERANO', discountRow: 'Descuento de verano' },
    blackFriday: { badge: 'OFERTA BLACK FRIDAY', priceCard: 'PRECIO BLACK FRIDAY', discountRow: 'Descuento Black Friday' },
  },
  variants: {
    aesthetic: {
      title: 'Paquete de restauración dental estética',
      titleAlt: 'Paquete de restauración dental estética',
      subtitle: (festive) => `Una sonrisa natural. Un enfoque cuidadoso. La preservación del esmalte como prioridad y un presupuesto ${festive ? 'festivo ' : ''}transparente.`,
      prioritiesTitle: 'Una sonrisa que sigue siendo suya',
      prioritiesLead: 'Aclarado delicado y corrección de la forma, sin volumen innecesario ni efecto de «dientes idénticos».',
      priorities: [
        { lead: 'Preservación del esmalte:', body: 'sin preparación o con preparación mínima según indicación clínica.' },
        { lead: 'Proporciones naturales:', body: 'un tono natural, sin blancura excesiva.' },
        { lead: 'Diagnóstico cuidadoso:', body: 'evaluación del esmalte, la encía, la sensibilidad y la mordida.' },
        { lead: 'Sin coronas innecesarias:', body: 'no se tallan dientes sanos sin indicación clínica.' },
      ],
      materialEyebrow: 'MATERIAL PREVISTO',
      materialBody: (summary) => `${summary}. La elección definitiva del material la confirma el médico tratante tras evaluar la oclusión y la posición de los maxilares.`,
      diagnosticsEyebrow: 'DIAGNÓSTICO PRESENCIAL',
      diagnosticsValue: '0,2–0,3 mm / No-prep',
      diagnosticsBody: 'El número de carillas, las indicaciones y la posibilidad de una preparación mínima se confirman tras una exploración presencial del esmalte, la encía, la sensibilidad y la mordida.',
      protection: 'ningún tallado irreversible de los dientes comienza antes de comentar el plan de tratamiento y recibir su consentimiento. Cualquier cambio de alcance o procedimiento adicional se acuerda de antemano.',
      execution: 'el médico realiza personalmente la preparación de los dientes, la prueba del mock-up y la cementación definitiva de las carillas.',
      stagesTitle: 'MOCK-UP físico antes de cualquier preparación',
      stagesEyebrow: '03 / PRUEBA DE SONRISA (INCLUIDA EN EL PAQUETE)',
      stages: [
        { lead: 'Modelado de la forma', body: 'Creación de un prototipo de la forma y las proporciones de sus futuros dientes.' },
        { lead: 'Prueba física', body: 'El médico realiza una prueba en boca antes de cualquier reducción dental.' },
        { lead: 'Ajuste de detalles', body: 'Cada cambio se comenta con usted antes de las etapas irreversibles.' },
        { lead: 'Sin coste adicional', body: 'El mock-up está incluido en el paquete; no se cobra por separado.' },
      ],
      stagesNote: 'El mock-up físico le permite valorar la forma y las proporciones previstas de su sonrisa antes de empezar la preparación y de pasar a las etapas irreversibles del tratamiento.',
      refund: 'Si renuncia al tratamiento tras la exploración porque no es posible una preparación mínima, la clínica retiene los gastos de alojamiento y traslados y devuelve el importe restante.',
    },
    restorative: {
      title: 'Paquete de implantes y rehabilitación dental',
      titleAlt: 'Paquete de rehabilitación dental',
      subtitle: (festive) => `Una mordida estable. Un aspecto natural. Materiales certificados y un presupuesto ${festive ? 'festivo ' : ''}transparente.`,
      prioritiesTitle: 'Una sonrisa estable y natural',
      prioritiesLead: 'Un plan de tratamiento diseñado en torno a su hueso, sus encías y su mordida, no a partir de una plantilla.',
      priorities: [
        { lead: 'Diagnóstico exhaustivo:', body: 'evaluación del hueso, las encías y la mordida con radiografía / TAC 3D antes del tratamiento.' },
        { lead: 'Materiales certificados:', body: 'sistemas de implantes y coronas de marca con origen documentado.' },
        { lead: 'Preservación de los tejidos:', body: 'injerto óseo o elevación de seno solo con indicación clínica.' },
        { lead: 'Resultado natural:', body: 'forma y tono de las coronas adaptados a su rostro y su sonrisa.' },
      ],
      materialEyebrow: 'SISTEMA PREVISTO',
      materialBody: (summary) => `${summary}. La elección definitiva del sistema y de los materiales la confirma el médico tratante tras la exploración y las pruebas de imagen.`,
      diagnosticsEyebrow: 'DIAGNÓSTICO PRESENCIAL',
      diagnosticsValue: 'Rx / TAC 3D',
      diagnosticsBody: 'El número de implantes y coronas, la posible necesidad de injerto óseo y los plazos se confirman tras la exploración presencial y las pruebas de imagen.',
      protection: 'ninguna fase quirúrgica ni tallado irreversible de los dientes comienza antes de comentar el plan de tratamiento y recibir su consentimiento. Cualquier cambio de alcance o procedimiento adicional se acuerda de antemano.',
      execution: 'el médico dirige personalmente la exploración, la planificación del tratamiento y las etapas clínicas clave.',
      stagesTitle: 'Su tratamiento, paso a paso',
      stagesEyebrow: '03 / ETAPAS DEL TRATAMIENTO',
      stages: [
        { lead: 'Exploración e imagen', body: 'Exploración presencial, radiografía / TAC y plan de tratamiento definitivo.' },
        { lead: 'Tratamiento', body: 'Colocación de implantes y / o preparación de los dientes, según el plan.' },
        { lead: 'Cicatrización', body: 'Tiempo para que cicatricen el hueso y las encías, con dientes provisionales si está previsto.' },
        { lead: 'Restauración definitiva', body: 'Colocación y ajuste de las coronas o del puente definitivos.' },
      ],
      stagesNote: 'El tiempo entre etapas depende de la cicatrización y lo confirma el médico; cada etapa se comenta con usted antes de comenzar.',
      refund: 'Si, tras la exploración presencial, el tratamiento previsto no puede realizarse, la clínica retiene los gastos de alojamiento y traslados y devuelve el importe restante.',
    },
    plastic: {
      title: 'Paquete de cirugía estética',
      titleAlt: 'Paquete de cirugía estética',
      subtitle: (festive) => `Un resultado natural. La seguridad, primero. Una consulta honesta y un presupuesto ${festive ? 'festivo ' : ''}transparente.`,
      prioritiesTitle: 'Un resultado que se parece a usted',
      prioritiesLead: 'Un plan quirúrgico centrado en su seguridad, sus proporciones y unas expectativas realistas.',
      priorities: [
        { lead: 'La seguridad, primero:', body: 'análisis preoperatorios y valoración anestésica antes de cualquier cirugía.' },
        { lead: 'Plan personalizado:', body: 'una técnica elegida según su cuerpo y sus objetivos.' },
        { lead: 'Consulta honesta:', body: 'expectativas realistas comentadas en persona con el cirujano.' },
        { lead: 'Recuperación acompañada:', body: 'estancia hospitalaria y estancia en Estambul planificadas según su cicatrización.' },
      ],
      materialEyebrow: 'PROCEDIMIENTO PREVISTO',
      materialBody: (summary) => `${summary}. La técnica definitiva y la idoneidad las confirma el cirujano tras la consulta presencial.`,
      diagnosticsEyebrow: 'ANTES DE LA CIRUGÍA',
      diagnosticsValue: 'Consulta + análisis',
      diagnosticsBody: 'La idoneidad, la técnica y la estancia hospitalaria se confirman tras la consulta presencial, los análisis preoperatorios y la valoración anestésica.',
      protection: 'ninguna cirugía se realiza antes de comentar el plan con el cirujano y recibir su consentimiento por escrito. Cualquier cambio de alcance o procedimiento adicional se acuerda de antemano.',
      execution: 'el cirujano realiza personalmente la consulta y la intervención.',
      stagesTitle: 'Su recorrido quirúrgico',
      stagesEyebrow: '03 / SU RECORRIDO',
      stages: [
        { lead: 'Consulta', body: 'Consulta presencial con el cirujano y confirmación del plan.' },
        { lead: 'Análisis', body: 'Análisis preoperatorios y valoración anestésica.' },
        { lead: 'Cirugía', body: 'La intervención y su estancia hospitalaria, según el plan.' },
        { lead: 'Recuperación', body: 'Recuperación en Estambul durante la estancia recomendada.' },
      ],
      stagesNote: 'Cada paso se acuerda con usted de antemano; no se realiza nada irreversible antes de su consulta y su consentimiento por escrito.',
      refund: 'Si, tras la consulta presencial, la cirugía prevista no puede realizarse, la clínica retiene los gastos de alojamiento y traslados y devuelve el importe restante.',
    },
  },
  bariatricTitle: 'Paquete de cirugía bariátrica',
  cover: {
    city: 'ESTAMBUL',
    plan: 'PLAN PRELIMINAR',
    specialPrice: 'PRECIO ESPECIAL',
    packagePrice: 'PRECIO DEL PAQUETE',
    period: 'PERIODO DEL VIAJE',
    priceWithSavings: (final, savings, original) => `${final} (ahorro de ${savings} sobre ${original})`,
    assessment: 'PLAN PRELIMINAR · EVALUACIÓN CLÍNICA',
  },
  plan: {
    veneers: (n, emax) => (emax ? `${n} ${s(n, 'carilla cerámica', 'carillas cerámicas')} IPS e.max CAD` : `${n} ${s(n, 'carilla', 'carillas')}`),
    crowns: (n) => `${n} ${s(n, 'corona', 'coronas')}`,
    implants: (n) => `${n} ${s(n, 'implante', 'implantes')}`,
    bridges: (n) => `${n} ${s(n, 'puente', 'puentes')} de arcada completa`,
  },
  eyebrows: {
    priorities: '01 / SUS PRIORIDADES',
    consent: '01 / CONSENTIMIENTO INFORMADO',
    doctor: '02 / MÉDICO RESPONSABLE Y EJEMPLOS',
    surgeon: '02 / CIRUJANO Y EJEMPLOS',
    protocol: '03 / PROTOCOLO OFICIAL IVOCLAR',
    materials: '03 / MATERIALES PREVISTOS',
    procedures: '03 / DETALLE DE LOS PROCEDIMIENTOS',
    warranty: '04 / GARANTÍA Y DOCUMENTOS',
    package: '04 / PAQUETE Y DOCUMENTOS',
    reviews: (rating, count) => `VALORACIÓN ${rating} ★ GOOGLE · ${count} RESEÑAS`,
    logistics: (period) => `05 / LOGÍSTICA DEL VIAJE${period ? ` · ${period}` : ''}`,
    cost: '06 / DESGLOSE COMPLETO DE COSTES',
    booking: '06 / CONFIRMACIÓN DE RESERVA Y CANCELACIÓN',
  },
  consent: { title: 'Condiciones clínicas y aclaraciones importantes', protectionLead: 'Protección del paciente:', diagnosisTitle: 'Diagnóstico clínico y valoración del médico' },
  doctor: {
    title: (name) => `Gestión personal del tratamiento: ${name}`,
    titleTeam: 'Gestión personal del tratamiento por nuestro equipo médico',
    dossier: (name) => `${name} — Perfil y papel en el tratamiento`,
    team: 'Equipo médico de Duty Clinic',
    executionLead: 'Ejecución personal de las etapas:',
    educationLead: 'Formación:',
    specializationLead: 'Especialización:',
    experienceLead: 'Experiencia profesional:',
    roleLead: 'Papel en su tratamiento:',
    caption: 'Caso clínico ilustrativo de Duty Clinic (antes / después): no garantiza un resultado individual idéntico.',
    surgeonLead: 'Cirujano:',
    proceduresLead: 'Procedimientos:',
    hospitalLead: 'Estancia hospitalaria:',
    stayLead: 'Estancia recomendada:',
    pending: 'su coordinador lo confirmará',
  },
  protocol: {
    ivoclarTitle: 'Documentación de materiales Ivoclar IPS e.max',
    ivoclarHeaders: ['Producto Ivoclar', 'Tipo de cerámica', 'Indicaciones', 'Protocolo de cementado y preparación'],
    ivoclarRows: [
      ['Disilicato de litio (LS₂)', 'Carillas (plan principal), incrustaciones', 'Variolink Esthetic / SpeedCEM Plus; Monobond Etch & Prime (20 s + 40 s)'],
      ['Vitrocerámica de fluorapatita', 'Carillas, restauraciones estratificadas', 'Variolink Esthetic adhesivo; IPS Ceramic Etching Gel + Monobond Plus'],
      ['Óxido de circonio (ZrO₂)', 'Coronas y puentes', 'SpeedCEM Plus / ZirCAD Cement; arenado con Al₂O₃ (1–1,5 bar)'],
    ],
    noteLead: 'Aclaración importante:',
    ivoclarNote: (ref) => `IPS e.max CAD se indica como material previsto de forma preliminar hasta que el médico verifique la oclusión. La documentación oficial de Ivoclar (Ref. ${ref}) está disponible bajo petición; la clínica confirma la marca exacta y la trazabilidad antes de la fabricación.`,
    materialsTitle: (system) => `Materiales previstos: ${system}`,
    materialsTitleGeneric: 'Materiales previstos',
    materialsHeaders: ['Producto', 'Categoría', 'Función', 'Cantidad'],
    categories: { implant: 'Sistema de implantes', crown: 'Corona', veneer: 'Carilla', bridge: 'Puente de arcada completa', procedure: 'Procedimiento adicional' },
    purposes: {
      implant: 'Sustituir las raíces de los dientes perdidos',
      crown: 'Restaurar la forma y la función del diente',
      veneer: 'Corregir la forma y el tono de los dientes',
      bridge: 'Rehabilitación fija de toda la arcada',
      procedure: 'Según el plan del médico',
    },
    materialsNote: 'las marcas y los materiales se indican como previstos; la clínica confirma el producto exacto y su trazabilidad antes del tratamiento.',
    proceduresTitle: 'Sus procedimientos en detalle',
    proceduresHeaders: ['Procedimiento', 'Zona', 'Estancia hospitalaria', 'Estancia recomendada'],
    proceduresNote: 'la técnica definitiva y la idoneidad las confirma el cirujano tras la consulta presencial; las estancias indicadas son habituales y pueden variar.',
  },
  warranty: {
    title: (y) => `Garantía de ${y} años en carillas y licencia USHAŞ`,
    titleNoWarranty: 'Su paquete y la licencia USHAŞ',
    card: (y) => `Garantía de ${y} años en carillas`,
    coveredLead: (y) => `Qué cubre (${y} años):`,
    covered: 'defectos de los materiales, colocación o cementado incorrectos y una ejecución inadecuada del tratamiento.',
    exclusionsLead: 'Exclusiones:',
    exclusions: 'fuerza mayor, uso indebido, daños causados por acciones del paciente o incumplimiento de las indicaciones del médico.',
    issuanceLead: 'Emisión:',
    issuance: 'se entrega un certificado individual tras el tratamiento; las condiciones escritas completas se acuerdan antes de la reserva.',
    includedCard: 'Incluido en su paquete',
    treatmentLead: 'Tratamiento:',
    accommodationLead: 'Alojamiento:',
    transfersLead: 'Traslados:',
    transfersBody: 'aeropuerto — hotel — clínica',
    translatorLead: 'Intérprete:',
    translatorBody: 'incluido en cada visita',
    hospitalLead: 'Estancia hospitalaria:',
    licenseCard: (no) => `Licencia USHAŞ n.º ${no}`,
    registryLead: 'Registro estatal:',
    registry: (date) => `certificado emitido por el Ministerio de Sanidad de Turquía (USHAŞ) el ${date}.`,
    legalLead: 'Entidad jurídica:',
    statusLead: 'Estado:',
    status: (decree) => `acreditación oficial para el turismo médico internacional (Decreto n.º ${decree}, art. 2).`,
  },
  reviews: {
    title: 'Reseñas verificadas de pacientes en Google',
    tag: 'Reseña de Google',
    quotes: [
      'Una experiencia maravillosa en Duty Clinic. El doctor Umut y la gerente Umaima son verdaderos profesionales, muy atentos y cariñosos. Equipamiento moderno, limpieza impecable y un resultado excelente.',
      'Un servicio impecable desde la recogida en el aeropuerto hasta el final del tratamiento. El doctor Umut y la asistente Elisar explicaron cada paso con detalle, me apoyaron y me ayudaron a sentirme tranquilo.',
      'Una experiencia excepcional de restauración dental. El equipo es sumamente profesional y amable, la organización es de primer nivel y el doctor Umut hizo que mi sonrisa fuera lo más natural posible.',
    ],
    source: (rating, count) => `Fuente: perfil oficial de Google de Duty Clinic Istanbul (valoración de ${rating} ★ basada en ${count} reseñas verificadas de pacientes).`,
  },
  logistics: {
    title: 'Alojamiento y traslados en Estambul',
    hotelEyebrow: (period) => `HOTEL DEL PAQUETE${period ? ` · ${period}` : ''}`,
    accommodationLead: (nights) => `Alojamiento (${nights}):`,
    accommodationPriced: (calc, total) => `${calc} = ${total}, incluido en el paquete.`,
    accommodationIncluded: 'incluido en el paquete.',
    visit: (n) => `Visita ${n}`,
    transfersLead: 'Traslados del paquete:',
    transfersPriced: (amount) => `ruta aeropuerto — hotel — clínica (${amount} incluidos en el paquete).`,
    transfersIncluded: 'ruta aeropuerto — hotel — clínica, incluida en el paquete.',
    periodLead: 'Periodo previsto:',
    period: (period) => `${period}; las fechas exactas se confirman al reservar.`,
    periodTbd: 'las fechas exactas se acuerdan con su coordinador al reservar.',
    noHotel: 'Alojamiento bajo petición',
    noHotelBody: 'El alojamiento no está incluido en esta propuesta; su coordinador puede organizarlo.',
  },
  cost: {
    title: (festive) => (festive ? 'Composición y precio del paquete festivo' : 'Composición y precio del paquete'),
    headers: ['Servicio', 'Cálculo', 'Coste'],
    mockup: 'Mock-up físico',
    mockupCalc: 'Prueba previa antes de la preparación',
    mockupIncluded: 'Incluido',
    included: 'Incluido',
    original: 'Precio original',
    total: 'Total',
    tbd: 'Precio por confirmar',
    captionMockup: 'El mock-up está incluido en el paquete; no se cobra por separado (se indica sin reparto artificial del precio).',
    caption: 'El alcance y el precio definitivos se confirman tras la consulta presencial.',
    packagePrice: 'PRECIO DEL PAQUETE',
    savings: (amount) => `Ahorro de ${amount} respecto al precio original`,
    deposit: (final, deposit) => `El precio de ${final} se mantiene al confirmar la reserva con un depósito desde ${deposit} o presentando el billete de avión.`,
    noDeposit: (final) => `El precio de ${final} se confirma por escrito al reservar.`,
    hotelAt: (name) => `Alojamiento en ${name}`,
    transfers: 'Traslados',
    transfersCalc: 'Aeropuerto — hotel — clínica',
    prosthesis: 'Prótesis dental',
    flight: 'Billete de avión',
    surgery: 'Cirugía',
    visitSuffix: (n) => ` (visita ${n})`,
    paymentSchedule: 'Pago por visita',
  },
  booking: {
    title: 'Condiciones de reserva transparentes',
    cards: ['01 · Bloqueo del precio', '02 · Política de reembolso', '03 · Confirmación por escrito'],
    priceLock: (final, deposit, festive) => `Para mantener el precio ${festive ? 'de la oferta ' : ''}de ${final}, la reserva se confirma con un depósito desde ${deposit} o presentando el billete de avión.`,
    priceLockNoDeposit: (final) => `El precio de ${final} se mantiene una vez confirmada su reserva por escrito.`,
    confirmation: (period, warranty, deposit) =>
      `Los importes exactos retenidos, las fechas del viaje${period ? ` (${period})` : ''} y las condiciones escritas completas${warranty ? ' de la garantía' : ''} los confirma la administración antes ${deposit ? 'del pago del depósito' : 'de la reserva'}.`,
    regards: (name) => `Atentamente, ${name} | Duty Clinic Istanbul`,
    preliminary: (period) => (period ? `Propuesta preliminar (${period})` : 'Propuesta preliminar'),
    notes: 'Notas del coordinador',
  },
};

// ---------------------------------------------------------------------------------------
// Arabic (right to left; Western digits, like the app's other Arabic PDFs)
// ---------------------------------------------------------------------------------------

const AR: EditorialLabels = {
  quotes: ['«', '»'],
  offers: {
    personal: { badge: 'عرض مخصص لك', priceCard: 'سعرك الخاص', discountRow: 'خصم شخصي' },
    special: { badge: 'عرض خاص', priceCard: 'سعر العرض الخاص', discountRow: 'خصم العرض الخاص' },
    holiday: { badge: 'عرض الأعياد', priceCard: 'سعر عرض الأعياد', discountRow: 'خصم خاص بالأعياد' },
    christmas: { badge: 'عرض عيد الميلاد', priceCard: 'سعر عرض عيد الميلاد', discountRow: 'خصم خاص بعيد الميلاد' },
    limited: { badge: 'عرض لفترة محدودة', priceCard: 'سعر العرض المحدود', discountRow: 'خصم لفترة محدودة' },
    earlyBooking: { badge: 'عرض الحجز المبكر', priceCard: 'سعر الحجز المبكر', discountRow: 'خصم الحجز المبكر' },
    referral: { badge: 'عرض الأصدقاء والعائلة', priceCard: 'سعر الأصدقاء والعائلة', discountRow: 'خصم الأصدقاء والعائلة' },
    loyalty: { badge: 'عرض المرضى الدائمين', priceCard: 'سعرك كمريض دائم', discountRow: 'خصم الوفاء' },
    newYear: { badge: 'عرض رأس السنة', priceCard: 'سعر عرض رأس السنة', discountRow: 'خصم خاص برأس السنة' },
    eid: { badge: 'عرض العيد', priceCard: 'سعر عرض العيد', discountRow: 'خصم خاص بالعيد' },
    summer: { badge: 'عرض الصيف', priceCard: 'سعر عرض الصيف', discountRow: 'خصم الصيف' },
    blackFriday: { badge: 'عرض الجمعة البيضاء', priceCard: 'سعر الجمعة البيضاء', discountRow: 'خصم الجمعة البيضاء' },
  },
  variants: {
    aesthetic: {
      title: 'باقة الترميم التجميلي للأسنان',
      titleAlt: 'باقة الترميم التجميلي للأسنان',
      subtitle: (festive) => `ابتسامة طبيعية. نهج لطيف. أولوية الحفاظ على المينا وحساب شفاف${festive ? ' بأسعار العرض' : ''}.`,
      prioritiesTitle: 'ابتسامة تبقى لك',
      prioritiesLead: 'تفتيح لطيف وتصحيح للشكل دون حجم زائد أو مظهر «الأسنان المتطابقة».',
      priorities: [
        { lead: 'الحفاظ على المينا:', body: 'دون تحضير أو بتحضير بسيط حسب الحاجة السريرية.' },
        { lead: 'نِسَب طبيعية:', body: 'لون طبيعي دون بياض مبالغ فيه.' },
        { lead: 'تشخيص دقيق:', body: 'تقييم المينا واللثة والحساسية والإطباق.' },
        { lead: 'لا تيجان غير ضرورية:', body: 'لا برد للأسنان السليمة دون دواعٍ سريرية.' },
      ],
      materialEyebrow: 'المادة المخططة',
      materialBody: (summary) => `${summary}. يؤكد الطبيب المعالج الاختيار النهائي للمادة بعد تقييم الإطباق ووضعية الفكين.`,
      diagnosticsEyebrow: 'التشخيص الحضوري',
      diagnosticsValue: '0.2–0.3 mm / No-prep',
      diagnosticsBody: 'يُحدَّد عدد القشور ودواعي الاستعمال وإمكانية التحضير البسيط بعد فحص حضوري للمينا واللثة والحساسية والإطباق.',
      protection: 'لا يبدأ أي تحضير غير قابل للعكس للأسنان قبل مناقشة خطة العلاج والحصول على موافقتك. ويُتفق مسبقًا على أي تغيير في نطاق العلاج أو إجراءات إضافية.',
      execution: 'يتولى الطبيب بنفسه تحضير الأسنان وتجربة نموذج الابتسامة (mock-up) والتثبيت النهائي للقشور.',
      stagesTitle: 'نموذج MOCK-UP فعلي قبل أي تحضير',
      stagesEyebrow: '03 / تجربة الابتسامة (مشمولة في الباقة)',
      stages: [
        { lead: 'تصميم الشكل', body: 'إعداد نموذج أولي لشكل أسنانك المستقبلية ونِسَبها.' },
        { lead: 'تجربة فعلية', body: 'يجري الطبيب تجربة داخل الفم قبل أي برد للأسنان.' },
        { lead: 'ضبط التفاصيل', body: 'تُناقَش كل التعديلات معك قبل المراحل غير القابلة للعكس.' },
        { lead: 'دون تكلفة إضافية', body: 'نموذج الابتسامة مشمول في الباقة ولا تُحتسب له تكلفة منفصلة.' },
      ],
      stagesNote: 'يتيح لك النموذج الفعلي تقييم الشكل والنِّسَب المتوقعة لابتسامتك قبل بدء التحضير وقبل الانتقال إلى مراحل العلاج غير القابلة للعكس.',
      refund: 'إذا عدلت عن العلاج بعد الفحص لتعذّر التحضير البسيط، تحتفظ العيادة بتكاليف الإقامة والتنقلات وتُعيد المبلغ المتبقي.',
    },
    restorative: {
      title: 'باقة زراعة الأسنان وإعادة التأهيل',
      titleAlt: 'باقة ترميم الأسنان',
      subtitle: (festive) => `إطباق ثابت. مظهر طبيعي. مواد معتمدة وحساب شفاف${festive ? ' بأسعار العرض' : ''}.`,
      prioritiesTitle: 'ابتسامة ثابتة وطبيعية',
      prioritiesLead: 'خطة علاج مبنية على عظمك ولثتك وإطباقك، لا على نموذج جاهز.',
      priorities: [
        { lead: 'تشخيص شامل:', body: 'تقييم العظم واللثة والإطباق بالأشعة السينية / الأشعة المقطعية ثلاثية الأبعاد قبل العلاج.' },
        { lead: 'مواد معتمدة:', body: 'أنظمة زرعات وتيجان من علامات تجارية موثقة المنشأ.' },
        { lead: 'الحفاظ على الأنسجة:', body: 'تطعيم العظم أو رفع الجيب الأنفي فقط عند الحاجة السريرية.' },
        { lead: 'نتيجة طبيعية:', body: 'شكل التيجان ولونها مطابقان لوجهك وابتسامتك.' },
      ],
      materialEyebrow: 'النظام المخطط',
      materialBody: (summary) => `${summary}. يؤكد الطبيب المعالج الاختيار النهائي للنظام والمواد بعد الفحص والتصوير.`,
      diagnosticsEyebrow: 'التشخيص الحضوري',
      diagnosticsValue: 'أشعة سينية / CT ثلاثية الأبعاد',
      diagnosticsBody: 'يُحدَّد عدد الزرعات والتيجان والحاجة إلى تطعيم العظم والمدة الزمنية بعد الفحص الحضوري والتصوير.',
      protection: 'لا تبدأ أي مرحلة جراحية أو أي تحضير غير قابل للعكس للأسنان قبل مناقشة خطة العلاج والحصول على موافقتك. ويُتفق مسبقًا على أي تغيير في نطاق العلاج أو إجراءات إضافية.',
      execution: 'يتولى الطبيب بنفسه الفحص وتخطيط العلاج والمراحل السريرية الأساسية.',
      stagesTitle: 'علاجك خطوة بخطوة',
      stagesEyebrow: '03 / مراحل العلاج',
      stages: [
        { lead: 'الفحص والتصوير', body: 'فحص حضوري وأشعة سينية / مقطعية وخطة علاج نهائية.' },
        { lead: 'العلاج', body: 'زرع الغرسات و / أو تحضير الأسنان وفق الخطة.' },
        { lead: 'الالتئام', body: 'وقت لالتئام العظم واللثة، مع أسنان مؤقتة إن كانت ضمن الخطة.' },
        { lead: 'الترميم النهائي', body: 'تركيب التيجان أو الجسر النهائي وضبطه.' },
      ],
      stagesNote: 'تعتمد المدة بين المراحل على الالتئام ويؤكدها الطبيب؛ وتُناقَش كل مرحلة معك قبل بدئها.',
      refund: 'إذا تعذّر إجراء العلاج المخطط بعد الفحص الحضوري، تحتفظ العيادة بتكاليف الإقامة والتنقلات وتُعيد المبلغ المتبقي.',
    },
    plastic: {
      title: 'باقة الجراحة التجميلية',
      titleAlt: 'باقة الجراحة التجميلية',
      subtitle: (festive) => `نتيجة طبيعية. السلامة أولًا. استشارة صادقة وحساب شفاف${festive ? ' بأسعار العرض' : ''}.`,
      prioritiesTitle: 'نتيجة تشبهك',
      prioritiesLead: 'خطة جراحية محورها سلامتك ونِسَب جسمك وتوقعات واقعية.',
      priorities: [
        { lead: 'السلامة أولًا:', body: 'تحاليل ما قبل الجراحة وتقييم التخدير قبل أي عملية.' },
        { lead: 'خطة شخصية:', body: 'تُختار التقنية بحسب جسمك وأهدافك.' },
        { lead: 'استشارة صادقة:', body: 'مناقشة التوقعات الواقعية وجهًا لوجه مع الجراح.' },
        { lead: 'تعافٍ مرافَق:', body: 'تُخطَّط الإقامة في المستشفى وفي إسطنبول بحسب مرحلة التعافي.' },
      ],
      materialEyebrow: 'العملية المخططة',
      materialBody: (summary) => `${summary}. يؤكد الجراح التقنية النهائية ومدى الملاءمة بعد الاستشارة الحضورية.`,
      diagnosticsEyebrow: 'قبل الجراحة',
      diagnosticsValue: 'استشارة + تحاليل',
      diagnosticsBody: 'تُؤكَّد الملاءمة والتقنية ومدة الإقامة في المستشفى بعد الاستشارة الحضورية وتحاليل ما قبل الجراحة وتقييم التخدير.',
      protection: 'لا تُجرى أي عملية قبل مناقشة الخطة مع الجراح والحصول على موافقتك الخطية. ويُتفق مسبقًا على أي تغيير في نطاق العلاج أو إجراءات إضافية.',
      execution: 'يتولى الجراح بنفسه الاستشارة وإجراء العملية.',
      stagesTitle: 'رحلتك الجراحية',
      stagesEyebrow: '03 / رحلتك',
      stages: [
        { lead: 'الاستشارة', body: 'استشارة حضورية مع الجراح واعتماد الخطة.' },
        { lead: 'التحاليل', body: 'تحاليل ما قبل الجراحة وتقييم التخدير.' },
        { lead: 'الجراحة', body: 'العملية والإقامة في المستشفى وفق الخطة.' },
        { lead: 'التعافي', body: 'التعافي في إسطنبول خلال مدة الإقامة الموصى بها.' },
      ],
      stagesNote: 'يُتفق معك مسبقًا على كل خطوة؛ ولا يحدث أي إجراء غير قابل للعكس قبل الاستشارة وموافقتك الخطية.',
      refund: 'إذا تعذّر إجراء العملية المخططة بعد الاستشارة الحضورية، تحتفظ العيادة بتكاليف الإقامة والتنقلات وتُعيد المبلغ المتبقي.',
    },
  },
  bariatricTitle: 'باقة جراحة السمنة',
  cover: {
    city: 'إسطنبول',
    plan: 'الخطة الأولية',
    specialPrice: 'سعر خاص',
    packagePrice: 'سعر الباقة',
    period: 'فترة الرحلة',
    priceWithSavings: (final, savings, original) => `${final} (توفير ${savings} من ${original})`,
    assessment: 'الخطة المبدئية · التقييم السريري',
  },
  plan: {
    veneers: (n, emax) => (emax ? `${arabicCount(n, AR_CERAMIC_VENEERS)} IPS e.max CAD` : arabicCount(n, AR_VENEERS)),
    crowns: (n) => arabicCount(n, AR_CROWNS),
    implants: (n) => arabicCount(n, AR_IMPLANTS),
    bridges: (n) => arabicCount(n, AR_BRIDGES),
  },
  eyebrows: {
    priorities: '01 / أولوياتك',
    consent: '01 / الموافقة المستنيرة',
    doctor: '02 / الطبيب المسؤول وأمثلة',
    surgeon: '02 / الجراح وأمثلة',
    protocol: '03 / بروتوكول Ivoclar الرسمي',
    materials: '03 / المواد المخططة',
    procedures: '03 / تفاصيل العمليات',
    warranty: '04 / الضمان والوثائق',
    package: '04 / الباقة والوثائق',
    reviews: (rating, count) => `التقييم ${rating} ★ Google · ${count} مراجعة`,
    logistics: (period) => `05 / ترتيبات الرحلة${period ? ` · ${period}` : ''}`,
    cost: '06 / التفصيل الكامل للتكلفة',
    booking: '06 / تأكيد الحجز والإلغاء',
  },
  consent: { title: 'الشروط السريرية وتوضيحات مهمة', protectionLead: 'حماية المريض:', diagnosisTitle: 'التشخيص السريري وتقييم الطبيب' },
  doctor: {
    title: (name) => `متابعة شخصية للعلاج: ${name}`,
    titleTeam: 'متابعة شخصية للعلاج من فريقنا الطبي',
    dossier: (name) => `${name} — الملف المهني والدور في العلاج`,
    team: 'الفريق الطبي في Duty Clinic',
    executionLead: 'تنفيذ المراحل شخصيًا:',
    educationLead: 'التعليم:',
    specializationLead: 'التخصص:',
    experienceLead: 'الخبرة المهنية:',
    roleLead: 'دوره في علاجك:',
    caption: 'حالة سريرية توضيحية من Duty Clinic (قبل / بعد) — لا تضمن نتيجة فردية مطابقة.',
    surgeonLead: 'الجراح:',
    proceduresLead: 'العمليات:',
    hospitalLead: 'الإقامة في المستشفى:',
    stayLead: 'مدة الإقامة الموصى بها:',
    pending: 'سيؤكده المنسق',
  },
  protocol: {
    ivoclarTitle: 'وثائق مواد Ivoclar IPS e.max',
    ivoclarHeaders: ['منتج Ivoclar', 'نوع الخزف', 'دواعي الاستعمال', 'بروتوكول التثبيت والتحضير'],
    ivoclarRows: [
      ['ثنائي سيليكات الليثيوم (LS₂)', 'قشور (الخطة الأساسية)، حشوات Inlay', 'Variolink Esthetic / SpeedCEM Plus؛ Monobond Etch & Prime (20 ث + 40 ث)'],
      ['خزف زجاجي بالفلوروأباتيت', 'قشور، ترميمات طبقية', 'Variolink Esthetic اللاصق؛ IPS Ceramic Etching Gel + Monobond Plus'],
      ['أكسيد الزركونيوم (ZrO₂)', 'تيجان وجسور', 'SpeedCEM Plus / ZirCAD Cement؛ سفع بـ Al₂O₃ (1–1.5 بار)'],
    ],
    noteLead: 'توضيح مهم:',
    ivoclarNote: (ref) => `تُذكر مادة IPS e.max CAD كمادة مخططة مبدئيًا إلى أن يتحقق الطبيب من الإطباق. الوثائق الرسمية لشركة Ivoclar (Ref. ${ref}) متاحة عند الطلب، وتؤكد العيادة العلامة التجارية الدقيقة وإمكانية التتبع قبل التصنيع.`,
    materialsTitle: (system) => `المواد المخططة: ${system}`,
    materialsTitleGeneric: 'المواد المخططة',
    materialsHeaders: ['المنتج', 'الفئة', 'الغرض', 'الكمية'],
    categories: { implant: 'نظام زرعات', crown: 'تاج', veneer: 'قشرة', bridge: 'جسر كامل للفك', procedure: 'إجراء إضافي' },
    purposes: {
      implant: 'تعويض جذور الأسنان المفقودة',
      crown: 'استعادة شكل السن ووظيفته',
      veneer: 'تصحيح شكل الأسنان ولونها',
      bridge: 'ترميم ثابت للفك كاملًا',
      procedure: 'وفق خطة الطبيب',
    },
    materialsNote: 'العلامات التجارية والمواد مذكورة كما هو مخطط؛ وتؤكد العيادة المنتج الدقيق وإمكانية تتبعه قبل العلاج.',
    proceduresTitle: 'تفاصيل عملياتك',
    proceduresHeaders: ['العملية', 'المنطقة', 'الإقامة في المستشفى', 'مدة الإقامة الموصى بها'],
    proceduresNote: 'يؤكد الجراح التقنية النهائية ومدى الملاءمة بعد الاستشارة الحضورية؛ والمدد المذكورة معتادة وقد تتغير.',
  },
  warranty: {
    title: (y) => `ضمان ${y} عامًا على القشور وترخيص USHAŞ`,
    titleNoWarranty: 'باقتك وترخيص USHAŞ',
    card: (y) => `ضمان ${y} عامًا على القشور`,
    coveredLead: (y) => `ما يشمله الضمان (${y} عامًا):`,
    covered: 'عيوب المواد، والتركيب أو التثبيت غير الصحيح، والتنفيذ غير السليم للعلاج.',
    exclusionsLead: 'الاستثناءات:',
    exclusions: 'القوة القاهرة، والاستخدام غير السليم، والأضرار الناتجة عن تصرفات المريض أو عدم الالتزام بتوصيات الطبيب.',
    issuanceLead: 'الإصدار:',
    issuance: 'تُسلَّم شهادة فردية بعد العلاج، ويُتفق على الشروط المكتوبة الكاملة قبل الحجز.',
    includedCard: 'ما تشمله باقتك',
    treatmentLead: 'العلاج:',
    accommodationLead: 'الإقامة:',
    transfersLead: 'التنقلات:',
    transfersBody: 'المطار — الفندق — العيادة',
    translatorLead: 'المترجم:',
    translatorBody: 'مشمول في كل زيارة',
    hospitalLead: 'الإقامة في المستشفى:',
    licenseCard: (no) => `ترخيص USHAŞ رقم ${no}`,
    registryLead: 'السجل الرسمي:',
    registry: (date) => `شهادة صادرة عن وزارة الصحة التركية (USHAŞ) بتاريخ ${date}.`,
    legalLead: 'الكيان القانوني:',
    statusLead: 'الحالة:',
    status: (decree) => `اعتماد رسمي للسياحة العلاجية الدولية (المرسوم رقم ${decree}، المادة 2).`,
  },
  reviews: {
    title: 'مراجعات موثقة للمرضى على Google',
    tag: 'مراجعة Google',
    quotes: [
      'تجربة رائعة في Duty Clinic. الدكتور أوموت والمديرة أميمة محترفان حقًا، يتحليان بالاهتمام والرعاية. معدات حديثة ونظافة مثالية ونتيجة ممتازة.',
      'خدمة لا تشوبها شائبة من الاستقبال في المطار حتى نهاية العلاج. شرح الدكتور أوموت والمساعدة إليسار كل خطوة بالتفصيل، وقدّما لي الدعم وساعداني على الشعور بالطمأنينة.',
      'تجربة استثنائية في ترميم الأسنان. الفريق محترف وودود للغاية، والتنظيم على أعلى مستوى، وجعل الدكتور أوموت ابتسامتي طبيعية إلى أقصى حد.',
    ],
    source: (rating, count) => `المصدر: الصفحة الرسمية لـ Duty Clinic Istanbul على Google (تقييم ${rating} ★ استنادًا إلى ${count} مراجعة موثقة من المرضى).`,
  },
  logistics: {
    title: 'الإقامة والتنقلات في إسطنبول',
    hotelEyebrow: (period) => `فندق الباقة${period ? ` · ${period}` : ''}`,
    accommodationLead: (nights) => `الإقامة (${nights}):`,
    accommodationPriced: (calc, total) => `${calc} = ${total}، مشمولة في الباقة.`,
    accommodationIncluded: 'مشمولة في الباقة.',
    visit: (n) => `الزيارة ${n}`,
    transfersLead: 'تنقلات الباقة:',
    transfersPriced: (amount) => `مسار المطار — الفندق — العيادة (${amount} ضمن الباقة).`,
    transfersIncluded: 'مسار المطار — الفندق — العيادة، مشمول في الباقة.',
    periodLead: 'الفترة المخططة:',
    period: (period) => `${period}؛ تُؤكَّد التواريخ الدقيقة عند الحجز.`,
    periodTbd: 'يُتفق على التواريخ الدقيقة مع المنسق عند الحجز.',
    noHotel: 'الإقامة عند الطلب',
    noHotelBody: 'الإقامة غير مشمولة في هذا العرض، ويمكن للمنسق ترتيبها.',
  },
  cost: {
    title: (festive) => (festive ? 'مكونات باقة العرض وتكلفتها' : 'مكونات الباقة وتكلفتها'),
    headers: ['الخدمة', 'الحساب', 'التكلفة'],
    mockup: 'نموذج mock-up فعلي',
    mockupCalc: 'تجربة مسبقة قبل التحضير',
    mockupIncluded: 'مشمول',
    included: 'مشمول',
    original: 'السعر الأصلي',
    total: 'الإجمالي',
    tbd: 'السعر قيد التأكيد',
    captionMockup: 'نموذج الابتسامة مشمول في الباقة ولا تُحتسب له تكلفة منفصلة (مذكور دون توزيع مصطنع للسعر).',
    caption: 'يُؤكَّد النطاق والسعر النهائيان بعد الاستشارة الحضورية.',
    packagePrice: 'سعر الباقة',
    savings: (amount) => `توفير ${amount} مقارنة بالسعر الأصلي`,
    deposit: (final, deposit) => `يُثبَّت سعر ${final} عند تأكيد الحجز بعربون ابتداءً من ${deposit} أو بتقديم تذكرة الطيران.`,
    noDeposit: (final) => `يُؤكَّد سعر ${final} كتابيًا عند الحجز.`,
    hotelAt: (name) => `الإقامة في ${name}`,
    transfers: 'التنقلات',
    transfersCalc: 'المطار — الفندق — العيادة',
    prosthesis: 'تركيبة الأسنان',
    flight: 'تذكرة الطيران',
    surgery: 'الجراحة',
    visitSuffix: (n) => ` (الزيارة ${n})`,
    paymentSchedule: 'الدفع حسب الزيارة',
  },
  booking: {
    title: 'شروط حجز شفافة',
    cards: ['01 · تثبيت السعر', '02 · سياسة الاسترداد', '03 · التأكيد الكتابي'],
    priceLock: (final, deposit, festive) => `للحفاظ على ${festive ? 'سعر العرض' : 'السعر'} البالغ ${final}، يُؤكَّد الحجز بعربون ابتداءً من ${deposit} أو بتقديم تذكرة الطيران.`,
    priceLockNoDeposit: (final) => `يُثبَّت سعر ${final} بعد تأكيد حجزك كتابيًا.`,
    confirmation: (period, warranty, deposit) =>
      `تؤكد الإدارة المبالغ المقتطعة بدقة وتواريخ الرحلة${period ? ` (${period})` : ''} والشروط المكتوبة الكاملة${warranty ? ' للضمان' : ''} قبل ${deposit ? 'دفع العربون' : 'الحجز'}.`,
    regards: (name) => `مع أطيب التحيات، ${name} | Duty Clinic Istanbul`,
    preliminary: (period) => (period ? `عرض مبدئي (${period})` : 'عرض مبدئي'),
    notes: 'ملاحظات المنسق',
  },
};

export const EDITORIAL_LABELS: Record<QuotationLanguage, EditorialLabels> = {
  English: EN,
  Russian: RU,
  French: FR,
  Italian: IT,
  Spanish: ES,
  Arabic: AR,
};

export function getEditorialLabels(language: QuotationLanguage): EditorialLabels {
  return EDITORIAL_LABELS[language] ?? EN;
}
