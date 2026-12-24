export interface TypingPassage {
  id: string;
  title: string;
  examTarget: string;
  benchmarkWpm: number;
  benchmarkKdph: number;
  text: string;
}

export const TYPING_PASSAGES: TypingPassage[] = [
  {
    id: 'ssc-chsl',
    title: 'Public Administration & Digital Services',
    examTarget: 'SSC CHSL (35 WPM / 10,500 KDPH)',
    benchmarkWpm: 35,
    benchmarkKdph: 10500,
    text: 'Digital governance has transformed how citizens interact with public institutions across the country. Online application portals now allow applicants to submit verified documents, check eligibility dates, and download admit cards directly from their homes. Accurate data entry plays an essential role in maintaining reliable government records because even a minor typographical mistake in a name, registration number, or date of birth can delay verification during recruitment drives. Consistent daily practice with focus on rhythm and low error rates helps candidates achieve dependable typing speed without unnecessary hand fatigue under examination conditions.',
  },
  {
    id: 'ssc-cgl-dest',
    title: 'Economic Growth & Infrastructure Planning',
    examTarget: 'SSC CGL DEST (27 WPM / 8,000 KDPH)',
    benchmarkWpm: 27,
    benchmarkKdph: 8000,
    text: 'Balanced infrastructure development supports regional trade, agricultural supply chains, and urban employment opportunities. Modern rail corridors, regional airports, and upgraded highway networks shorten transit times between manufacturing centers and major ports. Public finance committees review project budgets carefully every fiscal year to confirm that allocated funds produce measurable improvements in citizen services. Transparent record keeping, timely audit reports, and structured administrative correspondence ensure that every department delivers projects within approved schedules and quality benchmarks.',
  },
  {
    id: 'crpf-office',
    title: 'Office Correspondence & Dispatch Register',
    examTarget: 'CRPF HCM (35 WPM / 10,500 KDPH)',
    benchmarkWpm: 35,
    benchmarkKdph: 10500,
    text: 'Every official memorandum received in the administrative branch must be recorded promptly in the central diary register with its date of receipt, reference number, and originating office. Urgent communications regarding personnel postings, leave approvals, or training schedules should be placed before the controlling officer on the same working day. Files submitted for approval ought to include concise factual notes, relevant rule citations, and properly numbered enclosures. Clear formatting and careful proofreading maintain professional discipline across all field and headquarters offices.',
  },
];
