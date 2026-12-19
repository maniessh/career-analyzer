import { CAREERS, QUESTIONS, TYPES, APT } from "./data";

// Turn raw answers into 0-100 scores for each RIASEC type and each aptitude area
export function score(a) {
  const interest = {}, apt = {};
  Object.keys(TYPES).forEach((t) => {
    const qs = QUESTIONS.filter((q) => q.t === t);
    interest[t] = Math.round(qs.reduce((s, q) => s + ((a[q.id] ?? 1) - 1), 0) / (qs.length * 4) * 100);
  });
  Object.keys(APT).forEach((k) => {
    const qs = QUESTIONS.filter((q) => q.k === k);
    apt[k] = Math.round(qs.reduce((s, q) => s + (q.o ? (a[q.id] === q.a ? 4 : 0) : (a[q.id] ?? 1) - 1), 0) / (qs.length * 4) * 100);
  });
  return { interest, apt, date: new Date().toISOString() };
}

// Runs fully in the browser: 65% interest fit + 35% aptitude fit
export function recommend(res, careersList = CAREERS) {
  return careersList
    .filter((c) => c.codes && c.apt)
    .map((c) => {
      const w = [3, 2, 1];
      let n = 0, d = 0;
      [...c.codes].forEach((k, i) => {
        n += (w[i] || 1) * (res.interest[k] || 0);
        d += (w[i] || 1) * 100;
      });
      const i = d ? (n / d) * 100 : 0;
      let an = 0, ad = 0;
      Object.entries(c.apt).forEach(([k, wt]) => {
        an += wt * (res.apt[k] || 0);
        ad += wt * 100;
      });
      const a = ad ? (an / ad) * 100 : 0;
      const match = Math.round(0.65 * i + 0.35 * a);
      const reasons = [];
      const top = c.codes[0];
      if (top && TYPES[top]) {
        reasons.push(`This career is mainly ${TYPES[top]}, and your ${TYPES[top]} interest score is ${res.interest[top] || 0}%.`);
      }
      const best = Object.keys(c.apt).sort((x, y) => (res.apt[y] || 0) - (res.apt[x] || 0))[0];
      if (best && APT[best]) {
        const val = res.apt[best] || 0;
        if (val >= 50) reasons.push(`It needs ${APT[best].toLowerCase()}, one of your strengths (${val}%).`);
        else reasons.push(`It needs ${APT[best].toLowerCase()} – a skill you can build with practice (now ${val}%).`);
      }
      return { ...c, match, reasons };
    })
    .sort((x, y) => y.match - x.match)
    .slice(0, 5);
}

const q = encodeURIComponent;
export const links = (skill) => [
  ["YouTube", `https://www.youtube.com/results?search_query=${q(skill + " tutorial for beginners")}`],
  ["NPTEL", `https://www.google.com/search?q=${q("site:nptel.ac.in " + skill)}`],
  ["Coursera", `https://www.coursera.org/search?query=${q(skill)}`],
  ["freeCodeCamp", `https://www.freecodecamp.org/news/search/?query=${q(skill)}`],
];
