import { db, patternsTable, assessmentQuestionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

async function main() {
  // Load all patterns so we can map by slug
  const patterns = await db.select({ id: patternsTable.id, slug: patternsTable.slug }).from(patternsTable);
  const bySlug: Record<string, number> = {};
  for (const p of patterns) bySlug[p.slug] = p.id;

  const ids = (slugs: string[]) => slugs.map(s => bySlug[s]).filter(Boolean);

  // 24 questions — together they cover all 95 patterns
  const questions = [
    {
      text: "Your manager checks in multiple times a day, requires you to copy them on every email, or needs to approve minor decisions before you can move forward.",
      slugs: ["micromanaging", "constant-status-pings", "approval-bottleneck", "calendar-control"],
    },
    {
      text: "Your work gets rewritten without clear criteria, you are required to follow overly rigid steps for simple tasks, or the definition of success keeps shifting before you finish.",
      slugs: ["rewriting-work", "excessive-process-requirements", "undefined-success-criteria", "scope-creep"],
    },
    {
      text: "Everything is labeled urgent, crises repeat without any postmortem, or you get tasks dumped on you right before deadlines with no lead time.",
      slugs: ["everything-is-urgent", "fire-drill-culture", "last-minute-delegation", "punitive-workload"],
    },
    {
      text: "You are corrected or criticized in front of others, your tone or delivery is questioned rather than your content, or someone talks over you and positions themselves as the final word.",
      slugs: ["public-correction", "tone-policing", "dominates-meetings", "public-undermining"],
    },
    {
      text: "Someone cannot accept being wrong, rewards agreement and punishes dissent, or puts on a confident front while avoiding specific commitments.",
      slugs: ["refuses-to-be-wrong", "loyalty-tests", "performative-confidence", "image-over-substance"],
    },
    {
      text: "Your ideas or work show up credited to someone else, your name is absent from deliverables you created, or your contribution is summarized inaccurately to leadership.",
      slugs: ["credit-sensitivity", "credit-stealing", "takes-credit-for-your-labor", "misrepresents-your-work"],
    },
    {
      text: "Direction is given verbally and not confirmed in writing, approvals are vague and then disputed later, or you are asked not to document something.",
      slugs: ["verbal-only-instructions", "vague-approval", "engineered-deniability", "denies-agreement"],
    },
    {
      text: "Decisions are deferred with 'we will see,' questions get non-answers, or meetings end with no owners, no deadlines, and no record.",
      slugs: ["won-t-commit", "non-answer-replies", "endless-deferral", "meeting-ends-with-no-decisions"],
    },
    {
      text: "You receive conflicting instructions and are left to choose at your own risk, nobody owns the final decision, roles overlap without clarity, or you are given tasks without the context needed to execute them.",
      slugs: ["conflicting-instructions", "no-ownership", "unclear-roles", "withholds-context"],
    },
    {
      text: "Decisions or commitments are denied after the fact, history gets rewritten selectively, or the same direction gets reversed repeatedly with no acknowledgment.",
      slugs: ["rewrites-history", "selective-memory", "institutional-amnesia", "unacknowledged-u-turns"],
    },
    {
      text: "When something goes wrong you are identified as the cause even though you followed direction, or a retroactive standard appears after you delivered work that met the original brief.",
      slugs: ["blame-shifting", "scapegoating", "ethical-scapegoating", "goalposts-after-delivery"],
    },
    {
      text: "You experience jokes at your expense, sarcasm, side chatter while you are speaking, or compliments with a subtle insult embedded in them.",
      slugs: ["sarcasm-and-digs", "backhanded-compliments", "side-chatter-in-meetings", "subtle-interruptions"],
    },
    {
      text: "Someone is slow or unresponsive in ways that harm your work, withholds help and later blames you for failing, or provokes a reaction and then labels you the problem.",
      slugs: ["passive-aggressive-delays", "withholds-help-then-blames", "emotional-baiting", "weaponized-niceness"],
    },
    {
      text: "You are left out of meetings that affect your work, left off threads where your work is being discussed, or decisions get made in private conversations and announced as done.",
      slugs: ["excluded-from-meetings", "left-off-threads", "backchannel-decisions", "isolated-by-gatekeepers"],
    },
    {
      text: "Criticism is attributed to vague unnamed others, a clique gets different treatment than the rest of the team, or communication happens through intermediaries instead of directly with you.",
      slugs: ["triangulation", "anonymous-accusations", "clique-favoritism", "information-withholding"],
    },
    {
      text: "Communication stopped after a disagreement, you were removed from meetings or projects after raising something, or meetings are scheduled at times that are impossible for you.",
      slugs: ["silent-treatment", "visibility-stripping", "punitive-scheduling", "sudden-nitpicking"],
    },
    {
      text: "Rules apply to you differently than to others, access to tools or resources is withheld, or the appearance of compliance is prioritized over actual practice.",
      slugs: ["selective-discipline", "withholding-resources", "favorites-get-exceptions", "compliance-theater"],
    },
    {
      text: "Your job keeps expanding without acknowledgment, you feel pressure to work nights or weekends as proof of commitment, or small requests escalate into ongoing expectations.",
      slugs: ["role-creep", "unpaid-extra-work-expectation", "strategic-incompetence", "boundary-probing-requests"],
    },
    {
      text: "Tasks arrive without context and the person who assigned them is unavailable when you have questions, resources are withheld as leverage, or the meeting load has replaced actual execution.",
      slugs: ["dump-then-disappear", "uses-resources-as-leverage", "too-many-meetings", "assigned-responsibility-without-authority"],
    },
    {
      text: "You have been asked to proceed despite known risk, told to keep something verbal rather than in writing, asked to sign off on risk you do not have authority to own, or faced negative consequences for raising a concern.",
      slugs: ["pressure-to-bend-rules", "told-to-ignore-risk", "risk-dumped-on-you", "retaliation-for-raising-risk"],
    },
    {
      text: "Someone makes cutting jokes at your expense delivered as humor, reacts with sudden disproportionate fury when given mild feedback, shows visible contempt through eye rolls or dismissive sighing when you speak, or uses volume and physical presence to shut down conversations.",
      slugs: ["sarcasm-as-weapon", "narcissistic-rage", "contempt-and-dismissiveness", "intimidation"],
    },
    {
      text: "Someone invokes past favors or loyalty to pressure your compliance, consistently portrays themselves as the wronged party when concerns are raised, loudly announces their suffering to create obligation, or reacts with explosive anger when their ego is threatened.",
      slugs: ["guilt-tripping", "victim-acting", "martyrdom", "hostile-aggression"],
    },
    {
      text: "Someone denies events that clearly happened or tells you that you are misremembering, consistently raises problems without proposing any solutions, derails meetings by pulling focus back to themselves with tangential stories, or waits to be told exactly what to do even when their independent judgment is clearly expected.",
      slugs: ["gaslighting", "chronic-complaining", "attention-seeking-disruption", "passive-helplessness"],
    },
    {
      text: "The same people consistently receive better opportunities and more flexibility regardless of their actual performance, someone claims inability to do tasks that keep landing on your plate but reappears when credit is available, or someone inserts themselves into finished work to appear more involved than they were.",
      slugs: ["favoritism", "weaponized-helplessness", "credit-seeking"],
    },
  ];

  console.log("Clearing old assessment questions...");
  await db.delete(assessmentQuestionsTable);

  console.log("Inserting updated questions covering all 95 patterns...");
  for (const q of questions) {
    const patternIds = ids(q.slugs);
    await db.insert(assessmentQuestionsTable).values({ text: q.text, patternIds });
  }

  // Verify coverage
  const allPatternIds = new Set(patterns.map(p => p.id));
  const coveredIds = new Set<number>();
  for (const q of questions) {
    for (const slug of q.slugs) {
      if (bySlug[slug]) coveredIds.add(bySlug[slug]);
    }
  }
  const uncovered = [...allPatternIds].filter(id => !coveredIds.has(id));
  const uncoveredNames = uncovered.map(id => patterns.find(p => p.id === id)?.slug);

  console.log(`\nInserted ${questions.length} questions`);
  console.log(`Patterns covered: ${coveredIds.size} / ${allPatternIds.size}`);
  if (uncovered.length > 0) {
    console.log("Uncovered patterns:", uncoveredNames);
  } else {
    console.log("All patterns are covered.");
  }

  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
