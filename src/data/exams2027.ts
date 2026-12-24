export type CategoryId =
  | 'ur'
  | 'obc'
  | 'scst'
  | 'pwbd_ur'
  | 'pwbd_obc'
  | 'pwbd_scst';

export interface ReservationCategory {
  id: CategoryId;
  label: string;
  shortLabel: string;
  relaxationYears: number;
  note: string;
}

export const RESERVATION_CATEGORIES: ReservationCategory[] = [
  {
    id: 'ur',
    label: 'General / UR / EWS',
    shortLabel: 'UR / EWS',
    relaxationYears: 0,
    note: 'Standard unreserved age bracket (+0 yrs)',
  },
  {
    id: 'obc',
    label: 'OBC (Non-Creamy Layer)',
    shortLabel: 'OBC (NCL)',
    relaxationYears: 3,
    note: 'Standard Central Govt relaxation (+3 yrs)',
  },
  {
    id: 'scst',
    label: 'SC / ST',
    shortLabel: 'SC / ST',
    relaxationYears: 5,
    note: 'Scheduled Caste / Tribe relaxation (+5 yrs)',
  },
  {
    id: 'pwbd_ur',
    label: 'PwBD (General / EWS)',
    shortLabel: 'PwBD (UR)',
    relaxationYears: 10,
    note: 'Persons with Benchmark Disabilities (+10 yrs)',
  },
  {
    id: 'pwbd_obc',
    label: 'PwBD + OBC (NCL)',
    shortLabel: 'PwBD + OBC',
    relaxationYears: 13,
    note: 'Combined PwBD + OBC relaxation (+13 yrs)',
  },
  {
    id: 'pwbd_scst',
    label: 'PwBD + SC / ST',
    shortLabel: 'PwBD + SC/ST',
    relaxationYears: 15,
    note: 'Combined PwBD + SC/ST relaxation (+15 yrs)',
  },
];

export interface CutoffPreset {
  id: string;
  label: string;
  sublabel: string;
  iso: string; // 'today' handled dynamically
}

export const CUTOFF_PRESETS_2027: CutoffPreset[] = [
  {
    id: 'jan-2027',
    label: '01 Jan 2027',
    sublabel: 'SSC GD, State Police, WBPSC, Early Notices',
    iso: '2027-01-01',
  },
  {
    id: 'aug-2027',
    label: '01 Aug 2027',
    sublabel: 'UPSC CSE IAS 2027, SSC CGL, CHSL',
    iso: '2027-08-01',
  },
  {
    id: 'jul-2027',
    label: '01 Jul 2027',
    sublabel: 'IBPS PO/Clerk, SBI, RRB Banking & Railway',
    iso: '2027-07-01',
  },
  {
    id: 'today',
    label: "Today's Date",
    sublabel: 'Check current exact age today',
    iso: 'today',
  },
];

export interface AgeBracketPreset {
  label: string;
  min: number;
  max: number;
  hint: string;
}

export const AGE_BRACKET_PRESETS: AgeBracketPreset[] = [
  { label: '18 – 27 yrs', min: 18, max: 27, hint: 'SSC CHSL / MTS / Group C' },
  { label: '18 – 30 yrs', min: 18, max: 30, hint: 'SSC CGL / IBPS / RRB' },
  { label: '21 – 32 yrs', min: 21, max: 32, hint: 'UPSC Civil Services (IAS)' },
  { label: '18 – 40 yrs', min: 18, max: 40, hint: 'WBPSC / State PSC' },
];

export type QualificationLevel = '10th' | '12th' | 'graduate';

export const QUALIFICATION_OPTIONS: { id: QualificationLevel; label: string; rank: number }[] = [
  { id: '10th', label: '10th Pass (Matric)', rank: 1 },
  { id: '12th', label: '12th Pass (10+2)', rank: 2 },
  { id: 'graduate', label: 'Graduate / Degree', rank: 3 },
];

export interface ExamDefinition2027 {
  id: string;
  name: string;
  conductingBody: string;
  cutoffIso: string;
  cutoffLabel: string;
  minAge: number;
  maxAge: number;
  qualification: QualificationLevel;
  qualificationLabel: string;
  relaxationAllowed: boolean;
  strictUpperBoundary?: boolean;
  attemptsNote: Partial<Record<CategoryId, string>>;
  postNote: string;
  cycleGroup: 'Civil Services' | 'SSC' | 'Banking' | 'Railways' | 'Defence' | 'State PSC';
}

