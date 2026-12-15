/**
 * Complete, localized CVs of the doctors who lead Duty Clinic proposals, with their portraits.
 * These win over the shorter fields in `doctors.ts` on the 16:9 proposal's doctor slide and on
 * the classic A4 proposal's doctor cards (`toEditorialDoctor`, `toPdfDoctor`).
 *
 *  - Dr. Umut Yağız — from his CV ("DR umut CV.png", December 2026).
 *  - Dr. Dt. Elvin Guliyev — from "Dentist_CV_Dr_Elvin_Guliyev.pdf" (December 2026).
 *
 * Names are proper nouns and stay in Latin script in every language. `roleInTreatment` is the
 * doctor's part in the patient's treatment, written from the CV's specialization. Translations
 * are a careful professional rendering; a native-speaker review is still recommended.
 */
import type { QuotationLanguage } from '../lib/pdf/types';

export interface LocalizedDoctorCv {
  name: string;
  /** Professional title, e.g. "Aesthetic and Prosthetic Dentist". */
  title: string;
  /** What this doctor does in the patient's treatment. */
  roleInTreatment: string;
  education: readonly string[];
  /** Clinical focus, as one phrase (printed followed by a full stop). */
  specialization: string;
  /** Most recent first. */
  experience: readonly string[];
}

export interface DoctorCvProfile {
  /** `DoctorProfile.id` in `doctors.ts`. */
  doctorId: number;
  /** Portrait under public/assets/doctors. */
  photoUrl: string;
  source: string;
  cv: Readonly<Record<QuotationLanguage, LocalizedDoctorCv>>;
}

