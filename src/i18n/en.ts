// Centralized English strings — add `ta.ts` or `hi.ts` later without refactoring components.
export const EN = {
  brand: "CareerAnalyzer",
  tagline: "Evidence-backed career & college planning for Class 12 and Undergraduates.",
  disclaimer:
    "Cutoff ranges, indicative fees, and exam windows are sourced from public portals and historical counselling trends. Always confirm final rules on the official portal before applying.",
  nav: {
    home: "Home",
    match: "College Match",
    compare: "Compare",
    careers: "Careers",
    colleges: "Colleges",
    exams: "Competitive Exams",
    examsUg: "UG Exams",
    scholarships: "Scholarships",
    undergrad: "UG Hub",
    resume: "Resume",
    skills: "Skills & Proof Plan",
    tracker: "Choice Filling & Tracker",
    dashboard: "Student Dashboard",
    profile: "Profile Dashboard",
    admin: "Admin",
    login: "Sign in",
    logout: "Sign out",
  },
  tracks: {
    school12: "Class 12 / Post-School",
    undergrad: "Undergraduate",
    switchLabel: "Active track",
  },
  buckets: {
    safe: "Safe",
    target: "Target",
    reach: "Reach",
  },
  verification: {
    verified: "Official source",
    indicative: "Historical band",
  },
  aiRoadmap: {
    title: "Planned: AI Career Copilot",
    body: "A source-grounded assistant for explaining cutoffs, comparing colleges on ROI, and reviewing resume bullets is designed and ready for Phase 2 implementation.",
    linkLabel: "Read architecture plan",
  },
} as const;

export type Translations = typeof EN;
