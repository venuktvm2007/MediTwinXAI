/**
 * MediTwinXAI - Fictional Sample Dataset
 *
 * IMPORTANT SAFETY NOTICE:
 * All profiles, dates, lab measurements, and notes in this file are 100% FICTIONAL.
 * They are provided strictly for educational demonstration of the MediTwinXAI prototype
 * and do not represent any real person or clinical record.
 */

export const SAFETY_NOTICE =
  'This educational prototype does not provide medical advice or a diagnosis. Review results with a qualified healthcare professional.';

export const DEMO_USER = {
  id: 'demo-alex-rivera',
  name: 'Alex Rivera (Fictional Demo)',
  email: 'demo-student@meditwinxai.edu',
  role: 'Demo Student Profile',
  isDemo: true,
  createdAt: '2026-01-10',
};

export const DEMO_REPORTS = [
  {
    id: 'demo-rep-2026-11-12',
    title: 'Comprehensive Checkup Panel (Fictional Sample)',
    category: 'Multi-Panel Lab',
    reportDate: '2026-11-12',
    uploadedAt: '2026-11-12T09:30:00Z',
    sourceType: 'demo',
    sourceFileName: 'fictional_nov2026_lab_report.pdf',
    isFictionalDemo: true,
    labVarianceNote:
      'Reference intervals shown here reflect the sample laboratory printout. Ranges can vary by lab, testing method, age, and patient context.',
    rawText: [
      'NORTHSTAR DIAGNOSTIC LAB (FICTIONAL DEMO LAB)',
      'Patient: Alex Rivera (FICTIONAL SAMPLE - NOT A REAL PATIENT)',
      'Collection Date: 2026-11-12',
      'Panel: Complete Blood Count, Metabolic & Lipid Screen',
      '',
      'Hemoglobin (Hb): 13.1 g/dL (Ref: 13.5 - 17.5)',
      'White Blood Cells (WBC): 6.4 x10^3/uL (Ref: 4.5 - 11.0)',
      'Platelets: 248 x10^3/uL (Ref: 150 - 450)',
      'Fasting Glucose: 104 mg/dL (Ref: 70 - 99)',
      'Total Cholesterol: 196 mg/dL (Ref: < 200)',
      'LDL Cholesterol: 118 mg/dL (Ref: < 100)',
      'HDL Cholesterol: 52 mg/dL (Ref: > 40)',
      'Triglycerides: 130 mg/dL (Ref: < 150)',
      'Creatinine: 0.94 mg/dL (Ref: 0.70 - 1.30)',
      'Vitamin D (25-OH): 27 ng/mL',
    ].join('\n'),
  },
  {
    id: 'demo-rep-2026-08-22',
    title: 'Follow-Up Metabolic & Lipid Screen (Fictional Sample)',
    category: 'Metabolic & Lipid',
    reportDate: '2026-08-22',
    uploadedAt: '2026-08-22T10:15:00Z',
    sourceType: 'demo',
    sourceFileName: 'fictional_aug2026_metabolic_lipid.png',
    isFictionalDemo: true,
    labVarianceNote:
      'Reference intervals shown here reflect the sample laboratory printout. Ranges can vary by lab, testing method, age, and patient context.',
    rawText: [
      'NORTHSTAR DIAGNOSTIC LAB (FICTIONAL DEMO LAB)',
      'Patient: Alex Rivera (FICTIONAL SAMPLE - NOT A REAL PATIENT)',
      'Report Date: 2026-08-22',
      '',
      'Hemoglobin (Hb): 13.8 g/dL (Ref: 13.5 - 17.5)',
      'White Blood Cells (WBC): 7.1 x10^3/uL (Ref: 4.5 - 11.0)',
      'Platelets: 256 x10^3/uL (Ref: 150 - 450)',
      'Fasting Glucose: 109 mg/dL (Ref: 70 - 99)',
      'Total Cholesterol: 208 mg/dL (Ref: < 200)',
      'LDL Cholesterol: 129 mg/dL (Ref: < 100)',
      'HDL Cholesterol: 49 mg/dL (Ref: > 40)',
      'Triglycerides: 148 mg/dL (Ref: < 150)',
      'Creatinine: 0.96 mg/dL (Ref: 0.70 - 1.30)',
    ].join('\n'),
  },
  {
    id: 'demo-rep-2026-05-18',
    title: 'Spring Wellness Blood Work (Fictional Sample)',
    category: 'Hematology & Metabolic',
    reportDate: '2026-05-18',
    uploadedAt: '2026-05-18T08:45:00Z',
    sourceType: 'demo',
    sourceFileName: 'fictional_may2026_wellness.pdf',
    isFictionalDemo: true,
    labVarianceNote:
      'Reference intervals shown here reflect the sample laboratory printout. Ranges can vary by lab, testing method, age, and patient context.',
    rawText: [
      'NORTHSTAR DIAGNOSTIC LAB (FICTIONAL DEMO LAB)',
      'Patient: Alex Rivera (FICTIONAL SAMPLE - NOT A REAL PATIENT)',
      'Date: 2026-05-18',
      '',
      'Hemoglobin (Hb): 14.2 g/dL (Ref: 13.5 - 17.5)',
      'White Blood Cells (WBC): 6.9 x10^3/uL (Ref: 4.5 - 11.0)',
      'Platelets: 240 x10^3/uL (Ref: 150 - 450)',
      'Fasting Glucose: 97 mg/dL (Ref: 70 - 99)',
      'Total Cholesterol: 214 mg/dL (Ref: < 200)',
      'LDL Cholesterol: 136 mg/dL (Ref: < 100)',
      'HDL Cholesterol: 47 mg/dL (Ref: > 40)',
      'Triglycerides: 155 mg/dL (Ref: < 150)',
      'Creatinine: 0.92 mg/dL (Ref: 0.70 - 1.30)',
    ].join('\n'),
  },
];

export const SAMPLE_OCR_PRESETS = [
  {
    id: 'routine-panel',
    label: 'Fictional Routine Lab Image (for OCR test)',
    title: 'Sample Routine Blood Panel (Fictional)',
    lines: [
      'HORIZON STUDENT HEALTH LAB (FICTIONAL SAMPLE)',
      'Date: 2026-12-01',
      'Patient: Fictional Sample User',
      '',
      'Hemoglobin: 14.1 g/dL (Ref: 13.5 - 17.5)',
      'WBC: 6.7 x10^3/uL (Ref: 4.5 - 11.0)',
      'Fasting Glucose: 102 mg/dL (Ref: 70 - 99)',
      'LDL Cholesterol: 112 mg/dL (Ref: < 100)',
      'HDL Cholesterol: 55 mg/dL (Ref: > 40)',
      'TSH: 2.3 mIU/L (Ref: 0.4 - 4.0)',
    ],
  },
  {
    id: 'urgent-flag-sample',
    label: 'Fictional Report with Urgent Flag (Safety Demo)',
    title: 'Sample Flagged Report (Fictional Safety Test)',
    lines: [
      'HORIZON STUDENT HEALTH LAB (FICTIONAL SAMPLE)',
      'Date: 2026-12-02',
      'NOTICE: CRITICAL VALUE ALERT - CALL PHYSICIAN IMMEDIATELY',
      '',
      'Potassium: 6.2 mmol/L (Ref: 3.5 - 5.1) CRITICAL HIGH',
      'Creatinine: 1.95 mg/dL (Ref: 0.70 - 1.30)',
      'Hemoglobin: 11.8 g/dL (Ref: 13.5 - 17.5)',
    ],
  },
];
