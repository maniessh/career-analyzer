import { useState, type ChangeEvent } from "react";
import { AlertCircle, CheckCircle2, FileUp, Printer } from "lucide-react";
import { useApp } from "../ctx";
import { analyzeResume, extractTextFromFile, RESUME_TIPS } from "../engines/resumeEngine";
import { btnPrimary, btnSecondary, inputCls, labelCls, MeterBar, PageHeader, Panel } from "../components/UI";
import type { ResumeReport } from "../types/domain";

export function ResumePage() {
  const { careers, profile, savedResumes, saveResumeReport } = useApp();

  const [careerId, setCareerId] = useState(profile.targetCareerId || "software");
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ResumeReport | null>(savedResumes[0] ?? null);

  const selectedCareer = careers.find((c) => c.id === careerId) || careers[0];

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      const extracted = await extractTextFromFile(file);
      if (!extracted.trim()) {
        setError("No readable text found. Scanned image PDFs cannot be parsed — export a text-selectable PDF or paste your text.");
      } else {
        setFileName(file.name);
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
    const next = analyzeResume(text, selectedCareer);
    setReport(next);
    saveResumeReport(next);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="ATS Resume Analyzer"
        sub="Runs 100% locally in your browser — your resume file never leaves your device. Checks keywords, sections, action verbs, and scannability honestly."
        action={
          report ? (
            <button type="button" onClick={() => window.print()} className={btnSecondary}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print report
            </button>
          ) : undefined
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input panel */}
        <Panel className="space-y-4 lg:col-span-5 no-print">
          <div>
            <label htmlFor="res-role" className={labelCls}>Target role</label>
            <select id="res-role" value={careerId} onChange={(e) => setCareerId(e.target.value)} className={inputCls}>
              {careers.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] px-4 py-6 text-center transition hover:border-[var(--brand)]">
              <FileUp className="h-6 w-6 text-[var(--brand)]" aria-hidden="true" />
              <span className="mt-2 text-sm font-semibold text-[var(--text-main)]">
                {loading ? "Reading file..." : fileName || "Upload PDF, DOCX, or TXT"}
              </span>
              <span className="mt-1 text-xs text-[var(--text-muted)]">Processed privately in-browser</span>
              <input type="file" accept=".pdf,.docx,.txt" onChange={handleFile} className="sr-only" />
            </label>
          </div>

          <div>
            <label htmlFor="res-text" className={labelCls}>Or paste resume text</label>
            <textarea
              id="res-text"
              rows={9}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your resume content here to scan against target role keywords..."
              className={`${inputCls} resize-y leading-relaxed`}
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-[var(--status-danger-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-danger)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}

          <button type="button" onClick={runAnalysis} disabled={loading} className={`${btnPrimary} w-full`}>
            Score resume against {selectedCareer?.title}
          </button>

          <div className="border-t border-[var(--border-subtle)] pt-4">
            <h3 className="text-xs font-bold text-[var(--text-main)]">Fresher formatting rules</h3>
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
            <Panel className="py-12 text-center">
              <h2 className="text-lg font-semibold text-[var(--text-main)]">Ready when you are</h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-muted)]">
                Upload a PDF/DOCX or paste text on the left to get a 7-part score, missing target
                keywords, and honest before/after rewrite prompts.
              </p>
            </Panel>
          ) : (
            <>
              <Panel>
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-[var(--text-main)]">{report.careerTitle}</h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      {report.wordCount} words · Scanned {new Date(report.date).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-4xl font-bold tabular-nums text-[var(--brand)]">
                      {report.totalScore}
                      <span className="text-lg text-[var(--text-muted)]">/100</span>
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

              <Panel>
                <h3 className="text-base font-bold text-[var(--text-main)]">Keyword coverage</h3>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-2 text-xs font-semibold text-[var(--status-safe)]">
                      Found ({report.foundSkills.length})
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
                      Missing ({report.missingSkills.length})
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
              </Panel>

              <Panel>
                <h3 className="mb-3 text-base font-bold text-[var(--text-main)]">
                  Priority fixes (honest rewrite templates)
                </h3>
                {report.fixes.length === 0 ? (
                  <p className="text-sm text-[var(--status-safe)]">No major gaps detected — double-check PDF readability and tailor bullets per job posting.</p>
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
                    <span className="tabular-nums font-bold text-[var(--brand)]">{r.totalScore}/100</span>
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
