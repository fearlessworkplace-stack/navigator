import { Router } from "express";
import { db, psiResultsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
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

router.post("/submit", async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { answers, networkingScore, interpersonalScore, socialAcutenessScore, apparentSincerityScore, overallScore } = req.body as {
      answers: Record<string, number>;
      networkingScore: number;
      interpersonalScore: number;
      socialAcutenessScore: number;
      apparentSincerityScore: number;
      overallScore: number;
    };

    if (!answers || typeof networkingScore !== "number") {
      return res.status(400).json({ error: "Invalid data" });
    }

    await db.insert(psiResultsTable).values({
      userId,
      answers,
      networkingScore: networkingScore.toFixed(2),
      interpersonalScore: interpersonalScore.toFixed(2),
      socialAcutenessScore: socialAcutenessScore.toFixed(2),
      apparentSincerityScore: apparentSincerityScore.toFixed(2),
      overallScore: overallScore.toFixed(2),
    });

    return res.json({ success: true });
  } catch (err) {
    console.error("PSI submit error:", err);
    return res.status(500).json({ error: "Failed to save results" });
  }
});

router.get("/my-results", async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const results = await db
      .select()
      .from(psiResultsTable)
      .where(eq(psiResultsTable.userId, userId))
      .orderBy(desc(psiResultsTable.createdAt))
      .limit(5);

    return res.json(results);
  } catch (err) {
    console.error("PSI results error:", err);
    return res.status(500).json({ error: "Failed to get results" });
  }
});

export default router;