export const EXAMS_2027: ExamDefinition2027[] = [
  {
    id: 'upsc-cse-2027',
    name: 'UPSC CSE 2027',
    conductingBody: 'Union Public Service Commission',
    cutoffIso: '2027-08-01',
    cutoffLabel: '01 Aug 2027',
    minAge: 21,
    maxAge: 32,
    qualification: 'graduate',
    qualificationLabel: 'Graduate',
    relaxationAllowed: true,
    strictUpperBoundary: true,
    attemptsNote: {
      ur: 'Max 6 attempts',
      obc: 'Max 9 attempts',
      scst: 'Unlimited attempts',
      pwbd_ur: 'Max 9 attempts',
      pwbd_obc: 'Max 9 attempts',
      pwbd_scst: 'Unlimited attempts',
    },
    postNote: 'IAS, IPS, IFS & Central Services Group A/B',
    cycleGroup: 'Civil Services',
  },
  {
    id: 'ssc-cgl-2027',
    name: 'SSC CGL 2027',
    conductingBody: 'Staff Selection Commission',
    cutoffIso: '2027-08-01',
    cutoffLabel: '01 Aug 2027',
    minAge: 18,
    maxAge: 30,
    qualification: 'graduate',
    qualificationLabel: 'Graduate',
    relaxationAllowed: true,
    strictUpperBoundary: false,
    attemptsNote: {
      ur: 'No attempt cap',
      obc: 'No attempt cap',
      scst: 'No attempt cap',
      pwbd_ur: 'No attempt cap',
      pwbd_obc: 'No attempt cap',
      pwbd_scst: 'No attempt cap',
    },
    postNote: 'ASO, Inspector, Auditor (some posts 18–27 or 18–32)',
    cycleGroup: 'SSC',
  },
  {
    id: 'ssc-chsl-2027',
    name: 'SSC CHSL 2027',
    conductingBody: 'Staff Selection Commission',
    cutoffIso: '2027-08-01',
    cutoffLabel: '01 Aug 2027',
    minAge: 18,
    maxAge: 27,
    qualification: '12th',
    qualificationLabel: '12th Pass',
    relaxationAllowed: true,
    strictUpperBoundary: false,
    attemptsNote: {
      ur: 'No attempt cap',
      obc: 'No attempt cap',
      scst: 'No attempt cap',
      pwbd_ur: 'No attempt cap',
      pwbd_obc: 'No attempt cap',
      pwbd_scst: 'No attempt cap',
    },
    postNote: 'LDC, JSA & Data Entry Operator (DEO)',
    cycleGroup: 'SSC',
  },
  {
    id: 'ssc-gd-2027',
    name: 'SSC GD 2027',
    conductingBody: 'Staff Selection Commission',
    cutoffIso: '2027-01-01',
    cutoffLabel: '01 Jan 2027',
    minAge: 18,
    maxAge: 23,
    qualification: '10th',
    qualificationLabel: '10th Pass',
    relaxationAllowed: true,
    strictUpperBoundary: false,
    attemptsNote: {
      ur: 'No attempt cap',
      obc: 'No attempt cap',
      scst: 'No attempt cap',
      pwbd_ur: 'Physical standards apply',
      pwbd_obc: 'Physical standards apply',
      pwbd_scst: 'Physical standards apply',
    },
    postNote: 'Constable (GD) in CAPFs, SSF & Rifleman',
    cycleGroup: 'SSC',
  },
  {
    id: 'ibps-po-2027',
    name: 'IBPS PO 2027',
    conductingBody: 'Institute of Banking Personnel Selection',
    cutoffIso: '2027-07-01',
    cutoffLabel: '01 Jul 2027',
    minAge: 20,
    maxAge: 30,
    qualification: 'graduate',
    qualificationLabel: 'Graduate',
    relaxationAllowed: true,
    strictUpperBoundary: false,
    attemptsNote: {
      ur: 'No attempt cap',
      obc: 'No attempt cap',
      scst: 'No attempt cap',
      pwbd_ur: 'No attempt cap',
      pwbd_obc: 'No attempt cap',
      pwbd_scst: 'No attempt cap',
    },
    postNote: 'Probationary Officer / Management Trainee',
    cycleGroup: 'Banking',
  },
  {
    id: 'ibps-clerk-2027',
    name: 'IBPS Clerk 2027',
    conductingBody: 'Institute of Banking Personnel Selection',
    cutoffIso: '2027-07-01',
    cutoffLabel: '01 Jul 2027',
    minAge: 20,
    maxAge: 28,
    qualification: 'graduate',
    qualificationLabel: 'Graduate',
    relaxationAllowed: true,
    strictUpperBoundary: false,
    attemptsNote: {
      ur: 'No attempt cap',
      obc: 'No attempt cap',
      scst: 'No attempt cap',
      pwbd_ur: 'No attempt cap',
      pwbd_obc: 'No attempt cap',
      pwbd_scst: 'No attempt cap',
    },
    postNote: 'Customer Service Associate (CSA) across PSU banks',
    cycleGroup: 'Banking',
  },
  {
    id: 'sbi-po-2027',
    name: 'SBI PO 2027',
    conductingBody: 'State Bank of India',
    cutoffIso: '2027-04-01',
    cutoffLabel: '01 Apr 2027',
    minAge: 21,
    maxAge: 30,
    qualification: 'graduate',
    qualificationLabel: 'Graduate',
    relaxationAllowed: true,
    strictUpperBoundary: false,
    attemptsNote: {
      ur: 'Max 4 attempts (Mains)',
      obc: 'Max 7 attempts (Mains)',
      scst: 'Unlimited attempts',
      pwbd_ur: 'Max 7 attempts (Mains)',
      pwbd_obc: 'Max 7 attempts (Mains)',
      pwbd_scst: 'Unlimited attempts',
    },
    postNote: 'Probationary Officer in State Bank of India',
    cycleGroup: 'Banking',
  },
  {
    id: 'rrb-ntpc-2027',
    name: 'RRB NTPC 2027',
    conductingBody: 'Railway Recruitment Boards',
    cutoffIso: '2027-07-01',
    cutoffLabel: '01 Jul 2027',
    minAge: 18,
    maxAge: 33,
    qualification: '12th',
    qualificationLabel: '12th / Graduate',
    relaxationAllowed: true,
    strictUpperBoundary: false,
    attemptsNote: {
      ur: 'No attempt cap',
      obc: 'No attempt cap',
      scst: 'No attempt cap',
      pwbd_ur: 'No attempt cap',
      pwbd_obc: 'No attempt cap',
      pwbd_scst: 'No attempt cap',
    },
    postNote: 'Clerk (18–33 yrs 12th) & Station Master / Goods Guard (Grad)',
    cycleGroup: 'Railways',
  },
  {
    id: 'crpf-2027',
    name: 'CRPF Recruitment 2027',
    conductingBody: 'Central Reserve Police Force',
    cutoffIso: '2027-08-01',
    cutoffLabel: '01 Aug 2027',
    minAge: 18,
    maxAge: 25,
    qualification: '10th',
    qualificationLabel: '10th / 12th Pass',
    relaxationAllowed: true,
    strictUpperBoundary: false,
    attemptsNote: {
      ur: 'No attempt cap',
      obc: 'No attempt cap',
      scst: 'No attempt cap',
      pwbd_ur: 'Physical standards apply',
      pwbd_obc: 'Physical standards apply',
      pwbd_scst: 'Physical standards apply',
    },
    postNote: 'Head Constable (Min) & Tradesman / Technical posts',
    cycleGroup: 'Defence',
  },
  {
    id: 'wbpsc-2027',
    name: 'WBPSC Clerkship / Misc 2027',
    conductingBody: 'West Bengal Public Service Commission',
    cutoffIso: '2027-01-01',
    cutoffLabel: '01 Jan 2027',
    minAge: 18,
    maxAge: 40,
    qualification: '10th',
    qualificationLabel: '10th Pass (Misc: Grad)',
    relaxationAllowed: true,
    strictUpperBoundary: false,
    attemptsNote: {
      ur: 'No attempt cap',
      obc: 'No attempt cap (+3 yrs WB)',
      scst: 'No attempt cap (+5 yrs WB)',
      pwbd_ur: 'Up to 45 yrs max (WB rule)',
      pwbd_obc: 'Up to 45 yrs max (WB rule)',
      pwbd_scst: 'Up to 45 yrs max (WB rule)',
    },
    postNote: 'Lower Division Assistant & Miscellaneous Services',
    cycleGroup: 'State PSC',
  },
  {
    id: 'nda-2027',
    name: 'NDA 2027',
    conductingBody: 'Union Public Service Commission',
    cutoffIso: '2027-07-01',
    cutoffLabel: '01 Jul 2027',
    minAge: 16.5,
    maxAge: 19.5,
    qualification: '12th',
    qualificationLabel: '12th Pass / Appearing',
    relaxationAllowed: false,
    strictUpperBoundary: false,
    attemptsNote: {
      ur: 'No category relaxation',
      obc: 'No category relaxation',
      scst: 'No category relaxation',
      pwbd_ur: 'Medical fitness required',
      pwbd_obc: 'Medical fitness required',
      pwbd_scst: 'Medical fitness required',
    },
    postNote: 'National Defence Academy (Army, Navy & Air Force)',
    cycleGroup: 'Defence',
  },
  {
    id: 'cds-2027',
    name: 'CDS 2027',
    conductingBody: 'Union Public Service Commission',
    cutoffIso: '2027-07-01',
    cutoffLabel: '01 Jul 2027',
    minAge: 19,
    maxAge: 24,
    qualification: 'graduate',
    qualificationLabel: 'Graduate',
    relaxationAllowed: false,
    strictUpperBoundary: false,
    attemptsNote: {
      ur: 'No category relaxation',
      obc: 'No category relaxation',
      scst: 'No category relaxation',
      pwbd_ur: 'Medical fitness required',
      pwbd_obc: 'Medical fitness required',
      pwbd_scst: 'Medical fitness required',
    },
    postNote: 'IMA / INA / AFA / OTA Combined Defence Services',
    cycleGroup: 'Defence',
  },
];

export const PARTNER_TOOLS = [
  {
    name: 'ExamPhotoKit',
    url: 'https://studentexamkit.examphotokit.workers.dev/',
    description: 'Resize passport photo & signature to exact SSC, UPSC, IBPS & RRB pixel/KB rules.',
  },
  {
    name: 'CampusToolKit',
    url: 'https://campustoolkit.examphotokit.workers.dev/',
    description: 'Free student GPA, CGPA-to-percentage, and academic utility calculators.',
  },
];
