// STARTER DATA – verify salaries, fees, dates and eligibility on official sites before launch.
export const TYPES = { R: "Realistic", I: "Investigative", A: "Artistic", S: "Social", E: "Enterprising", C: "Conventional" };
export const APT = { logic: "Logical reasoning", numbers: "Numerical ability", comm: "Communication", creative: "Creativity" };
export const LIKERT = ["Strongly dislike", "Dislike", "Neutral", "Like", "Strongly like"];

const interestQs = {
  R: ["Fixing or building things with tools", "Working outdoors or with machines", "Assembling electronics or mechanical parts", "Driving, repairing or operating equipment"],
  I: ["Solving puzzles and science problems", "Doing experiments to find out how things work", "Analysing data to find patterns", "Reading about new scientific discoveries"],
  A: ["Drawing, painting or designing", "Writing stories, poems or scripts", "Making music, videos or photos", "Decorating or creating new styles"],
  S: ["Helping classmates understand a topic", "Volunteering for community work", "Listening to people's problems", "Teaching or training others"],
  E: ["Leading a team or club", "Starting a small business or project", "Persuading people to try your idea", "Organising events and taking decisions"],
  C: ["Keeping records and files neat", "Working with numbers and spreadsheets", "Following clear steps and rules", "Planning schedules and budgets"],
};
const mcq = [
  { id: "l1", k: "logic", q: "What comes next? 2, 6, 12, 20, ?", o: ["28", "30", "32", "36"], a: 1 },
  { id: "l2", k: "logic", q: "All roses are flowers. Some flowers fade quickly. Which must be true?", o: ["All roses fade quickly", "Some roses may fade quickly", "No roses fade", "All flowers are roses"], a: 1 },
  { id: "l3", k: "logic", q: "Odd one out: Triangle, Square, Cube, Circle", o: ["Triangle", "Square", "Cube", "Circle"], a: 2 },
  { id: "n1", k: "numbers", q: "What is 15% of 240?", o: ["24", "30", "36", "40"], a: 2 },
  { id: "n2", k: "numbers", q: "A train covers 180 km in 3 hours. How far in 5 hours at the same speed?", o: ["250 km", "300 km", "350 km", "400 km"], a: 1 },
  { id: "n3", k: "numbers", q: "If 3x + 5 = 20, what is x?", o: ["3", "4", "5", "6"], a: 2 },
  { id: "c1", k: "comm", q: "Which sentence is correct?", o: ["Neither of them are ready.", "Neither of them is ready.", "Neither of them were ready.", "Neither of them be ready."], a: 1 },
  { id: "c2", k: "comm", q: "Closest meaning of 'concise':", o: ["Lengthy", "Brief and clear", "Confusing", "Loud"], a: 1 },
  { id: "c3", k: "comm", q: "A teammate is upset after criticism. Best first step?", o: ["Ignore it", "Listen to them calmly", "Criticise again", "Tell the whole class"], a: 1 },
];
const creative = [
  { id: "k1", k: "creative", q: "I often come up with unusual ideas." },
  { id: "k2", k: "creative", q: "I enjoy solving problems in new ways." },
  { id: "k3", k: "creative", q: "I like imagining things that don't exist yet." },
];
export const QUESTIONS = [
  ...Object.entries(interestQs).flatMap(([t, arr]) => arr.map((q, i) => ({ id: t + i, t, q: "I enjoy: " + q.charAt(0).toLowerCase() + q.slice(1) }))),
  ...mcq, ...creative,
];

