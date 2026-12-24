import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import {
  EXAMS_2027,
  QUALIFICATION_OPTIONS,
  RESERVATION_CATEGORIES,
  type CategoryId,
  type ExamDefinition2027,
  type QualificationLevel,
} from '../data/exams2027';
import {
  evaluateEligibility,
  formatDisplayDate,
  formatDurationCompact,
  parseIsoDate,
} from '../utils/dateMath';
import type { AgeCalcPrefill } from './AgeCalculatorTool';

interface ExamMatcherToolProps {
  onInspectInAgeCalc: (prefill: AgeCalcPrefill) => void;
}

type StatusFilter = 'all' | 'eligible' | 'ineligible';

const QUAL_RANK: Record<QualificationLevel, number> = {
  '10th': 1,
  '12th': 2,
  graduate: 3,
};

export default function ExamMatcherTool({
  onInspectInAgeCalc,
}: ExamMatcherToolProps) {
  const [dobIso, setDobIso] = useState<string>('2002-04-10');
  const [categoryId, setCategoryId] = useState<CategoryId>('ur');
  const [qualification, setQualification] =
    useState<QualificationLevel>('graduate');
  const [filter, setFilter] = useState<StatusFilter>('all');

  const selectedCategory =
    RESERVATION_CATEGORIES.find((c) => c.id === categoryId) ??
    RESERVATION_CATEGORIES[0];

  const validDob = parseIsoDate(dobIso) !== null;

  const evaluatedExams = useMemo(() => {
    if (!validDob) return [];
    const userRank = QUAL_RANK[qualification];

    return EXAMS_2027.map((exam: ExamDefinition2027) => {
      const qualMet = userRank >= QUAL_RANK[exam.qualification];

      let relaxationYears = exam.relaxationAllowed
        ? selectedCategory.relaxationYears
        : 0;

      // WBPSC caps PwBD upper age at 45 years max (standard 40 + max 5 yrs)
      if (exam.id === 'wbpsc-2027' && relaxationYears > 5) {
        relaxationYears = 5;
      }

      const ageCheck = evaluateEligibility({
        dobIso,
        cutoffIso: exam.cutoffIso,
        minAgeYears: exam.minAge,
        maxAgeYears: exam.maxAge,
        relaxationYears,
        strictUpperBoundary: Boolean(exam.strictUpperBoundary),
      });

      const ageEligible = ageCheck?.status === 'eligible';
      const overallEligible = qualMet && ageEligible;

      let reasonLabel = '';
      if (!qualMet) {
        reasonLabel = `Requires ${exam.qualificationLabel}`;
      } else if (ageCheck?.status === 'over-age') {
        reasonLabel = `Over age by ${formatDurationCompact(ageCheck.deltaYears, ageCheck.deltaMonths, ageCheck.deltaDays)}`;
      } else if (ageCheck?.status === 'under-age') {
        reasonLabel = `Under age by ${formatDurationCompact(ageCheck.deltaYears, ageCheck.deltaMonths, ageCheck.deltaDays)}`;
      } else if (ageCheck) {
        reasonLabel = `${formatDurationCompact(ageCheck.remainingYears, ageCheck.remainingMonths, ageCheck.remainingDays)} left`;
      }

      return {
        exam,
        qualMet,
        ageCheck,
        relaxationYears,
        overallEligible,
        reasonLabel,
        attemptsText: exam.attemptsNote[categoryId] ?? 'Check PDF notice',
      };
    });
  }, [dobIso, categoryId, qualification, selectedCategory.relaxationYears, validDob]);

  const counts = useMemo(() => {
    const eligible = evaluatedExams.filter((e) => e.overallEligible).length;
    const ineligible = evaluatedExams.length - eligible;
    const overAge = evaluatedExams.filter(
      (e) => e.qualMet && e.ageCheck?.status === 'over-age'
    ).length;
    const underAge = evaluatedExams.filter(
      (e) => e.qualMet && e.ageCheck?.status === 'under-age'
    ).length;
    return { eligible, ineligible, overAge, underAge };
  }, [evaluatedExams]);

  const visibleRows = evaluatedExams.filter((item) => {
    if (filter === 'eligible') return item.overallEligible;
    if (filter === 'ineligible') return !item.overallEligible;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Unified Input Strip */}
      <section
        aria-label="Candidate profile inputs"
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="matcher-dob"
              className="block text-sm font-medium text-slate-800"
            >
              Date of Birth
            </label>
            <input
              id="matcher-dob"
              type="date"
              value={dobIso}
              max="2026-12-31"
              onChange={(e) => setDobIso(e.target.value)}
              className="w-full min-h-[46px] px-3.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="matcher-category"
              className="block text-sm font-medium text-slate-800"
            >
              Reservation Category
            </label>
            <select
              id="matcher-category"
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

          <div className="space-y-1.5">
            <label
              htmlFor="matcher-qual"
              className="block text-sm font-medium text-slate-800"
            >
              Highest Qualification
            </label>
            <select
              id="matcher-qual"
              value={qualification}
              onChange={(e) =>
                setQualification(e.target.value as QualificationLevel)
              }
              className="w-full min-h-[46px] px-3.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 cursor-pointer"
            >
              {QUALIFICATION_OPTIONS.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Summary Strip + Filter */}
      {validDob && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm tabular-nums">
              <span className="font-semibold text-emerald-800">
                {counts.eligible} Eligible
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-600">
                {counts.ineligible} Not Eligible
              </span>
              {counts.overAge > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="text-amber-800">{counts.overAge} Over Age</span>
                </>
              )}
              {counts.underAge > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="text-slate-600">
                    {counts.underAge} Under Age
                  </span>
                </>
              )}
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
              {(
                [
                  { id: 'all', label: `All (${evaluatedExams.length})` },
                  { id: 'eligible', label: `Eligible (${counts.eligible})` },
                  {
                    id: 'ineligible',
                    label: `Not Eligible (${counts.ineligible})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    filter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Results Table / Responsive Stack */}
          <section
            aria-label="12 major 2027 exams eligibility results"
            className="bg-white border border-slate-200 rounded-xl overflow-hidden"
          >
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-5">2027 Examination</th>
                    <th className="py-3 px-4 whitespace-nowrap">Cut-Off Date</th>
                    <th className="py-3 px-4 whitespace-nowrap">Age Limit</th>
                    <th className="py-3 px-4 whitespace-nowrap">Your Age</th>
                    <th className="py-3 px-4">Status &amp; Remaining</th>
                    <th className="py-3 px-5 text-right whitespace-nowrap">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {visibleRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-10 px-5 text-center text-sm text-slate-500"
                      >
                        No exams match this filter. Try switching to All exams or adjusting your qualification.
                      </td>
                    </tr>
                  ) : (
                    visibleRows.map(
                      ({
                        exam,
                        qualMet,
                        ageCheck,
                        overallEligible,
                        reasonLabel,
                        attemptsText,
                      }) => (
                        <tr
                          key={exam.id}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="py-3.5 px-5 align-top">
                            <p className="font-semibold text-slate-900">
                              {exam.name}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {exam.qualificationLabel} · {attemptsText}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 align-top font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                            {formatDisplayDate(exam.cutoffIso)}
                          </td>
                          <td className="py-3.5 px-4 align-top font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                            {exam.minAge}–
                            {ageCheck?.effectiveMaxAge ?? exam.maxAge} yrs
                            {!exam.relaxationAllowed && (
                              <span className="block font-sans text-[11px] text-slate-400 mt-0.5">
                                No relaxation
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 align-top font-mono text-xs tabular-nums text-slate-900 whitespace-nowrap">
                            {ageCheck
                              ? `${ageCheck.age.years}y ${ageCheck.age.months}m ${ageCheck.age.days}d`
                              : '—'}
                          </td>
                          <td className="py-3.5 px-4 align-top">
                            <div className="flex items-start gap-2">
                              {overallEligible ? (
                                <CheckCircle2
                                  className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                              ) : !qualMet ? (
                                <GraduationCap
                                  className="w-4 h-4 text-slate-500 shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                              ) : (
                                <AlertTriangle
                                  className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                              )}
                              <div>
                                <p
                                  className={`text-xs font-semibold ${
                                    overallEligible
                                      ? 'text-emerald-800'
                                      : !qualMet
                                        ? 'text-slate-700'
                                        : 'text-amber-800'
                                  }`}
                                >
                                  {overallEligible
                                    ? 'Eligible'
                                    : !qualMet
                                      ? 'Qualification Needed'
                                      : 'Not Eligible'}
                                </p>
                                <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                                  {reasonLabel}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-5 align-top text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                onInspectInAgeCalc({
                                  dobIso,
                                  cutoffIso: exam.cutoffIso,
                                  minAge: exam.minAge,
                                  maxAge: exam.maxAge,
                                  categoryId: exam.relaxationAllowed
                                    ? categoryId
                                    : 'ur',
                                })
                              }
                              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:text-emerald-950 transition-colors cursor-pointer min-h-[32px] whitespace-nowrap"
                            >
                              Check
                              <ArrowUpRight
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          </td>
                        </tr>
                      )
                    )
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile List */}
            <div className="md:hidden divide-y divide-slate-100">
              {visibleRows.length === 0 ? (
                <p className="p-6 text-center text-sm text-slate-500">
                  No exams match this filter.
                </p>
              ) : (
                visibleRows.map(
                  ({
                    exam,
                    qualMet,
                    ageCheck,
                    overallEligible,
                    reasonLabel,
                    attemptsText,
                  }) => (
                    <div key={exam.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {exam.name}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {formatDisplayDate(exam.cutoffIso)} ·{' '}
                            {exam.minAge}–
                            {ageCheck?.effectiveMaxAge ?? exam.maxAge} yrs ·{' '}
                            {exam.qualificationLabel}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                            overallEligible
                              ? 'text-emerald-800'
                              : !qualMet
                                ? 'text-slate-600'
                                : 'text-amber-800'
                          }`}
                        >
                          {overallEligible ? (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : !qualMet ? (
                            <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {overallEligible
                            ? 'Eligible'
                            : !qualMet
                              ? 'Degree'
                              : 'Not Eligible'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 text-xs pt-1">
                        <span className="text-slate-600 tabular-nums">
                          {ageCheck
                            ? `Age: ${ageCheck.age.years}y ${ageCheck.age.months}m ${ageCheck.age.days}d`
                            : ''}{' '}
                          · {reasonLabel} · {attemptsText}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onInspectInAgeCalc({
                              dobIso,
                              cutoffIso: exam.cutoffIso,
                              minAge: exam.minAge,
                              maxAge: exam.maxAge,
                              categoryId: exam.relaxationAllowed
                                ? categoryId
                                : 'ur',
                            })
                          }
                          className="text-emerald-800 font-medium whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] inline-flex items-center"
                        >
                          Check →
                        </button>
                      </div>
                    </div>
                  )
                )
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
