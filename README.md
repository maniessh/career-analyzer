# CareerAnalyzer

Evidence-backed career guidance and college admission platform for **Class 12 / Post-School students** and **Undergraduates** (Tamil Nadu + National India first, with a state-agnostic cutoff schema ready for all Indian states).

Built with **React 18 + TypeScript + Vite 5 + Tailwind CSS v4 + Firebase (Auth, Firestore, Hosting)**.

## Key Features

### Class 12 / Post-School Track
- **5-Dimensional Assessment** (Orientation, Interest/RIASEC, Work Style, Motivators, Timed Mini-Aptitude) with **Pause & Save Later** and optional **+25% extra time** accessibility mode.
- **Printable 5D Career Report** with Top 3 Primary + 2 Backup career matches and transparent explanations.
- **Cutoff Calculator & Multi-Exam College Predictor** — TNEA (`/200 = Maths + Physics/2 + Chemistry/2`), JEE Main percentile, NEET-UG score, CLAT rank, and CUET-UG percentile with **Safe / Target / Reach** bucketing.
- **4-College Side-by-Side ROI Comparison Matrix** — NIRF 2025 rank/band, tuition bands, average packages, estimated ROI, accepted exams, and official source links.
- **Unified Admission Tracker** — reorderable counselling choice-filling order, application pipeline, document vault checklist (no sensitive file uploads), and mentor callback request queue.
- **Scholarship Eligibility Matcher** — checks Pudhumai Penn, Tamizh Pudhalvan, First Graduate, 7.5% quota, Post-Matric, NSP, AICTE Pragati/Saksham, INSPIRE, and more.

### Undergraduate Track
- **Degree-to-Role & Pivot Mapper** across Engineering, Science, Commerce, Humanities, Design, Law, and Healthcare degrees.
- **ATS Resume Analyzer (PDF / DOCX / TXT)** — 100% browser-local parsing, 7-category rubric, missing target keywords, and honest before/after rewrite templates.
- **Skills Plan & Proof Portfolio Log** — track core skills alongside projects, internships, certificates, and competitions with free resource links (NPTEL, Naan Mudhalvan, Spoken Tutorial, freeCodeCamp).
- **Placement Readiness Checklist & Year-by-Year Guide**.
- **PG & Govt Exam Calendar** (GATE, CAT, TANCET, UPSC, SSC, IBPS, GRE, IELTS) with one-click **`.ics` calendar export**.

### Accessibility, Trust & Admin
- Light / Dark theme, **Atkinson Hyperlegible** readable font toggle, high-contrast borders, and keyboard focus rings.
- Every catalog record carries `sourceUrl`, `academicYear`, and `verificationStatus` (`verified` vs. `indicative`).
- **Admin Console (`/admin`)** with idempotent starter seeding, **CSV / JSON bulk importer**, and mentor callback queue triage.
- **Phase-2 AI Career Copilot**: planned only — see [docs/ai-copilot-plan.md](./docs/ai-copilot-plan.md) and [docs/product-and-architecture-plan.md](./docs/product-and-architecture-plan.md).

## Local Development

```bash
cp .env.example .env   # Fill in Firebase web-app keys + VITE_ADMIN_EMAIL=v.maniessh@gmail.com
npm install
npm run dev
```

## Build & Verify

```bash
npx tsc --noEmit
npm run build
```

## Seeding Firestore

Option A (easiest): sign in as the configured admin at `/admin` and click the **Seed** buttons (idempotent merge).  
Option B (CLI): use `scripts/seedFirestore.mjs` with `GOOGLE_APPLICATION_CREDENTIALS` set to a service account key.

## Deployment

Hosted on **Firebase Hosting** (`firebase.json` + `firestore.rules` + `firestore.indexes.json`). Deploy only after review with `firebase deploy`.
