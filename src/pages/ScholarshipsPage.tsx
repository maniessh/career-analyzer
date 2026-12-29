import { useMemo, useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, ExternalLink, FileText, ListChecks } from "lucide-react";
import { useApp } from "../ctx";
import { logUsageEvent } from "../services/firestoreCatalog";
import { inputCls, labelCls, MetaLink, PageHeader, Panel } from "../components/UI";

export function ScholarshipsPage() {
  const { user, scholarships, profile } = useApp();
  const [gender, setGender] = useState<"all" | "female" | "male">(
    profile.gender === "female" ? "female" : profile.gender === "male" ? "male" : "all",
  );
  const [category, setCategory] = useState(profile.category || "ALL");
  const [govtSchool, setGovtSchool] = useState(Boolean(profile.govtSchool));
  const [firstGrad, setFirstGrad] = useState(Boolean(profile.firstGraduate));
  const [income, setIncome] = useState(String(profile.familyIncomeLpa ?? 4));
  const [onlyMatched, setOnlyMatched] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const scored = useMemo(() => {
    const incVal = Number(income) || 0;
    return scholarships.map((s) => {
      const reasons: string[] = [];
      let eligible = true;

      if (s.gender !== "all" && gender !== "all" && s.gender !== gender) eligible = false;
      if (s.govtSchoolOnly && !govtSchool) eligible = false;
      if (s.firstGraduateOnly && !firstGrad) eligible = false;
      if (!s.categories.includes("ALL") && category !== "ALL" && !s.categories.includes(category)) eligible = false;
      if (s.maxFamilyIncomeLpa && incVal > s.maxFamilyIncomeLpa) eligible = false;

      if (eligible) {
        if (s.govtSchoolOnly) reasons.push("Matches TN Govt/Aided school criteria");
        if (s.firstGraduateOnly) reasons.push("Matches First Graduate status");
        if (s.maxFamilyIncomeLpa) reasons.push(`Income within ₹${s.maxFamilyIncomeLpa} LPA`);
        if (s.gender !== "all") reasons.push(`Open to ${s.gender} applicants`);
        if (!reasons.length) reasons.push("Open across categories");
      }

      return { s, eligible, reasons };
    });
  }, [scholarships, gender, category, govtSchool, firstGrad, income]);

  const visible = onlyMatched ? scored.filter((x) => x.eligible) : scored;
  const matchCount = scored.filter((x) => x.eligible).length;

  return (
    <div className="space-y-6 ca-enter">
      <PageHeader
        title="Scholarships & Fee Support Matcher"
        sub={`${scholarships.length} verified Tamil Nadu and National schemes with direct apply portals, required documents, and step-by-step application procedures.`}
      />

      {/* Matcher form */}
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <div>
            <label htmlFor="sc-gender" className={labelCls}>Gender</label>
            <select id="sc-gender" value={gender} onChange={(e) => setGender(e.target.value as "all" | "female" | "male")} className={inputCls}>
              <option value="all">Show all</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </div>
          <div>
            <label htmlFor="sc-cat" className={labelCls}>Category</label>
            <select id="sc-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
              <option value="ALL">All / General</option>
              <option value="OC">OC</option>
              <option value="BC">BC</option>
              <option value="MBC">MBC / DNC</option>
              <option value="SC">SC</option>
              <option value="ST">ST</option>
              <option value="Minority">Minority</option>
            </select>
          </div>
          <div>
            <label htmlFor="sc-inc" className={labelCls}>Annual family income (₹ LPA)</label>
            <input id="sc-inc" type="number" min={0} max={50} step={0.5} value={income} onChange={(e) => setIncome(e.target.value)} className={`${inputCls} tabular-nums`} />
          </div>
          <div className="flex flex-col gap-2 text-xs font-medium text-[var(--text-secondary)]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={govtSchool} onChange={(e) => setGovtSchool(e.target.checked)} className="h-4 w-4 accent-[var(--brand)]" />
              TN Govt / Aided school (6–12)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={firstGrad} onChange={(e) => setFirstGrad(e.target.checked)} className="h-4 w-4 accent-[var(--brand)]" />
              First graduate in family
            </label>
          </div>
          <div>
            <button
              type="button"
              onClick={() => setOnlyMatched((v) => !v)}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                onlyMatched
                  ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--text-on-brand)]"
                  : "border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--bg-muted)]"
              }`}
            >
              {onlyMatched ? `Showing ${matchCount} matches` : `Filter to ${matchCount} likely matches`}
            </button>
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        {visible.map(({ s, eligible, reasons }) => {
          const isOpen = expandedId === s.id;
          const targetUrl = s.applyUrl || s.officialUrl;
          return (
            <Panel key={s.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[var(--text-main)]">{s.name}</h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      {s.provider} · {s.stateCode === "TN" ? "Tamil Nadu" : "National"}
                      {s.scholarshipType ? ` · ${s.scholarshipType}` : ""}
                    </p>
                  </div>
                  {eligible && (
                    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--status-safe-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-safe)]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Likely fit
                    </span>
                  )}
                </div>
                <div className="text-sm font-semibold text-[var(--brand)]">{s.benefit}</div>
                <p className="text-sm text-[var(--text-secondary)]">{s.eligibilitySummary}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  <strong>Apply window:</strong> {s.applyWindow}
                </p>
                {eligible && reasons.length > 0 && (
                  <p className="text-xs text-[var(--status-safe)]">Match note: {reasons.join(" · ")}</p>
                )}

                {(s.applySteps?.length || s.documentsRequired?.length) && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : s.id)}
                      aria-expanded={isOpen}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)] hover:underline cursor-pointer"
                    >
                      <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                      {isOpen ? "Hide procedure & documents" : "How to apply & required documents"}
                      {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </button>

                    {isOpen && (
                      <div className="ca-pop mt-3 space-y-3 rounded-xl bg-[var(--bg-page)] p-3.5 text-xs">
                        {s.applySteps?.length ? (
                          <div>
                            <div className="mb-1.5 font-semibold text-[var(--text-main)]">Step-by-step procedure</div>
                            <ol className="list-decimal space-y-1 pl-4 text-[var(--text-secondary)]">
                              {s.applySteps.map((step) => (
                                <li key={step}>{step}</li>
                              ))}
                            </ol>
                          </div>
                        ) : null}
                        {s.documentsRequired?.length ? (
                          <div>
                            <div className="mb-1.5 flex items-center gap-1 font-semibold text-[var(--text-main)]">
                              <FileText className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
                              Documents required
                            </div>
                            <p className="text-[var(--text-secondary)]">{s.documentsRequired.join(" · ")}</p>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <MetaLink meta={s.meta} />
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => void logUsageEvent(user?.uid, "scholarship_open", profile.track, s.id)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-[var(--text-on-brand)] transition hover:bg-[var(--brand-hover)]"
                >
                  Apply portal
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </Panel>
          );
        })}
      </div>

      <p className="text-xs text-[var(--text-muted)]">
        Safety note: Official government scholarship applications on NSP / UMIS / state portals are free.
        Ensure your bank account is KYC-verified and Aadhaar-seeded for Direct Benefit Transfer (DBT).
      </p>
    </div>
  );
}
