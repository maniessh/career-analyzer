import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import mammoth from "mammoth";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export async function extractTextFromFile(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith(".txt")) {
    return await file.text();
  }
  if (name.endsWith(".pdf")) {
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const pages = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => item.str).join(" "));
    }
    return pages.join("\n");
  }
  if (name.endsWith(".docx")) {
    const buf = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buf });
    return result.value || "";
  }
  throw new Error("Please upload a PDF, DOCX, or TXT file.");
}

const STRONG_VERBS = [
  "built", "led", "analysed", "analyzed", "developed", "designed", "created",
  "implemented", "improved", "increased", "reduced", "managed", "organised",
  "organized", "researched", "launched", "automated", "mentored", "presented",
  "coordinated", "tested", "solved", "architected", "optimized", "delivered",
  "engineered", "published", "drafted", "audited", "diagnosed",
];

const WEAK_PHRASES = [
  "responsible for", "worked on", "helped with", "duties included", "tasked with", "assisted in",
];

const COMMON_TYPOS = [
  "teh", "recieve", "seperate", "occured", "managment", "experiance",
  "skils", "acheivement", "collabrate", "responsibilty", "langauge", "programing",
];

const STOP_WORDS = new Set(["and", "or", "the", "for", "with", "basics", "building", "making", "to", "of", "in"]);

