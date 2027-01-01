# Skills R1: Jarvis independent draft (Opus Skills tab)

Dec 31, 2026. Design only. Nothing here is built. This draft was written without seeing Antigravity's draft. It answers `docs/skills-2027/R1-brief.md`. No personal numbers are included, because the repo is public.

## 0. The idea in one paragraph

RuneScape XP measures **time spent**. Donald asked for something different: an **honest read of how good he actually is**, which can go down. So this design keeps the two apart inside each skill and joins them only at the end. Each skill has a **rating** from 1 to 99. The rating is Jarvis's judged level, and it moves only when the evidence justifies it. Each skill also has an **XP ledger**. Small action XP fills a bar inside the current level, and evaluation XP moves the rating itself. The level shown on the tile is always the rating, so grinding easy actions can never buy a level. What it buys is visible effort toward the next judgment. Total XP adds up every skill's ledger and gets its own levels and named tiers.

Why this way: if action XP alone could raise a level, the fastest way to level Writing would be to write a lot of weak text. That is the opposite of "honestly so I can see progress." RuneScape can reward repetition because the game checks the action itself (you either cut the tree or you don't). Opus can't check the quality of a paragraph by counting it.

## 1. What Opus actually holds today (data audit, read-only)

I read the 1.57.0 code (`js/core.js` `blankData()`, the tab files, `GUIDE.md`) and the synced logs through the read-only Opus reader. I changed nothing. Richness is described in words on purpose.

| Source | What it holds | How rich for judging skill | How often written |
|---|---|---|---|
| logs `writing` | `{date, text, words, sentences, prompt, kind, unit?, on?}`. Kinds: practice (no kind), `lesson`, `recall`, `teachback`, `piece`, `walk`, `workshop`, `seal`, `reply` (under a Cassius note, a Ledger entry, or a Get-to-know question `gtk:`) | **The richest text source, but still thin.** About a dozen entries over six weeks, on about seven days, mostly short answers. Several kinds exist, which helps, because recall and teach-back test explaining and lesson answers test reasoning. | A few times a week at best, with long gaps |
| logs `reading` | Per book: page, chapter, done, and `sessions` (`{date, pages, fromPage, toPage, chapter}`, last 40) | Pages and pace only. **No comprehension evidence.** | Just started |
| logs `readingBooks`, `pursuits` | His own books. Hobby cards with `sessions` `{date, minutes, note}` (last 60) for recurve bow, cooking, Training Cooper, painting, boxing | Session notes are free text, so they can carry evidence, but none are logged yet | Not yet |
| logs `kept` | Commonplace: kept Lamps and lines copied from books | Shows what he values. Weak evidence of understanding unless he adds why he kept it | Occasional |
| logs `glimpses` | One-line moments | None yet | Rare |
| logs `reviews` | Weekly review `{worked, slipped, change}` | Reflection quality, but none saved yet | Weekly when used |
| logs `checks` | Daily ticks of routine items, home jobs, lessons, and the Mind · Spirit · Body daily check | Shows follow-through **on days he logs**. Absence can't be read as failure | On logged days, under half the days so far |
| logs `workouts` | Sessions with sets `{ex, weight, reps, pr}`, warmups, notes | Objective and comparable over time. Moderate volume | A few sessions a month |
| logs `weights` | Weigh-ins | Outcome, not skill. Not used for ratings | Frequent |
| logs `eaten`, `groceries`, `prep`, `receipts` | Food eaten vs plan, shopping, prep, receipts | Weak for skill. Could support a cooking or planning skill later | Irregular |
| logs `money.weeks`, `money.cash`, `money.balances` | Weekly money blocks, free cash readings, debt balances | Outcomes and behavior. Enough to judge money **decisions** only if the reasoning is written down | Weekly |
| logs `supps`, `pets`, `ledger` | Supplements taken, pet care, retired nightly virtue marks | Thin. `pets` is empty | Irregular |
| logs `remember` | Notes, plans, dates | Not skill evidence | Rare |
| growth.json | Sittings (forms: Close reading, Question, Case, Trial, Debate, Writing, Teach-back, Quiet day, Thought), recall, seal, notes, Course (Logic, Ethics, People, The world, The why; unit states ahead/current/solid/thin, `mark`, `proof`), reading list with shelves, lexicon, gilded lines, changelog, course.state (term question, main texts incl. Mark, Proverbs, Epictetus, Aurelius, Zinsser) | **Context for judging**: the prompt, the form, the unit and Cassius's mark tell the judge how hard the task was. Cassius's marks are a second opinion, not the rating | Set by Cassius and the helpers |
| whoop.json | Sleep, recovery, strain | Body context only | Automatic |

Two facts shape the design:
1. **Text is the only place quality can be judged directly today**, and there isn't much of it yet. Most skills will start **Unrated**, and that is honest.
2. **Ticks and counts measure activity, not skill.** They can earn action XP, but they never set a rating.

Also found in 1.57.0: the completion moment (`ui.complete` in `js/ui.js`) and the "Done today" pill on Today (`js/tabs/today.js`). Donald asked to remove what was already added. That removal is a later build step and needs his OK. This draft changes no code.

## 2. How experts judge mastery (research, applied)

- **RuneScape XP table.** Each level needs about 10% more XP than the one before. XP roughly doubles every 7 levels. Level 99 takes 13,034,431 XP, level 92 takes 6,517,253 (nearly half), and level 85 takes nearly a quarter. Source: https://oldschool.runescape.wiki/w/Experience
- **CEFR written production.** Levels are described by what the writer can produce. A2 links simple sentences with "and, but, because". B1 links shorter elements into a linear sequence. B2 writes clear, detailed text and synthesizes and evaluates several sources. C1 writes well-structured text on complex subjects, supports views with reasons and examples, and closes properly. C2 writes clear, smoothly flowing, complex text with a logical structure. Source: https://www.cefrlevels.com/descriptors/writing
- **6+1 traits.** Ideas, organization, voice, word choice, sentence fluency, conventions, plus presentation. Source: https://www.readwritethink.org/files/resources/lesson_images/lesson796/6plus1traits.PDF
- **NAEP writing.** Judges writing by purpose: to persuade, to explain, to convey experience. Source: https://nces.ed.gov/nationsreportcard/writing/whatmeasure.aspx
- **SOLO taxonomy.** Prestructural (misses the point), unistructural (one relevant aspect), multistructural (several aspects, listed), relational (aspects integrated), extended abstract (generalized to a new case). A long answer can still be prestructural. Source: https://learningdiscourses.com/subdiscourse/solo-taxonomy/ and https://helpfulprofessor.com/solo-taxonomy/
- **Bloom, revised.** Remember, understand, apply, analyze, evaluate, create. Source: https://www.structural-learning.com/post/anderson-and-krathwohl
- **Toulmin.** Claim, grounds, warrant, backing, qualifier, rebuttal. A mature argument states its warrant and handles the rebuttal. Source: https://reclaimingrhetoric.com/blogs/articles/toulmin-model-of-argument
- **Paul-Elder standards.** Clarity, accuracy, precision, relevance, depth, breadth, logic, fairness. Source: https://www.structural-learning.com/post/paul-elder-critical-thinking-framework
- **Feynman technique and self-explanation.** Explaining in plain words exposes gaps. The test is whether the explanation is accurate, simple and complete, not whether it sounds fluent. Source: https://lessonery.com/study-methods/feynman-study-technique
- **Dreyfus model.** Novice, advanced beginner, competent, proficient, expert (later a sixth stage, mastery). Novices follow context-free rules. Experts read the situation directly and adjust. Source: https://en.wikipedia.org/wiki/Dreyfus_model
- **Zimmerman's self-regulated learning.** Forethought (plan), performance (do and monitor), self-reflection (judge and adjust). Source: https://learningdiscourses.com/subdiscourse/cyclical-phases-model-of-self-regulated-learning/
- **Strength standards.** Symmetric Strength gives eight bands from Untrained to World class, by lift and bodyweight. Source: https://symmetricstrength.com/standards
- **Archery.** Target faces have 10 scoring rings, 10 in the center down to 1, and a miss scores 0. Recurve shoots 70 m at a 122 cm face. Source: https://www.worldarchery.sport/sport/disciplines/target-archery
- **AKC Canine Good Citizen.** Ten practical items, including accepting a friendly stranger, sitting politely for petting, loose-lead walking, walking through a crowd, sit and down with a stay, coming when called, reaction to another dog, reaction to distraction, supervised separation. Source: https://www.akc.org/products-services/training-programs/canine-good-citizen/canine-good-citizen-test-items/
- **Inductive Bible study.** Observation (what does it say), interpretation (what does it mean), application (what does it ask of me). Source: https://lumenology.ai/blog/what-is-inductive-bible-study

**Shared ladder.** Every skill's bands follow the same spine, so a 40 in Writing and a 40 in Strength mean roughly the same thing: Dreyfus stages crossed with SOLO depth.

| Band | Spine | Dreyfus | SOLO |
|---|---|---|---|
| 1–10 | Starting | Novice | prestructural to unistructural |
| 11–25 | Basics in place | Advanced beginner | unistructural to multistructural |
| 26–40 | Reliable on familiar ground | Competent | multistructural |
| 41–55 | Connects and adapts | Proficient | relational |
| 56–70 | Handles hard or new cases | Proficient to expert | relational, strong |
| 71–85 | Sees the structure, judges well | Expert | extended abstract |
| 86–99 | Original, teaches others, holds up under challenge | Mastery | extended abstract, sustained |

## 3. The evaluation process (same for every skill)

This is the part Donald said matters most. It runs the same way for every skill, and each skill plugs in its own evidence model (section 4).

**Step 1. Gather.** Collect every piece of evidence dated since the last review: his writing by kind, reading sessions, hobby notes, workouts, checks, money weeks, and the Growth context (prompt, form, unit, Cassius's mark).

**Step 2. Tag.** Each piece gets: skill(s), task difficulty (easy, standard, hard, judged from the prompt and form), conditions (from memory, timed, dictated, open book), and date.

**Step 3. Score against the skill's model.** The judge writes down, for each piece, which band's observable evidence it matches, quoting the exact words or numbers that show it. No quote or number, no score.

**Step 4. Compare with the anchor set.** Before scoring, the judge re-reads two or three of his earlier pieces that set the current rating. The question is "is this better, the same, or worse than what earned the current level?", not "is this good?". This holds the standard steady across weeks and across whichever bot judges.

**Step 5. Decide.** A rating moves only if the move rules (below) are met. Otherwise it holds, and the review notes "held" with the reason.

**Step 6. Record.** Every review writes a line to the skill's history: date, rating before and after, the evidence ids, and one plain sentence. A drop always gets its sentence.

**Cadence.** Once a week, on the Sunday review, and only for skills with new evidence. A skill with no new evidence is skipped and keeps its rating.

### Move rules (all skills)
- **Unrated first.** A skill shows "–" instead of a level until it has a **placement**: at least 3 pieces of evidence on at least 2 different days. Placement sets the starting rating and gives no evaluation XP.
- **Up** needs at least 3 pieces, on at least 2 days, that match the next band, with at least one at standard difficulty or harder. One great answer is noted ("best so far") but doesn't move the rating.
- **Step size.** A move is at most one band step per review, and normally 1–3 levels. A jump of more than 5 needs evidence from two reviews in a row.
- **Down** needs at least 3 pieces, on at least 2 days, that fall below the current band, **and** the drop must show in the work itself: vaguer, less accurate, weaker structure, worse form, worse decisions. Fewer entries never counts.
- **Quiet never lowers.** No evidence means no review for that skill. A gap is shown on the guide as "no new evidence since <date>", never as a decline.
- **Comeback grace.** After a gap of 3 weeks or more, the first 2 pieces back are recorded but can't lower a rating. Rust on the first day back is normal.
- **Every drop explains itself** in plain words, naming the pattern and the dates, e.g. "Down 2: your last four Growth answers listed points without tying them together, where November's answers did."
- **Harder tasks count more.** Doing well on a hard prompt (Debate, Trial, from memory) is stronger evidence than doing well on an easy one. Doing poorly on a hard prompt is weaker evidence of decline.
- **Difficulty is not length.** Word count is never a quality signal. A short, exact answer can outrank a long, wandering one (SOLO warns that long answers can miss the point).

### Guards against flattery and gaming
- **Quote rule.** Every score cites his words or a logged number.
- **Anchor rule.** Compare with his own past work at the current rating (step 4).
- **No credit for agreement.** Agreeing with Cassius or Jarvis earns nothing. Disagreeing well earns credit.
- **No credit for polish he didn't produce.** If an answer closely follows wording from the prompt, the lesson or a bot's note, it is scored as recall of wording, not understanding. Recall answers written from memory are the check.
- **Dictation is fine.** Judge ideas, not typing. Speech-to-text punctuation errors don't count against conventions.
- **Action XP can't raise a level** (section 5), so spamming entries gains nothing but a fuller bar.
- **Second judge on big moves.** Any move of 4 or more levels, and any drop, is checked by the other bot before it shows, when both are available. If not, it shows marked "provisional" until checked.
- **Donald can dispute.** Each history line has "Disagree". A dispute doesn't change the rating by itself. It asks for a re-review with his reason, and the outcome is recorded.

## 4. The skills

Fourteen skills. Ten can be judged from data Opus already holds or will soon hold. Four are marked **needs capture**, because today there is no evidence of quality for them, only activity. They appear on the grid greyed with "Needs a way to show it" until the capture in section 8 exists. I'd rather show an honest grey tile than a made-up level.

| # | Skill | Scope | Icon idea | Fed by | Data today |
|---|---|---|---|---|---|
| 1 | Writing | Clarity, structure and voice in anything he writes | quill | all `writing` kinds | thin but real |
| 2 | Reading | Understanding what he reads, not pages turned | open book | reading sessions, answers to the reading guide's discussion questions, `kept` lines | pages only, just started |
| 3 | Explaining | Teaching an idea back plainly and completely | chalkboard | `teachback`, `recall`, `piece` | thin |
| 4 | Reasoning | Building and testing arguments | balanced scales | lesson answers to Case, Trial, Debate, Question forms; logic units | thin |
| 5 | Scripture | Reading, interpreting and applying Mark, Proverbs and other texts | lamp or scroll | Growth answers that cite or discuss Scripture | thin, grows with Q1 2027 term |
| 6 | Recall | Remembering and using earlier learning later | knotted cord | `recall` answers, delayed reuse of ideas in later writing | thin |
| 7 | Reflection | Judging his own week and choosing a change | mirror | `reviews`, `walk`, `workshop`, replies to the Ledger | very thin |
| 8 | Discipline | Following through on what he set, and restarting well | anvil | `checks`, daily check, restarts after gaps | moderate on logged days |
| 9 | Strength | Lifting performance against standards and his own trend | dumbbell | `workouts` sets, Epley e1RM | moderate |
| 10 | Money sense | Quality of money decisions and planning | coin stack | `money.weeks`, `money.cash`, plan changes, his written reasons | outcomes yes, reasons no |
| 11 | Archery | Recurve form and accuracy | bow and arrow | bow session notes | needs capture |
| 12 | Dog training | Training Cooper: cues, manners, reliability | dog paw | Cooper session notes, `pets` | needs capture |
| 13 | Cooking | Technique, taste and building meals | skillet | cooking session notes, food upgrades tried | needs capture |
| 14 | Vocabulary | Using taught words accurately in his own writing | dictionary | growth `lexicon` gold words, his writing | very thin |

Why these and not broader ones: "Mind" or "Growth" would mix writing, reasoning and recall, and a mixed rating can't tell him what to grind. Each skill above has a different kind of evidence and a different way to improve.

### 4.1 Writing
**Basis:** CEFR written production, the 6+1 traits, NAEP purposes. Judged on ideas, organization, clarity, sentence control and voice. Conventions are judged lightly, and never on dictated text.

| Band | Observable evidence |
|---|---|
| 1–10 | Answers the prompt in fragments or one line. Ideas are stated but not developed. |
| 11–25 | Several sentences linked simply. One clear idea, with a reason or example sometimes. |
| 26–40 | A paragraph with a clear point and support. Order makes sense. Sentences vary a little. |
| 41–55 | Clear structure: opening point, developed support, a close. Specific examples. His own voice shows. |
| 56–70 | Handles harder prompts (persuade, compare). Anticipates the reader. Precise word choice. Cuts what doesn't serve the point. |
| 71–85 | Complex ideas made clear. Controls tone for purpose. Revises toward strength, not just correctness. |
| 86–99 | Writing that teaches or moves a reader, with structure and style working together, sustained across many pieces and purposes. |

**Guards:** length ignored; prompt difficulty weighed; dictated text not penalized for punctuation.
**Move needs:** up, 3 pieces on 2+ days at the next band. Down, 3 pieces on 2+ days clearly below the band on clarity or structure.
**Down example:** "Down 1: your recent answers state an opinion without the reason you used to give."

### 4.2 Reading
**Basis:** PISA reading processes (locate, understand, evaluate and reflect), SOLO depth, and the Growth shelves (foundation read slowly, tribunal claims to test). Pages and pace earn action XP only.

| Band | Observable evidence |
|---|---|
| 1–10 | Logs pages. Can't yet say what a passage said. |
| 11–25 | Retells the main point in his own words, roughly. |
| 26–40 | Retells accurately and names the key idea and one supporting point. |
| 41–55 | Explains how the parts connect, and why the author says it. |
| 56–70 | Evaluates: agrees or disagrees with reasons, notices assumptions. |
| 71–85 | Compares across books or authors, and applies ideas to his own life precisely. |
| 86–99 | Reads hard texts critically, weighs them against each other, and forms a settled, well-supported view. |

**Guards:** pages never raise the rating. A copied line in `kept` counts only if he says why it matters.
**Move needs:** 3 discussion answers or reading replies on 2+ days.
**Down:** later answers show weaker grasp than earlier ones on similar texts.

### 4.3 Explaining
**Basis:** Feynman technique and self-explanation; Course rule that a unit turns solid only when he explains it start to finish.

| Band | Observable evidence |
|---|---|
| 1–10 | Repeats a phrase from the lesson. |
| 11–25 | Gives one correct piece, misses the rest. |
| 26–40 | Covers the main pieces in order, with some borrowed wording. |
| 41–55 | Explains in his own words, start to finish, with an example. |
| 56–70 | Explains simply enough for someone new, and names why it matters. |
| 71–85 | Handles "what if" follow-ups, connects to other ideas. |
| 86–99 | Teaches it clearly, finds the core in one or two lines, and corrects misunderstandings. |

**Guards:** borrowed wording from the lesson lowers the score for that piece; from-memory answers weigh more.
**Move needs:** 3 teach-backs or recalls on 2+ days.
**Down:** explanations that used to be complete become partial or borrowed.

### 4.4 Reasoning
**Basis:** Toulmin, Paul-Elder standards, Bloom analyze/evaluate, Course Logic units.

| Band | Observable evidence |
|---|---|
| 1–10 | States a view with no reason. |
| 11–25 | Gives a reason, but the link to the claim is loose. |
| 26–40 | Claim plus relevant reasons. |
| 41–55 | Reasons are connected to the claim explicitly; spots a weak reason. |
| 56–70 | Considers the other side and answers it (rebuttal). |
| 71–85 | Qualifies claims, weighs evidence, finds assumptions. |
| 86–99 | Builds and tests arguments fairly, including against his own view. |

**Guards:** a confident tone is not a good argument; fairness to the other side is credited.
**Move needs:** 3 reasoning answers on 2+ days.
**Down:** arguments get thinner: claims without reasons, or ignoring the other side where he used to address it.

### 4.5 Scripture
**Basis:** inductive study (observation, interpretation, application), read alongside context. Judged on understanding and honest application, never on belief or devotion, which aren't skills to score.

| Band | Observable evidence |
|---|---|
| 1–10 | Quotes or names a verse without saying what it means. |
| 11–25 | Says what a verse means in general terms. |
| 26–40 | Says what it says and what it means, mostly accurately. |
| 41–55 | Reads it in context (who, when, before and after) and applies it concretely. |
| 56–70 | Connects passages, notices differences between them. |
| 71–85 | Handles hard passages carefully, weighs interpretations. |
| 86–99 | Interprets carefully across books and applies it with depth and honesty. |

**Guards:** piety or length is not evidence; accuracy and context are.
**Move needs:** 3 Scripture answers on 2+ days.
**Down:** readings that used to use context become loose or inaccurate.

### 4.6 Recall
**Basis:** retrieval practice; Growth "Back again" answers and the map's `faded` marks.

| Band | Observable evidence |
|---|---|
| 1–10 | Can't recall, or recalls only the topic. |
| 11–25 | Recalls one point. |
| 26–40 | Recalls the main points after a few days. |
| 41–55 | Recalls accurately after a week or more, in his own words. |
| 56–70 | Recalls and uses the idea later without being asked. |
| 71–85 | Recalls across subjects and links them. |
| 86–99 | Long-term recall that stays accurate and gets used. |

**Guards:** the delay since learning is part of the score; same-day recall counts less.
**Move needs:** 3 recalls on 2+ days.
**Down:** recalls that used to be accurate fade on material he once held. A `faded` mark is evidence, not a penalty by itself.

### 4.7 Reflection
**Basis:** Zimmerman's self-reflection phase; weekly review questions.

| Band | Observable evidence |
|---|---|
| 1–10 | Says good or bad with no detail. |
| 11–25 | Names what happened. |
| 26–40 | Names what worked and what slipped. |
| 41–55 | Says why, and picks one change. |
| 56–70 | Checks whether last week's change worked. |
| 71–85 | Sees patterns across weeks and adjusts the plan, not just effort. |
| 86–99 | Honest, specific self-assessment that reliably leads to better choices. |

**Guards:** harshness isn't honesty; accuracy and follow-up are.
**Move needs:** 3 reviews or reflective answers.
**Down:** reviews that used to name causes become vague.

### 4.8 Discipline
**Basis:** self-regulated learning (plan, do, reflect) and habit research on restarting. Judged on follow-through **within days he engaged**, and on how he restarts, never on streaks.

| Band | Observable evidence |
|---|---|
| 1–10 | Starts things, rarely finishes them on engaged days. |
| 11–25 | Finishes some planned items on engaged days. |
| 26–40 | Usually finishes the core daily items on engaged days. |
| 41–55 | Plans ahead and keeps the plan on most engaged days. |
| 56–70 | Restarts quickly after a gap, without a long slide. |
| 71–85 | Adjusts plans to fit hard weeks and still follows through. |
| 86–99 | Steady follow-through across seasons, with fast, calm restarts. |

**Guards:** days with no logs at all are **unknown**, not missed. Only days with some Opus activity count as engaged days. A gap never lowers this rating.
**Move needs:** at least 10 engaged days across 3+ weeks.
**Down:** on engaged days, follow-through drops clearly compared with his earlier engaged days, or restarts take clearly longer. Explanation example: "Down 2: on days you logged this month, the daily check was finished less often than in November."

### 4.9 Strength
**Basis:** Symmetric Strength bands by lift and bodyweight; Epley e1RM already used by Opus; trend across sessions.

| Band | Observable evidence |
|---|---|
| 1–10 | Untrained range for his bodyweight. |
| 11–25 | Moving toward novice standards. |
| 26–40 | Around novice to intermediate standards on main lifts. |
| 41–55 | Intermediate on most main lifts. |
| 56–70 | Proficient on main lifts. |
| 71–85 | Advanced. |
| 86–99 | Exceptional and above. |

**Guards:** only sets logged with weight and reps count; a PR from one lucky day doesn't move it alone; bodyweight changes are accounted for.
**Move needs:** 3 sessions on a lift showing the new level.
**Down:** e1RM on main lifts drops clearly across 3+ sessions while he is training. A gap never lowers it; the comeback rule applies.

### 4.10 Money sense
**Basis:** financial literacy competencies (planning, decisions, follow-through), judged on decisions, not on balances. A balance can fall for reasons that aren't his skill.

| Band | Observable evidence |
|---|---|
| 1–10 | No plan visible; decisions made in the moment. |
| 11–25 | Knows bills and due dates; some planning. |
| 26–40 | Plans the week; bills paid on time. |
| 41–55 | Plans debt payoff in a sensible order and sticks to it. |
| 56–70 | Handles surprises without breaking the plan. |
| 71–85 | Makes trade-offs deliberately and explains why. |
| 86–99 | Long-range planning that holds up over months. |

**Guards:** needs his written reasons for bigger decisions to judge well; without them the rating stays Unrated or provisional.
**Move needs:** 4+ weeks of money records plus at least 2 written reasons.
**Down:** decisions that break his own plan, repeated. Never because income or a bill changed.

### 4.11 Archery (needs capture)
**Basis:** target scoring (10 rings), and form: stance, bow-hand grip, anchor, release, follow-through. Form comes before score for a beginner.
Bands: 1–10 learning stance and safe handling; 11–25 consistent stance and grip; 26–40 repeatable anchor; 41–55 grouping arrows at short range; 56–70 tighter groups and a repeatable shot process; 71–85 consistent scores at longer distances; 86–99 high scores under pressure.
**Capture needed:** arrows shot, distance, and score or group size, plus a form note.
**Guards:** score without distance is meaningless. **Down:** groups open up or form notes show a lost anchor across 3+ sessions.

### 4.12 Dog training (needs capture)
**Basis:** AKC CGC items as real-world milestones; reliability of cues across places and distractions.
Bands: 1–10 dog knows few cues; 11–25 basic cues at home; 26–40 sit, down, stay reliable at home; 41–55 loose-lead walking; 56–70 reliable around distractions and other dogs; 71–85 CGC-level manners in public; 86–99 reliable in hard situations, and Donald can teach new cues well.
**Capture needed:** cue practiced, place, distraction level, success out of tries.
**Down:** a cue that was reliable fails repeatedly in the same conditions.

### 4.13 Cooking (needs capture)
**Basis:** Dreyfus, which uses cooking as its example: novices follow recipes step by step, experts adjust to ingredients and taste.
Bands: 1–10 follows a recipe with help; 11–25 follows recipes alone; 26–40 basic knife, heat and seasoning control; 41–55 adjusts seasoning by taste; 56–70 cooks without a recipe from a few staples; 71–85 builds new meals and fixes mistakes mid-cook; 86–99 cooks flexibly and well, and can teach it.
**Capture needed:** dish, whether from a recipe, and one line on how it turned out.
**Down:** repeated results he himself rates worse on dishes he used to do well.

### 4.14 Vocabulary
**Basis:** depth of word knowledge: recognizing, explaining, and using a word correctly in a new context.
Bands: 1–10 meets new words; 11–25 recognizes taught words; 26–40 uses a taught word correctly; 41–55 explains words in his own words; 56–70 uses words precisely where they fit; 71–85 chooses among near-synonyms well; 86–99 wide, precise vocabulary used naturally.
**Guards:** using a word is not knowing it; misuse counts against.
**Down:** taught words used wrongly where he used them correctly before.

## 5. XP system

**Two ledgers per skill.**
- **Rating XP** is fixed by the rating: the RuneScape XP for that level. It changes only when the rating changes.
- **Effort XP** is small XP from actions. It fills the progress bar toward the next level but never crosses it.

**Shown level = rating.** The bar under it = effort XP toward the next level, capped at 99% of the gap.

**Per-action XP** (small on purpose):

| Action | XP | Skill |
|---|---|---|
| Daily writing or lesson answer | 10 | Writing, plus 5 to the skill the prompt tests |
| Recall answer | 10 | Recall, plus 5 Explaining |
| Teach-back or piece | 15 | Explaining |
| Reply to Cassius or Get-to-know answer | 5 | the skill it touches |
| Reading session | 1 per page, max 15 a day | Reading |
| Reading discussion answer | 10 | Reading |
| Workout logged | 10 | Strength |
| Hobby session logged | 5, plus 1 per 5 minutes, max 15 | that hobby's skill |
| Daily check item done | 2 | Discipline |
| Weekly review | 15 | Reflection |
| Money week recorded | 10 | Money sense |

Caps: at most 40 action XP per skill per day. Editing or re-saving the same entry gives nothing twice.

**Evaluation XP.** When a review moves a rating, the ledger changes by the RuneScape XP difference between the old and new level. Up adds it; down subtracts it. Because the curve is steep, a move at level 60 is worth far more XP than a move at level 10, which matches RuneScape's feel that later levels are worth more.

**Negative XP.** If drops outweigh everything earned, a skill's total XP (rating XP plus effort XP) can go below zero. The shown level never goes below 1. Negative XP is shown in the skill's history as the size of the loss, so he can see it.

**Level curve: RuneScape's real table.** Reasons: Donald asked for RuneScape; the "92 is half of 99" shape makes early levels quick and late levels a long grind, which fits honest mastery, where going from 80 to 81 is much harder than 10 to 11; and the numbers are known and checkable. Level 1 is 0 XP, level 2 is 83, level 50 is 101,333, level 92 is 6,517,253, level 99 is 13,034,431.

## 6. Total XP and tiers

**Total XP** = sum over rated skills of (rating XP + effort XP). Unrated skills add nothing.

**Total level** uses the same RuneScape table, scaled by the number of rated skills: total level L needs XP(L) × (rated skills). So if every rated skill is 50, the total level is 50. This keeps the total level on the same 1–99 scale and makes it readable as "where I am overall".

**Tiers** follow the shared ladder, so the names mean something:

| Total level | Tier |
|---|---|
| 1–10 | Novice |
| 11–25 | Apprentice |
| 26–40 | Journeyman |
| 41–55 | Adept |
| 56–70 | Expert |
| 71–85 | Master |
| 86–99 | Grandmaster |

The names are Dreyfus stages with trade names (apprentice, journeyman) in the middle, which fits an electrician apprentice.

Total level can also drop, and a drop gets the same plain explanation.

## 7. The tab and the guide screen

**Skills tab (last in the bar).**
- Top: Total level, tier name, total XP, and a thin bar to the next total level.
- Below: the RuneScape-style grid, 3 columns, each tile with its icon, name and level. Unrated tiles show "–". Needs-capture tiles are greyed.
- A small arrow on a tile if its rating moved this week: up in one color, down in another, with no red alarm styling.
- Nothing else. Glanceable.

**Skill guide (tap a tile).**
- Header: icon, name, level, XP, bar to next level.
- **Why this level:** two or three lines from the latest review, with one quote of his.
- **Recent changes:** history lines, newest first, each with date, change and reason. Drops always have a reason.
- **The ladder:** all 7 bands with their level ranges and what each looks like, the current band highlighted, and the next band's evidence written as "what to grind".
- **Evidence:** the pieces that counted, each opening his original entry.
- **How it's judged:** one short paragraph on the basis, folded by default.

## 8. New things Opus could capture to unlock more skills

Each is small and optional, so it doesn't add chores.
1. **Reading reply:** after a reading session, one optional question from the reading guide, answered in a line or two. Unlocks judging Reading.
2. **Archery end card:** arrows, distance, score or group, one form note. Unlocks Archery.
3. **Cooper session card:** cue, place, distraction, successes out of tries. Unlocks Dog training.
4. **Cooking note:** dish, recipe or not, how it turned out. Unlocks Cooking.
5. **Money reason:** one optional line when he makes a bigger money decision. Makes Money sense judgeable.
6. **Scripture note:** verse, what it says, what it means, what it asks. Strengthens Scripture.
7. **Voice answers:** dictated answers already work; tagging them as dictated protects conventions scoring.

Possible later skills if capture exists: Focus (from Growth attention work), Conversation or Debate (if talks with Cassius are saved), Painting.

## 9. Money tab into Today

- The Free cash pill on Today becomes a **Money** card. It keeps the free cash amount and payday line, and tapping it opens the full Money view.
- The Money view is the current Money tab content unchanged: Before payday, Your week, Debts, Bills, Credit, Recent weeks.
- The Money tab leaves the bar. Old links to Money open the Money view from Today.
- Saved tab order in settings that lists `money` maps it to Today, the same way 1.57.0 mapped `home` to `pursuits`.
- No money data changes.

Tab bar after: Today, Food, Body, Pursuits, Growth, Skills.

## 10. Top 3 risks

1. **Too little evidence.** Writing has about a dozen short entries, and most other sources are empty. Early ratings would be guesses. **Fix:** Unrated until placement, greyed needs-capture skills, and the small optional captures in section 8.
2. **The judge drifts or flatters.** An AI judge can be generous, and different bots can score differently. **Fix:** quote rule, anchor comparison with his past work, second judge on big moves and drops, and Donald's dispute option.
3. **XP confuses him.** Two ledgers and negative XP can feel arbitrary. **Fix:** the tile shows only level and bar; the guide explains XP in one line ("Actions fill the bar. Reviews move the level."); history shows every change with its reason.

## 11. Questions for Donald (only if needed)
- Is it OK that skills with no evidence show "–" or grey until there is some?
- Should Total level be the average-style level proposed here, or a plain sum of skill levels like RuneScape's total level?
