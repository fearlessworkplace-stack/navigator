import { db, patternsTable, symptomsTable, assessmentQuestionsTable, politicalSkillsTable } from "@workspace/db";
import { count } from "drizzle-orm";
import { sql } from "drizzle-orm";
import rawSeedData from "./seed-data.json";
import rawPoliticalSkills from "./political-skills-data.json";

export async function ensureSchema(): Promise<void> {
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        event_type TEXT NOT NULL,
        pattern_id INTEGER,
        pattern_slug TEXT,
        pattern_name TEXT,
        user_id INTEGER,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS assessment_results (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        top_pattern_ids JSONB NOT NULL,
        total_matched INTEGER NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    // Add new columns to patterns if they don't exist
    await db.execute(sql`
      ALTER TABLE patterns ADD COLUMN IF NOT EXISTS example_phrasing JSONB NOT NULL DEFAULT '[]'::jsonb
    `);
    await db.execute(sql`
      ALTER TABLE patterns ADD COLUMN IF NOT EXISTS skill_to_build TEXT
    `);
    // Create political_skills table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS political_skills (
        id SERIAL PRIMARY KEY,
        skill_name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        skill_category TEXT NOT NULL,
        ferris_dimension TEXT NOT NULL,
        why_it_matters TEXT NOT NULL,
        gap_indicator TEXT NOT NULL,
        development_action TEXT NOT NULL,
        practice_phrase TEXT NOT NULL,
        source_anchor TEXT NOT NULL,
        "references" JSONB NOT NULL DEFAULT '[]'::jsonb,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    // Create psi_results table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS psi_results (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        networking_score TEXT NOT NULL,
        interpersonal_score TEXT NOT NULL,
        social_acuteness_score TEXT NOT NULL,
        apparent_sincerity_score TEXT NOT NULL,
        overall_score TEXT NOT NULL,
        answers JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS ratings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log("Schema check complete.");
  } catch (err) {
    console.error("Schema check failed:", err);
  }
}

interface SeedPattern {
  id: number;
  name: string;
  slug: string;
  bucket: string;
  what_it_is: string;
  what_it_looks_like: string[];
  why_they_do_it: string;
  primary_tactic_title: string;
  primary_tactic_description: string;
  primary_tactic_script: string;
  backup_tactic_title: string;
  backup_tactic_description: string;
  backup_tactic_script: string;
  watch_for: string;
  documentation_tips: string[];
  related_pattern_ids: number[];
  references: string[];
  example_phrasing: string[];
  skill_to_build: string;
  created_at: string;
}

interface SeedSymptom {
  id: number;
  label: string;
  pattern_ids: number[];
}

interface SeedQuestion {
  id: number;
  text: string;
  pattern_ids: number[];
}

interface SeedPoliticalSkill {
  id: number;
  skill_name: string;
  slug: string;
  skill_category: string;
  ferris_dimension: string;
  why_it_matters: string;
  gap_indicator: string;
  development_action: string;
  practice_phrase: string;
  source_anchor: string;
  references: string[];
  created_at: string;
}

const seedData = rawSeedData as {
  patterns: SeedPattern[];
  symptoms: SeedSymptom[];
  questions: SeedQuestion[];
};

const politicalSkillsData = rawPoliticalSkills as SeedPoliticalSkill[];

