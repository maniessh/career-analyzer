import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Calculator, Check, Plus, Search } from "lucide-react";
import { useApp } from "../ctx";
import { CUTOFF_RULES } from "../data";
import { calculateTneaCutoff, formatInrCompact, getCutoffRule, predictColleges } from "../engines/cutoffEngine";
import {
  btnPrimary,
  btnSecondary,
  BucketBadge,
  EmptyState,
  inputCls,
  labelCls,
  MetaLink,
  PageHeader,
  Panel,
} from "../components/UI";
import type { MatchBucket } from "../types/domain";

export function CollegeMatchPage() {
  const { colleges, cutoffs, profile, compareIds, toggleCompare, addChoiceItem, choiceList } = useApp();
  const [params] = useSearchParams();

  const initialExam = CUTOFF_RULES.some((r) => r.examId === params.get("exam"))
    ? (params.get("exam") as string)
    : "tnea";

  const [examId, setExamId] = useState(initialExam);
  const rule = getCutoffRule(examId) || CUTOFF_RULES[0];

  const [category, setCategory] = useState(
    rule.categories.includes(profile.category || "") ? (profile.category as string) : rule.categories[0],
  );
  const [maths, setMaths] = useState(params.get("m") || String(profile.maths ?? 94));
  const [physics, setPhysics] = useState(params.get("p") || String(profile.physics ?? 90));
  const [chemistry, setChemistry] = useState(params.get("c") || String(profile.chemistry ?? 88));
  const [customScore, setCustomScore] = useState(
    params.get("score") || (examId === "tnea" ? "183" : examId === "neet-ug" ? "650" : examId === "clat" ? "350" : "96.5"),
  );
  const [bucketFilter, setBucketFilter] = useState<"all" | MatchBucket>("all");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [compareNotice, setCompareNotice] = useState("");

  const activeScore =
    examId === "tnea"
      ? calculateTneaCutoff(Number(maths), Number(physics), Number(chemistry))
      : Number(customScore) || 0;

  const handleExamChange = (nextExam: string) => {
    setExamId(nextExam);
    setBranchFilter("ALL");
    setCityFilter("ALL");
    setQuery("");
    const nextRule = getCutoffRule(nextExam);
    if (nextRule) {
      setCategory(nextRule.categories[0]);
      setCustomScore(
        nextExam === "jee-main"
          ? "98.2"
          : nextExam === "neet-ug"
            ? "655"
            : nextExam === "clat"
              ? "380"
              : nextExam === "cuet-ug"
                ? "94"
                : String(activeScore),
      );
    }
  };

  const results = useMemo(
    () =>
      predictColleges({
        examId,
        category,
        score: activeScore,
        cutoffs,
        colleges,
      }),
    [examId, category, activeScore, cutoffs, colleges],
  );

  const branches = useMemo(() => [...new Set(results.map((r) => r.record.branch))].sort(), [results]);
  const cities = useMemo(
    () => [...new Set(results.map((r) => r.college?.city).filter((c): c is string => Boolean(c)))].sort(),
    [results],
  );

  const counts = {
    safe: results.filter((r) => r.bucket === "safe").length,
    target: results.filter((r) => r.bucket === "target").length,
    reach: results.filter((r) => r.bucket === "reach").length,
  };

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return results.filter(({ record, college, bucket }) => {
      if (bucketFilter !== "all" && bucket !== bucketFilter) return false;
      if (branchFilter !== "ALL" && record.branch !== branchFilter) return false;
      if (cityFilter !== "ALL" && college?.city !== cityFilter) return false;
      if (!term) return true;
      return (
        record.collegeName.toLowerCase().includes(term) ||
        record.branch.toLowerCase().includes(term) ||
        (college?.city || "").toLowerCase().includes(term) ||
        (college?.tneaCode || "").toLowerCase().includes(term) ||
        (college?.name || "").toLowerCase().includes(term)
      );
    });
  }, [results, bucketFilter, branchFilter, cityFilter, query]);

  const handleCompare = (id: string) => {
    const out = toggleCompare(id);
    if (!out.ok && out.reason) {
      setCompareNotice(out.reason);
      window.setTimeout(() => setCompareNotice(""), 3500);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="College Match"
        sub={`Enter your marks, rank, or percentile to shortlist Safe, Target, and Reach colleges across ${colleges.length} Tamil Nadu and National institutions. Bands reflect indicative historical trends.`}
        action={
          <Link to="/compare" className={btnSecondary}>
            Compare selected ({compareIds.length}/4)
          </Link>
        }
      />

      {/* Exam Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Entrance exam selector">
        {CUTOFF_RULES.map((r) => (
          <button
            key={r.examId}
            type="button"
            role="tab"
            aria-selected={examId === r.examId}
            onClick={() => handleExamChange(r.examId)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              examId === r.examId
                ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--text-on-brand)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Calculator Panel */}
      <Panel>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          {examId === "tnea" ? (
            <div className="grid grid-cols-3 gap-3 lg:col-span-6">
              <div>
                <label htmlFor="cm-m" className={labelCls}>Maths (/100)</label>
                <input id="cm-m" type="number" min={0} max={100} value={maths} onChange={(e) => setMaths(e.target.value)} className={`${inputCls} tabular-nums`} />
              </div>
              <div>
                <label htmlFor="cm-p" className={labelCls}>Physics (/100)</label>
                <input id="cm-p" type="number" min={0} max={100} value={physics} onChange={(e) => setPhysics(e.target.value)} className={`${inputCls} tabular-nums`} />
              </div>
              <div>
                <label htmlFor="cm-c" className={labelCls}>Chemistry (/100)</label>
                <input id="cm-c" type="number" min={0} max={100} value={chemistry} onChange={(e) => setChemistry(e.target.value)} className={`${inputCls} tabular-nums`} />
              </div>
            </div>
          ) : (
            <div className="lg:col-span-6">
              <label htmlFor="cm-val" className={labelCls}>
                Your {rule.label} ({rule.minValue}–{rule.maxValue})
              </label>
              <input
                id="cm-val"
                type="number"
                step={examId === "jee-main" || examId === "cuet-ug" ? "0.1" : "1"}
                min={rule.minValue}
                max={rule.maxValue}
                value={customScore}
                onChange={(e) => setCustomScore(e.target.value)}
                className={`${inputCls} tabular-nums`}
              />
            </div>
          )}

          <div className="lg:col-span-3">
            <label htmlFor="cm-cat" className={labelCls}>Category</label>
            <select id="cm-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
              {rule.categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[var(--bg-muted)] px-4 py-3 lg:col-span-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
              <Calculator className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
              {examId === "tnea" ? "Cutoff / 200" : rule.higherIsBetter ? "Your score" : "Your rank"}
            </div>
            <span className="font-display text-2xl font-bold tabular-nums text-[var(--brand)]">
              {activeScore}
            </span>
          </div>
        </div>

        <p className="mt-4 text-xs text-[var(--text-muted)]">
          {rule.formulaNote}{" "}
          <a href={rule.officialCutoffUrl} target="_blank" rel="noreferrer" className="font-semibold text-[var(--brand)] hover:underline">
            Verify official cutoff archive
          </a>
        </p>
      </Panel>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {([
              ["all", `All (${results.length})`],
              ["safe", `Safe (${counts.safe})`],
              ["target", `Target (${counts.target})`],
              ["reach", `Reach (${counts.reach})`],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setBucketFilter(key)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  bucketFilter === key
                    ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {compareNotice && (
            <span className="text-xs font-semibold text-[var(--status-danger)]">{compareNotice}</span>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={examId === "tnea" ? "Search college, TNEA code, city, or branch..." : "Search college, city, or branch..."}
              className={`${inputCls} pl-10`}
            />
          </div>
          <select aria-label="Filter by branch" value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} className={`${inputCls} md:col-span-3`}>
            <option value="ALL">All branches ({branches.length})</option>
            {branches.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <select aria-label="Filter by city" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className={`${inputCls} md:col-span-3`}>
            <option value="ALL">All cities ({cities.length})</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Results Table */}
      {visible.length === 0 ? (
        <EmptyState
          title="No matching colleges for this filter"
          body="Clear one or more filters or pick a different exam/category. Admins can import extra state/branch cutoff rows anytime from /admin."
          action={
            <button
              type="button"
              onClick={() => {
                setBucketFilter("all");
                setBranchFilter("ALL");
                setCityFilter("ALL");
                setQuery("");
              }}
              className={btnSecondary}
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-xs font-semibold text-[var(--text-secondary)]">
                <th className="px-4 py-3">College &amp; Branch</th>
                <th className="px-4 py-3">Chance</th>
                <th className="px-4 py-3">Indicative band ({category})</th>
                <th className="px-4 py-3">Fee &amp; Avg. pkg</th>
                <th className="px-4 py-3">Highlights &amp; Source</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {visible.map(({ record, college, bucket }) => {
                const inCompare = compareIds.includes(record.collegeId);
                const inChoices = choiceList.some(
                  (c) => c.collegeId === record.collegeId && c.branch === record.branch,
                );
                return (
                  <tr key={record.id} className="hover:bg-[var(--bg-page)]/60">
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[var(--text-main)]">{record.collegeName}</span>
                        {college?.tneaCode && examId === "tnea" && (
                          <span className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[var(--text-secondary)]">
                            Code {college.tneaCode}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {record.branch}
                        {college ? ` · ${college.city} · ${college.ownership}` : ""}
                        {college?.established ? ` · Est. ${college.established}` : ""}
                      </div>
                      {college?.nirfBand && (
                        <div className="mt-0.5 text-[11px] font-medium text-[var(--brand)]">{college.nirfBand}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <BucketBadge bucket={bucket} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-top tabular-nums font-medium text-[var(--text-main)]">
                      {record.closingMin} – {record.closingMax}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-top">
                      <div className="tabular-nums text-[var(--text-main)]">
                        {college
                          ? `${formatInrCompact(college.annualFeeInr[0])} – ${formatInrCompact(college.annualFeeInr[1])}/yr`
                          : "—"}
                      </div>
                      {college?.avgPackageLpa && (
                        <div className="mt-0.5 text-xs tabular-nums text-[var(--brand)]">
                          Avg ₹{college.avgPackageLpa} LPA
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <div className="mb-1.5">
                        <MetaLink meta={record.meta} />
                      </div>
                      {college?.topRecruiters?.length ? (
                        <div className="max-w-[200px] text-[11px] text-[var(--text-muted)]">
                          Recruiters: {college.topRecruiters.slice(0, 3).join(", ")}
                        </div>
                      ) : college?.accreditation ? (
                        <div className="max-w-[200px] text-[11px] text-[var(--text-muted)]">
                          {college.accreditation}
                        </div>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-top text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCompare(record.collegeId)}
                          className={`whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                            inCompare
                              ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                              : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                          }`}
                        >
                          {inCompare ? "In Compare" : "Compare"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            addChoiceItem({
                              collegeId: record.collegeId,
                              collegeName: record.collegeName,
                              branch: record.branch,
                              examId: record.examId,
                              bucket,
                            })
                          }
                          disabled={inChoices}
                          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-[var(--brand)] px-2.5 py-1 text-xs font-semibold text-[var(--text-on-brand)] disabled:opacity-50 cursor-pointer"
                        >
                          {inChoices ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                          {inChoices ? "Added" : "Choice List"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-4 text-sm">
        <span className="text-[var(--text-secondary)]">
          Ready to lock your Safe → Target → Reach counselling order?
        </span>
        <Link to="/tracker" className={btnPrimary}>
          Open Choice-Filling Builder
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
