import { db, patternsTable, symptomsTable, assessmentQuestionsTable } from "@workspace/db";

const samplePatterns = [
  {
    name: "Constant Check-Ins",
    slug: "constant-check-ins",
    bucket: "Micromanagement",
    whatItIs: "Constant Check-Ins is a pattern in which a manager monitors your work at an abnormally high frequency, requiring frequent status updates, approvals for minor decisions, or real-time visibility into your activities. This goes beyond normal supervision and reflects an inability or unwillingness to extend basic professional trust.",
    whatItLooksLike: [
      "Multiple check-in messages per day about the same task",
      "Requests to CC them on every email you send",
      "Scheduled status update meetings that aren't necessary for the work",
      "Asking for progress reports before you've had time to make progress",
      "Showing up unexpectedly at your desk or joining meetings uninvited",
      "Requiring approval for small decisions you're qualified to make yourself",
    ],
    whyTheyDoIt: "This behavior is almost always about the manager's anxiety, not your performance. They may have been burned by a past employee, feel pressure from their own boss, lack confidence in their ability to manage people, or struggle with delegation. In some cases it signals insecurity: they may fear you'll succeed without needing them, or worry you'll make them look bad. The behavior is rarely conscious or malicious — it feels like helpfulness to them.",
    primaryTacticTitle: "Pre-empt with Proactive Updates",
    primaryTacticDescription: "Get ahead of their anxiety by sending brief, unprompted status updates on a schedule that works for you. When they know they'll hear from you regularly, their urge to reach out often drops significantly. Frame updates as informational, not as requests for feedback.",
    primaryTacticScript: "\"Hey, just a quick update — I'm about halfway through the project proposal. I'll have a draft to you by end of day Thursday. No action needed, just wanted to keep you in the loop.\"",
    backupTacticTitle: "Name the Pattern Directly",
    backupTacticDescription: "If proactive updates don't reduce the check-ins, address it directly in a one-on-one. Keep the tone curious rather than accusatory. Focus on what information they need rather than on how often they're reaching out.",
    backupTacticScript: "\"I noticed we've been touching base on this several times a day. I want to make sure I'm keeping you informed in a way that works. Is there a specific kind of update that would be most useful, or a format that would give you what you need?\"",
    watchFor: "Watch for escalation when you push back or create distance. A manager who responds to healthy boundaries by increasing surveillance, going around you to your team, or involving HR may be exhibiting a more serious control pattern. Document the frequency of contact if it reaches a level that interferes with your ability to do the work.",
    documentationTips: [
      "Log the date, time, and content of each check-in",
      "Note how much time elapsed since your last update when they reached out",
      "Save Slack messages, emails, and calendar invites showing the pattern over time",
      "Track whether check-ins increase after you set limits or become more successful",
    ],
    relatedPatternIds: [] as number[],
  },
  {
    name: "Credit Theft",
    slug: "credit-theft",
    bucket: "Visibility & Recognition",
    whatItIs: "Credit Theft occurs when someone — usually a manager or peer — consistently takes credit for your ideas, work product, or solutions without acknowledging your contribution. It ranges from omitting your name in presentations to actively presenting your work as their own original idea. It is often invisible in the moment and difficult to address after the fact.",
    whatItLooksLike: [
      "Your idea surfaces in a meeting attributed to your manager",
      "You're left off the email thread when your work is shared with senior leadership",
      "They use the exact language from your draft but don't mention you wrote it",
      "You're told you'll be 'looped in later' but your contribution isn't credited when it matters",
      "When praised by others, they accept credit without correcting the record",
      "Your name is absent from reports, slide decks, or deliverables you created",
    ],
    whyTheyDoIt: "Some people who steal credit do it deliberately, knowing they're taking something that isn't theirs. But many do it with a murkier motivation — they begin to genuinely believe the ideas they've absorbed belong to them. Managers especially conflate their team's output with their own because the hierarchy gives them ownership of results. In cultures that reward individual performance over team performance, this pattern flourishes.",
    primaryTacticTitle: "Create a Paper Trail Before the Work Is Presented",
    primaryTacticDescription: "Establish your authorship before there's an opportunity for it to be claimed. Send emails summarizing your ideas to the relevant parties, share drafts with version history, and make your contributions visible upstream before the work reaches an audience.",
    primaryTacticScript: "\"Wanted to share my initial thinking on the client retention approach — I've outlined the core idea below. Happy to discuss before we bring it to the team meeting on Thursday.\"",
    backupTacticTitle: "Claim Credit in the Room",
    backupTacticDescription: "If your work is being presented without attribution, find a natural opening to insert yourself. Doing this in real time, in front of others, is uncomfortable but effective. You don't need to accuse — just step into the conversation as the expert.",
    backupTacticScript: "\"Yes, and when I was developing that piece, one thing I noticed was...\" or \"I can speak to the thinking behind that — I worked through a few different approaches before landing on this one.\"",
    watchFor: "Track whether the pattern occurs only with high-visibility work, or with everything. If it escalates to your manager presenting your work to their own manager in ways that affect your performance review or promotion, that's a serious pattern requiring HR documentation. Look for whether others on the team are experiencing the same behavior — group patterns are stronger evidence than individual incidents.",
    documentationTips: [
      "Date-stamp all drafts, notes, and idea documents before sharing",
      "Use email rather than verbal conversations to propose ideas — you have a record",
      "Screenshot or save chat messages where you introduce ideas first",
      "Note when your name is absent from presentations that include your work",
      "Track who was in the room when you first raised an idea",
    ],
    relatedPatternIds: [] as number[],
  },
  {
    name: "Moving Goalposts",
    slug: "moving-goalposts",
    bucket: "Accountability Evasion",
    whatItIs: "Moving Goalposts is the pattern of shifting expectations, criteria, or requirements after work has been completed or is underway — in ways that make it impossible for you to succeed or get credit for the work you've done. The target changes when you get close. What was 'done' last week is suddenly not enough. Success is always one more thing away.",
    whatItLooksLike: [
      "You deliver exactly what was asked and are told the requirements have changed",
      "Feedback adds entirely new requirements not discussed in the original scope",
      "You complete a task and they say 'yes but...' and introduce a new condition",
      "Approval was given verbally but withdrawn in writing",
      "Standards that weren't mentioned before are applied retroactively",
      "Your work is deemed incomplete using criteria that weren't part of the original request",
    ],
    whyTheyDoIt: "This pattern can stem from poor planning or genuine uncertainty about what's needed — but it can also be a power move. When a manager or colleague continuously moves the bar, they maintain control: you're always in a state of not-quite-done, which keeps you dependent on their approval and undermines your confidence. In toxic environments, it's used to avoid giving credit, withhold bonuses or promotions, or justify a negative performance review.",
    primaryTacticTitle: "Document Agreement Before You Start",
    primaryTacticDescription: "The most effective defense against moving goalposts is a written record of what was agreed to. Before beginning any significant piece of work, summarize the requirements in an email and ask the other person to confirm. This creates a shared reference point that's hard to deny later.",
    primaryTacticScript: "\"Before I dive in, I want to make sure we're aligned on scope. Based on our conversation, I understand the deliverable is [X], the deadline is [Y], and success looks like [Z]. Let me know if I've missed anything.\"",
    backupTacticTitle: "Name the Shift When It Happens",
    backupTacticDescription: "When the goalposts move, address it in the moment rather than absorbing the new requirement silently. Reference your original agreement. Keep the tone matter-of-fact — you're clarifying, not accusing.",
    backupTacticScript: "\"I want to make sure I understand. When we discussed this on Tuesday, the requirement was [original]. Are you saying that's changed, or is this an addition to that scope? I want to make sure I'm working from the right version of what's needed.\"",
    watchFor: "Note whether the goalpost moves happen exclusively after you've succeeded at something, before performance reviews, or when you're close to earning a promotion or milestone. Timing can reveal intent. If the pattern is consistent across multiple projects and is preventing you from ever receiving a positive evaluation, it may be designed to do exactly that.",
    documentationTips: [
      "Save all project briefs, requirement emails, and scope documents with dates",
      "Keep a running log of any changes to requirements and when they were introduced",
      "Note whether changes came verbally or in writing",
      "Track the delta between the original ask and what you were ultimately judged against",
      "Document any confirmation messages or approvals given before the shift occurred",
    ],
    relatedPatternIds: [] as number[],
  },
];

