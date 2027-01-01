# Skills R3: merged final design (Opus Skills tab and Money merge)

Dec 31, 2026. Design only. Nothing here is built, and nothing on `main` changes. This merges the two R1 drafts (`R1-jarvis-draft.md`, `R1-antigravity-draft.md`) and the two R2 reviews (`R2-jarvis-review.md`, `R2-antigravity-review.md`) under Jarvis's final rulings. The repo is public, so no personal numbers appear here. Where the data is described, it is described in words.

## 0. The design in one paragraph

The Skills tab is a RuneScape-style panel: 10 core skills in a grid, each with a small icon and a level from 1 to 99, a collapsed Locked shelf of 6 more, and a Total level bar at the bottom. Tapping a skill opens its guide: every milestone from 1 to 99 in 7 bands, what the evidence looks like in each band, and what to grind to reach the next one. Each skill has one XP ledger on the real RuneScape table, and its level is always read from that XP. Every action earns a little XP. Once a week, Jarvis judges each skill that has new evidence and adds or removes XP to match what the evidence shows. A drop always comes with a dated reason and one fix. Silence never lowers anything. The Money tab moves into Today, and the old game layer (completion moments and the "Done today" pill) is removed.

## 1. Decisions at a glance

| Area | Decision |
|---|---|
| Core skills | Writing (Vocabulary folded in), Reading (Curation folded in), Explaining, Reasoning (Scientific Reasoning folded in), Scripture, Recall, Reflection, Follow-Through, Strength, Money Sense |
| Locked shelf | Cooking, Archery, Dog Training, Painting, Boxing, Conditioning. Collapsed by default. Each unlocks with one optional one-tap or one-line capture. |
| Day-one ratings | Only 2–3 skills can honestly be rated at launch: Writing, Strength, and possibly Follow-Through. The rest show "–" until placement. |
| Level | One XP ledger per skill on the real RuneScape table. Level = level of stored XP. |
| Action XP | 5–15 per action, 40 per skill per day. Always adds. Can carry a skill up to one level above the last judged level; the rest is banked. |
| Review XP | Signed and authoritative. Stored XP never goes below 0 (level 1). Signed history, including negative swings, is visible in the guide. |
| Evidence | One piece counts toward at most 2 skills. Guided and independent answers are tagged; independent work counts for more. |
| Total | One Total level, 1–99, from total XP against 10 × the RuneScape table. Header: Total level, Total XP, and the sum of rated levels as a small secondary number. |
| Tiers | 1–10 Novice, 11–25 Apprentice, 26–40 Journeyman, 41–55 Adept, 56–70 Expert, 71–85 Master, 86–91 Grandmaster, 92–98 Halfway to Max, 99 Maxed. Same names on each skill. |
| Moves | Up or down needs 3 pieces on at least 2 days, no word minimum. 56+ needs stricter evidence. |
| Drops | 3 pieces below the current band, a dated plain reason, one one-line fix. Silence never lowers. After a gap of 3+ weeks, the first pieces back can't lower. |
| Checks | Jarvis runs a separate adversarial second pass on drops, moves of 4+ levels and crossings into 71+. Cassius only on a dispute or a 71+ crossing. Donald gets a dispute button. |
| Cadence | Weekly, only for skills with new evidence, plus one Sunday summary line. |
| Storage | `skills.json` in private opus-data, written only by the judge. Never `logs.json`. |
| Cleanup | Remove the 1.57.0 completion moments and the "Done today" pill. Keep Pursuits and reading progress. |
| Money | Today's Free cash card becomes a Money card that opens the full Money view. Money leaves the bar, saved tab order is remapped, Skills is last. |

## 2. What Opus holds today (why most skills start unrated)

From the R1 data audit, described in words:

- **Writing** (`logs.writing`) is the richest text source, but still thin: about a dozen entries over about six weeks, on about seven days, mostly short. Kinds include lesson answers, `recall`, `teachback`, `piece`, `workshop`, `walk`, `seal` and `reply`.
- **Reading** holds pages and sessions only, with very few sessions. There is no comprehension evidence unless he writes about what he read.
- **Workouts** hold sets with weight and reps, a few sessions a month. Objective and comparable.
- **Checks and skips** show follow-through on days he logs. Days with no logs are unknown, not missed.
- **Money** holds weekly blocks, free cash readings and balances. Enough to see behavior; reasons behind decisions are rarely written.
- **Reviews** (weekly reflection) and **pursuits sessions** (hobbies) are empty or nearly empty.
- **Kept** lines are few, and many are lines Cassius saved, not Donald.
- Opus stores no Cassius talk transcripts; Talk is a link out.

Conclusion: text is where quality can be judged directly, and there isn't much of it yet. Unrated is the honest starting state for most skills.

## 3. Skill list

### 3.1 Core skills (the grid)

Grid order, 3 columns like the RuneScape panel (four rows, the last with one tile):

| # | Skill | Scope in one line | Icon | Main feeds | Starting confidence |
|---|---|---|---|---|---|
| 1 | Writing | Saying something clearly, in order, in your own words, with precise word choice. | Quill | `writing` (all kinds), Growth answers, replies | **Can be rated at launch** (thin but real) |
| 2 | Reading | Understanding what an author actually says and means, and judging it. | Open book | reading sessions, reading answers, kept lines with his own note | Unrated until reading answers exist |
| 3 | Explaining | Making an idea clear and accurate for someone who doesn't know it. | Lantern | `teachback`, `piece`, `recall` answers | Unrated (few teach-backs; placement decides) |
| 4 | Reasoning | Building claims from reasons, weighing evidence, handling the other side; includes scientific reasoning. | Balance scale | lesson answers, debate/case/trial forms, science units | Unrated until enough reasoning answers |
| 5 | Scripture | Reading the Bible accurately in context and genre, and applying it honestly. | Scroll | Scripture units, Mark/Proverbs readings, answers | Unrated until enough Scripture answers |
| 6 | Recall | Remembering accurately after a delay, in your own words. | Hourglass | `recall` answers, Growth "Back again", `faded` marks | Unrated until enough delayed recalls |
| 7 | Reflection | Seeing honestly what worked and why, and changing the approach. | Mirror | weekly `reviews`, reflective answers | Unrated (reviews empty) |
| 8 | Follow-Through | Closing what you planned, on the days you engage. | Carpenter's square | `checks`, `skips`, planned vs logged workouts, prep, bills | **Possibly ratable at launch**, only if there are enough engaged days across 3+ weeks |
| 9 | Strength | Force across the main lifts, relative to bodyweight, balanced across movement patterns. | Barbell | `workouts`, `weights` | **Can be rated at launch** if main lifts are logged on 3+ sessions |
| 10 | Money Sense | Making and keeping sound money decisions: plan, bills, debt, surprises. | Coin stack | `money.weeks`, receipts, bills, debt trend, optional decision reasons | Unrated or provisional until decision reasons exist |

