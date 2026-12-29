import { CUTOFF_RULES } from "../data/cutoffs";
import type { College, CutoffEligibilityResult, CutoffRecord, CutoffRule, MatchBucket } from "../types/domain";

export function calculateTneaCutoff(maths: number, physics: number, chemistry: number): number {
  const clamp = (n: number) => Math.min(100, Math.max(0, Number.isFinite(n) ? n : 0));
  const m = clamp(maths);
  const p = clamp(physics);
  const c = clamp(chemistry);
  return Math.round((m + p / 2 + c / 2) * 100) / 100;
}

export function checkTneaEligibility(params: {
  maths: number;
  physics: number;
  chemistry: number;
  category?: string;
  board?: string;
}): CutoffEligibilityResult {
  const { maths, physics, chemistry, category = "OC", board = "TN State Board (HSC)" } = params;
  const passMark = /cbse|icse|isc/i.test(board) ? 33 : 35;
  const subjects: [string, number][] = [
    ["Mathematics", maths],
    ["Physics", physics],
    ["Chemistry", chemistry],
  ];

  const invalidInputs = subjects
    .filter(([, mark]) => !Number.isFinite(mark) || mark < 0 || mark > 100)
    .map(([name]) => name);

  const failedSubjects = subjects
    .filter(([, mark]) => Number.isFinite(mark) && mark >= 0 && mark < passMark)
    .map(([name, mark]) => ({ name, mark, passMark }));

  const valid = invalidInputs.length === 0;
  const aggregatePct = valid
    ? Math.round(((maths + physics + chemistry) / 300) * 10000) / 100
    : 0;
  const upperCat = category.toUpperCase();
  const isScSt = ["SC", "SCA", "ST"].includes(upperCat);
  const isBcMbc = ["BC", "BCM", "MBC", "DNC", "OBC", "OBC-NCL"].includes(upperCat);
  const minAggregatePct = isScSt ? 0 : isBcMbc ? 40 : 45;
  const aggregatePassed = valid && (isScSt || aggregatePct >= minAggregatePct);

  if (!valid) {
    return {
      eligible: false,
      invalidInputs,
      failedSubjects,
      aggregatePct: 0,
      minAggregatePct,
      aggregatePassed: false,
      statusLabel: "Invalid marks",
      message: `Enter marks between 0 and 100 for: ${invalidInputs.join(", ")}.`,
    };
  }

  if (failedSubjects.length > 0) {
    const names = failedSubjects.map((s) => `${s.name} (${s.mark}/${passMark} min)`).join(", ");
    return {
      eligible: false,
      invalidInputs,
      failedSubjects,
      aggregatePct,
      minAggregatePct,
      aggregatePassed,
      statusLabel: "Fail mark detected — Not eligible",
      message: `You scored below the subject pass mark (${passMark}/100) in ${names}. Engineering counselling (TNEA) requires passing all PCM subjects first. Clear the supplementary/arrear exam before applying.`,
    };
  }

  if (!aggregatePassed) {
    return {
      eligible: false,
      invalidInputs,
      failedSubjects,
      aggregatePct,
      minAggregatePct,
      aggregatePassed,
      statusLabel: "Below minimum aggregate",
      message: `Your PCM aggregate is ${aggregatePct}%, below the typical ${minAggregatePct}% minimum required for ${category} category in TNEA B.E./B.Tech counselling.`,
    };
  }

  return {
    eligible: true,
    invalidInputs,
    failedSubjects: [],
    aggregatePct,
    minAggregatePct,
    aggregatePassed: true,
    statusLabel: "Eligible for counselling",
    message: isScSt
      ? `All PCM subjects passed (≥ ${passMark}/100) with ${aggregatePct}% aggregate. Official TNEA rules require pass marks only for ${category}.`
      : `All PCM subjects passed (≥ ${passMark}/100) with ${aggregatePct}% aggregate (min ${minAggregatePct}% for ${category}).`,
  };
}