export const CAREERS = [
  { id: "software", cluster: "Technology", title: "Software Engineer", icon: "💻", codes: "IRC", apt: { logic: 3, numbers: 2, creative: 1 },
    salary: "₹4–6 LPA fresher; ₹15–40 LPA with experience", demand: "Very high", daily: "Write and test code, fix bugs, discuss features with a team, review others' code.",
    future: "AI, cloud, cybersecurity and app development keep growing. Skills matter more than the college name.",
    skills: ["Programming (Python/Java)", "Data structures and algorithms", "Git and GitHub", "SQL and databases", "Web development"],
    roadmap: ["Class 11–12: PCM + Computer Science; learn Python basics", "Entrance: TNEA / JEE Main / VITEEE / SRMJEEE", "B.E/B.Tech CSE or IT (4 years) – or BCA/B.Sc CS then MCA", "Build 3 projects and put them on GitHub", "Do 2 internships; practise DSA", "Campus placement or apply to product/service companies"] },
  { id: "data", cluster: "Technology", title: "Data Scientist / Analyst", icon: "📊", codes: "ICR", apt: { logic: 3, numbers: 3, comm: 1 },
    salary: "₹5–8 LPA fresher; ₹20–45 LPA experienced", demand: "Very high", daily: "Clean data, build dashboards and models, explain findings to managers.",
    future: "Every sector (health, finance, retail) needs data people; AI is increasing demand.",
    skills: ["Python and Pandas", "Statistics", "SQL", "Machine learning", "Data visualisation (Power BI/Tableau)"],
    roadmap: ["Class 12: Maths + Computer Science preferred", "B.Sc Statistics/Maths/CS or B.E/B.Tech CSE/IT/AI&DS", "Learn Python, SQL, statistics", "Do Kaggle projects and 1–2 internships", "Optional: M.Sc Data Science / MBA Analytics", "Apply for Analyst roles, grow to Data Scientist"] },
  { id: "doctor", cluster: "Healthcare", title: "Doctor (MBBS)", icon: "🩺", codes: "ISR", apt: { logic: 2, comm: 2, numbers: 1 },
    salary: "₹6–12 LPA early career; specialists ₹20 LPA+", demand: "High", daily: "Examine patients, diagnose, prescribe, do procedures, keep records.",
    future: "Healthcare demand is rising; super-specialisation and telemedicine add options.",
    skills: ["Biology and Chemistry", "Empathy and patient care", "Quick decision making", "Medical communication", "Stamina"],
    roadmap: ["Class 11–12: Physics, Chemistry, Biology", "Exam: NEET-UG (and TN counselling)", "MBBS 4.5 years + 1 year internship", "NEET-PG for MD/MS specialisation", "Register with the Medical Council and practise"] },
  { id: "mech", cluster: "Engineering", title: "Mechanical Engineer", icon: "⚙️", codes: "RIC", apt: { logic: 2, numbers: 3, creative: 1 },
    salary: "₹3–5 LPA fresher; ₹10–25 LPA experienced", demand: "Medium–high", daily: "Design parts, test machines, supervise production, improve efficiency.",
    future: "EVs, robotics, automation and renewable energy create new roles.",
    skills: ["CAD (SolidWorks/AutoCAD)", "Thermodynamics", "Manufacturing processes", "Robotics basics", "Problem solving"],
    roadmap: ["Class 12: PCM", "Entrance: TNEA / JEE Main", "B.E Mechanical (4 years)", "Learn CAD/CAM and do an industry internship", "Optional: GATE → M.Tech / PSU jobs", "Join core industry (auto, manufacturing, energy)"] },
  { id: "civil", cluster: "Engineering", title: "Civil Engineer", icon: "🏗️", codes: "RCI", apt: { numbers: 3, logic: 2 },
    salary: "₹3–5 LPA fresher; ₹10–20 LPA experienced", demand: "Medium–high", daily: "Plan and supervise construction, survey sites, estimate costs, check quality.",
    future: "Smart cities, metro, highways and housing projects keep demand steady.",
    skills: ["AutoCAD and Revit", "Structural basics", "Surveying", "Estimation and costing", "Site management"],
    roadmap: ["Class 12: PCM", "Entrance: TNEA / JEE Main", "B.E Civil (4 years)", "Site internships + learn AutoCAD/STAAD", "Optional: GATE / M.Tech or TNPSC engineer posts", "Work with contractors, builders or government"] },
  { id: "ca", cluster: "Commerce", title: "Chartered Accountant", icon: "🧾", codes: "CEI", apt: { numbers: 3, logic: 2, comm: 1 },
    salary: "₹7–10 LPA fresher; ₹20 LPA+ experienced", demand: "High", daily: "Audit accounts, file taxes, advise businesses on finance and compliance.",
    future: "GST, audit and financial advisory work grow with business activity.",
    skills: ["Accounting", "Taxation (GST/Income Tax)", "Excel and Tally", "Auditing", "Attention to detail"],
    roadmap: ["After Class 12 (any stream; Commerce helps): register for CA Foundation (ICAI)", "Clear CA Foundation → Intermediate", "3 years articleship under a practising CA", "Clear CA Final", "Join a firm, company or start practice"] },
  { id: "designer", cluster: "Design and creative", title: "UI/UX & Graphic Designer", icon: "🎨", codes: "AEI", apt: { creative: 3, comm: 2, logic: 1 },
    salary: "₹3–6 LPA fresher; ₹12–30 LPA experienced", demand: "High", daily: "Sketch ideas, design screens and graphics in Figma, test with users, present to clients.",
    future: "Every app and brand needs design; AI tools speed up work but taste and research stay human.",
    skills: ["Figma", "Typography and colour", "User research", "Adobe Photoshop/Illustrator", "Portfolio building"],
    roadmap: ["Class 12: any stream", "Entrance: NID DAT / NIFT / UCEED (or B.Des / B.Sc Design at private colleges)", "Learn Figma and design basics", "Build a portfolio of 5+ projects", "Internship at a studio or startup", "Freelance or join a product company"] },
  { id: "teacher", cluster: "Law and government", title: "Teacher / Professor", icon: "📚", codes: "SAI", apt: { comm: 3, creative: 1, logic: 1 },
    salary: "₹3–6 LPA school; ₹6–15 LPA college (govt higher)", demand: "Steady", daily: "Plan lessons, teach, evaluate students, mentor and research.",
    future: "Online teaching and ed-tech add options beyond classrooms.",
    skills: ["Subject mastery", "Public speaking", "Lesson planning", "Patience", "Digital teaching tools"],
    roadmap: ["Class 12 → Bachelor's degree in your subject", "B.Ed (for school) / Master's (for college)", "School: TNTET / CTET", "College: NET / SET (and PhD for research)", "Apply to schools, colleges or TRB recruitment"] },
  { id: "lawyer", cluster: "Law and government", title: "Lawyer", icon: "⚖️", codes: "ESA", apt: { comm: 3, logic: 3 },
    salary: "₹3–6 LPA junior; ₹15 LPA+ established", demand: "Medium–high", daily: "Research cases, draft documents, advise clients, argue in court.",
    future: "Corporate, cyber, IP and environment law are expanding areas.",
    skills: ["Legal reading and writing", "Public speaking", "Research", "Negotiation", "Logical argument"],
    roadmap: ["Class 12: any stream", "Entrance: CLAT (national) / TNDALU entrance", "5-year BA LLB (or LLB after degree)", "Internships with lawyers and courts", "Enrol with the Bar Council", "Practise or join a firm / company legal team"] },
  { id: "psych", cluster: "Healthcare", title: "Psychologist / Counsellor", icon: "🧠", codes: "SIA", apt: { comm: 3, logic: 1, creative: 1 },
    salary: "₹3–6 LPA early; ₹10 LPA+ with clinical practice", demand: "Growing", daily: "Hear clients, assess problems, guide therapy, write notes, run workshops.",
    future: "Mental-health awareness is rising in schools, companies and hospitals.",
    skills: ["Active listening", "Psychology theory", "Research basics", "Empathy", "Ethics"],
    roadmap: ["Class 12: any stream (Psychology helps)", "B.A/B.Sc Psychology (3 years) via CUET or college admission", "M.A/M.Sc Psychology (clinical / counselling)", "Internship under a licensed psychologist", "M.Phil Clinical (RCI) for clinical practice"] },
  { id: "business", cluster: "Commerce", title: "Entrepreneur / Business Manager", icon: "🚀", codes: "ECS", apt: { comm: 3, logic: 1, numbers: 2 },
    salary: "Varies: ₹4–8 LPA as manager; unlimited as founder", demand: "High", daily: "Plan, sell, hire, manage money, solve problems fast.",
    future: "Startup support, e-commerce and local manufacturing create many chances.",
    skills: ["Sales and negotiation", "Basic finance", "Leadership", "Digital marketing", "Product thinking"],
    roadmap: ["Class 12: any stream", "BBA / B.Com or any degree (CUET / college entry)", "Start a small side project or campus business", "Optional: MBA (CAT / TANCET / MAT)", "Join a startup, learn operations", "Launch your own venture"] },
  { id: "ece", cluster: "Engineering", title: "Electronics / Electrical Engineer", icon: "🔌", codes: "RIC", apt: { numbers: 3, logic: 3 },
    salary: "₹3.5–6 LPA fresher; ₹12–30 LPA experienced", demand: "High", daily: "Design circuits, test devices, program microcontrollers, maintain power systems.",
    future: "EVs, IoT, chips and renewable energy are big growth areas.",
    skills: ["Circuit basics", "Arduino / embedded C", "MATLAB", "PCB design", "Power systems"],
    roadmap: ["Class 12: PCM", "Entrance: TNEA / JEE Main", "B.E ECE / EEE (4 years)", "Build IoT / embedded projects", "Optional: GATE → M.Tech / PSU", "Join semiconductor, EV or telecom firms"] },
];

