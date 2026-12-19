import { useState, useEffect } from "react";
import { Link, useNavigate, useParams, Navigate } from "react-router-dom";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { collection, addDoc } from "firebase/firestore";
import {
  Compass, Target, Map, Building2, BookOpen, Wrench, FileText, GitCompare,
  ArrowRight, ArrowLeft, Printer, Bookmark, BookmarkCheck, CheckCircle2,
  Trash2, ExternalLink, Search, Layers
} from "lucide-react";
import { auth, db, google, ADMIN } from "./firebase";
import { useApp } from "./ctx";
import { QUESTIONS, TYPES, APT, LIKERT, FREE_LEARNING } from "./data";
import { score, recommend } from "./engine";
import { Card, PageHeader, ProgressBar, LearnLinks, btnPrimary, btnSecondary, inputCls } from "./components";

export function Home() {
  const highlights = [
    { icon: Compass, title: "Interest & aptitude quiz", desc: "RIASEC model, one question per screen. Takes 10 minutes.", to: "/quiz" },
    { icon: FileText, title: "Resume analyzer", desc: "Score your PDF or DOCX resume out of 100 in your browser.", to: "/resume" },
    { icon: Layers, title: "Skills plan", desc: "Foundation, career, and proof-of-skill checklist by year.", to: "/skills-plan" },
    { icon: GitCompare, title: "Compare careers", desc: "Put two careers side by side on pay, demand, and skills.", to: "/compare" },
    { icon: Building2, title: "Tamil Nadu colleges", desc: "Filter starter and admin-added colleges by stream, city, and fees.", to: "/colleges" },
    { icon: BookOpen, title: "Exams & scholarships", desc: "JEE, NEET, CUET, TNEA, CLAT, NID/NIFT, plus free learning.", to: "/exams" },
  ];

  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-7 sm:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1 className="text-3xl font-bold leading-tight text-[var(--text-main)] sm:text-5xl">
              Find a career that fits how you think and work.
            </h1>
            <p className="mt-4 max-w-xl text-base text-[var(--text-muted)] sm:text-lg">
              Free career guidance for Class 11–12 and college students, with a Tamil Nadu focus. Take the quiz without logging in, check your resume, and build a clear skills plan.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/quiz" className={btnPrimary}>
                Start the quiz
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/resume" className={btnSecondary}>
                Analyze my resume
              </Link>
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--bg-page)] p-5 lg:col-span-4">
            <h2 className="text-sm font-bold text-[var(--text-main)]">What you get</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--text-muted)]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <span>Top 5 career matches with plain-language reasons</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <span>Step-by-step roadmaps you can tick off</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <span>100% private in-browser resume scoring</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <span>Print or save your results as a PDF</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Tools to plan your next step</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map(({ icon: Icon, title, desc, to }) => (
            <Link key={to} to={to} className="group block">
              <Card className="h-full transition hover:border-[var(--brand)]">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 text-base font-bold group-hover:text-[var(--brand)]">{title}</h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{desc}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Quiz() {
  const nav = useNavigate();
  const { saveResult } = useApp();
  const [i, setI] = useState(0);
  const [a, setA] = useState({});
  const q = QUESTIONS[i];
  const options = q.o ? q.o : LIKERT;

  const pick = (v) => {
    const n = { ...a, [q.id]: v };
    setA(n);
    if (i + 1 < QUESTIONS.length) setI(i + 1);
    else {
      saveResult(score(n));
      nav("/results");
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const num = Number(e.key);
      if (num >= 1 && num <= options.length) {
        e.preventDefault();
        pick(q.o ? num - 1 : num);
      } else if (e.key === "Backspace" && i > 0) {
        e.preventDefault();
        setI((prev) => prev - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, a, q, options.length]);

  const pct = Math.round(((i + 1) / QUESTIONS.length) * 100);

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        title={`Question ${i + 1} of ${QUESTIONS.length}`}
        sub={q.t ? "Interest section (RIASEC) — press keys 1–5 to answer quickly." : "Skills & aptitude section — press number keys to answer."}
      />

      <div className="mb-5">
        <div className="mb-1.5 flex justify-between text-xs font-semibold text-[var(--text-muted)]">
          <span>{q.t ? "Interests" : "Skills"}</span>
          <span className="tabular-nums">{pct}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
          <div className="h-full rounded-full bg-[var(--brand)] transition-all duration-200" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <Card>
        <p className="mb-5 text-lg font-semibold leading-snug text-[var(--text-main)]">{q.q}</p>
        <div className="grid gap-2.5">
          {options.map((opt, idx) => {
            const val = q.o ? idx : idx + 1;
            const selected = a[q.id] === val;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => pick(val)}
                className={`flex w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition cursor-pointer ${
                  selected
                    ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--brand)] hover:bg-[var(--bg-page)]"
                }`}
              >
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-muted)] text-xs font-bold tabular-nums text-[var(--text-main)]">
                  {idx + 1}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between">
          {i > 0 ? (
            <button type="button" onClick={() => setI(i - 1)} className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
          ) : <span />}
          <span className="text-xs text-[var(--text-muted)]">Keys 1–{options.length} supported</span>
        </div>
      </Card>
    </div>
  );
}

export function Results() {
  const { result, user, careers } = useApp();
  if (!result) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <h1 className="text-xl font-bold">No quiz result yet</h1>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">Complete the 36-question quiz to see your RIASEC profile and top 5 career matches.</p>
        <Link to="/quiz" className={`${btnPrimary} mt-4`}>Start the quiz</Link>
      </Card>
    );
  }

  const recs = recommend(result, careers);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your career matches"
        sub={`Generated on ${new Date(result.date).toLocaleDateString()} from your RIASEC interests and aptitude scores.`}
        action={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => window.print()} className={btnSecondary}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print / Save as PDF
            </button>
            <Link to="/quiz" className={btnPrimary}>Retake quiz</Link>
          </div>
        }
      />

      {!user && (
        <Card className="no-print border-[var(--accent)] bg-[var(--accent-soft)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[var(--text-main)]">
              Log in to save these results to your account and track your roadmap progress.
            </p>
            <Link to="/login" className={btnPrimary}>Save result</Link>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Card>
            <h2 className="mb-4 text-lg font-bold">Six-bar interest profile (RIASEC)</h2>
            {Object.entries(TYPES).map(([k, label]) => (
              <ProgressBar key={k} label={label} value={result.interest[k] || 0} />
            ))}
          </Card>
          <Card>
            <h2 className="mb-4 text-lg font-bold">Aptitude profile</h2>
            {Object.entries(APT).map(([k, label]) => (
              <ProgressBar key={k} label={label} value={result.apt[k] || 0} accent />
            ))}
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <h2 className="text-lg font-bold">Top 5 career matches</h2>
          {recs.map((c, n) => (
            <Card key={c.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold">
                  {n + 1}. {c.title}
                </h3>
                <span className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-sm font-bold tabular-nums text-[var(--brand)]">
                  {c.match}% match
                </span>
              </div>
              <ul className="mt-2.5 list-disc space-y-1 pl-5 text-sm text-[var(--text-muted)]">
                {c.reasons.map((r) => <li key={r}>{r}</li>)}
              </ul>
              <div className="no-print mt-4 flex flex-wrap gap-3">
                <Link to={`/careers/${c.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] hover:underline">
                  View roadmap & skills
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Careers() {
  const { careers } = useApp();
  const [query, setQuery] = useState("");
  const [cluster, setCluster] = useState("All");
  const clusters = ["All", ...new Set(careers.map((c) => c.cluster).filter(Boolean))];

  const filtered = careers.filter((c) => {
    const matchesCluster = cluster === "All" || c.cluster === cluster;
    const matchesQuery = !query.trim() || c.title.toLowerCase().includes(query.toLowerCase());
    return matchesCluster && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Explore careers"
        sub="Open any career to check salary range, daily work, required skills, and a step-by-step roadmap."
        action={<Link to="/compare" className={btnSecondary}>Compare two careers</Link>}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          <input
            className={`${inputCls} pl-10`}
            placeholder="Search careers (e.g. Software, Doctor, Designer)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select aria-label="Filter by cluster" className={inputCls} value={cluster} onChange={(e) => setCluster(e.target.value)}>
          {clusters.map((cl) => <option key={cl}>{cl}</option>)}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => (
          <Link key={c.id} to={`/careers/${c.id}`} className="group block">
            <Card className="h-full transition hover:border-[var(--brand)]">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-muted)]">
                  {c.cluster || "Career"}
                </span>
                <span className="text-xs font-semibold text-[var(--brand)]">{c.demand} demand</span>
              </div>
              <h2 className="mt-3 text-lg font-bold group-hover:text-[var(--brand)]">{c.title}</h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{c.salary}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function CareerDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user, bookmarks, toggleBookmark, progress, setProgress, careers } = useApp();
  const c = careers.find((x) => x.id === id);
  if (!c) return <Card><p>Career not found.</p></Card>;

  const done = progress[id] || [];
  const tick = (idx) => {
    if (!user) return nav("/login");
    setProgress(id, done.includes(idx) ? done.filter((x) => x !== idx) : [...done, idx]);
  };
  const saved = bookmarks.includes(id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={c.title}
        sub={`${c.cluster || "Career"} · Interest codes: ${c.codes || "—"}`}
        action={
          <button type="button" className={saved ? btnPrimary : btnSecondary} onClick={() => (user ? toggleBookmark(id) : nav("/login"))}>
            {saved ? <BookmarkCheck className="h-4 w-4" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
            {saved ? "Saved" : "Save career"}
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">Salary range</h2>
          <p className="mt-1.5 text-sm font-semibold">{c.salary}</p>
        </Card>
        <Card>
          <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">Market demand</h2>
          <p className="mt-1.5 text-sm font-semibold">{c.demand}</p>
        </Card>
        <Card>
          <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">A day at work</h2>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">{c.daily}</p>
        </Card>
        <Card>
          <h2 className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">Future scope</h2>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">{c.future}</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Card>
            <h2 className="mb-3 text-lg font-bold">Required skills</h2>
            <div className="mb-4 flex flex-wrap gap-2">
              {(c.skills || []).map((s) => (
                <span key={s} className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand)]">
                  {s}
                </span>
              ))}
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {(c.skills || []).map((s) => (
                <div key={s} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="text-sm font-semibold">{s}</div>
                  <LearnLinks skill={s} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card>
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Roadmap</h2>
              <span className="text-sm font-semibold tabular-nums text-[var(--brand)]">
                {done.length}/{c.roadmap?.length || 0} steps done
              </span>
            </div>
            <ol className="relative space-y-4 border-l-2 border-[var(--border-subtle)] pl-6">
              {(c.roadmap || []).map((step, idx) => {
                const checked = done.includes(idx);
                return (
                  <li key={idx} className="relative">
                    <span className={`absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 ${
                      checked ? "border-[var(--brand)] bg-[var(--brand)]" : "border-[var(--brand)] bg-[var(--bg-card)]"
                    }`} />
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-subtle)] p-3 transition hover:border-[var(--brand)]">
                      <input type="checkbox" checked={checked} onChange={() => tick(idx)} className="mt-1 h-4 w-4 accent-[var(--brand)]" />
                      <span className={`text-sm ${checked ? "line-through text-[var(--text-muted)]" : "text-[var(--text-main)]"}`}>
                        <strong className="font-semibold">Step {idx + 1}.</strong> {step}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ol>
            {!user && (
              <p className="mt-4 text-xs text-[var(--text-muted)]">
                Log in to tick off roadmap steps and save your progress.
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

export function Dashboard() {
  const { user, result, history, bookmarks, progress, profile, savedResumes, careers, deleteAccount } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [delErr, setDelErr] = useState("");

  if (user === undefined) return <p className="text-sm text-[var(--text-muted)]">Loading...</p>;
  if (!user) return <Navigate to="/login" />;

  const top = result ? recommend(result, careers) : [];
  const target = careers.find((c) => c.id === profile?.targetCareer);

  const handleDelete = async () => {
    setDelErr("");
    try {
      await deleteAccount();
    } catch (e) {
      setDelErr("For security, please log out and log in again before deleting your account.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your dashboard"
        sub={`${user.email} · ${profile?.stage || "Student"}${target ? ` · Target: ${target.title}` : ""}`}
        action={<Link to="/profile" className={btnSecondary}>Edit profile</Link>}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold">Latest quiz matches</h2>
              <Link to="/quiz" className="text-sm font-semibold text-[var(--brand)] hover:underline">
                {result ? "Retake quiz" : "Take quiz"}
              </Link>
            </div>
            {result ? (
              <div className="divide-y divide-[var(--border-subtle)]">
                {top.map((c) => (
                  <Link key={c.id} to={`/careers/${c.id}`} className="flex items-center justify-between py-2.5 text-sm hover:text-[var(--brand)]">
                    <span className="font-medium">{c.title}</span>
                    <span className="font-bold tabular-nums text-[var(--brand)]">{c.match}%</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">No quiz taken yet. Start the quiz to see your top 5 matches.</p>
            )}
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-bold">Roadmap progress</h2>
            {Object.keys(progress).length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">Open any career and tick off roadmap steps to see your completion % here.</p>
            ) : (
              Object.entries(progress).map(([id, arr]) => {
                const c = careers.find((x) => x.id === id);
                if (!c || !c.roadmap?.length) return null;
                const pct = Math.round((arr.length / c.roadmap.length) * 100);
                return <ProgressBar key={id} label={c.title} value={pct} />;
              })
            )}
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-bold">Quiz result history</h2>
            {history.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">Your completed quiz attempts will appear here.</p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {history.map((h, idx) => {
                  const best = recommend(h, careers)[0];
                  return (
                    <div key={h.date + idx} className="flex items-center justify-between py-2.5 text-sm">
                      <span>{new Date(h.date).toLocaleDateString()} — Top match: <strong>{best?.title || "—"}</strong></span>
                      <span className="tabular-nums font-semibold text-[var(--brand)]">{best?.match || 0}%</span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card>
            <h2 className="mb-3 text-lg font-bold">Saved careers</h2>
            {bookmarks.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">None yet. Open any career and click Save career.</p>
            ) : (
              <div className="space-y-2">
                {bookmarks.map((id) => {
                  const c = careers.find((x) => x.id === id);
                  return c ? (
                    <Link key={id} to={`/careers/${id}`} className="block rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5 text-sm font-semibold hover:border-[var(--brand)]">
                      {c.title}
                    </Link>
                  ) : null;
                })}
              </div>
            )}
          </Card>

          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold">Saved resume checks</h2>
              <Link to="/resume" className="text-sm font-semibold text-[var(--brand)] hover:underline">New check</Link>
            </div>
            {savedResumes.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No saved resume summaries yet.</p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {savedResumes.map((r, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 text-sm">
                    <span>{r.careerTitle} ({new Date(r.date).toLocaleDateString()})</span>
                    <span className="font-bold tabular-nums text-[var(--brand)]">{r.totalScore}/100</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="border-red-200 dark:border-red-900/50">
            <h2 className="text-base font-bold text-red-700 dark:text-red-400">Account deletion</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Permanently delete your account, saved results, and progress.
            </p>
            {delErr && <p className="mt-2 text-xs font-medium text-red-600">{delErr}</p>}
            {!confirmDelete ? (
              <button type="button" onClick={() => setConfirmDelete(true)} className={`${btnSecondary} mt-3 border-red-300 text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-400`}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete account
              </button>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={handleDelete} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 cursor-pointer">
                  Yes, delete permanently
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className={btnSecondary}>
                  Cancel
                </button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

export function Exams() {
  const { exams } = useApp();
  return (
    <div className="space-y-6">
      <PageHeader title="Entrance exam guide" sub="Dates change every year—always confirm on the official website." />
      <div className="space-y-3">
        {exams.map((e) => (
          <Card key={e.name}>
            <details>
              <summary className="cursor-pointer font-display text-base font-bold">
                {e.name} <span className="font-sans text-sm font-normal text-[var(--text-muted)]">— {e.for}</span>
              </summary>
              <div className="mt-3 space-y-1.5 text-sm text-[var(--text-muted)]">
                <p><strong className="text-[var(--text-main)]">Eligibility:</strong> {e.eligibility}</p>
                <p><strong className="text-[var(--text-main)]">Pattern:</strong> {e.pattern}</p>
                <p><strong className="text-[var(--text-main)]">Syllabus:</strong> {e.syllabus}</p>
                <p><strong className="text-[var(--text-main)]">Usual dates:</strong> {e.dates}</p>
                <a className="inline-flex items-center gap-1 pt-1 font-semibold text-[var(--brand)] hover:underline" href={e.url} target="_blank" rel="noreferrer">
                  Official website <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </details>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function Colleges() {
  const { colleges } = useApp();
  const [stream, setStream] = useState("All");
  const [city, setCity] = useState("All");
  const [fee, setFee] = useState(300000);

  const streams = ["All", ...new Set(colleges.map((c) => c.stream))];
  const cities = ["All", ...new Set(colleges.map((c) => c.city))];
  const list = colleges.filter((c) => (stream === "All" || c.stream === stream) && (city === "All" || c.city === city) && Number(c.fees) <= fee);

  return (
    <div className="space-y-6">
      <PageHeader title="College finder (Tamil Nadu)" sub="Fees are approximate yearly tuition—verify directly with the college." />
      <Card>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="col-stream" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">Stream</label>
            <select id="col-stream" className={inputCls} value={stream} onChange={(e) => setStream(e.target.value)}>
              {streams.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="col-city" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">City</label>
            <select id="col-city" className={inputCls} value={city} onChange={(e) => setCity(e.target.value)}>
              {cities.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="col-fee" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Max yearly fees: ₹{fee.toLocaleString("en-IN")}
            </label>
            <input id="col-fee" type="range" min="10000" max="300000" step="10000" value={fee} onChange={(e) => setFee(+e.target.value)} className="mt-2 w-full accent-[var(--brand)]" />
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((c, idx) => (
          <Card key={`${c.name}-${idx}`}>
            <h2 className="text-base font-bold">{c.name}</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">{c.city} · {c.stream}</p>
            <p className="mt-2 text-sm">Admission: <span className="font-medium">{c.exam}</span></p>
            <p className="text-sm tabular-nums">Approx. ₹{Number(c.fees).toLocaleString("en-IN")} / year</p>
          </Card>
        ))}
        {list.length === 0 && <Card><p className="text-sm text-[var(--text-muted)]">No colleges match these filters.</p></Card>}
      </div>
    </div>
  );
}

export function SkillGap() {
  const { careers, profile } = useApp();
  const [id, setId] = useState(profile?.targetCareer || careers[0]?.id || "software");
  const [have, setHave] = useState([]);
  const c = careers.find((x) => x.id === id) || careers[0];
  const skills = c?.skills || [];
  const missing = skills.filter((s) => !have.includes(s));
  const pct = skills.length ? Math.round(((skills.length - missing.length) / skills.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skill gap analyzer"
        sub="Pick a target career and tick the skills you already have."
        action={<Link to="/skills-plan" className={btnSecondary}>Open full skills plan</Link>}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-5">
          <div>
            <label htmlFor="sg-career" className="mb-1.5 block text-sm font-semibold">Target career</label>
            <select id="sg-career" className={inputCls} value={id} onChange={(e) => { setId(e.target.value); setHave([]); }}>
              {careers.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            {skills.map((s) => (
              <label key={s} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-[var(--bg-muted)]">
                <input type="checkbox" checked={have.includes(s)} onChange={() => setHave(have.includes(s) ? have.filter((x) => x !== s) : [...have, s])} className="h-4 w-4 accent-[var(--brand)]" />
                <span>{s}</span>
              </label>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <ProgressBar label="Career readiness" value={pct} />
          <h2 className="mt-5 mb-3 text-lg font-bold">
            {missing.length ? "Skills to learn next" : "You have every listed skill for this career"}
          </h2>
          <div className="divide-y divide-[var(--border-subtle)]">
            {missing.map((s) => (
              <div key={s} className="py-3 first:pt-0 last:pb-0">
                <div className="text-sm font-semibold">{s}</div>
                <LearnLinks skill={s} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function Scholarships() {
  const { scholarships } = useApp();
  return (
    <div className="space-y-8">
      <PageHeader title="Scholarships, internships & free learning" sub="Verify current dates and eligibility on the official portals." />

      <section>
        <h2 className="mb-4 text-xl font-bold">Scholarships & internships</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {scholarships.map((s, idx) => (
            <Card key={`${s.name}-${idx}`}>
              <h3 className="font-bold">{s.name}</h3>
              <p className="mt-1 text-sm">{s.who}</p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{s.note}</p>
              <a className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--brand)] hover:underline" href={s.url} target="_blank" rel="noreferrer">
                Open portal <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Free learning platforms</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FREE_LEARNING.map((item) => (
            <Card key={item.name}>
              <h3 className="font-bold">{item.name}</h3>
              <p className="mt-1 text-xs font-semibold text-[var(--brand)]">{item.topic}</p>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">{item.note}</p>
              <a className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--brand)] hover:underline" href={item.url} target="_blank" rel="noreferrer">
                Start learning <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Login() {
  const nav = useNavigate();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  const go = async (fn) => {
    setErr("");
    try {
      await fn();
      nav("/dashboard");
    } catch (e) {
      setErr(e.message.replace("Firebase: ", ""));
    }
  };

  return (
    <div className="mx-auto max-w-sm">
      <PageHeader title={mode === "login" ? "Log in" : "Create account"} sub="Save your quiz results, resume checks, and roadmap progress." />
      <Card className="space-y-3.5">
        <div>
          <label htmlFor="auth-email" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">Email</label>
          <input id="auth-email" className={inputCls} type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="auth-pw" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">Password</label>
          <input id="auth-pw" className={inputCls} type="password" placeholder="Min 6 characters" value={pw} onChange={(e) => setPw(e.target.value)} />
        </div>
        {err && <p className="text-xs font-medium text-red-600 dark:text-red-400">{err}</p>}
        <button
          type="button"
          className={`${btnPrimary} w-full`}
          onClick={() => go(() => (mode === "login" ? signInWithEmailAndPassword(auth, email, pw) : createUserWithEmailAndPassword(auth, email, pw)))}
        >
          {mode === "login" ? "Log in" : "Create account"}
        </button>
        <button type="button" className={`${btnSecondary} w-full`} onClick={() => go(() => signInWithPopup(auth, google))}>
          Continue with Google
        </button>
        <button type="button" className="w-full text-center text-sm font-medium text-[var(--brand)] hover:underline cursor-pointer" onClick={() => setMode(mode === "login" ? "signup" : "login")}>
          {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
        </button>
      </Card>
    </div>
  );
}

export function Admin() {
  const { user, refreshCatalogues } = useApp();
  const [tab, setTab] = useState("colleges");
  const [msg, setMsg] = useState("");

  const [college, setCollege] = useState({ name: "", city: "", stream: "", exam: "", fees: "" });
  const [career, setCareer] = useState({ id: "", title: "", cluster: "Technology", codes: "IRC", salary: "", demand: "High", daily: "", future: "", skills: "", roadmap: "" });
  const [exam, setExam] = useState({ name: "", for: "", eligibility: "", pattern: "", syllabus: "", dates: "", url: "" });
  const [scholarship, setScholarship] = useState({ name: "", who: "", note: "", url: "" });

  if (user === undefined) return <p className="text-sm text-[var(--text-muted)]">Loading...</p>;
  if (!user || user.email !== ADMIN) {
    return <Card className="mx-auto max-w-md"><p className="text-sm">Admin access only. Log in with the configured admin Google account.</p></Card>;
  }

  const saveDoc = async (col, payload, reset) => {
    setMsg("");
    try {
      await addDoc(collection(db, col), payload);
      await refreshCatalogues();
      reset();
      setMsg(`Added to ${col} successfully.`);
    } catch (e) {
      setMsg("Error: " + e.message);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageHeader title="Admin panel" sub="Add careers, colleges, exams, or scholarships without editing code." />

      <div className="flex flex-wrap gap-2">
        {[["colleges", "Colleges"], ["careers", "Careers"], ["exams", "Exams"], ["scholarships", "Scholarships"]].map(([k, label]) => (
          <button key={k} type="button" onClick={() => { setTab(k); setMsg(""); }} className={tab === k ? btnPrimary : btnSecondary}>
            {label}
          </button>
        ))}
      </div>

      {tab === "colleges" && (
        <Card className="space-y-3">
          <h2 className="font-bold">Add a college</h2>
          {[["name", "College name"], ["city", "City"], ["stream", "Stream (e.g. Engineering)"], ["exam", "Admission exam"], ["fees", "Yearly fees in ₹ (number)"]].map(([k, ph]) => (
            <input key={k} className={inputCls} placeholder={ph} value={college[k]} onChange={(e) => setCollege({ ...college, [k]: e.target.value })} />
          ))}
          <button type="button" className={btnPrimary} disabled={!college.name || !college.fees}
            onClick={() => saveDoc("colleges", { ...college, fees: Number(college.fees) }, () => setCollege({ name: "", city: "", stream: "", exam: "", fees: "" }))}>
            Add college
          </button>
        </Card>
      )}

      {tab === "careers" && (
        <Card className="space-y-3">
          <h2 className="font-bold">Add a career</h2>
          <input className={inputCls} placeholder="ID (e.g. cloud-engineer)" value={career.id} onChange={(e) => setCareer({ ...career, id: e.target.value })} />
          <input className={inputCls} placeholder="Title (e.g. Cloud Engineer)" value={career.title} onChange={(e) => setCareer({ ...career, title: e.target.value })} />
          <input className={inputCls} placeholder="Cluster (Technology, Healthcare, Commerce, etc.)" value={career.cluster} onChange={(e) => setCareer({ ...career, cluster: e.target.value })} />
          <input className={inputCls} placeholder="3-letter RIASEC code (e.g. IRC)" value={career.codes} onChange={(e) => setCareer({ ...career, codes: e.target.value.toUpperCase() })} />
          <input className={inputCls} placeholder="Salary range" value={career.salary} onChange={(e) => setCareer({ ...career, salary: e.target.value })} />
          <input className={inputCls} placeholder="Demand (e.g. High)" value={career.demand} onChange={(e) => setCareer({ ...career, demand: e.target.value })} />
          <input className={inputCls} placeholder="A day at work" value={career.daily} onChange={(e) => setCareer({ ...career, daily: e.target.value })} />
          <input className={inputCls} placeholder="Future scope" value={career.future} onChange={(e) => setCareer({ ...career, future: e.target.value })} />
          <input className={inputCls} placeholder="Skills (comma-separated)" value={career.skills} onChange={(e) => setCareer({ ...career, skills: e.target.value })} />
          <textarea rows={3} className={inputCls} placeholder="Roadmap steps (one per line)" value={career.roadmap} onChange={(e) => setCareer({ ...career, roadmap: e.target.value })} />
          <button type="button" className={btnPrimary} disabled={!career.id || !career.title}
            onClick={() => saveDoc("careers", {
              ...career,
              apt: { logic: 2, numbers: 2, comm: 1 },
              skills: career.skills.split(",").map((s) => s.trim()).filter(Boolean),
              roadmap: career.roadmap.split("\n").map((s) => s.trim()).filter(Boolean),
            }, () => setCareer({ id: "", title: "", cluster: "Technology", codes: "IRC", salary: "", demand: "High", daily: "", future: "", skills: "", roadmap: "" }))}>
            Add career
          </button>
        </Card>
      )}

      {tab === "exams" && (
        <Card className="space-y-3">
          <h2 className="font-bold">Add an entrance exam</h2>
          {[["name", "Exam name"], ["for", "Courses / colleges"], ["eligibility", "Eligibility"], ["pattern", "Exam pattern"], ["syllabus", "Syllabus"], ["dates", "Usual dates"], ["url", "Official URL"]].map(([k, ph]) => (
            <input key={k} className={inputCls} placeholder={ph} value={exam[k]} onChange={(e) => setExam({ ...exam, [k]: e.target.value })} />
          ))}
          <button type="button" className={btnPrimary} disabled={!exam.name || !exam.url}
            onClick={() => saveDoc("exams", exam, () => setExam({ name: "", for: "", eligibility: "", pattern: "", syllabus: "", dates: "", url: "" }))}>
            Add exam
          </button>
        </Card>
      )}

      {tab === "scholarships" && (
        <Card className="space-y-3">
          <h2 className="font-bold">Add a scholarship or internship</h2>
          {[["name", "Name"], ["who", "Who can apply"], ["note", "Short note"], ["url", "Official URL"]].map(([k, ph]) => (
            <input key={k} className={inputCls} placeholder={ph} value={scholarship[k]} onChange={(e) => setScholarship({ ...scholarship, [k]: e.target.value })} />
          ))}
          <button type="button" className={btnPrimary} disabled={!scholarship.name || !scholarship.url}
            onClick={() => saveDoc("scholarships", scholarship, () => setScholarship({ name: "", who: "", note: "", url: "" }))}>
            Add scholarship
          </button>
        </Card>
      )}

      {msg && <p className="text-sm font-medium text-[var(--brand)]">{msg}</p>}
    </div>
  );
}
