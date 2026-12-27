import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, CheckCircle2, Circle, Search } from "lucide-react";
import { useApp } from "../ctx";
import { CAREER_CLUSTERS } from "../data";
import { CareerIcon } from "../components/CareerIcon";
import {
  btnPrimary,
  btnSecondary,
  EmptyState,
  inputCls,
  LearningResourceLinks,
  MetaLink,
  PageHeader,
  Panel,
} from "../components/UI";

export function CareersPage() {
  const { careers, bookmarks, toggleBookmark } = useApp();
  const [q, setQ] = useState("");
  const [cluster, setCluster] = useState("All");
  const [streamFilter, setStreamFilter] = useState("All");

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return careers.filter((c) => {
      if (cluster !== "All" && c.cluster !== cluster) return false;
      if (streamFilter !== "All") {
        const allows = c.streamsAllowed.some(
          (s) => s.toLowerCase().includes("any") || s.toLowerCase().includes(streamFilter.toLowerCase()),
        );
        if (!allows) return false;
      }
      if (!term) return true;
      return (
        c.title.toLowerCase().includes(term) ||
        c.cluster.toLowerCase().includes(term) ||
        c.summary.toLowerCase().includes(term) ||
        c.skills.some((s) => s.toLowerCase().includes(term))
      );
    });
  }, [careers, q, cluster, streamFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Career Explorer"
        sub={`${careers.length} careers spanning Technology, Engineering, Healthcare, Commerce, Law, Design, Research, Media, Civil Services, and Sustainability.`}
        action={
          <Link to="/college-match" className={btnSecondary}>
            Open College Match
          </Link>
        }
      />

      {/* Search & filters */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search career, skill, or field (e.g. VLSI, CA, UX, NEET)..."
            className={`${inputCls} pl-10`}
          />
        </div>
        <select
          aria-label="Filter by career cluster"
          value={cluster}
          onChange={(e) => setCluster(e.target.value)}
          className={`${inputCls} md:col-span-3`}
        >
          <option value="All">All clusters ({careers.length})</option>
          {CAREER_CLUSTERS.map((cl) => (
            <option key={cl} value={cl}>{cl}</option>
          ))}
        </select>
        <select
          aria-label="Filter by Class 12 stream eligibility"
          value={streamFilter}
          onChange={(e) => setStreamFilter(e.target.value)}
          className={`${inputCls} md:col-span-3`}
        >
          <option value="All">Any Class 12 stream</option>
          <option value="PCM">PCM eligible</option>
          <option value="PCB">PCB eligible</option>
          <option value="Commerce">Commerce eligible</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No careers matched your filters"
          body="Try clearing your search keyword or switching cluster/stream back to All."
          action={
            <button type="button" onClick={() => { setQ(""); setCluster("All"); setStreamFilter("All"); }} className={btnSecondary}>
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => {
            const saved = bookmarks.includes(c.id);
            return (
              <Panel key={c.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                      <CareerIcon name={c.iconKey} className="h-4.5 w-4.5" />
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(c.id)}
                      aria-label={saved ? `Remove ${c.title} from saved` : `Save ${c.title}`}
                      className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--brand)] cursor-pointer"
                    >
                      {saved ? <BookmarkCheck className="h-4 w-4 text-[var(--brand)]" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                  </div>
                  <h2 className="mt-3 text-base font-bold text-[var(--text-main)]">{c.title}</h2>
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    {c.cluster} · {c.demand} demand
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--text-secondary)]">{c.summary}</p>
                </div>

                <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Entry range</span>
                    <span className="tabular-nums font-semibold text-[var(--text-main)]">
                      ₹{c.salaryFresherLpa[0]}–{c.salaryFresherLpa[1]} LPA
                    </span>
                  </div>
                  <Link to={`/careers/${c.id}`} className={`${btnSecondary} w-full text-xs`}>
                    View 12th &amp; UG roadmap
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CareerDetailPage() {
  const { id } = useParams();
  const { careers, bookmarks, toggleBookmark, profile, saveProfile, roadmapProgress, toggleRoadmapStep } = useApp();
  const [tab, setTab] = useState<"school12" | "undergrad">(profile.track);

  const career = careers.find((c) => c.id === id);
  if (!career) {
    return (
      <EmptyState
        title="Career not found"
        body="This career entry may have been removed or renamed."
        action={<Link to="/careers" className={btnPrimary}>Back to Careers</Link>}
      />
    );
  }

  const saved = bookmarks.includes(career.id);
  const doneSteps = roadmapProgress[career.id] || [];
  const activeSteps = tab === "school12" ? career.roadmap12th : career.roadmapUG;

  return (
    <div className="space-y-8">
      <div>
        <Link to="/careers" className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--brand)]">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All careers
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div className="flex items-start gap-4">
            <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)]">
              <CareerIcon name={career.iconKey} className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-main)] sm:text-3xl">{career.title}</h1>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                {career.cluster} · Streams: {career.streamsAllowed.join(", ")} · Demand: {career.demand}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => saveProfile({ targetCareerId: career.id })}
              className={btnPrimary}
            >
              {profile.targetCareerId === career.id ? "Active target career" : "Set as target career"}
            </button>
            <button type="button" onClick={() => toggleBookmark(career.id)} className={btnSecondary}>
              {saved ? <BookmarkCheck className="h-4 w-4 text-[var(--brand)]" /> : <Bookmark className="h-4 w-4" />}
              {saved ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </div>

      {/* Key metrics strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Panel>
          <div className="text-xs font-medium text-[var(--text-muted)]">Indicative entry salary</div>
          <div className="mt-1 font-display text-xl font-bold tabular-nums text-[var(--text-main)]">
            ₹{career.salaryFresherLpa[0]}–{career.salaryFresherLpa[1]} LPA
          </div>
        </Panel>
        <Panel>
          <div className="text-xs font-medium text-[var(--text-muted)]">Mid-career band</div>
          <div className="mt-1 font-display text-xl font-bold tabular-nums text-[var(--brand)]">
            ₹{career.salaryMidLpa[0]}–{career.salaryMidLpa[1]} LPA
          </div>
        </Panel>
        <Panel>
          <div className="text-xs font-medium text-[var(--text-muted)]">RIASEC &amp; reference</div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="font-display text-xl font-bold text-[var(--text-main)]">{career.riasec}</span>
            <MetaLink meta={career.meta} />
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Panel className="space-y-4">
            <h2 className="text-lg font-bold text-[var(--text-main)]">What the work looks like</h2>
            <p className="text-sm text-[var(--text-secondary)]">{career.summary}</p>
            <div>
              <h3 className="text-xs font-bold text-[var(--text-main)]">Day-to-day</h3>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{career.dailyWork}</p>
            </div>
            <div>
              <h3 className="text-xs font-bold text-[var(--text-main)]">Future outlook</h3>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{career.outlook}</p>
            </div>
            <div>
              <h3 className="text-xs font-bold text-[var(--text-main)]">Typical degrees &amp; routes</h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{career.degreePaths.join(" · ")}</p>
            </div>
          </Panel>

          <Panel>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[var(--text-main)]">Step-by-step roadmap</h2>
              <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-0.5">
                <button
                  type="button"
                  onClick={() => setTab("school12")}
                  className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer ${
                    tab === "school12" ? "bg-[var(--bg-card)] text-[var(--text-main)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  From Class 12
                </button>
                <button
                  type="button"
                  onClick={() => setTab("undergrad")}
                  className={`rounded-md px-3 py-1 text-xs font-semibold cursor-pointer ${
                    tab === "undergrad" ? "bg-[var(--bg-card)] text-[var(--text-main)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  From Undergrad
                </button>
              </div>
            </div>

            <ol className="divide-y divide-[var(--border-subtle)]">
              {activeSteps.map((step, i) => {
                const key = tab === "school12" ? i : i + 100;
                const checked = doneSteps.includes(key);
                return (
                  <li key={step} className="py-3">
                    <button
                      type="button"
                      onClick={() => toggleRoadmapStep(career.id, key)}
                      className="flex w-full items-start gap-3 text-left text-sm cursor-pointer"
                    >
                      {checked ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-safe)]" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                      )}
                      <span className={checked ? "text-[var(--text-muted)] line-through" : "text-[var(--text-main)]"}>
                        {step}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </Panel>
        </div>

        <Panel className="h-fit lg:col-span-5">
          <h2 className="mb-4 text-lg font-bold text-[var(--text-main)]">Core skills &amp; free resources</h2>
          <ul className="divide-y divide-[var(--border-subtle)]">
            {career.skills.map((skill) => (
              <li key={skill} className="py-3 first:pt-0 last:pb-0">
                <div className="text-sm font-semibold text-[var(--text-main)]">{skill}</div>
                <LearningResourceLinks skill={skill} />
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
            <Link to="/skills-plan" className={`${btnPrimary} flex-1 text-xs`}>Open Skills Plan</Link>
            <Link to="/resume" className={`${btnSecondary} flex-1 text-xs`}>Check Resume Fit</Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}
