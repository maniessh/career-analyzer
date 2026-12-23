import type { DocumentCheckItem } from "../types/domain";

export interface DegreePivot {
  degree: string;
  typicalRoles: string[];
  targetCareerIds: string[];
  bridgeSkills: string[];
  pgOptions: string[];
}

export const DEGREE_PIVOTS: DegreePivot[] = [
  {
    degree: "B.E. / B.Tech — CSE / IT / AI & DS",
    typicalRoles: ["Software Engineer", "Data Scientist", "Cloud / DevOps Engineer", "AI / ML Engineer", "Cybersecurity Analyst", "Product Manager"],
    targetCareerIds: ["software", "ai-ml", "data-science", "cloud-devops", "cybersecurity", "product-manager"],
    bridgeSkills: ["DSA & System Design", "Git + CI/CD", "SQL + NoSQL", "Cloud basics (AWS/GCP)", "Real deployed projects"],
    pgOptions: ["GATE CS/DA (M.Tech IITs/NITs)", "CAT / MBA", "GRE + MS (AI/CS)", "Startup / Product roles"],
  },
  {
    degree: "B.E. / B.Tech — ECE / EEE",
    typicalRoles: ["Embedded / VLSI Engineer", "EV / Power Systems Engineer", "IoT Developer", "Software Engineer (pivot)", "Telecom Engineer"],
    targetCareerIds: ["vlsi-embedded", "ece", "ev-engineer", "software", "robotics"],
    bridgeSkills: ["Verilog / VHDL", "Embedded C & STM32/RTOS", "PCB Design (KiCad)", "Python / SQL (if pivoting to IT)"],
    pgOptions: ["GATE EC/EE (VLSI/PSU)", "MS Semiconductors abroad", "CAT / TANCET MBA"],
  },
  {
    degree: "B.E. / B.Tech — Mechanical / Civil / Aerospace",
    typicalRoles: ["CAD / Design Engineer", "EV / Robotics Engineer", "Site / Structural Engineer", "Supply Chain Analyst", "Data Analyst (pivot)"],
    targetCareerIds: ["mech", "civil", "ev-engineer", "aerospace", "supply-chain", "data-analyst"],
    bridgeSkills: ["SolidWorks / AutoCAD / Revit", "FEA/CFD basics", "Project Costing", "Excel + SQL / Python (for analytics pivot)"],
    pgOptions: ["GATE ME/CE (M.Tech / PSU)", "UPSC ESE / TNPSC AE", "MBA Operations / Supply Chain"],
  },
  {
    degree: "B.Com. / BBA / B.A. Economics",
    typicalRoles: ["Chartered Accountant", "Financial Analyst", "Business Analyst", "Digital Marketer", "Investment Banker", "Actuary"],
    targetCareerIds: ["ca", "investment-banker", "financial-analyst", "business-analyst", "digital-marketing", "economist"],
    bridgeSkills: ["Financial Modeling & Excel", "Tally / GST / Taxation", "SQL & Power BI", "Communication & Case Prep"],
    pgOptions: ["CA / CS / CMA / CFA", "CAT / XAT / TANCET MBA", "M.A. Economics (DSE/ISI)", "UPSC / RBI Grade B"],
  },
  {
    degree: "B.Sc. CS / Maths / Statistics / Physics",
    typicalRoles: ["Data Analyst", "Data Scientist", "Software Engineer", "Actuary", "Research Scientist", "Quantitative Analyst"],
    targetCareerIds: ["data-analyst", "data-science", "software", "actuary", "research-scientist"],
    bridgeSkills: ["Python, Pandas & Stats", "SQL & Dashboards", "Probability & Linear Algebra", "Git & Web Basics"],
    pgOptions: ["IIT JAM / M.Sc.", "MCA (TANCET/NIMCET)", "M.Stat (ISI)", "Direct Analyst Roles"],
  },
  {
    degree: "B.Sc. / B.A. Psychology / Sociology / English",
    typicalRoles: ["Psychologist / Counsellor", "UX Researcher", "HR / People Operations", "Content & Brand Strategist", "Journalist", "Civil Services"],
    targetCareerIds: ["psychologist", "ux-researcher", "hr-manager", "content-strategist", "journalist", "civil-services"],
    bridgeSkills: ["Qualitative Research & Interviews", "Survey Design", "Portfolio / Writing Samples", "People Analytics / Excel"],
    pgOptions: ["M.A./M.Sc. Clinical Psychology", "MBA HR (XLRI/TISS)", "Mass Comm / Journalism", "UPSC CSE"],
  },
  {
    degree: "B.Des / B.Arch / Visual Comm",
    typicalRoles: ["UI/UX Product Designer", "Brand & Graphic Designer", "Architect", "Game / 3D Designer", "Filmmaker / Motion Designer"],
    targetCareerIds: ["ui-ux", "graphic-brand", "architect", "game-designer", "filmmaker"],
    bridgeSkills: ["Figma Systems & Prototyping", "Usability Testing", "Case Study Storytelling", "Portfolio Website (5+ projects)"],
    pgOptions: ["CEED (M.Des IIT/IISc)", "M.Arch", "Studio / Product Design Roles"],
  },
  {
    degree: "MBBS / BDS / B.Pharm / B.Sc. Nursing / Allied Health",
    typicalRoles: ["Doctor (MBBS)", "Dentist", "Pharmacist / Clinical Research", "Physiotherapist", "Biotech / Bioinformatics", "Public Health Specialist"],
    targetCareerIds: ["doctor", "dentist", "pharmacist", "physiotherapist", "biotech", "public-health"],
    bridgeSkills: ["Clinical Documentation", "Evidence-based Research", "Patient Communication", "Biostatistics / Regulatory Basics"],
    pgOptions: ["NEET-PG / INI-CET", "GPAT / M.Pharm", "MPH (Public Health)", "MBA Healthcare Management"],
  },
];