function extractSkillTokens(skill) {
  return skill
    .toLowerCase()
    .replace(/[()/,]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

export function analyzeResume(rawText, career) {
  const text = (rawText || "").trim();
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  // 1. Contact & links (10 pts)
  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
  const hasPhone = /(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){10,12}/.test(text);
  const hasLink = /(linkedin\.com|github\.com|behance\.net|dribbble\.com|portfolio|https?:\/\/)/i.test(text);
  const contactScore = (hasEmail ? 4 : 0) + (hasPhone ? 3 : 0) + (hasLink ? 3 : 0);

  // 2. Required sections (15 pts)
  const sections = [
    { name: "Education", re: /\b(education|academic|qualification|degree|b\.e|b\.tech|b\.sc|b\.com|class 12|hsc)\b/i },
    { name: "Skills", re: /\b(skills|technical skills|core competencies|tools|technologies)\b/i },
    { name: "Projects", re: /\b(projects|academic projects|personal projects)\b/i },
    { name: "Experience / Internships", re: /\b(experience|internship|internships|work history|training)\b/i },
    { name: "Achievements", re: /\b(achievements|awards|certifications|certificates|honours|honors|activities)\b/i },
  ];
  const missingSections = sections.filter((s) => !s.re.test(text)).map((s) => s.name);
  const sectionsScore = (sections.length - missingSections.length) * 3;

  // 3. Keyword match (30 pts)
  const careerSkills = career?.skills || [];
  const foundSkills = [];
  const missingSkills = [];
  careerSkills.forEach((skill) => {
    const tokens = extractSkillTokens(skill);
    const fullPhrase = skill.toLowerCase().replace(/[()]/g, "");
    const matched = lower.includes(fullPhrase) || tokens.some((t) => lower.includes(t));
    if (matched) foundSkills.push(skill);
    else missingSkills.push(skill);
  });
  const keywordScore = careerSkills.length
    ? Math.round((foundSkills.length / careerSkills.length) * 30)
    : 15;

  // 4. Strong action verbs (15 pts)
  const foundVerbs = STRONG_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, "i").test(lower));
  const foundWeak = WEAK_PHRASES.filter((p) => lower.includes(p));
  let verbsScore = Math.min(15, foundVerbs.length * 3);
  if (foundWeak.length > 0 && foundVerbs.length < 4) {
    verbsScore = Math.max(0, verbsScore - foundWeak.length * 2);
  }

  // 5. Quantified results (15 pts)
  const cleanedForNumbers = text.replace(/\b(19|20)\d{2}\b/g, "").replace(/(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){10,12}/g, "");
  const metricMatches = cleanedForNumbers.match(/(\d+(?:\.\d+)?\s*%|\d+x\b|₹\s?\d[\d,]*|\$\s?\d[\d,]*|\b\d+\+?\s*(?:users|students|projects|clients|members|hours|days|months|records|pages|bugs|tests))/gi) || [];
  const quantScore = Math.min(15, metricMatches.length * 5);

  // 6. Length and layout (10 pts)
  const wc = words.length;
  const lengthPts = wc >= 220 && wc <= 650 ? 4 : wc >= 120 && wc <= 850 ? 2 : 0;
  const bulletCount = lines.filter((l) => /^([•\-*▪–]|\d+\.)\s+/.test(l)).length;
  const bulletPts = bulletCount >= 5 ? 3 : bulletCount >= 2 ? 2 : 0;
  const avgWordsPerLine = lines.length ? wc / lines.length : wc;
  const densityPts = lines.length >= 12 && avgWordsPerLine <= 22 ? 3 : lines.length >= 6 ? 2 : 0;
  const layoutScore = lengthPts + bulletPts + densityPts;

  // 7. Consistency (5 pts)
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

  const categories = [
    { key: "contact", label: "Contact and links", score: contactScore, max: 10 },
    { key: "sections", label: "Required sections", score: sectionsScore, max: 15 },
    { key: "keywords", label: "Keyword match", score: keywordScore, max: 30 },
    { key: "verbs", label: "Strong action verbs", score: verbsScore, max: 15 },
    { key: "quant", label: "Quantified results", score: quantScore, max: 15 },
    { key: "layout", label: "Length and layout", score: layoutScore, max: 10 },
    { key: "consistency", label: "Consistency", score: consistencyScore, max: 5 },
  ];

  const totalScore = categories.reduce((s, c) => s + c.score, 0);

  // Build prioritized "Fix these first" list with before/after examples
  const fixes = [];
  if (missingSkills.length > 0) {
    fixes.push({
      priority: "High",
      title: `Add missing ${career?.title || "career"} keywords`,
      why: `Your resume is missing ${missingSkills.length} key skills: ${missingSkills.slice(0, 3).join(", ")}.`,
      before: "Skills: Microsoft Word, Internet, Teamwork",
      after: `Skills: ${careerSkills.slice(0, 4).join(", ")}`,
    });
  }
  if (quantScore < 10) {
    fixes.push({
      priority: "High",
      title: "Add numbers to show your results",
      why: "Employers scan for numbers (%, counts, time saved) to judge real impact.",
      before: "Built a student attendance app for college.",
      after: "Built a student attendance app used by 120+ classmates, cutting roll-call time by 40%.",
    });
  }
  if (verbsScore < 10 || foundWeak.length > 0) {
    fixes.push({
      priority: "High",
      title: "Replace passive phrases with action verbs",
      why: foundWeak.length ? `Avoid weak phrases like "${foundWeak[0]}". Start every bullet with a verb.` : "Use strong verbs like Built, Led, Analysed, Designed, or Improved.",
      before: "Responsible for making reports and helping the club team.",
      after: "Analysed monthly club budgets in Excel and led a 5-member team for the annual fest.",
    });
  }
  if (missingSections.length > 0) {
    fixes.push({
      priority: "Medium",
      title: `Add missing sections: ${missingSections.join(", ")}`,
      why: "Fresher resumes should follow a clear order: Contact, Summary, Education, Skills, Projects, Internships, Achievements.",
      before: "One long paragraph listing college and hobbies.",
      after: "Clear headings: Education, Skills, Projects, Internships, Achievements.",
    });
  }
  if (contactScore < 10) {
    const missingContact = [!hasEmail && "email", !hasPhone && "phone number", !hasLink && "LinkedIn or GitHub link"].filter(Boolean);
    fixes.push({
      priority: "Medium",
      title: `Include ${missingContact.join(" and ")}`,
      why: "Recruiters need a direct way to reach you and view proof of your work.",
      before: "Arun Kumar | Chennai",
      after: "Arun Kumar | Chennai | +91 98765 43210 | arun@email.com | github.com/arunk",
    });
  }
  if (layoutScore < 7) {
    fixes.push({
      priority: "Low",
      title: wc < 220 ? "Expand your project details" : wc > 650 ? "Trim your resume to 1 page" : "Use clear bullet points",
      why: `Your resume is ${wc} words. Aim for 250–600 words on 1 clean page with bullet points.`,
      before: "I worked on a project in my third year where we created a website...",
      after: "• Built a responsive library portal using React and SQL for 300+ books.",
    });
  }
  if (consistencyScore < 5) {
    fixes.push({
      priority: "Low",
      title: "Fix formatting consistency and typos",
      why: [
        foundTypos.length && `Possible typo: "${foundTypos[0]}"`,
        hasRepeatedWord && "Repeated consecutive word detected",
        mixedDates && "Use one date format everywhere (e.g., Jan 2025 – Mar 2025)",
      ].filter(Boolean).join(". "),
      before: "01/2024 - March 2025 | Managment team",
      after: "Jan 2024 – Mar 2025 | Management team",
    });
  }

  return {
    totalScore,
    wordCount: wc,
    categories,
    foundSkills,
    missingSkills,
    fixes,
    date: new Date().toISOString(),
  };
}

export const RESUME_TIPS = [
  "One page for fresher resumes, simple layout, no photos, tables or columns.",
  "Order: Contact, Summary (2 lines), Education, Skills, Projects, Internships, Achievements.",
  "Each bullet: action verb, what you did, result (number if possible).",
  "Use the job's own keywords honestly. Never list a skill you can't discuss.",
  "Link to real work: GitHub, portfolio, certificates.",
  "Save as PDF with a clear file name, like Name_Role.pdf.",
];
