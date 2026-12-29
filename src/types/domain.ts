export type StudentTrack = "school12" | "undergrad";
export type VerificationStatus = "verified" | "indicative";
export type MatchBucket = "safe" | "target" | "reach";
export type LocaleCode = "en";

export interface SourceMeta {
  sourceUrl: string;
  academicYear: string;
  verificationStatus: VerificationStatus;
  lastReviewed: string;
}

export type CareerCluster =
  | "Technology"
  | "Engineering"
  | "Healthcare & Allied"
  | "Commerce & Finance"
  | "Law & Policy"
  | "Design & Creative"
  | "Science & Research"
  | "Management & Operations"
  | "Media & Humanities"
  | "Civil Services & Govt"
  | "Emerging & Sustainability";

export type RiasecCode = "R" | "I" | "A" | "S" | "E" | "C";
export type AptitudeKey = "logic" | "numbers" | "verbal" | "spatial";
export type OrientationKey = "analytical" | "creative" | "people" | "structured";
export type WorkStyleKey = "independent" | "collaborative" | "hands_on" | "strategic";
export type MotivatorKey = "stability" | "income" | "impact" | "autonomy" | "growth";

export interface Career {
  id: string;
  title: string;
  cluster: CareerCluster;
  iconKey: string;
  riasec: string; // e.g. "IRC"
  aptitudeWeights: Partial<Record<AptitudeKey, number>>;
  orientations: OrientationKey[];
  workStyles: WorkStyleKey[];
  motivators: MotivatorKey[];
  streamsAllowed: string[]; // e.g. ["PCM", "Any"]
  tracks: StudentTrack[];
  degreePaths: string[];
  entranceExams: string[];
  salaryFresherLpa: [number, number];
  salaryMidLpa: [number, number];
  demand: "Very high" | "High" | "Steady" | "Growing";
  summary: string;
  dailyWork: string;
  outlook: string;
  skills: string[];
  roadmap12th: string[];
  roadmapUG: string[];
  meta: SourceMeta;
  _docId?: string;
}

export type OwnershipType = "Government" | "Government-Aided" | "Deemed" | "Private";

export interface College {
  id: string;
  name: string;
  shortName: string;
  city: string;
  stateCode: string; // e.g. "TN", "DL", "KA", "MH"
  stateName: string;
  ownership: OwnershipType;
  tneaCode?: string; // Official TNEA counselling code for TN engineering colleges
  established?: number;
  accreditation?: string; // e.g. "NAAC A++ · Autonomous", "INI (Central)"
  campusInfo?: string; // Short factual campus & hostel summary
  streams: string[]; // Engineering, Medical, Arts & Science, Law, Design, Management, Pharmacy, Research
  examsAccepted: string[]; // exam IDs e.g. ["tnea", "jee-main"]
  nirfRank?: number;
  nirfCategory?: string;
  nirfBand?: string;
  annualFeeInr: [number, number]; // [min, max] indicative tuition per year
  avgPackageLpa?: number;
  medianPackageLpa?: number;
  topRecruiters?: string[];
  popularCourses: string[];
  officialUrl: string;
  highlights: string;
  intakeNote?: string;
  hostelInfo?: string;
  placementPct?: number;
  meta: SourceMeta;
  _docId?: string;
}

export type CutoffMetricType = "tnea_200" | "percentile" | "neet_score" | "rank_max" | "clat_rank" | "cuet_pct";

export interface CutoffRule {
  examId: string;
  stateCode: string; // "TN" | "ALL" | future states
  label: string;
  metricType: CutoffMetricType;
  maxValue: number;
  minValue: number;
  higherIsBetter: boolean;
  categories: string[];
  formulaNote: string;
  officialCutoffUrl: string;
}

export interface CutoffRecord {
  id: string;
  stateCode: string;
  examId: string;
  collegeId: string;
  collegeName: string;
  branch: string;
  category: string;
  metricType: CutoffMetricType;
  closingMin: number;
  closingMax: number;
  academicYear: string;
  meta: SourceMeta;
  _docId?: string;
}

export interface Exam {
  id: string;
  name: string;
  shortName: string;
  track: "school12" | "undergrad" | "both";
  stream: string;
  stateCode: string; // "TN" | "ALL"
  conductedBy: string;
  purpose: string;
  eligibility: string;
  pattern: string;
  syllabus: string;
  typicalWindow: string;
  icsDate?: string; // YYYY-MM-DD representative reminder date
  icsNote?: string;
  officialUrl: string;
  meta: SourceMeta;
  _docId?: string;
}

