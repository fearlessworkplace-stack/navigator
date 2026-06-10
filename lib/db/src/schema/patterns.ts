import { pgTable, serial, integer, text, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const patternsTable = pgTable("patterns", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  bucket: text("bucket").notNull(),
  whatItIs: text("what_it_is").notNull(),
  whatItLooksLike: jsonb("what_it_looks_like").notNull().$type<string[]>(),
  whyTheyDoIt: text("why_they_do_it").notNull(),
  primaryTacticTitle: text("primary_tactic_title").notNull(),
  primaryTacticDescription: text("primary_tactic_description").notNull(),
  primaryTacticScript: text("primary_tactic_script").notNull(),
  backupTacticTitle: text("backup_tactic_title").notNull(),
  backupTacticDescription: text("backup_tactic_description").notNull(),
  backupTacticScript: text("backup_tactic_script").notNull(),
  watchFor: text("watch_for").notNull().default(""),
  documentationTips: jsonb("documentation_tips").notNull().$type<string[]>(),
  relatedPatternIds: jsonb("related_pattern_ids").notNull().$type<number[]>(),
  references: jsonb("references").notNull().default([]).$type<string[]>(),
  examplePhrasing: jsonb("example_phrasing").notNull().default([]).$type<string[]>(),
  skillToBuild: text("skill_to_build"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPatternSchema = createInsertSchema(patternsTable).omit({ id: true, createdAt: true });
export type InsertPattern = z.infer<typeof insertPatternSchema>;
export type Pattern = typeof patternsTable.$inferSelect;

export const symptomsTable = pgTable("symptoms", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  patternIds: jsonb("pattern_ids").notNull().$type<number[]>(),
});

export const assessmentQuestionsTable = pgTable("assessment_questions", {
  id: serial("id").primaryKey(),
  text: text("text").notNull(),
  patternIds: jsonb("pattern_ids").notNull().$type<number[]>(),
});

export const assessmentResultsTable = pgTable("assessment_results", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  topPatternIds: jsonb("top_pattern_ids").notNull().$type<number[]>(),
  totalMatched: integer("total_matched").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type AssessmentResult = typeof assessmentResultsTable.$inferSelect;

export const eventsTable = pgTable("events", {
  id: serial("id").primaryKey(),
  eventType: text("event_type").notNull(),
  patternId: integer("pattern_id"),
  patternSlug: text("pattern_slug"),
  patternName: text("pattern_name"),
  userId: integer("user_id"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Event = typeof eventsTable.$inferSelect;

export const politicalSkillsTable = pgTable("political_skills", {
  id: serial("id").primaryKey(),
  skillName: text("skill_name").notNull(),
  slug: text("slug").notNull().unique(),
  skillCategory: text("skill_category").notNull(),
  ferrisDimension: text("ferris_dimension").notNull(),
  whyItMatters: text("why_it_matters").notNull(),
  gapIndicator: text("gap_indicator").notNull(),
  developmentAction: text("development_action").notNull(),
  practicePhrase: text("practice_phrase").notNull(),
  sourceAnchor: text("source_anchor").notNull(),
  references: jsonb("references").notNull().default([]).$type<string[]>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type PoliticalSkill = typeof politicalSkillsTable.$inferSelect;

export const promoCodesTable = pgTable("promo_codes", {
  code: text("code").primaryKey(),
  usedAt: timestamp("used_at"),
  usedByEmail: text("used_by_email"),
});

export const psiResultsTable = pgTable("psi_results", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  networkingScore: text("networking_score").notNull(),
  interpersonalScore: text("interpersonal_score").notNull(),
  socialAcutenessScore: text("social_acuteness_score").notNull(),
  apparentSincerityScore: text("apparent_sincerity_score").notNull(),
  overallScore: text("overall_score").notNull(),
  answers: jsonb("answers").notNull().$type<Record<string, number>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type PsiResult = typeof psiResultsTable.$inferSelect;

export const ratingsTable = pgTable("ratings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Rating = typeof ratingsTable.$inferSelect;
