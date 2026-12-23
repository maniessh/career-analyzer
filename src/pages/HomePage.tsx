import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  GraduationCap,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "../ctx";
import { calculateTneaCutoff } from "../engines/cutoffEngine";
import { btnPrimary, btnSecondary, inputCls } from "../components/UI";

export function HomePage() {
  const { setTrack, careers, colleges, exams, scholarships } = useApp();
  const navigate = useNavigate();

  // Live micro-calculator in hero — immediately useful, zero signup wall
  const [maths, setMaths] = useState("94");
  const [physics, setPhysics] = useState("90");
  const [chemistry, setChemistry] = useState("88");
  const liveCutoff = calculateTneaCutoff(Number(maths), Number(physics), Number(chemistry));

  const chooseTrack = (track: "school12" | "undergrad", dest: string) => {
    setTrack(track);
    navigate(dest);
  };

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero — Editorial Swiss split */}
      <section className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-[var(--text-main)] sm:text-5xl">
            Clear career &amp; college decisions, backed by real numbers.
          </h1>
          <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
            One calm, ad-free workspace for Class 12 students choosing their degree and
            undergraduates planning placements, pivots, or higher studies across Tamil Nadu
            and India.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => chooseTrack("school12", "/onboarding?track=school12")}
              className={btnPrimary}
            >
              Start Class 12 Plan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => chooseTrack("undergrad", "/onboarding?track=undergrad")}
              className={btnSecondary}
            >
              Start Undergrad Plan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-4">
            <div>
              <dt className="text-xs font-medium text-[var(--text-muted)]">Careers mapped</dt>
              <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-main)]">
                {careers.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--text-muted)]">TN + National colleges</dt>
              <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-main)]">
                {colleges.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--text-muted)]">UG &amp; PG exams</dt>
              <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-main)]">
                {exams.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--text-muted)]">Scholarships</dt>
              <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--text-main)]">
                {scholarships.length}
              </dd>
            </div>
          </dl>
        </div>

        {/* Interactive TNEA Quick Estimator — genuine utility above the fold */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
            <div className="flex items-center gap-2">
              <Calculator className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Quick TNEA Cutoff Estimator
              </h2>
            </div>
            <span className="shrink-0 whitespace-nowrap text-xs font-medium text-[var(--text-muted)]">Out of 200</span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="hero-m" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Maths
              </label>
              <input
                id="hero-m"
                type="number"
                min={0}
                max={100}
                value={maths}
                onChange={(e) => setMaths(e.target.value)}
                className={`${inputCls} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="hero-p" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Physics
              </label>
              <input
                id="hero-p"
                type="number"
                min={0}
                max={100}
                value={physics}
                onChange={(e) => setPhysics(e.target.value)}
                className={`${inputCls} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="hero-c" className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Chemistry
              </label>
              <input
                id="hero-c"
                type="number"
                min={0}
                max={100}
                value={chemistry}
                onChange={(e) => setChemistry(e.target.value)}
                className={`${inputCls} tabular-nums`}
              />
            </div>
          </div>

          <div className="mt-5 flex items-baseline justify-between rounded-xl bg-[var(--bg-muted)] px-4 py-3.5">
            <div>
              <div className="text-xs font-medium text-[var(--text-muted)]">
                Maths + Physics/2 + Chemistry/2
              </div>
              <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Also supports JEE Main, NEET, CLAT &amp; CUET
              </div>
            </div>
            <div className="font-display text-3xl font-bold tabular-nums text-[var(--brand)]">
              {liveCutoff}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/cutoff-predictor?exam=tnea&m=${maths}&p=${physics}&c=${chemistry}`)}
            className={`${btnPrimary} mt-4 w-full`}
          >
            See Safe, Target &amp; Reach colleges
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <p className="mt-3 text-xs text-[var(--text-muted)]">
            No sign-in or phone number required. Free guest workspace with optional Google sync.
          </p>
        </div>
      </section>

      {/* Dual-Track Split — Equal Weight */}
      <section className="grid gap-8 border-t border-[var(--border-subtle)] pt-12 md:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 text-[var(--brand)]">
            <Compass className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-[var(--text-main)]">Class 12 &amp; Post-School</h2>
          </div>
          <p className="max-w-[54ch] text-sm text-[var(--text-muted)]">
            Go beyond guesswork across Engineering, Medicine, Allied Health, Commerce, Law,
            Design, Sciences, Humanities, and emerging fields.
          </p>
          <ul className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
            {[
              ["5-Dimensional career assessment (pausable, printable PDF)", "/assessment"],
              ["TNEA, JEE Main, NEET, CLAT & CUET Safe/Target/Reach predictor", "/cutoff-predictor"],
              ["4-college side-by-side ROI, fees, NIRF 2025 & cutoff matrix", "/compare"],
              ["Scholarship matcher (Pudhumai Penn, Tamizh Pudhalvan, NSP)", "/scholarships"],
              ["Reorderable choice-filling order & document vault checklist", "/tracker"],
            ].map(([label, to]) => (
              <li key={to}>
                <Link
                  to={to}
                  className="flex items-center justify-between gap-3 py-3 text-[var(--text-main)] transition hover:text-[var(--brand)]"
                >
                  <span className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                    {label}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2.5 text-[var(--brand)]">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-[var(--text-main)]">Undergraduates</h2>
          </div>
          <p className="max-w-[54ch] text-sm text-[var(--text-muted)]">
            Turn your degree into employable proof, spot resume gaps honestly, or map a clear
            transition to GATE, CAT, UPSC, GRE, or industry pivots.
          </p>
          <ul className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-sm">
            {[
              ["Degree & branch → target role pivot mapper", "/undergrad"],
              ["ATS Resume Analyzer (PDF / DOCX) with honest bullet fixes", "/resume"],
              ["Skill-gap tracker & proof portfolio log (GitHub / internships)", "/skills-plan"],
              ["PG & Govt exam hub (GATE, CAT, TANCET, UPSC, SSC, GRE)", "/exams"],
              ["Placement readiness checklist & mentor callback queue", "/tracker"],
            ].map(([label, to]) => (
              <li key={to}>
                <Link
                  to={to}
                  className="flex items-center justify-between gap-3 py-3 text-[var(--text-main)] transition hover:text-[var(--brand)]"
                >
                  <span className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                    {label}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Guided Workflow Strip — hairline editorial layout (no card-box clutter) */}
      <section className="border-t border-[var(--border-subtle)] pt-12">
        <h2 className="text-2xl font-bold text-[var(--text-main)]">
          One structured path from confusion to a concrete plan
        </h2>
        <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Compass, title: "Assess clearly", text: "Pause-and-resume 5D profile across orientation, interests, work style, motivators, and mini-aptitude." },
            { icon: Layers, title: "Compare honestly", text: "Evaluate tuition, median placements, estimated ROI, and indicative closing bands side by side." },
            { icon: ClipboardCheck, title: "Track every step", text: "Maintain one document vault, counselling choice order, and .ics exam calendar reminders." },
            { icon: FileText, title: "Build proof", text: "Log projects, internships, certificates, and verified ATS resume scores that carry into UG." },
          ].map((item) => (
            <div key={item.title} className="space-y-2">
              <item.icon className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
              <h3 className="text-base font-semibold text-[var(--text-main)]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Data Transparency Callout */}
      <section className="flex flex-col gap-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-2xl space-y-2">
          <div className="flex items-center gap-2 text-[var(--brand)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[var(--text-main)]">
              Transparent sources. Zero sponsored rankings.
            </h2>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Every college, exam, scholarship, and cutoff row carries an explicit badge showing
            whether it links to an official portal (NIRF, TNEA, JoSAA, MCC, NSP, NTA) or an
            indicative historical band. No ad popups and no surprise lead calls.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link to="/assessment" className={btnPrimary}>
            Take 5D Assessment
          </Link>
          <Link to="/colleges" className={btnSecondary}>
            Browse {colleges.length} colleges
          </Link>
        </div>
      </section>
    </div>
  );
}
