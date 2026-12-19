import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, deleteUser } from "firebase/auth";
import { collection, deleteDoc, doc, getDocs, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { CAREERS, COLLEGES, EXAMS, SCHOLARSHIPS } from "./data";

const Ctx = createContext();
export const useApp = () => useContext(Ctx);

const readLS = (k, fallback) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

export function Provider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = loading, null = logged out
  const [data, setData] = useState({});
  const [loaded, setLoaded] = useState(false);

  const [localResult, setLocalResult] = useState(() => readLS("ca_result", null));
  const [localHistory, setLocalHistory] = useState(() => readLS("ca_history", []));
  const [localProfile, setLocalProfile] = useState(() => readLS("ca_profile", { stage: "Class 12", stream: "PCM", targetCareer: "software" }));
  const [localSkillsPlan, setLocalSkillsPlan] = useState(() => readLS("ca_skills_plan", { done: [], custom: [] }));
  const [localResumes, setLocalResumes] = useState(() => readLS("ca_resumes", []));

  const [extra, setExtra] = useState({ careers: [], colleges: [], exams: [], scholarships: [] });

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setLoaded(false); }), []);

  useEffect(() => {
    if (!user) { setData({}); return; }
    return onSnapshot(doc(db, "users", user.uid), (s) => { setData(s.data() || {}); setLoaded(true); });
  }, [user]);

  const refreshCatalogues = async () => {
    const cols = ["careers", "colleges", "exams", "scholarships"];
    const next = { careers: [], colleges: [], exams: [], scholarships: [] };
    await Promise.all(cols.map(async (c) => {
      try {
        const snap = await getDocs(collection(db, c));
        next[c] = snap.docs.map((d) => ({ ...d.data(), _docId: d.id }));
      } catch {
        // Ignore offline/unconfigured Firestore errors
      }
    }));
    setExtra(next);
  };

  useEffect(() => { refreshCatalogues(); }, []);

  const update = async (patch) => {
    if (user) await setDoc(doc(db, "users", user.uid), patch, { merge: true });
  };

  // Sync guest result & profile on first login if account has none
  useEffect(() => {
    if (!user || !loaded) return;
    const patch = {};
    if (localResult && !data.result) patch.result = localResult;
    if (localHistory.length && !data.history?.length) patch.history = localHistory;
    if (Object.keys(patch).length) update(patch);
  }, [user, loaded, localResult, localHistory, data.result, data.history]);

  const saveResult = (r) => {
    localStorage.setItem("ca_result", JSON.stringify(r));
    setLocalResult(r);
    const nextHist = [r, ...(data.history || localHistory)].slice(0, 15);
    localStorage.setItem("ca_history", JSON.stringify(nextHist));
    setLocalHistory(nextHist);
    update({ result: r, history: nextHist });
  };

  const toggleBookmark = (id) => {
    const b = data.bookmarks || [];
    update({ bookmarks: b.includes(id) ? b.filter((x) => x !== id) : [...b, id] });
  };

  const setProgress = (cid, arr) => update({ progress: { [cid]: arr } });

  const saveProfile = (profile) => {
    localStorage.setItem("ca_profile", JSON.stringify(profile));
    setLocalProfile(profile);
    update({ profile });
  };

  const saveSkillsPlan = (plan) => {
    localStorage.setItem("ca_skills_plan", JSON.stringify(plan));
    setLocalSkillsPlan(plan);
    update({ skillsPlan: plan });
  };

  const saveResumeSummary = (summary) => {
    const next = [summary, ...(data.savedResumes || localResumes)].slice(0, 10);
    localStorage.setItem("ca_resumes", JSON.stringify(next));
    setLocalResumes(next);
    update({ savedResumes: next });
  };

  const deleteAccount = async () => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    await deleteDoc(doc(db, "users", uid)).catch(() => {});
    await deleteUser(auth.currentUser);
    ["ca_result", "ca_history", "ca_profile", "ca_skills_plan", "ca_resumes"].forEach((k) => localStorage.removeItem(k));
    setLocalResult(null);
    setLocalHistory([]);
    setLocalResumes([]);
  };

  const value = {
    user,
    data,
    result: data.result || localResult,
    history: data.history || localHistory,
    bookmarks: data.bookmarks || [],
    progress: data.progress || {},
    profile: data.profile || localProfile,
    skillsPlan: data.skillsPlan || localSkillsPlan,
    savedResumes: data.savedResumes || localResumes,
    careers: [...CAREERS, ...extra.careers],
    colleges: [...COLLEGES, ...extra.colleges],
    exams: [...EXAMS, ...extra.exams],
    scholarships: [...SCHOLARSHIPS, ...extra.scholarships],
    refreshCatalogues,
    saveResult,
    toggleBookmark,
    setProgress,
    saveProfile,
    saveSkillsPlan,
    saveResumeSummary,
    deleteAccount,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
