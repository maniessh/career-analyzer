# CareerAnalyzer — Product, Competitive Audit & Architecture Plan

> **Date:** December 2026  
> **Scope:** Complete, dual-track career guidance and college admission platform for **Class 12 / Post-School students** and **Undergraduates** (Tamil Nadu + National India first; state-agnostic schema ready for all Indian states).  
> **Hosting / Backend:** React 18 + TypeScript + Vite 5 + Tailwind CSS v4 on **Firebase Hosting**, **Firebase Auth** (Email/Password + Google), and **Cloud Firestore**.  
> **Payments:** None in v1 (guest-first utility; free account unlocks cloud sync, shortlists, trackers, and mentor requests).  
> **AI Assistant:** Planned only — see [ai-copilot-plan.md](./ai-copilot-plan.md).

---

## 1. Live Audit of the Four Reference Websites

Each reference platform was inspected live (via Playwright accessibility snapshots + domain verification) before designing features or writing code.

| Platform | Observed Strengths Worth Adapting | Anti-Patterns Intentionally Avoided |
|---|---|---|
| **Mindler** (`mindler.com`) | Clear audience segmentation (Class 10–12 vs. College & Graduates); **5-dimensional psychometric assessment** (*Orientation, Interest, Personality, Motivators, Aptitude*); **primary + backup career recommendations**; downloadable sample report concept; roadmap planner; future AI mentor slot (`Orion`/`Nexus` analog → Phase 2). | 10+ stacked alternating marketing blocks, floating chatbot promos, aggressive "Schedule a Call Back" lead capture on every section, locked 34-page PDF paywalls. |
| **Shiksha** (`shiksha.com`) | Prominent **Compare Colleges** scorecard (fees, placement package, NIRF/rank, eligibility, accepted exams); **Exam / College Predictors** keyed on rank/cutoff and category; stream-first browsing tabs; structured exam deadline awareness. | Heavy DoubleClick/Google ad iframes, noisy news-ticker walls, outdated sponsored ranking tags, opaque login walls before viewing baseline data. |
| **MyFutureChoice** (`myfuturechoice.com/in/careers-software/`) | **Progressive carry-over profile** (Class 12 results stay attached as the student enters undergrad); **Pause now, finish later** auto-saved assessment; **Accessibility screen preferences** (readable/dyslexia-friendly font mode, high contrast, colorblind-safe indicators, optional +25% extra time in mini-aptitude); **MyFutureJourney** student portfolio log; **multi-language architecture** ready for Tamil/Hindi. | Pure B2B demo gate with zero open self-serve tools; UK/UCAS-only course focus. |
| **CollegeDekho** (`collegedekho.com`) | Guided **5-step college journey** (*Match → Shortlist → Compare → Apply/Track → Confirm*); **single-profile admission application & document tracker** (CAF-inspired checklist); centralized scholarship & exam discovery; structured expert-callback queue. | Auto-playing hero carousels, "Get Exciting Rewards / Cash-backs" gimmicks, intrusive lead-gen popups, partner-biased degree promos. |

---

## 2. Product Blueprint — Equal Weight for Class 12 & Undergraduates

### A. Unified Entry & Foundations (Both Tracks)
- **Editorial Swiss Design System:** Crisp off-white paper canvas (`#F7F8FA`), Deep Ink (`#101B2D`), Refined Teal (`#0B6B76`), Muted Ochre (`#B87414`), `Bricolage Grotesque` + `Manrope`, `tabular-nums` for cutoffs/fees/ranks/ROI, zero emoji icons (Lucide vector icons only), full Dark Mode, High-Contrast toggle, and Dyslexia-friendly reading mode.
- **Guest-First + Cloud Sync:** Every calculator, assessment, explorer, comparator, and resume analyzer works immediately in `localStorage`. Signing in with **Google** or **Email/Password** syncs everything to Firestore.
- **Transparent Data Badges:** Every college, cutoff, exam, and scholarship record stores `sourceUrl`, `academicYear`, and `verificationStatus` (`"verified"` official source vs. `"indicative"` historical trend band).
- **Internationalization-Ready (`src/i18n/en.ts`):** English-first UI copy centralized so Tamil (`ta`) and Hindi (`hi`) dictionaries can be added cleanly later.

