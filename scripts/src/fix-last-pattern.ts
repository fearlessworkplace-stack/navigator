import { db, patternsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

async function main() {
  await db.update(patternsTable).set({
    bucket: "Control and Overreach",
    name: "Excessive Process Requirements",
    slug: "excessive-process-requirements",
    whatItIs: `Excessive Process Requirements is a pattern that falls within the Control and Overreach cluster of difficult workplace behaviors. It becomes visible when insists on rigid steps for simple work; rejects judgment calls; treats all tasks as high-risk. People experiencing this pattern often find it hard to name precisely because it occurs gradually or is wrapped in professional-sounding language. Understanding it as a pattern (rather than a one-off incident) is the first step to responding effectively.`,
    whatItLooksLike: ["Insists on rigid steps for simple work.", "Rejects judgment calls.", "Treats all tasks as high-risk."],
    whyTheyDoIt: `The underlying drivers for this behavior are usually catastrophe prevention mindset and intolerance of uncertainty. Most people who engage in excessive process requirements are not consciously planning harm; the behavior often feels justified or even necessary from their perspective. It may stem from anxiety, past experience, a need for control, or a work culture that rewards the behavior indirectly. Understanding the driver does not excuse the impact, but it helps you choose a response that is likely to work rather than escalate.`,
    primaryTacticTitle: "Definition of done",
    primaryTacticDescription: "Before starting any piece of work, get explicit agreement on what success looks like. Ask for criteria in writing. When the finish line is defined and confirmed, it is much harder to retroactively move it or claim the work is incomplete.",
    primaryTacticScript: "What does done mean in one sentence, so I can deliver exactly to that?",
    backupTacticTitle: "Binary choice",
    backupTacticDescription: "Convert an open-ended question into a forced choice between two specific options. Open questions allow avoidance; binary choices make non-response visible.",
    backupTacticScript: "What does done mean in one sentence, so I can deliver exactly to that?",
    watchFor: "Watch for escalation if you begin naming the behavior or setting limits. Some patterns intensify when challenged; excessive process requirements may become more frequent, more targeted, or shift into a different form. If the pattern persists despite your responses, or if you notice it affecting your formal record (performance reviews, project assignments, public perception), that is a signal to begin documenting more systematically and to consider whether escalation or HR involvement is appropriate. Note whether the pattern is isolated to you or affects others on the team, as group patterns carry more weight in formal processes.",
    documentationTips: [
      "Log each incident with date, time, people present, and exact words used where possible.",
      "Save relevant emails, messages, and documents with their original timestamps.",
      "Note the business impact: delayed delivery, rework, missed information, or reputational effect.",
      "Track patterns over time: frequency, context, and whether they intensify after specific events.",
      "Keep documentation in a personal file outside work systems where possible.",
      "Write entries in plain, factual language as though describing events to someone not present.",
    ],
    references: ["Vu, T.T. (2025). Micromanagement: A systematic literature review. SAGE Open, doi:10.1177/21582440251383211"],
  }).where(eq(patternsTable.slug, "over-process"));

  console.log("Updated over-process -> excessive-process-requirements");
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