export const EXAMS = [
  { name: "JEE (Main & Advanced)", for: "Engineering – NITs, IITs, IIITs", eligibility: "Class 12 with Physics, Chemistry, Maths. JEE Advanced for top JEE Main rankers.", pattern: "Computer-based MCQ + numerical; 3 hours (Main)", syllabus: "Class 11–12 Physics, Chemistry, Maths (NCERT)", dates: "Main: Jan & Apr sessions; Advanced: May/June", url: "https://jeemain.nta.nic.in" },
  { name: "NEET-UG", for: "MBBS, BDS, BAMS and other medical courses", eligibility: "Class 12 with Physics, Chemistry, Biology; minimum age 17", pattern: "Pen-and-paper MCQ; 180 questions; 3 hrs 20 min", syllabus: "Class 11–12 Physics, Chemistry, Biology (NCERT)", dates: "Usually May", url: "https://neet.nta.nic.in" },
  { name: "CUET-UG", for: "Central universities and many others (BA, B.Sc, B.Com)", eligibility: "Class 12 pass (any stream); subject rules vary by university", pattern: "Computer-based MCQs: language + domain subjects + general test", syllabus: "Class 12 NCERT of chosen subjects", dates: "Usually May–June", url: "https://cuet.nta.nic.in" },
  { name: "TNEA", for: "B.E/B.Tech in Tamil Nadu colleges (Anna University counselling)", eligibility: "Class 12 (PCM) from recognised board; admission by Class 12 marks (no entrance test)", pattern: "Online counselling based on cut-off marks", syllabus: "No exam; Class 12 Physics, Chemistry, Maths marks", dates: "Registration usually May–June", url: "https://www.tneaonline.org" },
  { name: "CLAT", for: "5-year integrated LLB at National Law Universities", eligibility: "Class 12 pass; around 45% marks (verify)", pattern: "2 hours; 120 MCQs; passage-based", syllabus: "English, Current Affairs/GK, Legal Reasoning, Logical Reasoning, Quantitative Techniques", dates: "Usually December", url: "https://consortiumofnlus.ac.in" },
  { name: "NID DAT / NIFT", for: "Design (NID) and Fashion/Textile (NIFT) degrees", eligibility: "Class 12 pass (any stream)", pattern: "Prelims + studio test and interview", syllabus: "Drawing, visual ability, design aptitude, general awareness", dates: "Usually Dec–Feb", url: "https://admissions.nid.edu" },
];