### B. Track 1 — Class 12 / Post-School Suite
1. **5-Dimensional Career Assessment** (*Orientation Style, Interest/RIASEC, Work Style, Motivators, Timed Mini-Aptitude*) with **Pause & Resume Later** and optional **+25% extra time** accessibility mode.
2. **Printable / Shareable Career Report** showing 5D breakdown bars, **Top 3 Primary + 2 Backup Careers**, plain-language match reasoning, and print-ready PDF styling for parents/teachers.
3. **12th Cutoff Calculator & Multi-Exam College Predictor:**
   - Exact **TNEA Cutoff Calculator** (`/200 = Maths + Physics/2 + Chemistry/2`) with tie-breaker reference.
   - **State-agnostic formula/band engine** supporting `TNEA` (TN), `JEE Main` / `JEE Advanced` (JoSAA), `NEET-UG` (MCC + TN quota), `CUET-UG`, `CLAT`, and `Merit/Design` exams — extendable to any Indian state via `CUTOFF_SCHEMAS`.
   - **Safe / Target / Reach** bucketing with accessible icon + text labels (never color alone) and category selector (`OC`, `BC`, `MBC`, `SC`, `ST`, `General`, `OBC-NCL`, `EWS`).
4. **4-College Side-by-Side Comparison Matrix:** Compare up to 4 shortlisted colleges across NIRF 2025 rank/band, ownership, annual tuition, median/avg package, estimated 4-year ROI ratio, accepted exam, indicative closing cutoff band, and official verification link.
5. **Counselling Choice-Filling Order Builder:** Reorderable preference list tagged *Safe / Target / Reach* for TNEA / JoSAA / MCC counselling (move up/down, add/remove, printable).
6. **Admission Document Vault Checklist & Application Tracker:** CAF-inspired single checklist (10th/12th marksheet, TC, Community cert, Income cert, First Graduate cert, Aadhaar-seeded bank passbook, passport photo, SOP) + per-college status pipeline (*Shortlisted → Applied → Counselling → Allotted → Enrolled*).
7. **Scholarship Eligibility Matcher:** Filters 18 TN & National schemes (*Pudhumai Penn, Tamizh Pudhalvan, First Graduate, NSP PM-USP, AICTE Pragati/Saksham, Post-Matric SC/ST/BC/MBC*) by gender, school type, community, first-graduate status, income band, and track.
8. **Exam & Counselling Calendar with `.ics` Export:** One-click RFC 5545 calendar download for key UG entrance exams and counselling windows.

### C. Track 2 — Undergraduate Suite
1. **Degree / Branch → Target Role & Pivot Mapper:** Maps current degree (`B.E/B.Tech CSE/ECE/Mech/Civil`, `B.Sc CS/Maths/Stats/Biology/Psych`, `B.Com/BBA/BA Economics/BA English`, `LLB/B.Des`) to realistic roles, bridge skills, and higher-ed options.
2. **Upgraded Resume ATS Analyzer (PDF / DOCX / TXT):** Client-side parsing via `pdfjs-dist` and `mammoth`, 7-category ATS rubric (100 pts), target-role keyword gap list, and **honest Before/After bullet fixes** (never fabricating metrics). Saves summaries to user profile.
3. **Skill-Gap Tracker & Proof Portfolio Log (`MyFutureJourney` analog):** Track target-role skills alongside verified proof items (*Projects/GitHub, Internships, Certificates, Competitions, Hackathons*) with URLs and reflection notes, feeding directly into resume readiness.
4. **Placement Readiness & Year-by-Year Action Plan:** Structured checklist covering Year 1 through Year 4 milestones (communication, DSA/core, GitHub/portfolio, internships, mock interviews, alumni outreach).
5. **PG Exam & Higher-Studies Hub:** Dedicated exam filters & `.ics` calendar exports for `GATE`, `CAT`, `TANCET`, `GRE`, `IELTS`, `UPSC CSE`, `SSC CGL`, `IBPS PO`, `CA/CS/CMA`.

