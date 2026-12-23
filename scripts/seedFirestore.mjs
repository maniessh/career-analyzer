/**
 * Idempotent Firestore Seeding Script (reference helper).
 *
 * Because this repo uses Firebase Web SDK by default, you can seed directly from
 * the Admin panel (`/admin` -> Bulk Import) with zero service-account keys, OR run
 * this script via `firebase-admin` by setting GOOGLE_APPLICATION_CREDENTIALS.
 *
 * Usage:
 *   npm install -D firebase-admin tsx   (one-time, optional)
 *   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json npx tsx scripts/seedFirestore.mjs
 *
 * Safe to re-run: uses deterministic document IDs with `{ merge: true }`.
 */
import { CAREERS } from "../src/data/careers.ts";
import { COLLEGES } from "../src/data/colleges.ts";
import { CUTOFFS } from "../src/data/cutoffs.ts";
import { EXAMS } from "../src/data/exams.ts";
import { SCHOLARSHIPS } from "../src/data/scholarships.ts";

async function main() {
  const { initializeApp, applicationDefault } = await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");

  initializeApp({ credential: applicationDefault() });
  const db = getFirestore();

  const datasets = [
    ["careers", CAREERS],
    ["colleges", COLLEGES],
    ["cutoffs", CUTOFFS],
    ["exams", EXAMS],
    ["scholarships", SCHOLARSHIPS],
  ];

  for (const [colName, rows] of datasets) {
    let count = 0;
    const batchSize = 400;
    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = db.batch();
      for (const row of rows.slice(i, i + batchSize)) {
        const ref = db.collection(colName).doc(row.id);
        batch.set(ref, row, { merge: true });
        count++;
      }
      await batch.commit();
    }
    console.log(`Seeded ${count} documents into "${colName}"`);
  }
}

main().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
