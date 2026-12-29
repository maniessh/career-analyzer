import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BookOpen, ChevronDown, ChevronUp, Clock, ExternalLink, Lightbulb, MonitorCheck } from "lucide-react";
import { useApp } from "../ctx";
import { MetaLink, PageHeader, Panel } from "../components/UI";

export function ExamsPage() {
  const { exams, profile } = useApp();
  const [params] = useSearchParams();
  const initTrack = params.get("track") === "undergrad" ? "undergrad" : params.get("track") === "school12" ? "school12" : "all";
  const [trackFilter, setTrackFilter] = useState<"all" | "school12" | "undergrad">(initTrack);
  const [stateFilter, setStateFilter] = useState<"ALL" | "TN">("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const t = params.get("track");
    if (t === "undergrad" || t === "school12") setTrackFilter(t);
  }, [params]);

  const filtered = useMemo(
    () =>
      exams.filter((e) => {
        if (trackFilter !== "all" && e.track !== "both" && e.track !== trackFilter) return false;
        if (stateFilter === "TN" && e.stateCode !== "TN") return false;
        return true;
      }),
    [exams, trackFilter, stateFilter],
  );

  return (
    <div className="space-y-6 ca-enter">
      <PageHeader
        title="Competitive & Entrance Exams Guide"
        sub="Complete exam details — eligibility, mode, duration, marking scheme, syllabus, typical schedule, counselling process, and preparation tips across Class 12 and Undergraduate pathways."
      />

      <div className="flex flex-wrap items-center gap-2">
        {([
          ["all", `All exams (${exams.length})`],
          ["school12", "Class 12 / UG entry"],
          ["undergrad", "Undergrad / PG & Govt"],
        ] as const).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setTrackFilter(val)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              trackFilter === val
                ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            }`}
          >
            {label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setStateFilter((s) => (s === "ALL" ? "TN" : "ALL"))}
          className={`ml-auto rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
            stateFilter === "TN"
              ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
              : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
          }`}
        >
          {stateFilter === "TN" ? "Showing TN-specific only" : "Show TN-specific only"}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((e) => {
          const isOpen = expandedId === e.id;
          return (
            <Panel key={e.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[var(--text-main)]">{e.name}</h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      {e.conductedBy} · {e.stream} · {e.stateCode === "TN" ? "Tamil Nadu" : "National"}
                    </p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                    {e.track === "both" ? "12th & UG" : e.track === "school12" ? "Class 12" : "Undergrad"}
                  </span>
                </div>

                <p className="text-sm text-[var(--text-secondary)]">{e.purpose}</p>

                {/* Quick specs row */}
                <div className="flex flex-wrap gap-2 text-[11px]">
                  {e.mode && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-page)] px-2.5 py-1 font-medium text-[var(--text-secondary)]">
                      <MonitorCheck className="h-3 w-3 text-[var(--brand)]" aria-hidden="true" />
                      {e.mode}
                    </span>
                  )}
                  {e.duration && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-page)] px-2.5 py-1 font-medium text-[var(--text-secondary)]">
                      <Clock className="h-3 w-3 text-[var(--brand)]" aria-hidden="true" />
                      {e.duration}
                    </span>
                  )}
                </div>

                <dl className="grid gap-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                  <div><strong className="text-[var(--text-main)]">Eligibility:</strong> {e.eligibility}</div>
                  <div><strong className="text-[var(--text-main)]">Pattern:</strong> {e.pattern}</div>
                  {e.markingScheme && (
                    <div><strong className="text-[var(--text-main)]">Marking scheme:</strong> {e.markingScheme}</div>
                  )}
                  <div><strong className="text-[var(--text-main)]">Typical window:</strong> {e.typicalWindow}</div>
                </dl>

                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : e.id)}
                  aria-expanded={isOpen}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)] hover:underline cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  {isOpen ? "Hide syllabus & prep tips" : "View syllabus, counselling & prep tips"}
                  {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>

                {isOpen && (
                  <div className="ca-pop space-y-2.5 rounded-xl bg-[var(--bg-page)] p-3.5 text-xs text-[var(--text-secondary)]">
                    <div>
                      <strong className="text-[var(--text-main)]">Syllabus:</strong> {e.syllabus}
                    </div>
                    {e.counsellingNote && (
                      <div>
                        <strong className="text-[var(--text-main)]">Counselling / Allotment:</strong> {e.counsellingNote}
                      </div>
                    )}
                    {e.prepTip && (
                      <div className="flex items-start gap-2 rounded-lg bg-[var(--brand-soft)] px-3 py-2 text-[var(--text-main)]">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                        <span><strong className="text-[var(--brand)]">Prep tip:</strong> {e.prepTip}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <MetaLink meta={e.meta} />
                <a
                  href={e.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-[var(--text-on-brand)] transition hover:bg-[var(--brand-hover)]"
                >
                  Official portal
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </Panel>
          );
        })}
      </div>

      <p className="text-xs text-[var(--text-muted)]">
        Current profile track: {profile.track === "school12" ? "Class 12" : "Undergraduate"}. Always
        verify final eligibility rules, syllabus updates, and registration dates on the official exam portal.
      </p>
    </div>
  );
}
