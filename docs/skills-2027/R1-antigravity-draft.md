# Skills R1 Independent Draft — Opus Skills Tab (Design Only)

Dec 31, 2026 · Branch: `design/skills-2027` (from `main` `18b1cfa`, Opus 1.57.0) · Author: Antigravity

> **Clean slate:** This draft replaces every prior gamify design. Scrapped: receipts, tired-night/fallback loadouts, the overview record, the 26-check skill curve, and the 1.57.0 completion moments / `"Done today"` pill (`Store.data.completions` / `ui.complete`). **Skills** is the sole game layer in Opus.

---

## 1. Layout, Navigation & Moving Money into Today

- **Money into Today (brief note):** On `js/tabs/today.js` (line 103), the `Free cash` card (`<span class="mg-k">Free cash</span>`) becomes a **`Money`** card showing the headline figure and opening the existing `money.js` tab content as a full-screen subview/sheet (preserving all current budget, debt, held-back bill, and receipt views). Remove `Money` from the bottom tab bar.
- **New last tab — `Skills`:** Glanceable RuneScape-style **3-column grid** (12 active skills = 4 clean rows of 3 tiles). Each tile displays only: a small custom monochrome/muted icon, skill name (short label or tooltip), and **current level (1–99, no 120s)**. A tiny subtle directional tick (`↑` / `↓`) marks a recent evaluation move until tapped; no glowing red alerts or progress clutter.
- **Top header strip:** Total Level (sum of active skills) + **Total XP**, **Total XP Level (1–99)**, and **Tier Name** (see §4). Zero prose paragraphs on the main grid — all depth lives inside each skill's guide.
- **Unstarted / thin-data future skills** do *not* appear as sad `Lv 1` tiles on the grid; they sit under a collapsed `"Locked — needs new logs"` section below.

---

## 2. Skill List (12 Active Focused Skills + Unlockable Future Skills)

Audited directly against `Store.data` keys in Opus 1.57.0 (`18b1cfa`). I chose **12 focused, non-overlapping skills** weighted toward Donald's richest data (writing, reading, explaining, reasoning, lifting, money). **Data honesty** flags where evidence is currently thick vs. thin.

| # | Skill | One-line scope | Icon idea | Opus data feed (`Store.data.*`) | Data density |
|---|---|---|---|---|---|
| 1 | **Exposition** | Writing plainly with structure, precision, and zero filler. | Nib / fountain pen | `writing`, Growth replies, weekly `reviews`, notes | **High** |
| 2 | **Reading** | Extracting an author's actual argument, terms, and structure accurately. | Open book | `reading`, `readingBooks`, `kept`, Growth reading answers, Cassius talks | **High** |
| 3 | **Explanation** | Making complex ideas clear and accurate for a non-expert on first pass. | Lantern | `writing` teach-backs (`growth`), Cassius/Jarvis transcripts | **High** |
| 4 | **Argumentation** | Building valid claims from evidence, spotting fallacies, steelmanning rivals. | Balance scale | `growth` debate prompts, `writing`, Cassius Q&A | **Med–High** |
| 5 | **Curation** | Selecting, distilling, and cross-linking lines worth keeping — not hoarding quotes. | Index card / ribbon | `kept` (Commonplace book), `reading` links | **Medium** |
| 6 | **Scripture** | Reading biblical texts in genre and context without proof-texting, linked to lived choices. | Scroll | `growth` Scripture units, `reading` (Mark, Proverbs), `writing`, `kept` | **Med–High** |
| 7 | **Scientific Reasoning** | Separating correlation from mechanism, calibrating uncertainty, updating on evidence. | Prism | `growth` science units, `writing` answers, Cassius science talks | **Thin–Med** *(provisional)* |
| 8 | **Strength** | Progressive force production across compound lifts relative to bodyweight. | Barbell plate | `workouts` (`e1rm`, PRs, sets/reps/load), `weights` | **High** |
| 9 | **Financial Discipline** | Aligning cash flow, fixed obligations, and debt direction to plan — not net worth luck. | Brass key | `money`, `receipts`, held-back bills, `spendGroups`, debt trend | **High** |
| 10 | **Self-Calibration** | Diagnosing your own outcomes accurately and changing plans instead of doubling down. | Plumb bob | `reviews`, `writing` reflections, `changes`, `skips` patterns | **Medium** |
| 11 | **Follow-Through** | Scoping realistic commitments and closing them across active weeks (gaps excluded). | Carpenter's square | `checks`, `skips`, planned vs. logged `workouts`/`prep`/bills | **Med–High** |
| 12 | **Meal Craft** | Executing repeatable, budgeted home cooking that reliably fuels training. | Chef's knife | `eaten`, `prep`, `groceries`, `cook.js` rotations | **Medium** *(taste/technique thin)* |

