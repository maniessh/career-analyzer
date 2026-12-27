import { Link } from "react-router-dom";
import { ArrowRight, Bookmark, Calendar, ClipboardCheck, Compass, FileText, Layers, Sparkles } from "lucide-react";
import { useApp } from "../ctx";
import { EN } from "../i18n/en";
import { calculateTneaCutoff } from "../engines/cutoffEngine";
import { btnPrimary, btnSecondary, MeterBar, PageHeader, Panel } from "../components/UI";

export function DashboardPage() {
  const {
    user,
    profile,
    setTrack,
    careers,
    bookmarks,
    compareIds,
    choiceList,
    applications,
    documents,
    skillsDone,
    proofLog,
    savedResumes,
    exams,
  } = useApp();

  const targetCareer = careers.find((c) => c.id === profile.targetCareerId);
  const hasMarks =
    typeof profile.maths === "number" &&
    typeof profile.physics === "number" &&
    typeof profile.chemistry === "number";
  const tneaCutoff = hasMarks
    ? calculateTneaCutoff(profile.maths!, profile.physics!, profile.chemistry!)
    : null;
  const docsReady = documents.filter((d) => d.status === "ready").length;
  const upcomingExams = exams
    .filter((e) => (profile.track === "school12" ? e.track !== "undergrad" : e.track !== "school12"))
    .slice(0, 4);

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome${profile.name ? `, ${profile.name}` : ""}`}
        sub={`${profile.track === "school12" ? "Class 12 / Post-School" : "Undergraduate"} workspace · ${user ? `Synced to ${user.email}` : "Guest mode (saved locally in this browser)"}`}
        action={
          <>
            <button
              type="button"
              onClick={() => setTrack(profile.track === "school12" ? "undergrad" : "school12")}
              className={btnSecondary}
            >
              Switch to {profile.track === "school12" ? "Undergrad" : "Class 12"} view
            </button>
            {!user && (
              <Link to="/login" className={btnPrimary}>
                Sign in to cloud-sync
              </Link>
            )}
          </>
        }
      />

      {/* Core Snapshot */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Panel>
          <div className="text-xs font-medium text-[var(--text-muted)]">College Match cutoff</div>
          <div className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-main)]">
            {tneaCutoff !== null ? `${tneaCutoff} / 200` : "Not added"}
          </div>
          <Link to="/college-match" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
            {tneaCutoff !== null ? "Open College Match" : "Enter marks to match"}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Panel>

        <Panel>
          <div className="text-xs font-medium text-[var(--text-muted)]">Active target career</div>
          <div className="mt-1 text-base font-bold text-[var(--text-main)]">
            {targetCareer?.title || "Pick a target"}
          </div>
          <Link to={targetCareer ? `/careers/${targetCareer.id}` : "/careers"} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
            Open roadmap
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Panel>

        <Panel>
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {profile.track === "school12" ? "Choices & Compare" : "Resume & Proof"}
          </div>
          <div className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-main)]">
            {profile.track === "school12"
              ? `${choiceList.length} / ${compareIds.length}`
              : `${savedResumes[0]?.totalScore ?? "—"} / ${proofLog.length}`}
          </div>
          <Link to={profile.track === "school12" ? "/tracker" : "/skills-plan"} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
            {profile.track === "school12" ? "Manage choice order" : "Open proof portfolio"}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Panel>

        <Panel>
          <div className="text-xs font-medium text-[var(--text-muted)]">Document vault</div>
          <div className="mt-2">
            <MeterBar label="Ready" value={docsReady} max={documents.length} tone="safe" />
          </div>
          <Link to="/tracker" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline">
            Open checklist
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Panel>
      </div>

      {/* Main grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Panel>
            <h2 className="mb-4 text-lg font-bold text-[var(--text-main)]">Quick actions for your track</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {(profile.track === "school12"
                ? [
                    { icon: Compass, label: "Find colleges with College Match", to: "/college-match" },
                    { icon: Layers, label: "Compare up to 4 colleges (ROI)", to: "/compare" },
                    { icon: ClipboardCheck, label: "Build counselling choice order", to: "/tracker" },
                    { icon: Calendar, label: "Match TN & National scholarships", to: "/scholarships" },
                  ]
                : [
                    { icon: FileText, label: "Run ATS Resume Analyzer", to: "/resume" },
                    { icon: Layers, label: "Log projects & track skills", to: "/skills-plan" },
                    { icon: Compass, label: "Explore degree-to-role pivots", to: "/undergrad" },
                    { icon: Calendar, label: "Track GATE / CAT / UPSC dates", to: "/exams?track=undergrad" },
                  ]
              ).map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] p-4 text-sm font-semibold text-[var(--text-main)] transition hover:border-[var(--brand)] hover:text-[var(--brand)]"
                >
                  <item.icon className="h-4.5 w-4.5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </Panel>

          <Panel>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-main)]">
                <Bookmark className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
                Saved Careers ({bookmarks.length})
              </h2>
              <Link to="/careers" className="text-xs font-semibold text-[var(--brand)] hover:underline">Explore all</Link>
            </div>
            {bookmarks.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">Bookmark any career from the Career Explorer to track it here.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {bookmarks.map((id) => {
                  const c = careers.find((x) => x.id === id);
                  if (!c) return null;
                  return (
                    <Link key={id} to={`/careers/${id}`} className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand)] hover:underline">
                      {c.title}
                    </Link>
                  );
                })}
              </div>
            )}
          </Panel>

          <Panel>
            <div className="flex items-start gap-3">
              <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-bg)] text-[var(--accent)]">
                <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[var(--text-main)]">{EN.aiRoadmap.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                  {EN.aiRoadmap.body} Full specification is documented in <code className="rounded bg-[var(--bg-muted)] px-1 py-0.5 text-[11px]">docs/ai-copilot-plan.md</code>.
                </p>
              </div>
            </div>
          </Panel>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Panel>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--text-main)]">Upcoming key exams</h2>
              <Link to="/exams" className="text-xs font-semibold text-[var(--brand)] hover:underline">Calendar</Link>
            </div>
            <ul className="divide-y divide-[var(--border-subtle)] text-sm">
              {upcomingExams.map((e) => (
                <li key={e.id} className="py-2.5">
                  <div className="font-semibold text-[var(--text-main)]">{e.shortName}</div>
                  <div className="text-xs text-[var(--text-muted)]">{e.typicalWindow}</div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel>
            <h2 className="mb-2 text-base font-bold text-[var(--text-main)]">Your activity summary</h2>
            <dl className="divide-y divide-[var(--border-subtle)] text-sm">
              <div className="flex justify-between py-2">
                <dt className="text-[var(--text-muted)]">Applications tracked</dt>
                <dd className="tabular-nums font-semibold text-[var(--text-main)]">{applications.length}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[var(--text-muted)]">Skills checked off</dt>
                <dd className="tabular-nums font-semibold text-[var(--text-main)]">{skillsDone.length}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[var(--text-muted)]">Portfolio proof items</dt>
                <dd className="tabular-nums font-semibold text-[var(--text-main)]">{proofLog.length}</dd>
              </div>
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  );
}
