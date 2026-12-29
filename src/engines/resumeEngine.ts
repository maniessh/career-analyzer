import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import mammoth from "mammoth";
import type { AtsIssue, Career, ResumeCategoryScore, ResumeFix, ResumeReport } from "../types/domain";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export async function extractTextFromFile(file: File): Promise<{ text: string; health: string }> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".txt")) {
    return { text: await file.text(), health: "Plain text (.txt) — 100% ATS readable" };
  }
  if (name.endsWith(".pdf")) {
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const pages: string[] = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" "));
    }
    const text = pages.join("\n");
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const health =
      words < 40
        ? `Low text extracted (${words} words) — likely image/scanned PDF`
        : pdf.numPages > 2
          ? `PDF (${pdf.numPages} pages) — trim to 1–2 pages for fresher roles`
          : `PDF (${pdf.numPages} page${pdf.numPages === 1 ? "" : "s"}, text-selectable) — ATS readable`;
    return { text, health };
  }
  if (name.endsWith(".docx")) {
    const buf = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buf });
    return {
      text: result.value || "",
      health: "DOCX extracted cleanly — compatible with Workday/Taleo/Greenhouse",
    };
  }
  throw new Error("Please upload a PDF, DOCX, or TXT file.");
}

const STRONG_VERBS = [
  "built", "led", "analysed", "analyzed", "developed", "designed", "created",
  "implemented", "improved", "increased", "reduced", "managed", "organised",
  "organized", "researched", "launched", "automated", "mentored", "presented",
  "coordinated", "tested", "solved", "architected", "optimized", "delivered",
  "engineered", "published", "drafted", "audited", "diagnosed", "shipped",
  "modeled", "deployed", "integrated", "streamlined", "accelerated", "migrated",
];

const WEAK_PHRASES = [
  "responsible for", "worked on", "helped with", "duties included", "tasked with", "assisted in",
];

const CLICHES = [
  "hardworking", "go-getter", "team player", "synergy", "self-starter",
  "think outside the box", "detail-oriented", "results-driven", "dynamic",
  "passionate", "fast learner", "highly motivated",
];

const SOFT_SKILLS = [
  "communication", "leadership", "teamwork", "collaboration", "problem solving",
  "analytical", "adaptability", "time management", "mentoring", "presentation",
  "stakeholder", "negotiation", "agile", "scrum", "ownership",
];

const COMMON_TYPOS = [
  "teh", "recieve", "seperate", "occured", "managment", "experiance",
  "skils", "acheivement", "collabrate", "responsibilty", "langauge", "programing",
];

const STOP_WORDS = new Set([
  "and", "or", "the", "for", "with", "basics", "building", "making", "to", "of", "in", "on", "at",
  "by", "is", "are", "be", "will", "you", "your", "our", "we", "they", "their", "this", "that",
  "from", "as", "an", "a", "have", "has", "had", "can", "able", "must", "should", "plus", "good",
  "strong", "experience", "years", "year", "work", "working", "role", "job", "team", "skills",
  "knowledge", "understanding", "ability", "degree", "bachelor", "master", "preferred", "required",
  "using", "such", "well", "into", "about", "like", "more", "all", "any", "both", "who", "what",
  "when", "where", "how", "also", "other", "related", "including", "across", "within", "new",
]);

