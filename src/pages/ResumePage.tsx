import { useState, type ChangeEvent } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileUp,
  Printer,
  Sparkles,
} from "lucide-react";
import { useApp } from "../ctx";
import {
  analyzeResume,
  extractTextFromFile,
  RESUME_TIPS,
  SAMPLE_JD_TEXT,
  SAMPLE_RESUME_TEXT,
} from "../engines/resumeEngine";
import { btnPrimary, btnSecondary, inputCls, labelCls, MeterBar, PageHeader, Panel } from "../components/UI";
import type { ResumeReport } from "../types/domain";

export function ResumePage() {
  const { careers, profile, savedResumes, saveResumeReport } = useApp();

  const [careerId, setCareerId] = useState(profile.targetCareerId || "software");
  const [text, setText] = useState("");
  const [jdText, setJdText] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileHealth, setFileHealth] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ResumeReport | null>(savedResumes[0] ?? null);

  const selectedCareer = careers.find((c) => c.id === careerId) || careers[0];
  const prevReport = report ? savedResumes.find((r) => r.id !== report.id) : undefined;
  const scoreDelta = report && prevReport ? report.totalScore - prevReport.totalScore : null;

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      const { text: extracted, health } = await extractTextFromFile(file);
      if (!extracted.trim()) {
        setError("No readable text found. Scanned image PDFs cannot be parsed by ATS — export a text-selectable PDF or paste your text.");
      } else {
        setFileName(file.name);
        setFileHealth(health);
        setText(extracted);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read file.");
    } finally {
      setLoading(false);
    }
  };

  const runAnalysis = () => {
    setError("");
    if (text.trim().length < 40) {
      setError("Paste at least a short draft or upload your PDF/DOCX/TXT resume first.");
      return;
    }
    const next = analyzeResume(text, selectedCareer, {
      jobDescription: jdText,
      fileHealth: fileHealth || "Pasted text",
    });
    setReport(next);
    saveResumeReport(next);
  };

  const loadSample = () => {
    setError("");
    setFileName("Sample_Arjun_Kumar.txt");
    setFileHealth("Sample text loaded — ready to scan");
    setText(SAMPLE_RESUME_TEXT);
    setJdText(SAMPLE_JD_TEXT);
  };

  const downloadReport = () => {
    if (!report) return;
    const lines = [
      `CareerAnalyzer ATS Report — ${report.careerTitle}`,
      `Score: ${report.totalScore}/100 (${report.grade || ""})`,
      report.jdMatchScore !== undefined ? `JD Keyword Match: ${report.jdMatchScore}%` : "",
      `Words: ${report.wordCount} | Bullets: ${report.bulletCount ?? 0} | Metrics: ${report.metricCount ?? 0}`,
      `File health: ${report.fileHealth || "Pasted text"}`,
      "",
      "CATEGORY SCORES:",
      ...report.categories.map((c) => `- ${c.label}: ${c.score}/${c.max}`),
      "",
      "MISSING ROLE SKILLS:",
      report.missingSkills.length ? report.missingSkills.join(", ") : "None",
      "",
      report.jdKeywordsMissing?.length ? `MISSING JD KEYWORDS:\n${report.jdKeywordsMissing.join(", ")}\n` : "",
      "PRIORITY FIXES:",
      ...report.fixes.map((f) => `[${f.priority}] ${f.title}\n  Why: ${f.why}\n  After: ${f.after}`),
    ].filter(Boolean);
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ATS-report-${report.careerId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const issues = report?.atsIssues || [];
  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;

  return (
    <div className="space-y-8 ca-enter">
      <PageHeader
        title="ATS Resume Analyzer"
        sub="Jobscan-style private resume scanner running 100% in your browser — match against a real job description, audit formatting & parsing, catch clichés, and get honest rewrite fixes."
        action={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={loadSample} className={btnSecondary}>
              <Sparkles className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
              Try sample
            </button>
            {report && (
              <>
                <button type="button" onClick={downloadReport} className={btnSecondary}>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Export .txt
                </button>
                <button type="button" onClick={() => window.print()} className={btnSecondary}>
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  Print PDF
                </button>
              </>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input panel */}
        <Panel className="space-y-4 lg:col-span-5 no-print">
          <div>
            <label htmlFor="res-role" className={labelCls}>Target career role</label>
            <select id="res-role" value={careerId} onChange={(e) => setCareerId(e.target.value)} className={inputCls}>
              {careers.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] px-4 py-5 text-center transition hover:border-[var(--brand)]">
            <FileUp className="h-6 w-6 text-[var(--brand)]" aria-hidden="true" />
            <span className="mt-2 text-sm font-semibold text-[var(--text-main)]">
              {loading ? "Parsing file..." : fileName || "Upload PDF, DOCX, or TXT"}
            </span>
            <span className="mt-0.5 text-xs text-[var(--text-muted)]">
              {fileHealth || "100% local — file never leaves your browser"}
            </span>
            <input type="file" accept=".pdf,.docx,.txt" onChange={handleFile} className="sr-only" />
          </label>

          <div>
            <label htmlFor="res-text" className={labelCls}>Resume text</label>
            <textarea
              id="res-text"
              rows={7}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your resume text here or upload a file above..."
              className={`${inputCls} resize-y leading-relaxed`}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="res-jd" className="text-xs font-semibold text-[var(--text-secondary)]">
                Job Description (optional — enables live JD match %)
              </label>
              {jdText && (
                <button type="button" onClick={() => setJdText("")} className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer">
                  Clear
                </button>
              )}
            </div>
            <textarea
              id="res-jd"
              rows={5}
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste a real job/internship posting to compare missing hard & soft keywords..."
              className={`${inputCls} resize-y text-xs leading-relaxed`}
            />
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl bg-[var(--status-danger-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-danger)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}

          <button type="button" onClick={runAnalysis} disabled={loading} className={`${btnPrimary} w-full py-3`}>
            Run full ATS scan
          </button>

          <div className="border-t border-[var(--border-subtle)] pt-4">
            <h3 className="text-xs font-bold text-[var(--text-main)]">Real ATS formatting rules</h3>
            <ul className="mt-2 space-y-1.5 text-xs text-[var(--text-muted)]">
              {RESUME_TIPS.map((tip) => (
                <li key={tip}>• {tip}</li>
              ))}
            </ul>
          </div>
        </Panel>

        {/* Results */}
        <div className="space-y-6 lg:col-span-7">
          {!report ? (
            <Panel className="py-16 text-center">
              <h2 className="text-lg font-semibold text-[var(--text-main)]">Ready to audit like a real ATS</h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-muted)]">
                Upload your resume (and optionally paste a job description) to get a 7-category ATS
                score, searchability/parsing checks, cliché alerts, hard/soft skill gaps, and
                honest rewrite templates.
              </p>
              <button type="button" onClick={loadSample} className={`${btnSecondary} mt-5`}>
                Load sample fresher resume + JD
              </button>
            </Panel>
          ) : (
            <>
              {/* Score Overview */}
              <Panel>
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold text-[var(--text-main)]">{report.careerTitle}</h2>
                      {report.grade && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            report.totalScore >= 80
                              ? "bg-[var(--status-safe-soft)] text-[var(--status-safe)]"
                              : report.totalScore >= 55
                                ? "bg-[var(--status-target-soft)] text-[var(--status-target)]"
                                : "bg-[var(--status-danger-soft)] text-[var(--status-danger)]"
                          }`}
                        >
                          {report.grade}
                        </span>
                      )}
                      {scoreDelta !== null && scoreDelta !== 0 && (
                        <span className={`text-xs font-semibold tabular-nums ${scoreDelta > 0 ? "text-[var(--status-safe)]" : "text-[var(--status-danger)]"}`}>
                          {scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta} vs prev scan
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {report.wordCount} words · {report.bulletCount ?? 0} bullets · {report.metricCount ?? 0} metrics · {report.fileHealth || "Pasted text"}
                    </p>
                  </div>

                  <div className="flex items-center gap-5">
                    {report.jdMatchScore !== undefined && (
                      <div className="text-right">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">JD Match</div>
                        <div className="font-display text-3xl font-bold tabular-nums text-[var(--status-target)]">
                          {report.jdMatchScore}%
                        </div>
                      </div>
                    )}
                    <div className="text-right">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">ATS Score</div>
                      <div className="font-display text-4xl font-bold tabular-nums text-[var(--brand)]">
                        {report.totalScore}
                        <span className="text-lg text-[var(--text-muted)]">/100</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {report.categories.map((cat) => (
                    <MeterBar
                      key={cat.key}
                      label={cat.label}
                      value={cat.score}
                      max={cat.max}
                      tone={cat.score / cat.max >= 0.75 ? "safe" : cat.score / cat.max >= 0.45 ? "brand" : "accent"}
                    />
                  ))}
                </div>
              </Panel>

              {/* Jobscan-style ATS Diagnostic Checks */}
              {issues.length > 0 && (
                <Panel>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[var(--text-main)]">ATS Searchability &amp; Parsing Audit</h3>
                    <div className="flex gap-2 text-xs font-semibold">
                      {criticalCount > 0 && (
                        <span className="rounded-full bg-[var(--status-danger-soft)] px-2 py-0.5 text-[var(--status-danger)]">
                          {criticalCount} critical
                        </span>
                      )}
                      {warningCount > 0 && (
                        <span className="rounded-full bg-[var(--status-reach-soft)] px-2 py-0.5 text-[var(--status-reach)]">
                          {warningCount} warnings
                        </span>
                      )}
                    </div>
                  </div>
                  <ul className="divide-y divide-[var(--border-subtle)] text-xs">
                    {issues.map((issue) => (
                      <li key={issue.label} className="flex items-start gap-2.5 py-2.5">
                        {issue.severity === "pass" ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-safe)]" aria-hidden="true" />
                        ) : issue.severity === "warning" ? (
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-reach)]" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-danger)]" aria-hidden="true" />
                        )}
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[var(--text-main)]">{issue.label}</span>
                            <span className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                              {issue.group}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[var(--text-muted)]">{issue.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Panel>
              )}

              {/* Keyword Coverage (Role + JD + Soft Skills) */}
              <Panel className="space-y-5">
                <h3 className="text-base font-bold text-[var(--text-main)]">Keyword &amp; Skills Comparison</h3>

                {report.hasJobDescription && (
                  <div className="grid gap-4 border-b border-[var(--border-subtle)] pb-4 sm:grid-cols-2">
                    <div>
                      <div className="mb-2 text-xs font-semibold text-[var(--status-safe)]">
                        JD matched ({report.jdKeywordsFound?.length || 0})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(report.jdKeywordsFound || []).map((k) => (
                          <span key={k} className="rounded-full bg-[var(--status-safe-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--status-safe)]">
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="mb-2 text-xs font-semibold text-[var(--status-danger)]">
                        Missing from JD ({report.jdKeywordsMissing?.length || 0})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(report.jdKeywordsMissing || []).length ? (
                          (report.jdKeywordsMissing || []).map((k) => (
                            <span key={k} className="rounded-full bg-[var(--status-danger-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--status-danger)]">
                              {k}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-[var(--status-safe)]">Strong match — all extracted JD terms found!</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-2 text-xs font-semibold text-[var(--status-safe)]">
                      Target role skills found ({report.foundSkills.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {report.foundSkills.length ? (
                        report.foundSkills.map((s) => (
                          <span key={s} className="inline-flex items-center gap-1 rounded-full bg-[var(--status-safe-soft)] px-2.5 py-1 text-xs font-medium text-[var(--status-safe)]">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">No target skills matched yet.</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 text-xs font-semibold text-[var(--status-reach)]">
                      Target role skills missing ({report.missingSkills.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {report.missingSkills.length ? (
                        report.missingSkills.map((s) => (
                          <span key={s} className="rounded-full bg-[var(--status-reach-soft)] px-2.5 py-1 text-xs font-medium text-[var(--status-reach)]">
                            {s}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[var(--status-safe)]">All target keywords covered.</span>
                      )}
                    </div>
                  </div>
                </div>

                {(report.softSkillsFound?.length || report.softSkillsMissing?.length) ? (
                  <div className="border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                    <strong className="text-[var(--text-secondary)]">Soft skills detected:</strong>{" "}
                    {report.softSkillsFound?.length ? report.softSkillsFound.join(", ") : "None"}
                    {report.softSkillsMissing?.length ? (
                      <> · Consider showing evidence of: {report.softSkillsMissing.slice(0, 4).join(", ")}</>
                    ) : null}
                  </div>
                ) : null}
              </Panel>

              {/* Actionable Fixes */}
              <Panel>
                <h3 className="mb-3 text-base font-bold text-[var(--text-main)]">
                  Priority fixes (honest rewrite templates)
                </h3>
                {report.fixes.length === 0 ? (
                  <p className="text-sm text-[var(--status-safe)]">Excellent structure — double-check PDF export alignment and tailor for each company.</p>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {report.fixes.map((fix) => (
                      <div key={fix.title} className="py-4 first:pt-1 last:pb-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              fix.priority === "High"
                                ? "bg-[var(--status-danger-soft)] text-[var(--status-danger)]"
                                : fix.priority === "Medium"
                                  ? "bg-[var(--status-reach-soft)] text-[var(--status-reach)]"
                                  : "bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                            }`}
                          >
                            {fix.priority}
                          </span>
                          <h4 className="text-sm font-semibold text-[var(--text-main)]">{fix.title}</h4>
                        </div>
                        <p className="mt-1.5 text-xs text-[var(--text-muted)]">{fix.why}</p>
                        <div className="mt-2.5 grid gap-2 text-xs sm:grid-cols-2">
                          <div className="rounded-lg bg-[var(--bg-muted)] p-2.5 text-[var(--text-secondary)]">
                            <span className="font-semibold">Before:</span> {fix.before}
                          </div>
                          <div className="rounded-lg bg-[var(--brand-soft)] p-2.5 text-[var(--text-main)]">
                            <span className="font-semibold text-[var(--brand)]">After:</span> {fix.after}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </>
          )}

          {savedResumes.length > 1 && (
            <Panel className="no-print">
              <h3 className="mb-3 text-sm font-bold text-[var(--text-main)]">Recent scan history</h3>
              <ul className="divide-y divide-[var(--border-subtle)] text-xs">
                {savedResumes.map((r) => (
                  <li key={r.id} className="flex items-center justify-between py-2">
                    <button
                      type="button"
                      onClick={() => setReport(r)}
                      className="font-medium text-[var(--text-main)] hover:text-[var(--brand)] cursor-pointer"
                    >
                      {r.careerTitle} · {new Date(r.date).toLocaleDateString("en-IN")}
                    </button>
                    <span className="tabular-nums font-bold text-[var(--brand)]">
                      {r.totalScore}/100{r.jdMatchScore !== undefined ? ` · JD ${r.jdMatchScore}%` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