export const FOUNDATION_SKILLS = [
  "Clear spoken and written communication",
  "Spreadsheet modeling (Excel / Google Sheets)",
  "Structured problem solving",
  "Git / Version control or domain digital tools",
  "Time management and weekly planning",
  "Team collaboration and feedback handling",
];

export const PROOF_TYPES = [
  { key: "project", title: "Projects", desc: "Real deployed apps, CAD assemblies, financial models, or design case studies." },
  { key: "internship", title: "Internships", desc: "4–8 week stints at a company, lab, clinic, studio, or research group." },
  { key: "certificate", title: "Certificates", desc: "Verified graded courses from NPTEL, SWAYAM, Coursera, or Naan Mudhalvan." },
  { key: "competition", title: "Competitions", desc: "Hackathons, moot courts, case challenges, Olympiads, or design sprints." },
] as const;

export const YEAR_PLAN = [
  { stage: "Class 11–12", focus: "Build strong subject fundamentals, calculate realistic cutoffs, sit target entrance tests, shortlist Safe/Target/Reach colleges." },
  { stage: "Undergrad Year 1", focus: "Communication, spreadsheets, core domain fundamentals, explore 2 student clubs, maintain steady CGPA." },
  { stage: "Undergrad Year 2", focus: "Pick 1 primary target role, ship 2 small portfolio projects, earn 1 verified NPTEL/Naan Mudhalvan course, do a micro-internship." },
  { stage: "Undergrad Year 3", focus: "Build 1 flagship capstone project, complete a summer internship, refine ATS resume, start GATE/CAT/UPSC prep if targeting PG." },
  { stage: "Undergrad Year 4", focus: "Mock interviews, alumni referrals, campus & off-campus applications, finalize job vs. higher-study decision with backup plan." },
];

