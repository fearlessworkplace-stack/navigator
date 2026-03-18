import { db, patternsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const csvPath = join(__dirname, "../../attached_assets/defense_matrix_with_references_1773838240820.csv");

function toTitleCase(str: string) {
  return str.replace(/\b\w/g, l => l.toUpperCase());
}

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function parseCSV(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let i = 0;
  while (i < text.length) {
    const row: string[] = [];
    while (i < text.length && text[i] !== "\n") {
      if (text[i] === '"') {
        i++;
        let field = "";
        while (i < text.length) {
          if (text[i] === '"' && text[i + 1] === '"') { field += '"'; i += 2; }
          else if (text[i] === '"') { i++; break; }
          else { field += text[i++]; }
        }
        row.push(field);
        if (text[i] === ",") i++;
      } else {
        let field = "";
        while (i < text.length && text[i] !== "," && text[i] !== "\n") {
          field += text[i++];
        }
        row.push(field);
        if (text[i] === ",") i++;
      }
    }
    if (text[i] === "\n") i++;
    if (row.length > 1 || (row.length === 1 && row[0])) rows.push(row);
  }
  const headers = rows[0].map(h => h.trim().replace(/\r/g, ""));
  return rows.slice(1).map(row => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => obj[h] = (row[idx] || "").trim().replace(/\r/g, ""));
    return obj;
  });
}

function buildWhatItIs(keyword: string, bucket: string, signs: string): string {
  return `${toTitleCase(keyword)} is a pattern that falls within the ${bucket} cluster of difficult workplace behaviors. It becomes visible when ${signs.toLowerCase()}. People experiencing this pattern often find it hard to name precisely because it occurs gradually or is wrapped in professional-sounding language. Understanding it as a pattern (rather than a one-off incident) is the first step to responding effectively.`;
}

function buildWhatItLooksLike(signs: string): string[] {
  return signs.split(";").map(s => s.trim()).filter(Boolean).map(s => {
    const c = s.charAt(0).toUpperCase() + s.slice(1);
    return c.endsWith(".") ? c : c + ".";
  });
}

function buildWhyTheyDoIt(c1: string, c2: string, keyword: string): string {
  return `The underlying drivers for this behavior are usually ${c1.toLowerCase()} and ${c2.toLowerCase()}. Most people who engage in ${keyword} are not consciously planning harm; the behavior often feels justified or even necessary from their perspective. It may stem from anxiety, past experience, a need for control, or a work culture that rewards the behavior indirectly. Understanding the driver does not excuse the impact, but it helps you choose a response that is likely to work rather than escalate.`;
}

function buildWatchFor(keyword: string): string {
  return `Watch for escalation if you begin naming the behavior or setting limits. Some patterns intensify when challenged; ${keyword} may become more frequent, more targeted, or shift into a different form. If the pattern persists despite your responses, or if you notice it affecting your formal record (performance reviews, project assignments, public perception), that is a signal to begin documenting more systematically and to consider whether escalation or HR involvement is appropriate. Note whether the pattern is isolated to you or affects others on the team, as group patterns carry more weight in formal processes.`;
}

function buildDocumentationTips(): string[] {
  return [
    "Log each incident with date, time, people present, and exact words used where possible.",
    "Save relevant emails, messages, and documents with their original timestamps.",
    "Note the business impact: delayed delivery, rework, missed information, or reputational effect.",
    "Track patterns over time: frequency, context, and whether they intensify after specific events.",
    "Keep documentation in a personal file outside work systems where possible.",
    "Write entries in plain, factual language as though describing events to someone not present.",
  ];
}

