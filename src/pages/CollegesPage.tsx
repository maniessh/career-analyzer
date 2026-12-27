import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ExternalLink, Plus, Search } from "lucide-react";
import { useApp } from "../ctx";
import { formatInrCompact } from "../engines/cutoffEngine";
import { btnPrimary, btnSecondary, EmptyState, inputCls, MetaLink, PageHeader, Panel } from "../components/UI";

export function CollegesPage() {
  const { colleges, compareIds, toggleCompare, addChoiceItem, choiceList } = useApp();
  const [q, setQ] = useState("");
  const [stateFilter, setStateFilter] = useState("ALL");
  const [streamFilter, setStreamFilter] = useState("ALL");
  const [ownershipFilter, setOwnershipFilter] = useState("ALL");
  const [notice, setNotice] = useState("");

  const streams = useMemo(() => [...new Set(colleges.flatMap((c) => c.streams))].sort(), [colleges]);
  const states = useMemo(() => [...new Set(colleges.map((c) => c.stateCode))].sort(), [colleges]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return colleges
      .filter((c) => {
        if (stateFilter !== "ALL" && c.stateCode !== stateFilter) return false;
        if (streamFilter !== "ALL" && !c.streams.includes(streamFilter)) return false;
        if (ownershipFilter !== "ALL" && c.ownership !== ownershipFilter) return false;
        if (!term) return true;
        return (
          c.name.toLowerCase().includes(term) ||
          c.city.toLowerCase().includes(term) ||
          (c.tneaCode || "").toLowerCase().includes(term) ||
          c.examsAccepted.some((e) => e.toLowerCase().includes(term)) ||
          c.popularCourses.some((p) => p.toLowerCase().includes(term))
        );
      })
      .sort((a, b) => (a.nirfRank ?? 999) - (b.nirfRank ?? 999));
  }, [colleges, q, stateFilter, streamFilter, ownershipFilter]);

  const handleCompare = (id: string) => {
    const out = toggleCompare(id);
    if (!out.ok && out.reason) {
      setNotice(out.reason);
      window.setTimeout(() => setNotice(""), 3500);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Colleges Directory"
        sub={`${colleges.length} Tamil Nadu and top National institutions with NIRF 2025 bands, indicative fee ranges, accepted exams, and direct official links.`}
        action={
          <Link to="/compare" className={btnPrimary}>
            Compare selected ({compareIds.length}/4)
          </Link>
        }
      />

      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search college, TNEA code, city, course, or exam..."
            className={`${inputCls} pl-10`}
          />
        </div>
        <select aria-label="Filter by state" value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} className={`${inputCls} md:col-span-2`}>
          <option value="ALL">All states</option>
          {states.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select aria-label="Filter by stream" value={streamFilter} onChange={(e) => setStreamFilter(e.target.value)} className={`${inputCls} md:col-span-3`}>
          <option value="ALL">All streams</option>
          {streams.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select aria-label="Filter by ownership" value={ownershipFilter} onChange={(e) => setOwnershipFilter(e.target.value)} className={`${inputCls} md:col-span-2`}>
          <option value="ALL">All types</option>
          <option value="Government">Government</option>
          <option value="Government-Aided">Govt-Aided</option>
          <option value="Deemed">Deemed</option>
          <option value="Private">Private</option>
        </select>
      </div>

      {notice && <p className="text-xs font-semibold text-[var(--status-danger)]">{notice}</p>}

      {filtered.length === 0 ? (
        <EmptyState
          title="No colleges match those filters"
          body="Clear one or more filters to browse the full directory."
          action={
            <button type="button" onClick={() => { setQ(""); setStateFilter("ALL"); setStreamFilter("ALL"); setOwnershipFilter("ALL"); }} className={btnSecondary}>
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((c) => {
            const inCompare = compareIds.includes(c.id);
            const inChoices = choiceList.some((ch) => ch.collegeId === c.id);
            return (
              <Panel key={c.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-[var(--text-main)]">{c.name}</h2>
                      <p className="text-xs text-[var(--text-muted)]">
                        {c.city}, {c.stateName} · {c.ownership}
                        {c.tneaCode ? ` · TNEA Code ${c.tneaCode}` : ""}
                        {c.established ? ` · Est. ${c.established}` : ""}
                      </p>
                    </div>
                    <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--text-main)]">
                      {c.nirfBand || "Ranked / Recognized"}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm text-[var(--text-secondary)]">{c.highlights}</p>
                  {c.accreditation && (
                    <p className="mt-1.5 text-xs font-medium text-[var(--brand)]">{c.accreditation}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[var(--text-muted)]">
                    <span>
                      Fees:{" "}
                      <strong className="tabular-nums text-[var(--text-main)]">
                        {formatInrCompact(c.annualFeeInr[0])}–{formatInrCompact(c.annualFeeInr[1])}/yr
                      </strong>
                    </span>
                    {c.avgPackageLpa && (
                      <span>
                        Avg pkg: <strong className="tabular-nums text-[var(--brand)]">₹{c.avgPackageLpa} LPA</strong>
                      </span>
                    )}
                    <span className="uppercase">Exams: {c.examsAccepted.join(", ")}</span>
                  </div>
                  {c.topRecruiters?.length ? (
                    <p className="mt-2 text-xs text-[var(--text-muted)]">
                      Top recruiters: {c.topRecruiters.slice(0, 4).join(", ")}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <div className="flex items-center gap-2">
                    <MetaLink meta={c.meta} />
                    <a href={c.officialUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
                      Site
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCompare(c.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        inCompare
                          ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                          : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                      }`}
                    >
                      {inCompare ? "In Compare" : "Compare"}
                    </button>
                    <button
                      type="button"
                      disabled={inChoices}
                      onClick={() =>
                        addChoiceItem({
                          collegeId: c.id,
                          collegeName: c.shortName,
                          branch: c.popularCourses[0] || c.streams[0],
                          examId: c.examsAccepted[0] || "merit",
                          bucket: "target",
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--brand)] px-2.5 py-1 text-xs font-semibold text-[var(--text-on-brand)] disabled:opacity-50 cursor-pointer"
                    >
                      {inChoices ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      {inChoices ? "Saved" : "Shortlist"}
                    </button>
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
