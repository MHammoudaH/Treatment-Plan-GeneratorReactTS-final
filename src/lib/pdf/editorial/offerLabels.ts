/**
 * Patient-facing wording of the offer on the 16:9 proposal, in each proposal language: the
 * saving (with the discount percentage), the deadline, the conditions and the gifts.
 * The offer badges themselves live with the other slide text in `labels.ts` (`offers`).
 */
import type { QuotationLanguage } from '../types';
import type { OfferBonus, OfferTerm } from './types';

export interface OfferLabels {
  /** "−10%" — the discount as a percentage. */
  percentOff: (percent: number) => string;
  /** The saving under the price, with the percentage when it is the whole saving. */
  savings: (amount: string, percent: number | null) => string;
  validUntil: (date: string) => string;
  conditionsTitle: string;
  terms: Record<Exclude<OfferTerm, 'travelWindow'>, string>;
  travelWindow: (period: string) => string;
  bonusCalc: string;
  bonusFree: string;
  bonuses: Record<OfferBonus, string>;
}

const percent = (n: number, space = false) => `${n}${space ? ' ' : ''}%`;

const EN: OfferLabels = {
  percentOff: (n) => `−${percent(n)}`,
  savings: (amount, p) => `Save ${amount}${p ? ` (${percent(p)})` : ''} compared with the original price`,
  validUntil: (date) => `Offer valid until ${date}`,
  conditionsTitle: 'Offer conditions',
  terms: {
    fullPackage: 'The price applies to the package exactly as presented; any change to the plan is re-quoted.',
    notCombinable: 'Cannot be combined with other offers or discounts.',
    limitedPlaces: 'A limited number of places is available at this price.',
  },
  travelWindow: (period) => (period ? `Valid for treatment in the period: ${period}.` : 'Valid for the travel dates agreed with your coordinator.'),
  bonusCalc: 'Gift from the clinic',
  bonusFree: 'Free',
  bonuses: {
    whitening: 'Professional teeth whitening',
    cleaning: 'Professional teeth cleaning',
    ctScan: '3D CT scan and consultation',
    extraNight: 'One extra hotel night',
    garment: 'Post-operative compression garment',
    massage: 'Post-operative lymphatic drainage massages',
  },
};

const RU: OfferLabels = {
  percentOff: (n) => `−${percent(n)}`,
  savings: (amount, p) => `Экономия ${amount}${p ? ` (${percent(p)})` : ''} по сравнению с первоначальной стоимостью`,
  validUntil: (date) => `Предложение действует до ${date}`,
  conditionsTitle: 'Условия предложения',
  terms: {
    fullPackage: 'Цена действует для пакета в представленном составе; при изменении плана расчёт обновляется.',
    notCombinable: 'Не суммируется с другими предложениями и скидками.',
    limitedPlaces: 'Количество мест по этой цене ограничено.',
  },
  travelWindow: (period) => (period ? `Действует при лечении в период: ${period}.` : 'Действует на даты поездки, согласованные с координатором.'),
  bonusCalc: 'Подарок от клиники',
  bonusFree: 'Бесплатно',
  bonuses: {
    whitening: 'Профессиональное отбеливание зубов',
    cleaning: 'Профессиональная чистка зубов',
    ctScan: '3D КТ-снимок и консультация',
    extraNight: 'Дополнительная ночь в отеле',
    garment: 'Послеоперационное компрессионное бельё',
    massage: 'Послеоперационный лимфодренажный массаж',
  },
};

const FR: OfferLabels = {
  percentOff: (n) => `−${percent(n, true)}`,
  savings: (amount, p) => `Économie de ${amount}${p ? ` (${percent(p, true)})` : ''} par rapport au prix initial`,
  validUntil: (date) => `Offre valable jusqu’au ${date}`,
  conditionsTitle: 'Conditions de l’offre',
  terms: {
    fullPackage: 'Le prix s’applique au forfait tel que présenté ; toute modification du plan fait l’objet d’un nouveau devis.',
    notCombinable: 'Non cumulable avec d’autres offres ou remises.',
    limitedPlaces: 'Nombre de places limité à ce prix.',
  },
  travelWindow: (period) =>
    period ? `Valable pour un traitement sur la période : ${period}.` : 'Valable pour les dates de voyage convenues avec votre coordinateur.',
  bonusCalc: 'Offert par la clinique',
  bonusFree: 'Offert',
  bonuses: {
    whitening: 'Blanchiment dentaire professionnel',
    cleaning: 'Détartrage et nettoyage professionnel',
    ctScan: 'Scanner 3D (CBCT) et consultation',
    extraNight: 'Une nuit d’hôtel supplémentaire',
    garment: 'Vêtement de compression post-opératoire',
    massage: 'Massages de drainage lymphatique post-opératoires',
  },
};

