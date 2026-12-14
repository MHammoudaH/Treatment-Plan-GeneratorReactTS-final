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
import { EDITORIAL_DEFAULT_IMAGES } from './clinicFacts';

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

const HOLIDAY: EditorialSettings = { offerType: 'holiday', travelPeriod: 'начало февраля 2027', deposit: 450, emaxMaterial: true };

function dentalHtml(language: QuotationLanguage, settings: EditorialSettings = HOLIDAY, state = referenceState(language)) {
  const proposal = editorialFromDental(buildQuotationPdfData(state), {
    settings,
    doctor: toEditorialDoctor(UMUT, language),
    caseImages: [],
    hotelImages: [],
    coordinatorName: 'Alexander',
  });
  return { proposal, html: generateEditorialProposalHtml(proposal) };
}

const slideCount = (html: string) => (html.match(/<section class="slide/g) ?? []).length;

describe('editorial proposal — the clinic reference (Russian)', () => {
  const { proposal, html } = dentalHtml('Russian');

  it('reads prices straight from the engine: €3 600 final, €3 995 original, €395 saved', () => {
    expect(proposal.price).toEqual({ final: `€3${NBSP}600`, original: `€3${NBSP}995`, savings: `€395`, deposit: `€450` });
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

  it('falls back to the clinic’s own before/after case when nothing was uploaded', () => {
    expect(html).toContain(EDITORIAL_DEFAULT_IMAGES.aestheticCase);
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

  const implantState = (language: QuotationLanguage) => {
    const state = referenceState(language);
    const option = { ...state.options[0], implant: { itemId: 'straumann', count: 6, markupPercent: 0, finalUnitPriceOverride: null }, crown: { itemId: 'emax', count: 12, markupPercent: 0, finalUnitPriceOverride: null }, veneer: { itemId: null, count: 0, markupPercent: 0, finalUnitPriceOverride: null } };
    return { ...state, options: [option] };
  };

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
