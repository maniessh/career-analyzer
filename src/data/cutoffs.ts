import type { CutoffRecord, CutoffRule } from "../types/domain";

const REV = "2026-12-23";
const YR = "2024–25 trend";

const m = (url: string) => ({
  sourceUrl: url,
  academicYear: YR,
  verificationStatus: "indicative" as const,
  lastReviewed: REV,
});

// State-agnostic rule registry — add KCET (KA), MHT-CET (MH), EAPCET (AP/TS) with zero code changes.
export const CUTOFF_RULES: CutoffRule[] = [
  {
    examId: "tnea",
    stateCode: "TN",
    label: "TNEA Cutoff (Tamil Nadu)",
    metricType: "tnea_200",
    minValue: 70,
    maxValue: 200,
    higherIsBetter: true,
    categories: ["OC", "BC", "MBC", "SC", "ST"],
    formulaNote: "Cutoff (/200) = Mathematics + (Physics ÷ 2) + (Chemistry ÷ 2). Normalized across boards by DoTE Tamil Nadu.",
    officialCutoffUrl: "https://cutoff.tneaonline.org",
  },
  {
    examId: "jee-main",
    stateCode: "ALL",
    label: "JEE Main Percentile (JoSAA / NITs)",
    metricType: "percentile",
    minValue: 50,
    maxValue: 100,
    higherIsBetter: true,
    categories: ["General", "EWS", "OBC-NCL", "SC", "ST"],
    formulaNote: "Enter your NTA JEE Main percentile (0–100). Bands indicate indicative closing percentiles across JoSAA/CSAB rounds.",
    officialCutoffUrl: "https://josaa.nic.in",
  },
  {
    examId: "neet-ug",
    stateCode: "ALL",
    label: "NEET-UG Score (MBBS / BDS)",
    metricType: "neet_score",
    minValue: 150,
    maxValue: 720,
    higherIsBetter: true,
    categories: ["General", "OBC-NCL", "EWS", "SC", "ST"],
    formulaNote: "Enter expected/actual NEET-UG score out of 720. Cutoffs shift annually with paper difficulty & seat matrix.",
    officialCutoffUrl: "https://mcc.nic.in",
  },
  {
    examId: "clat",
    stateCode: "ALL",
    label: "CLAT UG All-India Rank",
    metricType: "clat_rank",
    minValue: 1,
    maxValue: 15000,
    higherIsBetter: false,
    categories: ["General", "OBC-NCL", "SC", "ST"],
    formulaNote: "Lower rank is better. Indicative NLU closing ranks across general allotment rounds.",
    officialCutoffUrl: "https://consortiumofnlus.ac.in",
  },
  {
    examId: "cuet-ug",
    stateCode: "ALL",
    label: "CUET-UG Percentile / Normalized Band",
    metricType: "cuet_pct",
    minValue: 50,
    maxValue: 100,
    higherIsBetter: true,
    categories: ["General", "OBC-NCL", "EWS", "SC", "ST"],
    formulaNote: "Indicative normalized domain score percentile bands for DU / central university counselling.",
    officialCutoffUrl: "https://cuet.nta.nic.in",
  },
];

// Helper to emit OC/BC/MBC/SC rows cleanly from indicative TNEA closing bands
function tneaSet(
  collegeId: string,
  collegeName: string,
  branch: string,
  oc: [number, number],
  bc: [number, number],
  mbc: [number, number],
  sc: [number, number],
): CutoffRecord[] {
  const meta = m("https://cutoff.tneaonline.org");
  return [
    { id: `${collegeId}-${branch}-OC`, stateCode: "TN", examId: "tnea", collegeId, collegeName, branch, category: "OC", metricType: "tnea_200", closingMin: oc[0], closingMax: oc[1], academicYear: YR, meta },
    { id: `${collegeId}-${branch}-BC`, stateCode: "TN", examId: "tnea", collegeId, collegeName, branch, category: "BC", metricType: "tnea_200", closingMin: bc[0], closingMax: bc[1], academicYear: YR, meta },
    { id: `${collegeId}-${branch}-MBC`, stateCode: "TN", examId: "tnea", collegeId, collegeName, branch, category: "MBC", metricType: "tnea_200", closingMin: mbc[0], closingMax: mbc[1], academicYear: YR, meta },
    { id: `${collegeId}-${branch}-SC`, stateCode: "TN", examId: "tnea", collegeId, collegeName, branch, category: "SC", metricType: "tnea_200", closingMin: sc[0], closingMax: sc[1], academicYear: YR, meta },
    { id: `${collegeId}-${branch}-ST`, stateCode: "TN", examId: "tnea", collegeId, collegeName, branch, category: "ST", metricType: "tnea_200", closingMin: Math.max(120, sc[0] - 8), closingMax: Math.max(130, sc[1] - 6), academicYear: YR, meta },
  ];
}