export const PLACEMENT_CHECKLIST = [
  { id: "pl1", label: "One-page ATS-verified resume scored 75+ on CareerAnalyzer" },
  { id: "pl2", label: "LinkedIn profile complete with headline, summary, and 2+ project links" },
  { id: "pl3", label: "GitHub / Behance / Domain portfolio with 3+ documented case studies" },
  { id: "pl4", label: "At least 1 internship, clinic/lab rotation, or verified live client project" },
  { id: "pl5", label: "20-second self-intro + 5 STAR behavioral stories written out" },
  { id: "pl6", label: "3 mock technical / domain interviews completed with peer or mentor feedback" },
  { id: "pl7", label: "Target list of 20 companies/roles (Dream, Core, Backup) tracked in spreadsheet" },
  { id: "pl8", label: "Clear Plan B documented (PG exam timeline or skill-pivot certification)" },
];

export const FREE_LEARNING = [
  { name: "NPTEL / SWAYAM", topic: "Engineering, Science, Management & Humanities", note: "Free IIT/IISc video lectures; optional nominal fee for proctored certificate.", url: "https://nptel.ac.in" },
  { name: "Naan Mudhalvan", topic: "Industry-aligned skills for TN college students", note: "Free courses, mock interviews, and placement support across Tamil Nadu.", url: "https://www.naanmudhalvan.tn.gov.in" },
  { name: "Spoken Tutorial (IIT Bombay)", topic: "Python, C, Linux, CAD & LibreOffice", note: "Self-paced tutorials available in Tamil, Hindi, and English.", url: "https://spoken-tutorial.org" },
  { name: "freeCodeCamp", topic: "Web dev, Python, SQL & Data Analysis", note: "100% free interactive coding projects and verified certifications.", url: "https://www.freecodecamp.org" },
  { name: "Khan Academy", topic: "Maths, Physics, Chemistry, Biology & Economics", note: "Clear Class 11–12 and foundation concept mastery for free.", url: "https://www.khanacademy.org" },
  { name: "Harvard CS50 / MIT OCW", topic: "Computer Science, Economics & Core Theory", note: "Open global university coursework for ambitious learners.", url: "https://ocw.mit.edu" },
];

export const DEFAULT_DOCUMENTS: DocumentCheckItem[] = [
  { id: "d1", label: "Class 10 Marksheet & Pass Certificate", group: "academic", requiredFor: "both", status: "pending" },
  { id: "d2", label: "Class 12 / HSC Marksheet (or Provisional)", group: "academic", requiredFor: "both", status: "pending" },
  { id: "d3", label: "Transfer Certificate (TC) & Conduct Certificate", group: "academic", requiredFor: "school12", status: "pending" },
  { id: "d4", label: "Aadhaar Card & Active Mobile/Email Link", group: "identity", requiredFor: "both", status: "pending" },
  { id: "d5", label: "Passport-size Photographs (digital + print)", group: "identity", requiredFor: "both", status: "pending" },
  { id: "d6", label: "Aadhaar-seeded Bank Passbook (for DBT scholarships)", group: "identity", requiredFor: "both", status: "pending" },
  { id: "d7", label: "Community Certificate (BC / MBC / DNC / SC / ST / EWS)", group: "reservation", requiredFor: "both", status: "pending" },
  { id: "d8", label: "Family Income Certificate (current financial year)", group: "reservation", requiredFor: "both", status: "pending" },
  { id: "d9", label: "First Graduate Certificate (e-Sevai / Tahsildar)", group: "reservation", requiredFor: "school12", status: "pending" },
  { id: "d10", label: "Nativity / Bonafide School Study Certificate (6th–12th)", group: "counselling", requiredFor: "school12", status: "pending" },
  { id: "d11", label: "Entrance Scorecard (JEE / NEET / CUET / CLAT / GATE / CAT)", group: "counselling", requiredFor: "both", status: "pending" },
  { id: "d12", label: "UG Consolidated / Semester Marksheets & Degree Provisional", group: "undergrad", requiredFor: "undergrad", status: "pending" },
  { id: "d13", label: "Updated 1-page ATS Resume (PDF: Name_Role.pdf)", group: "undergrad", requiredFor: "undergrad", status: "pending" },
  { id: "d14", label: "Statement of Purpose / Recommendation Letters (PG / Abroad)", group: "undergrad", requiredFor: "undergrad", status: "pending" },
];