const tacticDescriptions: Record<string, string> = {
  "Set checkpoint cadence": "Establish a regular, self-initiated update rhythm that gives the other person the information they are seeking before they have to ask for it. When they know updates are coming reliably, the urgency to reach out drops. Send brief, structured updates proactively rather than waiting to be asked.",
  "Definition of done": "Before starting any piece of work, get explicit agreement on what success looks like. Ask for criteria in writing. When the finish line is defined and confirmed, it is much harder to retroactively move it or claim the work is incomplete.",
  "Time boxed decision": "Set a specific deadline for a decision that is blocking progress. Communicate the consequence of inaction clearly. This converts an open-ended wait into a time-limited request with a clear cost to missing it.",
  "Time-boxed decision": "Set a specific deadline for a decision that is blocking progress. Communicate the consequence of inaction clearly. This converts an open-ended wait into a time-limited request with a clear cost to missing it.",
  "Decision capture": "Confirm all decisions in writing immediately after they are made. Send a brief summary note that names the decision, the owner, and the date. This creates a factual record that cannot be disputed later.",
  "Capacity tradeoff": "When new work is added without removing anything, name the tradeoff explicitly. Do not absorb new load silently. Identify what will slip or drop and give the other person the choice of what to prioritize.",
  "Scope boundary statement": "Name the agreed scope explicitly and treat additions as scope changes, not as implied inclusions. Document the change and its impact on timeline or effort.",
  "Meeting boundaries": "Set and hold limits on meeting frequency, length, and purpose. Require agendas. Decline meetings that lack a decision to make or a deliverable to produce.",
  "Private correction": "If you have been corrected publicly, address it privately and professionally in a one-on-one. Focus on consistency of criteria, not on the public moment itself.",
  "Goal mirroring": "Frame every response around the shared goal. This approach sidesteps ego battles by staying at the level of outcomes. The tactic disarms status-driven resistance by not threatening the other person's position.",
  "Option set": "Present two or three concrete options rather than asking open-ended questions. This makes it easier for an indecisive or avoidant person to respond. You control the frame; they choose within it.",
  "Face-saving exit": "Offer a path for the other person to change their position without having to admit they were wrong. Frame the shift as a response to new information or a changed context rather than an error.",
  "Yes-if framing": "Convert a flat disagreement into a conditional agreement. Instead of pushing back, show what you would need in order to say yes. This keeps the conversation productive.",
  "Tactical deference": "Acknowledge the other person's authority or position strategically while still advancing your actual need. Deference used intentionally is not submission; it creates space to get what you need.",
  "Risk framing with options": "When raising a problem, always pair it with a risk statement and two options. Never surface a problem alone. This reframes you as a problem-solver rather than a critic.",
  "Meeting notes with decisions": "Send meeting notes immediately after any conversation where a decision was made. Notes should name the decision, the owner, and the date. Distribute to all relevant parties.",
  "Reposition and recap": "After someone misrepresents your work or contribution, restate the accurate version factually and without accusation. Do this in writing where possible.",
  "Same-day confirmation": "After any verbal direction, send a same-day email or message confirming your understanding. This creates a written record before time passes and memory becomes contested.",
  "Written approval request": "Ask for written confirmation before proceeding with work that is likely to be disputed later. Make the request specific: name the version, the scope, and the standard.",
  "Binary choice": "Convert an open-ended question into a forced choice between two specific options. Open questions allow avoidance; binary choices make non-response visible.",
  "Change log": "Maintain a running log of any change to scope, requirements, or direction. Date-stamp each entry. This makes drift visible and reduces the ability to retroactively deny that a change occurred.",
  "Non-reactive delivery": "Respond to provocative or destabilizing behavior by staying factual, calm, and task-focused. Do not match the emotional register of the attack. Facts delivered neutrally carry more weight than emotion.",
  "Non-reactive call-out": "Name indirect behavior directly without escalating. Keep the tone curious rather than accusatory. Ask the person to make their implicit message explicit.",
  "Neutral incident log": "Keep a factual log of specific incidents including date, what was said or done, who was present, and what the impact was. Write it in plain language as though describing it to someone who was not there.",
  "Move to written channel": "Shift conversations from verbal or informal channels to written ones. This creates a record and often changes the tone of the interaction.",
  "Stakeholder include request": "Request inclusion in meetings or threads that affect your deliverables. Frame this as a delivery dependency, not a personal preference.",
  "Move decisions to shared channel": "Redirect decisions from private conversations to shared channels where others can see the outcome. This reduces the power of backchannel decisions.",
  "Direct channel request": "Request a direct conversation rather than communicating through intermediaries. Name the confusion created by triangulation and propose resolution.",
  "Ask for specifics in writing": "When faced with vague criticism attributed to unnamed sources, ask for specifics in writing: what behavior, when, who observed it.",
  "Widen the right circle": "Strategically include additional stakeholders in communications or decisions. This distributes information and reduces the power of any one person to control the narrative.",
  "Build direct relationships": "Establish your own relationships with key stakeholders independent of the gatekeeper. Do this through legitimate work-related outreach.",
  "Written requests for access": "When access to information or tools is withheld, request it formally in writing. Name the dependency and the risk of delay.",
  "Work intake standard": "Define what you need before beginning any task: deadline, success criteria, decision owner, and available resources. Apply this as a consistent starting point.",
  "Refuse role drift": "When tasks outside your role are assigned without acknowledgment, name it explicitly. Accept only with a formal scope or capacity adjustment.",
  "No invisible overtime": "Do not absorb after-hours work silently. Name it, name the tradeoff, and require a choice from the person adding the expectation.",
  "Time box and checkpoint": "When a task arrives without full context, commit to a time-boxed first pass and build in a checkpoint rather than working indefinitely without direction.",
  "Break into deliverables": "Convert a large, vague task into specific smaller deliverables with individual confirmation points. This reduces the risk of building in the wrong direction.",
  "Capacity statement": "State your current capacity clearly and specifically before accepting new work. Make the tradeoff explicit.",
  "Prioritization tradeoff": "When new priorities arrive, name what will be deprioritized. Never silently absorb new load without surfacing the impact.",
  "Protect deep work time": "Block time for focused work and communicate its purpose. Treat it as non-negotiable in the same way a meeting is non-negotiable.",
  "Single source of truth": "Establish one shared document or channel for decisions, ownership, and timelines. Direct all updates through that single location.",
  "Timestamped work trail": "Date and timestamp all work products, submissions, and communications. This creates an evidence trail that supports your version of events.",
  "Version history trail": "Maintain version history on all documents and deliverables. Use version numbers and dates to make the record of change clear.",
  "Artifact collection": "Collect and preserve key work artifacts: emails, documents, screenshots, meeting recordings where permitted. Organize them by date and topic.",
  "Pattern packet": "Compile a chronological summary of incidents, impacts, and your responses. This packet can be used in formal processes or escalations if needed.",
  "Role and authority clarification": "Before accepting risk ownership, confirm in writing that you have the authority needed to manage that risk. If authority is absent, the ownership should stay with whoever holds it.",
  "Confirm directive in writing": "Ask for any directive that carries risk to be confirmed in writing with the name of the person approving it.",
  "Minimum viable compliance": "When pressed to proceed despite known risk, identify the minimum safeguard you can implement and document your recommendation before proceeding.",
  "Stakeholder map": "Map your key stakeholders and their decision authority. Use this to identify who you need access to and where gatekeeping is occurring.",
  "Ask for written standard": "Request the applicable standard in writing so it can be applied consistently and compared against how it is actually enforced.",
  "Private boundary": "Set a limit in a private conversation rather than in a group setting. Keep the tone professional and specific.",
  "Decision log": "Maintain a shared log of decisions with owners and dates. Distribute to relevant parties after every decision is made.",
  "Written trace": "Create a written record of the interaction: a summary of what was said, what was decided, and what the next step is. Send it the same day.",
  "Daily short update": "Send one concise update per day at a fixed time. This replaces the need for ad hoc check-ins by giving the other person reliable, predictable information.",
  "Pre-alignment checkpoint": "Before finalizing, schedule a brief check with key stakeholders to confirm direction. This prevents late-stage rejection by surfacing issues early.",
};