### Proposed New Captures (to unlock future skills honestly)
Do not add these to the 12-tile grid until they have regular captured data:
- **Conditioning:** timed effort, distance, pace, or RPE/HR per cardio session.
- **Archery (recurve):** distance, arrow count, group photo **with a coin/ruler for scale**, draw/fatigue note.
- **Dog Training (Cooper):** cue + **3-D tags** (distance, duration, distraction) + consecutive pass/fail tally or short clip.
- **Painting:** narrow craft constraint (value, color mix, perspective), duration, dated comparison photo.
- **Boxing (later):** rounds, drill focus, coach/sparring observation note.
- **Meal Craft Upgrade:** `no-recipe` toggle, timing/cleanup note, optional dish photo + taste critique (lifts Meal Craft from fueling compliance to actual culinary skill).
- **Trade Craft (optional):** NEC/code teach-backs and troubleshooting post-mortems (never job-sensitive client info).

---

## 3. Evaluation Models (All 12 Skills)

### Universal Evaluation Rules
- **Silence ≠ regression.** Weeks-long quiet stretches pause evaluation completely. Only *new, comparable evidence of weaker performance* can lower a rating.
- **Rolling evidence window:** Judge patterns across multiple dated samples, never one standout session or one rushed phone reply.
- **Pre-anchored rubrics + blind comparison:** For every text/AI-read skill, Jarvis keeps short anonymous anchor notes per band and compares *new* samples against *previous* anchor work ("strictly better / comparable / strictly worse"), stripping tone, politeness, and length bias.
- **Required plain explanation on every drop:** Quote the exact dated samples, name the specific rubric criterion that slipped, and state one concrete fix. No character judgments, ever.
- **Anti-flattery invariant:** Never reward eloquence detached from accuracy, word count, self-confidence, or repeating Cassius's phrasing back verbatim.
- **Upward confirmation:** Band crossings above Lv 55 require **two independent sessions** (or objective log/artifact verification) so one lucky outlier cannot jump tiers.
- **Thin-data tag:** Provisional skills (`<` minimum sample count) move gently and display `Provisional` in the guide so Donald knows confidence is low.

---

### Skill 1: Exposition
- **Frameworks:** **6+1 Trait Writing** (Ideas, Organization, Voice, Word Choice, Sentence Fluency, Conventions) + **Orwell's plain-prose rules** (cut ornament, concrete over abstract).
- **1–10:** Fragments, stream-of-consciousness, missing point; reader must guess intent.
- **11–25:** Clear topic sentence but rambling, repeated filler, vague nouns/verbs, drifting tense or structure.
- **26–40:** One coherent point per short piece; basic chronological or logical order; readable with minor clutter.
- **41–55:** Deliberate paragraph structure; trims redundant words on first pass; precise everyday verbs and nouns.
- **56–70:** Tight economy across multi-paragraph prose; varies sentence rhythm naturally; strong transitions and concrete examples.
- **71–85:** Consistently crisp under complex topics; zero padding; sharp tone matched to audience; self-edits ruthlessly.
- **86–99:** Publishable clarity and voice on demanding subjects; every sentence pulls weight; complex nuance feels effortless.
- **Anti-gaming / flattery:** Explicitly penalize padded length, thesaurus swaps, and AI-sounding boilerplate ("delve", symmetrical three-bullet cliches). Reward *cutting* 30% with zero lost meaning.
- **Move-up evidence:** At least 5 dated original entries (100+ words, spanning 2+ weeks) meeting the target band consistently (8+ across 2 months above Lv 55).
- **Move-down rule:** Sustained drop (3+ substantial unhurried entries across 2+ weeks) in clarity, structure, or precision — **never** hurried 1-line mobile check-ins or voice-dictation typos.