export async function seedIfEmpty(): Promise<void> {
  try {
    const result = await db.select({ value: count() }).from(patternsTable);
    const patternsCount = Number(result[0]?.value ?? 0);

    // Force re-seed if we have fewer patterns than the new dataset (137)
    if (patternsCount > 0 && patternsCount >= 137) {
      console.log(`Database already seeded (${patternsCount} patterns). Skipping pattern seed.`);
    } else {
      if (patternsCount > 0) {
        console.log(`Found ${patternsCount} patterns — updating to full dataset of ${seedData.patterns.length}...`);
        await db.execute(sql`TRUNCATE TABLE patterns RESTART IDENTITY CASCADE`);
      } else {
        console.log("Seeding database with initial data...");
      }

      for (const p of seedData.patterns) {
        await db.execute(sql`
          INSERT INTO patterns (
            id, name, slug, bucket, what_it_is, what_it_looks_like, why_they_do_it,
            primary_tactic_title, primary_tactic_description, primary_tactic_script,
            backup_tactic_title, backup_tactic_description, backup_tactic_script,
            watch_for, documentation_tips, related_pattern_ids, "references",
            example_phrasing, skill_to_build, created_at
          ) VALUES (
            ${p.id}, ${p.name}, ${p.slug}, ${p.bucket}, ${p.what_it_is},
            ${JSON.stringify(p.what_it_looks_like)}::jsonb,
            ${p.why_they_do_it}, ${p.primary_tactic_title}, ${p.primary_tactic_description},
            ${p.primary_tactic_script}, ${p.backup_tactic_title}, ${p.backup_tactic_description},
            ${p.backup_tactic_script}, ${p.watch_for},
            ${JSON.stringify(p.documentation_tips)}::jsonb,
            ${JSON.stringify(p.related_pattern_ids)}::jsonb,
            ${JSON.stringify(p.references)}::jsonb,
            ${JSON.stringify(p.example_phrasing)}::jsonb,
            ${p.skill_to_build || null},
            ${p.created_at}::timestamptz
          )
          ON CONFLICT (id) DO UPDATE SET
            name = EXCLUDED.name,
            slug = EXCLUDED.slug,
            bucket = EXCLUDED.bucket,
            what_it_is = EXCLUDED.what_it_is,
            what_it_looks_like = EXCLUDED.what_it_looks_like,
            why_they_do_it = EXCLUDED.why_they_do_it,
            primary_tactic_title = EXCLUDED.primary_tactic_title,
            primary_tactic_description = EXCLUDED.primary_tactic_description,
            primary_tactic_script = EXCLUDED.primary_tactic_script,
            backup_tactic_title = EXCLUDED.backup_tactic_title,
            backup_tactic_description = EXCLUDED.backup_tactic_description,
            backup_tactic_script = EXCLUDED.backup_tactic_script,
            watch_for = EXCLUDED.watch_for,
            documentation_tips = EXCLUDED.documentation_tips,
            related_pattern_ids = EXCLUDED.related_pattern_ids,
            "references" = EXCLUDED."references",
            example_phrasing = EXCLUDED.example_phrasing,
            skill_to_build = EXCLUDED.skill_to_build
        `);
      }
      await db.execute(sql`SELECT setval('patterns_id_seq', (SELECT MAX(id) FROM patterns))`);
      console.log(`Inserted/updated ${seedData.patterns.length} patterns`);

      for (const s of seedData.symptoms) {
        await db.execute(sql`
          INSERT INTO symptoms (id, label, pattern_ids)
          VALUES (${s.id}, ${s.label}, ${JSON.stringify(s.pattern_ids)}::jsonb)
          ON CONFLICT (id) DO NOTHING
        `);
      }
      await db.execute(sql`SELECT setval('symptoms_id_seq', (SELECT MAX(id) FROM symptoms))`);
      console.log(`Inserted ${seedData.symptoms.length} symptoms`);

      for (const q of seedData.questions) {
        await db.execute(sql`
          INSERT INTO assessment_questions (id, text, pattern_ids)
          VALUES (${q.id}, ${q.text}, ${JSON.stringify(q.pattern_ids)}::jsonb)
          ON CONFLICT (id) DO NOTHING
        `);
      }
      await db.execute(sql`SELECT setval('assessment_questions_id_seq', (SELECT MAX(id) FROM assessment_questions))`);
      console.log(`Inserted ${seedData.questions.length} questions`);
    }

    // Seed political skills (always ensure they exist)
    const psResult = await db.select({ value: count() }).from(politicalSkillsTable);
    const psCount = Number(psResult[0]?.value ?? 0);

    if (psCount < politicalSkillsData.length) {
      console.log(`Seeding ${politicalSkillsData.length} political skills...`);
      for (const ps of politicalSkillsData) {
        await db.execute(sql`
          INSERT INTO political_skills (
            id, skill_name, slug, skill_category, ferris_dimension,
            why_it_matters, gap_indicator, development_action,
            practice_phrase, source_anchor, "references", created_at
          ) VALUES (
            ${ps.id}, ${ps.skill_name}, ${ps.slug}, ${ps.skill_category},
            ${ps.ferris_dimension}, ${ps.why_it_matters}, ${ps.gap_indicator},
            ${ps.development_action}, ${ps.practice_phrase}, ${ps.source_anchor},
            ${JSON.stringify(ps.references)}::jsonb,
            ${ps.created_at}::timestamptz
          )
          ON CONFLICT (id) DO UPDATE SET
            skill_name = EXCLUDED.skill_name,
            slug = EXCLUDED.slug,
            skill_category = EXCLUDED.skill_category,
            ferris_dimension = EXCLUDED.ferris_dimension,
            why_it_matters = EXCLUDED.why_it_matters,
            gap_indicator = EXCLUDED.gap_indicator,
            development_action = EXCLUDED.development_action,
            practice_phrase = EXCLUDED.practice_phrase,
            source_anchor = EXCLUDED.source_anchor,
            "references" = EXCLUDED."references"
        `);
      }
      await db.execute(sql`SELECT setval('political_skills_id_seq', (SELECT MAX(id) FROM political_skills))`);
      console.log(`Inserted/updated ${politicalSkillsData.length} political skills`);
    } else {
      console.log(`Political skills already seeded (${psCount}). Skipping.`);
    }

    console.log("Database seeding complete.");
  } catch (err) {
    console.error("Database seeding failed:", err);
  }
}
