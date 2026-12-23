import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookmarkCheck, Clock3, RotateCcw } from "lucide-react";
import { useApp } from "../ctx";
import { ASSESSMENT_QUESTIONS, ASSESSMENT_SECTIONS, LIKERT_5 } from "../data";
import { scoreAssessment } from "../engines/assessmentEngine";
import { btnPrimary, btnSecondary, PageHeader, Panel } from "../components/UI";

const BASE_APT_SECONDS = 480; // 8 min default (+25% = 10 min when extraTime is enabled)

export function AssessmentPage() {
  const { profile, a11y, draft, saveDraft, saveResult } = useApp();
  const navigate = useNavigate();

  const [sectionIdx, setSectionIdx] = useState<number>(draft?.currentSection ?? 0);
  const [answers, setAnswers] = useState<Record<string, number>>(draft?.answers ?? {});
  const [savedNotice, setSavedNotice] = useState(false);

  const totalSeconds = a11y.extraTime ? Math.round(BASE_APT_SECONDS * 1.25) : BASE_APT_SECONDS;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);

  const section = ASSESSMENT_SECTIONS[sectionIdx];
  const sectionQs = ASSESSMENT_QUESTIONS.filter((q) => q.dimension === section.key);
  const answeredTotal = Object.keys(answers).length;
  const totalQs = ASSESSMENT_QUESTIONS.length;
  const pct = Math.round((answeredTotal / totalQs) * 100);

  // Soft timer only during final Mini-Aptitude section (does not force-lock)
  useEffect(() => {
    if (section.key !== "aptitude") return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [section.key]);

  const setAnswer = (qId: string, val: number) => {
    const next = { ...answers, [qId]: val };
    setAnswers(next);
    saveDraft({ answers: next, currentSection: sectionIdx, updatedAt: new Date().toISOString() });
  };

  const pauseAndSave = () => {
    saveDraft({ answers, currentSection: sectionIdx, updatedAt: new Date().toISOString() });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const restart = () => {
    setAnswers({});
    setSectionIdx(0);
    setSecondsLeft(totalSeconds);
    saveDraft(null);
  };

  const submit = () => {
    const res = scoreAssessment(answers, profile.track, a11y.extraTime);
    saveResult(res);
    navigate("/report");
  };

  const sectionComplete = sectionQs.every((q) => answers[q.id] !== undefined);
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="5-Dimensional Career Assessment"
        sub="Measures orientation, interests (RIASEC), work style, motivators, and reasoning. Progress auto-saves so you can pause and finish anytime."
        action={
          <div className="flex items-center gap-2">
            <button type="button" onClick={pauseAndSave} className={btnSecondary}>
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
              {savedNotice ? "Saved" : "Pause & save"}
            </button>
            {answeredTotal > 0 && (
              <button type="button" onClick={restart} className={btnSecondary} title="Clear answers and start over">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        }
      />

      {/* Section Stepper */}
      <div className="mb-6 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
          <span className="tabular-nums">
            {answeredTotal} of {totalQs} answered ({pct}%)
          </span>
          {section.key === "aptitude" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-muted)] px-3 py-1 tabular-nums text-[var(--text-main)]">
              <Clock3 className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
              Suggested pace: {mins}:{secs}
              {a11y.extraTime ? " (+25%)" : ""}
            </span>
          )}
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {ASSESSMENT_SECTIONS.map((s, idx) => {
            const qs = ASSESSMENT_QUESTIONS.filter((q) => q.dimension === s.key);
            const done = qs.filter((q) => answers[q.id] !== undefined).length;
            const active = idx === sectionIdx;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setSectionIdx(idx)}
                className={`rounded-lg border px-2 py-2 text-left transition cursor-pointer ${
                  active
                    ? "border-[var(--brand)] bg-[var(--brand-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                <div className="truncate text-[11px] font-semibold text-[var(--text-main)]">{s.title}</div>
                <div className="mt-0.5 text-[11px] tabular-nums text-[var(--text-muted)]">
                  {done}/{qs.length}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <Panel>
        <div className="border-b border-[var(--border-subtle)] pb-4">
          <h2 className="text-xl font-bold text-[var(--text-main)]">{section.title}</h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{section.subtitle}</p>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {sectionQs.map((q, qIdx) => (
            <fieldset key={q.id} className="py-5">
              <legend className="text-sm font-semibold text-[var(--text-main)]">
                {qIdx + 1}. {q.prompt}
              </legend>

              {q.options ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswer(q.id, optIdx)}
                        className={`rounded-xl border px-3.5 py-2.5 text-left text-sm transition cursor-pointer ${
                          selected
                            ? "border-[var(--brand)] bg-[var(--brand-soft)] font-semibold text-[var(--brand)]"
                            : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {LIKERT_5.map((label, val) => {
                    const selected = answers[q.id] === val;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setAnswer(q.id, val)}
                        className={`rounded-xl border px-2 py-2.5 text-center text-xs font-medium transition cursor-pointer ${
                          selected
                            ? "border-[var(--brand)] bg-[var(--brand-soft)] font-semibold text-[var(--brand)]"
                            : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}
            </fieldset>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
          <button
            type="button"
            disabled={sectionIdx === 0}
            onClick={() => {
              setSectionIdx((i) => Math.max(0, i - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={btnSecondary}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </button>

          {sectionIdx < ASSESSMENT_SECTIONS.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                setSectionIdx((i) => Math.min(ASSESSMENT_SECTIONS.length - 1, i + 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={btnPrimary}
            >
              {sectionComplete ? "Next section" : "Skip ahead"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button type="button" onClick={submit} className={btnPrimary}>
              Generate my 5D report
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </Panel>

      <p className="mt-4 text-xs text-[var(--text-muted)]">
        Accessibility note: toggle "+25% assessment time" anytime inside the top-bar Display &amp;
        Reading menu. This is a self-guidance tool, not a clinical or diagnostic exam.
      </p>
    </div>
  );
}
