import type { QuotationLanguage } from '../lib/pdf/types';
import type { EditorialDoctor } from '../lib/pdf/editorial/types';
import { doctorCv, doctorCvProfile } from './doctorProfiles';

/**
 * DutyAI clinical team.
 * Ported from the legacy `assets/doctors/doctors.js`, cross-checked against and enriched
 * with the "Better by MTA" doctor-profile PDFs supplied alongside the legacy codebase
 * (richer education/employment history was found there for Elvin Guliyev and Vail Aksoy
 * than doctors.js's abbreviated fields captured — merged in below, flagged per field).
 *
 * `photoUrl` points at /public/assets/doctors. Doctors with a full CV in `doctorProfiles.ts`
 * (Dr. Umut Yağız, Dr. Dt. Elvin Guliyev) take their portrait and their printed CV from there.
 */

export interface EducationEntry {
  degree: string;
  university: string;
  /** Either a single year ("2018") or a range ("2010-2015"), as originally recorded. */
  years?: string;
  year?: string;
}

export interface ExperienceEntry {
  role: string;
  clinic: string;
  location: string;
  period: string;
}

/** What the Premium Proposal's "Your Dental Team" page actually prints for a doctor, in one
 *  non-English language — see `toPdfDoctor`. `name` is never translated (a proper noun). */
export interface DoctorPdfTranslation {
  specialty: string;
  /** The complete one-sentence bio line, pre-written in this language (not composed from
   *  fragments — natural phrasing differs too much per language for safe concatenation). */
  bio: string;
  /** Translated version of `expertise`/`treatments`, capped to 4 — kept for data completeness;
   *  the Premium PDF only falls back to it when `bio` is empty, which never happens today
   *  since `bio` is always populated (see `toPdfDoctor`). */
  expertise?: string[];
  /** Pre-written education / experience lines for the editorial proposal's doctor slide. */
  dossier?: DoctorDossier;
}

/** Education and experience lines exactly as the 16:9 editorial proposal prints them
 *  (`toEditorialDoctor`). Optional — without it the lines are built from `education` and
 *  `experienceHistory`. */
export interface DoctorDossier {
  education: string[];
  experience: string[];
}

export interface DoctorProfile {
  id: number;
  name: string;
  clinic: string;
  specialty: string;
  /** e.g. "15 years" — only recorded for Vail Aksoy in the source data. */
  experience?: string;
  education: EducationEntry[];
  /** Clinical focus areas / skills list (legacy `expertise`, used by Vahap Çin, Elvin Guliyev, Vail Aksoy). */
  expertise?: string[];
  /** Courses and awards (legacy `certifications`, used by all four doctors). */
  certifications?: string[];
  /** Patient-facing treatment list shown on the doctor's card. */
  treatments: string[];
  languages?: string[];
  /** Clinics/cities the doctor has practiced in (legacy `locations`, Elvin Guliyev only). */
  locations?: string[];
  /** Detailed employment history, richest for Elvin Guliyev and Vail Aksoy — merged in from
   *  their "Better by MTA" CV PDFs, which had more detail than doctors.js's own field. */
  experienceHistory?: ExperienceEntry[];
  /** Public path of the headshot, or '' when the clinic has not supplied one yet. */
  photoUrl: string;
  source: string;
  /** English education / experience lines for the editorial proposal (see `DoctorDossier`). */
  dossier?: DoctorDossier;
  /** Russian/French/Italian/Spanish/Arabic versions of what the Premium Proposal PDF prints for this
   *  doctor — see `DoctorPdfTranslation`. English has no entry here; it's the existing
   *  `specialty`/`expertise`/`treatments` fields above, via `bioFor()`. A good-faith
   *  professional translation — recommend a native-speaker review pass before relying on it
   *  for a patient-facing medical document at scale. */
  translations?: Partial<Record<Exclude<QuotationLanguage, 'English'>, DoctorPdfTranslation>>;
}

