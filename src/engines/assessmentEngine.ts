import {
  APTITUDE_LABELS,
  ASSESSMENT_QUESTIONS,
  MOTIVATOR_LABELS,
  ORIENTATION_LABELS,
  RIASEC_LABELS,
  WORK_STYLE_LABELS,
} from "../data/assessment";
import { CAREERS } from "../data/careers";
import type {
  AptitudeKey,
  AssessmentResult,
  Career,
  CareerMatch,
  MotivatorKey,
  OrientationKey,
  RiasecCode,
  StudentTrack,
  WorkStyleKey,
} from "../types/domain";

function avgLikert(answers: Record<string, number>, dimension: string, key: string): number {
  const qs = ASSESSMENT_QUESTIONS.filter((q) => q.dimension === dimension && q.key === key);
  if (!qs.length) return 50;
  const total = qs.reduce((sum, q) => sum + ((answers[q.id] ?? 2) / 4) * 100, 0);
  return Math.round(total / qs.length);
}

export function scoreAssessment(
  answers: Record<string, number>,
  track: StudentTrack,
  extraTimeUsed = false,
): AssessmentResult {
  const orientation = Object.keys(ORIENTATION_LABELS).reduce((acc, k) => {
    acc[k as OrientationKey] = avgLikert(answers, "orientation", k);
    return acc;
  }, {} as Record<OrientationKey, number>);

  const interest = Object.keys(RIASEC_LABELS).reduce((acc, k) => {
    acc[k as RiasecCode] = avgLikert(answers, "interest", k);
    return acc;
  }, {} as Record<RiasecCode, number>);

  const workStyle = Object.keys(WORK_STYLE_LABELS).reduce((acc, k) => {
    acc[k as WorkStyleKey] = avgLikert(answers, "workStyle", k);
    return acc;
  }, {} as Record<WorkStyleKey, number>);

  const motivators = Object.keys(MOTIVATOR_LABELS).reduce((acc, k) => {
    acc[k as MotivatorKey] = avgLikert(answers, "motivator", k);
    return acc;
  }, {} as Record<MotivatorKey, number>);

  const aptitude = Object.keys(APTITUDE_LABELS).reduce((acc, k) => {
    const qs = ASSESSMENT_QUESTIONS.filter((q) => q.dimension === "aptitude" && q.key === k);
    const correct = qs.reduce((sum, q) => sum + (answers[q.id] === q.answerIndex ? 1 : 0), 0);
    acc[k as AptitudeKey] = qs.length ? Math.round((correct / qs.length) * 100) : 0;
    return acc;
  }, {} as Record<AptitudeKey, number>);

  return {
    date: new Date().toISOString(),
    track,
    orientation,
    interest,
    workStyle,
    motivators,
    aptitude,
    extraTimeUsed,
  };
}

function scoreListFit(keys: string[], map: Record<string, number>): number {
  if (!keys.length) return 50;
  return keys.reduce((sum, k) => sum + (map[k] ?? 50), 0) / keys.length;
}

export function recommendCareers(
  res: AssessmentResult,
  careersList: Career[] = CAREERS,
  limit = 5,
): CareerMatch[] {
  const scored = careersList
    .filter((c) => c.riasec && c.aptitudeWeights)
    .map((c) => {
      // 1. Interest / RIASEC (40%)
      const weights = [3, 2, 1];
      let riasecNum = 0;
      let riasecDen = 0;
      [...c.riasec].forEach((code, idx) => {
        const w = weights[idx] || 1;
        riasecNum += w * (res.interest[code as RiasecCode] ?? 0);
        riasecDen += w * 100;
      });
      const interestFit = riasecDen ? (riasecNum / riasecDen) * 100 : 50;

      // 2. Aptitude (25%)
      let aptNum = 0;
      let aptDen = 0;
      Object.entries(c.aptitudeWeights).forEach(([k, wt]) => {
        if (!wt) return;
        aptNum += wt * (res.aptitude[k as AptitudeKey] ?? 0);
        aptDen += wt * 100;
      });
      const aptFit = aptDen ? (aptNum / aptDen) * 100 : 50;

      // 3. Orientation (15%)
      const orientFit = scoreListFit(c.orientations || [], res.orientation);

      // 4. Work Style (10%)
      const styleFit = scoreListFit(c.workStyles || [], res.workStyle);

      // 5. Motivators (10%)
      const motFit = scoreListFit(c.motivators || [], res.motivators);

      const matchScore = Math.round(
        0.4 * interestFit + 0.25 * aptFit + 0.15 * orientFit + 0.1 * styleFit + 0.1 * motFit,
      );

      const reasons: string[] = [];
      const leadRiasec = c.riasec[0] as RiasecCode;
      if (RIASEC_LABELS[leadRiasec]) {
        reasons.push(
          `Aligned with ${RIASEC_LABELS[leadRiasec].name} interests (${res.interest[leadRiasec] ?? 0}%).`,
        );
      }
      const bestApt = Object.keys(c.aptitudeWeights).sort(
        (a, b) => (res.aptitude[b as AptitudeKey] ?? 0) - (res.aptitude[a as AptitudeKey] ?? 0),
      )[0] as AptitudeKey | undefined;
      if (bestApt && APTITUDE_LABELS[bestApt]) {
        const val = res.aptitude[bestApt] ?? 0;
        reasons.push(
          val >= 66
            ? `Strong fit in ${APTITUDE_LABELS[bestApt].toLowerCase()} (${val}%).`
            : `Uses ${APTITUDE_LABELS[bestApt].toLowerCase()} (${val}% — buildable with steady practice).`,
        );
      }
      const topMot = (c.motivators || []).sort(
        (a, b) => (res.motivators[b] ?? 0) - (res.motivators[a] ?? 0),
      )[0];
      if (topMot && MOTIVATOR_LABELS[topMot] && (res.motivators[topMot] ?? 0) >= 65) {
        reasons.push(`Matches your motivator: ${MOTIVATOR_LABELS[topMot].toLowerCase()}.`);
      }

      return { ...c, matchScore, tier: "primary" as const, reasons };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);

  return scored.map((item, idx) => ({
    ...item,
    tier: idx < 3 ? "primary" : "backup",
  }));
}

export function learningLinks(skill: string): [string, string][] {
  const q = encodeURIComponent;
  return [
    ["NPTEL", `https://www.google.com/search?q=${q("site:nptel.ac.in " + skill)}`],
    ["YouTube", `https://www.youtube.com/results?search_query=${q(skill + " tutorial beginners")}`],
    ["freeCodeCamp", `https://www.freecodecamp.org/news/search/?query=${q(skill)}`],
    ["Coursera", `https://www.coursera.org/search?query=${q(skill)}`],
  ];
}