export interface Scholarship {
  id: string;
  name: string;
  provider: string;
  stateCode: string; // "TN" | "ALL"
  track: "school12" | "undergrad" | "both";
  benefit: string;
  eligibilitySummary: string;
  categories: string[]; // ["ALL"] or ["SC","ST","BC","MBC","DNC","Minority"]
  gender: "all" | "female" | "male";
  govtSchoolOnly?: boolean;
  firstGraduateOnly?: boolean;
  maxFamilyIncomeLpa?: number;
  applyWindow: string;
  officialUrl: string;
  applyUrl?: string;
  applySteps?: string[];
  documentsRequired?: string[];
  scholarshipType?: "Government" | "Merit / Research" | "Foundation / CSR" | "Loan Support";
  meta: SourceMeta;
  _docId?: string;
}

export interface StudentProfile {
  name: string;
  track: StudentTrack;
  stateCode: string;
  // Class 12 fields
  board?: string;
  stream?: string;
  maths?: number;
  physics?: number;
  chemistry?: number;
  biology?: number;
  category?: string;
  gender?: "female" | "male" | "other";
  govtSchool?: boolean;
  firstGraduate?: boolean;
  familyIncomeLpa?: number;
  // Undergrad fields
  degree?: string;
  branch?: string;
  yearOfStudy?: string;
  cgpa?: string;
  // Shared goals
  targetCareerId: string;
  backupCareerId?: string;
  budgetMaxLpa?: number;
  preferredCities?: string[];
  onboardingDone?: boolean;
}

export interface AccessibilityPrefs {
  dark: boolean;
  highContrast: boolean;
  readableFont: boolean; // dyslexia-friendly Atkinson Hyperlegible + looser line spacing
}

export type ApplicationStatus =
  | "shortlisted"
  | "applying"
  | "applied"
  | "counselling"
  | "allotted"
  | "enrolled";

export interface ChoiceItem {
  id: string;
  collegeId: string;
  collegeName: string;
  branch: string;
  examId: string;
  bucket: MatchBucket;
  notes?: string;
}

export interface ApplicationEntry {
  id: string;
  collegeId: string;
  collegeName: string;
  program: string;
  status: ApplicationStatus;
  deadline?: string;
  portalUrl?: string;
  notes?: string;
  updatedAt: string;
}

export interface DocumentCheckItem {
  id: string;
  label: string;
  group: "identity" | "academic" | "reservation" | "counselling" | "undergrad";
  requiredFor: "school12" | "undergrad" | "both";
  status: "pending" | "in_progress" | "ready";
  note?: string;
}

export interface ProofItem {
  id: string;
  title: string;
  type: "project" | "internship" | "certificate" | "competition";
  date: string;
  link?: string;
  summary: string;
  skills: string[];
}

export interface SkillProofRecord extends ProofItem {
  uid: string;
  createdAt: string;
}

export type UsageEventType =
  | "login"
  | "signup"
  | "logout"
  | "cutoff_check"
  | "resume_scan"
  | "choice_export"
  | "track_switch"
  | "scholarship_open"
  | "college_compare";

export interface UsageEventRecord {
  id?: string;
  uid: string;
  eventType: UsageEventType;
  track?: StudentTrack;
  detail?: string;
  createdAt: string;
}

export interface CutoffEligibilityResult {
  eligible: boolean;
  invalidInputs: string[];
  failedSubjects: { name: string; mark: number; passMark: number }[];
  aggregatePct: number;
  minAggregatePct: number;
  aggregatePassed: boolean;
  statusLabel: string;
  message: string;
}

export interface MentorRequest {
  id?: string;
  uid: string;
  userEmail: string;
  name: string;
  phoneOrContact: string;
  track: StudentTrack;
  topic: string;
  preferredSlot: string;
  notes: string;
  status: "new" | "contacted" | "completed";
  createdAt: string;
}

export interface ResumeCategoryScore {
  key: string;
  label: string;
  score: number;
  max: number;
}

export interface ResumeFix {
  priority: "High" | "Medium" | "Low";
  title: string;
  why: string;
  before: string;
  after: string;
}

export interface AtsIssue {
  severity: "critical" | "warning" | "pass";
  group: "Searchability" | "Parsing" | "Impact" | "Skills" | "Formatting";
  label: string;
  detail: string;
}

export interface ResumeReport {
  id: string;
  careerId: string;
  careerTitle: string;
  totalScore: number;
  grade?: "Excellent" | "Strong" | "Needs Work" | "Critical";
  wordCount: number;
  bulletCount?: number;
  avgBulletWords?: number;
  fileHealth?: string;
  hasJobDescription?: boolean;
  jdMatchScore?: number;
  jdKeywordsFound?: string[];
  jdKeywordsMissing?: string[];
  softSkillsFound?: string[];
  softSkillsMissing?: string[];
  clichesFound?: string[];
  repeatedVerbs?: string[];
  metricCount?: number;
  atsIssues?: AtsIssue[];
  categories: ResumeCategoryScore[];
  foundSkills: string[];
  missingSkills: string[];
  fixes: ResumeFix[];
  date: string;
}
