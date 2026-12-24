export interface DateParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export interface ExactAge {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  remainderDaysAfterWeeks: number;
  totalMonths: number;
  isNegative: boolean;
}

export interface EligibilityResult {
  status: 'eligible' | 'over-age' | 'under-age';
  age: ExactAge;
  effectiveMaxAge: number;
  relaxationYears: number;
  minAgeYears: number;
  baseMaxAgeYears: number;
  earliestValidDob: string;
  latestValidDob: string;
  deltaYears: number;
  deltaMonths: number;
  deltaDays: number;
  deltaTotalDays: number;
  remainingYears: number;
  remainingMonths: number;
  remainingDays: number;
  remainingTotalDays: number;
  isStrictUpper: boolean;
}

const MS_PER_DAY = 86_400_000;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  const days = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[month - 1] ?? 30;
}

export function parseIsoDate(iso: string): DateParts | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (y < 1900 || y > 2100 || m < 1 || m > 12) return null;
  const maxDay = getDaysInMonth(y, m);
  if (d < 1 || d > maxDay) return null;
  return { year: y, month: m, day: d };
}

export function toIsoDate(parts: DateParts): string {
  const y = String(parts.year).padStart(4, '0');
  const m = String(parts.month).padStart(2, '0');
  const d = String(parts.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function toUtcMs(parts: DateParts): number {
  return Date.UTC(parts.year, parts.month - 1, parts.day);
}

export function fromUtcMs(ms: number): DateParts {
  const dt = new Date(ms);
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

export function addDaysIso(iso: string, deltaDays: number): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return iso;
  return toIsoDate(fromUtcMs(toUtcMs(parsed) + deltaDays * MS_PER_DAY));
}

export function getTodayIso(): string {
  const now = new Date();
  return toIsoDate({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
}

export function formatDisplayDate(iso: string): string {
  const p = parseIsoDate(iso);
  if (!p) return iso;
  const d = String(p.day).padStart(2, '0');
  const m = String(p.month).padStart(2, '0');
  return `${d}-${m}-${p.year}`;
}

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatReadableDate(iso: string): string {
  const p = parseIsoDate(iso);
  if (!p) return iso;
  const d = String(p.day).padStart(2, '0');
  return `${d} ${MONTH_NAMES[p.month - 1]} ${p.year}`;
}

/**
 * Subtract whole years from a calendar date, clamping Feb 29 -> Feb 28 in non-leap years.
 */
export function subtractYearsIso(iso: string, years: number): string {
  const p = parseIsoDate(iso);
  if (!p) return iso;
  const targetYear = p.year - years;
  const maxDay = getDaysInMonth(targetYear, p.month);
  return toIsoDate({
    year: targetYear,
    month: p.month,
    day: Math.min(p.day, maxDay),
  });
}

/**
 * Subtract years and optional months (e.g., 16.5 years = 16 yrs, 6 mos).
 */
export function subtractYearsMonthsIso(iso: string, years: number, months: number = 0): string {
  const p = parseIsoDate(iso);
  if (!p) return iso;
  let totalMonths = p.year * 12 + (p.month - 1) - (years * 12 + months);
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;
  const maxDay = getDaysInMonth(targetYear, targetMonth);
  return toIsoDate({
    year: targetYear,
    month: targetMonth,
    day: Math.min(p.day, maxDay),
  });
}

export function diffDays(startIso: string, endIso: string): number {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso);
  if (!s || !e) return 0;
  return Math.round((toUtcMs(e) - toUtcMs(s)) / MS_PER_DAY);
}

/**
 * Leap-year accurate calendar difference between startIso and endIso.
 */
export function calculateExactAge(startIso: string, endIso: string): ExactAge | null {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso);
  if (!s || !e) return null;

  const startMs = toUtcMs(s);
  const endMs = toUtcMs(e);
  const isNegative = endMs < startMs;

  const from = isNegative ? e : s;
  const to = isNegative ? s : e;

  let years = to.year - from.year;
  let months = to.month - from.month;
  let days = to.day - from.day;

  if (days < 0) {
    months -= 1;
    let prevMonth = to.month - 1;
    let prevYear = to.year;
    if (prevMonth === 0) {
      prevMonth = 12;
      prevYear -= 1;
    }
    days += getDaysInMonth(prevYear, prevMonth);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.abs(Math.round((endMs - startMs) / MS_PER_DAY));
  const totalWeeks = Math.floor(totalDays / 7);
  const remainderDaysAfterWeeks = totalDays % 7;
  const totalMonths = years * 12 + months;

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    remainderDaysAfterWeeks,
    totalMonths,
    isNegative,
  };
}

export interface EligibilityOptions {
  dobIso: string;
  cutoffIso: string;
  minAgeYears: number;
  maxAgeYears: number;
  relaxationYears: number;
  strictUpperBoundary?: boolean; // UPSC style: "must not have attained X years" -> earliest = cutoff - max + 1 day
}

/**
 * Calculates valid DOB window ("not earlier than" / "not later than") matching Indian Govt exam rules.
 */
export function getDobWindow(
  cutoffIso: string,
  minAgeYears: number,
  maxAgeYears: number,
  relaxationYears: number,
  strictUpperBoundary: boolean = false
): { earliestValidDob: string; latestValidDob: string; effectiveMaxAge: number } {
  const effectiveMaxAge = maxAgeYears + relaxationYears;

  const minWholeYears = Math.floor(minAgeYears);
  const minExtraMonths = Math.round((minAgeYears - minWholeYears) * 12);

  const maxWholeYears = Math.floor(effectiveMaxAge);
  const maxExtraMonths = Math.round((effectiveMaxAge - maxWholeYears) * 12);

  const latestValidDob = subtractYearsMonthsIso(cutoffIso, minWholeYears, minExtraMonths);
  const baseEarliest = subtractYearsMonthsIso(cutoffIso, maxWholeYears, maxExtraMonths);
  const earliestValidDob = strictUpperBoundary ? addDaysIso(baseEarliest, 1) : baseEarliest;

  return {
    earliestValidDob,
    latestValidDob,
    effectiveMaxAge,
  };
}

export function evaluateEligibility(options: EligibilityOptions): EligibilityResult | null {
  const {
    dobIso,
    cutoffIso,
    minAgeYears,
    maxAgeYears,
    relaxationYears,
    strictUpperBoundary = false,
  } = options;

  const age = calculateExactAge(dobIso, cutoffIso);
  if (!age) return null;

  const { earliestValidDob, latestValidDob, effectiveMaxAge } = getDobWindow(
    cutoffIso,
    minAgeYears,
    maxAgeYears,
    relaxationYears,
    strictUpperBoundary
  );

  const dobMs = toUtcMs(parseIsoDate(dobIso)!);
  const earliestMs = toUtcMs(parseIsoDate(earliestValidDob)!);
  const latestMs = toUtcMs(parseIsoDate(latestValidDob)!);

  let status: EligibilityResult['status'] = 'eligible';
  let delta: ExactAge = {
    years: 0,
    months: 0,
    days: 0,
    totalDays: 0,
    totalWeeks: 0,
    remainderDaysAfterWeeks: 0,
    totalMonths: 0,
    isNegative: false,
  };

  let remaining: ExactAge = delta;

  if (dobMs < earliestMs) {
    status = 'over-age';
    delta = calculateExactAge(dobIso, earliestValidDob)!;
  } else if (dobMs > latestMs) {
    status = 'under-age';
    delta = calculateExactAge(latestValidDob, dobIso)!;
  } else {
    status = 'eligible';
    remaining = calculateExactAge(earliestValidDob, dobIso)!;
  }

  return {
    status,
    age,
    effectiveMaxAge,
    relaxationYears,
    minAgeYears,
    baseMaxAgeYears: maxAgeYears,
    earliestValidDob,
    latestValidDob,
    deltaYears: delta.years,
    deltaMonths: delta.months,
    deltaDays: delta.days,
    deltaTotalDays: delta.totalDays,
    remainingYears: remaining.years,
    remainingMonths: remaining.months,
    remainingDays: remaining.days,
    remainingTotalDays: remaining.totalDays,
    isStrictUpper: strictUpperBoundary,
  };
}

export function formatDurationCompact(years: number, months: number, days: number): string {
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`);
  if (days > 0 || parts.length === 0) parts.push(`${days} ${days === 1 ? 'day' : 'days'}`);
  return parts.join(', ');
}
