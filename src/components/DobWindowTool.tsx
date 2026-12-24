import { useMemo, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy } from 'lucide-react';
import {
  AGE_BRACKET_PRESETS,
  CUTOFF_PRESETS_2027,
  RESERVATION_CATEGORIES,
  type CategoryId,
} from '../data/exams2027';
import {
  evaluateEligibility,
  formatDisplayDate,
  formatReadableDate,
  getDobWindow,
  getTodayIso,
  parseIsoDate,
} from '../utils/dateMath';

export default function DobWindowTool() {
  const [cutoffIso, setCutoffIso] = useState<string>('2027-08-01');
  const [minAge, setMinAge] = useState<string>('21');
  const [maxAge, setMaxAge] = useState<string>('32');
  const [categoryId, setCategoryId] = useState<CategoryId>('ur');
  const [strictUpper, setStrictUpper] = useState<boolean>(true);
  const [testDobIso, setTestDobIso] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const todayIso = useMemo(() => getTodayIso(), []);
  const selectedCategory =
    RESERVATION_CATEGORIES.find((c) => c.id === categoryId) ??
    RESERVATION_CATEGORIES[0];

  const parsedMin = Math.max(10, Math.min(60, Number(minAge) || 0));
  const parsedMax = Math.max(parsedMin, Math.min(75, Number(maxAge) || 0));
  const validCutoff = parseIsoDate(cutoffIso) !== null;

  const windowResult = useMemo(() => {
    if (!validCutoff) return null;
    return getDobWindow(
      cutoffIso,
      parsedMin,
      parsedMax,
      selectedCategory.relaxationYears,
      strictUpper
    );
  }, [
    cutoffIso,
    parsedMin,
    parsedMax,
    selectedCategory.relaxationYears,
    strictUpper,
    validCutoff,
  ]);

  const verification = useMemo(() => {
    if (!validCutoff || !testDobIso || !parseIsoDate(testDobIso)) return null;
    return evaluateEligibility({
      dobIso: testDobIso,
      cutoffIso,
      minAgeYears: parsedMin,
      maxAgeYears: parsedMax,
      relaxationYears: selectedCategory.relaxationYears,
      strictUpperBoundary: strictUpper,
    });
  }, [
    testDobIso,
    cutoffIso,
    parsedMin,
    parsedMax,
    selectedCategory.relaxationYears,
    strictUpper,
    validCutoff,
  ]);

  const handleCopySentence = async () => {
    if (!windowResult) return;
    const text = `Candidates (${selectedCategory.label}) must have been born not earlier than ${formatDisplayDate(windowResult.earliestValidDob)} and not later than ${formatDisplayDate(windowResult.latestValidDob)} (both dates inclusive) for age limit ${parsedMin}–${windowResult.effectiveMaxAge} yrs as on ${formatDisplayDate(cutoffIso)}.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Inputs */}
      <section
        aria-label="Reverse DOB window inputs"
        className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
      >
        <div className="pb-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">
            Configure Official Notification Rules
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Matches standard UPSC, SSC, IBPS, SBI &amp; State PSC age clauses.
          </p>
        </div>

        {/* Cut-off presets */}
        <div className="space-y-2.5">
          <label
            htmlFor="dob-win-cutoff"
            className="block text-sm font-medium text-slate-800"
          >
            Exam Cut-Off Date
          </label>
          <div className="grid grid-cols-2 gap-2">
            {CUTOFF_PRESETS_2027.map((preset) => {
              const targetIso = preset.iso === 'today' ? todayIso : preset.iso;
              const isActive = cutoffIso === targetIso;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setCutoffIso(targetIso)}
                  className={`min-h-[42px] px-3 py-2 text-xs font-semibold font-mono tabular-nums rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <input
            id="dob-win-cutoff"
            type="date"
            value={cutoffIso}
            onChange={(e) => setCutoffIso(e.target.value)}
            className="w-full min-h-[46px] px-3.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
          />
        </div>

        {/* Age Bracket */}
        <div className="space-y-2">
          <span className="block text-sm font-medium text-slate-800">
            Official Age Bracket (General / UR)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {AGE_BRACKET_PRESETS.map((b) => {
              const active = parsedMin === b.min && parsedMax === b.max;
              return (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => {
                    setMinAge(String(b.min));
                    setMaxAge(String(b.max));
                  }}
                  className={`min-h-[36px] px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                    active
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
                htmlFor="win-min-age"
                className="block text-xs text-slate-600 mb-1"
              >
                Minimum Age (yrs)
              </label>
              <input
                id="win-min-age"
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
                htmlFor="win-max-age"
                className="block text-xs text-slate-600 mb-1"
              >
                Maximum Age (UR)
              </label>
              <input
                id="win-max-age"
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

        {/* Category */}
        <div className="space-y-2">
          <label
            htmlFor="win-category"
            className="block text-sm font-medium text-slate-800"
          >
            Reservation Category
          </label>
          <select
            id="win-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value as CategoryId)}
            className="w-full min-h-[46px] px-3.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 cursor-pointer"
          >
            {RESERVATION_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label} (+{c.relaxationYears} yrs)
              </option>
            ))}
          </select>
        </div>

        {/* Boundary Convention Switch */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <span className="block text-xs font-medium text-slate-700">
            Notification Wording Rule
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setStrictUpper(true)}
              className={`min-h-[38px] px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                strictUpper
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              UPSC Strict (+1 day)
            </button>
            <button
              type="button"
              onClick={() => setStrictUpper(false)}
              className={`min-h-[38px] px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                !strictUpper
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              SSC / IBPS Inclusive
            </button>
          </div>
          <p className="text-xs text-slate-500">
            {strictUpper
              ? 'Matches UPSC wording: "must not have attained upper age on cut-off date."'
              : 'Matches SSC/IBPS/WBPSC wording: "must not exceed upper age on cut-off date."'}
          </p>
        </div>
      </section>

      {/* Output Window */}
      <section
        aria-live="polite"
        aria-label="Valid Date of Birth range"
        className="lg:col-span-7 space-y-5"
      >
        {windowResult ? (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 sm:p-6 bg-slate-900 text-white">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <p className="text-xs text-slate-300">
                  {selectedCategory.label} · {parsedMin}–{windowResult.effectiveMaxAge} yrs · Cut-off{' '}
                  {formatDisplayDate(cutoffIso)}
                </p>
                <button
                  type="button"
                  onClick={handleCopySentence}
                  className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy Clause
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="pt-3 border-t border-slate-700">
                  <p className="text-xs text-emerald-300 font-medium">
                    Born Not Earlier Than
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums mt-1.5 tracking-tight">
                    {formatDisplayDate(windowResult.earliestValidDob)}
                  </p>
                  <p className="text-xs text-slate-300 mt-1">
                    {formatReadableDate(windowResult.earliestValidDob)} (inclusive)
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-700">
                  <p className="text-xs text-emerald-300 font-medium">
                    Born Not Later Than
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums mt-1.5 tracking-tight">
                    {formatDisplayDate(windowResult.latestValidDob)}
                  </p>
                  <p className="text-xs text-slate-300 mt-1">
                    {formatReadableDate(windowResult.latestValidDob)} (inclusive)
                  </p>
                </div>
              </div>
            </div>

            {/* Official Notification Sentence Preview */}
            <div className="p-5 sm:p-6 border-b border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500">
                Equivalent Official Notification Text
              </h3>
              <p className="text-sm sm:text-base text-slate-900 leading-relaxed mt-2">
                &ldquo;A candidate belonging to <strong>{selectedCategory.label}</strong> must have been born{' '}
                <strong className="font-mono tabular-nums">
                  not earlier than {formatDisplayDate(windowResult.earliestValidDob)}
                </strong>{' '}
                and{' '}
                <strong className="font-mono tabular-nums">
                  not later than {formatDisplayDate(windowResult.latestValidDob)}
                </strong>{' '}
                (both dates inclusive) to satisfy the {parsedMin}–{windowResult.effectiveMaxAge} years age limit as on{' '}
                <span className="font-mono tabular-nums">{formatDisplayDate(cutoffIso)}</span>.&rdquo;
              </p>
            </div>

            {/* Instant DOB Boundary Tester */}
            <div className="p-5 sm:p-6 space-y-3 bg-slate-50">
              <label
                htmlFor="test-dob-against-window"
                className="block text-sm font-medium text-slate-900"
              >
                Quick Check: Does a specific DOB fall inside this window?
              </label>
              <input
                id="test-dob-against-window"
                type="date"
                value={testDobIso}
                onChange={(e) => setTestDobIso(e.target.value)}
                className="w-full sm:w-64 min-h-[44px] px-3 bg-white border border-slate-300 rounded-lg text-sm font-mono tabular-nums text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
              />
              {verification && (
                <div
                  className={`p-3.5 rounded-lg border flex items-start gap-2.5 text-sm ${
                    verification.status === 'eligible'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  {verification.status === 'eligible' ? (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <span className="tabular-nums">
                    {verification.status === 'eligible' ? (
                      <>
                        <strong>Inside Window:</strong> {formatDisplayDate(testDobIso)} is eligible (age {verification.age.years} yrs, {verification.age.months} mos, {verification.age.days} days on cut-off).
                      </>
                    ) : verification.status === 'over-age' ? (
                      <>
                        <strong>Outside Window (Too Early):</strong> Born {verification.deltaTotalDays.toLocaleString()} {verification.deltaTotalDays === 1 ? 'day' : 'days'} before {formatDisplayDate(windowResult.earliestValidDob)}.
                      </>
                    ) : (
                      <>
                        <strong>Outside Window (Too Late):</strong> Born {verification.deltaTotalDays.toLocaleString()} {verification.deltaTotalDays === 1 ? 'day' : 'days'} after {formatDisplayDate(windowResult.latestValidDob)}.
                      </>
                    )}
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
            Select a valid cut-off date to generate the official DOB window.
          </div>
        )}
      </section>
    </div>
  );
}
