import { Router } from "express";
import { db, symptomsTable } from "@workspace/db";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const symptoms = await db.select().from(symptomsTable);
    return res.json(symptoms);
  } catch (err) {
    console.error("Get symptoms error:", err);
    return res.status(500).json({ error: "Failed to get symptoms" });
  }
});

export default router;
