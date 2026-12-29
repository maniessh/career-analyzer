import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase";
import type {
  MentorRequest,
  ProofItem,
  StudentTrack,
  UsageEventRecord,
  UsageEventType,
} from "../types/domain";

export type CatalogName = "careers" | "colleges" | "cutoffs" | "exams" | "scholarships";

export function mergeCatalog<T extends { id?: string; name?: string; title?: string }>(
  starter: T[],
  remote: T[],
): T[] {
  const map = new Map<string, T>();
  for (const item of starter) {
    const key = item.id || item.name || item.title || JSON.stringify(item).slice(0, 40);
    map.set(key, item);
  }
  for (const item of remote) {
    const key = item.id || item.name || item.title || JSON.stringify(item).slice(0, 40);
    map.set(key, item);
  }
  return [...map.values()];
}

export function parseBulkJsonOrCsv(raw: string): Record<string, unknown>[] {
  const trimmed = raw.trim();
  if (!trimmed) throw new Error("Paste JSON array or CSV rows first.");

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    if (!arr.every((r) => typeof r === "object" && r !== null)) {
      throw new Error("Every JSON entry must be an object.");
    }
    return arr as Record<string, unknown>[];
  }

  // Minimal RFC-safe CSV parser supporting quoted commas
  const rows = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (rows.length < 2) throw new Error("CSV needs a header row and at least one data row.");
  const splitCsv = (line: string) => {
    const out: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };
  const headers = splitCsv(rows[0]);
  return rows.slice(1).map((r) => {
    const vals = splitCsv(r);
    const obj: Record<string, unknown> = {};
    headers.forEach((h, idx) => {
      const v = vals[idx] ?? "";
      obj[h] = v === "true" ? true : v === "false" ? false : v;
    });
    return obj;
  });
}

export async function bulkImportCatalog(
  catalog: CatalogName,
  records: Record<string, unknown>[],
): Promise<number> {
  const chunkSize = 400;
  let count = 0;
  for (let i = 0; i < records.length; i += chunkSize) {
    const batch = writeBatch(db);
    for (const r of records.slice(i, i + chunkSize)) {
      const id =
        typeof r.id === "string" && r.id.trim()
          ? r.id.trim()
          : `${catalog}_${Date.now()}_${count}`;
      batch.set(doc(db, catalog, id), { ...r, id }, { merge: true });
      count++;
    }
    await batch.commit();
  }
  return count;
}

export async function upsertCatalogDoc(
  catalog: CatalogName,
  id: string,
  payload: Record<string, unknown>,
): Promise<void> {
  await setDoc(doc(db, catalog, id), { ...payload, id }, { merge: true });
}

export async function submitMentorRequest(req: Omit<MentorRequest, "id" | "status" | "createdAt">): Promise<string> {
  const docRef = await addDoc(collection(db, "mentorRequests"), {
    ...req,
    status: "new",
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
}

export async function fetchMentorRequests(): Promise<MentorRequest[]> {
  const q = query(collection(db, "mentorRequests"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ ...(d.data() as MentorRequest), id: d.id }));
}

export async function updateMentorRequestStatus(
  id: string,
  status: MentorRequest["status"],
): Promise<void> {
  await updateDoc(doc(db, "mentorRequests", id), { status });
}

export async function recordUserLogin(
  uid: string,
  email: string | null,
  authProvider: "google" | "password",
  isSignup = false,
): Promise<void> {
  const now = new Date().toISOString();
  try {
    await setDoc(
      doc(db, "users", uid),
      {
        email: email || "",
        authProvider,
        lastLoginAt: now,
        loginCount: increment(1),
        updatedAt: now,
      },
      { merge: true },
    );
    await logUsageEvent(uid, isSignup ? "signup" : "login", undefined, authProvider);
  } catch {
    // Non-blocking when offline or Firestore not initialized
  }
}

export async function logUsageEvent(
  uid: string | undefined,
  eventType: UsageEventType,
  track?: StudentTrack,
  detail?: string,
): Promise<void> {
  if (!uid) return;
  try {
    const payload: Record<string, unknown> = {
      uid,
      eventType,
      createdAt: new Date().toISOString(),
    };
    if (track) payload.track = track;
    if (detail) payload.detail = detail.slice(0, 300);
    await addDoc(collection(db, "usageEvents"), payload);
  } catch {
    // Silent fallback — analytics never break user flow
  }
}

export async function syncSkillProofDoc(uid: string | undefined, item: ProofItem): Promise<void> {
  if (!uid) return;
  try {
    await setDoc(
      doc(db, "skillProofs", item.id),
      {
        uid,
        title: item.title.slice(0, 200),
        type: item.type,
        date: item.date,
        ...(item.link ? { link: item.link.slice(0, 500) } : {}),
        summary: item.summary.slice(0, 2000),
        skills: item.skills || [],
        createdAt: new Date().toISOString(),
      },
      { merge: true },
    );
  } catch {
    // Local proofLog remains primary if offline
  }
}

export async function deleteSkillProofDoc(proofId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "skillProofs", proofId));
  } catch {
    // Ignore when proof was guest-only or offline
  }
}

export interface AdminDbSummary {
  counts: Record<string, number | null>;
  recentEvents: UsageEventRecord[];
}

export async function fetchAdminDbSummary(): Promise<AdminDbSummary> {
  const names = [
    "careers",
    "colleges",
    "cutoffs",
    "exams",
    "scholarships",
    "skillProofs",
    "usageEvents",
    "mentorRequests",
  ];
  const counts: Record<string, number | null> = {};
  await Promise.all(
    names.map(async (name) => {
      try {
        const snap = await getCountFromServer(collection(db, name));
        counts[name] = snap.data().count;
      } catch {
        counts[name] = null;
      }
    }),
  );

  let recentEvents: UsageEventRecord[] = [];
  try {
    const q = query(collection(db, "usageEvents"), orderBy("createdAt", "desc"), limit(15));
    const snap = await getDocs(q);
    recentEvents = snap.docs.map((d) => ({ ...(d.data() as UsageEventRecord), id: d.id }));
  } catch {
    recentEvents = [];
  }
  return { counts, recentEvents };
}
