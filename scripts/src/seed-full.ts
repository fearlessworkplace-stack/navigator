import { db, patternsTable, symptomsTable, assessmentQuestionsTable } from "@workspace/db";

function toTitleCase(str: string) {
  return str.replace(/\b\w/g, l => l.toUpperCase());
}

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const rawPatterns = [
  { keyword: "micromanaging", bucket: "Control and Certainty", signs: "Wants to approve every step; frequent check-ins; rewrites your work without clear criteria", c1: "Uncertainty intolerance", c2: "Control as regulation", primaryTactic: "Set checkpoint cadence", backupTactic: "Definition of done", script: "I will send checkpoints at 20 percent and 60 percent, then execute to the agreed criteria." },
  { keyword: "constant status pings", bucket: "Control and Certainty", signs: "Multiple pings per day asking for updates outside any plan; interrupts deep work", c1: "Uncertainty intolerance", c2: "Time dominance", primaryTactic: "Daily short update", backupTactic: "Set checkpoint cadence", script: "To keep you fully in the loop, I will send one update at 3 pm with status, risks, and next steps." },
  { keyword: "approval bottleneck", bucket: "Control and Certainty", signs: "Work stalled waiting for one person to approve every decision; nothing moves without sign-off", c1: "Control as regulation", c2: "Authority protection", primaryTactic: "Time-boxed decision", backupTactic: "Decision capture", script: "To unblock delivery, please confirm option A or B by Thursday at 4 pm." },
  { keyword: "rewriting work", bucket: "Control and Certainty", signs: "Edits everything without clear criteria; multiple rounds of subjective changes; moving target", c1: "Control as regulation", c2: "Competence image protection", primaryTactic: "Definition of done", backupTactic: "Pre-alignment checkpoint", script: "Before I finalize, what are the three criteria you will use to approve this?" },
  { keyword: "over-process", bucket: "Control and Certainty", signs: "Insists on rigid steps for simple work; rejects judgment calls; treats all tasks as high-risk", c1: "Catastrophe prevention mindset", c2: "Uncertainty intolerance", primaryTactic: "Definition of done", backupTactic: "Binary choice", script: "What does done mean in one sentence, so I can deliver exactly to that?" },
  { keyword: "everything is urgent", bucket: "Control and Certainty", signs: "Labels all work urgent; creates panic; forces immediate response regardless of actual priority", c1: "Time dominance", c2: "Load externalization", primaryTactic: "Capacity tradeoff", backupTactic: "Prioritization tradeoff", script: "I can complete A and B today. If C is now priority, which one should drop?" },
  { keyword: "scope creep", bucket: "Control and Certainty", signs: "Adds requirements midstream; treats new asks as implied in original scope; no acknowledgment of change", c1: "Commitment avoidance", c2: "Uncertainty intolerance", primaryTactic: "Scope boundary statement", backupTactic: "Change log", script: "This scope includes X and Y. If we add Z, that changes timeline and effort, so I will update the plan." },
  { keyword: "control via meetings", bucket: "Control and Certainty", signs: "Creates unnecessary meetings to monitor; blocks focus time; recaps replace actual work", c1: "Control as regulation", c2: "Time dominance", primaryTactic: "Meeting boundaries", backupTactic: "Set checkpoint cadence", script: "If we keep meetings, can we use a short agenda and one weekly checkpoint instead of daily syncs?" },
  { keyword: "public correction", bucket: "Image and Optics", signs: "Corrects you in meetings; highlights your errors in front of others for status; rarely corrects privately", c1: "Authority protection", c2: "Status ranking", primaryTactic: "Private correction", backupTactic: "Non-reactive delivery", script: "Noted. I will follow up after the meeting to align on the criteria so we stay consistent." },
  { keyword: "tone policing", bucket: "Image and Optics", signs: "Focuses on your tone instead of your facts; calls you emotional or aggressive; shifts debate from content to delivery", c1: "Shame avoidance", c2: "Authority protection", primaryTactic: "Goal mirroring", backupTactic: "Non-reactive delivery", script: "I am focused on the outcome. To hit the deadline, I need one decision on X." },
  { keyword: "performative confidence", bucket: "Image and Optics", signs: "Big vision talk; avoids specifics; polished presentation but never commits to a concrete plan", c1: "Competence image protection", c2: "Reputation management upward", primaryTactic: "Option set", backupTactic: "Binary choice", script: "Here are two paths that support the goal. Which one do you want me to run with?" },
  { keyword: "cannot be wrong", bucket: "Image and Optics", signs: "Argues every point; doubles down when challenged; turns feedback into a debate they must win", c1: "Identity rigidity", c2: "Shame avoidance", primaryTactic: "Face-saving exit", backupTactic: "Yes-if framing", script: "We can treat this as an update based on new information and adjust without rehashing the past." },
  { keyword: "loyalty tests", bucket: "Image and Optics", signs: "Rewards agreement; punishes neutrality; expects public alignment with their positions", c1: "Status ranking", c2: "Validation hunger", primaryTactic: "Goal mirroring", backupTactic: "Tactical deference", script: "I am aligned on the goal. I want to confirm the path so we deliver cleanly." },
  { keyword: "dominates meetings", bucket: "Image and Optics", signs: "Interrupts others; talks over them; positions themselves as final authority on every topic", c1: "Authority protection", c2: "Status ranking", primaryTactic: "Tactical deference", backupTactic: "Option set", script: "To execute your vision, I can proceed with option 1 or option 2. Which aligns best?" },
  { keyword: "image over substance", bucket: "Image and Optics", signs: "Prioritizes optics; denies problems to leaders; resists surfacing issues that make them look bad", c1: "Predictability over truth", c2: "Reputation management upward", primaryTactic: "Risk framing with options", backupTactic: "Decision capture", script: "To protect results, here is the risk and two options to contain it." },
  { keyword: "credit sensitivity", bucket: "Image and Optics", signs: "Needs to be seen as the originator of ideas; reacts poorly to attribution going elsewhere", c1: "Credit capture", c2: "Status ranking", primaryTactic: "Meeting notes with decisions", backupTactic: "Reposition and recap", script: "For clarity, the proposal included X and Y, and the open decision is Z." },
  { keyword: "verbal only direction", bucket: "Commitment Avoidance", signs: "Prefers hallway talk; refuses to confirm direction in writing; claims you misunderstood later", c1: "Trace avoidance", c2: "Plausible deniability", primaryTactic: "Same-day confirmation", backupTactic: "Written approval request", script: "Confirming my understanding, I will do X by Y. Please reply if I missed anything." },
  { keyword: "vague approval", bucket: "Commitment Avoidance", signs: "Says 'looks good' without specifics; later disputes whether approval was given; no clarity on final version", c1: "Commitment avoidance", c2: "Plausible deniability", primaryTactic: "Written approval request", backupTactic: "Binary choice", script: "Can you confirm approval of version 3 as final, or specify changes needed?" },
  { keyword: "we will see", bucket: "Commitment Avoidance", signs: "Avoids decisions; delays commitment indefinitely; nothing moves forward; no date given for resolution", c1: "Commitment avoidance", c2: "Uncertainty intolerance", primaryTactic: "Time-boxed decision", backupTactic: "Binary choice", script: "To keep the timeline, I need a go or no-go by Thursday at 4 pm." },
  { keyword: "non-answer replies", bucket: "Commitment Avoidance", signs: "Responds to the easiest part of a message; ignores the actual decision question; loop continues", c1: "Commitment avoidance", c2: "Plausible deniability", primaryTactic: "Binary choice", backupTactic: "Written approval request", script: "I need one answer to proceed. Should I do A or B?" },
  { keyword: "endless deferral", bucket: "Commitment Avoidance", signs: "Says 'I will look into it' repeatedly; nothing closes; no date given; issues drift indefinitely", c1: "Avoidant conflict style", c2: "Commitment avoidance", primaryTactic: "Time-boxed decision", backupTactic: "Meeting notes with decisions", script: "What date will you confirm the decision, and who owns the next step?" },
  { keyword: "undefined success criteria", bucket: "Commitment Avoidance", signs: "Will not define what good looks like before work begins; criticizes the result after delivery using unstated standards", c1: "Commitment avoidance", c2: "Competence image protection", primaryTactic: "Definition of done", backupTactic: "Written approval request", script: "Before I finalize, what are the three criteria you will use to approve this?" },
  { keyword: "conflicting instructions", bucket: "Commitment Avoidance", signs: "Gives two contradictory directives; denies the conflict later; leaves you choosing which to follow at your risk", c1: "Plausible deniability", c2: "Narrative ownership", primaryTactic: "Same-day confirmation", backupTactic: "Decision log", script: "I heard two paths. To avoid rework, can you confirm which is correct, A or B?" },
  { keyword: "meeting ends with no decisions", bucket: "Commitment Avoidance", signs: "No owners assigned; no deadlines set; nothing documented; same topics resurface in every meeting", c1: "Commitment avoidance", c2: "Load externalization", primaryTactic: "Meeting notes with decisions", backupTactic: "Decision log", script: "I will send notes with decisions, owners, and dates so we have one shared record." },
  { keyword: "rewrites history", bucket: "Narrative Manipulation", signs: "Claims they never said something; changes rationale retroactively; disputes decisions that were already made", c1: "Narrative ownership", c2: "Plausible deniability", primaryTactic: "Meeting notes with decisions", backupTactic: "Same-day confirmation", script: "Sharing notes for alignment: the decision was X and the owner is Y." },
  { keyword: "denies agreement", bucket: "Narrative Manipulation", signs: "Says it was never approved; disputes commitments; treats verbal alignment as never having happened", c1: "Plausible deniability", c2: "Commitment avoidance", primaryTactic: "Written approval request", backupTactic: "Version history trail", script: "Can you confirm approval of this version in writing so we can proceed?" },
  { keyword: "blame shifting", bucket: "Narrative Manipulation", signs: "Frames their poor direction as your execution problem; distances from outcomes the moment things go wrong", c1: "Blame offloading", c2: "Shame avoidance", primaryTactic: "Decision capture", backupTactic: "Neutral incident log", script: "Recap: direction changed on date. Impact is rework. Proposal: lock criteria before build." },
  { keyword: "scapegoating", bucket: "Narrative Manipulation", signs: "One person blamed for systemic issues; pile-on dynamic; the same individual absorbs accountability for group failures", c1: "Blame offloading", c2: "Belonging control", primaryTactic: "Neutral incident log", backupTactic: "Pattern packet", script: "Here is the timeline of decisions and impacts with artifacts attached." },
  { keyword: "credit stealing", bucket: "Narrative Manipulation", signs: "Presents your work as theirs to leadership; removes attribution from deliverables; you become invisible", c1: "Credit capture", c2: "Reputation management upward", primaryTactic: "Meeting notes with decisions", backupTactic: "Reposition and recap", script: "For clarity, my draft included X and Y. The remaining decision is Z." },
  { keyword: "misrepresents your work", bucket: "Narrative Manipulation", signs: "Summarizes your work inaccurately to others; omits key context; changes the framing to your disadvantage", c1: "Smear by implication", c2: "Narrative ownership", primaryTactic: "Reposition and recap", backupTactic: "Artifact collection", script: "For the record, the deliverable includes X and Y, and the open item is Z." },
  { keyword: "selective memory", bucket: "Narrative Manipulation", signs: "Remembers only what supports their position; forgets commitments they made; recalls your mistakes clearly", c1: "Narrative ownership", c2: "Commitment avoidance", primaryTactic: "Decision log", backupTactic: "Meeting notes with decisions", script: "To keep alignment, I am maintaining a decision log with dates and owners." },
  { keyword: "goalposts after delivery", bucket: "Narrative Manipulation", signs: "Retroactive standards appear after you deliver; what was acceptable yesterday is suddenly not enough today", c1: "Commitment avoidance", c2: "Narrative ownership", primaryTactic: "Change log", backupTactic: "Definition of done", script: "Let us lock the approval criteria now so we do not revisit after delivery." },
  { keyword: "sarcasm and digs", bucket: "Indirect Hostility", signs: "Snide comments; jokes at your expense with plausible deniability; passes hostility as humor", c1: "Aggression channeling", c2: "Shame avoidance", primaryTactic: "Non-reactive call-out", backupTactic: "Reposition and recap", script: "I am hearing a side comment. Can you say that directly so we can address it?" },
  { keyword: "weaponized niceness", bucket: "Indirect Hostility", signs: "Sweet to leaders; harsh to peers; plays innocent; charm and cruelty run in parallel depending on the audience", c1: "Belonging control", c2: "Plausible deniability", primaryTactic: "Neutral incident log", backupTactic: "Move to written channel", script: "I am documenting specific behaviors and impact, and keeping requests in writing." },
  { keyword: "passive aggressive delays", bucket: "Indirect Hostility", signs: "Slow replies; selective responsiveness; their delays cause your deadlines to slip while they maintain deniability", c1: "Avoidant conflict style", c2: "Boundary testing", primaryTactic: "Written approval request", backupTactic: "Timestamped work trail", script: "I need confirmation by Thursday. Otherwise the timeline slips and I will note the dependency." },
  { keyword: "backhanded compliments", bucket: "Indirect Hostility", signs: "Praise with an embedded insult; subtle status move disguised as support; you feel worse after the compliment", c1: "Status ranking", c2: "Aggression channeling", primaryTactic: "Non-reactive delivery", backupTactic: "Private boundary", script: "I am going to stay on the task. What decision do we need to make?" },
  { keyword: "withholds help then blames", bucket: "Indirect Hostility", signs: "Refuses support when asked; later claims you failed because you did not ask for help; both outcomes serve them", c1: "Boundary testing", c2: "Blame offloading", primaryTactic: "Work intake standard", backupTactic: "Neutral incident log", script: "To deliver, I need access to X by date Y. Otherwise the risk is Z." },
  { keyword: "subtle interruptions", bucket: "Indirect Hostility", signs: "Talks over you in meetings; finishes your sentences incorrectly; dismisses points before you finish making them", c1: "Status ranking", c2: "Authority protection", primaryTactic: "Reposition and recap", backupTactic: "Meeting notes with decisions", script: "Let me finish the point, then we can decide next steps." },
  { keyword: "side chatter in meetings", bucket: "Indirect Hostility", signs: "Whispers; laughs; conducts side conversations while you speak; signals to others that your contribution is dismissible", c1: "Belonging control", c2: "Pack enforcement", primaryTactic: "Non-reactive call-out", backupTactic: "Neutral incident log", script: "I am hearing side chatter. Is something unclear that we should address?" },
  { keyword: "emotional baiting", bucket: "Indirect Hostility", signs: "Provokes a reaction with comments designed to destabilize; then labels your response as the problem", c1: "Aggression channeling", c2: "Punishment reflex", primaryTactic: "Non-reactive delivery", backupTactic: "Written trace", script: "I am staying on facts and decisions. Here is what is needed to proceed." },
  { keyword: "excluded from meetings", bucket: "Exclusion and Clique Control", signs: "Not invited to meetings that affect your work; decisions made without you; you are informed after the fact", c1: "Belonging control", c2: "Information control", primaryTactic: "Stakeholder include request", backupTactic: "Move decisions to shared channel", script: "Since this impacts my deliverable, please include me so I can execute correctly." },
  { keyword: "left off threads", bucket: "Exclusion and Clique Control", signs: "Key updates shared in side threads you are not part of; you miss information others have; gaps appear in your work", c1: "Belonging control", c2: "Triangulation control", primaryTactic: "Move decisions to shared channel", backupTactic: "Meeting notes to full group", script: "To keep alignment, can we confirm the decision in this thread with all stakeholders?" },
  { keyword: "backchannel decisions", bucket: "Exclusion and Clique Control", signs: "Decisions made in private chats; announced to the group as already done; no room for input", c1: "Narrative ownership", c2: "Belonging control", primaryTactic: "Meeting notes with decisions", backupTactic: "Decision log", script: "I will document decisions and owners in a shared note so delivery is not impacted." },
  { keyword: "triangulation", bucket: "Exclusion and Clique Control", signs: "Speaks through a third party instead of directly; recruits messengers to relay pressure; avoids direct conversation", c1: "Triangulation control", c2: "Plausible deniability", primaryTactic: "Same-day confirmation", backupTactic: "Direct channel request", script: "To avoid confusion, can we address this directly and confirm the next step in writing?" },
  { keyword: "people are saying", bucket: "Exclusion and Clique Control", signs: "Vague criticism attributed to unnamed others; no specifics given; criticism has no author and no evidence", c1: "Smear by implication", c2: "Belonging control", primaryTactic: "Ask for specifics in writing", backupTactic: "Neutral incident log", script: "What is the specific behavior, when did it occur, and what is the expected change?" },
  { keyword: "clique favoritism", bucket: "Exclusion and Clique Control", signs: "Favorites exempt from rules; others punished for the same behavior; in-group gets access, out-group gets blame", c1: "Status ranking", c2: "Rule selectivity", primaryTactic: "Neutral incident log", backupTactic: "Widen the right circle", script: "I am requesting a clear standard that applies consistently across the team." },
  { keyword: "isolated by gatekeepers", bucket: "Exclusion and Clique Control", signs: "Access to stakeholders blocked; intermediaries inserted to filter your communication; you cannot build relationships directly", c1: "Information control", c2: "Control as regulation", primaryTactic: "Build direct relationships", backupTactic: "Stakeholder map", script: "I am scheduling alignment with X and Y since they own dependencies." },
  { keyword: "information withholding", bucket: "Exclusion and Clique Control", signs: "Key context withheld; you are set up to fail without the information others have; gaps appear at the worst moment", c1: "Information control", c2: "Blame offloading", primaryTactic: "Written requests for access", backupTactic: "Timestamped work trail", script: "I need access to X by date Y. Otherwise delivery risk is Z." },
  { keyword: "silent treatment", bucket: "Retaliation and Punishment", signs: "Stops responding after disagreement; freezes you out socially and professionally; communication drops to nothing", c1: "Punishment reflex", c2: "Belonging control", primaryTactic: "Neutral incident log", backupTactic: "Artifact collection", script: "After our discussion, communication stopped on date. Impact is delayed delivery." },
  { keyword: "sudden nitpicking", bucket: "Retaliation and Punishment", signs: "Tiny issues get documented; standards applied more harshly to you than others; minor things become formal problems", c1: "Selective enforcement", c2: "Blame offloading", primaryTactic: "Neutral incident log", backupTactic: "Pattern packet", script: "I am tracking incidents, dates, and applied standards so we can align on consistency." },
  { keyword: "selective discipline", bucket: "Retaliation and Punishment", signs: "Rules apply to you only; the same behavior in favorites is ignored; discipline is a tool of control not consistency", c1: "Rule selectivity", c2: "Status ranking", primaryTactic: "Ask for written standard", backupTactic: "Neutral incident log", script: "Can we confirm the standard in writing so it is applied consistently?" },
  { keyword: "schedule punishment", bucket: "Retaliation and Punishment", signs: "Meetings set at impossible times; deadlines moved to disadvantage you; calendar used as a punishment mechanism", c1: "Time dominance", c2: "Punishment reflex", primaryTactic: "Meeting boundaries", backupTactic: "Artifact collection", script: "If the meeting stays at 7 am, I cannot attend. Please propose alternate times." },
  { keyword: "visibility stripping", bucket: "Retaliation and Punishment", signs: "Removed from meetings or projects after pushback; your contributions become invisible; replaced without explanation", c1: "Punishment reflex", c2: "Status ranking", primaryTactic: "Widen the right circle", backupTactic: "Neutral incident log", script: "Since this impacts delivery, I am looping in the owner of the dependency so we can align." },
  { keyword: "resource withholding", bucket: "Retaliation and Punishment", signs: "Tools or access withheld after conflict; then blamed for delays caused by the withholding; trap is set", c1: "Information control", c2: "Blame offloading", primaryTactic: "Written requests for access", backupTactic: "Timestamped work trail", script: "I need access to X by Thursday. Otherwise the timeline shifts and I will note the dependency." },
  { keyword: "punitive workload", bucket: "Retaliation and Punishment", signs: "More work assigned after you set a limit or disagree; workload becomes the punishment for independence", c1: "Punishment reflex", c2: "Load externalization", primaryTactic: "Capacity tradeoff", backupTactic: "Pattern packet", script: "If C is now priority, which item should drop so I can maintain quality?" },
  { keyword: "public undermining", bucket: "Retaliation and Punishment", signs: "Questions your competence in front of others; uses group settings to erode your credibility; no private correction", c1: "Status ranking", c2: "Aggression channeling", primaryTactic: "Reposition and recap", backupTactic: "Meeting notes with decisions", script: "For clarity, the deliverable includes X and Y. The open question is Z." },
  { keyword: "role creep", bucket: "Exploitation and Boundary Pushing", signs: "Tasks expand beyond your role without acknowledgment; expectations quietly increase without title or pay adjustment", c1: "Boundary testing", c2: "Labor extraction", primaryTactic: "Refuse role drift", backupTactic: "Capacity tradeoff", script: "I can own this if we move X off my plate or formally adjust scope and timeline." },
  { keyword: "unpaid extra work expectation", bucket: "Exploitation and Boundary Pushing", signs: "Pressure to work nights or weekends framed as loyalty or commitment; boundaries treated as lack of dedication", c1: "Boundary testing", c2: "Status ranking", primaryTactic: "No invisible overtime", backupTactic: "Capacity statement", script: "I can continue tomorrow during working hours. If it must be done tonight, what priority should drop?" },
  { keyword: "last minute delegation", bucket: "Exploitation and Boundary Pushing", signs: "Tasks assigned right before deadline; judged on speed and quality as though normal time was given; no accountability for the delay", c1: "Time dominance", c2: "Labor extraction", primaryTactic: "Time box and checkpoint", backupTactic: "Break into deliverables", script: "I can deliver a first draft in two hours for direction, then finalize after confirmation." },
  { keyword: "strategic incompetence", bucket: "Exploitation and Boundary Pushing", signs: "Claims inability so you always pick up the work; 'I am not good at that' becomes a permanent redirect to your plate", c1: "Labor extraction", c2: "Boundary testing", primaryTactic: "Work intake standard", backupTactic: "Refuse role drift", script: "If I take this on, I need a clear owner, deadline, and what I can stop doing to make room." },
  { keyword: "takes credit for your labor", bucket: "Exploitation and Boundary Pushing", signs: "Your work presented as theirs to leadership; you become invisible; attribution erased before it reaches decision-makers", c1: "Credit capture", c2: "Labor extraction", primaryTactic: "Meeting notes with decisions", backupTactic: "Artifact collection", script: "I will summarize deliverables, owners, and dates in the notes so attribution is clear." },
  { keyword: "dump then disappear", bucket: "Exploitation and Boundary Pushing", signs: "Requests arrive without context; they disappear when you ask questions; you are expected to figure it out alone", c1: "Avoidant conflict style", c2: "Labor extraction", primaryTactic: "Work intake standard", backupTactic: "Time box and checkpoint", script: "I can start once I have deadline, success criteria, and the decision owner." },
  { keyword: "boundary probing requests", bucket: "Exploitation and Boundary Pushing", signs: "Small favors escalate into expectations; each concession becomes the new baseline; limits are tested incrementally", c1: "Boundary testing", c2: "Validation hunger", primaryTactic: "Capacity statement", backupTactic: "Meeting boundaries", script: "I can help with one item this week. If more is needed, we should reprioritize." },
  { keyword: "resource scarcity leverage", bucket: "Exploitation and Boundary Pushing", signs: "Budget, tools, or headcount withheld as leverage over your behavior; access tied to compliance", c1: "Scarcity leverage", c2: "Information control", primaryTactic: "Risk framing with options", backupTactic: "Widen the right circle", script: "Without tool X, risk is Y. Option 1 is proceed with limitation, option 2 is approve access." },
  { keyword: "fire drill culture", bucket: "Chaos and Disorganization", signs: "Constant emergencies with no prevention; the same crises repeat; no postmortems; urgency is the operating mode", c1: "Load externalization", c2: "Time dominance", primaryTactic: "Prioritization tradeoff", backupTactic: "No invisible overtime", script: "If this is the priority, which work should pause so we do not create new failures?" },
  { keyword: "no ownership", bucket: "Chaos and Disorganization", signs: "Tasks float without an owner; decisions go unmade; handoffs fail; accountability is diffuse by design", c1: "Commitment avoidance", c2: "Load externalization", primaryTactic: "Decision capture", backupTactic: "Decision log", script: "I will capture owner and due date for each decision so we have clear accountability." },
  { keyword: "institutional amnesia", bucket: "Chaos and Disorganization", signs: "Decisions forgotten; commitments erased; you are blamed for outcomes from directions no one remembers giving", c1: "Narrative ownership", c2: "Blame offloading", primaryTactic: "Single source of truth", backupTactic: "Timestamped work trail", script: "To avoid confusion, I will maintain one decision log with dates and owners." },
  { keyword: "meeting inflation", bucket: "Chaos and Disorganization", signs: "Too many meetings; little execution; no agenda; talk replaces action; calendar dominates over actual work", c1: "Time dominance", c2: "Control as regulation", primaryTactic: "Meeting boundaries", backupTactic: "Protect deep work time", script: "If there is no agenda and decision needed, I will decline and review notes after." },
  { keyword: "unclear roles", bucket: "Chaos and Disorganization", signs: "Overlapping ownership; confusion about who is responsible; then blame when the confusion produces failure", c1: "Commitment avoidance", c2: "Role dumping", primaryTactic: "Work intake standard", backupTactic: "Scope boundary statement", script: "Before I proceed, who owns the final decision and what is my responsibility?" },
  { keyword: "unowned reversals", bucket: "Chaos and Disorganization", signs: "Direction reverses without acknowledgment; no record; the same ground covered repeatedly; churn is the constant", c1: "Narrative ownership", c2: "Commitment avoidance", primaryTactic: "Change log", backupTactic: "Decision capture", script: "Noted. We are changing from X to Y as of today. I will update timeline and risks." },
  { keyword: "context starvation", bucket: "Chaos and Disorganization", signs: "Given tasks with missing information; judged on outcomes without the context needed to achieve them", c1: "Information control", c2: "Blame offloading", primaryTactic: "Work intake standard", backupTactic: "Time box and checkpoint", script: "I can start with what I have and send a checkpoint, but I need X and Y to finalize." },
  { keyword: "no-win delegation", bucket: "Chaos and Disorganization", signs: "Delegated work without authority; blamed either way, whether for acting or not acting; the setup guarantees failure", c1: "Blame offloading", c2: "Authority protection", primaryTactic: "Written approval request", backupTactic: "Decision capture", script: "To proceed safely, I need approval on the approach in writing before I execute." },
  { keyword: "pressure to bend rules", bucket: "Risk Offloading and Ethics", signs: "Asked to shortcut policy; told 'just do it'; compliance is framed as obstruction; risk transferred to you", c1: "Risk offloading", c2: "Rule selectivity", primaryTactic: "Risk framing with options", backupTactic: "Confirm directive in writing", script: "I can do option 1 which complies and takes two days, or option 2 which is faster but increases risk. Which do you prefer?" },
  { keyword: "do it anyway", bucket: "Risk Offloading and Ethics", signs: "Told to proceed despite known risk; safeguards dismissed; go forward regardless of consequence", c1: "Predictability over truth", c2: "Risk offloading", primaryTactic: "Confirm directive in writing", backupTactic: "Minimum viable compliance", script: "To confirm, you want X even though Y risk exists. I recommend safeguard Z." },
  { keyword: "engineered deniability", bucket: "Risk Offloading and Ethics", signs: "Asked to keep it verbal; told do not write it down; decisions made in ways that leave no trace pointing back to them", c1: "Trace avoidance", c2: "Risk offloading", primaryTactic: "Confirm directive in writing", backupTactic: "Artifact collection", script: "I will summarize the decision in writing so delivery and risk are clear." },
  { keyword: "ethical scapegoating", bucket: "Risk Offloading and Ethics", signs: "Pressured to take blame for a risky decision you did not make; responsibility transferred to protect the decision-maker", c1: "Blame offloading", c2: "Risk offloading", primaryTactic: "Confirm directive in writing", backupTactic: "Pattern packet", script: "Please confirm decision owner and approval in writing so responsibilities are clear." },
  { keyword: "favorites get exceptions", bucket: "Risk Offloading and Ethics", signs: "Rules apply selectively; favorites exempt from standards others must meet; enforcement is a tool not a principle", c1: "Rule selectivity", c2: "Status ranking", primaryTactic: "Ask for written standard", backupTactic: "Neutral incident log", script: "Can we confirm the standard in writing so it is applied consistently?" },
  { keyword: "compliance theater", bucket: "Risk Offloading and Ethics", signs: "Optics of compliance performed for leadership; real practice ignored; safety is signaled not practiced", c1: "Integrity theater", c2: "Reputation management upward", primaryTactic: "Risk framing with options", backupTactic: "Widen the right circle", script: "To protect the outcome, here is the control we need and two implementation options." },
  { keyword: "risk dumped on you", bucket: "Risk Offloading and Ethics", signs: "Asked to sign off or own risk without the authority needed to manage it; set up to absorb consequences", c1: "Risk offloading", c2: "Authority protection", primaryTactic: "Role and authority clarification", backupTactic: "Confirm directive in writing", script: "I can own this risk only if I have authority over X and Y. Otherwise it needs owner approval." },
  { keyword: "retaliation for raising risk", bucket: "Risk Offloading and Ethics", signs: "Punished for flagging a legitimate risk; told to stop being negative; the messenger receives the consequence", c1: "Shame avoidance", c2: "Authority protection", primaryTactic: "Goal mirroring", backupTactic: "Non-reactive delivery", script: "I am protecting the goal. Here is the risk, impact, and the decision needed." },
];

