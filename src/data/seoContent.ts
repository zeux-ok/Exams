export type ToolSlug = 'age-calculator' | 'dob-window' | 'exam-matcher' | 'typing-test';

export const BASE_SITE_URL = 'https://examage2027kit.examphotokit.workers.dev/';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ToolSeoConfig {
  slug: ToolSlug;
  navLabel: string;
  shortTitle: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  guideHeading: string;
  guideParagraphs: string[];
  faqs: FaqItem[];
}

export const TOOL_ORDER: ToolSlug[] = [
  'age-calculator',
  'dob-window',
  'exam-matcher',
  'typing-test',
];

export const TOOL_SEO_MAP: Record<ToolSlug, ToolSeoConfig> = {
  'age-calculator': {
    slug: 'age-calculator',
    navLabel: 'Age Calculator',
    shortTitle: '2027 Exact Age Calculator',
    metaTitle: '2027 Govt Exam Age & Category Calculator | ExamAge2027Kit',
    metaDescription:
      'Calculate exact age in years, months, and days for 2027 Indian govt exams as on 01 Jan, 01 Jul, or 01 Aug 2027 with OBC, SC, ST & PwBD relaxation.',
    h1: '2027 Exact Age & Category Eligibility Calculator',
    subtitle:
      'Verify your exact age on official 2027 cut-off dates with leap-year accuracy and Central/State reservation relaxations.',
    guideHeading: 'How 2027 Government Exam Age Limits & Category Relaxations Work',
    guideParagraphs: [
      'Every Indian central and state recruitment board specifies a single reckoning date—also called the crucial or cut-off date—to determine whether a candidate meets minimum and maximum age limits. In 2027 recruitment cycles, two primary cut-off dates dominate official notifications: 01 January 2027 (commonly used by SSC GD Constable, State Police, WBPSC Clerkship/Miscellaneous, and early-year notifications) and 01 August 2027 (the standard reckoning date for UPSC Civil Services IAS 2027, SSC CGL, SSC CHSL, and late-year notices). Major banking and railway boards such as IBPS PO, IBPS Clerk, and RRB NTPC typically use 01 July 2027 (or 01 April 2027 for SBI PO).',
      'To avoid manual subtraction mistakes across leap years (such as 29 February 2000 or 2004), this calculator computes calendar differences using exact UTC month lengths. Your reservation category relaxation is added strictly to the upper age limit while the minimum age limit remains unchanged. Standard Government of India upper-age relaxations provide +3 years for OBC (Non-Creamy Layer), +5 years for SC/ST, +10 years for PwBD (General/EWS), +13 years for PwBD + OBC, and +15 years for PwBD + SC/ST.',
      'Always double-check your Date of Birth against your Matriculation (10th standard) certificate before submitting any 2027 online form, because recruitment commissions treat the 10th marksheet DOB as final during document verification. Ex-Servicemen, Central Government employees, and state-domicile candidates may qualify for additional conditional relaxations specified inside individual PDF notifications.',
    ],
    faqs: [
      {
        question: 'Which cut-off date applies to UPSC CSE 2027 and SSC CGL 2027?',
        answer:
          'UPSC Civil Services (IAS) 2027 and SSC CGL/CHSL typically calculate candidate age as on 01 August 2027. Always verify the exact date printed in the official 2027 notification PDF once released.',
      },
      {
        question: 'Does OBC, SC, or ST age relaxation lower the minimum age limit?',
        answer:
          'No. Reservation category relaxation (+3 yrs for OBC NCL, +5 yrs for SC/ST, +10/+13/+15 yrs for PwBD) only extends the maximum upper age limit. Minimum age limits (such as 18, 20, or 21 years) apply equally to all categories.',
      },
      {
        question: 'Are leap-year birthdays like 29 February handled accurately?',
        answer:
          'Yes. All date arithmetic runs locally using exact Gregorian calendar month lengths (29 days in leap years, 28 in non-leap years) in UTC to eliminate timezone off-by-one errors.',
      },
      {
        question: 'Is my Date of Birth saved or uploaded to any server?',
        answer:
          'No. ExamAge2027Kit runs 100% inside your browser using client-side JavaScript. Zero personal dates or category selections are stored, tracked, or transmitted anywhere.',
      },
    ],
  },
  'dob-window': {
    slug: 'dob-window',
    navLabel: 'DOB Window',
    shortTitle: 'Reverse DOB Window Finder',
    metaTitle: 'Reverse DOB Window Finder 2027 (Not Earlier / Later Than)',
    metaDescription:
      'Find the exact earliest and latest valid Date of Birth ("born not earlier than / not later than") for 2027 UPSC, SSC, IBPS, and State PSC exams.',
    h1: 'Reverse DOB Window Finder',
    subtitle:
      'Convert any 2027 exam cut-off date, age bracket, and category into the exact official "Born Not Earlier Than / Not Later Than" range.',
    guideHeading: 'Understanding "Born Not Earlier Than" and "Not Later Than" Clauses',
    guideParagraphs: [
      'Official Indian recruitment notifications frequently avoid stating only an age number and instead print a two-date birth window such as: "Candidates must have been born not earlier than 02-08-1995 and not later than 01-08-2006 (both dates inclusive)." Thousands of applicants misread these boundaries each cycle and accidentally misjudge their final eligible attempt.',
      'Why does the upper boundary differ by one day between some exams? Under standard inclusive reckoning (used by SSC, IBPS, SBI, and WBPSC for 01-01-2027 or 01-08-2027), candidates born on the exact anniversary date are eligible—meaning the earliest DOB equals Cut-Off minus Maximum Age. However, UPSC Civil Services states that a candidate "must not have attained the age of 32 years on 1st August," which shifts the earliest valid birth date forward by one day to 02-08-1995 for Unreserved candidates.',
      'Use the boundary switch directly inside the Reverse DOB Window Finder to inspect both Standard Inclusive and Strict UPSC phrasing. You can also test any specific Date of Birth against the calculated window immediately to confirm whether it falls safely inside or misses the limit by a few days.',
    ],
    faqs: [
      {
        question: 'Why does UPSC list 02 August instead of 01 August as the earliest DOB?',
        answer:
          'UPSC rules state candidates must not have attained the upper age limit (e.g., 32 years) on 01 August. Someone born on 01 August attains 32 years on that exact date, so the earliest valid DOB shifts to 02 August.',
      },
      {
        question: 'Are both boundary dates inclusive in SSC and IBPS notifications?',
        answer:
          'Yes. When a notification specifies "not earlier than DD-MM-YYYY and not later than DD-MM-YYYY (both dates inclusive)", candidates born on either exact date are eligible to apply.',
      },
      {
        question: 'How does category relaxation shift the Reverse DOB Window?',
        answer:
          'Category relaxation pushes the earliest valid DOB backwards by 3 years (OBC NCL), 5 years (SC/ST), 10 years (PwBD UR), 13 years (PwBD + OBC), or 15 years (PwBD + SC/ST). The latest valid DOB stays fixed.',
      },
    ],
  },
  'exam-matcher': {
    slug: 'exam-matcher',
    navLabel: 'Exam Matcher',
    shortTitle: '2027 All-Exam Eligibility Matcher',
    metaTitle: '2027 Govt Exam Eligibility Matcher (12 Exams Checked) | ExamAge2027Kit',
    metaDescription:
      'Enter your DOB, category, and qualification once to check eligibility across 12 major 2027 Indian exams including UPSC, SSC, IBPS, SBI, RRB, WBPSC, NDA & CDS.',
    h1: '2027 All-Exam Eligibility Matcher',
    subtitle:
      'Enter your Date of Birth, reservation category, and qualification once to check 12 major 2027 recruitment cycles side by side.',
    guideHeading: 'Comparing Central, Banking, Railway, Defence & State PSC Rules in 2027',
    guideParagraphs: [
      'Preparing for multiple government examinations simultaneously saves months of effort, but eligibility matrices differ sharply across commissions. UPSC CSE, SSC CGL, SSC CHSL, and CRPF typically use 01 August 2027 as their cut-off date, whereas SSC GD Constable and WBPSC Clerkship/Miscellaneous reckon age as on 01 January 2027. Banking exams like IBPS PO, IBPS Clerk, and RRB NTPC commonly align around 01 July 2027, while SBI PO frequently uses 01 April 2027.',
      'Qualification tiers also filter what you can attempt. A 10th-pass candidate qualifies academically for SSC GD, CRPF Constable/Tradesman, and WBPSC Clerkship. A 12th-pass candidate unlocks SSC CHSL, RRB NTPC Undergraduate posts, and NDA. Completing a bachelor’s degree opens UPSC CSE, SSC CGL, IBPS PO/Clerk, SBI PO, and CDS.',
      'Crucially, Defence Academy entries (NDA and CDS) do not grant OBC, SC, or ST upper-age relaxation—their age bands apply strictly to every applicant regardless of category. State PSC boards such as WBPSC permit applicants up to 40 years (general), offering one of the widest eligibility horizons for graduates and matriculates alike.',
    ],
    faqs: [
      {
        question: 'Which 2027 exams allow no OBC/SC/ST upper-age relaxation?',
        answer:
          'Defence entry exams conducted by UPSC—such as NDA and CDS—strictly enforce uniform age brackets for all applicants with zero category age relaxation.',
      },
      {
        question: 'Can a candidate with a 12th-pass qualification check Graduate exams?',
        answer:
          'The matcher marks Graduate-level exams as ineligible based on qualification, even if your age fits. Final-year students appearing before the official cut-off date should check individual notification rules.',
      },
      {
        question: 'How are "years left" calculated in the 2027 matcher?',
        answer:
          'For every exam you currently qualify for, the matcher measures how many calendar years, months, and days remain before your Date of Birth exceeds that exam’s effective upper age limit (including category relaxation).',
      },
    ],
  },
  'typing-test': {
    slug: 'typing-test',
    navLabel: 'Typing Test',
    shortTitle: 'SSC / CHSL Typing WPM Simulator',
    metaTitle: 'SSC CGL, CHSL & CRPF Typing Test WPM & KDPH Simulator 2027',
    metaDescription:
      'Practice 1, 5, and 10-minute typing tests for SSC CGL DEST, CHSL, and CRPF HCM 2027. Measure Net WPM, Gross WPM, KDPH, and error percentage locally.',
    h1: 'SSC / CHSL Typing Skill Test Simulator',
    subtitle:
      'Measure Net WPM, Gross WPM, Key Depressions Per Hour (KDPH), and error percentage locally inside your browser.',
    guideHeading: 'Official 2027 SSC CGL, CHSL & CRPF Typing Benchmarks Explained',
    guideParagraphs: [
      'Most clerical and administrative posts under SSC CGL, SSC CHSL, and CRPF require candidates to clear a qualifying Computer Typing or Data Entry Skill Test (DEST). While the written tiers determine merit rank, failing the typing benchmark leads to immediate disqualification even with top examination scores.',
      'In typing tests, one standard word equals exactly 5 key depressions (including spaces and punctuation). Gross WPM equals (Total Keystrokes ÷ 5) ÷ Elapsed Minutes, while Net WPM deducts uncorrected errors per minute. Recruitment commissions frequently quote speed in KDPH (Key Depressions Per Hour): SSC CGL DEST expects roughly 2,000 key depressions in 15 minutes (8,000 KDPH / ~27 WPM), while SSC CHSL LDC/JSA and CRPF Head Constable Ministerial require 35 WPM in English (10,500 KDPH) or 30 WPM in Hindi.',
      'Accuracy matters as much as raw speed. Practice 5-minute and 10-minute uninterrupted sprints rather than relying only on 1-minute bursts so your posture, key rhythm, and focus hold steady through the final minutes of the real exam hall session. Remember that allowed error limits (typically 5% for General and 7%–10% for reserved categories depending on post) are strictly checked during evaluation.',
    ],
    faqs: [
      {
        question: 'How is KDPH (Key Depressions Per Hour) calculated?',
        answer:
          'KDPH is calculated by dividing your total typed characters (including spaces) by elapsed minutes, then multiplying by 60. For example, 1,750 keystrokes in 10 minutes equals 10,500 KDPH (35 WPM).',
      },
      {
        question: 'What is the difference between Gross WPM and Net WPM?',
        answer:
          'Gross WPM counts all keystrokes divided by 5 per minute regardless of typos. Net WPM subtracts errors per minute from Gross WPM to reflect your usable, accurate typing speed.',
      },
      {
        question: 'Is this typing simulator aligned with 01 Jan / 01 Aug 2027 exam cycles?',
        answer:
          'Yes. Whether you are preparing for early 2027 cycles (01 Jan 2027 cut-off) or SSC CGL/CHSL 2027 (01 Aug 2027 cut-off), these passages mirror standard administrative English typing test formats.',
      },
    ],
  },
};

export function getCanonicalUrlForTool(slug: ToolSlug, hasQueryParam: boolean): string {
  if (!hasQueryParam && slug === 'age-calculator') {
    return BASE_SITE_URL;
  }
  return `${BASE_SITE_URL}?tool=${slug}`;
}
