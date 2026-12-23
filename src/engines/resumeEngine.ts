import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import mammoth from "mammoth";
import type { Career, ResumeCategoryScore, ResumeFix, ResumeReport } from "../types/domain";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export async function extractTextFromFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".txt")) return await file.text();
  if (name.endsWith(".pdf")) {
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const pages: string[] = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" "));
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
  "engineered", "published", "drafted", "audited", "diagnosed", "shipped", "modeled",
];

const WEAK_PHRASES = [
  "responsible for", "worked on", "helped with", "duties included", "tasked with", "assisted in",
];

const COMMON_TYPOS = [
  "teh", "recieve", "seperate", "occured", "managment", "experiance",
  "skils", "acheivement", "collabrate", "responsibilty", "langauge", "programing",
];

const STOP_WORDS = new Set(["and", "or", "the", "for", "with", "basics", "building", "making", "to", "of", "in"]);

function extractSkillTokens(skill: string): string[] {
  return skill
    .toLowerCase()
    .replace(/[()/,]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

export function analyzeResume(rawText: string, career?: Career): ResumeReport {
  const text = (rawText || "").trim();
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
  const hasPhone = /(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){10,12}/.test(text);
  const hasLink = /(linkedin\.com|github\.com|behance\.net|dribbble\.com|portfolio|https?:\/\/)/i.test(text);
  const contactScore = (hasEmail ? 4 : 0) + (hasPhone ? 3 : 0) + (hasLink ? 3 : 0);

  const sections = [
    { name: "Education", re: /\b(education|academic|qualification|degree|b\.e|b\.tech|b\.sc|b\.com|bba|ba|class 12|hsc)\b/i },
    { name: "Skills", re: /\b(skills|technical skills|core competencies|tools|technologies)\b/i },
    { name: "Projects", re: /\b(projects|academic projects|personal projects|portfolio|case studies)\b/i },
    { name: "Experience / Internships", re: /\b(experience|internship|internships|work history|training|articleship)\b/i },
    { name: "Achievements", re: /\b(achievements|awards|certifications|certificates|honours|honors|activities)\b/i },
  ];
  const missingSections = sections.filter((s) => !s.re.test(text)).map((s) => s.name);
  const sectionsScore = (sections.length - missingSections.length) * 3;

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
  const keywordScore = careerSkills.length ? Math.round((foundSkills.length / careerSkills.length) * 30) : 15;

  const foundVerbs = STRONG_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, "i").test(lower));
  const foundWeak = WEAK_PHRASES.filter((p) => lower.includes(p));
  let verbsScore = Math.min(15, foundVerbs.length * 3);
  if (foundWeak.length > 0 && foundVerbs.length < 4) verbsScore = Math.max(0, verbsScore - foundWeak.length * 2);

  const cleanedForNumbers = text
    .replace(/\b(19|20)\d{2}\b/g, "")
    .replace(/(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){10,12}/g, "");
  const metricMatches =
    cleanedForNumbers.match(
      /(\d+(?:\.\d+)?\s*%|\d+x\b|₹\s?\d[\d,]*|\$\s?\d[\d,]*|\b\d+\+?\s*(?:users|students|projects|clients|members|hours|days|months|records|pages|bugs|tests|cases))/gi,
    ) || [];
  const quantScore = Math.min(15, metricMatches.length * 5);

  const wc = words.length;
  const lengthPts = wc >= 220 && wc <= 650 ? 4 : wc >= 120 && wc <= 850 ? 2 : 0;
  const bulletCount = lines.filter((l) => /^([•\-*▪–]|\d+\.)\s+/.test(l)).length;
  const bulletPts = bulletCount >= 5 ? 3 : bulletCount >= 2 ? 2 : 0;
  const avgWordsPerLine = lines.length ? wc / lines.length : wc;
  const densityPts = lines.length >= 12 && avgWordsPerLine <= 22 ? 3 : lines.length >= 6 ? 2 : 0;
  const layoutScore = lengthPts + bulletPts + densityPts;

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

  const categories: ResumeCategoryScore[] = [
    { key: "contact", label: "Contact & links", score: contactScore, max: 10 },
    { key: "sections", label: "Required sections", score: sectionsScore, max: 15 },
    { key: "keywords", label: "Target role keywords", score: keywordScore, max: 30 },
    { key: "verbs", label: "Action verbs", score: verbsScore, max: 15 },
    { key: "quant", label: "Measurable results", score: quantScore, max: 15 },
    { key: "layout", label: "Length & scannability", score: layoutScore, max: 10 },
    { key: "consistency", label: "Formatting consistency", score: consistencyScore, max: 5 },
  ];

  const fixes: ResumeFix[] = [];
  if (missingSkills.length > 0) {
    fixes.push({
      priority: "High",
      title: `Surface missing ${career?.title || "role"} skills you actually know`,
      why: `${missingSkills.length} target skill(s) did not appear: ${missingSkills.slice(0, 3).join(", ")}. Only list skills you can defend in an interview.`,
      before: "Skills: MS Word, Internet, Teamwork",
      after: `Skills: ${(careerSkills.slice(0, 4)).join(", ")} [only verified ones]`,
    });
  }
  if (quantScore < 10) {
    fixes.push({
      priority: "High",
      title: "Add real scope or outcomes to bullets",
      why: "Recruiters scan for concrete scale (users, time saved, records processed) — never invent fake percentages.",
      before: "Built a department attendance tool.",
      after: "Built a department attendance tool for [X students], reducing manual sheet updates by [Y min/day].",
    });
  }
  if (verbsScore < 10 || foundWeak.length > 0) {
    fixes.push({
      priority: "High",
      title: "Replace passive openers with strong verbs",
      why: foundWeak.length ? `Spotted passive phrase "${foundWeak[0]}". Start bullets with Built, Led, Analysed, or Designed.` : "Lead every bullet with a concrete past-tense verb.",
      before: "Responsible for club reports and helping event team.",
      after: "Analysed monthly club spend in Excel and coordinated [N] volunteers for the annual symposium.",
    });
  }
  if (missingSections.length > 0) {
    fixes.push({
      priority: "Medium",
      title: `Add missing headings: ${missingSections.join(", ")}`,
      why: "ATS parsers look for clean standard headings in order: Education, Skills, Projects, Experience, Achievements.",
      before: "One paragraph describing coursework and hobbies.",
      after: "Separate plain headings: Education | Skills | Projects | Internships | Achievements.",
    });
  }
  if (contactScore < 10) {
    const missingContact = [!hasEmail && "email", !hasPhone && "phone number", !hasLink && "GitHub / LinkedIn / portfolio link"].filter(Boolean);
    fixes.push({
      priority: "Medium",
      title: `Add ${missingContact.join(" and ")}`,
      why: "Hiring teams need a direct contact and a clickable link proving your work.",
      before: "Name | Chennai",
      after: "Name | Chennai | +91 XXXXX XXXXX | name@domain.com | linkedin.com/in/handle",
    });
  }
  if (layoutScore < 7) {
    fixes.push({
      priority: "Low",
      title: wc < 220 ? "Expand project details with outcomes" : wc > 650 ? "Trim resume down to 1 focused page" : "Convert paragraphs to short bullets",
      why: `Current length: ${wc} words. Target 250–600 words on 1 clean single-column page.`,
      before: "In my 3rd year I worked with a team on a library portal...",
      after: "• Built a library lookup app using React and SQL covering [N] catalog items.",
    });
  }
  if (consistencyScore < 5) {
    fixes.push({
      priority: "Low",
      title: "Standardize dates and fix typos",
      why: [
        foundTypos.length && `Check spelling of "${foundTypos[0]}"`,
        hasRepeatedWord && "Repeated consecutive word found",
        mixedDates && "Mixed date formats (use e.g. Jan 2025 – Mar 2025 consistently)",
      ].filter(Boolean).join(". "),
      before: "01/2024 - March 2025 | Managment",
      after: "Jan 2024 – Mar 2025 | Management",
    });
  }

  return {
    id: `res_${Date.now()}`,
    careerId: career?.id || "general",
    careerTitle: career?.title || "General Role",
    totalScore: categories.reduce((s, c) => s + c.score, 0),
    wordCount: wc,
    categories,
    foundSkills,
    missingSkills,
    fixes,
    date: new Date().toISOString(),
  };
}

export const RESUME_TIPS = [
  "Keep fresher resumes to 1 clean page with no multi-column tables, graphics, or photos.",
  "Order: Contact, 2-line Summary, Education, Skills, Projects, Internships, Achievements.",
  "Every bullet = Action verb + what you built/did + real outcome (use placeholders if unknown).",
  "Match the role's keywords honestly — never add a tool you cannot discuss.",
  "Save as text-selectable PDF named FirstLast_Role.pdf.",
];