export const COLLEGES = [
  { name: "IIT Madras", city: "Chennai", stream: "Engineering", exam: "JEE Advanced", fees: 250000 },
  { name: "NIT Tiruchirappalli", city: "Tiruchirappalli", stream: "Engineering", exam: "JEE Main", fees: 150000 },
  { name: "College of Engineering Guindy (Anna Univ.)", city: "Chennai", stream: "Engineering", exam: "TNEA", fees: 50000 },
  { name: "PSG College of Technology", city: "Coimbatore", stream: "Engineering", exam: "TNEA", fees: 150000 },
  { name: "VIT Vellore", city: "Vellore", stream: "Engineering", exam: "VITEEE", fees: 200000 },
  { name: "SRM Institute of Science & Technology", city: "Chennai", stream: "Engineering", exam: "SRMJEEE", fees: 250000 },
  { name: "Madras Medical College", city: "Chennai", stream: "Medical", exam: "NEET", fees: 15000 },
  { name: "JIPMER (Puducherry)", city: "Puducherry", stream: "Medical", exam: "NEET", fees: 10000 },
  { name: "Loyola College", city: "Chennai", stream: "Arts & Science", exam: "Merit / CUET", fees: 25000 },
  { name: "Madras Christian College", city: "Chennai", stream: "Arts & Science", exam: "Merit", fees: 20000 },
  { name: "PSG College of Arts & Science", city: "Coimbatore", stream: "Arts & Science", exam: "Merit", fees: 30000 },
  { name: "NIFT Chennai", city: "Chennai", stream: "Design", exam: "NIFT", fees: 200000 },
  { name: "TN Dr. Ambedkar Law University", city: "Chennai", stream: "Law", exam: "TNDALU entrance", fees: 30000 },
];

