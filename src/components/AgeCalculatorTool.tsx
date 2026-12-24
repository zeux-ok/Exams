import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
} from 'lucide-react';
import {
  AGE_BRACKET_PRESETS,
  CUTOFF_PRESETS_2027,
  RESERVATION_CATEGORIES,
  type CategoryId,
} from '../data/exams2027';
import {
  evaluateEligibility,
  formatDisplayDate,
  formatDurationCompact,
  formatReadableDate,
  getTodayIso,
  parseIsoDate,
} from '../utils/dateMath';

export interface AgeCalcPrefill {
  dobIso?: string;
  cutoffIso?: string;
  minAge?: number;
  maxAge?: number;
  categoryId?: CategoryId;
}

interface AgeCalculatorToolProps {
  prefill?: AgeCalcPrefill | null;
  onClearPrefill?: () => void;
}

const DEFAULT_DOB = '2001-05-15';
const DEFAULT_CUTOFF = '2027-08-01';

export default function AgeCalculatorTool({
  prefill,
  onClearPrefill,
}: AgeCalculatorToolProps) {
  const [dobIso, setDobIso] = useState<string>(prefill?.dobIso ?? DEFAULT_DOB);
  const [cutoffIso, setCutoffIso] = useState<string>(
    prefill?.cutoffIso ?? DEFAULT_CUTOFF
  );
  const [minAge, setMinAge] = useState<string>(String(prefill?.minAge ?? 18));
  const [maxAge, setMaxAge] = useState<string>(String(prefill?.maxAge ?? 30));
  const [categoryId, setCategoryId] = useState<CategoryId>(
    prefill?.categoryId ?? 'ur'
  );
  const [strictUpper, setStrictUpper] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const todayIso = useMemo(() => getTodayIso(), []);
  const selectedCategory =
    RESERVATION_CATEGORIES.find((c) => c.id === categoryId) ??
    RESERVATION_CATEGORIES[0];

  const parsedMin = Math.max(10, Math.min(60, Number(minAge) || 0));
  const parsedMax = Math.max(parsedMin, Math.min(75, Number(maxAge) || 0));

  const validDob = parseIsoDate(dobIso) !== null;
  const validCutoff = parseIsoDate(cutoffIso) !== null;
  const dobAfterCutoff = validDob && validCutoff && dobIso > cutoffIso;

  const result = useMemo(() => {
    if (!validDob || !validCutoff || dobAfterCutoff) return null;
    return evaluateEligibility({
      dobIso,
      cutoffIso,
      minAgeYears: parsedMin,
      maxAgeYears: parsedMax,
      relaxationYears: selectedCategory.relaxationYears,
      strictUpperBoundary: strictUpper,
    });
  }, [
    dobIso,
    cutoffIso,
    parsedMin,
    parsedMax,
    selectedCategory.relaxationYears,
    strictUpper,
    validDob,
    validCutoff,
    dobAfterCutoff,
  ]);

  const handleReset = () => {
    setDobIso(DEFAULT_DOB);
    setCutoffIso(DEFAULT_CUTOFF);
    setMinAge('18');
    setMaxAge('30');
    setCategoryId('ur');
    setStrictUpper(false);
    onClearPrefill?.();
  };

  const handleCopySummary = async () => {
    if (!result) return;
    const verdictText =
      result.status === 'eligible'
        ? 'ELIGIBLE for 2027 Exam'
        : result.status === 'over-age'
          ? `NOT ELIGIBLE (Over Age by ${result.deltaTotalDays} days / ${formatDurationCompact(result.deltaYears, result.deltaMonths, result.deltaDays)})`
          : `NOT ELIGIBLE (Under Age by ${result.deltaTotalDays} days / ${formatDurationCompact(result.deltaYears, result.deltaMonths, result.deltaDays)})`;

    const summary = [
      `ExamAge2027Kit — 2027 Eligibility Summary`,
      `DOB: ${formatDisplayDate(dobIso)}`,
      `Cut-Off Date: ${formatDisplayDate(cutoffIso)}`,
      `Exact Age: ${result.age.years} yrs, ${result.age.months} mos, ${result.age.days} days (${result.age.totalDays.toLocaleString()} days)`,
      `Category: ${selectedCategory.label} (+${selectedCategory.relaxationYears} yrs)`,
      `Age Limit: ${parsedMin}–${parsedMax} yrs (Effective Max: ${result.effectiveMaxAge} yrs)`,
      `Valid DOB Window: ${formatDisplayDate(result.earliestValidDob)} to ${formatDisplayDate(result.latestValidDob)}`,
      `Verdict: ${verdictText}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  const activePresetId = CUTOFF_PRESETS_2027.find((p) => {
    const resolved = p.iso === 'today' ? todayIso : p.iso;
    return resolved === cutoffIso;
  })?.id;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left Input Column */}
      <section
        aria-label="Age calculator inputs"
        className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6"
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">
            Enter Birth &amp; Exam Details
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer min-h-[36px] px-2 -mr-2 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>

        {/* Date of Birth */}
        <div className="space-y-2">
          <label
            htmlFor="age-dob"
            className="block text-sm font-medium text-slate-800"
          >
            Date of Birth (as per 10th marksheet)
          </label>
          <input
            id="age-dob"
            type="date"
            value={dobIso}
            max="2026-12-31"
            onChange={(e) => setDobIso(e.target.value)}
            className="w-full min-h-[46px] px-3.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 transition-colors"
          />
          {validDob && (
            <p className="text-xs text-slate-500 tabular-nums">
              Selected: {formatReadableDate(dobIso)} ({formatDisplayDate(dobIso)})
            </p>
          )}
        </div>

        {/* Cut-Off Date Presets */}
        <div className="space-y-2.5">
          <label
            htmlFor="age-cutoff"
            className="block text-sm font-medium text-slate-800"
          >
            2027 Exam Cut-Off Date (Age As On)
          </label>
          <div className="grid grid-cols-2 gap-2">
            {CUTOFF_PRESETS_2027.map((preset) => {
              const targetIso = preset.iso === 'today' ? todayIso : preset.iso;
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setCutoffIso(targetIso)}
                  className={`min-h-[44px] px-3 py-2 text-left rounded-lg border text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span className="block font-semibold font-mono tabular-nums whitespace-nowrap">
                    {preset.label}
                  </span>
                  <span
                    className={`block truncate text-[11px] mt-0.5 ${
                      isActive ? 'text-emerald-100' : 'text-slate-500'
                    }`}
                  >
                    {preset.id === 'jan-2027'
                      ? 'SSC GD / WBPSC'
                      : preset.id === 'aug-2027'
                        ? 'UPSC / SSC CGL'
                        : preset.id === 'jul-2027'
                          ? 'IBPS / SBI / RRB'
                          : formatDisplayDate(todayIso)}
                  </span>
                </button>
              );
            })}
          </div>
          <input
            id="age-cutoff"
            type="date"
            value={cutoffIso}
            onChange={(e) => setCutoffIso(e.target.value)}
            className="w-full min-h-[46px] px-3.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 transition-colors"
            aria-label="Custom cut-off date"
          />
        </div>

        {/* Min / Max Age Limits */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-slate-800">
              Exam Age Limit (General / UR)
            </span>
            <span className="text-xs text-slate-500">Years</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {AGE_BRACKET_PRESETS.map((b) => {
              const isSelected = parsedMin === b.min && parsedMax === b.max;
              return (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => {
                    setMinAge(String(b.min));
                    setMaxAge(String(b.max));
                  }}
                  className={`min-h-[36px] px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {b.label}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label
                htmlFor="min-age"
                className="block text-xs text-slate-600 mb-1"
              >
                Minimum Age
              </label>
              <input
                id="min-age"
                type="number"
                min={10}
                max={60}
                step={0.5}
                value={minAge}
                onChange={(e) => setMinAge(e.target.value)}
                className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
              />
            </div>
            <div>
              <label
                htmlFor="max-age"
                className="block text-xs text-slate-600 mb-1"
              >
                Maximum Age (UR)
              </label>
              <input
                id="max-age"
                type="number"
                min={15}
                max={75}
                step={0.5}
                value={maxAge}
                onChange={(e) => setMaxAge(e.target.value)}
                className="w-full min-h-[44px] px-3 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
              />
            </div>
          </div>
        </div>

        {/* Reservation Category */}
        <div className="space-y-2">
          <label
            htmlFor="age-category"
            className="block text-sm font-medium text-slate-800"
          >
            Reservation Category (Age Relaxation)
          </label>
          <select
            id="age-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value as CategoryId)}
            className="w-full min-h-[46px] px-3.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 cursor-pointer"
          >
            {RESERVATION_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label} (+{cat.relaxationYears} yrs)
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500">{selectedCategory.note}</p>
        </div>

        {/* Upper Boundary Mode */}
        <label className="flex items-start gap-2.5 pt-2 border-t border-slate-100 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={strictUpper}
            onChange={(e) => setStrictUpper(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700 cursor-pointer"
          />
          <span className="text-xs leading-relaxed text-slate-600">
            Use strict UPSC rule (&ldquo;must not have attained {parsedMax + selectedCategory.relaxationYears} years on cut-off&rdquo; — shifts earliest valid DOB forward by 1 day)
          </span>
        </label>
      </section>

      {/* Right Result Verdict Column */}
      <section
        aria-live="polite"
        aria-label="Eligibility verdict and exact age breakdown"
        className="lg:col-span-7 space-y-5"
      >
        {!validDob || !validCutoff ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              Enter a valid Date of Birth and Cut-Off Date to calculate your exact 2027 age eligibility.
            </p>
          </div>
        ) : dobAfterCutoff ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm font-semibold text-amber-900">
                Date of Birth cannot be after the Cut-Off Date
              </h3>
              <p className="text-xs text-amber-800 mt-1">
                Please choose a Date of Birth earlier than {formatDisplayDate(cutoffIso)}.
              </p>
            </div>
          </div>
        ) : result ? (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {/* Primary Verdict Banner */}
            <div
              className={`p-5 sm:p-6 border-b ${
                result.status === 'eligible'
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-amber-50 border-amber-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  {result.status === 'eligible' ? (
                    <CheckCircle2
                      className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="w-6 h-6 text-amber-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p
                      className={`text-lg sm:text-xl font-bold tracking-tight ${
                        result.status === 'eligible'
                          ? 'text-emerald-950'
                          : 'text-amber-950'
                      }`}
                    >
                      {result.status === 'eligible'
                        ? 'ELIGIBLE for 2027 Exam'
                        : result.status === 'over-age'
                          ? `NOT ELIGIBLE — Over Age by ${result.deltaTotalDays.toLocaleString()} ${result.deltaTotalDays === 1 ? 'day' : 'days'}`
                          : `NOT ELIGIBLE — Under Age by ${result.deltaTotalDays.toLocaleString()} ${result.deltaTotalDays === 1 ? 'day' : 'days'}`}
                    </p>
                    <p
                      className={`text-xs sm:text-sm mt-1 tabular-nums ${
                        result.status === 'eligible'
                          ? 'text-emerald-800'
                          : 'text-amber-800'
                      }`}
                    >
                      {result.status === 'eligible'
                        ? `You have ${formatDurationCompact(result.remainingYears, result.remainingMonths, result.remainingDays)} (${result.remainingTotalDays.toLocaleString()} days) remaining before crossing the ${result.effectiveMaxAge}-year upper limit.`
                        : result.status === 'over-age'
                          ? `Exceeded effective max limit (${result.effectiveMaxAge} yrs) by ${formatDurationCompact(result.deltaYears, result.deltaMonths, result.deltaDays)}.`
                          : `Below minimum required age (${parsedMin} yrs) by ${formatDurationCompact(result.deltaYears, result.deltaMonths, result.deltaDays)}.`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:text-slate-900 hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy Result
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Exact Age Big Display */}
            <div className="p-5 sm:p-6 border-b border-slate-100">
              <p className="text-xs font-medium text-slate-500">
                Exact Age as on {formatReadableDate(cutoffIso)} ({formatDisplayDate(cutoffIso)})
              </p>
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div>
                  <p className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-slate-900 leading-none">
                    {result.age.years}
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5">Years</p>
                </div>
                <div className="border-l border-slate-200 pl-4">
                  <p className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-slate-900 leading-none">
                    {result.age.months}
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5">Months</p>
                </div>
                <div className="border-l border-slate-200 pl-4">
                  <p className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-slate-900 leading-none">
                    {result.age.days}
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5">Days</p>
                </div>
              </div>
            </div>

            {/* Summary Breakdown List (Hairline dividers, zero nested cards) */}
            <div className="divide-y divide-slate-100 text-sm">
              <div className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
                <span className="text-slate-600">Total Days Lived</span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {result.age.totalDays.toLocaleString()} days
                </span>
              </div>
              <div className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
                <span className="text-slate-600">Total Weeks Lived</span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {result.age.totalWeeks.toLocaleString()} weeks, {result.age.remainderDaysAfterWeeks} d
                </span>
              </div>
              <div className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
                <span className="text-slate-600">Effective Upper Age Limit</span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {result.effectiveMaxAge} yrs
                  {result.relaxationYears > 0
                    ? ` (${parsedMax} + ${result.relaxationYears})`
                    : ' (no relaxation)'}
                </span>
              </div>
              <div className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
                <span className="text-slate-600">Valid DOB Window</span>
                <span className="font-mono font-medium tabular-nums text-slate-900 text-right">
                  {formatDisplayDate(result.earliestValidDob)} to{' '}
                  {formatDisplayDate(result.latestValidDob)}
                </span>
              </div>
              <div className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4">
                <span className="text-slate-600">Category Applied</span>
                <span className="font-medium text-slate-900 text-right">
                  {selectedCategory.label}
                </span>
              </div>
            </div>

            {/* Partner Action Link */}
            <div className="p-5 sm:p-6 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Ready to submit your 2027 application form?
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Match exact SSC, UPSC, IBPS &amp; RRB photo/signature KB and pixel specs.
                </p>
              </div>
              <a
                href="https://studentexamkit.examphotokit.workers.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 bg-slate-900 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
              >
                Resize Photo &amp; Signature for This Exam
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : null}

        {/* Ad slot (hidden by default for zero layout shift) */}
        <div
          id="ad-slot-age-calculator"
          className="hidden"
          aria-hidden="true"
        />
      </section>
    </div>
  );
}