function buildWhatItIs(keyword: string, bucket: string, signs: string): string {
  return `${toTitleCase(keyword)} is a pattern that falls within the ${bucket} cluster of difficult workplace behaviors. It becomes visible when ${signs.toLowerCase()}. People experiencing this pattern often find it hard to name precisely because it occurs gradually or is wrapped in professional-sounding language. Understanding it as a pattern (rather than a one-off incident) is the first step to responding effectively.`;
}

function buildWhatItLooksLike(signs: string): string[] {
  return signs.split(";").map(s => s.trim()).filter(Boolean).map(s => {
    const capitalized = s.charAt(0).toUpperCase() + s.slice(1);
    return capitalized.endsWith(".") ? capitalized : capitalized + ".";
  });
}

function buildWhyTheyDoIt(c1: string, c2: string, keyword: string): string {
  return `The underlying drivers for this behavior are usually ${c1.toLowerCase()} and ${c2.toLowerCase()}. Most people who engage in ${keyword} are not consciously planning harm; the behavior often feels justified or even necessary from their perspective. It may stem from anxiety, past experience, a need for control, or a work culture that rewards the behavior indirectly. Understanding the driver does not excuse the impact, but it helps you choose a response that is likely to work rather than escalate.`;
}

function buildPrimaryTacticDescription(tactic: string, keyword: string): string {
  const tactics: Record<string, string> = {
    "Set checkpoint cadence": "Establish a regular, self-initiated update rhythm that gives the other person the information they are seeking before they have to ask for it. When they know updates are coming reliably, the urgency to reach out drops. Send brief, structured updates proactively rather than waiting to be asked.",
    "Definition of done": "Before starting any piece of work, get explicit agreement on what success looks like. Ask for criteria in writing. When the finish line is defined and confirmed, it is much harder to retroactively move it or claim the work is incomplete.",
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
  };
  return tactics[tactic] || `The ${tactic.toLowerCase()} approach creates a clear, documented record of your work and expectations, making it harder for the behavior to continue without consequence.`;
}