const sampleSymptoms = [
  { label: "My manager checks in constantly and I can't get any work done", patternIds: [1] },
  { label: "My ideas keep showing up in meetings credited to someone else", patternIds: [2] },
  { label: "I finish what they ask for and then get told it's not enough", patternIds: [3] },
  { label: "I'm left off emails when my work is being shared with leadership", patternIds: [2] },
  { label: "I feel like I'm being watched more than my coworkers", patternIds: [1] },
  { label: "Success at work always seems to require one more thing", patternIds: [3] },
  { label: "My name disappears from projects I worked hard on", patternIds: [2] },
  { label: "Every decision I make needs approval, even small ones", patternIds: [1] },
  { label: "The requirements changed after I already finished the work", patternIds: [3] },
  { label: "My manager accepted a compliment for something I created", patternIds: [2] },
];

const sampleQuestions = [
  {
    text: "Your manager sends multiple check-in messages throughout the day about the same ongoing task.",
    patternIds: [1],
  },
  {
    text: "You've noticed your ideas or exact wording appearing in a presentation without your name on it.",
    patternIds: [2],
  },
  {
    text: "After completing a deliverable exactly as requested, you were told the requirements had changed.",
    patternIds: [3],
  },
  {
    text: "You are asked to copy your manager on emails that don't require their involvement.",
    patternIds: [1],
  },
  {
    text: "A peer or manager has accepted credit or praise for work you did, without correcting the record.",
    patternIds: [2],
  },
  {
    text: "Criteria that weren't part of the original brief are being used to evaluate your finished work.",
    patternIds: [3],
  },
  {
    text: "You need approval from your manager for decisions that fall clearly within your job responsibilities.",
    patternIds: [1],
  },
  {
    text: "You've been left off email chains where your work or ideas were being discussed with others.",
    patternIds: [2],
  },
  {
    text: "Verbal approvals have been withdrawn or changed after you completed work based on them.",
    patternIds: [3],
  },
  {
    text: "You feel unable to move forward without checking in with your manager, even for simple tasks.",
    patternIds: [1],
  },
  {
    text: "You've introduced an idea in conversation and later heard it attributed to someone else as their original thought.",
    patternIds: [2],
  },
  {
    text: "You feel like success at your job keeps requiring one more thing beyond what was originally agreed.",
    patternIds: [3],
  },
  {
    text: "Your manager appears unexpectedly at meetings or events to oversee work they weren't originally involved in.",
    patternIds: [1],
  },
  {
    text: "Your work has been shared with leadership in a way that made it hard to tell who actually did it.",
    patternIds: [2],
  },
  {
    text: "The standards you're being held to seem to shift depending on whether you're close to succeeding.",
    patternIds: [3],
  },
];

async function seed() {
  console.log("Seeding database...");

  await db.delete(assessmentQuestionsTable);
  await db.delete(symptomsTable);
  await db.delete(patternsTable);

  const insertedPatterns = await db.insert(patternsTable).values(samplePatterns).returning();
  console.log(`Inserted ${insertedPatterns.length} patterns`);

  const patternIdMap: Record<number, number> = {};
  insertedPatterns.forEach((p, i) => {
    patternIdMap[i + 1] = p.id;
  });

  const symptomsWithRealIds = sampleSymptoms.map(s => ({
    ...s,
    patternIds: s.patternIds.map(id => patternIdMap[id] || id),
  }));
  await db.insert(symptomsTable).values(symptomsWithRealIds);
  console.log(`Inserted ${symptomsWithRealIds.length} symptoms`);

  const questionsWithRealIds = sampleQuestions.map(q => ({
    ...q,
    patternIds: q.patternIds.map(id => patternIdMap[id] || id),
  }));
  await db.insert(assessmentQuestionsTable).values(questionsWithRealIds);
  console.log(`Inserted ${questionsWithRealIds.length} questions`);

  console.log("Seeding complete!");
}

seed().catch(console.error);