function extractSkillTokens(skill: string): string[] {
  return skill
    .toLowerCase()
    .replace(/[()/,]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function extractJdKeywords(jdText: string): string[] {
  if (!jdText.trim()) return [];
  const freq = new Map<string, number>();
  const rawTokens = jdText
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));

  for (const tok of rawTokens) {
    freq.set(tok, (freq.get(tok) || 0) + 1);
  }
  return [...freq.entries()]
    .filter(([tok, count]) => count >= 2 || /^[a-z+#.]{2,}$/.test(tok) && /(sql|aws|gcp|git|api|css|html|react|node|java|python|docker|figma|excel|powerbi|tableau|linux|cad|matlab|verilog|vlsi|spark|kafka|redis|mongo|ts|typescript|javascript|c\+\+|kotlin|swift|flutter|django|flask|spring|kubernetes|terraform|pandas|numpy|pytorch|tensorflow|nlp|seo|ga4|crm|tally|sap|gst|ifrs|audit|autocad|revit|solidworks|jira|scrum|agile)/.test(tok))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 24)
    .map(([tok]) => tok);
}

export function analyzeResume(
  rawText: string,
  career?: Career,
  options?: { jobDescription?: string; fileHealth?: string },
): ResumeReport {
  const text = (rawText || "").trim();
  const jdText = (options?.jobDescription || "").trim();
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  // 1. Contact & Searchability (10 pts)
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
  const hasPhone = /(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){10,12}/.test(text);
  const hasLinkedIn = /linkedin\.com/i.test(text);
  const hasPortfolio = /(github\.com|behance\.net|dribbble\.com|portfolio|vercel\.app|netlify\.app|https?:\/\/)/i.test(text);
  const contactScore = (hasEmail ? 3 : 0) + (hasPhone ? 3 : 0) + (hasLinkedIn ? 2 : 0) + (hasPortfolio ? 2 : 0);

  // 2. Sections & Parsing (15 pts)
  const sections = [
    { name: "Education", re: /\b(education|academic|qualification|degree|b\.e|b\.tech|b\.sc|b\.com|bba|ba|class 12|hsc)\b/i },
    { name: "Skills", re: /\b(skills|technical skills|core competencies|tools|technologies)\b/i },
    { name: "Projects", re: /\b(projects|academic projects|personal projects|portfolio|case studies)\b/i },
    { name: "Experience / Internships", re: /\b(experience|internship|internships|work history|training|articleship)\b/i },
    { name: "Achievements", re: /\b(achievements|awards|certifications|certificates|honours|honors|activities)\b/i },
  ];
  const missingSections = sections.filter((s) => !s.re.test(text)).map((s) => s.name);
  const sectionsScore = (sections.length - missingSections.length) * 3;

  // 3. Target Role & JD Keywords (30 pts)
  const careerSkills = career?.skills || [];
  const foundSkills: string[] = [];
  const missingSkills: string[] = [];
  careerSkills.forEach((skill) => {
    const tokens = extractSkillTokens(skill);
    const fullPhrase = skill.toLowerCase().replace(/[()]/g, "");
    const matched = lower.includes(fullPhrase) || tokens.some((t) => lower.includes(t));
    if (matched) foundSkills.push(skill);
    else missingSkills.push(skill);
  });

  const jdKeywords = extractJdKeywords(jdText);
  const jdKeywordsFound = jdKeywords.filter((k) => lower.includes(k));
  const jdKeywordsMissing = jdKeywords.filter((k) => !lower.includes(k));
  const jdMatchScore = jdKeywords.length
    ? Math.round((jdKeywordsFound.length / jdKeywords.length) * 100)
    : undefined;

  const roleRatio = careerSkills.length ? foundSkills.length / careerSkills.length : 0.5;
  const keywordScore = jdKeywords.length
    ? Math.round(roleRatio * 14 + (jdKeywordsFound.length / jdKeywords.length) * 16)
    : Math.round(roleRatio * 30);

  // Soft skills audit
  const softSkillsFound = SOFT_SKILLS.filter((s) => lower.includes(s));
  const softSkillsMissing = SOFT_SKILLS.filter((s) => !lower.includes(s)).slice(0, 6);

  // 4. Action Verbs & Repetition (15 pts)
  const verbCounts = new Map<string, number>();
  STRONG_VERBS.forEach((v) => {
    const matches = lower.match(new RegExp(`\\b${v}\\b`, "gi"));
    if (matches?.length) verbCounts.set(v, matches.length);
  });
  const foundVerbs = [...verbCounts.keys()];
  const repeatedVerbs = [...verbCounts.entries()]
    .filter(([, count]) => count >= 3)
    .map(([verb, count]) => `${verb} (${count}x)`);
  const foundWeak = WEAK_PHRASES.filter((p) => lower.includes(p));
  const clichesFound = CLICHES.filter((c) => lower.includes(c));
  const firstPersonHits = (text.match(/\b(I|me|my|myself)\b/g) || []).length;

  let verbsScore = Math.min(15, foundVerbs.length * 3);
  if (foundWeak.length > 0 && foundVerbs.length < 5) verbsScore -= foundWeak.length * 2;
  if (clichesFound.length >= 2) verbsScore -= 2;
  if (repeatedVerbs.length > 0) verbsScore -= 1;
  verbsScore = Math.max(0, Math.min(15, verbsScore));

  // 5. Quantified Impact (15 pts)
  const cleanedForNumbers = text
    .replace(/\b(19|20)\d{2}\b/g, "")
    .replace(/(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){10,12}/g, "");
  const metricMatches =
    cleanedForNumbers.match(
      /(\d+(?:\.\d+)?\s*%|\d+x\b|₹\s?\d[\d,]*|\$\s?\d[\d,]*|\b\d+\+?\s*(?:users|students|projects|clients|members|hours|days|months|records|pages|bugs|tests|cases|ms|sec|seconds|commits|endpoints|downloads|views|teams))/gi,
    ) || [];
  const quantScore = Math.min(15, metricMatches.length * 5);

  // 6. ATS Formatting & Scannability (10 pts)
  const wc = words.length;
  const bulletLines = lines.filter((l) => /^([•\-*▪–]|\d+\.)\s+/.test(l));
  const bulletCount = bulletLines.length;
  const avgBulletWords = bulletCount
    ? Math.round(bulletLines.reduce((sum, l) => sum + l.split(/\s+/).length, 0) / bulletCount)
    : 0;
  const pipeCount = (text.match(/\|/g) || []).length;
  const multiColumnHint = pipeCount >= 8 || /\t{2,}/.test(text);
  const emojiOrSpecial = /[\u{1F300}-\u{1FAFF}✓★◆●]/u.test(text);

  const lengthPts = wc >= 250 && wc <= 650 ? 4 : wc >= 150 && wc <= 850 ? 2 : 0;
  const bulletPts = bulletCount >= 5 ? 3 : bulletCount >= 2 ? 2 : 0;
  const avgWordsPerLine = lines.length ? wc / lines.length : wc;
  let densityPts = lines.length >= 12 && avgWordsPerLine <= 22 ? 3 : lines.length >= 6 ? 2 : 0;
  if (multiColumnHint) densityPts = Math.max(0, densityPts - 1);
  if (emojiOrSpecial) densityPts = Math.max(0, densityPts - 1);
  const layoutScore = lengthPts + bulletPts + densityPts;

  // 7. Grammar & Date Consistency (5 pts)
  const hasRepeatedWord = /\b([a-z]{2,})\s+\1\b/i.test(text);
  const foundTypos = COMMON_TYPOS.filter((t) => new RegExp(`\\b${t}\\b`, "i").test(lower));
  const hasSlashDates = /\b\d{1,2}\/\d{2,4}\b/.test(text);
  const hasMonthDates = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}\b/i.test(text);
  const mixedDates = hasSlashDates && hasMonthDates;
  let consistencyScore = 5;
  if (hasRepeatedWord) consistencyScore -= 2;
  if (foundTypos.length) consistencyScore -= 2;
  if (mixedDates) consistencyScore -= 1;
  consistencyScore = Math.max(0, consistencyScore);

  const totalScore = Math.max(
    0,
    Math.min(100, contactScore + sectionsScore + keywordScore + verbsScore + quantScore + layoutScore + consistencyScore),
  );
  const grade: ResumeReport["grade"] =
    totalScore >= 85 ? "Excellent" : totalScore >= 70 ? "Strong" : totalScore >= 50 ? "Needs Work" : "Critical";

  const categories: ResumeCategoryScore[] = [
    { key: "contact", label: "Contact & links", score: contactScore, max: 10 },
    { key: "sections", label: "Required sections", score: sectionsScore, max: 15 },
    { key: "keywords", label: jdKeywords.length ? "Role + JD keyword match" : "Target role keywords", score: keywordScore, max: 30 },
    { key: "verbs", label: "Action verbs & tone", score: verbsScore, max: 15 },
    { key: "quant", label: "Measurable impact", score: quantScore, max: 15 },
    { key: "layout", label: "ATS formatting", score: layoutScore, max: 10 },
    { key: "consistency", label: "Dates & spelling", score: consistencyScore, max: 5 },
  ];

  // ATS Diagnostic Checklist (Jobscan / Resume Worded style)
  const atsIssues: AtsIssue[] = [
    {
      severity: hasEmail && hasPhone ? "pass" : "critical",
      group: "Searchability",
      label: "Email & phone number",
      detail: hasEmail && hasPhone ? "Both email and phone detected cleanly." : "Missing email or 10-digit phone number in header.",
    },
    {
      severity: hasLinkedIn && hasPortfolio ? "pass" : hasLinkedIn || hasPortfolio ? "warning" : "critical",
      group: "Searchability",
      label: "LinkedIn & portfolio URL",
      detail: hasLinkedIn && hasPortfolio
        ? "LinkedIn and project/GitHub link both found."
        : "Include clickable LinkedIn + GitHub/portfolio link so recruiters verify proof.",
    },
    {
      severity: missingSections.length === 0 ? "pass" : missingSections.length <= 2 ? "warning" : "critical",
      group: "Parsing",
      label: "Standard ATS section headings",
      detail: missingSections.length === 0 ? "All 5 core sections detected." : `Missing: ${missingSections.join(", ")}.`,
    },
    {
      severity: multiColumnHint || emojiOrSpecial ? "warning" : "pass",
      group: "Parsing",
      label: "Single-column clean characters",
      detail: multiColumnHint
        ? "Detected repeated pipes/tabs — multi-column tables can scramble text inside ATS parsers."
        : emojiOrSpecial
          ? "Special decorative icons/emojis detected — stick to plain bullets (• or -)."
          : "No risky table delimiters or decorative glyphs spotted.",
    },
    {
      severity: metricMatches.length >= 3 ? "pass" : metricMatches.length >= 1 ? "warning" : "critical",
      group: "Impact",
      label: "Quantified achievements",
      detail: `${metricMatches.length} measurable outcome(s) found (aim for 3+ using %, ₹, users, time saved).`,
    },
    {
      severity: firstPersonHits === 0 ? "pass" : "warning",
      group: "Impact",
      label: "Third-person implied voice",
      detail: firstPersonHits === 0 ? "Clean resume style without 'I / me / my'." : `Found ${firstPersonHits} first-person pronoun(s) — drop 'I' / 'my' and start with verbs.`,
    },
    {
      severity: clichesFound.length === 0 ? "pass" : "warning",
      group: "Skills",
      label: "Buzzword & cliché check",
      detail: clichesFound.length === 0
        ? "No empty clichés spotted."
        : `Replace generic terms (${clichesFound.slice(0, 3).join(", ")}) with concrete skills or outcomes.`,
    },
    {
      severity: bulletCount >= 5 && (avgBulletWords >= 8 && avgBulletWords <= 28) ? "pass" : "warning",
      group: "Formatting",
      label: "Bullet count & length",
      detail: bulletCount === 0
        ? "No bullet points detected — break paragraphs into scannable bullets."
        : `${bulletCount} bullets averaging ${avgBulletWords} words (sweet spot: 12–26 words).`,
    },
    {
      severity: wc >= 250 && wc <= 650 ? "pass" : "warning",
      group: "Formatting",
      label: "Ideal 1-page length",
      detail: `${wc} words (target 250–650 words for campus / fresher 1-page resumes).`,
    },
  ];
  if (jdKeywords.length > 0) {
    atsIssues.unshift({
      severity: (jdMatchScore || 0) >= 70 ? "pass" : (jdMatchScore || 0) >= 45 ? "warning" : "critical",
      group: "Skills",
      label: "Job description match rate",
      detail: `${jdMatchScore}% match (${jdKeywordsFound.length}/${jdKeywords.length} JD keywords found). Aim for 70%+ honestly.`,
    });
  }

  const fixes: ResumeFix[] = [];
  if (jdKeywordsMissing.length > 0) {
    fixes.push({
      priority: "High",
      title: `Add ${Math.min(5, jdKeywordsMissing.length)} relevant Job Description keywords`,
      why: `Your JD match is ${jdMatchScore}%. Missing: ${jdKeywordsMissing.slice(0, 6).join(", ")}. Add only skills you have genuinely practiced.`,
      before: "Worked on backend services and database queries.",
      after: `Built backend APIs using ${jdKeywordsMissing.slice(0, 2).join(" and ")} [only if true] serving [N] test requests.`,
    });
  }
  if (missingSkills.length > 0) {
    fixes.push({
      priority: "High",
      title: `Surface missing ${career?.title || "role"} skills you actually know`,
      why: `${missingSkills.length} target skill(s) absent: ${missingSkills.slice(0, 4).join(", ")}.`,
      before: "Skills: MS Word, Internet, Teamwork",
      after: `Skills: ${careerSkills.slice(0, 4).join(", ")} [only verified ones]`,
    });
  }
  if (quantScore < 10) {
    fixes.push({
      priority: "High",
      title: "Add real scope or measurable outcomes",
      why: "ATS + recruiters rank resumes higher when bullets quantify scale (users, speed, accuracy, ₹, hours saved).",
      before: "Built a department attendance tool.",
      after: "Built a department attendance tool for [120+ students], cutting manual sheet entry from [30 min] to [5 min].",
    });
  }
  if (verbsScore < 10 || foundWeak.length > 0 || repeatedVerbs.length > 0) {
    fixes.push({
      priority: "High",
      title: "Vary strong action verbs & cut passive openers",
      why: [
        foundWeak.length ? `Passive phrase "${foundWeak[0]}" found.` : "",
        repeatedVerbs.length ? `Overused verbs: ${repeatedVerbs.join(", ")}.` : "",
      ].filter(Boolean).join(" ") || "Start every bullet with a concrete past-tense verb.",
      before: "Responsible for club reports and helped event team.",
      after: "Analysed monthly club spend in Excel and coordinated [N] volunteers for the annual symposium.",
    });
  }
  if (clichesFound.length > 0 || firstPersonHits > 0) {
    fixes.push({
      priority: "Medium",
      title: "Remove buzzwords and first-person pronouns",
      why: [
        clichesFound.length ? `Generic cliché(s): ${clichesFound.slice(0, 3).join(", ")}.` : "",
        firstPersonHits ? `${firstPersonHits} 'I/me/my' pronoun(s) found.` : "",
      ].filter(Boolean).join(" "),
      before: "I am a hardworking team player passionate about coding.",
      after: "Delivered 2 React + SQL team projects on schedule across 4-member sprints.",
    });
  }
  if (missingSections.length > 0) {
    fixes.push({
      priority: "Medium",
      title: `Add missing headings: ${missingSections.join(", ")}`,
      why: "ATS parsers expect plain standard headings: Education, Skills, Projects, Experience, Achievements.",
      before: "One paragraph describing coursework and hobbies.",
      after: "Separate plain headings: Education | Skills | Projects | Internships | Achievements.",
    });
  }
  if (contactScore < 10) {
    const missingContact = [!hasEmail && "email", !hasPhone && "phone number", !hasLinkedIn && "LinkedIn URL", !hasPortfolio && "GitHub / portfolio URL"].filter(Boolean);
    fixes.push({
      priority: "Medium",
      title: `Add ${missingContact.join(", ")}`,
      why: "Recruiters expect direct contact info plus clickable proof of your work.",
      before: "Name | Chennai",
      after: "Name | Chennai | +91 XXXXX XXXXX | name@domain.com | linkedin.com/in/id | github.com/id",
    });
  }
  if (consistencyScore < 5) {
    fixes.push({
      priority: "Low",
      title: "Standardize dates and fix typos",
      why: [
        foundTypos.length && `Check spelling of "${foundTypos[0]}"`,
        hasRepeatedWord && "Repeated consecutive word found",
        mixedDates && "Mixed date formats (use e.g. Jan 2025 – Mar 2025 everywhere)",
      ].filter(Boolean).join(". "),
      before: "01/2024 - March 2025 | Managment",
      after: "Jan 2024 – Mar 2025 | Management",
    });
  }

  return {
    id: `res_${Date.now()}`,
    careerId: career?.id || "general",
    careerTitle: career?.title || "General Role",
    totalScore,
    grade,
    wordCount: wc,
    bulletCount,
    avgBulletWords,
    fileHealth: options?.fileHealth || "Pasted text",
    hasJobDescription: jdKeywords.length > 0,
    jdMatchScore,
    jdKeywordsFound,
    jdKeywordsMissing,
    softSkillsFound,
    softSkillsMissing,
    clichesFound,
    repeatedVerbs,
    metricCount: metricMatches.length,
    atsIssues,
    categories,
    foundSkills,
    missingSkills,
    fixes,
    date: new Date().toISOString(),
  };
}

export const RESUME_TIPS = [
  "Use a single-column layout — no tables, text boxes, graphics, or headshots.",
  "Standard headings only: Education, Skills, Projects, Experience, Achievements.",
  "Match exact keywords from the job description honestly (aim for 70%+).",
  "Every bullet = Strong verb + what you built + measurable result (%, ₹, users, time).",
  "Export as text-selectable PDF named FirstLast_Role.pdf (never a scanned image).",
];

export const SAMPLE_RESUME_TEXT = `Arjun Kumar
Chennai, India | +91 98765 43210 | arjun.kumar@example.com | linkedin.com/in/arjunkumar | github.com/arjunkumar

EDUCATION
B.E. Computer Science and Engineering — Anna University Affiliated College | 2023 – 2027 | CGPA: 8.4/10

SKILLS
Python, JavaScript, TypeScript, React, SQL, Git, HTML, CSS, Data Structures, REST APIs, Communication, Teamwork

PROJECTS
• Built a campus library lookup portal using React and SQL serving 450+ students and reducing book search time by 60%.
• Developed a Python data pipeline that cleaned 12,000+ attendance records and automated weekly PDF summaries.
• Designed a REST API backend with authentication and automated 35 unit tests using GitHub Actions.

INTERNSHIPS
• Software Engineering Intern — Local Startup (May 2025 – Jul 2025): Implemented responsive dashboard charts and reduced page load latency by 25%.

ACHIEVEMENTS
• Winner, College Hackathon 2025 (40 teams) for building an accessible timetable assistant.
• Completed NPTEL Programming in Python certification (Elite + Silver).`;

export const SAMPLE_JD_TEXT = `Software Engineer Intern / Fresher
Requirements:
- Strong fundamentals in Python, JavaScript, TypeScript, React, SQL, and REST APIs.
- Familiarity with Git, Docker, AWS cloud basics, CI/CD, and automated testing.
- Experience writing clean Data Structures & Algorithms solutions.
- Good communication, teamwork, problem solving, and agile collaboration skills.`;