export function getCutoffRule(examId: string): CutoffRule | undefined {
  return CUTOFF_RULES.find((r) => r.examId === examId);
}

export interface PredictedOption {
  record: CutoffRecord;
  college?: College;
  bucket: MatchBucket;
  margin: number; // positive = comfortable above band (or better than rank)
}

export function classifyBucket(score: number, record: CutoffRecord, higherIsBetter: boolean): { bucket: MatchBucket; margin: number } {
  if (higherIsBetter) {
    const mid = (record.closingMin + record.closingMax) / 2;
    const margin = Math.round((score - mid) * 100) / 100;
    if (score >= record.closingMax) return { bucket: "safe", margin };
    if (score >= record.closingMin - (record.metricType === "tnea_200" ? 2.5 : record.metricType === "neet_score" ? 18 : 1.0)) {
      return { bucket: "target", margin };
    }
    return { bucket: "reach", margin };
  }
  // Rank-based (lower is better, e.g. CLAT)
  const mid = (record.closingMin + record.closingMax) / 2;
  const margin = Math.round(mid - score);
  if (score <= record.closingMin) return { bucket: "safe", margin };
  if (score <= record.closingMax * 1.25) return { bucket: "target", margin };
  return { bucket: "reach", margin };
}

export function predictColleges(params: {
  examId: string;
  category: string;
  score: number;
  cutoffs: CutoffRecord[];
  colleges: College[];
  stateFilter?: string;
}): PredictedOption[] {
  const rule = getCutoffRule(params.examId);
  if (!rule) return [];

  const collegeMap = new Map(params.colleges.map((c) => [c.id, c]));
  const matching = params.cutoffs.filter((r) => {
    if (r.examId !== params.examId) return false;
    if (r.category !== params.category) return false;
    if (params.stateFilter && params.stateFilter !== "ALL") {
      const col = collegeMap.get(r.collegeId);
      if (col && col.stateCode !== params.stateFilter) return false;
    }
    return true;
  });

  const bucketRank: Record<MatchBucket, number> = { target: 0, safe: 1, reach: 2 };

  return matching
    .map((record) => {
      const { bucket, margin } = classifyBucket(params.score, record, rule.higherIsBetter);
      return {
        record,
        college: collegeMap.get(record.collegeId),
        bucket,
        margin,
      };
    })
    .sort((a, b) => {
      if (bucketRank[a.bucket] !== bucketRank[b.bucket]) return bucketRank[a.bucket] - bucketRank[b.bucket];
      return Math.abs(a.margin) - Math.abs(b.margin);
    });
}

export function estimateFourYearRoi(college: College): { totalTuitionL: number; ratio?: number; label: string } {
  const avgAnnual = (college.annualFeeInr[0] + college.annualFeeInr[1]) / 2;
  const years = college.streams.includes("Medical") ? 4.5 : college.streams.includes("Law") ? 5 : college.streams.includes("Management") ? 2 : college.streams.includes("Arts & Science") ? 3 : 4;
  const totalTuitionL = Math.round(((avgAnnual * years) / 100000) * 10) / 10;
  if (!college.avgPackageLpa || totalTuitionL <= 0) {
    return { totalTuitionL, label: "Data not published" };
  }
  const ratio = Math.round((college.avgPackageLpa / totalTuitionL) * 100) / 100;
  const label = ratio >= 2 ? "Strong ROI" : ratio >= 1 ? "Solid ROI" : "Moderate ROI";
  return { totalTuitionL, ratio, label };
}

export function formatInrCompact(value: number): string {
  if (value >= 100000) {
    const l = value / 100000;
    return `₹${l % 1 === 0 ? l.toFixed(0) : l.toFixed(2)}L`;
  }
  if (value >= 1000) {
    return `₹${Math.round(value / 1000)}k`;
  }
  return `₹${value}`;
}
