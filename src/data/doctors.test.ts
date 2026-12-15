import { describe, expect, it } from 'vitest';
import { DOCTORS, ELVIN_GULIYEV_ID, UMUT_YAGIZ_ID, defaultLeadDoctorId, toPdfDoctor } from './doctors';
import { doctorCv } from './doctorProfiles';
import { QUOTATION_LANGUAGES } from '../lib/pdf/types';

describe('the clinic’s doctors', () => {
  it('only Dr. Umut Yağız and Dr. Dt. Elvin Guliyev', () => {
    expect(DOCTORS.map((doctor) => doctor.name)).toEqual(['Dr. Umut Yağız', 'Dr. Dt. Elvin Guliyev']);
  });

  it('implants or a bridge are led by Dr. Elvin; crowns and veneers by Dr. Umut', () => {
    expect(defaultLeadDoctorId({ implants: 4, bridges: 0 })).toBe(ELVIN_GULIYEV_ID);
    expect(defaultLeadDoctorId({ implants: 0, bridges: 1 })).toBe(ELVIN_GULIYEV_ID);
    expect(defaultLeadDoctorId({ implants: 0, bridges: 0 })).toBe(UMUT_YAGIZ_ID);
  });
});

describe('toPdfDoctor', () => {
  it('prints each doctor’s own full CV in every language, never the other doctor’s', () => {
    for (const doctor of DOCTORS) {
      for (const language of QUOTATION_LANGUAGES) {
        const pdf = toPdfDoctor(doctor, language);
        const cv = doctorCv(doctor.id, language)!;
        expect(pdf.name).toBe(doctor.name); // never translated
        expect(pdf.specialty).toBe(cv.title);
        expect(pdf.cv?.education).toEqual([...cv.education]);
        expect(pdf.cv?.experience).toEqual([...cv.experience]);
        expect(pdf.cv?.roleInTreatment).toBe(cv.roleInTreatment);
        expect(pdf.photoUrl).toMatch(/^\/assets\/doctors\/dr-/);
      }
    }
  });
});
