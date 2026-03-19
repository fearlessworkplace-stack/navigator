import { Router } from "express";
import { db, eventsTable } from "@workspace/db";
import { desc, sql, count, and, gte } from "drizzle-orm";
import jwt from "jsonwebtoken";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "fearless-workplace-secret-2024";

router.post("/event", async (req, res) => {
  try {
    const { type, patternId, patternSlug, patternName, metadata } = req.body as {
      type: string;
      patternId?: number;
      patternSlug?: string;
      patternName?: string;
      metadata?: Record<string, unknown>;
    };

    if (!type) return res.status(400).json({ error: "Event type required" });

    let userId: number | undefined;
    const auth = req.headers.authorization;
    if (auth?.startsWith("Bearer ")) {
      try {
        const payload = jwt.verify(auth.slice(7), JWT_SECRET) as { userId: number };
        userId = payload.userId;
      } catch { /* anonymous */ }
    }

    await db.insert(eventsTable).values({
      eventType: type,
      patternId: patternId ?? null,
      patternSlug: patternSlug ?? null,
      patternName: patternName ?? null,
      userId: userId ?? null,
      metadata: metadata ?? null,
    });

    return res.json({ ok: true });
  } catch (err) {
    console.error("Analytics event error:", err);
    return res.status(500).json({ error: "Failed to log event" });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
    jwt.verify(auth.slice(7), JWT_SECRET);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [totalResult] = await db.select({ total: count() }).from(eventsTable);
    const totalEvents = totalResult?.total ?? 0;

    const byType = await db
      .select({ eventType: eventsTable.eventType, total: count() })
      .from(eventsTable)
      .groupBy(eventsTable.eventType)
      .orderBy(desc(count()));

    const topPatterns = await db
      .select({
        patternName: eventsTable.patternName,
        patternSlug: eventsTable.patternSlug,
        total: count(),
      })
      .from(eventsTable)
      .where(and(
        sql`${eventsTable.patternName} IS NOT NULL`,
        sql`${eventsTable.eventType} = 'pattern_view'`
      ))
      .groupBy(eventsTable.patternName, eventsTable.patternSlug)
      .orderBy(desc(count()))
      .limit(10);

    const dailyActivity = await db
      .select({
        date: sql<string>`DATE(${eventsTable.createdAt})`,
        total: count(),
      })
      .from(eventsTable)
      .where(gte(eventsTable.createdAt, thirtyDaysAgo))
      .groupBy(sql`DATE(${eventsTable.createdAt})`)
      .orderBy(sql`DATE(${eventsTable.createdAt})`);

    const activeUsers = await db
      .select({ userId: eventsTable.userId })
      .from(eventsTable)
      .where(and(
        gte(eventsTable.createdAt, thirtyDaysAgo),
        sql`${eventsTable.userId} IS NOT NULL`
      ))
      .groupBy(eventsTable.userId);

    return res.json({
      totalEvents,
      eventsByType: byType,
      topPatterns,
      dailyActivity,
      activeUsersLast30Days: activeUsers.length,
    });
  } catch (err) {
    console.error("Analytics summary error:", err);
    return res.status(500).json({ error: "Failed to get analytics" });
  }
});

export default router;
