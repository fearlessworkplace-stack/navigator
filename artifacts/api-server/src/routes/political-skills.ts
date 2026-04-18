import { Router } from "express";
import { db, politicalSkillsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { dimension } = req.query as { dimension?: string };

    let skills = await db.select({
      id: politicalSkillsTable.id,
      skillName: politicalSkillsTable.skillName,
      slug: politicalSkillsTable.slug,
      ferrisDimension: politicalSkillsTable.ferrisDimension,
      skillCategory: politicalSkillsTable.skillCategory,
      gapIndicator: politicalSkillsTable.gapIndicator,
    }).from(politicalSkillsTable);

    if (dimension) {
      skills = skills.filter(s => s.ferrisDimension.toLowerCase() === dimension.toLowerCase());
    }

    skills.sort((a, b) => a.skillName.localeCompare(b.skillName));
    return res.json(skills);
  } catch (err) {
    console.error("Get political skills error:", err);
    return res.status(500).json({ error: "Failed to get political skills" });
  }
});

router.get("/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const [skill] = await db.select().from(politicalSkillsTable)
      .where(eq(politicalSkillsTable.slug, slug))
      .limit(1);

    if (!skill) return res.status(404).json({ error: "Political skill not found" });
    return res.json(skill);
  } catch (err) {
    console.error("Get political skill error:", err);
    return res.status(500).json({ error: "Failed to get political skill" });
  }
});

export default router;