function buildBackupTacticDescription(tactic: string): string {
  return buildPrimaryTacticDescription(tactic, "");
}

function buildWatchFor(keyword: string, bucket: string): string {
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

async function main() {
  console.log("Clearing existing data...");
  await db.delete(assessmentQuestionsTable);
  await db.delete(symptomsTable);
  await db.delete(patternsTable);

  console.log("Inserting patterns...");
  const insertedPatterns = [];

  for (const p of rawPatterns) {
    const name = toTitleCase(p.keyword);
    const slug = slugify(p.keyword);
    const [inserted] = await db.insert(patternsTable).values({
      name,
      slug,
      bucket: p.bucket,
      whatItIs: buildWhatItIs(p.keyword, p.bucket, p.signs),
      whatItLooksLike: buildWhatItLooksLike(p.signs),
      whyTheyDoIt: buildWhyTheyDoIt(p.c1, p.c2, p.keyword),
      primaryTacticTitle: p.primaryTactic,
      primaryTacticDescription: buildPrimaryTacticDescription(p.primaryTactic, p.keyword),
      primaryTacticScript: p.script,
      backupTacticTitle: p.backupTactic,
      backupTacticDescription: buildBackupTacticDescription(p.backupTactic),
      backupTacticScript: `Alternative approach using ${p.backupTactic.toLowerCase()}: frame the situation around shared goals and create a written record of the outcome regardless of how the conversation goes.`,
      watchFor: buildWatchFor(p.keyword, p.bucket),
      documentationTips: buildDocumentationTips(),
      relatedPatternIds: [],
    }).returning();
    insertedPatterns.push(inserted);
    process.stdout.write(".");
  }
  console.log(`\nInserted ${insertedPatterns.length} patterns`);

  // Update related pattern IDs based on same bucket
  const bucketMap: Record<string, number[]> = {};
  for (const p of insertedPatterns) {
    if (!bucketMap[p.bucket]) bucketMap[p.bucket] = [];
    bucketMap[p.bucket].push(p.id);
  }
  for (const p of insertedPatterns) {
    const related = bucketMap[p.bucket].filter(id => id !== p.id).slice(0, 3);
    if (related.length > 0) {
      await db.update(patternsTable)
        .set({ relatedPatternIds: related })
        .where(
          (await import("drizzle-orm")).eq(patternsTable.id, p.id)
        );
    }
  }
  console.log("Updated related patterns");

  // Build symptom list from user perspective
  const symptoms = [
    { label: "My manager checks in constantly and I cannot get any work done", pSlugs: ["micromanaging", "constant-status-pings", "control-via-meetings"] },
    { label: "Every small decision needs to be approved before I can move forward", pSlugs: ["approval-bottleneck", "micromanaging", "rewriting-work"] },
    { label: "My work keeps getting rewritten even when I follow the brief exactly", pSlugs: ["rewriting-work", "undefined-success-criteria", "goalposts-after-delivery"] },
    { label: "Everything is always urgent and I feel like I am in a constant fire drill", pSlugs: ["everything-is-urgent", "fire-drill-culture", "control-via-meetings"] },
    { label: "The requirements keep changing after I finish the work", pSlugs: ["scope-creep", "goalposts-after-delivery", "moving-goalposts-after-delivery"] },
    { label: "My ideas keep showing up in meetings attributed to someone else", pSlugs: ["credit-stealing", "credit-sensitivity", "takes-credit-for-your-labor"] },
    { label: "I get corrected or criticized in front of the whole team", pSlugs: ["public-correction", "public-undermining", "tone-policing"] },
    { label: "I am left off email threads and find out about decisions after the fact", pSlugs: ["left-off-threads", "excluded-from-meetings", "backchannel-decisions"] },
    { label: "My manager will not put anything in writing and later says they never said it", pSlugs: ["verbal-only-direction", "rewrites-history", "denies-agreement"] },
    { label: "When something goes wrong I am blamed even though I followed the direction I was given", pSlugs: ["blame-shifting", "scapegoating", "ethical-scapegoating"] },
    { label: "I am being asked to do work that is clearly outside my job", pSlugs: ["role-creep", "strategic-incompetence", "dump-then-disappear"] },
    { label: "I feel like I am being frozen out or ignored since I pushed back on something", pSlugs: ["silent-treatment", "exclusion-and-clique-control", "visibility-stripping"] },
    { label: "The rules seem to apply differently to me than to other people on the team", pSlugs: ["selective-discipline", "clique-favoritism", "favorites-get-exceptions"] },
    { label: "People talk about me to others but never say anything to my face", pSlugs: ["triangulation", "people-are-saying", "weaponized-niceness"] },
    { label: "I feel pressure to take on risks or sign off on things I do not have authority over", pSlugs: ["risk-dumped-on-you", "engineered-deniability", "pressure-to-bend-rules"] },
    { label: "Nobody can tell me who owns what and decisions keep getting reversed", pSlugs: ["no-ownership", "unclear-roles", "unowned-reversals"] },
    { label: "I am expected to work nights and weekends and it is framed as dedication", pSlugs: ["unpaid-extra-work-expectation", "role-creep", "punitive-workload"] },
    { label: "Tasks get dumped on me at the last minute with no context", pSlugs: ["last-minute-delegation", "dump-then-disappear", "context-starvation"] },
    { label: "My work gets misrepresented when it is shared with leadership", pSlugs: ["misrepresents-your-work", "credit-stealing", "image-over-substance"] },
    { label: "I raised a concern and got punished or labeled as negative for it", pSlugs: ["retaliation-for-raising-risk", "emotional-baiting", "silent-treatment"] },
  ];

  const patternBySlug: Record<string, number> = {};
  for (const p of insertedPatterns) {
    patternBySlug[p.slug] = p.id;
  }

  const symptomRows = symptoms.map(s => ({
    label: s.label,
    patternIds: s.pSlugs.map(slug => patternBySlug[slug]).filter(Boolean),
  }));

  await db.insert(symptomsTable).values(symptomRows);
  console.log(`Inserted ${symptomRows.length} symptoms`);

  // Assessment questions mapped to multiple patterns
  const questions = [
    { text: "Your manager sends multiple messages per day asking for updates on the same ongoing task.", slugs: ["micromanaging", "constant-status-pings", "control-via-meetings"] },
    { text: "You need approval from your manager for small decisions that fall clearly within your job responsibilities.", slugs: ["approval-bottleneck", "micromanaging", "rewriting-work"] },
    { text: "After completing a deliverable exactly as requested, you were told the requirements had changed.", slugs: ["goalposts-after-delivery", "undefined-success-criteria", "scope-creep"] },
    { text: "You introduced an idea in a meeting and later heard it attributed to someone else as their original thought.", slugs: ["credit-stealing", "credit-sensitivity", "takes-credit-for-your-labor"] },
    { text: "A manager or colleague has accepted credit or praise for work you did without correcting the record.", slugs: ["credit-stealing", "takes-credit-for-your-labor", "misrepresents-your-work"] },
    { text: "You have been left off email threads where your work or ideas were being discussed with others.", slugs: ["left-off-threads", "excluded-from-meetings", "information-withholding"] },
    { text: "Verbal approvals or directions have been disputed or changed after you completed work based on them.", slugs: ["verbal-only-direction", "denies-agreement", "rewrites-history"] },
    { text: "When something goes wrong, you are identified as the cause even though you followed the direction you were given.", slugs: ["blame-shifting", "scapegoating", "goalposts-after-delivery"] },
    { text: "You are expected to work outside your normal hours and this is framed as a measure of commitment.", slugs: ["unpaid-extra-work-expectation", "role-creep", "everything-is-urgent"] },
    { text: "You have noticed that rules or standards apply differently to you than to others on the team.", slugs: ["selective-discipline", "clique-favoritism", "favorites-get-exceptions"] },
    { text: "Criticism has been delivered vaguely, attributed to unnamed others, with no specifics you can respond to.", slugs: ["people-are-saying", "weaponized-niceness", "scapegoating"] },
    { text: "Communication with a manager or colleague dropped significantly after you disagreed with them or set a limit.", slugs: ["silent-treatment", "punitive-workload", "visibility-stripping"] },
    { text: "Decisions that affect your work are made in conversations you are not part of and announced as already done.", slugs: ["backchannel-decisions", "excluded-from-meetings", "left-off-threads"] },
    { text: "You have been asked to take on work, sign off on something, or accept responsibility without having the authority to manage it.", slugs: ["risk-dumped-on-you", "no-win-delegation", "ethical-scapegoating"] },
    { text: "You feel pressure to proceed with something you know carries risk, and the person directing you does not want it documented.", slugs: ["engineered-deniability", "pressure-to-bend-rules", "do-it-anyway"] },
    { text: "Your job keeps expanding beyond what was originally described, without any formal acknowledgment or adjustment.", slugs: ["role-creep", "strategic-incompetence", "boundary-probing-requests"] },
    { text: "Tasks arrive at the last minute without context, and you are expected to deliver at the same standard as if you had normal time.", slugs: ["last-minute-delegation", "dump-then-disappear", "context-starvation"] },
    { text: "You raised a concern or risk and were told to stop being negative, or faced a change in treatment afterward.", slugs: ["retaliation-for-raising-risk", "emotional-baiting", "silent-treatment"] },
    { text: "Nobody can tell you who owns a decision, and directions keep reversing without acknowledgment.", slugs: ["no-ownership", "unclear-roles", "unowned-reversals", "institutional-amnesia"] },
    { text: "You experience jokes at your expense, sarcastic comments, or subtle dismissals that are hard to directly address.", slugs: ["sarcasm-and-digs", "backhanded-compliments", "emotional-baiting", "subtle-interruptions"] },
  ];

  const questionRows = questions.map(q => ({
    text: q.text,
    patternIds: q.slugs.map(slug => patternBySlug[slug]).filter(Boolean),
  }));

  await db.insert(assessmentQuestionsTable).values(questionRows);
  console.log(`Inserted ${questionRows.length} questions`);

  console.log("\nDone! Library is loaded.");
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