### Skill 2: Reading
- **Frameworks:** **Mortimer Adler's *How to Read a Book*** (Elementary, Inspectional, Analytical, Syntopical) + **Webb's Depth of Knowledge (DOK 1–4)**.
- **1–10:** Logs pages passively; recalls surface facts or isolated phrases only.
- **11–25:** Summarizes plot/events sequentially; misses central thesis or conflates author's claim with own opinion.
- **26–40:** Inspectional grasp: identifies topic, book type, and main question; summarizes a chapter accurately in own words.
- **41–55:** Analytical basics: names key terms (distinguishing author's definition from casual use), tracks major claims and supporting reasons.
- **56–70:** Full analytical map: outlines argument architecture, states *what must be true* for the author to be right, notes unspoken assumptions.
- **71–85:** Critical dialogue: locates genuine weak links without strawmanning; retains core arguments weeks later (delayed recall).
- **86–99:** Syntopical mastery: integrates and adjudicates 3+ differing authors on one live question, defining neutral terms across them.
- **Anti-gaming / flattery:** Closed-book recall prompts (no copy-pasting passages); page counts alone only grant small action XP, never band jumps. Ask *why the author disagrees with X* to catch skim-bluffing.
- **Move-up evidence:** 3+ book/chapter reconstructions matching the band (above Lv 55: include at least 1 delayed recall check from a prior week and, for 86+, a multi-book synthesis).
- **Move-down rule:** 2+ closed-book summaries that misstate a book's core thesis, fabricate claims not in the text, or fail delayed recall of a recently marked-understood section.

### Skill 3: Explanation
- **Frameworks:** **Feynman Technique** (plain language, zero jargon hideouts, spot knowledge gaps) + **Bloom's Taxonomy (Understand → Apply → Create)** + **Cognitive Load framing** (chunking, concrete-first).
- **1–10:** Repeats memorized terms verbatim; collapses when asked *"what does that mean?"*
- **11–25:** Rough gist with hidden leaps; relies on hand-waving (*"basically like…"*) that breaks accuracy.
- **26–40:** Plain accurate explanation of a familiar concept in short steps; occasional unnecessary jargon.
- **41–55:** Concrete analogy that actually maps structurally; handles one *"why?"* follow-up without retreating to buzzwords.
- **56–70:** Progressive explanation tailored to the listener; flags exact edge cases where the analogy stops working.
- **71–85:** Teaches abstract or contested ideas accurately in 2–3 sentences *and* expands seamlessly on demand; answers curveball questions cleanly.
- **86–99:** Effortless, memorable mental models across multiple domains; catches the listener's hidden misconception instantly and resolves it.
- **Anti-gaming / flattery:** Ban parroting Cassius's wording; run *adversarial novice follow-ups* ("Wait — if that's true, wouldn't X happen?"). Accuracy beats smoothness.
- **Move-up evidence:** 4+ independent teach-backs on *different* concepts (2+ unprompted or novel topics above Lv 55), verified accurate under follow-up.
- **Move-down rule:** 2+ teach-backs that introduce factual distortion, dodge behind jargon, or break down on a basic follow-up question of a concept previously explained cleanly.

### Skill 4: Argumentation
- **Frameworks:** **Toulmin Model** (Claim, Grounds, Warrant, Backing, Qualifier, Rebuttal) + **Informal Fallacy Taxonomy** + **Rapoport's Rules (steelmanning)**.
- **1–10:** Asserts conclusions as feelings or slogans; confuses assertion with evidence.
- **11–25:** Gives reasons loosely attached to claims; frequent strawman, ad hominem, or false-dilemma slips.
- **26–40:** States claim + explicit evidence; recognizes basic fallacies when pointed out.
- **41–55:** Surfaces the hidden **warrant** connecting evidence to claim; attaches realistic qualifiers (*usually*, *under X*); avoids common fallacies unprompted.
- **56–70:** Steelmans the opposing view well enough that its defender would agree, then rebuts the strongest version cleanly.
- **71–85:** Dissects multi-step arguments under live pushback; concedes weak sub-claims without losing composure or shifting goalposts.
- **86–99:** Rare epistemic discipline: separates empirical vs. normative disputes, maps cruxes, anticipates strongest counter-cases before speaking, updates visibly when defeated.
- **Anti-gaming / flattery:** Do not reward confident tone or winning against weak mock opponents. Require steelmanning a view Donald genuinely dislikes and grading whether he names the real *crux*.
- **Move-up evidence:** 3+ structured arguments or debate exchanges across distinct topics (2+ live pushback rounds above Lv 55).
- **Move-down rule:** 2+ documented exchanges showing unflagged major fallacies, goalpost shifting, strawmanning, or refusing to engage a direct counter-premise.

### Skill 5: Curation
- **Frameworks:** **Zettelkasten / Atomic Note principles** (selectivity, own-word compression, linking) + **Bloom's Evaluate & Synthesize**.
- **1–10:** Random highlights or nothing kept; saves full paragraphs with no reason.
- **11–25:** Collects memorable slogans/apothegms; rarely explains why they matter or tags source.
- **26–40:** Trims to clean, accurately sourced lines; adds occasional brief note of personal relevance.
- **41–55:** Consistent selectivity (discards fluff); paraphrases or comments in own words alongside saved lines.
- **56–70:** Actively links kept lines *across* two different books, Scripture, or life situations; revisits old lines.
- **71–85:** Curates recurring themes/tensions intentionally; keeps sharp counter-quotes (not just confirmation bias).
- **86–99:** Living personal canon: sparse, dense, cross-linked archive that regularly powers original writing, decisions, and debates.
- **Anti-gaming / flattery:** Volume hurts more than helps — dumping 20 raw quotes in one night yields **zero** upward credit (and signals hoarding, not taste). Credit only *quality, note, and reuse*.
- **Move-up evidence:** 6+ curated items spanning 2+ sources/weeks (above Lv 55: demonstrable cross-linking or reuse in `writing`/reviews).
- **Move-down rule:** Sustained shift (8+ recent saves across 2+ weeks) to unattributed, bloated, or unexamined hoarding with zero commentary/reuse, or misattributed quotes.

### Skill 6: Scripture
- **Frameworks:** **Grammatical-Historical Hermeneutics** (Observation → Interpretation in historical/literary context → Application; Fee & Stuart genre awareness: narrative vs. proverb vs. epistle vs. poetry).
- **1–10:** Reads isolated verses as fortune-cookie slogans or relies purely on secondhand summaries.
- **11–25:** Recounts major stories/passages accurately at surface level; misses genre cues (e.g., treating a proverb as an unconditional guarantee).
- **26–40:** Reads whole chapters/units in sequence; observes repeated words, speakers, and immediate context accurately.
- **41–55:** Respects literary genre and historical setting; distinguishes *what the text meant then* from *how it applies now*.
- **56–70:** Traces cross-book biblical themes faithfully; holds difficult tensions in text without forcing tidy flattening.
- **71–85:** Engages tough interpretive questions with humility, noting alternative faithful readings and textual limits without bluffing certainty.
- **86–99:** Deep, coherent whole-counsel fluency: accurately teaches, applies, and tests real ethical/life decisions against Scripture over years without proof-texting.
- **Anti-gaming / flattery:** Never grade *devotion* or personal faith strength — grade **literacy and interpretive honesty only**. Test with unfamiliar or awkward passages where proof-texting fails.
- **Move-up evidence:** 3+ passage/chapter interpretations across 2+ genres (above Lv 55: include difficult/contested text handling).
- **Move-down rule:** 2+ instances of glaring proof-texting, reversing a passage's context, or presenting speculation as plain text after previously demonstrating genre discipline.

### Skill 7: Scientific Reasoning *(Provisional — Thin–Med data)*
- **Frameworks:** **NGSS Science & Engineering Practices** (modeling, evidence-based explanation, data limits) + **Evidence-Hierarchy / Bayesian calibration** (correlation vs. causation, base rates, falsifiability).
- **1–10:** Accepts headlines, anecdotes, or authority claims at face value; confuses coincidence with cause.
- **11–25:** Distinguishes anecdote from study vaguely; names "correlation ≠ causation" as a slogan without applying it.
- **26–40:** Asks *"compared to what?"* and identifies basic variables, sample bias, or missing control groups.
- **41–55:** Explains proposed causal mechanisms plainly; distinguishes effect size from mere statistical mention; states confidence honestly.
- **56–70:** Critiques study design (confounders, base rates, surrogate endpoints, replication limits) on health/training/science claims.
- **71–85:** Updates prior beliefs proportionally when conflicting data appears; sketches what evidence *would falsify* his current view.
- **86–99:** Disciplined cross-domain scientific thinker: synthesizes primary findings vs. pop summaries cleanly, quantifies uncertainty without false precision.
- **Anti-gaming / flattery:** Reject buzzword drops (*"double-blind"*, *"dopamine"*) unless applied correctly to the specific mechanism. Run prediction/calibration checks (*"what would change your mind?"*).
- **Move-up evidence:** Minimum 4 distinct unit/claim analyses before leaving Provisional; 3+ new applications per band crossing.
- **Move-down rule:** 2+ clear regressions (treating anecdotes as proof, ignoring obvious confounders, claiming certainty on weak evidence) once out of Provisional.

### Skill 8: Strength
- **Frameworks:** **Bodyweight-normalized strength standards** (e.g., Kilgore & Rippetoe / ExRx Novice → Intermediate → Advanced → Elite progression concepts — *no invented personal targets here; computed from Donald's logged lifts & bodyweight*) + **NSCA progressive overload & consistency**.
- **1–10:** Unlogged or unestablished movement patterns; first few gym sessions, unstable loads.
- **11–25:** Consistent baseline across core patterns (squat/hinge/push/pull); regular novice progression across sessions.
- **26–40:** Solid working control and linear gains slowing; reliable tracking of reps, load, and rest.
- **41–55:** Intermediate multi-pattern balance (no huge neglected movement family); uses small structured progression waves beyond single-session linear jumps.
- **56–70:** Strong relative to bodyweight across compound lifts; breaks plateaus systematically via volume/intensity adjustments, not random PR chasing.
- **71–85:** Advanced balanced strength sustained across months; handles deloads, fatigue, and form constraints cleanly (zero ego-lift spikes).
- **86–99:** Rare multi-year, balanced, injury-free mastery near ceiling of recreational/competitive natural standards.
- **Anti-gaming / flattery:** Require bodyweight context (`weights`), reject implausible single-set typos, discount partial-ROM / noted sloppy-form lifts, and weight *multi-lift balance* (one spiked bench press cannot carry unworked hinge/pull to Lv 70).
- **Move-up evidence:** Logged multi-session performance (`e1rm` sustained across 2+ distinct workout dates, not one fluke peak) + balanced pattern floor checked against bodyweight.
- **Move-down rule:** Sustained drop in *actually logged* comparable working capacity across 3+ consecutive trained sessions (excluding acute illness/deloads explicitly tagged, and **never** from unlogged missed weeks!).

### Skill 9: Financial Discipline
- **Frameworks:** **CFPB Financial Well-Being behavioral dimensions** (control over day-to-day/month-to-month finances, capacity to absorb shocks, on track for debt/financial goals, freedom of choice) — **strictly behavior-normalized, never raw income or net worth.**
- **1–10:** Unlogged spending; bills surprise you; reactive cash swings with no buffer plan.
- **11–25:** Logs receipts/spend inconsistently; knows major fixed obligations and total debt direction roughly.
- **26–40:** Regular tracking across active weeks; separates everyday spend vs. `oneOff`; fixed bills accounted for via held-back buckets.
- **41–55:** Stays within planned everyday spending most active weeks; pays obligations on schedule; active debt reduction executing consistently.
- **56–70:** Absorbs routine shocks without panic debt; adjusts discretionary spend *proactively* when one-offs hit; sustained debt-paydown discipline across quarters.
- **71–85:** Low-friction, durable money system: zero avoidable fees/impulse drift, high savings/debt-attack consistency relative to means, clear tradeoff modeling.
- **86–99:** Multi-year calm command: resilient shock buffer, debt cleared or tightly managed on strategy, values-aligned spending under income changes or stress.
- **Anti-gaming / flattery:** Windfalls, overtime spikes, or tax refunds earn **zero** skill credit — judge *habits under normal cash flow*. Categorizing impulse buys as `oneOff` repeatedly fails audit!
- **Move-up evidence:** 4+ consecutive *active* logged weeks (`money`/`receipts`) demonstrating planned behavior (8+ weeks/quarters above Lv 55).
- **Move-down rule:** 3+ active logged weeks showing recurring plan drift (missed held-backs, unbudgeted spikes, misclassified `oneOff` leaks, or halted debt payments despite available cash) — never flagged during unlogged gaps.

### Skill 10: Self-Calibration
- **Frameworks:** **Argyris & Schön Double-Loop Learning** (single-loop tweak vs. challenging underlying assumption) + **Metacognitive Calibration / Prediction Accuracy** (predicted vs. actual effort/outcome).
- **1–10:** Blames circumstances vaguely or writes empty "need to try harder" loops; zero review habit.
- **11–25:** Names what happened accurately after the fact, still defaults to generic willpower fixes.
- **26–40:** Identifies real friction triggers (sleep, shift fatigue, ambiguity) and logs honest misses without hiding or inventing excuses.
- **41–55:** Predicts weekly capacity noticeably closer to reality; proposes specific structural fixes (*single-loop* adjustments).
- **56–70:** Catches *false assumptions* behind repeated misses (*double-loop* pivots) and retires approaches that aren't working instead of escalating effort.
- **71–85:** Spotting drift *before* a full collapse; calibrated confidence across work/training/reading ("I know when I'm bluffing myself").
- **86–99:** High-speed, ego-free self-correction across years: clean mental models of own strengths, blind spots, and ADHD friction, reliably turning errors into durable systems.
- **Anti-gaming / flattery:** Self-flagellation ("I'm lazy, I suck") is *not* calibration — it's low-resolution avoidance. Reward **specific causal diagnosis + falsifiable next experiment**.
- **Move-up evidence:** 3+ dated `reviews`/reflection cycles showing a real diagnosis followed by verified changed behavior (above Lv 55: at least 1 real double-loop pivot).
- **Move-down rule:** 3+ consecutive review cycles repeating the exact same broken tactic ("try harder") with zero hypothesis shift, or blaming external factors contradicted by Opus logs.

### Skill 11: Follow-Through
- **Frameworks:** **Gollwitzer's Implementation Intentions** (specific cue/action execution) + **Barkley's externalized executive-function framing** (closing realistic, externally scaffolded commitments over perfectionism).
- **1–10:** Commits broadly, rarely closes planned items; logs sporadic bursts with no rhythm.
- **11–25:** Finishes urgent/easy anchors reliably; drops harder planned tasks unless reminded repeatedly.
- **26–40:** Closes a steady majority of right-sized daily anchors on active days (e.g., training days + chosen Mind/Spirit items).
- **41–55:** Sizes plans realistically *for* real work shifts; finishes what was chosen without constant over-booking and re-skipping.
- **56–70:** Reliable multi-week execution across competing domains (training, reading, bills, home) on *active* weeks — plus fast, clean restart after real disruptions.
- **71–85:** Rare consistency without burnout: shrinks scope early when energy drops instead of abandoning the loop; keeps long commitments moving across quarters.
- **86–99:** Multi-year trustworthiness to self: word and calendar match almost completely even under heavy life load, with disciplined rest built in.
- **Anti-gaming / flattery:** Shrink-scamming (logging trivial 1-second checks to inflate close rate) fails audit; Jarvis weighs *difficulty and diversity* of closed commitments, never raw checkmark count.
- **Move-up evidence:** 4+ *active* logged weeks showing balanced closure across planned items (gaps strictly excluded from denominator).
- **Move-down rule:** 3+ active logged weeks where Donald repeatedly commits to plans and skips/drops the majority *while actively opening Opus* — distinguished cleanly from silent non-logging weeks.

### Skill 12: Meal Craft *(Technique & taste provisional)*
- **Frameworks:** **Culinary Fundamentals Rubric** (mise en place, technique repeatability, seasoning/balance, timing/food safety, cost control, sports-nutrition alignment).
- **1–10:** Takeout-heavy or erratic fueling; improvised survival meals with frequent waste/spoilage.
- **11–25:** Repeats 1–2 basic assembly meals; logs food inconsistently; leans heavily on pre-made components.
- **26–40:** Executes planned weekday dinner rotation most active weeks; hits reasonable protein/fueling baseline and grocery list discipline.
- **41–55:** Preps reliably ahead of shifts (`prep`); executes weekly food upgrades cleanly; cuts wasted groceries noticeably.
- **56–70:** Cooks core rotation dishes *without* recipe dependency; controls heat, seasoning, and multi-component timing so meals land hot together. *(Requires new technique/photo notes.)*
- **71–85:** Adapts confidently from pantry/leftovers on budget; balances flavor, texture, and nutrition consistently without drift.
- **86–99:** Effortless home-cook mastery: reliable technique across cuisines, tight cost efficiency, minimal waste, hosts/feeds others with composure.
- **Anti-gaming / flattery:** Logging takeout or protein shakes earns minimal action XP only. Above Lv 55 strictly requires logged culinary craft evidence (no-recipe / rescue / taste notes or photos), not just macro adherence.
- **Move-up evidence:** 4+ active weeks of planned rotation/prep execution (for 56+: 3+ verified technique executions).
- **Move-down rule:** 3+ active logged weeks of abandoned prep, repeated unplanned takeout drift, or documented food spoilage contradicting prior baseline (ignoring silent weeks).

---

## 4. XP System Design (Hybrid RuneScape Model)

### Level Curve: Exact RuneScape XP Table (Verified)
Use the **exact authentic RuneScape XP formula** (max Lv 99, no 120s):

$$\text{XP}(L) = \left\lfloor \frac{1}{4} \sum_{l=1}^{L-1} \left\lfloor l + 300 \cdot 2^{l/7} \right\rfloor \right\rfloor$$

Key verified thresholds:

| Level | Exact XP | Gap from prior shown |
|---:|---:|---:|
| 1 | 0 | — |
| 2 | 83 | 83 |
| 10 | 1,154 | 1,071 |
| 25 | 7,842 | 6,688 |
| 40 | 37,224 | 29,382 |
| 55 | 166,636 | 129,412 |
| 70 | 737,627 | 570,991 |
| 85 | 3,258,594 | 2,520,967 |
| 92 | 6,517,253 | 3,258,659 *(exact 50.0% of 99)* |
| 99 | 13,034,431 | 6,517,178 |

**Why exact RS (instead of a custom or divided curve):**
1. Authentic instant recognition (`92` really is halfway to `99`).
2. Clean integer granularity for tiny action XP at Lv 1–15 (no decimals).
3. **Built-in anti-grind physics:** `100 XP × 4 sessions/week × 52 weeks = 20,800 XP/year` = **Lv 34** (`Lv 34 = 20,224`, `Lv 35 = 22,406`). Even `500 XP/day × 365 days = 182,500 XP/year` = **Lv 55** (`Lv 56 = 184,040`). Pure checkbox grinding carries you out of beginner fog and hits a hard mathematical wall — **only real mastery verified by Jarvis's evaluations can supply the XP for upper bands.**

### Per-Action XP (Small, Capped Daily per Skill)
Action XP rewards *showing up and generating evidence*, never spam. Daily caps are **per skill**; extra logs still save normally, just earn `0` action XP past the cap.

| Opus Action | Primary Skill(s) | Action XP | Daily Cap / Skill |
|---|---|---:|---:|
| Completed daily check item (`checks`) | Follow-Through | +20 XP | 120 XP |
| Reading session logged (real pages) | Reading | +40 XP | 120 XP |
| Book finished (`reading.done`) | Reading | +250 XP *(one-time)* | bypasses cap |
| Original prose / Growth answer / teach-back | Exposition **or** Explanation **or** Argumentation / Scripture / Sci. Reasoning (tag primary) | +60 XP *(+25 XP secondary)* | 180 XP |
| Commonplace line saved **with own note** | Curation *(bare quote = +5 XP)* | +30 XP | 90 XP |
| Workout logged (`workouts`) | Strength *(+100 XP bonus on verified PR)* | +100 XP | 200 XP |
| Planned meal prepped / cooked (`prep`/`cook.js`) | Meal Craft | +45 XP | 135 XP |
| Everyday spend / receipt / bill logged | Financial Discipline | +25 XP | 100 XP |
| Weekly review completed (`reviews`) | Self-Calibration *(+25 Follow-Through)* | +120 XP | 120 XP |

### Evaluation XP Swings (Hybrid Engine) & Negative-XP Rules
Every periodic evaluation (e.g., biweekly or monthly on *active* skills with new evidence — **never** during silent gaps) produces a target level `L_eval` from the rubric above:

- **Initial calibration (first eval only):** Snap each skill directly to `XP(L_eval)` so Donald's real existing Strength, Reading, or Writing doesn't falsely start at Lv 1. Store as `calibration` delta.
- **Ongoing eval delta:** $\Delta\text{XP} = \text{XP}(L_{\text{eval}}) - \text{current\_XP}$, subject to **step dampers** per evaluation cycle to prevent noisy whiplash:
  - Levels `1–40`: max **`±5` levels** per cycle
  - Levels `41–70`: max **`±3` levels** per cycle
  - Levels `71–99`: max **`±2` levels** per cycle
- **How negative XP works (explicit distinction):**
  - *Event delta (`ΔXP`)* **can be negative** — dropping from Lv 48 (`83,014 XP`) to Lv 45 (`61,512 XP`) applies `-21,502 XP` and visibly lowers the derived level. Every negative eval event logs signed `-ΔXP` with its plain-English evidence explanation.
  - *Stored skill XP* floors at **`0 XP` (`Lv 1`)** so RuneScape's level table never breaks into meaningless negative levels. Track cumulative signed evaluation adjustments separately (`evalNetXp`) inside the guide's audit log for total honesty.
- **Level-to-XP integrity:** The displayed level on every tile is *always* computed directly from `storedXp` via the RS table — never manually overridden.
- **Hysteresis band:** If `current_XP` sits slightly above `XP(L_eval)` solely from recent action XP, do **not** ping-pong minus 80 XP; downward eval swings fire **only** when evidence clearly falls below the current level band floor across required samples.

### Total XP Levels & Named Tiers
Max across the 12 core active skills = `12 × 13,034,431 = 156,413,172 XP` (Total Level `1,188`).
**Total XP Level (1–99)** is anchored permanently to **`12 × RS_XP(L)`** so unlocking future skills (Archery, Cooper, Boxing, etc.) **adds** XP and never drags your Total XP Level down!

| Total XP Level | Exact Total XP Range | Avg Skill Lv | Tier Name | Meaning |
|---:|---:|---:|---|---|
| 1–9 | `0 – 13,847` | 1–9 | **Untested** | Early baselines being established |
| 10–24 | `13,848 – 94,103` | 10–24 | **Apprentice** | Learning fundamentals; regular reps taking shape |
| 25–39 | `94,104 – 446,687` | 25–39 | **Builder** | Reliable routines and real output emerging |
| 40–54 | `446,688 – 1,999,631` | 40–54 | **Journeyman** | Self-directing; catches own errors |
| 55–69 | `1,999,632 – 8,851,523` | 55–69 | **Craftsman** | Holds standards under fatigue and real friction |
| 70–84 | `8,851,524 – 39,103,127` | 70–84 | **Master** | Teaches, transfers, and adapts across contexts |
| 85–91 | `39,103,128 – 78,207,035` | 85–91 | **Standard-Bearer** | Multi-year depth across almost every area |
| 92–98 | `78,207,036 – 156,413,171` | 92–98 | **Halfway to Max** | Past RuneScape's exact 92 = half-of-99 midpoint |
| 99 | `156,413,172+` | 99 | **Maxed** | Equivalent of 99 across all 12 core skills |

*(Double-check note: exact thresholds are computed directly from the verified RS formula `12 × RS_XP(L)`.)*

---

## 5. Skill Guide Screen (RuneScape-Style)

Tapping any tile opens a clean, scrollable guide:
1. **Top card:** Skill icon, name, **`Lv X / 99`**, exact `currentXp / nextLevelXp` bar (note: at high levels, clearly shows *"Action XP logs reps; mastery evals drive band jumps"*), data-density badge (`High / Medium / Provisional`), and latest evaluation delta (`+ΔXP` or `-ΔXP`, clickable).
2. **Next-level focus (2 lines):** Current band name + one plain line on *what actually separates this level from the next* + 1–2 concrete things to "grind" right now (real-world practice + which Opus input feeds it).
3. **1–99 Milestone Guide (the RS centerpiece):** Vertical table grouped by all 7 bands (`1–10`, `11–25`, `26–40`, `41–55`, `56–70`, `71–85`, `86–99`) listing exact RS XP threshold, observable skill standard, and **what it takes to grind into that band**. Current level is highlighted; cleared bands are calmly marked; upper bands show the real road to 99 without fluff.
4. **Evaluation & Drop Log (collapsible):** Every Jarvis eval event — date, old → new level, signed `ΔXP`, **exact cited entries/patterns**, and (for any drop) the plain-English gap + one fix.
5. **Action XP Table (collapsed):** Exact actions feeding this skill + daily cap. Also lists the *one capture* needed if the skill is currently thin/provisional.

---

## 6. Top 3 Risks & Fixes

1. **LLM evaluation drift, sycophancy, and fake precision *(highest risk)*.**
   LLMs flatter fluent prose, wobble between runs on identical work, and over-rate or unfairly punish thin data. One bogus `-12,000 XP` drop kills trust in the whole tab; easy inflation makes 99 meaningless.
   - *Fix:* Blind comparative grading against frozen per-band anchor notes; strict minimum sample counts; cycle step dampers (`±5 / ±3 / ±2`); `Provisional` flags on thin skills; and a **Dispute / Re-check** button inside the eval log so Donald can challenge any rating directly against the written rubric.

2. **Avoidance spiral from visible drops + negative XP (ADHD risk).**
   Donald wants honest drops, *and* unmedicated ADHD turns blunt failure framing into closing the app for weeks. Confusing a quiet gap with regression would double-punish him.
   - *Fix:* Hard **silence ≠ regression** firewall (evals run only on new comparable evidence, never elapsed days). Require two-sample confirmation before lowering any band, exclude hurried mobile typos from `Exposition`, phrase every drop as **observable gap + single concrete fix**, and keep action reps visible separately so he sees *showing up still counted*.

3. **Goodhart gaming ("writing for the rubric") and high-level action XP flatness.**
   Action XP can tempt empty checkbox/quote hoarding, while at Lv 60+ a `+100 XP` workout is tiny against `273k+ XP`. Meanwhile, adding capture fields for Archery/Cooper/Painting risks turning hobbies into paperwork.
   - *Fix:* Per-skill daily caps + RS exponential physics (pure grind plateaus around ~Lv 34–55 even at heavy daily volume). Penalize verbosity/padding explicitly in writing/explanation rubrics and bare quotes in Curation. Label high-band action XP honestly as *"rep logged"* rather than pretending it shifts a master's bar. Keep *all* future pursuit captures optional and photo/one-tap first.
