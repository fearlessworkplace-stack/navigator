import { db, patternsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

async function main() {
  console.log("Fixing em dashes in database content...");

  // Each replace targets a specific em dash occurrence in the generated content.
  // Using chained REPLACE() calls per column.

  await db.execute(sql`
    UPDATE ${patternsTable}
    SET
      what_it_is = REPLACE(
        REPLACE(
          what_it_is,
          'Understanding it as a pattern — rather than a one-off incident — is the first step',
          'Understanding it as a pattern (rather than a one-off incident) is the first step'
        ),
        'blamed either way — for acting or for not acting',
        'blamed either way, whether for acting or not acting'
      ),

      why_they_do_it = REPLACE(
        why_they_do_it,
        'not consciously planning harm — the behavior often feels justified',
        'not consciously planning harm; the behavior often feels justified'
      ),

      primary_tactic_description = REPLACE(
        REPLACE(
          primary_tactic_description,
          'Deference used intentionally is not submission — it creates space to get what you need.',
          'Deference used intentionally is not submission; it creates space to get what you need.'
        ),
        'Create a written record of the interaction — a summary of what was said',
        'Create a written record of the interaction: a summary of what was said'
      ),

      backup_tactic_description = REPLACE(
        REPLACE(
          backup_tactic_description,
          'Deference used intentionally is not submission — it creates space to get what you need.',
          'Deference used intentionally is not submission; it creates space to get what you need.'
        ),
        'Create a written record of the interaction — a summary of what was said',
        'Create a written record of the interaction: a summary of what was said'
      ),

      watch_for = REPLACE(
        REPLACE(
          watch_for,
          '— group patterns carry more weight in formal processes.',
          ', as group patterns carry more weight in formal processes.'
        ),
        ' when challenged — ',
        ' when challenged; '
      ),

      documentation_tips = REPLACE(
        documentation_tips::text,
        'Track patterns over time — frequency, context, and whether they intensify after specific events',
        'Track patterns over time: frequency, context, and whether they intensify after specific events.'
      )::jsonb
  `);

  // Verify no em dashes remain
  const remaining = await db.execute(sql`
    SELECT COUNT(*) as count FROM ${patternsTable}
    WHERE what_it_is LIKE '%—%'
       OR why_they_do_it LIKE '%—%'
       OR primary_tactic_description LIKE '%—%'
       OR backup_tactic_description LIKE '%—%'
       OR watch_for LIKE '%—%'
       OR documentation_tips::text LIKE '%—%'
  `);

  const count = (remaining.rows[0] as { count: string }).count;
  console.log(`Patterns still containing em dashes: ${count}`);
  if (Number(count) === 0) {
    console.log("All em dashes removed successfully.");
  }

  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