export const DOCTORS: DoctorProfile[] = [
  {
    id: 1,
    name: 'Dr. Murat A.',
    clinic: 'Duty Medical',
    specialty: 'Dentistry',
    education: [{ degree: 'Bachelor of Science (BSc) in Dentistry', university: 'Gazi University', year: '2018' }],
    certifications: [
      'ITI International Dental Implantology Congress',
      'Dental Implant and Prosthesis Training',
      'Dental Soft Tissue Surgery Training',
      'Aesthetic Filling Design Training',
    ],
    treatments: ['Dental Implants', 'Prosthetics', 'Soft Tissue Surgery', 'Aesthetic Fillings'],
    languages: [],
    photoUrl: '/assets/doctors/dr-murat-a.jpg',
    source: 'Better by MTA',
    translations: {
      Russian: {
        specialty: 'Стоматология',
        bio: 'Стоматология. Специализация: зубные импланты, протезирование, хирургия мягких тканей.',
        expertise: ['Зубные импланты', 'Протезирование', 'Хирургия мягких тканей', 'Эстетические реставрации'],
      },
      French: {
        specialty: 'Dentisterie',
        bio: 'Dentisterie. Spécialisation : implants dentaires, prothèses, chirurgie des tissus mous.',
        expertise: ['Implants dentaires', 'Prothèses', 'Chirurgie des tissus mous', 'Restaurations esthétiques'],
      },
      Italian: {
        specialty: 'Odontoiatria',
        bio: 'Odontoiatria. Specializzazione: impianti dentali, protesi, chirurgia dei tessuti molli.',
        expertise: ['Impianti dentali', 'Protesi', 'Chirurgia dei tessuti molli', 'Restauri estetici'],
      },
      Spanish: {
        specialty: 'Odontología',
        bio: 'Odontología. Especialización: implantes dentales, prótesis, cirugía de tejidos blandos.',
        expertise: ['Implantes dentales', 'Prótesis', 'Cirugía de tejidos blandos', 'Restauraciones estéticas'],
      },
      Arabic: {
        specialty: 'طب الأسنان',
        bio: 'طب الأسنان. التخصص: زراعة الأسنان، تركيبات الأسنان، جراحة الأنسجة الرخوة.',
        expertise: ['زراعة الأسنان', 'تركيبات الأسنان', 'جراحة الأنسجة الرخوة', 'الحشوات التجميلية'],
      },
    },
  },
  {
    id: 2,
    name: 'Dr. Vahap Çin',
    clinic: 'Duty Medical',
    specialty: 'Prosthetic Dentistry',
    education: [
      { degree: "Bachelor's Degree in Dentistry", university: 'Süleyman Demirel University, Faculty of Dentistry', years: '2010-2015' },
      { degree: 'Specialization in Prosthetic Dental Treatment', university: 'Dicle University, Faculty of Dentistry', years: '2018-2021' },
    ],
    expertise: ['Prosthetic dental treatments', 'Temporomandibular joint disorders', 'Digital Smile Design', 'Implant prosthetics'],
    languages: ['English', 'Arabic', 'Turkish', 'French'],
    certifications: [
      'Temporomandibular Joint Disorders and Occlusion',
      'Digital Smile Design and Veneers',
      'Prostheses on Implants',
      'Aesthetic Filling Systems in Fracture Cases',
      'Photography in Dentistry',
      'Dental Implants',
    ],
    treatments: ['Crowns', 'Gum Disease Treatment', 'Implantology and Oral Surgery', 'Oral Cancer Screening', 'Prosthodontics', 'Root Canal Therapy'],
    photoUrl: '/assets/doctors/dr-vahap-cin.jpg',
    source: 'Better by MTA',
    translations: {
      Russian: {
        specialty: 'Ортопедическая стоматология',
        bio: 'Ортопедическая стоматология. Специализация: протезирование зубов, заболевания височно-нижнечелюстного сустава, цифровой дизайн улыбки.',
        expertise: ['Протезирование зубов', 'Заболевания ВНЧС', 'Цифровой дизайн улыбки', 'Протезирование на имплантах'],
      },
      French: {
        specialty: 'Dentisterie prothétique',
        bio: "Dentisterie prothétique. Spécialisation : traitements prothétiques dentaires, troubles de l'articulation temporo-mandibulaire, Digital Smile Design.",
        expertise: ["Traitements prothétiques dentaires", "Troubles de l'ATM", 'Digital Smile Design', 'Prothèses sur implants'],
      },
      Italian: {
        specialty: 'Odontoiatria protesica',
        bio: "Odontoiatria protesica. Specializzazione: trattamenti protesici dentali, disturbi dell'articolazione temporo-mandibolare, Digital Smile Design.",
        expertise: ['Trattamenti protesici dentali', "Disturbi dell'ATM", 'Digital Smile Design', 'Protesi su impianti'],
      },
      Spanish: {
        specialty: 'Odontología protésica',
        bio: 'Odontología protésica. Especialización: tratamientos protésicos dentales, trastornos de la articulación temporomandibular, diseño digital de sonrisa.',
        expertise: ['Tratamientos protésicos dentales', 'Trastornos de la ATM', 'Diseño digital de sonrisa', 'Prótesis sobre implantes'],
      },
      Arabic: {
        specialty: 'تعويضات الأسنان',
        bio: 'تعويضات الأسنان. التخصص: العلاجات التعويضية للأسنان، اضطرابات مفصل الفك الصدغي، تصميم الابتسامة الرقمي.',
        expertise: ['العلاجات التعويضية للأسنان', 'اضطرابات مفصل الفك الصدغي', 'تصميم الابتسامة الرقمي', 'التعويضات على الزرعات'],
      },
    },
  },
  {
    id: 3,
    name: 'Dr. Dt. Elvin Guliyev',
    clinic: 'Duty Medical',
    specialty: 'Oral, Dental and Maxillofacial Surgery',
    education: [
      { degree: 'Dentistry', university: 'Azerbaijan Medical University, Faculty of Dentistry', years: '2009-2014' },
      {
        degree: 'Oral and Maxillofacial Surgery',
        university: 'Erciyes University, Faculty of Dentistry, Department of Oral and Maxillofacial Surgery',
        years: '2016-2021',
      },
    ],
    expertise: [
      'Impacted tooth extractions',
      'Oroantral fistula treatment',
      'Jaw cysts',
      'Dental implants',
      'Sinus lifts',
      'Zygomatic implants',
      'Subperiosteal implants',
      'Bone grafting',
      'Ridge splitting',
      'Botox procedures',
      'Orthognathic surgery',
      'Jaw fractures',
      'TMJ arthrocentesis',
    ],
    certifications: ['Zygomatic Implants / Cadaver Course', 'Extraoral Surgical Approaches / Cadaver Course'],
    treatments: [
      'Dental Implants',
      'Cosmetic Dentistry',
      'Crowns',
      'Dentures',
      'Endodontics',
      'Gum Disease',
      'Implantology and Oral Surgery',
      'Maxillofacial Surgery',
      'Root Canal Therapy',
      'Veneers',
    ],
    locations: ['Kayseri, Turkey', 'Istanbul, Turkey', 'Antalya, Turkey'],
    // Full employment history from the "Better by MTA" CV PDF — richer than doctors.js's
    // bare `locations` array.
    experienceHistory: [
      { role: 'Oral and Maxillofacial Surgeon', clinic: 'Oral and Dental Health Center', location: 'Kayseri, Turkey', period: 'August 2021 – March 2022' },
      { role: 'Oral and Maxillofacial Surgeon', clinic: 'Okan University Faculty of Dentistry and Hospital', location: 'Istanbul, Turkey', period: 'March 2022 – September 2022' },
      { role: 'Oral and Maxillofacial Surgeon', clinic: 'Attelia Oral and Dental Health Center', location: 'Antalya, Turkey', period: 'September 2022 – April 2023' },
      { role: 'Oral and Maxillofacial Surgeon', clinic: 'Oral and Dental Health Center', location: 'Istanbul, Turkey', period: 'May 2023 – November 2023' },
    ],
    photoUrl: '/assets/doctors/dr-elvin-guliyev.jpg',
    source: 'Better by MTA',
    translations: {
      Russian: {
        specialty: 'Челюстно-лицевая хирургия',
        bio: 'Челюстно-лицевая хирургия. Специализация: удаление ретинированных зубов, лечение ороантральных свищей, кисты челюсти.',
        expertise: ['Удаление ретинированных зубов', 'Лечение ороантральных свищей', 'Кисты челюсти', 'Зубные импланты'],
      },
      French: {
        specialty: 'Chirurgie orale, dentaire et maxillo-faciale',
        bio: 'Chirurgie orale, dentaire et maxillo-faciale. Spécialisation : extraction des dents incluses, traitement des fistules oro-antrales, kystes de la mâchoire.',
        expertise: ['Extraction des dents incluses', 'Traitement des fistules oro-antrales', 'Kystes de la mâchoire', 'Implants dentaires'],
      },
      Italian: {
        specialty: 'Chirurgia orale, dentale e maxillo-facciale',
        bio: 'Chirurgia orale, dentale e maxillo-facciale. Specializzazione: estrazione di denti inclusi, trattamento delle fistole oro-antrali, cisti dei mascellari.',
        expertise: ['Estrazione di denti inclusi', 'Trattamento delle fistole oro-antrali', 'Cisti dei mascellari', 'Impianti dentali'],
      },
      Spanish: {
        specialty: 'Cirugía oral, dental y maxilofacial',
        bio: 'Cirugía oral, dental y maxilofacial. Especialización: extracción de dientes retenidos, tratamiento de fístulas oroantrales, quistes maxilares.',
        expertise: ['Extracción de dientes retenidos', 'Tratamiento de fístulas oroantrales', 'Quistes maxilares', 'Implantes dentales'],
      },
      Arabic: {
        specialty: 'جراحة الفم والأسنان والفكين',
        bio: 'جراحة الفم والأسنان والفكين. التخصص: خلع الأسنان المطمورة، علاج الناسور الفموي الجيبي، أكياس الفك.',
        expertise: ['خلع الأسنان المطمورة', 'علاج الناسور الفموي الجيبي', 'أكياس الفك', 'زراعة الأسنان'],
      },
    },
  },
  {
    id: 4,
    name: 'Vail Aksoy',
    clinic: 'Duty Medical',
    specialty: 'Prosthodontics and Dental Surgery',
    experience: '15 years',
    education: [
      { degree: "Bachelor's Degree in Dentistry", university: 'Damascus University', years: '2003-2008' },
      { degree: 'Dental Implant Course Diploma', university: 'Damascus University', years: '2013-2014' },
      { degree: 'Dental Equivalency Diploma', university: 'Necmettin Erbakan University', year: '2023' },
    ],
    expertise: [
      'Full-mouth restorations',
      'Lamina veneers',
      'Zirconia crowns',
      'Porcelain restorations',
      'Gingivectomy',
      'Implant-supported prosthetics',
      'Multi-unit abutment systems',
      'T-Base systems',
      'Bar-supported systems',
    ],
    experienceHistory: [
      { role: 'Dentist (Prosthodontist and Medical Tourism)', clinic: 'Private V.T.C. Oral and Dental Health Clinic', location: 'Başakşehir, Istanbul', period: 'May 2024 - Present' },
      { role: 'Dentist (Prosthodontics and Surgery)', clinic: 'Diş Dünyası Oral and Dental Health Clinic', location: 'Gaziantep', period: '2019-2022' },
      { role: 'Chief Dentist', clinic: 'Mavi Hilal International Association', location: 'Şanlıurfa', period: '2018-2019' },
    ],
    treatments: ['Implants', 'Surgical Treatments', 'Full-mouth Restoration', 'Gingivectomy', 'Prosthetics', 'Extractions', 'Root Canal Therapy', 'Restorations'],
    photoUrl: '/assets/doctors/vail-aksoy.jpg',
    source: 'Better by MTA',
    translations: {
      Russian: {
        specialty: 'Ортопедическая стоматология и хирургия',
        bio: 'Ортопедическая стоматология и хирургия · 15 лет опыта. Специализация: полная реставрация зубного ряда, ламинирующие виниры, циркониевые коронки.',
        expertise: ['Полная реставрация зубного ряда', 'Ламинирующие виниры', 'Циркониевые коронки', 'Керамические реставрации'],
      },
      French: {
        specialty: 'Prothèses dentaires et chirurgie',
        bio: "Prothèses dentaires et chirurgie · 15 ans d'expérience. Spécialisation : restaurations complètes, facettes lamina, couronnes en zircone.",
        expertise: ['Restaurations complètes', 'Facettes lamina', 'Couronnes en zircone', 'Restaurations en porcelaine'],
      },
      Italian: {
        specialty: 'Protesi dentale e chirurgia',
        bio: 'Protesi dentale e chirurgia · 15 anni di esperienza. Specializzazione: riabilitazioni complete, faccette lamina, corone in zirconia.',
        expertise: ['Riabilitazioni complete', 'Faccette lamina', 'Corone in zirconia', 'Restauri in ceramica'],
      },
      Spanish: {
        specialty: 'Prostodoncia y cirugía dental',
        bio: 'Prostodoncia y cirugía dental · 15 años de experiencia. Especialización: rehabilitación completa de boca, carillas lamina, coronas de zirconio.',
        expertise: ['Rehabilitación completa de boca', 'Carillas lamina', 'Coronas de zirconio', 'Restauraciones de porcelana'],
      },
      Arabic: {
        specialty: 'تعويضات الأسنان والجراحة',
        bio: 'تعويضات الأسنان والجراحة · خبرة 15 عامًا. التخصص: إعادة تأهيل الفم بالكامل، قشور اللامينيت، تيجان الزركونيا.',
        expertise: ['إعادة تأهيل الفم بالكامل', 'قشور اللامينيت', 'تيجان الزركونيا', 'ترميمات البورسلين'],
      },
    },
  },
  {
    // From the clinic's own editorial proposal and his CV (December 2026); the full localized
    // CV is in doctorProfiles.ts.
    id: 5,
    name: 'Dr. Umut Yağız',
    clinic: 'Duty Clinic',
    specialty: 'Aesthetic and Prosthetic Dentistry',
    education: [{ degree: 'Faculty of Dentistry', university: 'Istanbul University', years: '2012-2018' }],
    expertise: ['smile design', 'aesthetic and prosthetic dentistry', 'implant prosthetics'],
    experienceHistory: [
      { role: 'Dentist', clinic: 'Özel Altındiş', location: '', period: '2025 - Present' },
      { role: 'Dentist', clinic: 'Özel Güneşli Erdem', location: '', period: '2021-2024' },
      { role: 'Chief Physician', clinic: 'Özel Avrasyadent', location: '', period: '2018-2020' },
    ],
    treatments: ['Smile design', 'Veneers', 'Aesthetic dentistry', 'Implant prosthetics'],
    photoUrl: '/assets/doctors/dr-umut-yagiz.jpg',
    source: 'Duty Clinic editorial proposal and CV (December 2026)',
    dossier: {
      education: ['Istanbul University, Faculty of Dentistry (2012–2018)'],
      experience: ['Özel Altındiş (since 2025)', 'Özel Güneşli Erdem (2021–2024)', 'chief physician at Özel Avrasyadent (2018–2020)'],
    },
    translations: {
      Russian: {
        specialty: 'Эстетическая и ортопедическая стоматология',
        bio: 'Эстетическая и ортопедическая стоматология. Специализация: дизайн улыбки, эстетическая и ортопедическая стоматология, протезирование на имплантатах.',
        expertise: ['дизайн улыбки', 'эстетическая и ортопедическая стоматология', 'протезирование на имплантатах'],
        dossier: {
          education: ['Стамбульский университет, стоматологический факультет (2012–2018)'],
          experience: ['Özel Altındiş (с 2025)', 'Özel Güneşli Erdem (2021–2024)', 'главврач Özel Avrasyadent (2018–2020)'],
        },
      },
      French: {
        specialty: 'Dentisterie esthétique et prothétique',
        bio: 'Dentisterie esthétique et prothétique. Spécialisation : design du sourire, dentisterie esthétique et prothétique, prothèses sur implants.',
        expertise: ['design du sourire', 'dentisterie esthétique et prothétique', 'prothèses sur implants'],
        dossier: {
          education: ['Université d’Istanbul, faculté de médecine dentaire (2012–2018)'],
          experience: ['Özel Altındiş (depuis 2025)', 'Özel Güneşli Erdem (2021–2024)', 'médecin-chef à Özel Avrasyadent (2018–2020)'],
        },
      },
      Italian: {
        specialty: 'Odontoiatria estetica e protesica',
        bio: 'Odontoiatria estetica e protesica. Specializzazione: smile design, odontoiatria estetica e protesica, protesi su impianti.',
        expertise: ['smile design', 'odontoiatria estetica e protesica', 'protesi su impianti'],
        dossier: {
          education: ['Università di Istanbul, Facoltà di Odontoiatria (2012–2018)'],
          experience: ['Özel Altındiş (dal 2025)', 'Özel Güneşli Erdem (2021–2024)', 'direttore sanitario presso Özel Avrasyadent (2018–2020)'],
        },
      },
      Spanish: {
        specialty: 'Odontología estética y protésica',
        bio: 'Odontología estética y protésica. Especialización: diseño de sonrisa, odontología estética y protésica, prótesis sobre implantes.',
        expertise: ['diseño de sonrisa', 'odontología estética y protésica', 'prótesis sobre implantes'],
        dossier: {
          education: ['Universidad de Estambul, Facultad de Odontología (2012–2018)'],
          experience: ['Özel Altındiş (desde 2025)', 'Özel Güneşli Erdem (2021–2024)', 'director médico en Özel Avrasyadent (2018–2020)'],
        },
      },
      Arabic: {
        specialty: 'طب الأسنان التجميلي والتعويضي',
        bio: 'طب الأسنان التجميلي والتعويضي. التخصص: تصميم الابتسامة، وطب الأسنان التجميلي والتعويضي، والتركيبات على الزرعات.',
        expertise: ['تصميم الابتسامة', 'طب الأسنان التجميلي والتعويضي', 'التركيبات على الزرعات'],
        dossier: {
          education: ['جامعة إسطنبول، كلية طب الأسنان (2012–2018)'],
          experience: ['Özel Altındiş (منذ 2025)', 'Özel Güneşli Erdem (2021–2024)', 'رئيس الأطباء في Özel Avrasyadent (2018–2020)'],
        },
      },
    },
  },
];

