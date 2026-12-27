import { ExternalLink, Plus, X } from "lucide-react";
import { useApp } from "../ctx";
import { estimateFourYearRoi, formatInrCompact } from "../engines/cutoffEngine";
import { btnSecondary, EmptyState, MetaLink, PageHeader } from "../components/UI";
import type { College } from "../types/domain";

export function CompareCollegesPage() {
  const { colleges, compareIds, toggleCompare, setCompareList, clearCompare, cutoffs } = useApp();

  const selected = compareIds
    .map((id) => colleges.find((c) => c.id === id))
    .filter((c): c is College => Boolean(c));

  const quickSuggestions = colleges.filter((c) => !compareIds.includes(c.id)).slice(0, 8);
  const anyTneaCode = selected.some((c) => Boolean(c.tneaCode));

  const sampleCutoffLines = (c: College) => {
    const matches = cutoffs.filter(
      (r) => r.collegeId === c.id && (r.category === "OC" || r.category === "General"),
    );
    if (!matches.length) return ["Check official portal"];
    return matches.slice(0, 3).map(
      (m) => `${m.examId.toUpperCase()} ${m.branch}: ${m.closingMin}–${m.closingMax}`,
    );
  };

  const loadPreset = (ids: string[]) => {
    setCompareList(ids.filter((id) => colleges.some((c) => c.id === id)));
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Compare up to 4 colleges side by side"
        sub={`Compare TNEA codes, NIRF 2025 rank/band, accreditation, annual tuition, average & median packages, ROI, top recruiters, campus info, and closing cutoff bands across ${colleges.length} colleges.`}
        action={
          selected.length > 0 ? (
            <button type="button" onClick={clearCompare} className={btnSecondary}>
              Clear all
            </button>
          ) : undefined
        }
      />

      {/* Picker bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
        <span className="mr-1 text-xs font-semibold text-[var(--text-secondary)]">
          Add college ({selected.length}/4):
        </span>
        <select
          aria-label="Select a college to compare"
          defaultValue=""
          disabled={selected.length >= 4}
          onChange={(e) => {
            if (e.target.value) {
              toggleCompare(e.target.value);
              e.target.value = "";
            }
          }}
          className="min-w-[260px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)]"
        >
          <option value="">Choose from {colleges.length} colleges...</option>
          {colleges
            .filter((c) => !compareIds.includes(c.id))
            .slice()
            .sort((a, b) => a.shortName.localeCompare(b.shortName))
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.shortName} — {c.city}
                {c.tneaCode ? ` [Code ${c.tneaCode}]` : ""} ({c.streams[0]})
              </option>
            ))}
        </select>

        {selected.length < 4 &&
          quickSuggestions.slice(0, 3).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => toggleCompare(c.id)}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              {c.shortName}
            </button>
          ))}
      </div>

      {selected.length === 0 ? (
        <EmptyState
          title="Pick 2 to 4 colleges to start comparing"
          body="Use the selector above or click Compare on any college in College Match or the Colleges directory."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => loadPreset(["iit-madras", "nit-trichy", "anna-ceg", "psg-tech"])}
                className={btnSecondary}
              >
                IITM vs NIT-T vs CEG vs PSG
              </button>
              <button
                type="button"
                onClick={() => loadPreset(["ssn-chennai", "rmk-ec", "skcet-cbe", "cit-chennai"])}
                className={btnSecondary}
              >
                SSN vs RMK vs SKCET vs CIT
              </button>
            </div>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <table className="w-full min-w-[760px] table-fixed text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)]">
                <th className="w-44 px-4 py-4 text-xs font-bold text-[var(--text-secondary)]">Parameter</th>
                {selected.map((c) => (
                  <th key={c.id} className="px-4 py-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-display text-base font-bold text-[var(--text-main)]">{c.shortName}</div>
                        <div className="text-xs font-normal text-[var(--text-muted)]">
                          {c.city}, {c.stateCode}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCompare(c.id)}
                        aria-label={`Remove ${c.shortName}`}
                        className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {anyTneaCode && (
                <tr>
                  <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">TNEA Code</td>
                  {selected.map((c) => (
                    <td key={c.id} className="px-4 py-3 tabular-nums font-bold text-[var(--text-main)]">
                      {c.tneaCode || "— (Non-TNEA)"}
                    </td>
                  ))}
                </tr>
              )}
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Established</td>
                {selected.map((c) => (
                  <td key={c.id} className="px-4 py-3 tabular-nums text-[var(--text-secondary)]">
                    {c.established || "—"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">NIRF 2025 Rank / Band</td>
                {selected.map((c) => (
                  <td key={c.id} className="px-4 py-3 tabular-nums font-semibold text-[var(--text-main)]">
                    {c.nirfBand || (c.nirfRank ? `#${c.nirfRank}` : "—")}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Status / Accreditation</td>
                {selected.map((c) => (
                  <td key={c.id} className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                    {c.accreditation || c.ownership}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Ownership</td>
                {selected.map((c) => (
                  <td key={c.id} className="px-4 py-3 text-[var(--text-secondary)]">{c.ownership}</td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Annual tuition (est.)</td>
                {selected.map((c) => (
                  <td key={c.id} className="whitespace-nowrap px-4 py-3 tabular-nums text-[var(--text-main)]">
                    {formatInrCompact(c.annualFeeInr[0])} – {formatInrCompact(c.annualFeeInr[1])}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Avg. / Median package</td>
                {selected.map((c) => (
                  <td key={c.id} className="px-4 py-3 tabular-nums">
                    {c.avgPackageLpa ? (
                      <div>
                        <span className="font-semibold text-[var(--brand)]">₹{c.avgPackageLpa} LPA avg</span>
                        {c.medianPackageLpa && (
                          <div className="text-[11px] text-[var(--text-muted)]">₹{c.medianPackageLpa} LPA median</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">Not published</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Est. Degree ROI*</td>
                {selected.map((c) => {
                  const roi = estimateFourYearRoi(c);
                  return (
                    <td key={c.id} className="px-4 py-3">
                      {roi.ratio ? (
                        <div>
                          <span className="tabular-nums font-bold text-[var(--text-main)]">{roi.ratio}x</span>
                          <span className="ml-1.5 text-xs text-[var(--text-muted)]">({roi.label})</span>
                          <div className="text-[11px] tabular-nums text-[var(--text-muted)]">
                            ~₹{roi.totalTuitionL}L total tuition
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">Verify directly</span>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Top recruiters</td>
                {selected.map((c) => (
                  <td key={c.id} className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                    {c.topRecruiters?.length ? c.topRecruiters.join(", ") : "Check placement cell"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Campus &amp; Hostel</td>
                {selected.map((c) => (
                  <td key={c.id} className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                    {c.campusInfo || "Hostel & campus facilities available — verify on portal."}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Exams accepted</td>
                {selected.map((c) => (
                  <td key={c.id} className="px-4 py-3 text-xs font-medium uppercase text-[var(--text-secondary)]">
                    {c.examsAccepted.join(", ")}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Closing cutoff trends</td>
                {selected.map((c) => (
                  <td key={c.id} className="px-4 py-3 align-top tabular-nums text-xs text-[var(--text-secondary)]">
                    <div className="space-y-1">
                      {sampleCutoffLines(c).map((ln) => (
                        <div key={ln}>{ln}</div>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Popular programs</td>
                {selected.map((c) => (
                  <td key={c.id} className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                    {c.popularCourses.slice(0, 5).join(", ")}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Data source</td>
                {selected.map((c) => (
                  <td key={c.id} className="px-4 py-3">
                    <div className="flex flex-col items-start gap-2">
                      <MetaLink meta={c.meta} />
                      <a href={c.officialUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
                        Official site
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-[var(--text-muted)]">
        *Estimated ROI = indicative average annual package ÷ indicative full-degree tuition (excluding hostel/mess).
        Always verify latest fee structures, TNEA codes, and NIRF disclosures on official college portals.
      </p>
    </div>
  );
}
