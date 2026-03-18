import { db, patternsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

async function main() {
  console.log("Fixing sentence-ending punctuation in database...");

  const patterns = await db.select({
    id: patternsTable.id,
    whatItLooksLike: patternsTable.whatItLooksLike,
    documentationTips: patternsTable.documentationTips,
  }).from(patternsTable);

  let updated = 0;

  for (const p of patterns) {
    const addPeriod = (s: string) => s.trimEnd().endsWith(".") ? s : s + ".";

    const newLooksLike = (p.whatItLooksLike as string[]).map(addPeriod);
    const newDocTips = (p.documentationTips as string[]).map(addPeriod);

    const looksLikeChanged = JSON.stringify(newLooksLike) !== JSON.stringify(p.whatItLooksLike);
    const docTipsChanged = JSON.stringify(newDocTips) !== JSON.stringify(p.documentationTips);

    if (looksLikeChanged || docTipsChanged) {
      await db.execute(sql`
        UPDATE ${patternsTable}
        SET
          what_it_looks_like = ${JSON.stringify(newLooksLike)}::jsonb,
          documentation_tips = ${JSON.stringify(newDocTips)}::jsonb
        WHERE id = ${p.id}
      `);
      updated++;
    }
  }

  console.log(`Updated ${updated} patterns with corrected punctuation.`);
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
