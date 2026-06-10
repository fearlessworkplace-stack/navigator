import { Router } from "express";
import { db, ratingsTable, usersTable } from "@workspace/db";
import { eq, avg, count, sql } from "drizzle-orm";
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
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { rating, comment } = req.body as { rating: number; comment?: string };
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be 1–5" });
    }

    const existing = await db
      .select()
      .from(ratingsTable)
      .where(eq(ratingsTable.userId, userId))
      .limit(1);

    if (existing.length > 0) {
      return res.json({ success: true, alreadyRated: true });
    }

    await db.insert(ratingsTable).values({
      userId,
      rating,
      comment: comment?.trim() || null,
    });

    return res.json({ success: true });
  } catch (err) {
    console.error("Rating submit error:", err);
    return res.status(500).json({ error: "Failed to save rating" });
  }
});

router.get("/my-rating", async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req.headers.authorization);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const existing = await db
      .select()
      .from(ratingsTable)
      .where(eq(ratingsTable.userId, userId))
      .limit(1);

    return res.json({ hasRated: existing.length > 0, rating: existing[0] || null });
  } catch (err) {
    console.error("My rating error:", err);
    return res.status(500).json({ error: "Failed to fetch rating" });
  }
});

router.get("/all", async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req.headers.authorization);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const adminEmail = process.env.ADMIN_EMAIL || "";
    const [requester] = await db
      .select({ email: usersTable.email })
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (!requester || requester.email !== adminEmail) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const rows = await db.execute(sql`
      SELECT r.id, r.rating, r.comment, r.created_at,
             u.name, u.email
      FROM ratings r
      LEFT JOIN users u ON u.id = r.user_id
      ORDER BY r.created_at DESC
    `);

    return res.json(rows.rows);
  } catch (err) {
    console.error("Ratings all error:", err);
    return res.status(500).json({ error: "Failed to fetch ratings" });
  }
});

router.get("/summary", async (_req, res) => {
  try {
    const result = await db
      .select({
        avgRating: avg(ratingsTable.rating),
        totalCount: count(ratingsTable.id),
      })
      .from(ratingsTable);

    const { avgRating, totalCount } = result[0];
    return res.json({
      average: avgRating ? parseFloat(parseFloat(avgRating).toFixed(1)) : null,
      count: Number(totalCount),
    });
  } catch (err) {
    console.error("Rating summary error:", err);
    return res.status(500).json({ error: "Failed to get summary" });
  }
});

export default router;
