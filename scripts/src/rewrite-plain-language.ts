import { db, patternsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const BASE_URL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
const API_KEY = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;

if (!BASE_URL || !API_KEY) {
  throw new Error("AI_INTEGRATIONS_OPENAI_BASE_URL and AI_INTEGRATIONS_OPENAI_API_KEY must be set");
}

async function rewriteBehavior(behavior: {
  id: number;
  name: string;
  whatItIs: string;
  whatItLooksLike: string[];
  whyTheyDoIt: string;
  primaryTacticDescription: string;
  backupTacticDescription: string;
  watchFor: string;
  documentationTips: string[];
}) {
  const prompt = `You are rewriting content for a workplace behavior reference tool used by employees dealing with difficult colleagues or managers. The audience is regular working adults — not academics or HR professionals. Write the way a smart, empathetic friend would explain something over coffee. Plain, direct, clear. No jargon. No passive voice. No unnecessarily complex words.

Behavior name: "${behavior.name}"

Rewrite ALL of the following fields. Keep the same meaning and practical intent, but rewrite in plain language:

1. whatItIs — 2-3 sentences describing what this behavior is and why it's worth recognizing. Start with something like "This happens when..." or "This is when...". Do not mention the behavior name as a capitalized proper noun.

2. whatItLooksLike — 4-6 concrete bullet points. Each should describe something a person would actually see, hear, or experience in their workplace. Be specific and recognizable — a reader should think "yes, that's exactly what happens." Each bullet is one clear sentence ending with a period. Do not use abstract language.

3. whyTheyDoIt — 2-3 sentences in plain language about the motivations behind this behavior. Avoid jargon like "ostracism" or "social undermining". Write it as something a person would naturally understand.

4. primaryTacticDescription — 1-2 sentences describing the primary response tactic in plain language. Explain what the person should do and why it helps.

5. backupTacticDescription — 1-2 sentences describing the backup tactic in plain language.

6. watchFor — 2-3 sentences of practical warning signs. Direct and specific. What should the person look out for?

7. documentationTips — 4-6 practical bullet points for documenting this behavior. Each ends with a period. Plain and actionable.

Current content for reference:
whatItIs: ${behavior.whatItIs}
whatItLooksLike: ${JSON.stringify(behavior.whatItLooksLike)}
whyTheyDoIt: ${behavior.whyTheyDoIt}
primaryTacticDescription: ${behavior.primaryTacticDescription}
backupTacticDescription: ${behavior.backupTacticDescription}
watchFor: ${behavior.watchFor}
documentationTips: ${JSON.stringify(behavior.documentationTips)}

Return ONLY a valid JSON object with exactly these keys: whatItIs, whatItLooksLike, whyTheyDoIt, primaryTacticDescription, backupTacticDescription, watchFor, documentationTips. No markdown code fences. No explanation. Just the JSON.`;

  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-5.2",
      max_completion_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API error ${response.status}: ${text}`);
  }

  const data = await response.json() as { choices: Array<{ message: { content: string } }> };
  const content = data.choices?.[0]?.message?.content?.trim();

  if (!content) throw new Error("Empty response from API");

  const parsed = JSON.parse(content);
  return parsed as {
    whatItIs: string;
    whatItLooksLike: string[];
    whyTheyDoIt: string;
    primaryTacticDescription: string;
    backupTacticDescription: string;
    watchFor: string;
    documentationTips: string[];
  };
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  const targetSlug = process.env.SLUG_ONLY;
  
  const offset = process.env.OFFSET ? parseInt(process.env.OFFSET) : 0;
  
  let behaviors;
  if (targetSlug) {
    behaviors = await db.select().from(patternsTable).where(eq(patternsTable.slug, targetSlug));
    console.log(`Sample mode: rewriting only "${targetSlug}"`);
  } else {
    const all = await db.select().from(patternsTable).orderBy(patternsTable.name);
    behaviors = offset > 0 ? all.slice(offset) : all;
    console.log(`Rewriting ${behaviors.length} behaviors (offset=${offset})...`);
  }

  let success = 0;
  let failed = 0;

  for (const b of behaviors) {
    try {
      console.log(`  [${success + failed + 1}/${behaviors.length}] ${b.name}...`);
      
      const rewritten = await rewriteBehavior({
        id: b.id,
        name: b.name,
        whatItIs: b.whatItIs,
        whatItLooksLike: b.whatItLooksLike as string[],
        whyTheyDoIt: b.whyTheyDoIt,
        primaryTacticDescription: b.primaryTacticDescription,
        backupTacticDescription: b.backupTacticDescription,
        watchFor: b.watchFor,
        documentationTips: b.documentationTips as string[],
      });

      await db.update(patternsTable)
        .set({
          whatItIs: rewritten.whatItIs,
          whatItLooksLike: rewritten.whatItLooksLike,
          whyTheyDoIt: rewritten.whyTheyDoIt,
          primaryTacticDescription: rewritten.primaryTacticDescription,
          backupTacticDescription: rewritten.backupTacticDescription,
          watchFor: rewritten.watchFor,
          documentationTips: rewritten.documentationTips,
        })
        .where(eq(patternsTable.id, b.id));

      success++;
      
      if (targetSlug) {
        console.log("\n--- RESULT ---");
        console.log(JSON.stringify(rewritten, null, 2));
      }

      await sleep(300);
    } catch (err) {
      console.error(`  FAILED: ${b.name}`, err instanceof Error ? err.message : err);
      failed++;
      await sleep(500);
    }
  }

  console.log(`\nDone. ${success} updated, ${failed} failed.`);
}

main().catch(console.error);
