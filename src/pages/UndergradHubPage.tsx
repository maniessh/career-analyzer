import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Circle, FileText, GraduationCap, Layers } from "lucide-react";
import { useApp } from "../ctx";
import { DEGREE_PIVOTS, PLACEMENT_CHECKLIST, YEAR_PLAN } from "../data";
import { btnPrimary, btnSecondary, inputCls, labelCls, MeterBar, PageHeader, Panel } from "../components/UI";

export function UndergradHubPage() {
  const { profile, saveProfile, careers, placementChecks, togglePlacementCheck, proofLog, savedResumes } = useApp();

  const [selectedDegree, setSelectedDegree] = useState(profile.degree || DEGREE_PIVOTS[0].degree);
  const pivot = DEGREE_PIVOTS.find((d) => d.degree === selectedDegree) || DEGREE_PIVOTS[0];
  const matchedCareers = pivot.targetCareerIds
    .map((id) => careers.find((c) => c.id === id))
    .filter(Boolean);

  const placementDone = placementChecks.length;
  const bestResume = savedResumes.length ? Math.max(...savedResumes.map((r) => r.totalScore)) : null;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Undergraduate Career & Pivot Hub"
        sub="Map your current degree to realistic industry roles, bridge missing skills, track placement readiness, or plan PG exams (GATE, CAT, TANCET, UPSC, GRE)."
        action={
          <>
            <Link to="/resume" className={btnPrimary}>
              <FileText className="h-4 w-4" aria-hidden="true" />
              Analyze Resume
            </Link>
            <Link to="/skills-plan" className={btnSecondary}>
              <Layers className="h-4 w-4" aria-hidden="true" />
              Skills &amp; Proof ({proofLog.length})
            </Link>
          </>
        }
      />

      {/* Readiness Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Panel>
          <div className="text-xs font-medium text-[var(--text-muted)]">Placement readiness</div>
          <div className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-main)]">
            {placementDone} / {PLACEMENT_CHECKLIST.length}
          </div>
          <div className="mt-3">
            <MeterBar label="Completed items" value={placementDone} max={PLACEMENT_CHECKLIST.length} tone="safe" />
          </div>
        </Panel>

        <Panel>
          <div className="text-xs font-medium text-[var(--text-muted)]">Best ATS resume score</div>
          <div className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--brand)]">
            {bestResume !== null ? `${bestResume} / 100` : "Not scanned yet"}
          </div>
          <Link to="/resume" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
            {bestResume !== null ? "Re-scan updated resume" : "Upload PDF / DOCX"}
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </Panel>

        <Panel>
          <div className="text-xs font-medium text-[var(--text-muted)]">Logged portfolio proof</div>
          <div className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-main)]">
            {proofLog.length} item{proofLog.length === 1 ? "" : "s"}
          </div>
          <Link to="/skills-plan" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
            Add project, internship, or cert
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </Panel>
      </div>

      {/* Degree → Role Pivot Mapper */}
      <Panel>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[var(--text-main)]">Degree-to-Role &amp; Pivot Mapper</h2>
          </div>
          <div className="w-full sm:w-80">
            <label htmlFor="ug-deg" className={labelCls}>Your current degree / branch</label>
            <select
              id="ug-deg"
              value={selectedDegree}
              onChange={(e) => {
                setSelectedDegree(e.target.value);
                saveProfile({ degree: e.target.value });
              }}
              className={inputCls}
            >
              {DEGREE_PIVOTS.map((d) => (
                <option key={d.degree} value={d.degree}>{d.degree}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-main)]">Realistic target roles</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {matchedCareers.map((c) => (
                <li key={c!.id}>
                  <Link
                    to={`/careers/${c!.id}`}
                    className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-medium text-[var(--text-main)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
                  >
                    <span>{c!.title}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[var(--text-main)]">Bridge skills to build now</h3>
            <ul className="mt-3 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm text-[var(--text-secondary)]">
              {pivot.bridgeSkills.map((s) => (
                <li key={s} className="py-2.5">{s}</li>
              ))}
            </ul>
            <Link to="/skills-plan" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
              Track these in Skills &amp; Proof
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[var(--text-main)]">Higher studies &amp; PG routes</h3>
            <ul className="mt-3 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm text-[var(--text-secondary)]">
              {pivot.pgOptions.map((opt) => (
                <li key={opt} className="py-2.5">{opt}</li>
              ))}
            </ul>
            <Link to="/exams?track=undergrad" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
              Open PG &amp; Govt Exam Calendar
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Panel>

      {/* Placement Readiness Checklist & Year-by-Year Plan */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-4 text-lg font-bold text-[var(--text-main)]">Placement Readiness Checklist</h2>
          <ul className="divide-y divide-[var(--border-subtle)]">
            {PLACEMENT_CHECKLIST.map((item) => {
              const checked = placementChecks.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => togglePlacementCheck(item.id)}
                    className="flex w-full items-start gap-3 py-3 text-left text-sm transition hover:text-[var(--brand)] cursor-pointer"
                  >
                    {checked ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-safe)]" aria-hidden="true" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                    )}
                    <span className={checked ? "text-[var(--text-muted)] line-through" : "text-[var(--text-main)]"}>
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel>
          <h2 className="mb-4 text-lg font-bold text-[var(--text-main)]">Year-by-Year Milestone Guide</h2>
          <ol className="divide-y divide-[var(--border-subtle)]">
            {YEAR_PLAN.map((row) => (
              <li key={row.stage} className="py-3">
                <div className="text-sm font-semibold text-[var(--brand)]">{row.stage}</div>
                <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{row.focus}</p>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </div>
  );
}
