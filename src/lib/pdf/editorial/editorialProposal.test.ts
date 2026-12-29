import { describe, expect, it } from 'vitest';
import { createInitialState, type WizardState } from '../../../types/wizard';
import { createOptionInput } from '../../pricing/engine';
import { buildQuotationPdfData } from '../../pricing/buildQuotationPdfData';
import { DOCTORS, toEditorialDoctor } from '../../../data/doctors';
import { QUOTATION_LANGUAGES, type QuotationLanguage } from '../types';
import type { PlasticPremiumInput } from '../plastic/generatePlasticPremiumPdf';
import type { PlasticSurgeryItem } from '../../../data/plasticSurgery';
import { editorialFromDental, editorialFromPlastic, formatEditorialMoney } from './buildEditorialProposal';
import { generateEditorialProposalHtml } from './generateEditorialProposalPdf';
import { DEFAULT_EDITORIAL_SETTINGS, type EditorialSettings } from './types';
import { EDITORIAL_LOGO } from './clinicFacts';
import { defaultDentalCases, dentalHeroPhoto } from '../../../data/clinicPhotos';

const NBSP = ' ';
const UMUT = DOCTORS.find((doctor) => doctor.name === 'Dr. Umut Yağız')!;

/** The clinic's reference proposal: 20 veneers × €170, 7 nights × €65, €140 transfers,
 *  priced at €3 600 instead of €3 995 (a visit override), one visit. */
function referenceState(language: QuotationLanguage = 'Russian', overrides: Partial<WizardState> = {}): WizardState {
  const base = createInitialState();
  const option = createOptionInput('option-1', 'Option 1');
  option.veneer = { itemId: 'veneers', count: 20, markupPercent: 0, finalUnitPriceOverride: 170 };
  option.visits = 1;
  option.visit2 = null;
  option.visit1 = {
    hotel: { hotelId: 'ottomans-life-deluxe', roomType: 'single', nights: 7, nightlyPriceOverride: 65 },
    transfer: { selectedUsd: 150, finalPriceOverride: 140 },
    prosthesis: { selectedUsd: 0, finalPriceOverride: null },
    overrideTotal: 3600,
  };
  return {
    ...base,
    patient: { name: 'Anna Petrova', arabicName: '', country: 'Germany', language },
    options: [option],
    // fxRate 1 keeps the reference numbers exact (hotel/transfer convert from USD at fxRate).
    display: { ...base.display, currency: 'EUR', fxRate: 1, fxRateEdited: true },
    ...overrides,
  };
}

const HOLIDAY: EditorialSettings = {
  ...DEFAULT_EDITORIAL_SETTINGS,
  offerType: 'holiday',
  travelPeriod: 'начало февраля 2027',
  deposit: 450,
  emaxMaterial: true,
};
const ELVIN = DOCTORS.find((doctor) => doctor.name === 'Dr. Dt. Elvin Guliyev')!;

function dentalHtml(language: QuotationLanguage, settings: EditorialSettings = HOLIDAY, state = referenceState(language), lead = UMUT) {
  const proposal = editorialFromDental(buildQuotationPdfData(state), {
    settings,
    doctor: toEditorialDoctor(lead, language),
    caseImages: [],
    hotelImages: [],
    coordinatorName: 'Alexander',
  });
  const raw = generateEditorialProposalHtml(proposal);
  // Number ranges carry word joiners (no line break inside "2012–2018"); compare without them.
  return { proposal, html: raw.replace(/\u2060/g, ''), raw };
}

/** 6 Straumann implants + 12 e.max crowns, otherwise the reference case. */
function implantState(language: QuotationLanguage): WizardState {
  const state = referenceState(language);
  const option = { ...state.options[0], implant: { itemId: 'straumann', count: 6, markupPercent: 0, finalUnitPriceOverride: null }, crown: { itemId: 'emax', count: 12, markupPercent: 0, finalUnitPriceOverride: null }, veneer: { itemId: null, count: 0, markupPercent: 0, finalUnitPriceOverride: null } };
  return { ...state, options: [option] };
}

