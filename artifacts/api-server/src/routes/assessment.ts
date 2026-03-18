import { Router } from "express";
import { db, assessmentQuestionsTable, patternsTable, assessmentResultsTable } from "@workspace/db";
import { desc, eq, inArray } from "drizzle-orm";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "fearless-workplace-secret-2024";

function getUserIdFromHeader(authHeader: string | undefined): number | null {
  if (!authHeader?.startsWith("Bearer ")) return null;
  try {
    const token = authHeader.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as { userId: number };
    return payload.userId;
  } catch {
    return null;
  }
}

const router = Router();

router.get("/questions", async (_req, res) => {
  try {
    const questions = await db.select().from(assessmentQuestionsTable);
    return res.json(questions);
  } catch (err) {
    console.error("Get questions error:", err);
    return res.status(500).json({ error: "Failed to get questions" });
  }
});

router.post("/submit", async (req, res) => {
  try {
    const { answers } = req.body as {
      answers: Array<{ questionId: number; value: "yes" | "sometimes" | "no" }>;
    };

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: "Answers required" });
    }

    const questions = await db.select().from(assessmentQuestionsTable);
    const patternScores: Record<number, number> = {};

    for (const answer of answers) {
      const question = questions.find(q => q.id === answer.questionId);
      if (!question) continue;

      const weight = answer.value === "yes" ? 2 : answer.value === "sometimes" ? 1 : 0;
      if (weight === 0) continue;

      for (const patternId of question.patternIds) {
        patternScores[patternId] = (patternScores[patternId] || 0) + weight;
      }
    }

    const sorted = Object.entries(patternScores)
      .sort(([, a], [, b]) => b - a);

    const totalMatched = sorted.length;

    const topIds = sorted
      .slice(0, 10)
      .map(([id]) => parseInt(id));

    const allPatterns = await db.select({
      id: patternsTable.id,
      name: patternsTable.name,
      slug: patternsTable.slug,
      bucket: patternsTable.bucket,
      whatItIs: patternsTable.whatItIs,
    }).from(patternsTable);

    const topPatterns = topIds
      .map(id => allPatterns.find(p => p.id === id))
      .filter(Boolean) as Array<{ id: number; name: string; slug: string; bucket: string; whatItIs: string }>;

    const scores = sorted.map(([id, score]) => {
      const pattern = allPatterns.find(p => p.id === parseInt(id));
      return {
        patternId: parseInt(id),
        patternName: pattern?.name || "Unknown",
        score,
      };
    });

    const userId = getUserIdFromHeader(req.headers.authorization);
    if (userId && topIds.length > 0) {
      await db.insert(assessmentResultsTable).values({
        userId,
        topPatternIds: topIds,
        totalMatched,
      });
    }

    return res.json({ topPatterns, scores, totalMatched });
  } catch (err) {
    console.error("Submit assessment error:", err);
    return res.status(500).json({ error: "Failed to submit assessment" });
  }
});

router.get("/my-results", async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const savedResults = await db
      .select()
      .from(assessmentResultsTable)
      .where(eq(assessmentResultsTable.userId, userId))
      .orderBy(desc(assessmentResultsTable.createdAt))
      .limit(5);

    if (savedResults.length === 0) {
      return res.json([]);
    }

    const allPatternIds = [...new Set(savedResults.flatMap(r => r.topPatternIds as number[]))];

    const patterns = allPatternIds.length > 0
      ? await db.select({
          id: patternsTable.id,
          name: patternsTable.name,
          slug: patternsTable.slug,
          bucket: patternsTable.bucket,
          whatItIs: patternsTable.whatItIs,
        }).from(patternsTable).where(inArray(patternsTable.id, allPatternIds))
      : [];

    const patternMap = new Map(patterns.map(p => [p.id, p]));

    const results = savedResults.map(r => ({
      id: r.id,
      totalMatched: r.totalMatched,
      createdAt: r.createdAt,
      topPatterns: (r.topPatternIds as number[])
        .map((id: number) => patternMap.get(id))
        .filter(Boolean) as Array<{ id: number; name: string; slug: string; bucket: string; whatItIs: string }>,
    }));

    return res.json(results);
  } catch (err) {
    console.error("Get my results error:", err);
    return res.status(500).json({ error: "Failed to get results" });
  }
});

export default router;