export const DOCTOR_CV_PROFILES = {
  umutYagiz: {
    doctorId: 5,
    photoUrl: '/assets/doctors/dr-umut-yagiz.jpg',
    source: 'Dr. Umut Yağız CV (December 2026)',
    cv: {
      English: {
        name: 'Dr. Umut Yağız',
        title: 'Aesthetic and Prosthetic Dentist',
        roleInTreatment: 'smile design and the prosthetic stage of your treatment — veneers, crowns and prosthetics on implants',
        education: ['Istanbul University, Faculty of Dentistry (2012–2018)'],
        specialization: 'smile design, aesthetic and prosthetic dentistry, implant-supported prosthetics',
        experience: ['Özel Altındiş (2025–present)', 'Özel Güneşli Erdem Hospital (2021–2024)', 'chief physician at Özel Avrasyadent (2018–2020)'],
      },
      Russian: {
        name: 'Dr. Umut Yağız',
        title: 'Стоматолог-эстетист и ортопед',
        roleInTreatment: 'дизайн улыбки и ортопедический этап вашего лечения — виниры, коронки и протезирование на имплантатах',
        education: ['Стамбульский университет, стоматологический факультет (2012–2018)'],
        specialization: 'дизайн улыбки, эстетическая и ортопедическая стоматология, протезирование на имплантатах',
        experience: ['Özel Altındiş (с 2025)', 'больница Özel Güneşli Erdem (2021–2024)', 'главврач Özel Avrasyadent (2018–2020)'],
      },
      French: {
        name: 'Dr. Umut Yağız',
        title: 'Chirurgien-dentiste esthétique et prothétique',
        roleInTreatment: 'le design du sourire et l’étape prothétique de votre traitement — facettes, couronnes et prothèses sur implants',
        education: ['Université d’Istanbul, faculté de médecine dentaire (2012–2018)'],
        specialization: 'design du sourire, dentisterie esthétique et prothétique, prothèses sur implants',
        experience: ['Özel Altındiş (depuis 2025)', 'hôpital Özel Güneşli Erdem (2021–2024)', 'médecin-chef à Özel Avrasyadent (2018–2020)'],
      },
      Italian: {
        name: 'Dr. Umut Yağız',
        title: 'Odontoiatra estetico e protesico',
        roleInTreatment: 'lo smile design e la fase protesica del suo trattamento — faccette, corone e protesi su impianti',
        education: ['Università di Istanbul, Facoltà di Odontoiatria (2012–2018)'],
        specialization: 'smile design, odontoiatria estetica e protesica, protesi su impianti',
        experience: ['Özel Altındiş (dal 2025)', 'ospedale Özel Güneşli Erdem (2021–2024)', 'direttore sanitario presso Özel Avrasyadent (2018–2020)'],
      },
      Spanish: {
        name: 'Dr. Umut Yağız',
        title: 'Odontólogo estético y protésico',
        roleInTreatment: 'el diseño de sonrisa y la fase protésica de su tratamiento — carillas, coronas y prótesis sobre implantes',
        education: ['Universidad de Estambul, Facultad de Odontología (2012–2018)'],
        specialization: 'diseño de sonrisa, odontología estética y protésica, prótesis sobre implantes',
        experience: ['Özel Altındiş (desde 2025)', 'hospital Özel Güneşli Erdem (2021–2024)', 'director médico en Özel Avrasyadent (2018–2020)'],
      },
      Arabic: {
        name: 'Dr. Umut Yağız',
        title: 'طبيب أسنان تجميلي وتعويضي',
        roleInTreatment: 'تصميم الابتسامة والمرحلة التعويضية من علاجك — القشور والتيجان والتركيبات على الزرعات',
        education: ['جامعة إسطنبول، كلية طب الأسنان (2012–2018)'],
        specialization: 'تصميم الابتسامة، وطب الأسنان التجميلي والتعويضي، والتركيبات على الزرعات',
        experience: ['Özel Altındiş (منذ 2025)', 'مستشفى Özel Güneşli Erdem (2021–2024)', 'رئيس الأطباء في Özel Avrasyadent (2018–2020)'],
      },
    },
  },
  elvinGuliyev: {
    doctorId: 3,
    photoUrl: '/assets/doctors/dr-elvin-guliyev.jpg',
    source: 'Dentist_CV_Dr_Elvin_Guliyev.pdf (December 2026)',
    cv: {
      English: {
        name: 'Dr. Dt. Elvin Guliyev',
        title: 'Specialist in Oral, Dental and Maxillofacial Surgery',
        roleInTreatment: 'the surgical stage of your treatment — implant placement, sinus lifts and bone grafting',
        education: [
          'PhD in Oral and Maxillofacial Surgery, Erciyes University (2016–2021)',
          'Turkish equivalency (STS), Ministry of Health / YÖK (2014–2016)',
          'Doctor of Dental Surgery (DDS), Azerbaijan Medical University (2009–2014)',
        ],
        specialization: 'standard, zygomatic and subperiosteal implants, sinus lifts, ridge splitting, bone grafting, orthognathic jaw surgery',
        experience: [
          'Duty Medical & AvroDent Turkey, Istanbul (2023–present)',
          'Oral and Dental Health Center, Istanbul (May–Nov 2023)',
          'Attelia Dental Center, Antalya (Sep 2022 – Apr 2023)',
          'Okan University Dental Hospital, Istanbul (Mar–Sep 2022)',
          'Kayseri Dental Health Center (Aug 2021 – Mar 2022)',
        ],
      },
      Russian: {
        name: 'Dr. Dt. Elvin Guliyev',
        title: 'Специалист по хирургии полости рта и челюстно-лицевой хирургии',
        roleInTreatment: 'хирургический этап вашего лечения — установка имплантатов, синус-лифтинг и костная пластика',
        education: [
          'PhD по челюстно-лицевой хирургии, Университет Эрджиес (2016–2021)',
          'подтверждение диплома в Турции (STS), Минздрав / YÖK (2014–2016)',
          'Доктор стоматологической хирургии (DDS), Азербайджанский медицинский университет (2009–2014)',
        ],
        specialization: 'стандартные, скуловые и поднадкостничные имплантаты, синус-лифтинг, расщепление альвеолярного гребня, костная пластика, ортогнатическая хирургия челюстей',
        experience: [
          'Duty Medical и AvroDent Turkey, Стамбул (с 2023)',
          'Oral and Dental Health Center, Стамбул (май–ноябрь 2023)',
          'Attelia Dental Center, Анталья (сентябрь 2022 – апрель 2023)',
          'стоматологическая клиника Университета Окан, Стамбул (март–сентябрь 2022)',
          'Kayseri Dental Health Center (август 2021 – март 2022)',
        ],
      },
      French: {
        name: 'Dr. Dt. Elvin Guliyev',
        title: 'Spécialiste en chirurgie orale, dentaire et maxillo-faciale',
        roleInTreatment: 'l’étape chirurgicale de votre traitement — pose des implants, sinus lift et greffes osseuses',
        education: [
          'Doctorat (PhD) en chirurgie orale et maxillo-faciale, Université Erciyes (2016–2021)',
          'équivalence turque (STS), ministère de la Santé / YÖK (2014–2016)',
          'Docteur en chirurgie dentaire (DDS), Université de médecine d’Azerbaïdjan (2009–2014)',
        ],
        specialization: 'implants standard, zygomatiques et sous-périostés, sinus lift, expansion de crête, greffes osseuses, chirurgie orthognathique',
        experience: [
          'Duty Medical et AvroDent Turkey, Istanbul (depuis 2023)',
          'Oral and Dental Health Center, Istanbul (mai–nov. 2023)',
          'Attelia Dental Center, Antalya (sept. 2022 – avr. 2023)',
          'hôpital dentaire de l’Université Okan, Istanbul (mars–sept. 2022)',
          'Kayseri Dental Health Center (août 2021 – mars 2022)',
        ],
      },
      Italian: {
        name: 'Dr. Dt. Elvin Guliyev',
        title: 'Specialista in chirurgia orale, dentale e maxillo-facciale',
        roleInTreatment: 'la fase chirurgica del suo trattamento — inserimento degli impianti, rialzo del seno mascellare e innesti ossei',
        education: [
          'Dottorato (PhD) in chirurgia orale e maxillo-facciale, Università Erciyes (2016–2021)',
          'equipollenza turca (STS), Ministero della Salute / YÖK (2014–2016)',
          'Dottore in chirurgia odontoiatrica (DDS), Università medica dell’Azerbaigian (2009–2014)',
        ],
        specialization: 'impianti standard, zigomatici e sottoperiostei, rialzo del seno mascellare, split crest, innesti ossei, chirurgia ortognatica',
        experience: [
          'Duty Medical e AvroDent Turkey, Istanbul (dal 2023)',
          'Oral and Dental Health Center, Istanbul (mag.–nov. 2023)',
          'Attelia Dental Center, Antalya (set. 2022 – apr. 2023)',
          'ospedale odontoiatrico dell’Università Okan, Istanbul (mar.–set. 2022)',
          'Kayseri Dental Health Center (ago. 2021 – mar. 2022)',
        ],
      },
      Spanish: {
        name: 'Dr. Dt. Elvin Guliyev',
        title: 'Especialista en cirugía oral, dental y maxilofacial',
        roleInTreatment: 'la fase quirúrgica de su tratamiento — colocación de implantes, elevación de seno e injertos óseos',
        education: [
          'Doctorado (PhD) en cirugía oral y maxilofacial, Universidad Erciyes (2016–2021)',
          'homologación turca (STS), Ministerio de Sanidad / YÖK (2014–2016)',
          'Doctor en Cirugía Dental (DDS), Universidad Médica de Azerbaiyán (2009–2014)',
        ],
        specialization: 'implantes estándar, cigomáticos y subperiósticos, elevación de seno, expansión de cresta, injertos óseos, cirugía ortognática',
        experience: [
          'Duty Medical y AvroDent Turkey, Estambul (desde 2023)',
          'Oral and Dental Health Center, Estambul (may.–nov. 2023)',
          'Attelia Dental Center, Antalya (sept. 2022 – abr. 2023)',
          'hospital dental de la Universidad Okan, Estambul (mar.–sept. 2022)',
          'Kayseri Dental Health Center (ago. 2021 – mar. 2022)',
        ],
      },
      Arabic: {
        name: 'Dr. Dt. Elvin Guliyev',
        title: 'أخصائي جراحة الفم والأسنان والوجه والفكين',
        roleInTreatment: 'المرحلة الجراحية من علاجك — زراعة الأسنان ورفع الجيب الأنفي وتطعيم العظم',
        education: [
          'دكتوراه (PhD) في جراحة الفم والوجه والفكين، جامعة أرجييس (2016–2021)',
          'معادلة الشهادة في تركيا (STS)، وزارة الصحة / YÖK (2014–2016)',
          'دكتور في جراحة الأسنان (DDS)، جامعة أذربيجان الطبية (2009–2014)',
        ],
        specialization: 'الزرعات العادية والزيجوماتيكية وتحت السمحاقية، رفع الجيب الأنفي، توسيع الحافة السنخية، تطعيم العظم، جراحة تقويم الفكين',
        experience: [
          'Duty Medical و AvroDent Turkey، إسطنبول (منذ 2023)',
          'Oral and Dental Health Center، إسطنبول (مايو–نوفمبر 2023)',
          'Attelia Dental Center، أنطاليا (سبتمبر 2022 – أبريل 2023)',
          'مستشفى الأسنان بجامعة أوكان، إسطنبول (مارس–سبتمبر 2022)',
          'Kayseri Dental Health Center (أغسطس 2021 – مارس 2022)',
        ],
      },
    },
  },
} as const satisfies Record<string, DoctorCvProfile>;

const PROFILES: readonly DoctorCvProfile[] = Object.values(DOCTOR_CV_PROFILES);

/** The CV profile of a doctor (by `DoctorProfile.id`), or undefined for doctors without one. */
export function doctorCvProfile(doctorId: number): DoctorCvProfile | undefined {
  return PROFILES.find((profile) => profile.doctorId === doctorId);
}

/** A doctor's CV in `language`, or undefined for doctors without a CV profile. */
export function doctorCv(doctorId: number, language: QuotationLanguage): LocalizedDoctorCv | undefined {
  return doctorCvProfile(doctorId)?.cv[language];
}
