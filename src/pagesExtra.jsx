import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText, Upload, CheckCircle2, AlertTriangle, Plus, Trash2,
  GitCompare, User, Layers, Calendar, Award, Sparkles
} from "lucide-react";
import { useApp } from "./ctx";
import { FOUNDATION_SKILLS, PROOF_TYPES, YEAR_PLAN, CLUSTER_SKILLS } from "./data";
import { analyzeResume, extractTextFromFile, RESUME_TIPS } from "./resumeEngine";
import { Card, PageHeader, ProgressBar, LearnLinks, btnPrimary, btnSecondary, inputCls } from "./components";

export function ResumeAnalyzer() {
  const { careers, profile, saveResumeSummary } = useApp();
  const [careerId, setCareerId] = useState(profile?.targetCareer || careers[0]?.id || "software");
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const selectedCareer = careers.find((c) => c.id === careerId) || careers[0];

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setLoading(true);
    setFileName(file.name);
    try {
      const extracted = await extractTextFromFile(file);
      if (!extracted.trim()) {
        setError("Could not read text from this file. If it is a scanned PDF image, paste your resume text instead.");
      } else {
        setText(extracted);
      }
    } catch (err) {
      setError(err.message || "Could not read that file.");
    } finally {
      setLoading(false);
    }
  };

  const runCheck = () => {
    if (!text.trim()) {
      setError("Paste your resume text or upload a PDF/DOCX file first.");
      return;
    }
    setError("");
    setSavedNotice(false);
    setReport(analyzeResume(text, selectedCareer));
  };

  const handleSave = () => {
    if (!report) return;
    saveResumeSummary({
      careerId: selectedCareer.id,
      careerTitle: selectedCareer.title,
      totalScore: report.totalScore,
      missingCount: report.missingSkills.length,
      date: report.date,
    });
    setSavedNotice(true);
  };

  return (
    <div>
      <PageHeader
        title="Resume analyzer"
        sub="Runs privately in your browser. Nothing is saved unless you choose to save your summary."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <Card className="space-y-4">
            <div>
              <label htmlFor="target-career" className="mb-1.5 block text-sm font-semibold">
                Target career
              </label>
              <select
                id="target-career"
                className={inputCls}
                value={careerId}
                onChange={(e) => setCareerId(e.target.value)}
              >
                {careers.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold">Upload PDF or DOCX</label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-4 text-sm font-medium text-[var(--text-muted)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? "Reading file..." : fileName || "Choose PDF, DOCX, or TXT"}</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  onChange={handleFile}
                  className="sr-only"
                />
              </label>
            </div>

            <div>
              <label htmlFor="resume-text" className="mb-1.5 block text-sm font-semibold">
                Or paste resume text
              </label>
              <textarea
                id="resume-text"
                rows={9}
                className={inputCls}
                placeholder="Paste your resume text here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            {error && <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>}

            <button type="button" onClick={runCheck} disabled={loading} className={`${btnPrimary} w-full`}>
              <FileText className="h-4 w-4" aria-hidden="true" />
              Analyze resume
            </button>
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-bold">Resume writing tips</h2>
            <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
              {RESUME_TIPS.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-7">
          {!report ? (
            <Card className="flex min-h-[260px] flex-col items-center justify-center text-center">
              <FileText className="mb-3 h-10 w-10 text-[var(--brand)]" aria-hidden="true" />
              <h2 className="text-lg font-bold">Ready to check your resume</h2>
              <p className="mt-1 max-w-md text-sm text-[var(--text-muted)]">
                Upload a PDF/DOCX or paste your text, pick a target career, and get a 100-point score with priority fixes.
              </p>
            </Card>
          ) : (
            <>
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-muted)]">Score for {selectedCareer.title}</p>
                    <p className="mt-1 text-4xl font-bold text-[var(--text-main)] tabular-nums">
                      {report.totalScore} <span className="text-lg font-normal text-[var(--text-muted)]">/ 100</span>
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">Word count: {report.wordCount} words</p>
                  </div>
                  <button type="button" onClick={handleSave} className={btnSecondary}>
                    {savedNotice ? "Saved to dashboard" : "Save summary"}
                  </button>
                </div>

                <div className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                  {report.categories.map((cat) => (
                    <ProgressBar key={cat.key} label={cat.label} value={cat.score} max={cat.max} />
                  ))}
                </div>

                <p className="mt-4 rounded-xl bg-[var(--bg-muted)] px-3.5 py-2.5 text-xs text-[var(--text-muted)]">
                  Note: This is a rule-based study guide to help you improve clarity and keywords—not a real company ATS.
                </p>
              </Card>

              <Card>
                <h2 className="mb-3 text-lg font-bold">Skills check for {selectedCareer.title}</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                      Found ({report.foundSkills.length})
                    </h3>
                    {report.foundSkills.length ? (
                      <div className="flex flex-wrap gap-2">
                        {report.foundSkills.map((s) => (
                          <span key={s} className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {s}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[var(--text-muted)]">No target skills detected yet.</p>
                    )}
                  </div>
                  <div>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                      Missing ({report.missingSkills.length})
                    </h3>
                    {report.missingSkills.length ? (
                      <div className="flex flex-wrap gap-2">
                        {report.missingSkills.map((s) => (
                          <span key={s} className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-amber-900 dark:text-amber-300">
                            {s}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[var(--text-muted)]">All listed skills found.</p>
                    )}
                  </div>
                </div>
              </Card>

              <Card>
                <h2 className="mb-4 text-lg font-bold">Fix these first</h2>
                {report.fixes.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">Strong structure! Review your bullets once more for accuracy before sending.</p>
                ) : (
                  <div className="space-y-4">
                    {report.fixes.map((fix, idx) => (
                      <div key={idx} className="rounded-xl border border-[var(--border-subtle)] p-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold text-[var(--text-main)]">
                            {idx + 1}. {fix.title}
                          </h3>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            fix.priority === "High"
                              ? "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300"
                              : fix.priority === "Medium"
                                ? "bg-[var(--accent-soft)] text-amber-900 dark:text-amber-300"
                                : "bg-[var(--bg-muted)] text-[var(--text-muted)]"
                          }`}>
                            {fix.priority}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-[var(--text-muted)]">{fix.why}</p>
                        <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                          <div className="rounded-lg bg-red-50/80 p-2.5 text-red-900 dark:bg-red-950/30 dark:text-red-200">
                            <span className="font-semibold">Before: </span>{fix.before}
                          </div>
                          <div className="rounded-lg bg-emerald-50/80 p-2.5 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                            <span className="font-semibold">After: </span>{fix.after}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function SkillsPlan() {
  const { careers, profile, skillsPlan, saveSkillsPlan } = useApp();
  const [careerId, setCareerId] = useState(profile?.targetCareer || careers[0]?.id || "software");
  const [newSkill, setNewSkill] = useState("");
  const career = careers.find((c) => c.id === careerId) || careers[0];

  const done = skillsPlan?.done || [];
  const custom = skillsPlan?.custom || [];

  const toggleSkill = (name) => {
    const next = done.includes(name) ? done.filter((x) => x !== name) : [...done, name];
    saveSkillsPlan({ ...skillsPlan, done: next });
  };

  const addCustom = (e) => {
    e.preventDefault();
    const val = newSkill.trim();
    if (!val || custom.includes(val)) return;
    saveSkillsPlan({ ...skillsPlan, custom: [...custom, val] });
    setNewSkill("");
  };

  const removeCustom = (val) => {
    saveSkillsPlan({
      done: done.filter((x) => x !== val),
      custom: custom.filter((x) => x !== val),
    });
  };

  const allTracked = [...FOUNDATION_SKILLS, ...(career?.skills || []), ...custom];
  const completedCount = allTracked.filter((s) => done.includes(s)).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skills to develop"
        sub="Build three layers: foundation skills, career skills, and real proof of skill."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Your personal checklist</h2>
                <p className="text-xs text-[var(--text-muted)]">{completedCount} of {allTracked.length} skills ticked</p>
              </div>
              <select
                aria-label="Select target career"
                className={`${inputCls} sm:w-64`}
                value={careerId}
                onChange={(e) => setCareerId(e.target.value)}
              >
                {careers.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>
            <ProgressBar label="Overall readiness" value={completedCount} max={allTracked.length || 1} />

            <div className="mt-5 space-y-5">
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-[var(--text-main)]">
                  <Layers className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
                  Layer 1: Foundation skills (for everyone)
                </h3>
                <div className="space-y-1.5">
                  {FOUNDATION_SKILLS.map((s) => (
                    <label key={s} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-[var(--bg-muted)]">
                      <input type="checkbox" checked={done.includes(s)} onChange={() => toggleSkill(s)} className="h-4 w-4 accent-[var(--brand)]" />
                      <span className={done.includes(s) ? "line-through text-[var(--text-muted)]" : ""}>{s}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-[var(--text-main)]">
                  <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  Layer 2: Career skills for {career?.title} (in priority order)
                </h3>
                <div className="space-y-2">
                  {(career?.skills || []).map((s, idx) => (
                    <div key={s} className="rounded-xl border border-[var(--border-subtle)] px-3 py-2.5">
                      <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
                        <input type="checkbox" checked={done.includes(s)} onChange={() => toggleSkill(s)} className="h-4 w-4 accent-[var(--brand)]" />
                        <span className={done.includes(s) ? "line-through text-[var(--text-muted)]" : ""}>
                          {idx + 1}. {s}
                        </span>
                      </label>
                      <LearnLinks skill={s} />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-bold">Custom skills you added</h3>
                <form onSubmit={addCustom} className="mb-3 flex gap-2">
                  <input
                    className={inputCls}
                    placeholder="Add a personal skill (e.g. Spoken English, Tally, Figma)"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                  />
                  <button type="submit" className={btnPrimary}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add
                  </button>
                </form>
                {custom.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">No custom skills added yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {custom.map((s) => (
                      <div key={s} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-[var(--bg-muted)]">
                        <label className="flex cursor-pointer items-center gap-3">
                          <input type="checkbox" checked={done.includes(s)} onChange={() => toggleSkill(s)} className="h-4 w-4 accent-[var(--brand)]" />
                          <span className={done.includes(s) ? "line-through text-[var(--text-muted)]" : ""}>{s}</span>
                        </label>
                        <button type="button" onClick={() => removeCustom(s)} aria-label={`Remove ${s}`} className="text-[var(--text-muted)] hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
              <Award className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              Layer 3: Proof of skill
            </h2>
            <p className="mb-4 text-sm text-[var(--text-muted)]">Employers trust proof more than claims on a resume.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {PROOF_TYPES.map((p) => (
                <div key={p.title} className="rounded-xl border border-[var(--border-subtle)] p-3.5">
                  <h3 className="text-sm font-bold">{p.title}</h3>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{p.desc}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <Card>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <Calendar className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
              Year-by-year plan
            </h2>
            <ol className="relative space-y-4 border-l-2 border-[var(--border-subtle)] pl-5">
              {YEAR_PLAN.map((item) => (
                <li key={item.stage} className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-[var(--brand)] bg-[var(--bg-card)]" />
                  <h3 className="text-sm font-bold text-[var(--text-main)]">{item.stage}</h3>
                  <p className="mt-0.5 text-sm text-[var(--text-muted)]">{item.focus}</p>
                </li>
              ))}
            </ol>
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-bold">Examples by cluster</h2>
            <div className="space-y-3">
              {Object.entries(CLUSTER_SKILLS).map(([cluster, list]) => (
                <div key={cluster} className="rounded-xl bg-[var(--bg-page)] p-3">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--brand)]">{cluster}</h3>
                  <p className="mt-1 text-sm text-[var(--text-main)]">{list.join(" · ")}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function CompareCareers() {
  const { careers } = useApp();
  const [leftId, setLeftId] = useState(careers[0]?.id || "software");
  const [rightId, setRightId] = useState(careers[1]?.id || "data");

  const left = careers.find((c) => c.id === leftId) || careers[0];
  const right = careers.find((c) => c.id === rightId) || careers[1];

  const rows = [
    ["Cluster", (c) => c.cluster || "General"],
    ["Salary range", (c) => c.salary],
    ["Demand", (c) => c.demand],
    ["Interest codes", (c) => c.codes || "—"],
    ["A day at work", (c) => c.daily],
    ["Future scope", (c) => c.future],
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compare careers"
        sub="Put two careers side by side to compare pay, demand, skills, and roadmap steps."
      />

      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cmp-left" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Career A
            </label>
            <select id="cmp-left" className={inputCls} value={leftId} onChange={(e) => setLeftId(e.target.value)}>
              {careers.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="cmp-right" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Career B
            </label>
            <select id="cmp-right" className={inputCls} value={rightId} onChange={(e) => setRightId(e.target.value)}>
              {careers.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
        </div>
      </Card>

      {left && right && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-page)]">
                <th className="w-40 px-5 py-3.5 font-semibold text-[var(--text-muted)]">Aspect</th>
                <th className="px-5 py-3.5 font-display text-base font-bold">{left.title}</th>
                <th className="px-5 py-3.5 font-display text-base font-bold">{right.title}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.map(([label, getter]) => (
                <tr key={label}>
                  <td className="px-5 py-3.5 font-semibold text-[var(--text-muted)]">{label}</td>
                  <td className="px-5 py-3.5">{getter(left)}</td>
                  <td className="px-5 py-3.5">{getter(right)}</td>
                </tr>
              ))}
              <tr>
                <td className="px-5 py-3.5 font-semibold text-[var(--text-muted)]">Key skills</td>
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {(left.skills || []).map((s) => (
                      <span key={s} className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--brand)]">{s}</span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {(right.skills || []).map((s) => (
                      <span key={s} className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--brand)]">{s}</span>
                    ))}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-semibold text-[var(--text-muted)]">Roadmap</td>
                <td className="px-5 py-3.5">
                  <Link to={`/careers/${left.id}`} className="font-semibold text-[var(--brand)] hover:underline">
                    View {left.roadmap?.length || 0} steps
                  </Link>
                </td>
                <td className="px-5 py-3.5">
                  <Link to={`/careers/${right.id}`} className="font-semibold text-[var(--brand)] hover:underline">
                    View {right.roadmap?.length || 0} steps
                  </Link>
                </td>
              </tr>
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

export function Profile() {
  const { user, profile, saveProfile, careers } = useApp();
  const [form, setForm] = useState(profile || { stage: "Class 12", stream: "PCM", targetCareer: "software" });
  const [saved, setSaved] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    saveProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Your profile"
        sub={user ? `Signed in as ${user.email}` : "Saved on this device. Log in to sync across devices."}
      />

      <Card>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="prof-stage" className="mb-1.5 block text-sm font-semibold">Class or year</label>
            <select
              id="prof-stage"
              className={inputCls}
              value={form.stage}
              onChange={(e) => setForm({ ...form, stage: e.target.value })}
            >
              <option>Class 11</option>
              <option>Class 12</option>
              <option>Undergrad Year 1</option>
              <option>Undergrad Year 2</option>
              <option>Undergrad Year 3</option>
              <option>Undergrad Year 4</option>
              <option>Graduate / Job seeker</option>
            </select>
          </div>

          <div>
            <label htmlFor="prof-stream" className="mb-1.5 block text-sm font-semibold">Stream or course</label>
            <select
              id="prof-stream"
              className={inputCls}
              value={form.stream}
              onChange={(e) => setForm({ ...form, stream: e.target.value })}
            >
              <option>PCM (Physics, Chemistry, Maths)</option>
              <option>PCB (Physics, Chemistry, Biology)</option>
              <option>Commerce / Accountancy</option>
              <option>Arts & Humanities</option>
              <option>Engineering / Technology</option>
              <option>Science (B.Sc)</option>
              <option>Design / Media</option>
              <option>Law</option>
            </select>
          </div>

          <div>
            <label htmlFor="prof-career" className="mb-1.5 block text-sm font-semibold">Target career</label>
            <select
              id="prof-career"
              className={inputCls}
              value={form.targetCareer}
              onChange={(e) => setForm({ ...form, targetCareer: e.target.value })}
            >
              {careers.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" className={btnPrimary}>
              <User className="h-4 w-4" aria-hidden="true" />
              Save profile
            </button>
            {saved && <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Profile saved</span>}
          </div>
        </form>
      </Card>
    </div>
  );
}
