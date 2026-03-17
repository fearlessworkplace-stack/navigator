import { Router } from "express";
import { db, assessmentQuestionsTable, patternsTable } from "@workspace/db";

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

    const sortedPatternIds = Object.entries(patternScores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([id]) => parseInt(id));

    const sortedAll = Object.entries(patternScores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([id]) => parseInt(id));

    const allPatterns = await db.select({
      id: patternsTable.id,
      name: patternsTable.name,
      slug: patternsTable.slug,
      bucket: patternsTable.bucket,
      whatItIs: patternsTable.whatItIs,
    }).from(patternsTable);

    const topPatterns = sortedAll
      .map(id => allPatterns.find(p => p.id === id))
      .filter(Boolean) as Array<{ id: number; name: string; slug: string; bucket: string; whatItIs: string }>;

    const scores = Object.entries(patternScores).map(([id, score]) => {
      const pattern = allPatterns.find(p => p.id === parseInt(id));
      return {
        patternId: parseInt(id),
        patternName: pattern?.name || "Unknown",
        score,
      };
    }).sort((a, b) => b.score - a.score);

    return res.json({ topPatterns, scores });
  } catch (err) {
    console.error("Submit assessment error:", err);
    return res.status(500).json({ error: "Failed to submit assessment" });
  }
});

export default router;
