import { useEffect, useState } from "react";
import { Activity, Database, RefreshCw, Upload } from "lucide-react";
import { useApp } from "../ctx";
import { ADMIN_EMAIL } from "../firebase";
import { CAREERS, COLLEGES, CUTOFFS, EXAMS, SCHOLARSHIPS } from "../data";
import {
  bulkImportCatalog,
  fetchAdminDbSummary,
  fetchMentorRequests,
  parseBulkJsonOrCsv,
  updateMentorRequestStatus,
  type AdminDbSummary,
  type CatalogName,
} from "../services/firestoreCatalog";
import { btnPrimary, btnSecondary, EmptyState, inputCls, labelCls, PageHeader, Panel } from "../components/UI";
import type { MentorRequest } from "../types/domain";

export function AdminPage() {
  const { user, refreshCatalogs } = useApp();
  const [catalog, setCatalog] = useState<CatalogName>("colleges");
  const [raw, setRaw] = useState("");
  const [preview, setPreview] = useState<Record<string, unknown>[] | null>(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [requests, setRequests] = useState<MentorRequest[]>([]);
  const [dbSummary, setDbSummary] = useState<AdminDbSummary | null>(null);

  const isAdmin = user?.email === ADMIN_EMAIL;

  const loadRequests = async () => {
    if (!isAdmin) return;
    try {
      const [reqs, summary] = await Promise.all([fetchMentorRequests(), fetchAdminDbSummary()]);
      setRequests(reqs);
      setDbSummary(summary);
    } catch {
      // Ignore unconfigured Firestore index errors gracefully
    }
  };

  useEffect(() => {
    void loadRequests();
  }, [isAdmin]);

  if (!user || !isAdmin) {
    return (
      <EmptyState
        title="Admin access required"
        body={`Sign in with the configured administrator account (${ADMIN_EMAIL}) to manage Firestore catalogs and triage counselling requests.`}
      />
    );
  }

  const doPreview = () => {
    setErrorMsg("");
    setStatusMsg("");
    try {
      const rows = parseBulkJsonOrCsv(raw);
      setPreview(rows);
      setStatusMsg(`Parsed ${rows.length} valid row(s). Review below before importing.`);
    } catch (err) {
      setPreview(null);
      setErrorMsg(err instanceof Error ? err.message : "Could not parse input.");
    }
  };

  const doImport = async () => {
    if (!preview?.length) return;
    setErrorMsg("");
    try {
      const count = await bulkImportCatalog(catalog, preview);
      await refreshCatalogs();
      setStatusMsg(`Imported ${count} record(s) into "${catalog}".`);
      setPreview(null);
      setRaw("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Firestore import failed.");
    }
  };

  const seedStarterCatalog = async (name: CatalogName) => {
    setErrorMsg("");
    const map: Record<CatalogName, unknown[]> = {
      careers: CAREERS,
      colleges: COLLEGES,
      cutoffs: CUTOFFS,
      exams: EXAMS,
      scholarships: SCHOLARSHIPS,
    };
    try {
      const count = await bulkImportCatalog(name, map[name] as Record<string, unknown>[]);
      await refreshCatalogs();
      setStatusMsg(`Seeded ${count} starter "${name}" docs to Firestore (idempotent merge).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Seed failed.");
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Console & Data Importer"
        sub={`Signed in as ${user.email}. Seed starter catalogs idempotently, bulk-import CSV/JSON rows, and triage mentor callback requests.`}
        action={
          <button type="button" onClick={() => { void refreshCatalogs(); void loadRequests(); }} className={btnSecondary}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </button>
        }
      />

      {/* Live Firestore Database Collections & Usage Activity */}
      <Panel className="space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[var(--text-main)]">Firestore collections &amp; usage log</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([
            ["colleges", "Colleges", COLLEGES.length],
            ["cutoffs", "Cutoffs", CUTOFFS.length],
            ["careers", "Careers", CAREERS.length],
            ["exams", "Exams", EXAMS.length],
            ["scholarships", "Scholarships", SCHOLARSHIPS.length],
            ["skillProofs", "Skill Proofs", null],
            ["usageEvents", "Usage Events", null],
            ["mentorRequests", "Mentor Queue", null],
          ] as const).map(([key, label, localCount]) => (
            <div key={key} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-3">
              <div className="text-[11px] font-medium text-[var(--text-muted)]">{label}</div>
              <div className="mt-1 font-display text-xl font-bold tabular-nums text-[var(--text-main)]">
                {dbSummary?.counts[key] ?? "—"}
              </div>
              {localCount !== null && (
                <div className="text-[10px] text-[var(--text-muted)]">Local fallback: {localCount}</div>
              )}
            </div>
          ))}
        </div>

        {dbSummary?.recentEvents.length ? (
          <div className="border-t border-[var(--border-subtle)] pt-3">
            <h3 className="mb-2 text-xs font-bold text-[var(--text-secondary)]">Recent login &amp; usage events</h3>
            <ul className="divide-y divide-[var(--border-subtle)] text-xs">
              {dbSummary.recentEvents.map((ev) => (
                <li key={ev.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span className="font-semibold text-[var(--text-main)]">{ev.eventType}</span>
                  <span className="text-[var(--text-muted)]">
                    {ev.track ? `${ev.track} · ` : ""}
                    {ev.detail || ev.uid.slice(0, 8)} ·{" "}
                    {new Date(ev.createdAt).toLocaleString("en-IN")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)]">
            No cloud usage events yet — deploy updated firestore.rules and sign in / use tools to populate live logs.
          </p>
        )}
      </Panel>

      {/* One-click idempotent starter seeding */}
      <Panel>
        <div className="mb-3 flex items-center gap-2">
          <Database className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[var(--text-main)]">Seed bundled starter data to Firestore</h2>
        </div>
        <p className="mb-4 text-xs text-[var(--text-muted)]">
          Uses deterministic document IDs with <code className="rounded bg-[var(--bg-muted)] px-1 py-0.5">merge: true</code> — safe to run repeatedly without duplicates.
        </p>
        <div className="flex flex-wrap gap-2">
          {(["careers", "colleges", "cutoffs", "exams", "scholarships"] as CatalogName[]).map((name) => (
            <button key={name} type="button" onClick={() => void seedStarterCatalog(name)} className={btnSecondary}>
              Seed {name}
            </button>
          ))}
        </div>
      </Panel>

      {/* Bulk CSV / JSON Importer */}
      <Panel className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-main)]">Bulk CSV / JSON Importer</h2>
            <p className="text-xs text-[var(--text-muted)]">Paste a JSON array or CSV rows (first line = headers) to add or update any state cutoff or college catalog.</p>
          </div>
          <div className="w-48">
            <label htmlFor="adm-cat" className={labelCls}>Target collection</label>
            <select id="adm-cat" value={catalog} onChange={(e) => setCatalog(e.target.value as CatalogName)} className={inputCls}>
              <option value="colleges">colleges</option>
              <option value="cutoffs">cutoffs</option>
              <option value="careers">careers</option>
              <option value="exams">exams</option>
              <option value="scholarships">scholarships</option>
            </select>
          </div>
        </div>

        <textarea
          rows={7}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder={'id,stateCode,examId,collegeId,collegeName,branch,category,metricType,closingMin,closingMax,academicYear\nanna-ceg-ai-OC,TN,tnea,anna-ceg,CEG Anna Univ.,AI & DS,OC,tnea_200,198.5,199.5,2025'}
          className={`${inputCls} font-mono text-xs`}
        />

        {statusMsg && <p className="rounded-xl bg-[var(--status-safe-soft)] px-3.5 py-2 text-xs font-medium text-[var(--status-safe)]">{statusMsg}</p>}
        {errorMsg && <p className="rounded-xl bg-[var(--status-danger-soft)] px-3.5 py-2 text-xs font-medium text-[var(--status-danger)]">{errorMsg}</p>}

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={doPreview} className={btnSecondary}>Validate &amp; preview</button>
          <button type="button" disabled={!preview?.length} onClick={() => void doImport()} className={btnPrimary}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Import {preview?.length || 0} rows
          </button>
        </div>

        {preview && (
          <pre className="max-h-56 overflow-auto rounded-xl bg-[var(--bg-muted)] p-3 text-[11px] text-[var(--text-secondary)]">
            {JSON.stringify(preview.slice(0, 5), null, 2)}
            {preview.length > 5 ? `\n... +${preview.length - 5} more rows` : ""}
          </pre>
        )}
      </Panel>

      {/* Mentor Callback Triage */}
      <Panel>
        <h2 className="mb-4 text-lg font-bold text-[var(--text-main)]">Mentor Callback Queue ({requests.length})</h2>
        {requests.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No callback requests yet.</p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] text-sm">
            {requests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-start justify-between gap-3 py-3.5">
                <div>
                  <div className="font-semibold text-[var(--text-main)]">
                    {r.name} · <span className="text-xs font-normal text-[var(--text-muted)]">{r.phoneOrContact}</span>
                  </div>
                  <div className="text-xs text-[var(--brand)]">{r.topic} · {r.preferredSlot}</div>
                  {r.notes && <p className="mt-1 text-xs text-[var(--text-secondary)]">{r.notes}</p>}
                </div>
                <select
                  aria-label={`Status for ${r.name}`}
                  value={r.status}
                  onChange={async (e) => {
                    const next = e.target.value as MentorRequest["status"];
                    if (!r.id) return;
                    await updateMentorRequestStatus(r.id, next);
                    setRequests((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: next } : x)));
                  }}
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-main)]"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
