import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { deleteUser, onAuthStateChanged, type User } from "firebase/auth";
import { collection, deleteDoc, doc, getDocs, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { CAREERS, COLLEGES, CUTOFFS, DEFAULT_DOCUMENTS, EXAMS, SCHOLARSHIPS } from "../data";
import { mergeCatalog } from "../services/firestoreCatalog";
import type {
  AccessibilityPrefs,
  ApplicationEntry,
  AssessmentDraft,
  AssessmentResult,
  Career,
  ChoiceItem,
  College,
  CutoffRecord,
  DocumentCheckItem,
  Exam,
  ProofItem,
  ResumeReport,
  Scholarship,
  StudentProfile,
  StudentTrack,
} from "../types/domain";

const DEFAULT_PROFILE: StudentProfile = {
  name: "",
  track: "school12",
  stateCode: "TN",
  board: "TN State Board (HSC)",
  stream: "PCM",
  category: "OC",
  gender: "other",
  govtSchool: false,
  firstGraduate: false,
  familyIncomeLpa: 5,
  degree: "B.E. / B.Tech — CSE / IT / AI & DS",
  yearOfStudy: "Year 2",
  targetCareerId: "software",
  onboardingDone: false,
};

const DEFAULT_A11Y: AccessibilityPrefs = {
  dark: false,
  highContrast: false,
  readableFont: false,
  extraTime: false,
};

const LS_KEYS = {
  profile: "ca_v2_profile",
  a11y: "ca_v2_a11y",
  result: "ca_v2_result",
  history: "ca_v2_history",
  draft: "ca_v2_assess_draft",
  bookmarks: "ca_v2_bookmarks",
  compare: "ca_v2_compare",
  choiceList: "ca_v2_choices",
  applications: "ca_v2_apps",
  documents: "ca_v2_docs",
  skillsDone: "ca_v2_skills_done",
  customSkills: "ca_v2_skills_custom",
  proofLog: "ca_v2_proof",
  resumes: "ca_v2_resumes",
  placementChecks: "ca_v2_placement",
  progress: "ca_v2_roadmap_progress",
} as const;

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, val: unknown): void {
  try {
    if (val === null || val === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

interface RemoteUserDoc {
  profile?: StudentProfile;
  result?: AssessmentResult;
  history?: AssessmentResult[];
  bookmarks?: string[];
  compareIds?: string[];
  choiceList?: ChoiceItem[];
  applications?: ApplicationEntry[];
  documents?: DocumentCheckItem[];
  skillsPlan?: { done: string[]; custom: string[] };
  proofLog?: ProofItem[];
  savedResumes?: ResumeReport[];
  placementChecks?: string[];
  progress?: Record<string, number[]>;
}

interface AppContextValue {
  user: User | null | undefined;
  profile: StudentProfile;
  a11y: AccessibilityPrefs;
  setA11y: (patch: Partial<AccessibilityPrefs>) => void;
  setTrack: (track: StudentTrack) => void;
  saveProfile: (patch: Partial<StudentProfile>) => void;
  result: AssessmentResult | null;
  history: AssessmentResult[];
  draft: AssessmentDraft | null;
  saveDraft: (d: AssessmentDraft | null) => void;
  saveResult: (r: AssessmentResult) => void;
  bookmarks: string[];
  toggleBookmark: (id: string) => void;
  compareIds: string[];
  toggleCompare: (collegeId: string) => { ok: boolean; reason?: string };
  clearCompare: () => void;
  choiceList: ChoiceItem[];
  saveChoiceList: (list: ChoiceItem[]) => void;
  addChoiceItem: (item: Omit<ChoiceItem, "id">) => void;
  applications: ApplicationEntry[];
  saveApplications: (apps: ApplicationEntry[]) => void;
  documents: DocumentCheckItem[];
  saveDocuments: (docs: DocumentCheckItem[]) => void;
  skillsDone: string[];
  customSkills: string[];
  toggleSkillDone: (skill: string) => void;
  addCustomSkill: (skill: string) => void;
  removeCustomSkill: (skill: string) => void;
  proofLog: ProofItem[];
  addProof: (item: Omit<ProofItem, "id">) => void;
  removeProof: (id: string) => void;
  savedResumes: ResumeReport[];
  saveResumeReport: (report: ResumeReport) => void;
  placementChecks: string[];
  togglePlacementCheck: (id: string) => void;
  roadmapProgress: Record<string, number[]>;
  toggleRoadmapStep: (careerId: string, stepIdx: number) => void;
  careers: Career[];
  colleges: College[];
  cutoffs: CutoffRecord[];
  exams: Exam[];
  scholarships: Scholarship[];
  refreshCatalogs: () => Promise<void>;
  exportAllData: () => string;
  deleteAccount: () => Promise<void>;
}

const Ctx = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside <Provider>");
  return v;
}

export function Provider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [remote, setRemote] = useState<RemoteUserDoc>({});
  const [remoteLoaded, setRemoteLoaded] = useState(false);

  const [localProfile, setLocalProfile] = useState<StudentProfile>(() => ({
    ...DEFAULT_PROFILE,
    ...readLS<Partial<StudentProfile>>(LS_KEYS.profile, {}),
  }));
  const [a11y, setA11yState] = useState<AccessibilityPrefs>(() => ({
    ...DEFAULT_A11Y,
    ...readLS<Partial<AccessibilityPrefs>>(LS_KEYS.a11y, {}),
  }));
  const [localResult, setLocalResult] = useState<AssessmentResult | null>(() => readLS(LS_KEYS.result, null));
  const [localHistory, setLocalHistory] = useState<AssessmentResult[]>(() => readLS(LS_KEYS.history, []));
  const [draft, setDraftState] = useState<AssessmentDraft | null>(() => readLS(LS_KEYS.draft, null));
  const [localBookmarks, setLocalBookmarks] = useState<string[]>(() => readLS(LS_KEYS.bookmarks, []));
  const [localCompare, setLocalCompare] = useState<string[]>(() => readLS(LS_KEYS.compare, []));
  const [localChoices, setLocalChoices] = useState<ChoiceItem[]>(() => readLS(LS_KEYS.choiceList, []));
  const [localApps, setLocalApps] = useState<ApplicationEntry[]>(() => readLS(LS_KEYS.applications, []));
  const [localDocs, setLocalDocs] = useState<DocumentCheckItem[]>(() => readLS(LS_KEYS.documents, DEFAULT_DOCUMENTS));
  const [localSkillsDone, setLocalSkillsDone] = useState<string[]>(() => readLS(LS_KEYS.skillsDone, []));
  const [localCustomSkills, setLocalCustomSkills] = useState<string[]>(() => readLS(LS_KEYS.customSkills, []));
  const [localProof, setLocalProof] = useState<ProofItem[]>(() => readLS(LS_KEYS.proofLog, []));
  const [localResumes, setLocalResumes] = useState<ResumeReport[]>(() => readLS(LS_KEYS.resumes, []));
  const [localPlacement, setLocalPlacement] = useState<string[]>(() => readLS(LS_KEYS.placementChecks, []));
  const [localProgress, setLocalProgress] = useState<Record<string, number[]>>(() => readLS(LS_KEYS.progress, {}));

  const [extraCatalog, setExtraCatalog] = useState<{
    careers: Career[];
    colleges: College[];
    cutoffs: CutoffRecord[];
    exams: Exam[];
    scholarships: Scholarship[];
  }>({ careers: [], colleges: [], cutoffs: [], exams: [], scholarships: [] });

  // Apply accessibility classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", a11y.dark);
    root.classList.toggle("high-contrast", a11y.highContrast);
    root.classList.toggle("readable-font", a11y.readableFont);
    writeLS(LS_KEYS.a11y, a11y);
  }, [a11y]);

  // Auth listener
  useEffect(() => onAuthStateChanged(auth, (u) => {
    setUser(u);
    setRemoteLoaded(false);
  }), []);

  // Firestore user document sync
  useEffect(() => {
    if (!user) {
      setRemote({});
      return;
    }
    return onSnapshot(
      doc(db, "users", user.uid),
      (snap) => {
        setRemote((snap.data() as RemoteUserDoc) || {});
        setRemoteLoaded(true);
      },
      () => setRemoteLoaded(true),
    );
  }, [user]);

  const refreshCatalogs = async () => {
    const next = {
      careers: [] as Career[],
      colleges: [] as College[],
      cutoffs: [] as CutoffRecord[],
      exams: [] as Exam[],
      scholarships: [] as Scholarship[],
    };
    await Promise.all(
      (Object.keys(next) as (keyof typeof next)[]).map(async (name) => {
        try {
          const snap = await getDocs(collection(db, name));
          next[name] = snap.docs.map((d) => ({ ...(d.data() as Record<string, unknown>), _docId: d.id })) as never[];
        } catch {
          // Offline / unseeded Firestore gracefully falls back to bundled dataset
        }
      }),
    );
    setExtraCatalog(next);
  };

  useEffect(() => {
    void refreshCatalogs();
  }, []);

  const patchRemote = (patch: Partial<RemoteUserDoc>) => {
    if (!user) return;
    void setDoc(doc(db, "users", user.uid), patch, { merge: true }).catch(() => {});
  };

  // Seed guest progress into Firestore on first sign-in when remote doc is empty
  useEffect(() => {
    if (!user || !remoteLoaded) return;
    const patch: Partial<RemoteUserDoc> = {};
    if (localResult && !remote.result) patch.result = localResult;
    if (localHistory.length && !remote.history?.length) patch.history = localHistory;
    if (localBookmarks.length && !remote.bookmarks?.length) patch.bookmarks = localBookmarks;
    if (localChoices.length && !remote.choiceList?.length) patch.choiceList = localChoices;
    if (localApps.length && !remote.applications?.length) patch.applications = localApps;
    if (localProof.length && !remote.proofLog?.length) patch.proofLog = localProof;
    if (Object.keys(patch).length) patchRemote(patch);
  }, [user, remoteLoaded]);

  const profile = remote.profile ? { ...DEFAULT_PROFILE, ...remote.profile } : localProfile;
  const result = remote.result || localResult;
  const history = remote.history?.length ? remote.history : localHistory;
  const bookmarks = remote.bookmarks || localBookmarks;
  const compareIds = remote.compareIds || localCompare;
  const choiceList = remote.choiceList || localChoices;
  const applications = remote.applications || localApps;
  const documents = remote.documents?.length ? remote.documents : localDocs;
  const skillsDone = remote.skillsPlan?.done || localSkillsDone;
  const customSkills = remote.skillsPlan?.custom || localCustomSkills;
  const proofLog = remote.proofLog || localProof;
  const savedResumes = remote.savedResumes || localResumes;
  const placementChecks = remote.placementChecks || localPlacement;
  const roadmapProgress = remote.progress || localProgress;

  const setA11y = (patch: Partial<AccessibilityPrefs>) => setA11yState((prev) => ({ ...prev, ...patch }));

  const saveProfile = (patch: Partial<StudentProfile>) => {
    const next = { ...profile, ...patch };
    setLocalProfile(next);
    writeLS(LS_KEYS.profile, next);
    patchRemote({ profile: next });
  };

  const setTrack = (track: StudentTrack) => saveProfile({ track });

  const saveDraft = (d: AssessmentDraft | null) => {
    setDraftState(d);
    writeLS(LS_KEYS.draft, d);
  };

  const saveResult = (r: AssessmentResult) => {
    const nextHist = [r, ...history].slice(0, 15);
    setLocalResult(r);
    setLocalHistory(nextHist);
    writeLS(LS_KEYS.result, r);
    writeLS(LS_KEYS.history, nextHist);
    saveDraft(null);
    patchRemote({ result: r, history: nextHist });
  };

  const toggleBookmark = (id: string) => {
    const next = bookmarks.includes(id) ? bookmarks.filter((x) => x !== id) : [...bookmarks, id];
    setLocalBookmarks(next);
    writeLS(LS_KEYS.bookmarks, next);
    patchRemote({ bookmarks: next });
  };

  const toggleCompare = (collegeId: string): { ok: boolean; reason?: string } => {
    if (compareIds.includes(collegeId)) {
      const next = compareIds.filter((x) => x !== collegeId);
      setLocalCompare(next);
      writeLS(LS_KEYS.compare, next);
      patchRemote({ compareIds: next });
      return { ok: true };
    }
    if (compareIds.length >= 4) {
      return { ok: false, reason: "Compare up to 4 colleges at a time. Remove one to add another." };
    }
    const next = [...compareIds, collegeId];
    setLocalCompare(next);
    writeLS(LS_KEYS.compare, next);
    patchRemote({ compareIds: next });
    return { ok: true };
  };

  const clearCompare = () => {
    setLocalCompare([]);
    writeLS(LS_KEYS.compare, []);
    patchRemote({ compareIds: [] });
  };

  const saveChoiceList = (list: ChoiceItem[]) => {
    setLocalChoices(list);
    writeLS(LS_KEYS.choiceList, list);
    patchRemote({ choiceList: list });
  };

  const addChoiceItem = (item: Omit<ChoiceItem, "id">) => {
    const exists = choiceList.some((c) => c.collegeId === item.collegeId && c.branch === item.branch);
    if (exists) return;
    saveChoiceList([...choiceList, { ...item, id: `ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` }]);
  };

  const saveApplications = (apps: ApplicationEntry[]) => {
    setLocalApps(apps);
    writeLS(LS_KEYS.applications, apps);
    patchRemote({ applications: apps });
  };

  const saveDocuments = (docs: DocumentCheckItem[]) => {
    setLocalDocs(docs);
    writeLS(LS_KEYS.documents, docs);
    patchRemote({ documents: docs });
  };

  const toggleSkillDone = (skill: string) => {
    const next = skillsDone.includes(skill) ? skillsDone.filter((x) => x !== skill) : [...skillsDone, skill];
    setLocalSkillsDone(next);
    writeLS(LS_KEYS.skillsDone, next);
    patchRemote({ skillsPlan: { done: next, custom: customSkills } });
  };

  const addCustomSkill = (skill: string) => {
    const clean = skill.trim();
    if (!clean || customSkills.includes(clean)) return;
    const next = [...customSkills, clean];
    setLocalCustomSkills(next);
    writeLS(LS_KEYS.customSkills, next);
    patchRemote({ skillsPlan: { done: skillsDone, custom: next } });
  };

  const removeCustomSkill = (skill: string) => {
    const next = customSkills.filter((x) => x !== skill);
    setLocalCustomSkills(next);
    writeLS(LS_KEYS.customSkills, next);
    patchRemote({ skillsPlan: { done: skillsDone, custom: next } });
  };

  const addProof = (item: Omit<ProofItem, "id">) => {
    const next = [{ ...item, id: `pf_${Date.now()}` }, ...proofLog];
    setLocalProof(next);
    writeLS(LS_KEYS.proofLog, next);
    patchRemote({ proofLog: next });
  };

  const removeProof = (id: string) => {
    const next = proofLog.filter((p) => p.id !== id);
    setLocalProof(next);
    writeLS(LS_KEYS.proofLog, next);
    patchRemote({ proofLog: next });
  };

  const saveResumeReport = (report: ResumeReport) => {
    const next = [report, ...savedResumes].slice(0, 10);
    setLocalResumes(next);
    writeLS(LS_KEYS.resumes, next);
    patchRemote({ savedResumes: next });
  };

  const togglePlacementCheck = (id: string) => {
    const next = placementChecks.includes(id)
      ? placementChecks.filter((x) => x !== id)
      : [...placementChecks, id];
    setLocalPlacement(next);
    writeLS(LS_KEYS.placementChecks, next);
    patchRemote({ placementChecks: next });
  };

  const toggleRoadmapStep = (careerId: string, stepIdx: number) => {
    const current = roadmapProgress[careerId] || [];
    const updated = current.includes(stepIdx) ? current.filter((x) => x !== stepIdx) : [...current, stepIdx];
    const next = { ...roadmapProgress, [careerId]: updated };
    setLocalProgress(next);
    writeLS(LS_KEYS.progress, next);
    patchRemote({ progress: next });
  };

  const careers = useMemo(() => mergeCatalog(CAREERS, extraCatalog.careers), [extraCatalog.careers]);
  const colleges = useMemo(() => mergeCatalog(COLLEGES, extraCatalog.colleges), [extraCatalog.colleges]);
  const cutoffs = useMemo(() => mergeCatalog(CUTOFFS, extraCatalog.cutoffs), [extraCatalog.cutoffs]);
  const exams = useMemo(() => mergeCatalog(EXAMS, extraCatalog.exams), [extraCatalog.exams]);
  const scholarships = useMemo(() => mergeCatalog(SCHOLARSHIPS, extraCatalog.scholarships), [extraCatalog.scholarships]);

  const exportAllData = () =>
    JSON.stringify(
      { exportedAt: new Date().toISOString(), profile, result, history, bookmarks, compareIds, choiceList, applications, documents, skillsDone, customSkills, proofLog, savedResumes, placementChecks, roadmapProgress },
      null,
      2,
    );

  const deleteAccount = async () => {
    if (auth.currentUser) {
      await deleteDoc(doc(db, "users", auth.currentUser.uid)).catch(() => {});
      await deleteUser(auth.currentUser);
    }
    Object.values(LS_KEYS).forEach((k) => localStorage.removeItem(k));
    setLocalProfile(DEFAULT_PROFILE);
    setLocalResult(null);
    setLocalHistory([]);
    setDraftState(null);
    setLocalBookmarks([]);
    setLocalCompare([]);
    setLocalChoices([]);
    setLocalApps([]);
    setLocalDocs(DEFAULT_DOCUMENTS);
    setLocalSkillsDone([]);
    setLocalCustomSkills([]);
    setLocalProof([]);
    setLocalResumes([]);
    setLocalPlacement([]);
    setLocalProgress({});
  };

  return (
    <Ctx.Provider
      value={{
        user,
        profile,
        a11y,
        setA11y,
        setTrack,
        saveProfile,
        result,
        history,
        draft,
        saveDraft,
        saveResult,
        bookmarks,
        toggleBookmark,
        compareIds,
        toggleCompare,
        clearCompare,
        choiceList,
        saveChoiceList,
        addChoiceItem,
        applications,
        saveApplications,
        documents,
        saveDocuments,
        skillsDone,
        customSkills,
        toggleSkillDone,
        addCustomSkill,
        removeCustomSkill,
        proofLog,
        addProof,
        removeProof,
        savedResumes,
        saveResumeReport,
        placementChecks,
        togglePlacementCheck,
        roadmapProgress,
        toggleRoadmapStep,
        careers,
        colleges,
        cutoffs,
        exams,
        scholarships,
        refreshCatalogs,
        exportAllData,
        deleteAccount,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