/** Builds a one-line specialty + years-of-experience-derived bio blurb for the Premium
 *  Proposal's minimal `Doctor` shape (English only — other languages use the doctor's own
 *  pre-written `translations[language].bio`, since natural phrasing/word order differs too
 *  much per language for safe fragment concatenation). Legacy `premiumDoctorCards()` printed
 *  specialty + a fixed set of treatment chips; this keeps the same tone in a single sentence. */
function bioFor(doctor: DoctorProfile): string {
  const focus = doctor.expertise?.slice(0, 3).join(', ') ?? doctor.treatments.slice(0, 3).join(', ');
  return `${doctor.specialty}${doctor.experience ? ` · ${doctor.experience} of experience` : ''}. Focus: ${focus}.`;
}

/** Adapts a full `DoctorProfile` to the minimal `Doctor` shape the Premium Proposal PDF
 *  generator (`src/lib/pdf/premium`) expects, in `language` — the same `QuotationLanguage`
 *  driving every other string in that PDF (`data.patient.language`). A doctor with a full CV
 *  (`doctorProfiles.ts`) prints that CV's title, specialization and portrait; the others fall
 *  back to the base English fields when `language` is English, or when there is no translation
 *  entry for the requested language yet (never a blank/missing card). `name` is never translated. */
export function toPdfDoctor(
  doctor: DoctorProfile,
  language: QuotationLanguage = 'English',
): { name: string; specialty: string; photoUrl: string; bio: string; expertise: string[] } {
  const cv = doctorCv(doctor.id, language);
  const t = language !== 'English' ? doctor.translations?.[language] : undefined;
  if (cv) {
    return {
      name: doctor.name,
      specialty: cv.title,
      photoUrl: doctorCvProfile(doctor.id)?.photoUrl ?? doctor.photoUrl,
      bio: `${capitalize(cv.specialization)}. ${capitalize(cv.roleInTreatment)}.`,
      expertise: t?.expertise ?? doctor.expertise ?? doctor.treatments,
    };
  }
  return {
    name: doctor.name,
    specialty: t?.specialty ?? doctor.specialty,
    photoUrl: doctor.photoUrl,
    bio: t?.bio ?? bioFor(doctor),
    expertise: t?.expertise ?? doctor.expertise ?? doctor.treatments,
  };
}

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);

