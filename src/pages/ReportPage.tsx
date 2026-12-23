import { Link } from "react-router-dom";
import { ArrowRight, Bookmark, BookmarkCheck, Printer, RotateCcw } from "lucide-react";
import { useApp } from "../ctx";
import {
  APTITUDE_LABELS,
  MOTIVATOR_LABELS,
  ORIENTATION_LABELS,
  RIASEC_LABELS,
  WORK_STYLE_LABELS,
} from "../data";
import { recommendCareers } from "../engines/assessmentEngine";
import { CareerIcon } from "../components/CareerIcon";
import { btnPrimary, btnSecondary, EmptyState, MeterBar, PageHeader, Panel } from "../components/UI";

export function ReportPage() {
  const { result, careers, bookmarks, toggleBookmark, saveProfile, profile } = useApp();

  if (!result) {
    return (
      <EmptyState
        title="No assessment report yet"
        body="Complete the 5-dimensional assessment (about 5–7 minutes, pausable anytime) to generate your ranked primary and backup career report."
        action={
          <Link to="/assessment" className={btnPrimary}>
            Start 5D Assessment
          </Link>
        }
      />
    );
  }

  const matches = recommendCareers(result, careers, 5);
  const primary = matches.filter((m) => m.tier === "primary");
  const backup = matches.filter((m) => m.tier === "backup");
  const topRiasec = Object.entries(result.interest).sort((a, b) => b[1] - a[1]).slice(0, 3);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Your 5D Career Profile Report"
        sub={`Generated ${new Date(result.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} · Top interest code: ${topRiasec.map(([k]) => k).join("")}${result.extraTimeUsed ? " · Completed with +25% time accommodation" : ""}`}
        action={
          <>
            <button type="button" onClick={() => window.print()} className={btnPrimary}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print / Save PDF
            </button>
            <Link to="/assessment" className={btnSecondary}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Retake
            </Link>
          </>
        }
      />

      {/* Primary Career Matches */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-[var(--text-main)]">Top 3 Primary Career Matches</h2>
        <div className="grid gap-4 lg:grid-cols-3">
          {primary.map((c) => {
            const saved = bookmarks.includes(c.id);
            const isTarget = profile.targetCareerId === c.id;
            return (
              <Panel key={c.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                      <CareerIcon name={c.iconKey} className="h-5 w-5" />
                    </div>
                    <div className="text-right">
                      <div className="font-display text-2xl font-bold tabular-nums text-[var(--brand)]">
                        {c.matchScore}%
                      </div>
                      <div className="text-[11px] font-medium text-[var(--text-muted)]">fit score</div>
                    </div>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[var(--text-main)]">{c.title}</h3>
                  <p className="text-xs font-medium text-[var(--text-muted)]">{c.cluster}</p>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">{c.summary}</p>
                  <ul className="mt-3 space-y-1.5 text-xs text-[var(--text-muted)]">
                    {c.reasons.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                </div>

                <div className="no-print flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <Link to={`/careers/${c.id}`} className={`${btnPrimary} flex-1 text-xs`}>
                    Roadmap
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => saveProfile({ targetCareerId: c.id })}
                    className={`${btnSecondary} text-xs`}
                  >
                    {isTarget ? "Active target" : "Set target"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(c.id)}
                    aria-label={saved ? "Remove bookmark" : "Bookmark career"}
                    className={`${btnSecondary} px-2.5`}
                  >
                    {saved ? <BookmarkCheck className="h-4 w-4 text-[var(--brand)]" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                </div>
              </Panel>
            );
          })}
        </div>
      </section>

      {/* Backup Careers */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-[var(--text-main)]">2 Strong Backup Pathways</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {backup.map((c) => (
            <Panel key={c.id} className="flex items-start justify-between gap-4">
              <div className="flex gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                  <CareerIcon name={c.iconKey} className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[var(--text-main)]">{c.title}</h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {c.cluster} · Entry ₹{c.salaryFresherLpa[0]}–{c.salaryFresherLpa[1]} LPA
                  </p>
                  <Link to={`/careers/${c.id}`} className="no-print mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
                    Explore pathway
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
              <span className="font-display text-xl font-bold tabular-nums text-[var(--text-main)]">
                {c.matchScore}%
              </span>
            </Panel>
          ))}
        </div>
      </section>

      {/* 5-Dimension Breakdown */}
      <section className="grid gap-5 md:grid-cols-2">
        <Panel>
          <h3 className="mb-4 text-base font-bold text-[var(--text-main)]">Career Interests (RIASEC)</h3>
          <div className="space-y-3">
            {Object.entries(RIASEC_LABELS).map(([k, info]) => (
              <MeterBar key={k} label={`${k} · ${info.name}`} value={result.interest[k as keyof typeof result.interest] ?? 0} />
            ))}
          </div>
        </Panel>

        <Panel>
          <h3 className="mb-4 text-base font-bold text-[var(--text-main)]">Mini-Aptitude Snapshot</h3>
          <div className="space-y-3">
            {Object.entries(APTITUDE_LABELS).map(([k, label]) => (
              <MeterBar key={k} label={label} value={result.aptitude[k as keyof typeof result.aptitude] ?? 0} tone="target" />
            ))}
          </div>
          <p className="mt-4 text-xs text-[var(--text-muted)]">
            Aptitude skills grow rapidly with structured practice — treat lower bars as practice opportunities, not limits.
          </p>
        </Panel>

        <Panel>
          <h3 className="mb-4 text-base font-bold text-[var(--text-main)]">Orientation Style</h3>
          <div className="space-y-3">
            {Object.entries(ORIENTATION_LABELS).map(([k, label]) => (
              <MeterBar key={k} label={label} value={result.orientation[k as keyof typeof result.orientation] ?? 0} tone="safe" />
            ))}
          </div>
        </Panel>

        <Panel>
          <h3 className="mb-4 text-base font-bold text-[var(--text-main)]">Work Style &amp; Motivators</h3>
          <div className="space-y-3">
            {Object.entries(WORK_STYLE_LABELS).map(([k, label]) => (
              <MeterBar key={k} label={label} value={result.workStyle[k as keyof typeof result.workStyle] ?? 0} />
            ))}
            <div className="border-t border-[var(--border-subtle)] pt-3 space-y-3">
              {Object.entries(MOTIVATOR_LABELS).map(([k, label]) => (
                <MeterBar key={k} label={label} value={result.motivators[k as keyof typeof result.motivators] ?? 0} tone="accent" />
              ))}
            </div>
          </div>
        </Panel>
      </section>
    </div>
  );
}