export const SCHOLARSHIPS = [
  { name: "National Scholarship Portal (central & state schemes)", who: "School to PG students by category/income", note: "One portal for many scholarships", url: "https://scholarships.gov.in" },
  { name: "Pudhumai Penn (Tamil Nadu)", who: "Girls from government schools in higher education", note: "Monthly support; verify current amount", url: "https://www.google.com/search?q=Pudhumai+Penn+scheme" },
  { name: "Tamil Pudhalvan (Tamil Nadu)", who: "Boys from government schools in higher education", note: "Monthly support; verify current rules", url: "https://www.google.com/search?q=Tamil+Pudhalvan+scheme" },
  { name: "AICTE Pragati / Saksham", who: "Girls / differently-abled students in technical degrees", note: "Check AICTE site for eligibility", url: "https://www.aicte-india.org" },
  { name: "First Graduate Scholarship (Tamil Nadu)", who: "First graduates in the family in professional courses", note: "Tuition fee support; verify", url: "https://www.google.com/search?q=Tamil+Nadu+first+graduate+scholarship" },
  { name: "Internshala", who: "Internships for students", note: "Filter by work-from-home and stipend", url: "https://internshala.com" },
  { name: "Naan Mudhalvan (Tamil Nadu)", who: "Free skill courses and training for TN students", note: "Industry-aligned courses", url: "https://www.naanmudhalvan.tn.gov.in" },
];

export const FOUNDATION_SKILLS = [
  "Clear spoken and written communication",
  "English and Tamil writing",
  "Excel or Google Sheets",
  "Basic computer and internet skills",
  "Time management",
  "Teamwork and collaboration",
];

export const PROOF_TYPES = [
  { title: "Projects", desc: "Real work you built—code on GitHub, a design portfolio, or a science model." },
  { title: "Internships", desc: "Short 4–8 week stints with a local company, lab, clinic, or startup." },
  { title: "Certificates", desc: "Verified courses from NPTEL, SWAYAM, or Naan Mudhalvan with assignments." },
  { title: "Competitions", desc: "Hackathons, case competitions, Olympiads, or college fests." },
];

export const YEAR_PLAN = [
  { stage: "Class 11–12", focus: "Strong basics in your subjects, entrance exam preparation, one or two clubs or competitions." },
  { stage: "Undergrad Year 1", focus: "Communication, typing, Excel, one core skill basics, good marks." },
  { stage: "Undergrad Year 2", focus: "Deepen the core skill, first project, join a club, first short internship or online course." },
  { stage: "Undergrad Year 3", focus: "Larger project, internship, certification, start the resume, network on LinkedIn." },
  { stage: "Undergrad Year 4", focus: "Portfolio, mock interviews, placements or higher-study exams (GATE, CAT, UPSC)." },
];

export const CLUSTER_SKILLS = {
  Technology: ["Programming", "SQL", "Problem solving", "Git", "Projects on GitHub"],
  Healthcare: ["Biology depth", "Patient communication", "Empathy", "First aid"],
  Commerce: ["Accounting", "Excel", "Taxation basics", "Financial awareness"],
  "Design and creative": ["Design tools", "Portfolio", "Storytelling", "Feedback handling"],
  "Law and government": ["Reading", "Writing", "Current affairs", "Answer writing"],
  Engineering: ["Maths", "CAD or lab tools", "Core subject strength", "Internships"],
};

export const FREE_LEARNING = [
  { name: "NPTEL / SWAYAM", topic: "Engineering, Science, Humanities & Management", note: "Free IIT/IISc video lectures; small fee only for exam certificate.", url: "https://nptel.ac.in" },
  { name: "Naan Mudhalvan", topic: "Job-ready skills for Tamil Nadu students", note: "Free industry-aligned courses through TN colleges.", url: "https://www.naanmudhalvan.tn.gov.in" },
  { name: "freeCodeCamp", topic: "Web development, Python, SQL & Data", note: "100% free interactive coding lessons and projects.", url: "https://www.freecodecamp.org" },
  { name: "Khan Academy", topic: "Maths, Physics, Chemistry, Biology & Economics", note: "Clear Class 11–12 and foundation concepts for free.", url: "https://www.khanacademy.org" },
  { name: "Spoken Tutorial (IIT Bombay)", topic: "Python, C, Linux, LibreOffice & CAD", note: "Self-paced tutorials available in Tamil and English.", url: "https://spoken-tutorial.org" },
];
