import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarPlus, ExternalLink } from "lucide-react";
import { useApp } from "../ctx";
import { downloadExamsIcs } from "../engines/icsEngine";
import { btnPrimary, btnSecondary, MetaLink, PageHeader, Panel } from "../components/UI";

export function ExamsPage() {
  const { exams, profile } = useApp();
  const [params] = useSearchParams();
  const initTrack = params.get("track") === "undergrad" ? "undergrad" : params.get("track") === "school12" ? "school12" : "all";
  const [trackFilter, setTrackFilter] = useState<"all" | "school12" | "undergrad">(initTrack);
  const [stateFilter, setStateFilter] = useState<"ALL" | "TN">("ALL");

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

  const exportable = filtered.filter((e) => Boolean(e.icsDate));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Entrance & Competitive Exams Calendar"
        sub="UG admissions (TNEA, JEE, NEET, CUET, CLAT, NID/NIFT/UCEED) plus PG & Govt pathways (GATE, CAT, TANCET, UPSC, SSC, IBPS, GRE, IELTS)."
        action={
          <button
            type="button"
            disabled={!exportable.length}
            onClick={() => downloadExamsIcs(exportable, `careeranalyzer-${trackFilter}-exams.ics`)}
            className={btnPrimary}
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Export .ics calendar ({exportable.length})
          </button>
        }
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
              : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]"
          }`}
        >
          {stateFilter === "TN" ? "Showing TN-specific only" : "Show TN-specific only"}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((e) => (
          <Panel key={e.id} className="flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[var(--text-main)]">{e.name}</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {e.conductedBy} · {e.stream} · {e.stateCode === "TN" ? "Tamil Nadu" : "National"}
                  </p>
                </div>
                <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                  {e.track === "both" ? "12th & UG" : e.track === "school12" ? "Class 12" : "Undergrad"}
                </span>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">{e.purpose}</p>
              <dl className="grid gap-1.5 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                <div><strong className="text-[var(--text-main)]">Eligibility:</strong> {e.eligibility}</div>
                <div><strong className="text-[var(--text-main)]">Pattern:</strong> {e.pattern}</div>
                <div><strong className="text-[var(--text-main)]">Typical window:</strong> {e.typicalWindow}</div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <MetaLink meta={e.meta} />
              <div className="flex items-center gap-2">
                {e.icsDate && (
                  <button
                    type="button"
                    onClick={() => downloadExamsIcs([e], `${e.id}-reminder.ics`)}
                    className={`${btnSecondary} px-2.5 py-1 text-xs`}
                  >
                    <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    .ics
                  </button>
                )}
                <a href={e.officialUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
                  Official portal
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Panel>
        ))}
      </div>

      <p className="text-xs text-[var(--text-muted)]">
        Current profile track: {profile.track === "school12" ? "Class 12" : "Undergraduate"}. Calendar
        reminders use representative seasonal windows — confirm final registration deadlines on the official portal.
      </p>
    </div>
  );
}