const IT: OfferLabels = {
  percentOff: (n) => `−${percent(n)}`,
  savings: (amount, p) => `Risparmio di ${amount}${p ? ` (${percent(p)})` : ''} rispetto al prezzo originale`,
  validUntil: (date) => `Offerta valida fino al ${date}`,
  conditionsTitle: 'Condizioni dell’offerta',
  terms: {
    fullPackage: 'Il prezzo vale per il pacchetto così come presentato; ogni modifica del piano comporta un nuovo preventivo.',
    notCombinable: 'Non cumulabile con altre offerte o sconti.',
    limitedPlaces: 'Posti limitati a questo prezzo.',
  },
  travelWindow: (period) => (period ? `Valida per il trattamento nel periodo: ${period}.` : 'Valida per le date di viaggio concordate con il coordinatore.'),
  bonusCalc: 'Omaggio della clinica',
  bonusFree: 'Gratuito',
  bonuses: {
    whitening: 'Sbiancamento dentale professionale',
    cleaning: 'Igiene dentale professionale',
    ctScan: 'TAC 3D e visita',
    extraNight: 'Una notte in hotel in più',
    garment: 'Guaina compressiva post-operatoria',
    massage: 'Massaggi linfodrenanti post-operatori',
  },
};

const ES: OfferLabels = {
  percentOff: (n) => `−${percent(n, true)}`,
  savings: (amount, p) => `Ahorro de ${amount}${p ? ` (${percent(p, true)})` : ''} respecto al precio original`,
  validUntil: (date) => `Oferta válida hasta el ${date}`,
  conditionsTitle: 'Condiciones de la oferta',
  terms: {
    fullPackage: 'El precio se aplica al paquete tal como se presenta; cualquier cambio en el plan se vuelve a presupuestar.',
    notCombinable: 'No acumulable con otras ofertas o descuentos.',
    limitedPlaces: 'Plazas limitadas a este precio.',
  },
  travelWindow: (period) => (period ? `Válida para el tratamiento en el periodo: ${period}.` : 'Válida para las fechas de viaje acordadas con su coordinador.'),
  bonusCalc: 'Regalo de la clínica',
  bonusFree: 'Gratis',
  bonuses: {
    whitening: 'Blanqueamiento dental profesional',
    cleaning: 'Limpieza dental profesional',
    ctScan: 'TAC 3D y consulta',
    extraNight: 'Una noche de hotel adicional',
    garment: 'Prenda de compresión postoperatoria',
    massage: 'Masajes de drenaje linfático postoperatorios',
  },
};

const AR: OfferLabels = {
  percentOff: (n) => `−${percent(n)}`,
  savings: (amount, p) => `توفير ${amount}${p ? ` (${percent(p)})` : ''} مقارنة بالسعر الأصلي`,
  validUntil: (date) => `العرض ساري حتى ${date}`,
  conditionsTitle: 'شروط العرض',
  terms: {
    fullPackage: 'يسري السعر على الباقة كما هي معروضة؛ وأي تغيير في الخطة يُعاد حسابه.',
    notCombinable: 'لا يُجمع مع عروض أو خصومات أخرى.',
    limitedPlaces: 'عدد الأماكن بهذا السعر محدود.',
  },
  travelWindow: (period) => (period ? `يسري على العلاج خلال الفترة: ${period}.` : 'يسري على مواعيد السفر المتفق عليها مع منسقك.'),
  bonusCalc: 'هدية من العيادة',
  bonusFree: 'مجانًا',
  bonuses: {
    whitening: 'تبييض احترافي للأسنان',
    cleaning: 'تنظيف احترافي للأسنان',
    ctScan: 'تصوير مقطعي ثلاثي الأبعاد واستشارة',
    extraNight: 'ليلة إضافية في الفندق',
    garment: 'مشد ضاغط لما بعد العملية',
    massage: 'جلسات تدليك لتصريف اللمف بعد العملية',
  },
};

const OFFER_LABELS: Record<QuotationLanguage, OfferLabels> = { English: EN, Russian: RU, French: FR, Italian: IT, Spanish: ES, Arabic: AR };

export function getOfferLabels(language: QuotationLanguage): OfferLabels {
  return OFFER_LABELS[language] ?? EN;
}
