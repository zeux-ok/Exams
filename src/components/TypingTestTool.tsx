import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Square,
} from 'lucide-react';
import { TYPING_PASSAGES } from '../data/typingPassages';

type DurationMinutes = 1 | 5 | 10;

export default function TypingTestTool() {
  const [durationMin, setDurationMin] = useState<DurationMinutes>(1);
  const [passageId, setPassageId] = useState<string>(TYPING_PASSAGES[0].id);
  const [allowBackspace, setAllowBackspace] = useState<boolean>(true);
  const [typed, setTyped] = useState<string>('');
  const [started, setStarted] = useState<boolean>(false);
  const [finished, setFinished] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  const startTimestampRef = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const passage =
    TYPING_PASSAGES.find((p) => p.id === passageId) ?? TYPING_PASSAGES[0];
  const totalDurationSec = durationMin * 60;

  useEffect(() => {
    if (!started || finished) return;
    const timer = window.setInterval(() => {
      if (startTimestampRef.current === null) return;
      const secs = (Date.now() - startTimestampRef.current) / 1000;
      if (secs >= totalDurationSec) {
        setElapsedSec(totalDurationSec);
        setFinished(true);
        setStarted(false);
        window.clearInterval(timer);
      } else {
        setElapsedSec(secs);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [started, finished, totalDurationSec]);

  const resetTest = (focusInput = false) => {
    startTimestampRef.current = null;
    setTyped('');
    setStarted(false);
    setFinished(false);
    setElapsedSec(0);
    if (focusInput) {
      window.setTimeout(() => textareaRef.current?.focus(), 0);
    }
  };

  const handleDurationChange = (min: DurationMinutes) => {
    setDurationMin(min);
    resetTest(false);
  };

  const handlePassageChange = (id: string) => {
    setPassageId(id);
    resetTest(false);
  };

  const handleStopNow = () => {
    if (!started) return;
    if (startTimestampRef.current !== null) {
      setElapsedSec(
        Math.min(totalDurationSec, Math.max(1, (Date.now() - startTimestampRef.current) / 1000))
      );
    }
    setStarted(false);
    setFinished(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!allowBackspace && (e.key === 'Backspace' || e.key === 'Delete')) {
      e.preventDefault();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (finished) return;
    const val = e.target.value;

    if (!started && val.length > 0) {
      startTimestampRef.current = Date.now();
      setStarted(true);
    }

    if (val.length > passage.text.length) {
      setTyped(val.slice(0, passage.text.length));
      if (startTimestampRef.current !== null) {
        setElapsedSec(
          Math.min(totalDurationSec, Math.max(1, (Date.now() - startTimestampRef.current) / 1000))
        );
      }
      setStarted(false);
      setFinished(true);
      return;
    }

    setTyped(val);
    if (val.length === passage.text.length && started) {
      if (startTimestampRef.current !== null) {
        setElapsedSec(
          Math.min(totalDurationSec, Math.max(1, (Date.now() - startTimestampRef.current) / 1000))
        );
      }
      setStarted(false);
      setFinished(true);
    }
  };

  const stats = useMemo(() => {
    const totalChars = typed.length;
    let correctChars = 0;
    let errorChars = 0;
    for (let i = 0; i < totalChars; i++) {
      if (typed[i] === passage.text[i]) {
        correctChars++;
      } else {
        errorChars++;
      }
    }

    const elapsedMinutes = elapsedSec > 0 ? elapsedSec / 60 : 0;
    const grossWpm =
      elapsedMinutes > 0 ? totalChars / 5 / elapsedMinutes : 0;
    const netWpm =
      elapsedMinutes > 0
        ? Math.max(0, (totalChars / 5 - errorChars) / elapsedMinutes)
        : 0;
    const kdph = elapsedMinutes > 0 ? (totalChars / elapsedMinutes) * 60 : 0;
    const accuracy =
      totalChars > 0 ? (correctChars / totalChars) * 100 : 100;
    const errorPct =
      totalChars > 0 ? (errorChars / totalChars) * 100 : 0;

    return {
      totalChars,
      correctChars,
      errorChars,
      grossWpm: Math.round(grossWpm),
      netWpm: Math.round(netWpm),
      kdph: Math.round(kdph),
      accuracy: Number(accuracy.toFixed(1)),
      errorPct: Number(errorPct.toFixed(1)),
    };
  }, [typed, passage.text, elapsedSec]);

  const remainingSec = Math.max(0, Math.ceil(totalDurationSec - elapsedSec));
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  const meetsBenchmark =
    finished &&
    stats.netWpm >= passage.benchmarkWpm &&
    stats.errorPct <= 5;

  return (
    <div className="space-y-5">
      {/* Controls Toolbar */}
      <section
        aria-label="Typing test settings"
        className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-3">
          {/* Duration Segmented Buttons */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {([1, 5, 10] as DurationMinutes[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleDurationChange(m)}
                className={`min-h-[38px] px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  durationMin === m
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m} Min
              </button>
            ))}
          </div>

          <select
            aria-label="Select exam passage"
            value={passageId}
            onChange={(e) => handlePassageChange(e.target.value)}
            className="min-h-[42px] px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs sm:text-sm text-slate-900 focus:bg-white focus:border-emerald-700 focus:outline-none cursor-pointer"
          >
            {TYPING_PASSAGES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.examTarget} — {p.title}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none min-h-[38px] px-1">
            <input
              type="checkbox"
              checked={allowBackspace}
              onChange={(e) => setAllowBackspace(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700 cursor-pointer"
            />
            Allow Backspace
          </label>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="font-mono text-xl font-bold tabular-nums text-slate-900 min-w-[68px] text-right">
            {mm}:{ss}
          </div>
          {started && (
            <button
              type="button"
              onClick={handleStopNow}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              Finish
            </button>
          )}
          <button
            type="button"
            onClick={() => resetTest(true)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restart
          </button>
        </div>
      </section>

      {/* Live Metrics Strip */}
      <section
        aria-label="Live typing metrics"
        className="grid grid-cols-2 sm:grid-cols-5 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-100"
      >
        <div className="p-4">
          <p className="text-xs text-slate-500">Net WPM</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-800 mt-1">
            {stats.netWpm}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-500">Gross WPM</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {stats.grossWpm}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-500">KDPH</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {stats.kdph.toLocaleString()}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-500">Accuracy</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {stats.accuracy}%
          </p>
        </div>
        <div className="p-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-slate-500">Error Rate</p>
          <p
            className={`text-2xl font-bold font-mono tabular-nums mt-1 ${
              stats.errorPct > 5 ? 'text-amber-700' : 'text-slate-900'
            }`}
          >
            {stats.errorPct}%
          </p>
        </div>
      </section>

      {/* Finished Verdict Banner */}
      {finished && (
        <div
          className={`p-4 sm:p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
            meetsBenchmark
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {meetsBenchmark ? (
              <CheckCircle2
                className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ) : (
              <AlertTriangle
                className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            )}
            <div className="text-sm">
              <p className="font-bold">
                {meetsBenchmark
                  ? `Benchmark Cleared for ${passage.examTarget}`
                  : `Below Benchmark for ${passage.examTarget}`}
              </p>
              <p className="text-xs mt-0.5 tabular-nums opacity-90">
                Target: {passage.benchmarkWpm} WPM ({passage.benchmarkKdph.toLocaleString()} KDPH) with ≤ 5% errors. You scored {stats.netWpm} Net WPM ({stats.kdph.toLocaleString()} KDPH) and {stats.errorPct}% error ({stats.errorChars} wrong chars out of {stats.totalChars}).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => resetTest(true)}
            className="min-h-[40px] px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Passage Display & Typing Input */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="font-medium text-slate-800">{passage.title}</span>
          <span className="tabular-nums">
            {typed.length} / {passage.text.length} keystrokes · Target {passage.benchmarkWpm} WPM
          </span>
        </div>

        {/* Highlighted Reference Text */}
        <div
          onClick={() => textareaRef.current?.focus()}
          className="p-5 sm:p-6 text-base sm:text-lg leading-relaxed font-mono select-none border-b border-slate-100 cursor-text"
          aria-label="Typing reference passage"
        >
          {passage.text.split('').map((char, idx) => {
            let cls = 'text-slate-400';
            if (idx < typed.length) {
              cls =
                typed[idx] === char
                  ? 'text-emerald-800 bg-emerald-50/70'
                  : 'text-amber-900 bg-amber-200/80 underline decoration-amber-700';
            } else if (idx === typed.length && !finished) {
              cls = 'text-slate-900 bg-slate-200/90 underline decoration-emerald-700 decoration-2';
            }
            return (
              <span key={idx} className={cls}>
                {char}
              </span>
            );
          })}
        </div>

        {/* Typing Input Area */}
        <div className="p-4 sm:p-5 bg-slate-50">
          <label htmlFor="typing-input" className="sr-only">
            Type the passage shown above
          </label>
          <textarea
            ref={textareaRef}
            id="typing-input"
            rows={4}
            value={typed}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={finished}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            placeholder={
              finished
                ? 'Test completed. Click Restart to try again.'
                : 'Start typing the passage above — the timer begins automatically on your first keystroke...'
            }
            className="w-full p-3.5 bg-white border border-slate-300 rounded-lg text-sm sm:text-base font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 disabled:bg-slate-100 disabled:text-slate-500 resize-none"
          />
        </div>
      </section>
    </div>
  );
}
