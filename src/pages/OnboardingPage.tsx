import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Compass, GraduationCap } from "lucide-react";
import { useApp } from "../ctx";
import { DEGREE_PIVOTS } from "../data";
import { calculateTneaCutoff } from "../engines/cutoffEngine";
import { btnPrimary, btnSecondary, inputCls, labelCls, PageHeader, Panel } from "../components/UI";
import type { StudentTrack } from "../types/domain";

export function OnboardingPage() {
  const { profile, saveProfile, careers } = useApp();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const initialTrack: StudentTrack =
    params.get("track") === "undergrad"
      ? "undergrad"
      : params.get("track") === "school12"
        ? "school12"
        : profile.track;

  const [step, setStep] = useState(0);
  const [track, setTrack] = useState<StudentTrack>(initialTrack);
  const [name, setName] = useState(profile.name || "");
  const [stateCode, setStateCode] = useState(profile.stateCode || "TN");
  // Class 12
  const [board, setBoard] = useState(profile.board || "TN State Board (HSC)");
  const [stream, setStream] = useState(profile.stream || "PCM");
  const [category, setCategory] = useState(profile.category || "OC");
  const [maths, setMaths] = useState(String(profile.maths ?? 90));
  const [physics, setPhysics] = useState(String(profile.physics ?? 86));
  const [chemistry, setChemistry] = useState(String(profile.chemistry ?? 85));
  const [gender, setGender] = useState<"female" | "male" | "other">(profile.gender || "other");
  const [govtSchool, setGovtSchool] = useState(Boolean(profile.govtSchool));
  const [firstGraduate, setFirstGraduate] = useState(Boolean(profile.firstGraduate));
  // UG
  const [degree, setDegree] = useState(profile.degree || DEGREE_PIVOTS[0].degree);
  const [yearOfStudy, setYearOfStudy] = useState(profile.yearOfStudy || "Year 2");
  const [cgpa, setCgpa] = useState(profile.cgpa || "8.0");
  // Goals
  const [targetCareerId, setTargetCareerId] = useState(profile.targetCareerId || "software");
  const [budgetMaxLpa, setBudgetMaxLpa] = useState(String(profile.budgetMaxLpa ?? 2.5));

  const tneaScore = calculateTneaCutoff(Number(maths), Number(physics), Number(chemistry));

  const finish = () => {
    saveProfile({
      name: name.trim(),
      track,
      stateCode,
      board,
      stream,
      category,
      maths: Number(maths) || undefined,
      physics: Number(physics) || undefined,
      chemistry: Number(chemistry) || undefined,
      gender,
      govtSchool,
      firstGraduate,
      degree,
      yearOfStudy,
      cgpa,
      targetCareerId,
      budgetMaxLpa: Number(budgetMaxLpa) || undefined,
      onboardingDone: true,
    });
    navigate(track === "school12" ? "/college-match" : "/undergrad");
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Set up your career profile"
        sub="Your answers personalize cutoff predictions, scholarship matches, and UG roadmaps — saved locally right away and synced when you sign in."
      />

      <div className="mb-6 flex gap-2" aria-label={`Step ${step + 1} of 3`}>
        {["Choose track", "Academic snapshot", "Target & preferences"].map((s, i) => (
          <div key={s} className="flex-1">
            <div
              className={`h-1.5 rounded-full transition ${
                i <= step ? "bg-[var(--brand)]" : "bg-[var(--bg-muted)]"
              }`}
            />
            <div className={`mt-1.5 text-xs font-medium ${i === step ? "text-[var(--text-main)]" : "text-[var(--text-muted)]"}`}>
              {s}
            </div>
          </div>
        ))}
      </div>

      <Panel>
        {step === 0 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-[var(--text-main)]">Where are you right now?</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setTrack("school12")}
                className={`rounded-xl border p-5 text-left transition cursor-pointer ${
                  track === "school12"
                    ? "border-[var(--brand)] bg-[var(--brand-soft)]"
                    : "border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                <Compass className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
                <div className="mt-3 font-display text-base font-bold text-[var(--text-main)]">
                  Class 12 / Post-School
                </div>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Stream &amp; degree choice, TNEA/JEE/NEET/CLAT/CUET cutoffs, college comparison, and scholarships.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setTrack("undergrad")}
                className={`rounded-xl border p-5 text-left transition cursor-pointer ${
                  track === "undergrad"
                    ? "border-[var(--brand)] bg-[var(--brand-soft)]"
                    : "border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                <GraduationCap className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
                <div className="mt-3 font-display text-base font-bold text-[var(--text-main)]">
                  Undergraduate Student
                </div>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Degree-to-role pivots, ATS resume analyzer, proof portfolio, placements, and GATE/CAT/UPSC/GRE.
                </p>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ob-name" className={labelCls}>Your first name (optional)</label>
                <input id="ob-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Priya" className={inputCls} />
              </div>
              <div>
                <label htmlFor="ob-state" className={labelCls}>Home state / region</label>
                <select id="ob-state" value={stateCode} onChange={(e) => setStateCode(e.target.value)} className={inputCls}>
                  <option value="TN">Tamil Nadu</option>
                  <option value="ALL">Other Indian State / National</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 1 && track === "school12" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-main)]">Class 12 academic details</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="ob-board" className={labelCls}>Board</label>
                <select id="ob-board" value={board} onChange={(e) => setBoard(e.target.value)} className={inputCls}>
                  <option>TN State Board (HSC)</option>
                  <option>CBSE</option>
                  <option>ICSE / ISC</option>
                  <option>IB / Cambridge</option>
                </select>
              </div>
              <div>
                <label htmlFor="ob-stream" className={labelCls}>Stream</label>
                <select id="ob-stream" value={stream} onChange={(e) => setStream(e.target.value)} className={inputCls}>
                  <option value="PCM">PCM (Maths/Phy/Chem)</option>
                  <option value="PCB">PCB (Bio/Phy/Chem)</option>
                  <option value="PCMB">PCMB</option>
                  <option value="Commerce">Commerce</option>
                  <option value="Arts">Humanities / Arts</option>
                </select>
              </div>
              <div>
                <label htmlFor="ob-cat" className={labelCls}>Category (for cutoffs)</label>
                <select id="ob-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                  <option>OC</option>
                  <option>BC</option>
                  <option>MBC</option>
                  <option>SC</option>
                  <option>ST</option>
                  <option>General</option>
                  <option>OBC-NCL</option>
                  <option>EWS</option>
                </select>
              </div>
            </div>

            {stream.includes("PCM") && (
              <div className="rounded-xl bg-[var(--bg-muted)] p-4">
                <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
                  <span>Expected / actual PCM marks (out of 100)</span>
                  <span className="tabular-nums text-[var(--brand)]">TNEA Cutoff: {tneaScore} / 200</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input aria-label="Maths mark" type="number" min={0} max={100} value={maths} onChange={(e) => setMaths(e.target.value)} placeholder="Maths" className={`${inputCls} tabular-nums`} />
                  <input aria-label="Physics mark" type="number" min={0} max={100} value={physics} onChange={(e) => setPhysics(e.target.value)} placeholder="Physics" className={`${inputCls} tabular-nums`} />
                  <input aria-label="Chemistry mark" type="number" min={0} max={100} value={chemistry} onChange={(e) => setChemistry(e.target.value)} placeholder="Chemistry" className={`${inputCls} tabular-nums`} />
                </div>
              </div>
            )}

            <div className="grid gap-3 pt-1 sm:grid-cols-3">
              <div>
                <label htmlFor="ob-gender" className={labelCls}>Gender (scholarship filter)</label>
                <select id="ob-gender" value={gender} onChange={(e) => setGender(e.target.value as "female" | "male" | "other")} className={inputCls}>
                  <option value="other">Prefer not to say</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </select>
              </div>
              <label className="flex items-center gap-2 pt-5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
                <input type="checkbox" checked={govtSchool} onChange={(e) => setGovtSchool(e.target.checked)} className="h-4 w-4 accent-[var(--brand)]" />
                TN Govt / Aided school (6–12)
              </label>
              <label className="flex items-center gap-2 pt-5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
                <input type="checkbox" checked={firstGraduate} onChange={(e) => setFirstGraduate(e.target.checked)} className="h-4 w-4 accent-[var(--brand)]" />
                First graduate in family
              </label>
            </div>
          </div>
        )}

        {step === 1 && track === "undergrad" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-main)]">Current undergraduate program</h2>
            <div>
              <label htmlFor="ob-deg" className={labelCls}>Degree &amp; branch</label>
              <select id="ob-deg" value={degree} onChange={(e) => setDegree(e.target.value)} className={inputCls}>
                {DEGREE_PIVOTS.map((d) => (
                  <option key={d.degree} value={d.degree}>{d.degree}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ob-year" className={labelCls}>Current year</label>
                <select id="ob-year" value={yearOfStudy} onChange={(e) => setYearOfStudy(e.target.value)} className={inputCls}>
                  <option>Year 1</option>
                  <option>Year 2</option>
                  <option>Year 3</option>
                  <option>Year 4 / Final</option>
                  <option>Recent Graduate</option>
                </select>
              </div>
              <div>
                <label htmlFor="ob-cgpa" className={labelCls}>CGPA / Percentage (optional)</label>
                <input id="ob-cgpa" value={cgpa} onChange={(e) => setCgpa(e.target.value)} placeholder="e.g., 8.1" className={`${inputCls} tabular-nums`} />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-main)]">Pick a starting career target</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Not sure yet? Leave a provisional target and browse careers or match colleges right away.
            </p>
            <div>
              <label htmlFor="ob-career" className={labelCls}>Target career</label>
              <select id="ob-career" value={targetCareerId} onChange={(e) => setTargetCareerId(e.target.value)} className={inputCls}>
                {careers.map((c) => (
                  <option key={c.id} value={c.id}>{c.title} ({c.cluster})</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ob-budget" className={labelCls}>Comfortable annual tuition budget (₹ Lakhs/year)</label>
              <input
                id="ob-budget"
                type="number"
                step="0.5"
                min="0"
                max="30"
                value={budgetMaxLpa}
                onChange={(e) => setBudgetMaxLpa(e.target.value)}
                className={`${inputCls} tabular-nums`}
              />
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-[var(--border-subtle)] pt-5">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className={btnSecondary}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>

          {step < 2 ? (
            <button type="button" onClick={() => setStep((s) => s + 1)} className={btnPrimary}>
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button type="button" onClick={finish} className={btnPrimary}>
              Save &amp; open workspace
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </Panel>
    </div>
  );
}