/** The doctor printed on the editorial proposal's doctor slide, in `language`: the full CV from
 *  `doctorProfiles.ts` when the doctor has one; otherwise the pre-written `dossier` lines, or
 *  lines built from the profile (university/degree/years, clinic/period — proper nouns, so kept
 *  as recorded). */
export function toEditorialDoctor(doctor: DoctorProfile, language: QuotationLanguage = 'English'): EditorialDoctor {
  const cv = doctorCv(doctor.id, language);
  if (cv) {
    return {
      name: doctor.name,
      title: cv.title,
      roleInTreatment: cv.roleInTreatment,
      photoUrl: doctorCvProfile(doctor.id)?.photoUrl ?? doctor.photoUrl,
      education: [...cv.education],
      specialization: cv.specialization,
      experience: [...cv.experience],
    };
  }
  const t = language !== 'English' ? doctor.translations?.[language] : undefined;
  const dossier = t?.dossier ?? doctor.dossier;
  const education =
    dossier?.education ??
    doctor.education.slice(0, 2).map((entry) => {
      const years = entry.years ?? entry.year;
      return `${entry.university}, ${entry.degree}${years ? ` (${years})` : ''}`;
    });
  const experience =
    dossier?.experience ??
    (doctor.experienceHistory?.length
      ? doctor.experienceHistory.slice(0, 3).map((entry) => `${entry.clinic} (${entry.period})`)
      : doctor.experience
        ? [doctor.experience]
        : []);
  const specialization = (t?.expertise ?? doctor.expertise ?? doctor.treatments).slice(0, 4).join(language === 'Arabic' ? '، ' : ', ');
  return { name: doctor.name, title: t?.specialty ?? doctor.specialty, roleInTreatment: '', photoUrl: doctor.photoUrl, education, specialization, experience };
}
