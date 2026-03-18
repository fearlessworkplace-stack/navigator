import { Router } from "express";
import { db, eventsTable } from "@workspace/db";
import { desc, count, eq, gte, sql } from "drizzle-orm";
import jwt from "jsonwebtoken";

const router = Router();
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

router.post("/event", async (req, res) => {
  try {
    const { eventType, patternId, patternSlug, patternName, metadata } = req.body as {
      eventType: string;
      patternId?: number;
      patternSlug?: string;
      patternName?: string;
      metadata?: Record<string, unknown>;
    };

    if (!eventType || typeof eventType !== "string") {
      res.status(400).json({ error: "eventType is required" });
      return;
    }

    const validTypes = ["pattern_view", "search", "assessment_start", "assessment_complete", "page_view"];
    if (!validTypes.includes(eventType)) {
      res.status(400).json({ error: "Invalid event type" });
      return;
    }

    const userId = getUserIdFromHeader(req.headers.authorization);

    await db.insert(eventsTable).values({
      eventType,
      patternId: patternId ?? null,
      patternSlug: patternSlug ?? null,
      patternName: patternName ?? null,
      userId: userId ?? null,
      metadata: metadata ?? null,
    });

    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: "Failed to log event" });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const userId = getUserIdFromHeader(req.headers.authorization);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalEventsResult,
      eventsByTypeResult,
      topPatternsResult,
      dailyActivityResult,
      uniqueUsersResult,
    ] = await Promise.all([
      db.select({ count: count() }).from(eventsTable),

      db
        .select({ eventType: eventsTable.eventType, count: count() })
        .from(eventsTable)
        .groupBy(eventsTable.eventType)
        .orderBy(desc(count())),

      db
        .select({
          patternSlug: eventsTable.patternSlug,
          patternName: eventsTable.patternName,
          count: count(),
        })
        .from(eventsTable)
        .where(eq(eventsTable.eventType, "pattern_view"))
        .groupBy(eventsTable.patternSlug, eventsTable.patternName)
        .orderBy(desc(count()))
        .limit(10),

      db
        .select({
          date: sql<string>`DATE(${eventsTable.createdAt})`.as("date"),
          count: count(),
        })
        .from(eventsTable)
        .where(gte(eventsTable.createdAt, thirtyDaysAgo))
        .groupBy(sql`DATE(${eventsTable.createdAt})`)
        .orderBy(sql`DATE(${eventsTable.createdAt})`),

      db
        .select({ count: sql<number>`COUNT(DISTINCT ${eventsTable.userId})` })
        .from(eventsTable)
        .where(gte(eventsTable.createdAt, thirtyDaysAgo)),
    ]);

    res.json({
      totalEvents: totalEventsResult[0]?.count ?? 0,
      eventsByType: eventsByTypeResult,
      topPatterns: topPatternsResult,
      dailyActivity: dailyActivityResult,
      activeUsersLast30Days: Number(uniqueUsersResult[0]?.count ?? 0),
    });
  } catch (err) {
    console.error("Analytics summary error:", err);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

export default router;