### D. Trust, Admin & Growth Workflows
- **Mentor Callback Request Queue:** Honest, structured callback form stored in Firestore (`mentorRequests`), triaged directly inside `/admin` (zero fake live chats).
- **Admin Console (`v.maniessh@gmail.com`):** Manage catalog items (`careers`, `colleges`, `exams`, `scholarships`), run **CSV / JSON Bulk Importer** with schema validation and preview, and update mentor request statuses (`new` → `contacted` → `completed`).
- **Idempotent Seed Script (`scripts/seedFirestore.mjs`):** Cleanly uploads curated starter collections to Firestore without creating duplicates (safe re-runs).

---

## 3. Data & Firestore Schema

All records share source-transparency metadata:

```ts
interface SourceMeta {
  sourceUrl: string;
  academicYear: string;          // e.g. "2025-26"
  verificationStatus: "verified" | "indicative";
  lastReviewed: string;          // ISO date
}
```

### Collections
- `careers/{careerId}` — 48 careers across 11 clusters (*Technology, Engineering, Healthcare & Allied, Commerce & Finance, Law & Policy, Design & Creative, Science & Research, Management, Media & Humanities, Civil Services & Govt, Emerging & Green*).
- `colleges/{collegeId}` — 64 TN + National colleges with `stateCode`, `city`, `ownership`, `nirfRank` / `nirfBand`, `streams`, `examsAccepted`, `annualFeeMin`/`Max`, `avgPackageLpa`, `cutoffHints`, `officialUrl`, and `SourceMeta`.
- `cutoffs/{cutoffId}` — State-agnostic cutoff entries (`stateCode`, `examId`, `collegeId`, `branch`, `category`, `metricType`, `closingMin`, `closingMax`, `academicYear`, `SourceMeta`).
- `exams/{examId}` — 20 UG + PG entrance & competitive exams with `track`, `stateCode`, `officialUrl`, `approxMonth`, `calendarDate`, eligibility, pattern, syllabus.
- `scholarships/{scholarshipId}` — 18 TN + National scholarships with structured `eligibilityRules` for instant matching.
- `users/{uid}` — Student profile (`track`, `academic`, `goals`, `accessibility`), assessment `result` & `history`, `bookmarks`, `compareIds`, `choiceList`, `applications`, `documents`, `skillsPlan`, `proofLog`, `savedResumes`, `placementChecks`.
- `mentorRequests/{reqId}` — Callback requests (student creates own; admin reads/updates all).

### Security Rules (`firestore.rules`)
- Admin check uses `request.auth != null && request.auth.token.email == "v.maniessh@gmail.com" && request.auth.token.email_verified == true`.
- Public catalogs (`careers`, `colleges`, `cutoffs`, `exams`, `scholarships`): public read, admin write only.
- User docs (`users/{uid}`): owner read/write/delete only.
- Mentor requests (`mentorRequests/{id}`): authenticated user can create (`uid == request.auth.uid`) and read their own; admin reads/updates/deletes all.

---

## 4. Commit Roadmap (on `main`)

1. `docs: add competitive audit, product architecture, and AI copilot plan`
2. `chore: configure TypeScript, domain schemas, i18n strings, and Swiss design tokens`
3. `feat(data): add 48 careers, 64 colleges, state-agnostic cutoffs, 20 exams, 18 scholarships, and seed script`
4. `feat(engines): add 5D assessment, cutoff predictor, ICS calendar, and resume ATS engines`
5. `feat(ui): add editorial components, app shell, accessibility panel, landing, and onboarding`
6. `feat(assessment): add pausable 5D assessment and printable career report`
7. `feat(admissions): add 12th cutoff predictor and 4-college ROI comparison matrix`
8. `feat(undergrad): add degree pivot hub, proof portfolio, resume analyzer, and skills plan`
9. `feat(explore): add careers, colleges, exams ICS calendar, and scholarship matcher`
10. `feat(tracker): add admission tracker, document vault, choice-filling builder, and mentor requests`
11. `feat(admin): add CSV/JSON bulk importer, mentor triage, and hardened Firestore rules`
12. `feat(dashboard): add unified dual-track dashboard, profile carry-over, and build verification`

**Deployment Gate:** Code commits are pushed to `origin/main` on GitHub. `firebase deploy` is held until explicit user approval.