function getTacticDescription(tactic: string): string {
  return tacticDescriptions[tactic] || `The ${tactic.toLowerCase()} approach creates a clear, documented record of your work and expectations, making it harder for the behavior to continue without consequence.`;
}

// Map old slug -> new CSV keyword
const renames: Record<string, string> = {
  "over-process": "excessive process requirements",
  "control-via-meetings": "calendar control",
  "cannot-be-wrong": "refuses to be wrong",
  "verbal-only-direction": "verbal only instructions",
  "we-will-see": "won't commit",
  "people-are-saying": "anonymous accusations",
  "schedule-punishment": "punitive scheduling",
  "resource-withholding": "withholding resources",
  "resource-scarcity-leverage": "uses resources as leverage",
  "meeting-inflation": "too many meetings",
  "unowned-reversals": "unacknowledged u-turns",
  "context-starvation": "withholds context",
  "no-win-delegation": "assigned responsibility without authority",
  "do-it-anyway": "told to ignore  risk",
};

async function main() {
  const raw = readFileSync(csvPath);
  const content = raw.toString("latin1");
  const csvRows = parseCSV(content);

  const csvByKeyword: Record<string, Record<string, string>> = {};
  for (const row of csvRows) {
    csvByKeyword[row["behavior_keyword"].toLowerCase()] = row;
  }

  const existingPatterns = await db.select({ id: patternsTable.id, slug: patternsTable.slug }).from(patternsTable);
  const slugToId: Record<string, number> = {};
  for (const p of existingPatterns) slugToId[p.slug] = p.id;

  let updated = 0;

  for (const [oldSlug, newKeyword] of Object.entries(renames)) {
    const id = slugToId[oldSlug];
    if (!id) { console.log("Pattern not found for old slug:", oldSlug); continue; }

    const row = csvByKeyword[newKeyword.toLowerCase()];
    if (!row) { console.log("CSV row not found for keyword:", newKeyword); continue; }

    const keyword = row["behavior_keyword"];
    const bucket = row["behavior_bucket"];
    const signs = row["observable_signs"];
    const c1 = row["psychological_mechanism_1"];
    const c2 = row["psychological_mechanism_2"];
    const primaryTactic = row["primary_tactic"];
    const backupTactic = row["backup_tactic"];
    const script = row["example_phrasing"];
    const refsRaw = row["references"];
    const refs = refsRaw ? refsRaw.split("|").map(r => r.trim()).filter(Boolean) : [];

    await db.update(patternsTable).set({
      name: toTitleCase(keyword),
      slug: slugify(keyword),
      bucket,
      whatItIs: buildWhatItIs(keyword, bucket, signs),
      whatItLooksLike: buildWhatItLooksLike(signs),
      whyTheyDoIt: buildWhyTheyDoIt(c1, c2, keyword),
      primaryTacticTitle: primaryTactic,
      primaryTacticDescription: getTacticDescription(primaryTactic),
      primaryTacticScript: script,
      backupTacticTitle: backupTactic,
      backupTacticDescription: getTacticDescription(backupTactic),
      backupTacticScript: script,
      watchFor: buildWatchFor(keyword),
      documentationTips: buildDocumentationTips(),
      references: refs,
    }).where(eq(patternsTable.id, id));

    console.log(`Updated: ${oldSlug} -> ${slugify(keyword)}`);
    updated++;
  }

  console.log(`\nTotal renamed patterns updated: ${updated}`);
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
