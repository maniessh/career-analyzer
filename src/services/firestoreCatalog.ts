import {
  addDoc,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase";
import type { MentorRequest } from "../types/domain";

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
