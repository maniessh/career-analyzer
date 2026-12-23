import type { AssessmentQuestion, AptitudeKey, MotivatorKey, OrientationKey, RiasecCode, WorkStyleKey } from "../types/domain";

export const RIASEC_LABELS: Record<RiasecCode, { name: string; desc: string }> = {
  R: { name: "Realistic", desc: "Building, fixing, labs, machines, and tangible outcomes." },
  I: { name: "Investigative", desc: "Solving problems, research, data analysis, and theory." },
  A: { name: "Artistic", desc: "Design, storytelling, visual media, and original expression." },
  S: { name: "Social", desc: "Teaching, healthcare, mentoring, and helping people directly." },
  E: { name: "Enterprising", desc: "Leading teams, pitching ideas, business, and ownership." },
  C: { name: "Conventional", desc: "Organizing systems, finance, accuracy, and structured processes." },
};

export const ORIENTATION_LABELS: Record<OrientationKey, string> = {
  analytical: "Analytical & Research",
  creative: "Creative & Design",
  people: "People & Service",
  structured: "Systems & Operations",
};

export const WORK_STYLE_LABELS: Record<WorkStyleKey, string> = {
  independent: "Deep independent work",
  collaborative: "Team collaboration",
  hands_on: "Hands-on / field execution",
  strategic: "Planning & decision-making",
};

export const MOTIVATOR_LABELS: Record<MotivatorKey, string> = {
  stability: "Job security & stability",
  income: "High earning growth",
  impact: "Social / human impact",
  autonomy: "Creative freedom & flexibility",
  growth: "Fast learning & mastery",
};

export const APTITUDE_LABELS: Record<AptitudeKey, string> = {
  logic: "Logical reasoning",
  numbers: "Numerical ability",
  verbal: "Verbal & communication",
  spatial: "Spatial & visual thinking",
};

export const LIKERT_5 = [
  "Strongly disagree",
  "Disagree",
  "Neutral",
  "Agree",
  "Strongly agree",
];

