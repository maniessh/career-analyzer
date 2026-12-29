import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  Circle,
  Clock3,
  Download,
  Plus,
  Printer,
  Send,
  Trash2,
} from "lucide-react";
import { useApp } from "../ctx";
import { logUsageEvent, submitMentorRequest } from "../services/firestoreCatalog";
import {
  btnPrimary,
  btnSecondary,
  BucketBadge,
  inputCls,
  labelCls,
  MeterBar,
  PageHeader,
  Panel,
} from "../components/UI";
import type { ApplicationStatus, DocumentCheckItem, MatchBucket } from "../types/domain";

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: "shortlisted", label: "Shortlisted" },
  { value: "applying", label: "Preparing form" },
  { value: "applied", label: "Applied" },
  { value: "counselling", label: "Counselling / Waitlist" },
  { value: "allotted", label: "Seat allotted" },
  { value: "enrolled", label: "Confirmed / Enrolled" },
];

export function TrackerPage() {
  const {
    user,
    profile,
    colleges,
    choiceList,
    saveChoiceList,
    addChoiceItem,
    applications,
    saveApplications,
    documents,
    saveDocuments,
  } = useApp();

  const [tab, setTab] = useState<"choices" | "applications" | "documents" | "mentor">("choices");

  // Quick choice-filling add form
  const [chCollegeId, setChCollegeId] = useState(colleges[0]?.id || "");
  const [chBranch, setChBranch] = useState("CSE");
  const [chBucket, setChBucket] = useState<MatchBucket>("target");
  const [chMsg, setChMsg] = useState("");

  // Application form
  const [appCollege, setAppCollege] = useState(colleges[0]?.shortName || "");
  const [appProgram, setAppProgram] = useState("");
  const [appDeadline, setAppDeadline] = useState("");

  // Mentor callback form
  const [mName, setMName] = useState(profile.name || "");
  const [mContact, setMContact] = useState("");
  const [mTopic, setMTopic] = useState(
    profile.track === "school12" ? "TNEA / College choice-filling order" : "Resume / UG career pivot",
  );
  const [mSlot, setMSlot] = useState("Weekday evening (6–8 PM IST)");
  const [mNotes, setMNotes] = useState("");
  const [mState, setMState] = useState<{ kind: "idle" | "saving" | "ok" | "err"; msg?: string }>({ kind: "idle" });

  const moveChoice = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= choiceList.length) return;
    const copy = [...choiceList];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    saveChoiceList(copy);
  };

  const removeChoice = (id: string) => saveChoiceList(choiceList.filter((c) => c.id !== id));

  const autoSortChoices = () => {
    const order: Record<MatchBucket, number> = { reach: 0, target: 1, safe: 2 };
    saveChoiceList([...choiceList].sort((a, b) => order[a.bucket] - order[b.bucket]));
    setChMsg("Sorted Reach → Target → Safe (best order for upward sliding).");
    window.setTimeout(() => setChMsg(""), 3000);
  };

  const quickAddChoice = (e: FormEvent) => {
    e.preventDefault();
    const col = colleges.find((c) => c.id === chCollegeId);
    if (!col || !chBranch.trim()) return;
    const dup = choiceList.some(
      (c) => c.collegeId === col.id && c.branch.toLowerCase() === chBranch.trim().toLowerCase(),
    );
    if (dup) {
      setChMsg(`${col.shortName} (${chBranch.trim()}) is already in your choice list.`);
      return;
    }
    addChoiceItem({
      collegeId: col.id,
      collegeName: col.shortName,
      branch: chBranch.trim(),
      examId: col.examsAccepted[0] || "tnea",
      bucket: chBucket,
    });
    setChMsg(`Added ${col.shortName} — ${chBranch.trim()}.`);
    window.setTimeout(() => setChMsg(""), 2500);
  };

  const exportChoicesCsv = () => {
    const collegeMap = new Map(colleges.map((c) => [c.id, c]));
    const rows = [
      "Priority,TNEA_Code,College,Branch,City,Exam,Bucket",
      ...choiceList.map((item, idx) => {
        const col = collegeMap.get(item.collegeId);
        const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
        return [
          idx + 1,
          col?.tneaCode || "",
          esc(item.collegeName),
          esc(item.branch),
          esc(col?.city || ""),
          item.examId.toUpperCase(),
          item.bucket.toUpperCase(),
        ].join(",");
      }),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "careeranalyzer-choice-list.csv";
    a.click();
    URL.revokeObjectURL(url);
    void logUsageEvent(user?.uid, "choice_export", profile.track, `${choiceList.length} choices`);
  };

  const choiceCounts = {
    reach: choiceList.filter((c) => c.bucket === "reach").length,
    target: choiceList.filter((c) => c.bucket === "target").length,
    safe: choiceList.filter((c) => c.bucket === "safe").length,
  };
  const collegeMap = new Map(colleges.map((c) => [c.id, c]));

  const addApp = (e: FormEvent) => {
    e.preventDefault();
    if (!appCollege.trim() || !appProgram.trim()) return;
    const found = colleges.find((c) => c.shortName === appCollege || c.name === appCollege);
    saveApplications([
      {
        id: `app_${Date.now()}`,
        collegeId: found?.id || appCollege.toLowerCase().replace(/\s+/g, "-"),
        collegeName: appCollege.trim(),
        program: appProgram.trim(),
        status: "shortlisted",
        deadline: appDeadline || undefined,
        portalUrl: found?.officialUrl,
        updatedAt: new Date().toISOString(),
      },
      ...applications,
    ]);
    setAppProgram("");
    setAppDeadline("");
  };

  const updateAppStatus = (id: string, status: ApplicationStatus) => {
    saveApplications(
      applications.map((a) => (a.id === id ? { ...a, status, updatedAt: new Date().toISOString() } : a)),
    );
  };

  const cycleDocStatus = (id: string) => {
    const order: DocumentCheckItem["status"][] = ["pending", "in_progress", "ready"];
    saveDocuments(
      documents.map((d) => {
        if (d.id !== id) return d;
        const next = order[(order.indexOf(d.status) + 1) % order.length];
        return { ...d, status: next };
      }),
    );
  };

  const sendMentorReq = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setMState({ kind: "err", msg: "Sign in first so our admin queue can track your callback safely." });
      return;
    }
    if (!mName.trim() || !mContact.trim()) {
      setMState({ kind: "err", msg: "Please enter your name and phone/email contact." });
      return;
    }
    setMState({ kind: "saving" });
    try {
      await submitMentorRequest({
        uid: user.uid,
        userEmail: user.email || "",
        name: mName.trim(),
        phoneOrContact: mContact.trim(),
        track: profile.track,
        topic: mTopic,
        preferredSlot: mSlot,
        notes: mNotes.trim(),
      });
      setMNotes("");
      setMState({ kind: "ok", msg: "Request recorded in the counselling queue. You will be contacted on your chosen slot." });
    } catch (err) {
      setMState({
        kind: "err",
        msg: err instanceof Error ? err.message : "Could not save request right now. Ensure Firebase is configured.",
      });
    }
  };

  const docsReady = documents.filter((d) => d.status === "ready").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Unified Admission Tracker & Counselling List"
        sub="One calm place for your counselling choice-filling order, application statuses, document readiness checklist, and mentor review requests."
        action={
          <button type="button" onClick={() => window.print()} className={btnSecondary}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print list
          </button>
        }
      />

      <div className="no-print flex flex-wrap gap-2" role="tablist">
        {([
          ["choices", `Choice-Filling Order (${choiceList.length})`],
          ["applications", `Applications (${applications.length})`],
          ["documents", `Document Vault (${docsReady}/${documents.length})`],
          ["mentor", "Request Mentor Callback"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              tab === key
                ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--text-on-brand)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Choice Filling */}
      {tab === "choices" && (
        <Panel className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-main)]">Counselling Choice-Filling Builder</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Best practice (TNEA / JoSAA): list ambitious Reach options first, realistic Target next, and confirmed Safe backups at the bottom so upward movement works for you.
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              {choiceList.length > 1 && (
                <button type="button" onClick={autoSortChoices} className={btnSecondary}>
                  <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
                  Auto-sort
                </button>
              )}
              {choiceList.length > 0 && (
                <button type="button" onClick={exportChoicesCsv} className={btnSecondary}>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Export CSV
                </button>
              )}
              <Link to="/college-match" className={btnSecondary}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add from Match
              </Link>
            </div>
          </div>

          {/* Mix diagnostics */}
          {choiceList.length > 0 && (
            <div className="space-y-3 rounded-xl bg-[var(--bg-page)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <span className="text-[var(--status-reach)]">Reach: {choiceCounts.reach}</span>
                <span className="text-[var(--status-target)]">Target: {choiceCounts.target}</span>
                <span className="text-[var(--status-safe)]">Safe backups: {choiceCounts.safe}</span>
                <span className="text-[var(--text-muted)]">Total: {choiceList.length}</span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-[var(--bg-muted)]">
                <div style={{ width: `${(choiceCounts.reach / choiceList.length) * 100}%` }} className="bg-[var(--accent)] transition-all" />
                <div style={{ width: `${(choiceCounts.target / choiceList.length) * 100}%` }} className="bg-[var(--status-target)] transition-all" />
                <div style={{ width: `${(choiceCounts.safe / choiceList.length) * 100}%` }} className="bg-[var(--status-safe)] transition-all" />
              </div>
              {choiceCounts.safe === 0 && (
                <p className="flex items-start gap-1.5 text-xs font-medium text-[var(--status-danger)]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  No Safe backup choices yet — add at least 2 Safe options at the bottom to prevent missing allotment.
                </p>
              )}
            </div>
          )}

          {/* Quick-add bar directly inside Choice Filling */}
          <form onSubmit={quickAddChoice} className="no-print grid gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 md:grid-cols-12 md:items-end">
            <div className="md:col-span-5">
              <label htmlFor="ch-col" className={labelCls}>Quick-add college</label>
              <select id="ch-col" value={chCollegeId} onChange={(e) => setChCollegeId(e.target.value)} className={inputCls}>
                {colleges
                  .slice()
                  .sort((a, b) => a.shortName.localeCompare(b.shortName))
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.shortName} {c.tneaCode ? `[${c.tneaCode}]` : ""} — {c.city}
                    </option>
                  ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <label htmlFor="ch-br" className={labelCls}>Branch / course</label>
              <input id="ch-br" value={chBranch} onChange={(e) => setChBranch(e.target.value)} placeholder="e.g., CSE, ECE, AI & DS" className={inputCls} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="ch-bkt" className={labelCls}>Type</label>
              <select id="ch-bkt" value={chBucket} onChange={(e) => setChBucket(e.target.value as MatchBucket)} className={inputCls}>
                <option value="reach">Reach</option>
                <option value="target">Target</option>
                <option value="safe">Safe</option>
              </select>
            </div>
            <button type="submit" className={`${btnPrimary} md:col-span-2`}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </button>
          </form>
          {chMsg && <p className="text-xs font-medium text-[var(--brand)]">{chMsg}</p>}

          {choiceList.length === 0 ? (
            <p className="rounded-xl bg-[var(--bg-muted)] px-4 py-8 text-center text-sm text-[var(--text-muted)]">
              No choices added yet. Use the quick-add bar above, <Link to="/college-match" className="font-semibold text-[var(--brand)] hover:underline">College Match</Link>, or the <Link to="/colleges" className="font-semibold text-[var(--brand)] hover:underline">Colleges directory</Link>.
            </p>
          ) : (
            <ol className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
              {choiceList.map((item, idx) => {
                const col = collegeMap.get(item.collegeId);
                return (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--bg-muted)] text-xs font-bold tabular-nums text-[var(--text-main)]">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[var(--text-main)]">{item.collegeName}</span>
                          {col?.tneaCode && (
                            <span className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[var(--text-secondary)]">
                              Code {col.tneaCode}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {item.branch} · <span className="uppercase">{item.examId}</span>
                          {col?.city ? ` · ${col.city}` : ""}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <BucketBadge bucket={item.bucket} />
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveChoice(idx, -1)}
                        aria-label={`Move ${item.collegeName} up`}
                        className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] disabled:opacity-30 hover:bg-[var(--bg-muted)] cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === choiceList.length - 1}
                        onClick={() => moveChoice(idx, 1)}
                        aria-label={`Move ${item.collegeName} down`}
                        className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] disabled:opacity-30 hover:bg-[var(--bg-muted)] cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeChoice(item.id)}
                        aria-label={`Remove ${item.collegeName}`}
                        className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </Panel>
      )}

      {/* Applications pipeline */}
      {tab === "applications" && (
        <div className="space-y-5">
          <Panel className="no-print">
            <h2 className="mb-3 text-base font-bold text-[var(--text-main)]">Track a new college / program application</h2>
            <form onSubmit={addApp} className="grid gap-3 md:grid-cols-12 md:items-end">
              <div className="md:col-span-4">
                <label htmlFor="app-col" className={labelCls}>College / University</label>
                <input id="app-col" list="college-opts" value={appCollege} onChange={(e) => setAppCollege(e.target.value)} className={inputCls} />
                <datalist id="college-opts">
                  {colleges.map((c) => <option key={c.id} value={c.shortName} />)}
                </datalist>
              </div>
              <div className="md:col-span-4">
                <label htmlFor="app-prog" className={labelCls}>Course / Branch</label>
                <input id="app-prog" value={appProgram} onChange={(e) => setAppProgram(e.target.value)} placeholder="e.g., B.E. CSE / B.Com / M.Tech" className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="app-dl" className={labelCls}>Deadline</label>
                <input id="app-dl" type="date" value={appDeadline} onChange={(e) => setAppDeadline(e.target.value)} className={inputCls} />
              </div>
              <button type="submit" className={`${btnPrimary} md:col-span-2`}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add
              </button>
            </form>
          </Panel>

          <Panel>
            {applications.length === 0 ? (
              <p className="py-6 text-center text-sm text-[var(--text-muted)]">
                No applications tracked yet. Add your first college above to track deadlines and allotment progress.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {applications.map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-main)]">{a.collegeName}</div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {a.program}
                        {a.deadline ? ` · Deadline: ${a.deadline}` : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Status for ${a.collegeName}`}
                        value={a.status}
                        onChange={(e) => updateAppStatus(a.id, e.target.value as ApplicationStatus)}
                        className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-main)]"
                      >
                        {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                      <button
                        type="button"
                        onClick={() => saveApplications(applications.filter((x) => x.id !== a.id))}
                        aria-label={`Remove ${a.collegeName}`}
                        className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      )}

      {/* Document vault checklist */}
      {tab === "documents" && (
        <Panel>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-[var(--text-main)]">Admission Document Checklist</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Checklist only — keep sensitive scans (Aadhaar, marksheets, income certificates) safely on your own device or DigiLocker, never uploaded here. Click a row to cycle Pending → In Progress → Ready.
            </p>
            <div className="mt-4 max-w-md">
              <MeterBar label="Documents ready" value={docsReady} max={documents.length} tone="safe" />
            </div>
          </div>

          <ul className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
            {documents.map((d) => (
              <li key={d.id}>
                <button
                  type="button"
                  onClick={() => cycleDocStatus(d.id)}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm transition hover:bg-[var(--bg-page)]/60 cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    {d.status === "ready" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-safe)]" />
                    ) : d.status === "in_progress" ? (
                      <Clock3 className="h-4 w-4 shrink-0 text-[var(--status-reach)]" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                    )}
                    <span className={d.status === "ready" ? "font-medium text-[var(--text-main)]" : "text-[var(--text-secondary)]"}>
                      {d.label}
                    </span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      d.status === "ready"
                        ? "bg-[var(--status-safe-soft)] text-[var(--status-safe)]"
                        : d.status === "in_progress"
                          ? "bg-[var(--status-reach-soft)] text-[var(--status-reach)]"
                          : "bg-[var(--bg-muted)] text-[var(--text-muted)]"
                    }`}
                  >
                    {d.status === "ready" ? "Ready" : d.status === "in_progress" ? "In progress" : "Pending"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {/* Mentor callback request queue */}
      {tab === "mentor" && (
        <Panel className="max-w-2xl">
          <h2 className="text-lg font-bold text-[var(--text-main)]">Request a Human Counselling Review</h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Requests go straight into our Firestore review queue (no spam bots or fake chat). Free students can request one structured review of their shortlist or UG plan.
          </p>

          <form onSubmit={sendMentorReq} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="mr-name" className={labelCls}>Your name</label>
                <input id="mr-name" value={mName} onChange={(e) => setMName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="mr-contact" className={labelCls}>Phone or email to reach you</label>
                <input id="mr-contact" value={mContact} onChange={(e) => setMContact(e.target.value)} placeholder="+91 98xxx xxxxx" className={inputCls} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="mr-topic" className={labelCls}>Main topic</label>
                <select id="mr-topic" value={mTopic} onChange={(e) => setMTopic(e.target.value)} className={inputCls}>
                  <option>TNEA / College choice-filling order</option>
                  <option>NEET / Medical &amp; Allied Health backup</option>
                  <option>Commerce, Law, Design or Arts pathways</option>
                  <option>Resume / UG career pivot</option>
                  <option>PG exam strategy (GATE / CAT / UPSC / GRE)</option>
                </select>
              </div>
              <div>
                <label htmlFor="mr-slot" className={labelCls}>Preferred slot</label>
                <select id="mr-slot" value={mSlot} onChange={(e) => setMSlot(e.target.value)} className={inputCls}>
                  <option>Weekday evening (6–8 PM IST)</option>
                  <option>Saturday morning (10 AM–1 PM IST)</option>
                  <option>Email summary only (no call)</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="mr-notes" className={labelCls}>Context (cutoffs, degree, constraints)</label>
              <textarea id="mr-notes" rows={3} value={mNotes} onChange={(e) => setMNotes(e.target.value)} placeholder="Share your cutoff, target career, or specific dilemma..." className={inputCls} />
            </div>

            {mState.msg && (
              <p className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${mState.kind === "ok" ? "bg-[var(--status-safe-soft)] text-[var(--status-safe)]" : "bg-[var(--status-danger-soft)] text-[var(--status-danger)]"}`}>
                {mState.msg}
              </p>
            )}

            <button type="submit" disabled={mState.kind === "saving"} className={btnPrimary}>
              <Send className="h-4 w-4" aria-hidden="true" />
              {mState.kind === "saving" ? "Submitting..." : "Submit callback request"}
            </button>
            {!user && (
              <p className="text-xs text-[var(--text-muted)]">
                Please <Link to="/login" className="font-semibold text-[var(--brand)] hover:underline">sign in</Link> to attach this request to your profile.
              </p>
            )}
          </form>
        </Panel>
      )}
    </div>
  );
}
