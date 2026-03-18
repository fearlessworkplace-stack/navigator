import { db, patternsTable, symptomsTable, assessmentQuestionsTable } from "@workspace/db";
import { count } from "drizzle-orm";
import { sql } from "drizzle-orm";
import rawSeedData from "./seed-data.json";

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

const seedData = rawSeedData as {
  patterns: SeedPattern[];
  symptoms: SeedSymptom[];
  questions: SeedQuestion[];
};

export async function seedIfEmpty(): Promise<void> {
  try {
    const result = await db.select({ value: count() }).from(patternsTable);
    const patternsCount = Number(result[0]?.value ?? 0);

    if (patternsCount > 0) {
      console.log(`Database already seeded (${patternsCount} patterns). Skipping.`);
      return;
    }

    console.log("Seeding database with initial data...");

    for (const p of seedData.patterns) {
      await db.execute(sql`
        INSERT INTO patterns (
          id, name, slug, bucket, what_it_is, what_it_looks_like, why_they_do_it,
          primary_tactic_title, primary_tactic_description, primary_tactic_script,
          backup_tactic_title, backup_tactic_description, backup_tactic_script,
          watch_for, documentation_tips, related_pattern_ids, "references", created_at
        ) VALUES (
          ${p.id}, ${p.name}, ${p.slug}, ${p.bucket}, ${p.what_it_is},
          ${JSON.stringify(p.what_it_looks_like)}::jsonb,
          ${p.why_they_do_it}, ${p.primary_tactic_title}, ${p.primary_tactic_description},
          ${p.primary_tactic_script}, ${p.backup_tactic_title}, ${p.backup_tactic_description},
          ${p.backup_tactic_script}, ${p.watch_for},
          ${JSON.stringify(p.documentation_tips)}::jsonb,
          ${JSON.stringify(p.related_pattern_ids)}::jsonb,
          ${JSON.stringify(p.references)}::jsonb,
          ${p.created_at}::timestamptz
        )
        ON CONFLICT (id) DO NOTHING
      `);
    }
    await db.execute(sql`SELECT setval('patterns_id_seq', (SELECT MAX(id) FROM patterns))`);
    console.log(`Inserted ${seedData.patterns.length} patterns`);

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

    console.log("Database seeding complete.");
  } catch (err) {
    console.error("Database seeding failed:", err);
  }
}
