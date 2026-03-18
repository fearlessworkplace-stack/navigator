import { Router } from "express";
import { db, patternsTable, symptomsTable } from "@workspace/db";
import { eq, ilike, or } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { search, letter, symptomId } = req.query as { search?: string; letter?: string; symptomId?: string };

    let patterns = await db.select({
      id: patternsTable.id,
      name: patternsTable.name,
      slug: patternsTable.slug,
      bucket: patternsTable.bucket,
    }).from(patternsTable);

    if (symptomId) {
      const sid = parseInt(symptomId);
      if (!isNaN(sid)) {
        const [symptom] = await db.select().from(symptomsTable).where(eq(symptomsTable.id, sid)).limit(1);
        if (symptom && symptom.patternIds?.length > 0) {
          const allowed = new Set(symptom.patternIds as number[]);
          patterns = patterns.filter(p => allowed.has(p.id));
        }
      }
    }

    if (search) {
      const lower = search.toLowerCase();
      patterns = patterns.filter(p =>
        p.name.toLowerCase().includes(lower) ||
        p.bucket.toLowerCase().includes(lower)
      );
    }

    if (letter) {
      patterns = patterns.filter(p => p.name.toUpperCase().startsWith(letter.toUpperCase()));
    }

    patterns.sort((a, b) => a.name.localeCompare(b.name));
    return res.json(patterns);
  } catch (err) {
    console.error("Get patterns error:", err);
    return res.status(500).json({ error: "Failed to get patterns" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    const [pattern] = await db.select().from(patternsTable).where(eq(patternsTable.id, id)).limit(1);
    if (!pattern) return res.status(404).json({ error: "Pattern not found" });

    let relatedPatterns: { id: number; name: string; slug: string; bucket: string }[] = [];
    if (pattern.relatedPatternIds && pattern.relatedPatternIds.length > 0) {
      const all = await db.select({
        id: patternsTable.id,
        name: patternsTable.name,
        slug: patternsTable.slug,
        bucket: patternsTable.bucket,
      }).from(patternsTable);
      relatedPatterns = all.filter(p => pattern.relatedPatternIds.includes(p.id));
    }

    return res.json({
      ...pattern,
      relatedPatterns,
    });
  } catch (err) {
    console.error("Get pattern error:", err);
    return res.status(500).json({ error: "Failed to get pattern" });
  }
});

export default router;
