import { useState, type FormEvent } from "react";
import { CheckCircle2, Circle, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useApp } from "../ctx";
import { FOUNDATION_SKILLS, FREE_LEARNING, PROOF_TYPES } from "../data";
import {
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
  LearningResourceLinks,
  MeterBar,
  PageHeader,
  Panel,
} from "../components/UI";
import type { ProofItem } from "../types/domain";

export function SkillsPlanPage() {
  const {
    careers,
    profile,
    saveProfile,
    skillsDone,
    customSkills,
    toggleSkillDone,
    addCustomSkill,
    removeCustomSkill,
    proofLog,
    addProof,
    removeProof,
  } = useApp();

  const targetCareer = careers.find((c) => c.id === profile.targetCareerId) || careers[0];
  const [newSkill, setNewSkill] = useState("");
  const [pTitle, setPTitle] = useState("");
  const [pType, setPType] = useState<ProofItem["type"]>("project");
  const [pLink, setPLink] = useState("");
  const [pSummary, setPSummary] = useState("");

  const combined = [...(targetCareer?.skills || []), ...FOUNDATION_SKILLS.slice(0, 4), ...customSkills];
  const doneCount = combined.filter((s) => skillsDone.includes(s)).length;

  const submitSkill = (e: FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    addCustomSkill(newSkill);
    setNewSkill("");
  };

  const submitProof = (e: FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim() || !pSummary.trim()) return;
    addProof({
      title: pTitle.trim(),
      type: pType,
      link: pLink.trim() || undefined,
      summary: pSummary.trim(),
      date: new Date().toISOString().slice(0, 10),
      skills: [],
    });
    setPTitle("");
    setPLink("");
    setPSummary("");
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Skills Plan & Proof Portfolio"
        sub="Build verifiable proof — projects, internships, certificates, and competitions — so your resume and college applications stand out."
        action={
          <select
            aria-label="Target career for skills plan"
            value={targetCareer?.id || "software"}
            onChange={(e) => saveProfile({ targetCareerId: e.target.value })}
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-2 text-sm font-medium text-[var(--text-main)]"
          >
            {careers.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Checklist */}
        <div className="space-y-6 lg:col-span-7">
          <Panel>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-main)]">
                  Target skills: {targetCareer?.title}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">Check off skills as you build real proof for them.</p>
              </div>
              <span className="font-display text-xl font-bold tabular-nums text-[var(--brand)]">
                {doneCount}/{combined.length}
              </span>
            </div>
            <MeterBar label="Overall progress" value={doneCount} max={combined.length} tone="safe" />

            <ul className="mt-5 divide-y divide-[var(--border-subtle)]">
              {combined.map((skill) => {
                const done = skillsDone.includes(skill);
                const isCustom = customSkills.includes(skill);
                return (
                  <li key={skill} className="py-3">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleSkillDone(skill)}
                        className="flex items-start gap-2.5 text-left cursor-pointer"
                      >
                        {done ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-safe)]" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                        )}
                        <span className={`text-sm font-medium ${done ? "text-[var(--text-muted)] line-through" : "text-[var(--text-main)]"}`}>
                          {skill}
                        </span>
                      </button>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => removeCustomSkill(skill)}
                          aria-label={`Remove ${skill}`}
                          className="text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="pl-6">
                      <LearningResourceLinks skill={skill} />
                    </div>
                  </li>
                );
              })}
            </ul>

            <form onSubmit={submitSkill} className="mt-4 flex gap-2 border-t border-[var(--border-subtle)] pt-4">
              <input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add a custom skill (e.g., AutoCAD, Verilog, Power BI)..."
                className={inputCls}
              />
              <button type="submit" className={btnSecondary}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add
              </button>
            </form>
          </Panel>

          {/* Free Learning */}
          <Panel>
            <h2 className="mb-3 text-base font-bold text-[var(--text-main)]">Free high-trust learning platforms</h2>
            <div className="divide-y divide-[var(--border-subtle)]">
              {FREE_LEARNING.map((item) => (
                <div key={item.name} className="flex flex-wrap items-start justify-between gap-2 py-3">
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-main)]">{item.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{item.topic} — {item.note}</div>
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline"
                  >
                    Open
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        {/* Proof Portfolio Log */}
        <div className="space-y-6 lg:col-span-5">
          <Panel>
            <h2 className="text-lg font-bold text-[var(--text-main)]">Proof Portfolio Log</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Keep projects, internships, certificates, and competitions in one place — ready for resumes, SOPs, and interviews.
            </p>

            <form onSubmit={submitProof} className="mt-4 space-y-3 border-b border-[var(--border-subtle)] pb-5">
              <div>
                <label htmlFor="pf-title" className={labelCls}>Title</label>
                <input id="pf-title" value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="e.g., Library Portal Web App" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pf-type" className={labelCls}>Proof type</label>
                  <select id="pf-type" value={pType} onChange={(e) => setPType(e.target.value as ProofItem["type"])} className={inputCls}>
                    {PROOF_TYPES.map((t) => (
                      <option key={t.key} value={t.key}>{t.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pf-link" className={labelCls}>Link (optional)</label>
                  <input id="pf-link" value={pLink} onChange={(e) => setPLink(e.target.value)} placeholder="https://github.com/..." className={inputCls} />
                </div>
              </div>
              <div>
                <label htmlFor="pf-sum" className={labelCls}>What you built / achieved</label>
                <textarea id="pf-sum" rows={2} value={pSummary} onChange={(e) => setPSummary(e.target.value)} placeholder="Short outcome-focused note..." className={inputCls} />
              </div>
              <button type="submit" className={`${btnPrimary} w-full`}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Save proof item
              </button>
            </form>

            <div className="mt-4 space-y-3">
              {proofLog.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No proof items logged yet. Start with one college project or verified NPTEL course.</p>
              ) : (
                proofLog.map((p) => (
                  <div key={p.id} className="rounded-xl bg-[var(--bg-muted)] p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold uppercase text-[var(--brand)]">{p.type}</span>
                        <h3 className="text-sm font-semibold text-[var(--text-main)]">{p.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeProof(p.id)}
                        aria-label={`Delete ${p.title}`}
                        className="text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{p.summary}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>{p.date}</span>
                      {p.link && (
                        <a href={p.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-[var(--brand)] hover:underline">
                          View proof
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