export const CUTOFFS: CutoffRecord[] = [
  // TNEA Indicative 2024–25 bands
  ...tneaSet("anna-ceg", "CEG Anna Univ.", "CSE", [199.0, 199.75], [198.0, 198.75], [195.5, 196.5], [191.5, 192.5]),
  ...tneaSet("anna-ceg", "CEG Anna Univ.", "ECE", [197.5, 198.5], [196.0, 197.25], [193.5, 194.5], [187.0, 188.5]),
  ...tneaSet("anna-ceg", "CEG Anna Univ.", "Mechanical", [192.5, 194.5], [190.5, 192.5], [186.5, 188.5], [176.0, 179.0]),
  ...tneaSet("anna-mit", "MIT Chromepet", "CSE / IT", [197.0, 198.25], [195.5, 196.75], [192.5, 194.0], [186.0, 188.0]),
  ...tneaSet("anna-mit", "MIT Chromepet", "ECE", [195.5, 196.5], [193.5, 195.0], [190.0, 191.5], [182.0, 184.5]),
  ...tneaSet("psg-tech", "PSG Tech", "CSE", [197.25, 198.25], [195.75, 197.0], [193.25, 194.5], [188.0, 190.0]),
  ...tneaSet("psg-tech", "PSG Tech", "ECE", [194.5, 195.75], [193.0, 194.25], [190.0, 191.5], [182.5, 185.0]),
  ...tneaSet("psg-tech", "PSG Tech", "Mechanical", [188.0, 191.0], [185.5, 188.0], [181.0, 184.0], [170.0, 174.0]),
  ...tneaSet("ssn-chennai", "SSN Chennai", "CSE", [196.5, 197.5], [194.75, 196.0], [192.0, 193.5], [185.5, 188.0]),
  ...tneaSet("ssn-chennai", "SSN Chennai", "ECE", [193.5, 194.5], [191.5, 193.0], [188.0, 189.75], [178.5, 181.5]),
  ...tneaSet("cit-chennai", "CIT Chennai", "CSE", [194.75, 196.0], [192.75, 194.25], [189.5, 191.5], [181.5, 185.0]),
  ...tneaSet("cit-chennai", "CIT Chennai", "ECE", [192.0, 194.0], [190.0, 192.0], [186.5, 188.5], [177.0, 180.5]),
  ...tneaSet("tce-madurai", "TCE Madurai", "CSE", [194.5, 196.5], [193.0, 195.5], [190.0, 193.0], [183.5, 188.0]),
  ...tneaSet("tce-madurai", "TCE Madurai", "ECE", [191.0, 192.5], [188.5, 190.5], [185.0, 186.5], [176.5, 179.5]),
  ...tneaSet("cit-coimbatore", "CIT Coimbatore", "CSE", [192.0, 194.5], [190.0, 192.5], [186.5, 189.0], [178.0, 181.5]),
  ...tneaSet("gct-coimbatore", "GCT Coimbatore", "CSE", [191.0, 193.5], [188.5, 191.5], [185.0, 188.0], [175.0, 179.5]),
  ...tneaSet("gct-coimbatore", "GCT Coimbatore", "Mechanical", [176.0, 181.0], [172.0, 177.0], [166.0, 172.0], [152.0, 160.0]),
  ...tneaSet("kct-coimbatore", "KCT Coimbatore", "CSE", [187.5, 190.0], [185.5, 187.5], [181.5, 184.0], [172.5, 176.0]),
  ...tneaSet("kct-coimbatore", "KCT Coimbatore", "ECE", [182.5, 185.5], [180.0, 182.5], [175.5, 178.5], [165.0, 170.0]),
  ...tneaSet("svce", "SVCE Sriperumbudur", "CSE", [184.0, 188.0], [181.0, 185.0], [177.0, 181.5], [166.0, 171.0]),
  ...tneaSet("rajalakshmi", "REC Chennai", "CSE", [180.0, 185.0], [176.5, 182.0], [172.0, 177.5], [160.0, 167.0]),
  ...tneaSet("rajalakshmi", "REC Chennai", "ECE", [173.0, 179.0], [169.0, 175.0], [164.0, 170.0], [150.0, 158.0]),

  // JEE Main Percentile indicative bands
  { id: "nitt-cse-gen", stateCode: "ALL", examId: "jee-main", collegeId: "nit-trichy", collegeName: "NIT Trichy", branch: "CSE", category: "General", metricType: "percentile", closingMin: 99.65, closingMax: 99.92, academicYear: YR, meta: m("https://josaa.nic.in") },
  { id: "nitt-ece-gen", stateCode: "ALL", examId: "jee-main", collegeId: "nit-trichy", collegeName: "NIT Trichy", branch: "ECE", category: "General", metricType: "percentile", closingMin: 99.2, closingMax: 99.65, academicYear: YR, meta: m("https://josaa.nic.in") },
  { id: "nitt-mech-gen", stateCode: "ALL", examId: "jee-main", collegeId: "nit-trichy", collegeName: "NIT Trichy", branch: "Mechanical", category: "General", metricType: "percentile", closingMin: 98.1, closingMax: 98.9, academicYear: YR, meta: m("https://josaa.nic.in") },
  { id: "nitk-cse-gen", stateCode: "ALL", examId: "jee-main", collegeId: "nit-surathkal", collegeName: "NIT Surathkal", branch: "CSE", category: "General", metricType: "percentile", closingMin: 99.5, closingMax: 99.85, academicYear: YR, meta: m("https://josaa.nic.in") },
  { id: "nitw-cse-gen", stateCode: "ALL", examId: "jee-main", collegeId: "nit-warangal", collegeName: "NIT Warangal", branch: "CSE", category: "General", metricType: "percentile", closingMin: 99.4, closingMax: 99.8, academicYear: YR, meta: m("https://josaa.nic.in") },
  { id: "nitc-cse-gen", stateCode: "ALL", examId: "jee-main", collegeId: "nit-calicut", collegeName: "NIT Calicut", branch: "CSE", category: "General", metricType: "percentile", closingMin: 99.0, closingMax: 99.6, academicYear: YR, meta: m("https://josaa.nic.in") },
  { id: "iiitdm-cse-gen", stateCode: "ALL", examId: "jee-main", collegeId: "iiitdm-kanchi", collegeName: "IIITDM Chennai", branch: "CSE", category: "General", metricType: "percentile", closingMin: 97.6, closingMax: 98.7, academicYear: YR, meta: m("https://josaa.nic.in") },
  { id: "sastra-cse-gen", stateCode: "ALL", examId: "jee-main", collegeId: "sastra-tnj", collegeName: "SASTRA Thanjavur", branch: "CSE (Stream 1)", category: "General", metricType: "percentile", closingMin: 93.0, closingMax: 96.5, academicYear: YR, meta: m("https://www.sastra.edu") },
  { id: "dtu-cse-gen", stateCode: "ALL", examId: "jee-main", collegeId: "dtu-delhi", collegeName: "DTU Delhi", branch: "CSE / Software", category: "General", metricType: "percentile", closingMin: 98.4, closingMax: 99.3, academicYear: YR, meta: m("https://josaa.nic.in") },
  { id: "nitt-cse-obc", stateCode: "ALL", examId: "jee-main", collegeId: "nit-trichy", collegeName: "NIT Trichy", branch: "CSE", category: "OBC-NCL", metricType: "percentile", closingMin: 99.1, closingMax: 99.6, academicYear: YR, meta: m("https://josaa.nic.in") },
  { id: "nitc-ece-obc", stateCode: "ALL", examId: "jee-main", collegeId: "nit-calicut", collegeName: "NIT Calicut", branch: "ECE", category: "OBC-NCL", metricType: "percentile", closingMin: 97.4, closingMax: 98.6, academicYear: YR, meta: m("https://josaa.nic.in") },
  { id: "iiitdm-cse-obc", stateCode: "ALL", examId: "jee-main", collegeId: "iiitdm-kanchi", collegeName: "IIITDM Chennai", branch: "CSE", category: "OBC-NCL", metricType: "percentile", closingMin: 96.0, closingMax: 97.5, academicYear: YR, meta: m("https://josaa.nic.in") },
  { id: "iiitdm-cse-sc", stateCode: "ALL", examId: "jee-main", collegeId: "iiitdm-kanchi", collegeName: "IIITDM Chennai", branch: "CSE", category: "SC", metricType: "percentile", closingMin: 89.0, closingMax: 93.0, academicYear: YR, meta: m("https://josaa.nic.in") },

  // NEET-UG indicative score bands (/720)
  { id: "aiims-mbbs-gen", stateCode: "ALL", examId: "neet-ug", collegeId: "aiims-delhi", collegeName: "AIIMS Delhi", branch: "MBBS", category: "General", metricType: "neet_score", closingMin: 705, closingMax: 720, academicYear: YR, meta: m("https://mcc.nic.in") },
  { id: "jipmer-mbbs-gen", stateCode: "ALL", examId: "neet-ug", collegeId: "jipmer", collegeName: "JIPMER", branch: "MBBS", category: "General", metricType: "neet_score", closingMin: 690, closingMax: 710, academicYear: YR, meta: m("https://mcc.nic.in") },
  { id: "cmc-mbbs-gen", stateCode: "ALL", examId: "neet-ug", collegeId: "cmc-vellore", collegeName: "CMC Vellore", branch: "MBBS", category: "General", metricType: "neet_score", closingMin: 660, closingMax: 690, academicYear: YR, meta: m("https://www.cmch-vellore.edu") },
  { id: "mmc-mbbs-gen", stateCode: "ALL", examId: "neet-ug", collegeId: "mmc-chennai", collegeName: "MMC Chennai", branch: "MBBS", category: "General", metricType: "neet_score", closingMin: 665, closingMax: 695, academicYear: YR, meta: m("https://mcc.nic.in") },
  { id: "stanley-mbbs-gen", stateCode: "ALL", examId: "neet-ug", collegeId: "stanley-med", collegeName: "Stanley Medical", branch: "MBBS", category: "General", metricType: "neet_score", closingMin: 645, closingMax: 675, academicYear: YR, meta: m("https://mcc.nic.in") },
  { id: "saveetha-mbbs-gen", stateCode: "ALL", examId: "neet-ug", collegeId: "saveetha-med", collegeName: "SIMTS Chennai", branch: "MBBS (Deemed)", category: "General", metricType: "neet_score", closingMin: 400, closingMax: 520, academicYear: YR, meta: m("https://mcc.nic.in") },
  { id: "mmc-mbbs-obc", stateCode: "ALL", examId: "neet-ug", collegeId: "mmc-chennai", collegeName: "MMC Chennai", branch: "MBBS", category: "OBC-NCL", metricType: "neet_score", closingMin: 650, closingMax: 678, academicYear: YR, meta: m("https://mcc.nic.in") },
  { id: "stanley-mbbs-obc", stateCode: "ALL", examId: "neet-ug", collegeId: "stanley-med", collegeName: "Stanley Medical", branch: "MBBS", category: "OBC-NCL", metricType: "neet_score", closingMin: 630, closingMax: 660, academicYear: YR, meta: m("https://mcc.nic.in") },
  { id: "mmc-mbbs-sc", stateCode: "ALL", examId: "neet-ug", collegeId: "mmc-chennai", collegeName: "MMC Chennai", branch: "MBBS", category: "SC", metricType: "neet_score", closingMin: 565, closingMax: 600, academicYear: YR, meta: m("https://mcc.nic.in") },

  // CLAT UG rank bands (lower is better)
  { id: "nlsiu-gen", stateCode: "ALL", examId: "clat", collegeId: "nlsiu-blr", collegeName: "NLSIU Bengaluru", branch: "B.A. LL.B. (Hons)", category: "General", metricType: "clat_rank", closingMin: 1, closingMax: 120, academicYear: YR, meta: m("https://consortiumofnlus.ac.in") },
  { id: "nalsar-gen", stateCode: "ALL", examId: "clat", collegeId: "nalsar-hyd", collegeName: "NALSAR Hyderabad", branch: "B.A. LL.B. (Hons)", category: "General", metricType: "clat_rank", closingMin: 100, closingMax: 210, academicYear: YR, meta: m("https://consortiumofnlus.ac.in") },
  { id: "nujs-gen", stateCode: "ALL", examId: "clat", collegeId: "nujs-kol", collegeName: "NUJS Kolkata", branch: "B.A. LL.B. (Hons)", category: "General", metricType: "clat_rank", closingMin: 180, closingMax: 340, academicYear: YR, meta: m("https://consortiumofnlus.ac.in") },
  { id: "tndalu-gen", stateCode: "ALL", examId: "clat", collegeId: "tndalu", collegeName: "TNDALU Chennai", branch: "SOEL Honours Law", category: "General", metricType: "clat_rank", closingMin: 1200, closingMax: 4500, academicYear: YR, meta: m("https://tndalu.ac.in") },

  // CUET-UG indicative bands
  { id: "hindu-gen", stateCode: "ALL", examId: "cuet-ug", collegeId: "hindu-du", collegeName: "Hindu College DU", branch: "B.A. Eco / B.Com Hons", category: "General", metricType: "cuet_pct", closingMin: 98.0, closingMax: 99.8, academicYear: YR, meta: m("https://cuet.nta.nic.in") },
  { id: "srcc-gen", stateCode: "ALL", examId: "cuet-ug", collegeId: "srcc-du", collegeName: "SRCC Delhi", branch: "B.Com Hons / Eco", category: "General", metricType: "cuet_pct", closingMin: 98.5, closingMax: 99.9, academicYear: YR, meta: m("https://cuet.nta.nic.in") },
  { id: "miranda-gen", stateCode: "ALL", examId: "cuet-ug", collegeId: "miranda-du", collegeName: "Miranda House DU", branch: "B.A. / B.Sc. Hons", category: "General", metricType: "cuet_pct", closingMin: 96.5, closingMax: 99.0, academicYear: YR, meta: m("https://cuet.nta.nic.in") },
  { id: "ststephens-gen", stateCode: "ALL", examId: "cuet-ug", collegeId: "st-stephens-du", collegeName: "St. Stephen's DU", branch: "B.A. Eco / English", category: "General", metricType: "cuet_pct", closingMin: 97.5, closingMax: 99.5, academicYear: YR, meta: m("https://cuet.nta.nic.in") },
  { id: "psgcas-gen", stateCode: "ALL", examId: "cuet-ug", collegeId: "psg-cas", collegeName: "PSG CAS", branch: "B.Com / B.Sc. CS", category: "General", metricType: "cuet_pct", closingMin: 82.0, closingMax: 92.0, academicYear: YR, meta: m("https://www.psgcas.ac.in") },
  { id: "loyola-gen", stateCode: "ALL", examId: "cuet-ug", collegeId: "loyola-chennai", collegeName: "Loyola Chennai", branch: "B.Com / Eco / VisCom", category: "General", metricType: "cuet_pct", closingMin: 85.0, closingMax: 94.0, academicYear: YR, meta: m("https://www.loyolacollege.edu") },
  { id: "mcc-gen", stateCode: "ALL", examId: "cuet-ug", collegeId: "mcc-chennai", collegeName: "MCC Chennai", branch: "Eco / Psych / CS", category: "General", metricType: "cuet_pct", closingMin: 80.0, closingMax: 91.0, academicYear: YR, meta: m("https://mcc.edu.in") },
];
