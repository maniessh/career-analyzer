import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Download, Shield, Trash2 } from "lucide-react";
import { useApp } from "../ctx";
import { ADMIN_EMAIL } from "../firebase";
import { DEGREE_PIVOTS } from "../data";
import { btnPrimary, btnSecondary, inputCls, labelCls, PageHeader, Panel } from "../components/UI";
import type { StudentTrack } from "../types/domain";

export function ProfilePage() {
  const { user, profile, saveProfile, a11y, setA11y, careers, exportAllData, deleteAccount } = useApp();
  const [name, setName] = useState(profile.name || "");
  const [track, setTrack] = useState<StudentTrack>(profile.track);
  const [stateCode, setStateCode] = useState(profile.stateCode || "TN");
  const [category, setCategory] = useState(profile.category || "OC");
  const [degree, setDegree] = useState(profile.degree || DEGREE_PIVOTS[0].degree);
  const [targetCareerId, setTargetCareerId] = useState(profile.targetCareerId || "software");
  const [savedMsg, setSavedMsg] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);

  const onSave = (e: FormEvent) => {
    e.preventDefault();
    saveProfile({ name: name.trim(), track, stateCode, category, degree, targetCareerId });
    setSavedMsg("Profile saved.");
    window.setTimeout(() => setSavedMsg(""), 2500);
  };

  const downloadBackup = () => {
    const blob = new Blob([exportAllData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "careeranalyzer-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Profile, Carry-Over & Privacy"
        sub="Your saved careers, college choices, and proof portfolio carry smoothly from Class 12 into Undergrad — switch tracks anytime without losing history."
      />

      <Panel>
        <form onSubmit={onSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-name" className={labelCls}>Name</label>
              <input id="pf-name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label htmlFor="pf-track" className={labelCls}>Active track</label>
              <select id="pf-track" value={track} onChange={(e) => setTrack(e.target.value as StudentTrack)} className={inputCls}>
                <option value="school12">Class 12 / Post-School</option>
                <option value="undergrad">Undergraduate</option>
              </select>
            </div>
            <div>
              <label htmlFor="pf-state" className={labelCls}>Region</label>
              <select id="pf-state" value={stateCode} onChange={(e) => setStateCode(e.target.value)} className={inputCls}>
                <option value="TN">Tamil Nadu</option>
                <option value="ALL">Other Indian State / National</option>
              </select>
            </div>
            <div>
              <label htmlFor="pf-cat" className={labelCls}>Cutoff category</label>
              <select id="pf-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                {["OC", "BC", "MBC", "SC", "ST", "General", "OBC-NCL", "EWS"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="pf-deg" className={labelCls}>Degree / branch (Undergrad track)</label>
            <select id="pf-deg" value={degree} onChange={(e) => setDegree(e.target.value)} className={inputCls}>
              {DEGREE_PIVOTS.map((d) => <option key={d.degree}>{d.degree}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="pf-target" className={labelCls}>Target career</label>
            <select id="pf-target" value={targetCareerId} onChange={(e) => setTargetCareerId(e.target.value)} className={inputCls}>
              {careers.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button type="submit" className={btnPrimary}>Save profile</button>
            {savedMsg && <span className="text-xs font-semibold text-[var(--status-safe)]">{savedMsg}</span>}
          </div>
        </form>
      </Panel>

      <Panel className="space-y-3">
        <h2 className="text-base font-bold text-[var(--text-main)]">Display &amp; accessibility</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {([
            ["dark", "Dark theme"],
            ["readableFont", "Dyslexia-friendly font (Atkinson Hyperlegible)"],
            ["highContrast", "High contrast borders"],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-main)] cursor-pointer">
              <input
                type="checkbox"
                checked={a11y[key]}
                onChange={(e) => setA11y({ [key]: e.target.checked })}
                className="h-4 w-4 accent-[var(--brand)]"
              />
              {label}
            </label>
          ))}
        </div>
      </Panel>

      <Panel className="space-y-4">
        <h2 className="text-base font-bold text-[var(--text-main)]">Data ownership &amp; privacy</h2>
        <p className="text-xs text-[var(--text-muted)]">
          {user ? `Signed in as ${user.email}.` : "Using local guest storage."} Export a JSON backup anytime or permanently delete all saved data.
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={downloadBackup} className={btnSecondary}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export my data (JSON)
          </button>
          {!confirmDel ? (
            <button type="button" onClick={() => setConfirmDel(true)} className="inline-flex items-center gap-2 rounded-xl border border-[var(--status-danger)] px-4 py-2.5 text-xs font-semibold text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] cursor-pointer">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete {user ? "account & data" : "local data"}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => { void deleteAccount(); setConfirmDel(false); }} className="rounded-xl bg-[var(--status-danger)] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer">
                Confirm permanent delete
              </button>
              <button type="button" onClick={() => setConfirmDel(false)} className={btnSecondary}>Cancel</button>
            </div>
          )}
        </div>
      </Panel>

      {user?.email === ADMIN_EMAIL && (
        <Panel className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
            <Shield className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
            Administrator tools
          </div>
          <Link to="/admin" className={btnSecondary}>
            Open Admin Console
          </Link>
        </Panel>
      )}
    </div>
  );
}