const slideCount = (html: string) => (html.match(/<section class="slide/g) ?? []).length;

describe('editorial proposal — the clinic reference (Russian)', () => {
  const { proposal, html } = dentalHtml('Russian');

  it('reads prices straight from the engine: €3 600 final, €3 995 original, €395 saved', () => {
    expect(proposal.price).toEqual({ final: `€3${NBSP}600`, original: `€3${NBSP}995`, savings: `€395`, percent: null, deposit: `€450` });
    expect(proposal.variant).toBe('aesthetic');
  });

  it('renders exactly 11 widescreen slides', () => {
    expect(slideCount(html)).toBe(11);
    expect(html).toContain('@page { size: 338.67mm 190.5mm; margin: 0; }');
    expect(html).not.toContain('Image Sources');
  });

  it('uses the reference wording', () => {
    for (const phrase of [
      'ПРАЗДНИЧНОЕ ПРЕДЛОЖЕНИЕ',
      'Пакет эстетической реставрации зубов',
      'прозрачный праздничный расчёт',
      '20 керамических виниров IPS e.max CAD',
      'Улыбка, которая остаётся вашей',
      '01 / ВАШИ ПРИОРИТЕТЫ',
      'Клинические условия и важные уточнения',
      'Личное ведение лечения: Dr. Umut Yağız',
      'Стамбульский университет, стоматологический факультет (2012–2018)',
      'Документация материалов Ivoclar IPS e.max',
      'Физический MOCK-UP до любой препаровки',
      'Гарантия 15 лет на виниры и лицензия USHAŞ',
      'Лицензия USHAŞ № AK-1355',
      'Подтверждённые отзывы пациентов Google',
      'Проживание и трансферы в Стамбуле',
      "Ottoman&#039;s Life Hotel Deluxe",
      'Состав и стоимость праздничного пакета',
      'Первоначальная стоимость',
      'Прозрачные условия бронирования',
      'С уважением, Alexander | Duty Clinic Istanbul',
    ]) {
      expect(html, phrase).toContain(phrase);
    }
  });

  it('prints the hotel and transfer lines from the engine', () => {
    expect(html).toContain(`7 ночей × €65 = €455 включено в состав пакета.`);
    expect(html).toContain('€140 в составе пакета');
    expect(html).toContain('<s><bdi dir="ltr">€3' + NBSP + '995</bdi></s>');
    expect(html).toContain('− €395');
  });

  it('picks the clinic’s own veneer case and hero smile when nothing was chosen', () => {
    expect(proposal.caseImages).toEqual(defaultDentalCases('veneers'));
    expect(proposal.hotelImages).toEqual(['/assets/hotels/ottoman-s-life-hotel-deluxe.jpg']); // Ottoman's Life, from the bundled photos
    expect(proposal.caseImages[0]).toMatch(/^\/assets\/marketing\/dental\/smile-makeover\//);
    expect(html).toContain(proposal.caseImages[0]);
    expect(proposal.heroImage).toEqual({ src: dentalHeroPhoto('veneers'), focus: 'cover' });
  });

  it('prints the official logo on the cover and the last slide, a signature on slides 02–10, and the doctor’s portrait', () => {
    expect(html.split(`<img class="logo`).length - 1).toBe(2);
    expect(html).toContain(`url("${EDITORIAL_LOGO}")`); // the one-colour logo (signature, price card)
    const slides = html.split('<section class="slide').slice(1);
    expect(slides.map((slide) => slide.includes('class="slide-mark"'))).toEqual([false, ...Array(9).fill(true), false]);
    expect(slides[9]).toMatch(/<div class="price-card">\s*<div class="logo-mask"/);
    expect(html).toContain('/assets/doctors/dr-umut-yagiz.jpg');
    expect(html).toContain('Стоматолог-эстетист и ортопед');
  });
});

describe('editorial proposal — payment by visit', () => {
  it('prints the engine-calculated amount for each visit and tags treatment rows to the correct visit', () => {
    const state = createInitialState();
    const option = createOptionInput('visit-payments', 'Implant treatment');
    option.visits = 1; // stale/manual value must not override the implant-led workflow
    option.implant = { itemId: null, count: 2, markupPercent: 0, finalUnitPriceOverride: 500 };
    option.crown = { itemId: null, count: 4, markupPercent: 0, finalUnitPriceOverride: 100 };
    option.bridge = { itemId: null, count: 1, markupPercent: 0, finalUnitPriceOverride: 200 };
    option.procedures = [
      { procedureId: 'sinus-1', quantity: 1, finalUnitPriceOverride: 300 },
      { procedureId: 'bone-graft', quantity: 1, finalUnitPriceOverride: 150 },
      { procedureId: 'surgical-extraction', quantity: 1, finalUnitPriceOverride: 125 },
    ];
    option.visit1.transfer = { selectedUsd: 0, selectedEur: 0, finalPriceOverride: 0 };
    option.visit2!.transfer = { selectedUsd: 0, selectedEur: 0, finalPriceOverride: 0 };
    state.patient = { name: 'Test Patient', arabicName: '', country: 'Germany', language: 'English' };
    state.options = [option];
    state.display = { ...state.display, currency: 'EUR', fxRate: 1, fxRateEdited: true };
    const proposal = editorialFromDental(buildQuotationPdfData(state), {
      settings: DEFAULT_EDITORIAL_SETTINGS, doctor: null, caseImages: [], hotelImages: [], coordinatorName: 'Alexander',
    });
    const html = generateEditorialProposalHtml(proposal);
    expect(proposal.paymentSchedule).toEqual([{ visit: 1, amount: '€1,575' }, { visit: 2, amount: '€600' }]);
    expect(proposal.price.final).toBe('€2,175');
    expect(proposal.lines.find((line) => line.kind === 'implants')?.visit).toBe(1);
    expect(proposal.lines.find((line) => line.kind === 'procedure')?.visit).toBe(1);
    expect(proposal.lines.find((line) => line.kind === 'crowns')?.visit).toBe(2);
    expect(proposal.lines.find((line) => line.kind === 'bridge')?.visit).toBe(2);
    expect(html).toContain('Payment by visit');
    expect(html).toContain('€1,575');
    expect(html).toContain('€600');
  });

  it('shows a single payment entry when there are no implants', () => {
    const { proposal } = dentalHtml('English', DEFAULT_EDITORIAL_SETTINGS, referenceState('English'));
    expect(proposal.paymentSchedule).toHaveLength(1);
    expect(proposal.paymentSchedule[0].visit).toBe(1);
  });
});

describe('editorial proposal — every language and treatment', () => {
  const plasticItem: PlasticSurgeryItem = { id: 'rhinoplasty', name: 'Rhinoplasty', category: 'Face', priceEur: 2900, stay: '7 nights - 8 days', hospitalStay: '1 night' };

  function plasticInput(language: QuotationLanguage, overrides: Partial<PlasticPremiumInput> = {}): PlasticPremiumInput {
    return {
      items: [plasticItem],
      patientName: 'Test Patient',
      language,
      currency: 'EUR',
      doctorName: 'Dr. Example',
      travelDate: '2027-02-04',
      coordinatorNote: '',
      hotelName: "Ottoman's Life Hotel Deluxe",
      hotelNights: 7,
      transferIncluded: true,
      amounts: { surgeryItems: [{ name: 'Rhinoplasty', amount: 2900 }], hotel: 455, transfer: 140, total: 3200, calculatedTotal: 3495, hotelNightly: 65 },
      gallery: ['/assets/gallery/example.jpg'],
      ...overrides,
    };
  }

  for (const language of QUOTATION_LANGUAGES) {
    it(`${language}: aesthetic, restorative and plastic all render 11 clean slides`, () => {
      const htmls = [
        dentalHtml(language).html,
        dentalHtml(language, DEFAULT_EDITORIAL_SETTINGS, implantState(language)).html,
        generateEditorialProposalHtml(editorialFromPlastic(plasticInput(language), { settings: DEFAULT_EDITORIAL_SETTINGS, caseImages: [], hotelImages: [], coordinatorName: '' })),
      ];
      for (const html of htmls) {
        expect(slideCount(html)).toBe(11);
        expect(html).not.toMatch(/undefined|NaN|\[object/);
        expect(html).toContain(language === 'Arabic' ? 'dir="rtl"' : 'dir="ltr"');
      }
    });
  }

  it('implant plans use the restorative text, the materials table and no warranty claim', () => {
    const { proposal, html } = dentalHtml('English', DEFAULT_EDITORIAL_SETTINGS, implantState('English'));
    expect(proposal.variant).toBe('restorative');
    expect(proposal.warrantyYears).toBeNull();
    expect(html).toContain('Implant and restoration treatment package');
    expect(html).toContain('Planned materials: Straumann');
    expect(html).toContain('Your package and USHAŞ license');
    expect(html).not.toContain('warranty on veneers');
    expect(html).not.toContain('Ivoclar product');
  });

  it('Arabic isolates Latin names and amounts left to right and loads Arabic fonts', () => {
    const { html } = dentalHtml('Arabic');
    expect(html).toContain('<html lang="ar" dir="rtl">');
    expect(html).toContain('family=Amiri');
    expect(html).toContain('<bdi dir="ltr">€3,600</bdi>');
    expect(html).toContain('<bdi dir="ltr">AK-1355</bdi>');
  });

  it('Arabic keeps "×" and unpaired parentheses outside the left-to-right runs', () => {
    const { html } = dentalHtml('Arabic');
    expect(html).not.toContain('<bdi dir="ltr">×');
    expect(html).toContain('<bdi dir="ltr">€3,995</bdi>)'); // "(توفير €395 من €3,995)"
    expect(html).toContain('<bdi dir="ltr">2012–2018</bdi>)');
  });

  it('without a price override there is no discount, and the price card says "package price"', () => {
    const state = referenceState('English');
    state.options[0].visit1.overrideTotal = null;
    const { proposal, html } = dentalHtml('English', DEFAULT_EDITORIAL_SETTINGS, state);
    expect(proposal.price.savings).toBeNull();
    expect(html).toContain('PACKAGE PRICE');
    expect(html).not.toContain('Original price');
  });

  it('plastic: uploaded photos win over the gallery, package mode hides line prices, travel date gives the month', () => {
    const proposal = editorialFromPlastic(plasticInput('English', { packagePrice: true }), {
      settings: DEFAULT_EDITORIAL_SETTINGS,
      caseImages: ['data:image/jpeg;base64,AAA'],
      hotelImages: ['data:image/jpeg;base64,BBB', 'data:image/jpeg;base64,CCC'],
      coordinatorName: '',
    });
    expect(proposal.caseImages).toEqual(['data:image/jpeg;base64,AAA']);
    expect(proposal.lines.every((line) => line.state === 'included')).toBe(true);
    expect(proposal.travelPeriod).toBe('February 2027');
    const html = generateEditorialProposalHtml(proposal);
    expect(html).toContain('data:image/jpeg;base64,CCC'); // hotel thumbnail
    expect(html).toContain('Aesthetic surgery package');
  });
});

describe('formatEditorialMoney', () => {
  it('groups digits the way each language does, symbol first', () => {
    expect(formatEditorialMoney(3600, 'EUR', 'English')).toBe('€3,600');
    expect(formatEditorialMoney(3600, 'EUR', 'Russian')).toBe(`€3${NBSP}600`);
    expect(formatEditorialMoney(3600, 'EUR', 'French')).toBe(`€3${NBSP}600`);
    // Italian and Spanish only group from five digits (CLDR minimum grouping).
    expect(formatEditorialMoney(3600, 'GBP', 'Italian')).toBe('£3600');
    expect(formatEditorialMoney(13600, 'GBP', 'Italian')).toBe('£13.600');
    expect(formatEditorialMoney(65.5, 'USD', 'Arabic')).toBe('$65.50');
  });
});

describe('editorial proposal — doctor CVs and the pasted diagnosis', () => {
  const ARABIC_DX = '27 زيركونيا كراون (13 علوي + 14 سفلي) مع التأكيد على نوع الزرعة الموجودة .';
  const ENGLISH_DX = '4 implants for the upper jaw .\n- 2-3 implants for the lower jaw according to clinical examination for anteriors .\n----------------------------------\n+ 24 zirconia crowns .';

  it('Arabic + Dr. Elvin Guliyev: his own CV and portrait, never Dr. Umut’s', () => {
    const { proposal, html } = dentalHtml('Arabic', { ...DEFAULT_EDITORIAL_SETTINGS, diagnosis: ARABIC_DX }, implantState('Arabic'), ELVIN);
    expect(proposal.doctor?.photoUrl).toBe('/assets/doctors/dr-elvin-guliyev.jpg');
    expect(html).toContain('/assets/doctors/dr-elvin-guliyev.jpg');
    expect(html).toContain('أخصائي جراحة الفم والأسنان والوجه والفكين');
    expect(html).toContain('<bdi dir="ltr">Dr. Dt. Elvin Guliyev</bdi>');
    expect(html).not.toContain('dr-umut-yagiz');
    expect(html).not.toContain('جامعة إسطنبول');
  });

  it('an Arabic diagnosis is right to left with every number isolated, in any proposal language', () => {
    for (const language of ['Arabic', 'English'] as const) {
      const { html } = dentalHtml(language, { ...DEFAULT_EDITORIAL_SETTINGS, diagnosis: ARABIC_DX }, implantState(language), ELVIN);
      const blocks = html.match(/<div class="diagnosis" dir="rtl">[^]*?<\/div>/g) ?? [];
      expect(blocks, language).toHaveLength(2); // cover + clinical-conditions slide
      for (const n of ['27', '13', '14']) expect(blocks[0]).toContain(`<bdi dir="ltr">${n}</bdi>`);
      expect(blocks[0]).toContain('زيركونيا كراون');
    }
  });

  it('an English multi-line diagnosis keeps its lines, left to right, under its own headings', () => {
    const { proposal, html } = dentalHtml('English', { ...DEFAULT_EDITORIAL_SETTINGS, diagnosis: `\r\n${ENGLISH_DX.replace(/\n/g, '\r\n')}  \r\n\r\n` }, implantState('English'));
    expect(proposal.diagnosis).toBe(ENGLISH_DX);
    expect(html.split(`<div class="diagnosis" dir="ltr">${ENGLISH_DX}</div>`).length - 1).toBe(2);
    expect(html).toContain('PRELIMINARY PLAN · CLINICAL ASSESSMENT');
    expect(html).toContain('Clinical diagnosis &amp; doctor’s assessment');
    expect(html).toContain('white-space: pre-line');
    expect(html).toContain('Aesthetic and Prosthetic Dentist');
  });

  it('an English diagnosis in an Arabic proposal stays left to right; no diagnosis prints nothing', () => {
    const { html } = dentalHtml('Arabic', { ...DEFAULT_EDITORIAL_SETTINGS, diagnosis: ENGLISH_DX }, implantState('Arabic'));
    expect(html).toContain('<div class="diagnosis" dir="ltr">');
    expect(dentalHtml('English').html).not.toContain('class="diagnosis"');
  });

  it('every language has Dr. Elvin Guliyev’s full CV', () => {
    for (const language of QUOTATION_LANGUAGES) {
      const doctor = toEditorialDoctor(ELVIN, language);
      expect(doctor.education, language).toHaveLength(3);
      expect(doctor.experience, language).toHaveLength(5);
      expect(doctor.title && doctor.roleInTreatment && doctor.specialization, language).toBeTruthy();
      const { html } = dentalHtml(language, DEFAULT_EDITORIAL_SETTINGS, implantState(language), ELVIN);
      expect(html, language).toContain('2016–2021');
      expect(html, language).not.toMatch(/undefined|NaN/);
    }
  });
});

describe('editorial proposal — bidi details', () => {
  it('a number range never breaks across lines', () => {
    const { raw } = dentalHtml('Russian');
    expect(raw).toContain('2012\u2060–\u20602018');
  });

  it('Arabic keeps a closing parenthesis and "+ 24" out of the brand run: "(Straumann) + 24"', () => {
    const { html } = dentalHtml('Arabic', DEFAULT_EDITORIAL_SETTINGS, implantState('Arabic'));
    expect(html).toContain('(<bdi dir="ltr">Straumann</bdi>) + <bdi dir="ltr">12</bdi>');
    expect(html).not.toContain('Straumann)');
  });

  it('Arabic ends a run at "·", so an Arabic travel period and the nights stay apart', () => {
    const { html } = dentalHtml('Arabic', { ...DEFAULT_EDITORIAL_SETTINGS, travelPeriod: 'فبراير 2027' });
    expect(html).toContain('فبراير <bdi dir="ltr">2027</bdi> · <bdi dir="ltr">7</bdi> ليالٍ');
  });
});

describe('editorial proposal — package discount and offer', () => {
  /** The reference case without its visit override, 10% off rounded down to the nearest 5… */
  function discounted(language: QuotationLanguage, percent = 10, roundTo: 1 | 10 | 50 | 100 = 1) {
    const state = referenceState(language);
    state.options[0].visit1.overrideTotal = null;
    state.options[0].packageDiscount = { mode: 'percent', percent, amount: null, roundTo };
    return state;
  }
  const OFFER: EditorialSettings = {
    ...HOLIDAY,
    offerType: 'christmas',
    validUntil: '2027-01-31',
    terms: ['fullPackage', 'travelWindow', 'notCombinable'],
    customTerm: 'Book within 5 days',
    bonuses: ['whitening', 'garment'],
    customBonus: 'Smile photo session',
  };

  it('10% off €3 995: original, saving and percentage on the cover, the table and the price card', () => {
    const { proposal, html } = dentalHtml('English', OFFER, discounted('English'));
    expect(proposal.price).toEqual({ final: '€3,595', original: '€3,995', savings: '€400', percent: 10, deposit: '€450' });
    expect(html).toContain('<span class="pct"><bdi dir="ltr">−10%</bdi></span>');
    expect(html).toContain('Special Christmas discount (<bdi dir="ltr">−10%</bdi>)');
    expect(html).toContain('Save €400 (10%) compared with the original price');
    expect(html).toContain('Offer valid until 31 January 2027');
  });

  it('rounding down to 100 gives €3 500 and a bigger saving', () => {
    const { proposal } = dentalHtml('English', OFFER, discounted('English', 10, 100));
    expect(proposal.price.final).toBe('€3,500');
    expect(proposal.price.savings).toBe('€495');
  });

  it('a visit override plus a percentage: the saving is the whole difference, no percentage printed', () => {
    const state = referenceState('English');
    state.options[0].packageDiscount = { mode: 'percent', percent: 10, amount: null, roundTo: 1 };
    const { proposal, html } = dentalHtml('English', OFFER, state);
    // 3 600 override − 10% = 3 240; saving from the calculated 3 995.
    expect(proposal.price).toMatchObject({ final: '€3,240', original: '€3,995', savings: '€755', percent: null });
    expect(html).not.toContain('class="pct"');
  });

  it('conditions, the coordinator’s own condition and gifts (only the module’s own) are printed', () => {
    const { proposal, html } = dentalHtml('English', OFFER, discounted('English'));
    expect(proposal.offer.bonuses).toEqual(['whitening']);
    expect(html).toContain('Offer conditions');
    expect(html).toContain('Valid for treatment in the period: начало февраля 2027.');
    expect(html).toContain('Cannot be combined with other offers or discounts.');
    expect(html).toContain('Book within 5 days');
    expect(html).toContain('Professional teeth whitening');
    expect(html).not.toContain('compression garment');
    expect(html).toContain('Smile photo session');
    expect(html).toContain('<tr class="bonus">');
    expect(html).toContain(' Offer valid until 31 January 2027.</p>');
  });

  it('every language prints the offer (badge, percentage, deadline, conditions, gifts)', () => {
    for (const language of QUOTATION_LANGUAGES) {
      for (const offerType of ['limited', 'earlyBooking', 'referral', 'loyalty', 'newYear', 'eid', 'summer', 'blackFriday'] as const) {
        const { html } = dentalHtml(language, { ...OFFER, offerType }, discounted(language));
        expect(html, `${language} ${offerType}`).toContain('class="pct"');
        expect(html, `${language} ${offerType}`).toContain('2027');
        expect(html, `${language} ${offerType}`).toContain('<tr class="bonus">');
        expect(slideCount(html), `${language} ${offerType}`).toBe(11);
      }
    }
  });

  it('Russian and Arabic wording', () => {
    expect(dentalHtml('Russian', OFFER, discounted('Russian')).html).toContain('Предложение действует до 31 января 2027');
    const ar = dentalHtml('Arabic', { ...OFFER, offerType: 'eid' }, discounted('Arabic')).html;
    expect(ar).toContain('عرض العيد');
    expect(ar).toContain('هدية من العيادة');
  });

  it('plastic: the module’s total already includes the discount; the percentage shows when it is the whole saving', () => {
    const proposal = editorialFromPlastic(
      {
        items: [{ id: 'rhino', name: 'Rhinoplasty', category: 'Face', priceEur: 3000, stay: '', hospitalStay: '' } as unknown as PlasticSurgeryItem],
        patientName: 'Test',
        language: 'English',
        currency: 'EUR',
        doctorName: '',
        travelDate: '',
        coordinatorNote: '',
        hotelName: null,
        hotelNights: 0,
        transferIncluded: false,
        packagePrice: false,
        weight: null,
        amounts: {
          surgeryItems: [{ name: 'Rhinoplasty', amount: 3000 }],
          hotel: 0,
          transfer: 0,
          total: 2700,
          calculatedTotal: 3000,
          packageDiscount: { base: 3000, discount: 300, final: 2700, percent: 10 },
        },
        gallery: [],
      },
      { settings: { ...OFFER }, caseImages: [], hotelImages: [], coordinatorName: '' },
    );
    expect(proposal.price).toMatchObject({ final: '€2,700', savings: '€300', percent: 10 });
    expect(proposal.offer.bonuses).toEqual(['garment']);
  });
});