export const ASSESSMENT_SECTIONS = [
  { key: "orientation", title: "Orientation Style", subtitle: "How you naturally approach problems and new situations." },
  { key: "interest", title: "Career Interests (RIASEC)", subtitle: "Activities you genuinely enjoy doing, even without grades." },
  { key: "workStyle", title: "Work Style", subtitle: "The environment and pace where you do your best work." },
  { key: "motivator", title: "Core Motivators", subtitle: "What matters most to you in a long-term career." },
  { key: "aptitude", title: "Timed Mini-Aptitude", subtitle: "Quick reasoning check across logic, numbers, verbal, and spatial skills." },
] as const;

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // 1. Orientation (8)
  { id: "o1", dimension: "orientation", key: "analytical", prompt: "I like breaking complex questions into smaller parts before deciding." },
  { id: "o2", dimension: "orientation", key: "analytical", prompt: "I verify claims with data, facts, or experiments rather than guessing." },
  { id: "o3", dimension: "orientation", key: "creative", prompt: "I prefer open-ended assignments where I can invent my own format." },
  { id: "o4", dimension: "orientation", key: "creative", prompt: "I quickly notice visual layout, storytelling, or design flaws in apps and posters." },
  { id: "o5", dimension: "orientation", key: "people", prompt: "I feel energized when explaining a tough concept to a classmate or team." },
  { id: "o6", dimension: "orientation", key: "people", prompt: "Understanding how someone feels helps me make better decisions." },
  { id: "o7", dimension: "orientation", key: "structured", prompt: "I prefer clear checklists, milestones, and well-defined processes." },
  { id: "o8", dimension: "orientation", key: "structured", prompt: "Keeping spreadsheets, budgets, or records tidy feels satisfying." },

  // 2. Interest / RIASEC (18 — 3 per dimension for crisp signal & low fatigue)
  { id: "iR1", dimension: "interest", key: "R", prompt: "Assembling electronics, hardware, robots, or mechanical parts." },
  { id: "iR2", dimension: "interest", key: "R", prompt: "Working in labs, workshops, clinics, or outdoor field sites." },
  { id: "iR3", dimension: "interest", key: "R", prompt: "Using tools, machines, CAD software, or instruments to build real outputs." },
  { id: "iI1", dimension: "interest", key: "I", prompt: "Solving maths, coding, science, or logic puzzles." },
  { id: "iI2", dimension: "interest", key: "I", prompt: "Analyzing datasets, trends, or research papers to find patterns." },
  { id: "iI3", dimension: "interest", key: "I", prompt: "Learning how systems, diseases, algorithms, or economies work underneath." },
  { id: "iA1", dimension: "interest", key: "A", prompt: "Designing interfaces, graphics, architecture, products, or visuals." },
  { id: "iA2", dimension: "interest", key: "A", prompt: "Writing stories, scripts, journalism, or persuasive essays." },
  { id: "iA3", dimension: "interest", key: "A", prompt: "Directing videos, audio, photography, or creative campaigns." },
  { id: "iS1", dimension: "interest", key: "S", prompt: "Helping, counselling, or supporting people through challenges." },
  { id: "iS2", dimension: "interest", key: "S", prompt: "Teaching, mentoring juniors, or running community workshops." },
  { id: "iS3", dimension: "interest", key: "S", prompt: "Contributing to healthcare, education, public welfare, or sustainability." },
  { id: "iE1", dimension: "interest", key: "E", prompt: "Leading a club, hackathon squad, college fest, or project team." },
  { id: "iE2", dimension: "interest", key: "E", prompt: "Starting a side hustle, product idea, or business initiative." },
  { id: "iE3", dimension: "interest", key: "E", prompt: "Negotiating, debating, presenting pitches, or influencing decisions." },
  { id: "iC1", dimension: "interest", key: "C", prompt: "Auditing numbers, accounts, compliance, or tax calculations." },
  { id: "iC2", dimension: "interest", key: "C", prompt: "Building reliable schedules, logistics plans, or documentation." },
  { id: "iC3", dimension: "interest", key: "C", prompt: "Checking work carefully against quality standards and rules." },

  // 3. Work Style (8)
  { id: "w1", dimension: "workStyle", key: "independent", prompt: "I do my strongest thinking with long stretches of quiet focus." },
  { id: "w2", dimension: "workStyle", key: "independent", prompt: "I enjoy owning a task end-to-end with minimal micromanagement." },
  { id: "w3", dimension: "workStyle", key: "collaborative", prompt: "Brainstorming with diverse teammates noticeably improves my ideas." },
  { id: "w4", dimension: "workStyle", key: "collaborative", prompt: "I like coordinating across stakeholders to ship something together." },
  { id: "w5", dimension: "workStyle", key: "hands_on", prompt: "I learn fastest by prototyping or practicing rather than just reading." },
  { id: "w6", dimension: "workStyle", key: "hands_on", prompt: "I want to see tangible, real-world results from my day's work." },
  { id: "w7", dimension: "workStyle", key: "strategic", prompt: "I naturally think about the big picture and long-term trade-offs." },
  { id: "w8", dimension: "workStyle", key: "strategic", prompt: "I enjoy prioritizing tasks and allocating limited resources wisely." },

  // 4. Motivators (5)
  { id: "m1", dimension: "motivator", key: "stability", prompt: "Predictable career progression and strong job security matter a lot to me." },
  { id: "m2", dimension: "motivator", key: "income", prompt: "Reaching high earning potential within 5–7 years is a top priority." },
  { id: "m3", dimension: "motivator", key: "impact", prompt: "I want work that visibly improves people's lives, health, or society." },
  { id: "m4", dimension: "motivator", key: "autonomy", prompt: "Flexibility in how and where I work is crucial for my satisfaction." },
  { id: "m5", dimension: "motivator", key: "growth", prompt: "Constant learning, modern skills, and intellectual challenge keep me motivated." },

  // 5. Mini-Aptitude MCQs (12 — 3 per skill)
  { id: "aL1", dimension: "aptitude", key: "logic", prompt: "Find the next number in the sequence: 3, 7, 15, 31, ?", options: ["47", "55", "63", "64"], answerIndex: 2, explanation: "Each step doubles and adds 1 (31 × 2 + 1 = 63)." },
  { id: "aL2", dimension: "aptitude", key: "logic", prompt: "All certified labs follow safety checks. Lab X is certified. Which MUST be true?", options: ["Lab X is government-run", "Lab X follows safety checks", "All safe places are labs", "Lab X is in Chennai"], answerIndex: 1 },
  { id: "aL3", dimension: "aptitude", key: "logic", prompt: "A is taller than B. C is shorter than B. D is taller than A. Who is shortest?", options: ["A", "B", "C", "D"], answerIndex: 2 },
  { id: "aN1", dimension: "aptitude", key: "numbers", prompt: "A student scores 94 in Maths, 88 in Physics, and 92 in Chemistry. What is their TNEA cutoff (/200)?", options: ["184", "186", "188", "190"], answerIndex: 0, explanation: "94 + 88/2 + 92/2 = 94 + 44 + 46 = 184." },
  { id: "aN2", dimension: "aptitude", key: "numbers", prompt: "A laptop priced at ₹60,000 has a 15% student discount. Final price?", options: ["₹49,500", "₹50,000", "₹51,000", "₹52,500"], answerIndex: 2, explanation: "15% of 60,000 is 9,000; 60,000 − 9,000 = 51,000." },
  { id: "aN3", dimension: "aptitude", key: "numbers", prompt: "If 4 engineers complete a sprint in 9 days, how many days will 6 engineers take at the same pace?", options: ["5 days", "6 days", "7 days", "13.5 days"], answerIndex: 1, explanation: "4 × 9 = 36 engineer-days; 36 ÷ 6 = 6 days." },
  { id: "aV1", dimension: "aptitude", key: "verbal", prompt: "Choose the grammatically correct sentence:", options: ["Each of the applicants have submitted.", "Each of the applicants has submitted.", "Each of the applicants are submitted.", "Each of applicant has submitted."], answerIndex: 1 },
  { id: "aV2", dimension: "aptitude", key: "verbal", prompt: "Closest meaning of 'pragmatic':", options: ["Practical and realistic", "Emotional and impulsive", "Theoretical only", "Outdated"], answerIndex: 0 },
  { id: "aV3", dimension: "aptitude", key: "verbal", prompt: "A teammate misses a project deadline due to illness. Best first response?", options: ["Remove their name immediately", "Check in on them and re-balance urgent tasks", "Complain in the group chat", "Ignore the deadline"], answerIndex: 1 },
  { id: "aS1", dimension: "aptitude", key: "spatial", prompt: "Which 3D solid is formed when you fold a net made of 1 square base and 4 identical triangles?", options: ["Cube", "Triangular prism", "Square pyramid", "Cylinder"], answerIndex: 2 },
  { id: "aS2", dimension: "aptitude", key: "spatial", prompt: "Facing North, you turn 90° clockwise, then 180° anticlockwise. Which direction do you face now?", options: ["North", "East", "West", "South"], answerIndex: 2, explanation: "North → East (90° CW) → West (180° ACW)." },
  { id: "aS3", dimension: "aptitude", key: "spatial", prompt: "If a floor plan uses a scale of 1 cm = 2 m, a 6 m × 8 m lab draws as:", options: ["3 cm × 4 cm", "12 cm × 16 cm", "6 cm × 8 cm", "1.5 cm × 2 cm"], answerIndex: 0 },
];