So 2 skills can honestly be rated today, 3 if Follow-Through has enough engaged days. Everything else shows "–". The placement pass at launch confirms this; it does not assume it.

### 3.2 Locked shelf (collapsed)

| Skill | Icon | Unlocks with (one optional capture) |
|---|---|---|
| Cooking | Chef's knife | One line after cooking: dish, recipe or not, how it turned out. |
| Archery | Bow and arrow | One tap card after a session: distance, arrows, score or group size (photo optional). |
| Dog Training | Paw | One tap card: cue, place, distraction level, successes out of tries. |
| Painting | Brush | One line plus optional photo: what you practiced (value, color, perspective). |
| Boxing | Glove | One line: rounds, drill focus, coach note if any. |
| Conditioning | Running shoe | One line or one tap: time, distance or effort. |

A locked skill moves to the grid when it has 3 pieces on 2+ days. Its XP joins Total XP when it is placed. Trade Craft (from Antigravity's list) is not included; it can be reconsidered later if Donald wants it.

### 3.3 Why these and not more

- **Vocabulary** is folded into Writing because word choice is already one of the 6+1 writing traits, and a separate tile would reward thesaurus swaps on very thin data.
- **Curation** is folded into Reading because most kept lines so far were saved by Cassius, and bare quotes don't show understanding. A kept line with his own note counts as Reading evidence.
- **Scientific Reasoning** is folded into Reasoning until science answers become common. Its tests (compared to what, mechanism, confounders, what would change your mind) are part of the Reasoning guide.
- **Cooking** (Meal Craft) mostly measured meal-plan compliance, not cooking skill, so it waits on the Locked shelf for real cooking notes.

## 4. Shared ladder

Every skill uses the same 7 bands and the same tier names, so a 40 in Writing and a 40 in Strength mean roughly the same thing. The spine crosses the Dreyfus stages with SOLO depth.

| Band | Tier | Spine | Dreyfus | SOLO |
|---|---|---|---|---|
| 1–10 | Novice | Starting | Novice | prestructural to unistructural |
| 11–25 | Apprentice | Basics in place | Advanced beginner | unistructural to multistructural |
| 26–40 | Journeyman | Reliable on familiar ground | Competent | multistructural |
| 41–55 | Adept | Connects and adapts | Proficient | relational |
| 56–70 | Expert | Handles hard or new cases | Proficient to expert | relational, strong |
| 71–85 | Master | Sees the structure, judges well | Expert | extended abstract |
| 86–99 | Grandmaster (92–98 shown as Halfway to Max, 99 as Maxed) | Original, teaches others, holds up under challenge | Mastery | extended abstract, sustained |

Each skill guide lists milestones at the band edges and at notable levels inside a band (for example 1, 5, 10, 15, 20, 25 ...), each with its RuneScape XP threshold, like a RuneScape skill guide.

## 5. The evaluation process (same for every skill)

This is the part Donald said matters most. Each skill plugs in its own evidence model (section 6).

1. **Gather.** Collect every piece dated since the last review: writing by kind, reading sessions and answers, kept lines with notes, recalls, reviews, checks and skips on engaged days, workouts, money weeks, and Growth context (prompt, form, unit, Cassius's mark).
2. **Tag.** Each piece gets: primary skill, optional secondary skill, task difficulty (easy, standard, hard, from the prompt and form), scaffold (**guided** if the prompt or lesson handed him the structure or wording; **independent** if he produced it himself; **closed-book** if from memory), dictated or typed, and date.
3. **Attribute.** One piece counts toward at most 2 skills: one primary and at most one secondary. A teach-back on a Scripture passage can count for Explaining and Scripture, not for five tiles.
4. **Quote.** For each piece the judge writes which band's observable evidence it matches, quoting the exact words or citing the exact numbers. No quote or number, no score.
5. **Anchor.** Before scoring, the judge re-reads two or three of his earlier pieces that set the current level and asks "better, same, or worse than what earned the current level?", not "is this good?".
6. **Decide.** Apply the move rules (section 8). Otherwise hold, with the reason.
7. **Check.** Drops, moves of 4+ levels and crossings into 71+ get Jarvis's separate adversarial second pass. 71+ crossings and disputes also go to Cassius.
8. **Record.** Write to `skills.json`: date, level before and after, signed XP change, evidence ids, and one plain sentence. A drop always gets its reason and one fix.

**Weighting.** Independent and closed-book pieces count fully. Guided pieces count as evidence but cannot by themselves carry a crossing into 56+. Difficulty is weighed: three easy prompts don't equal three hard ones.

## 6. Skill guides

Each guide below is what the skill's screen shows, plus the judging detail behind it. XP thresholds are the real RuneScape values at each band's first level.

### 6.1 Writing

**Scope.** Saying something clearly, in order, in your own words, with precise word choice. Vocabulary lives here as word choice.
**Framework.** 6+1 Trait Writing (ideas, organization, voice, word choice, sentence fluency, conventions); CEFR written production descriptors (A2 links simple ideas, B1 sequences them, B2 writes clear detailed text, C1 structures complex subjects with reasons, C2 writes complex text that flows); Orwell's plain-prose rules; SOLO depth. Sources: https://www.readwritethink.org/files/resources/lesson_images/lesson796/6plus1traits.PDF , https://www.cefrlevels.com/descriptors/writing
**Feeds.** All `writing` kinds, Growth answers, replies to Cassius.

| Band (XP at first level) | What the evidence looks like | Milestones shown in the guide |
|---|---|---|
| 1–10 Novice (0) | Fragments or a loose thought; the reader has to guess the point. | 1 First sentences · 5 One clear sentence that says what you mean · 10 A short answer with a beginning and an end |
| 11–25 Apprentice (1,358) | A clear topic, but rambling, filler, vague words. | 15 Says the point first · 20 Links ideas with because, so, but · 25 One point, in order, readable |
| 26–40 Journeyman (8,740) | One coherent point, basic order, minor clutter. | 30 Paragraphs that each do one job · 35 Everyday words chosen precisely · 40 Clear structure with a real close |
| 41–55 Adept (41,171) | Deliberate structure, trims repeats, precise nouns and verbs. | 45 Cuts words that don't serve the point · 50 Handles a harder purpose (persuade, compare) · 55 Anticipates the reader |
| 56–70 Expert (184,040) | Tight across several paragraphs, varied rhythm, good transitions, concrete examples. | 60 Voice that sounds like you · 65 Complex idea made clear · 70 Revises toward strength, not just correctness |
| 71–85 Master (814,445) | Crisp on complex topics, no padding, tone matched to reader. | 75 Controls tone for purpose · 80 Structure and style work together · 85 Sustained quality across purposes |
| 86–99 Grandmaster (3,597,792) | Writing that teaches or moves a reader, across many pieces and purposes. | 92 Halfway to Max · 99 Maxed: clear, precise, alive, every time |

**Grind to the next band.** Answer the prompt's actual question in your own words; put the point first; give the reason behind an opinion; cut one sentence that repeats.
**Action XP.** Writing or lesson answer +10 (primary Writing). Reply to Cassius or Get-to-know answer +5. Daily cap 40.
**Guards.** Length ignored; padding and thesaurus swaps earn nothing; dictated text not penalized for punctuation; agreeing with or echoing Cassius earns nothing.

### 6.2 Reading

**Scope.** Understanding what an author actually says and means, and judging it. Kept lines count only with his own note on why.
**Framework.** Mortimer Adler, *How to Read a Book* (elementary, inspectional, analytical, syntopical reading); PISA reading processes (locate, understand, evaluate and reflect); SOLO depth.
**Feeds.** Reading sessions (action XP only), reading answers, Growth reading and close-reading forms, kept lines with his own note.

| Band (XP) | What the evidence looks like | Milestones |
|---|---|---|
| 1–10 Novice (0) | Logs pages; can't yet say what a passage said. | 1 Pages logged · 5 Names the topic · 10 Says roughly what a passage was about |
| 11–25 Apprentice (1,358) | Retells events in order; misses or blurs the main claim. | 15 Retells the main point in your own words · 20 Separates the author's claim from your opinion · 25 Accurate retelling |
| 26–40 Journeyman (8,740) | Inspectional grasp: topic, kind of book, main question, accurate chapter summary. | 30 Names the key idea and one support · 35 Names key terms as the author uses them · 40 Tracks claims and their reasons |
| 41–55 Adept (41,171) | Analytical basics: explains how parts connect and why the author says it. | 45 Explains the author's reasons · 50 Outlines the argument · 55 Says what must be true for the author to be right |
| 56–70 Expert (184,040) | Evaluates: agrees or disagrees with reasons, notices assumptions. | 60 Finds an unspoken assumption · 65 Points out a weak link without strawmanning · 70 Remembers the core argument weeks later |
| 71–85 Master (814,445) | Critical dialogue across books; applies ideas precisely to his own life. | 75 Compares two authors on one question · 80 Weighs them fairly · 85 Applies an idea precisely |
| 86–99 Grandmaster (3,597,792) | Syntopical reading: integrates and judges several authors on one question. | 92 Halfway to Max · 99 Maxed |

**Grind.** After reading, answer one optional question in a line or two, from memory: "What was the author's main point, and why?" Later: "Where do you disagree?"
**Action XP.** Reading session +1 per page, max 15 a day. Reading answer +10. Kept line with his own note +5. Book finished +25 once.
**Guards.** Pages never raise the level by themselves. Closed-book answers weigh more. A bare quote is not evidence.
**Capture that helps.** Optional one-line reading reply after a session.

### 6.3 Explaining

**Scope.** Making an idea clear and accurate for someone who doesn't know it.
**Framework.** Feynman technique and self-explanation; Bloom revised (understand, apply, create); Growth rule that a unit turns solid only when explained start to finish.
**Feeds.** `teachback`, `piece`, `recall` answers ("Explain it as if to someone who wasn't there").

| Band (XP) | What the evidence looks like | Milestones |
|---|---|---|
| 1–10 Novice (0) | Repeats a phrase from the lesson; stalls on "what does that mean?" | 1 Repeats terms · 5 Gives one correct piece · 10 Rough gist |
| 11–25 Apprentice (1,358) | Rough gist with hidden leaps or hand-waving. | 15 Main pieces in order · 20 Less borrowed wording · 25 Plain explanation of a familiar idea |
| 26–40 Journeyman (8,740) | Covers the main pieces in order, some borrowed wording. | 30 Accurate short steps · 35 Fewer jargon hideouts · 40 Own words, start to finish |
| 41–55 Adept (41,171) | Own words, start to finish, with an example or analogy that maps. | 45 Example that fits · 50 Handles one "why?" follow-up · 55 Simple enough for someone new |
| 56–70 Expert (184,040) | Tailored to the listener; says why it matters; flags where an analogy breaks. | 60 Names why it matters · 65 Flags limits of the analogy · 70 Clear in a few sentences and expandable |
| 71–85 Master (814,445) | Handles "what if" follow-ups; connects to other ideas. | 75 Answers curveballs · 80 Connects across subjects · 85 Finds the core fast |
| 86–99 Grandmaster (3,597,792) | Teaches clearly, finds the core in a line or two, corrects misunderstandings. | 92 Halfway to Max · 99 Maxed |

**Grind.** Teach-backs and "explain it again" answers, from memory, with one example.
**Action XP.** Teach-back or piece +15. Recall answer +5 as secondary when Explaining is secondary.
**Guards.** Borrowed lesson wording lowers that piece. Accuracy beats smoothness. From-memory answers weigh more.

### 6.4 Reasoning

**Scope.** Building claims from reasons, weighing evidence, handling the other side. Includes scientific reasoning: compared to what, mechanism, confounders, what would change your mind.
**Framework.** Toulmin model (claim, grounds, warrant, backing, qualifier, rebuttal); Paul-Elder standards (clarity, accuracy, relevance, depth, breadth, logic, fairness); Rapoport's rules as popularized by Dennett (restate the other view so its holder agrees, list points of agreement, mention what you learned, then rebut); NGSS science practices for evidence and models.
**Feeds.** Lesson answers, debate, case and trial forms, science units.

| Band (XP) | What the evidence looks like | Milestones |
|---|---|---|
| 1–10 Novice (0) | States a view with no reason. | 1 Opinion stated · 5 A reason given · 10 Reason loosely tied to the claim |
| 11–25 Apprentice (1,358) | A reason, loosely linked; common fallacies slip in. | 15 Claim plus a relevant reason · 20 Spots a fallacy when pointed out · 25 Reasons that support the claim |
| 26–40 Journeyman (8,740) | Claim plus relevant reasons or evidence. | 30 Asks "compared to what?" · 35 Links reasons to the claim explicitly · 40 Spots a weak reason |
| 41–55 Adept (41,171) | States the warrant; qualifies claims; avoids common fallacies unprompted. | 45 Says why the evidence supports the claim · 50 Uses qualifiers honestly · 55 Considers the other side |
| 56–70 Expert (184,040) | Steelmans the opposing view, then answers the strongest version. | 60 Fair restatement of the other side · 65 Names the crux · 70 Weighs evidence quality |
| 71–85 Master (814,445) | Qualifies, weighs evidence, finds assumptions, holds up under pushback. | 75 Concedes weak points cleanly · 80 Says what would change his mind · 85 Updates when shown wrong |
| 86–99 Grandmaster (3,597,792) | Builds and tests arguments fairly, including against his own view. | 92 Halfway to Max · 99 Maxed |

**Grind.** Give the reason behind the claim; say why the reason supports it; state the other side fairly before answering it.
**Action XP.** Reasoning answer +10. Science answer +10.
**Guards.** Confident tone is not a good argument. Science buzzwords count only when applied correctly. Fairness to the other side is credited.

### 6.5 Scripture

**Scope.** Reading the Bible accurately in context and genre, and applying it honestly. Judged on understanding and honest application, never on belief or devotion.
**Framework.** Inductive study (observation, interpretation, application); grammatical-historical reading; genre awareness (narrative, proverb, poetry, epistle, prophecy), as in Fee and Stuart, *How to Read the Bible for All Its Worth*.
**Feeds.** Scripture units in Growth, Mark and Proverbs reading, answers and replies about passages.

| Band (XP) | What the evidence looks like | Milestones |
|---|---|---|
| 1–10 Novice (0) | Quotes or names a verse without saying what it means. | 1 Verse named · 5 Retells a passage · 10 Says what it means in general terms |
| 11–25 Apprentice (1,358) | Retells accurately at surface level; misses genre cues (a proverb read as a guarantee). | 15 Retells in context of the chapter · 20 Notices who is speaking · 25 Observes repeated words and context |
| 26–40 Journeyman (8,740) | Says what it says and what it means, mostly accurately, reading the unit in sequence. | 30 What it says vs what it means · 35 Notices genre · 40 Reads in context: who, when, before and after |
| 41–55 Adept (41,171) | Respects genre and setting; separates what it meant then from how it applies now; applies concretely. | 45 Concrete application · 50 Distinguishes meaning then and now · 55 Connects passages |
| 56–70 Expert (184,040) | Connects passages and books, notices differences, holds tensions without flattening. | 60 Traces a theme across books · 65 Handles a hard passage carefully · 70 Notes where faithful readers differ |
| 71–85 Master (814,445) | Handles tough interpretive questions humbly, noting alternative faithful readings. | 75 Weighs interpretations · 80 Names textual limits · 85 Applies with depth across books |
| 86–99 Grandmaster (3,597,792) | Interprets carefully across books and applies with depth and honesty, without proof-texting. | 92 Halfway to Max · 99 Maxed |

**Grind.** For a passage: what it says, what it means, what it asks of me, and what comes before and after it.
**Action XP.** Scripture answer +10. Optional Scripture note +5.
**Guards.** Piety or length is not evidence. Proof-texting and reversing context count against. Cassius is asked on 71+ crossings.

### 6.6 Recall

**Scope.** Remembering accurately after a delay, in your own words.
**Framework.** Retrieval practice and the spacing effect (Roediger and Karpicke, 2006, on testing improving long-term retention; Cepeda et al., 2006, on distributed practice). The delay since learning is part of the score.
**Feeds.** `recall` answers, Growth "Back again", `faded` marks on the map.

| Band (XP) | What the evidence looks like | Milestones |
|---|---|---|
| 1–10 Novice (0) | Can't recall, or recalls only the topic. | 1 Topic recalled · 5 One point recalled · 10 One point after a few days |
| 11–25 Apprentice (1,358) | Recalls one point. | 15 Main points after a day or two · 20 Main points after several days · 25 Main points after a few days, in order |
| 26–40 Journeyman (8,740) | Recalls the main points after a few days. | 30 Own words · 35 Accurate after a week · 40 Accurate after a week or more |
| 41–55 Adept (41,171) | Recalls accurately after a week or more, in his own words. | 45 Adds the supporting detail · 50 Uses the idea later · 55 Recalls and uses it without being asked |
| 56–70 Expert (184,040) | Recalls and uses the idea later without being asked. | 60 Recalls across weeks · 65 Links recalled ideas · 70 Recalls across subjects |
| 71–85 Master (814,445) | Recalls across subjects and links them. | 75 Long gaps, still accurate · 80 Recall used in new answers · 85 Stable long-term recall |
| 86–99 Grandmaster (3,597,792) | Long-term recall that stays accurate and gets used. | 92 Halfway to Max · 99 Maxed |

**Grind.** Answer "Back again" from memory before looking; explain it again a week later.
**Action XP.** Recall answer +10.
**Guards.** Same-day recall counts less. A `faded` mark is evidence, not a penalty by itself.

### 6.7 Reflection

**Scope.** Seeing honestly what worked and why, and changing the approach.
**Framework.** Zimmerman's self-regulated learning cycle (forethought, performance, self-reflection); Argyris and Schön, double-loop learning (fixing the action vs questioning the assumption behind it).
**Feeds.** Weekly `reviews` (`worked`, `slipped`, `change`), reflective answers.

| Band (XP) | What the evidence looks like | Milestones |
|---|---|---|
| 1–10 Novice (0) | Says good or bad with no detail. | 1 A verdict · 5 Names something that happened · 10 Names what happened |
| 11–25 Apprentice (1,358) | Names what happened. | 15 Names what worked · 20 Names what slipped · 25 Names both |
| 26–40 Journeyman (8,740) | Names what worked and what slipped. | 30 Gives a reason · 35 Names a real trigger · 40 Says why, and picks one change |
| 41–55 Adept (41,171) | Specific cause, one concrete change. | 45 Change is specific · 50 Checks whether last change worked · 55 Checks and adjusts |
| 56–70 Expert (184,040) | Checks whether last week's change worked; questions the assumption behind repeated misses. | 60 Notices a repeated pattern · 65 Retires an approach that isn't working · 70 Sees patterns across weeks |
| 71–85 Master (814,445) | Sees patterns across weeks and adjusts the plan, not just effort. | 75 Spots drift early · 80 Calibrated about his own blind spots · 85 Adjusts systems |
| 86–99 Grandmaster (3,597,792) | Honest, specific self-assessment that reliably leads to better choices. | 92 Halfway to Max · 99 Maxed |

**Grind.** Weekly review: what worked, what slipped, why, and one change. Next week, say whether it worked.
**Action XP.** Weekly review +15. Reflective answer +10.
**Guards.** Harshness is not honesty ("I'm lazy" is not a diagnosis). Specific cause plus a testable change is credited.

### 6.8 Follow-Through

**Scope.** Closing what you planned, on the days you engage. Never streaks, never restart speed.
**Framework.** Gollwitzer's implementation intentions (specific cue and action plans); Barkley's view of ADHD as a performance problem helped by externalized structure.
**Feeds.** `checks`, `skips`, planned vs logged workouts, prep, bills. Only engaged days count; a day with no Opus activity is unknown.

| Band (XP) | What the evidence looks like | Milestones |
|---|---|---|
| 1–10 Novice (0) | Starts things, rarely finishes planned items on engaged days. | 1 Starts · 5 Finishes an easy anchor · 10 Finishes some planned items |
| 11–25 Apprentice (1,358) | Finishes urgent or easy anchors; harder items drop. | 15 Core daily items sometimes closed · 20 Core items often closed · 25 Core items usually closed on engaged days |
| 26–40 Journeyman (8,740) | Usually finishes the core daily items on engaged days. | 30 Plans ahead sometimes · 35 Plans fit the work week · 40 Plans ahead and keeps the plan on most engaged days |
| 41–55 Adept (41,171) | Sizes plans realistically and finishes what was chosen. | 45 Fewer over-planned days · 50 Closes across more than one area · 55 Reliable across areas on engaged weeks |
| 56–70 Expert (184,040) | Reliable across competing areas (training, reading, bills, home) on engaged weeks. | 60 Balances areas · 65 Shrinks scope early on hard weeks · 70 Adjusts plans to hard weeks and still follows through |
| 71–85 Master (814,445) | Keeps long commitments moving without burnout. | 75 Long commitments kept · 80 Rest built in · 85 Steady across seasons |
| 86–99 Grandmaster (3,597,792) | Word and plan match closely even under heavy load. | 92 Halfway to Max · 99 Maxed |

**Grind.** Pick fewer, right-sized items and close them on the days you open Opus.
**Action XP.** Daily check item done +2, up to the 40 daily cap. Planned workout logged +10.
**Guards.** Days with no logs are unknown, not missed. Trivial checks added to inflate the close rate don't count. Restart speed is never judged. **Placement needs** at least 10 engaged days across 3+ weeks.

### 6.9 Strength

**Scope.** Force across the main lifts, relative to bodyweight, balanced across squat, hinge, push and pull.
**Framework.** Bodyweight-relative strength standards (Symmetric Strength's bands from untrained to world class, by lift and bodyweight); Epley estimated 1RM, already used by Opus; NSCA progressive overload. Source: https://symmetricstrength.com/standards
**Feeds.** `workouts` sets with weight and reps, `weights`.

Bands are aligned to the shared ladder: intermediate lifting sits in the middle, and advanced sits high.

| Band (XP) | What the evidence looks like | Milestones |
|---|---|---|
| 1–10 Novice (0) | Untrained range; first sessions, loads still settling. | 1 First logged lifts · 5 Main patterns logged · 10 Baseline on main lifts |
| 11–25 Apprentice (1,358) | Beginner range; steady logging of reps and load. | 15 Regular progression · 20 All four patterns trained · 25 Beginner to novice range |
| 26–40 Journeyman (8,740) | Around novice range on main lifts; reliable tracking. | 30 Gains continue · 35 Balanced patterns · 40 Solid novice range across patterns |
| 41–55 Adept (41,171) | Around intermediate on most main lifts, no badly neglected pattern. | 45 Intermediate on some lifts · 50 Intermediate on most · 55 Intermediate across patterns |
| 56–70 Expert (184,040) | Around proficient, strong relative to bodyweight, plateaus broken with a plan. | 60 Proficient on some lifts · 65 Proficient on most · 70 Proficient across patterns |
| 71–85 Master (814,445) | Advanced, balanced, sustained across months. | 75 Advanced on some lifts · 80 Advanced on most · 85 Advanced and balanced |
| 86–99 Grandmaster (3,597,792) | Elite and above, balanced, sustained. | 92 Halfway to Max · 99 Maxed |

**Grind.** Log working sets with weight and reps; train all four patterns; progress gradually.
**Action XP.** Workout logged +10. Daily cap 40.
**Guards.** Only sets with weight and reps count. One lucky PR doesn't move it. Bodyweight changes are accounted for. Noted sloppy form or partial range is discounted. One strong lift can't carry untrained patterns. Tagged illness or deloads are excluded. **Move needs** the new level on 3+ sessions across 2+ dates.

### 6.10 Money Sense

**Scope.** Making and keeping sound money decisions: planning, bills, debt order, handling surprises. Judged on decisions and behavior, never on income or balances alone.
**Framework.** CFPB financial well-being: control over day-to-day finances, capacity to absorb a shock, being on track for goals, freedom to make choices. Source: https://www.consumerfinance.gov/data-research/research-reports/financial-well-being-scale/
**Feeds.** `money.weeks`, receipts, bills, debt trend, optional one-line decision reasons.

| Band (XP) | What the evidence looks like | Milestones |
|---|---|---|
| 1–10 Novice (0) | No plan visible; decisions made in the moment. | 1 Money logged · 5 Bills known · 10 Knows bills and due dates |
| 11–25 Apprentice (1,358) | Knows bills and due dates; some planning. | 15 Tracks some weeks · 20 Separates everyday spending from one-offs · 25 Plans the week |
| 26–40 Journeyman (8,740) | Plans the week; bills paid on time; held-back bills set aside. | 30 Bills on time most weeks · 35 Stays within planned spending · 40 Debt payments follow a plan |
| 41–55 Adept (41,171) | Plans debt payoff in a sensible order and sticks to it. | 45 Debt order kept · 50 Adjusts when a one-off hits · 55 Handles routine surprises without breaking the plan |
| 56–70 Expert (184,040) | Absorbs surprises without breaking the plan; adjusts ahead of time. | 60 Proactive adjustments · 65 Sustained debt progress · 70 Explains trade-offs |
| 71–85 Master (814,445) | Makes trade-offs deliberately and explains why; low-friction system. | 75 Few avoidable fees or impulse drifts · 80 Clear trade-off reasoning · 85 Durable system |
| 86–99 Grandmaster (3,597,792) | Long-range planning that holds up over months and through income changes. | 92 Halfway to Max · 99 Maxed |

**Grind.** Record the money week; add one optional line on why a bigger money decision was made.
**Action XP.** Money week recorded +10. Decision reason +5.
**Guards.** Windfalls and refunds earn no skill credit. Repeatedly labeling impulse buys as one-offs counts against. Never lowered because income or a bill changed. **Placement needs** 4+ recorded weeks; written reasons move it out of provisional.

### 6.11 Locked skills (guides shown greyed on the shelf)

Each uses the same 7 bands and tier names. Action XP for a hobby session: +5, plus 1 per 5 minutes, max 15.

- **Cooking.** Framework: Dreyfus model, which uses cooking as its example (novices follow recipes step by step; experts adjust to ingredients and taste). 1–10 follows a recipe with help · 11–25 follows recipes alone · 26–40 basic knife, heat and seasoning control · 41–55 adjusts seasoning by taste · 56–70 cooks from staples without a recipe · 71–85 builds new meals and fixes mistakes mid-cook · 86–99 cooks flexibly and well, and can teach it. Capture: dish, recipe or not, how it turned out. Down: repeated results he rates worse on dishes he used to do well.
- **Archery.** Framework: World Archery target scoring (10 rings, 10 in the center down to 1); form before score for a beginner (stance, bow-hand grip, anchor, release, follow-through). 1–10 safe handling and stance · 11–25 consistent stance and grip · 26–40 repeatable anchor · 41–55 grouping at short range · 56–70 tighter groups and a repeatable shot process · 71–85 consistent scores at longer distances · 86–99 high scores under pressure. Capture: distance, arrows, score or group. Score without distance is meaningless.
- **Dog Training.** Framework: AKC Canine Good Citizen test items (friendly stranger, polite petting, loose-lead walking, walking through a crowd, sit and down stay, coming when called, reaction to another dog, reaction to distraction, supervised separation). 1–10 few cues · 11–25 basic cues at home · 26–40 sit, down, stay reliable at home · 41–55 loose-lead walking · 56–70 reliable around distractions and other dogs · 71–85 CGC-level manners in public · 86–99 reliable in hard situations, and Donald teaches new cues well. Capture: cue, place, distraction, successes out of tries.
- **Painting.** Framework: Dreyfus stages applied to the craft basics taught in landscape painting (value, edges, color mixing, perspective, composition). 1–10 first studies · 11–25 basic shapes and values · 26–40 controlled values · 41–55 color mixing that matches what he sees · 56–70 perspective and composition planned · 71–85 mood and light handled on purpose · 86–99 finished landscapes with a personal style. Capture: one line on what he practiced, optional photo.
- **Boxing.** Framework: fundamentals before combinations (stance, guard, footwork, jab, cross, defense), judged on coached or noted form. 1–10 stance and guard · 11–25 jab and cross with form · 26–40 footwork · 41–55 basic defense · 56–70 combinations with defense · 71–85 coached sparring basics · 86–99 skilled, controlled boxing. Capture: rounds, drill focus, coach note.
- **Conditioning.** Framework: aerobic base built by consistent, mostly easy work, with effort tracked by time, distance or perceived effort. 1–10 starts · 11–25 short sessions done regularly · 26–40 steady easy sessions · 41–55 longer or faster at the same effort · 56–70 planned mix of easy and hard · 71–85 strong sustained capacity · 86–99 high, sustained conditioning. Capture: time, distance or effort. Never judged from gaps.

## 7. XP system

### 7.1 The table

Real RuneScape table, capped at 99:

XP(L) = floor(1/4 × Σ from l = 1 to L−1 of floor(l + 300 × 2^(l/7)))

| Level | XP | 10 × XP (Total level) |
|---:|---:|---:|
| 1 | 0 | 0 |
| 2 | 83 | 830 |
| 10 | 1,154 | 11,540 |
| 11 | 1,358 | 13,580 |
| 25 | 7,842 | 78,420 |
| 26 | 8,740 | 87,400 |
| 40 | 37,224 | 372,240 |
| 41 | 41,171 | 411,710 |
| 50 | 101,333 | 1,013,330 |
| 55 | 166,636 | 1,666,360 |
| 56 | 184,040 | 1,840,400 |
| 70 | 737,627 | 7,376,270 |
| 71 | 814,445 | 8,144,450 |
| 85 | 3,258,594 | 32,585,940 |
| 86 | 3,597,792 | 35,977,920 |
| 92 | 6,517,253 | 65,172,530 |
| 99 | 13,034,431 | 130,344,310 |

Level 92 is 6,517,253, which is 0.500003 of level 99's 13,034,431: nearly half, the RuneScape "halfway to max" landmark. Source: https://oldschool.runescape.wiki/w/Experience

Why the real table: Donald asked for RuneScape; early levels come quickly and later ones are a long grind, which matches honest mastery; and the numbers are checkable.

### 7.2 One ledger per skill

Each skill stores one XP number. **Its level is always the level of that XP on the table.** Nothing overrides it.

**Action XP**
- 5–15 per action (tables in each guide). Never more than 15 for one action, except the one-time +25 for finishing a book.
- At most 40 per skill per day. Extra logs still save; they just earn no more XP that day.
- Always adds. Editing or re-saving the same entry earns nothing twice.
- Scale check, computed from the table: 15 XP a day for a year reaches level 21; the full 40 a day every day for a year reaches level 30, after 3 years level 41, after 5 years level 46. Volume alone stays in the lower bands for years, and the ceiling below stops it from going further.

**The ceiling: one level above the last judged level.**
- Let J be the last judged level. Action XP can raise the shown level up to J + 1.
- Action XP that would push past the top of level J + 1 is **banked**. The guide shows "Banked XP: N, released when a review raises your judged level."
- When a review raises J, banked XP is released into the ledger, again up to one level above the new J.
- Before placement, a skill is unrated and shows "–". Action XP earned while unrated is kept and applied at placement, within the same ceiling.

**Review XP**
- A review sets a judged level J from the evidence.
- If the evidence supports a higher level, the review raises J and moves XP up to at least the start of J (signed positive change), then releases banked XP.
- If the review holds, action XP already earned stays; a hold never removes XP.
- If the evidence shows weaker work and the drop rules are met, the review lowers J and removes XP down to the range of the new J (signed negative change). Action XP never causes a drop.
- Step size: normally 1–3 levels per review. A move of more than 5 levels needs evidence across two reviews in a row; the rest applies at the next review and the log says so.
- Stored XP never goes below 0, so the level never goes below 1.

**Negative XP, visible.** Every review change is logged with its sign. The guide's history shows lines like "−1,495 XP · review · reason". A running signed total of review changes is shown in the history, so Donald can see negative XP even though stored XP is floored at 0.

**Placement.** On first placement (3 pieces on 2+ days), the ledger is set to the XP of the placed level, logged as "Initial placement", kept separate from earned growth.

**Plain words for the guide.** "Everything you do earns a little XP. Once a week I look at the work itself and move your XP to match how good it really is. If it moves down, I tell you why."

### 7.3 Total level and tiers

- **Total XP** = the sum of stored XP across all placed skills, including unlocked skills once placed.
- **Total level** = the level whose threshold on 10 × the RuneScape table is reached by Total XP. Range 1–99. Max 130,344,310.
- Why 10×: it is fixed to the 10 core skills, so placing or unlocking a new skill adds XP and never lowers the Total level. An average-style total can drop when a new skill is placed low, which would punish starting something new.
- Unrated skills add nothing, and the header says how many skills are rated, so a low Total isn't mistaken for low skill.
- **Header:** Total level, tier name, Total XP, and as a small secondary number the sum of rated levels (RuneScape's total level).
- Total level can drop when a review lowers a skill; the Sunday summary line says why.

| Total level | Tier |
|---|---|
| 1–10 | Novice |
| 11–25 | Apprentice |
| 26–40 | Journeyman |
| 41–55 | Adept |
| 56–70 | Expert |
| 71–85 | Master |
| 86–91 | Grandmaster |
| 92–98 | Halfway to Max |
| 99 | Maxed |

Each skill shows the same tier name for its own level.

## 8. Judging rules

**Placement.** A skill shows "–" until it has 3 pieces of evidence on at least 2 days (Follow-Through: 10+ engaged days across 3+ weeks; Strength: 3+ sessions; Money Sense: 4+ recorded weeks).

**Move up.** 3 pieces on at least 2 days that match the next band, at least one at standard difficulty or harder. No minimum word count. One great answer is noted as "best so far" but doesn't move the level alone.

**Move down.** 3 pieces on at least 2 days below the current band, and the drop must show in the work itself: vaguer, less accurate, weaker structure, worse form, worse decisions. Fewer entries never counts. Every drop has a dated plain reason quoting the evidence, and one one-line fix. No catch-up lists, no character judgments.

**Stricter at 56+.** Crossing into 56 or higher needs at least one hard, closed-book, delayed-recall or steelman piece, and guided answers alone can't carry it. Crossing into 71+ also gets the adversarial second pass and Cassius.

**Silence.** A quiet stretch never lowers a level. Reviews skip skills with no new evidence.

**Comeback grace.** After a gap of 3 weeks or more, the first pieces back can't lower a level. Both reviews proposed the first 2 pieces; this design uses 2.

**Evidence quality.**
- Quote rule: no quote or number, no score.
- No credit for agreeing with or echoing Cassius, Jarvis or the prompt.
- No credit for padding; length is not quality.
- Dictated text is not penalized for punctuation.
- Hurried one-line mobile replies don't count as drops.
- Compare against his own earlier work at the current level.

**Checks.**
- Jarvis runs a separate adversarial second pass, in a fresh context, arguing the case against the change, on every drop, every move of 4+ levels, and every crossing into 71+.
- Cassius is asked only on a dispute or a 71+ crossing.
- Donald gets a dispute button on every history line. A disputed change is re-judged and the result is logged.

**Cadence.** Weekly, only for skills with new evidence. One Sunday summary line at the top of Skills, for example "2 up · 1 down · 7 held". Details live inside each skill.

**Ground truth.** Where possible, judge against things outside chat: delayed cold recall, logged lifts and bodyweight, recorded money weeks.

## 9. Data model

`skills.json` lives in private opus-data. Only the judge (Jarvis) writes it. The app reads it. It never writes to `logs.json`, and nothing skill-related goes in the public repo.

```
{
  "version": 1,
  "updated": "YYYY-MM-DD",
  "skills": {
    "writing": {
      "status": "rated" | "unrated" | "locked",
      "storedXp": 0,
      "bankedXp": 0,
      "judgedLevel": null,
      "placedOn": null,
      "reviewNetXp": 0,
      "anchors": ["evidence ids that set the current level"],
      "history": [
        { "date": "YYYY-MM-DD", "type": "placement" | "action" | "review" | "release" | "dispute",
          "xp": 0, "levelBefore": null, "levelAfter": null,
          "evidence": ["ids"], "reason": "", "fix": "", "checked": "" }
      ]
    }
  },
  "evidence": [
    { "id": "", "date": "YYYY-MM-DD", "source": "writing", "primary": "writing", "secondary": null,
      "scaffold": "guided" | "independent" | "closed-book", "difficulty": "easy" | "standard" | "hard",
      "dictated": false, "quote": "" }
  ],
  "disputes": [ { "id": "", "historyId": "", "date": "", "note": "", "result": "" } ],
  "summary": { "weekOf": "", "up": 0, "down": 0, "held": 0 }
}
```

**Action XP without phone writes.** Because only the judge writes `skills.json`, action XP is computed by the judge from the existing logs. To show XP the day it is earned, the app may compute pending action XP on the device from logs since `updated`, using the same table and caps, and display it as pending. The judge reconciles it at the next write. The phone never writes `skills.json`.

**Disputes.** The dispute button records Donald's dispute. If the app can't write `skills.json`, the dispute is saved as a normal note in his existing data that the judge reads on the next review; the build decides which, without touching `logs.json` from the judge side.

## 10. Screens

**Skills tab (last in the bar).**
- Grid of 10 tiles, 2 columns, each with icon, name and level (or "–").
- A small up or down mark on a tile that moved this week, calm colors, no alarm styling.
- One Sunday summary line at the top when a review ran.
- Collapsed "Locked" shelf below the grid.
- Bottom bar: Total level, tier, Total XP, progress to the next Total level, and the sum of rated levels in small text.

**Skill guide (tap a tile).**
1. Header: icon, name, level / 99, tier, XP, bar to next level, banked XP if any.
2. Why this level: two or three plain lines from the latest review, with one quote of his.
3. What to grind now: one or two concrete things for the next band.
4. Milestone guide: every milestone from 1 to 99 grouped in the 7 bands, with XP thresholds, what the evidence looks like, current level highlighted.
5. History: every change, newest first, with date, signed XP, level change and reason; drops include the fix. Dispute button on each review line.
6. Action XP: what earns XP for this skill and the daily cap, folded.
7. How it's judged: the framework in a short paragraph, folded.

## 11. Money into Today

- The Free cash card on Today (`js/tabs/today.js`, the "Free cash" label) becomes a **Money** card. It keeps the free cash figure and payday line, and tapping it opens the full Money view.
- The Money view is the current Money tab content unchanged (`js/tabs/money.js`).
- The Money tab leaves the bar. Old links or routes to Money open the Money view from Today.
- Saved tab order (`settings.tabs`, default `['today', 'food', 'train', 'money', 'pursuits', 'growth']`): remove `money`, the same migration style 1.57.0 used to map `home` to `pursuits`. Append `skills` if missing.
- No money data changes.
- Tab bar after: Today, Food, Body, Pursuits, Growth, Skills.

## 12. Cleanup

- Remove the 1.57.0 completion moments (`ui.complete` calls across tabs) and the "Done today" pill on Today.
- Keep the stored `completions` record in place, unused. It is not deleted, because deleting data needs Donald's yes.
- Keep Pursuits and reading progress exactly as they are.
- Skills is the only game layer.

## 13. Day-one launch

1. One quiet placement pass over existing logs before he opens the tab. No popups, no burst of XP alerts.
2. Writing and Strength show their placed levels if the evidence meets placement; Follow-Through too if it has enough engaged days. Everything else shows "–".
3. The Locked shelf is collapsed.
4. Total level is computed from placed skills only, and the header says how many skills are rated.
5. Each unrated guide says what would let it be rated, in one line (for example Reading: "Answer one question about what you read").
6. No sample or placeholder levels anywhere.

## 14. Build plan (after Donald's OK)

1. Cleanup: remove completion moments and the "Done today" pill; keep `completions` data unused.
2. Money: Free cash card becomes Money card opening the Money view; remove Money from the bar; remap saved tab order; route old Money links.
3. Skills tab shell: grid, icons, Locked shelf, Total bar, reading `skills.json`.
4. Skill guide screen with milestones, history and dispute button.
5. Judge: placement pass, weekly review, XP rules, `skills.json` writes, Sunday summary line.
6. Optional captures for Locked skills and the optional reading reply, one at a time, only if Donald wants them.

Each step is tested on a preview before Donald decides on release. Nothing merges without his yes.

## 15. Open questions and risks

1. **Thin evidence.** Most skills start unrated, and ratings will move slowly. Mitigation: honest "–", one-line hints, optional captures.
2. **Judge drift or flattery.** Mitigation: quote rule, anchors from his own work, adversarial second pass, Cassius on disputes and 71+, dispute button.
3. **Drops discouraging him.** Mitigation: silence never lowers, comeback grace, one-line fix, calm styling, details inside the skill.
4. **Ceiling surprise.** The one-level ceiling limits how far actions alone carry a level. It should be explained to Donald in one line when the design is shown.
5. **Pending action XP.** Showing same-day XP depends on the app computing it from logs without writing `skills.json`. If that's awkward, XP updates at the weekly review instead.
