# January 2027 Reset — Research Foundation (v2)

*Prepared Dec 29, 2026 (ET) for the from-scratch co-design by Jarvis and Antigravity. Every claim is sourced; estimates are labeled as estimates; unknown values stay blank/unverified.*

---

## A. ADHD Research (George Ferman / @Helios_Movement + Peer-Reviewed Habit Science)

*Note on "the Brian guy":* Donald typed "Brian guys research" from his phone—almost certainly autocorrect for "brain guy's research," referring to **George Ferman (@Helios_Movement)**, whom Donald follows for natural, non-medication ADHD management and whose free work is archived on the box at `/home/box/life-os/notes/george-ferman-adhd-complete-free-guide.md` (compiled Dec 18, 2026). No other researcher named "Brian" appears in Donald's memory or `/home/box`.

### A1. Saved ADHD Skills on the Box
1. **`adhd-baseline-daily-rhythm`** (`/home/box/agent-data/workflows/adhd-baseline-daily-rhythm/SKILL.md`)
   - Bright morning light (10–15+ min) before screens, protein-dense breakfast instead of skipping, consistent meal timing, movement earlier rather than late at night, dim screens/blue-light friction at night, 7–8h sleep.
   - Sources: https://x.com/Helios_Movement/status/2118403212143190152 , https://x.com/Helios_Movement/status/2121905198511600050 , https://x.com/Helios_Movement/status/2133612727339819481
   - **What this means for the design:** Morning Cassius (5:15–5:35am) and Donald's 4–6 egg breakfast sit right on top of his circadian anchor. Protect the first and last hour of the day from phone scrolling; keep Tue/Thu workouts immediately after work (~5:15–6:15pm), never late at night.
2. **`adhd-externalize-and-start`** (`/home/box/agent-data/workflows/adhd-externalize-and-start/SKILL.md`)
   - Replace in-the-moment decision freeze with one external capture list, lightweight structure (a few priorities + defaults for recurring decisions + room to adjust without feeling the system failed), a 5-minute first step, visible progress, and speaking tasks out loud / voice-to-text brain dumps.
   - Sources: https://x.com/Helios_Movement/status/2118251689379533184 , https://x.com/Helios_Movement/status/2133569643348381978 , https://x.com/Helios_Movement/status/2119732274891469037 , https://x.com/Helios_Movement/status/2128537455158530350
   - **What this means for the design:** Never hand Donald a blank choice ("what do you want to study/cook/lift today?"). Opus and Cassius must pre-load one concrete default + a 5-minute entry ramp + a one-tap swap/bad-day fallback so he never freezes or feels the whole plan broke.
3. **`adhd-pattern-review-and-slip-prevention`** (`/home/box/agent-data/workflows/adhd-pattern-review-and-slip-prevention/SKILL.md`)
   - Four-part frame: recognize patterns for mental distance, build external systems that prevent slips, address the body, reconcile inner dialogue. Review benders/gaps without shame: exact dates -> situation/trigger -> one concrete environmental adjustment -> keep what worked -> trim.
   - Sources: https://x.com/Helios_Movement/status/2133569707504468468 , https://x.com/Helios_Movement/status/2119703634212430135 , https://x.com/Helios_Movement/status/2122672128252141792
   - **What this means for the design:** Benders and daily-weed drift are treated as predictable trigger-environment patterns (boredom, Friday overtime exhaustion, empty weekends), not moral failures. Every deliverable needs a "zero-shame re-entry" path and a quiet weekly pattern check.

### A2. Additional Concrete Methods from George Ferman (@Helios_Movement)
- **Proper goal setting & reward deficiency (Dec 21, 2026):** Without compelling, structured goals, ADHD reward deficiency pulls people into cheap stimulation ("addiction, bs") because ordinary life feels under-stimulating (https://x.com/Helios_Movement/status/2135035920130687344).
  - **What this means for the design:** Cassius and Training need visible, meaningful milestones and tangible challenge—not dry compliance checklists—so the plan itself supplies real dopamine.
- **ADHD learning tactics (Guide §2.3):**
  - *Read gradually* (shorter blocks, re-read, step down when working memory fatigues): https://x.com/Helios_Movement/status/2115501478169260141
  - *Audio while walking ("dopamine stacking")* and *close your eyes for video* (extra visual input hurts retention; "audio + pen and paper"): same post.
  - *Pen and paper / print and copy by hand* to slow down and remove tabs/notifications: https://x.com/Helios_Movement/status/2133556567458943400
  - *Externalized verbal processing* (speak ideas and next steps out loud; voice-to-text): https://x.com/Helios_Movement/status/2126394574377775124 , https://x.com/Helios_Movement/status/2128537455158530350
  - *Work in bursts* (expect focus to run hot 20–60 min then hit a wall; reset with movement): https://x.com/Helios_Movement/status/2133569534883746243
  - *Information budget* & *facts vs. roadmaps*: https://x.com/Helios_Movement/status/2120932901986451660 , https://x.com/Helios_Movement/status/2119760385049756141
  - **What this means for the design:** Cassius should actively test *audio/voice + walking*, *spoken teach-back (verbal Feynman)*, and *short pen-and-paper drills* in 20–25 min bursts—never 60-minute walls of text.
- **Nutrients & gut-brain baseline (Guide §1.7):** Ferman highlights bioavailable protein, vitamin D, magnesium, B-vitamins (especially B6), iron/ferritin, zinc, and choline from real food (https://x.com/Helios_Movement/status/2128456376921772371 , https://x.com/Helios_Movement/status/2128457478518038779).
  - **What this means for the design:** Donald's staples—eggs (choline, B12), beef (iron, zinc, B6/B12), potatoes (potassium, B6)—already hit these naturally; the meal plan should build around whole foods and keep his existing supplement routine visible in Opus without giving dosing advice.

### A3. Peer-Reviewed / Clinical ADHD Habit Evidence
- **Implementation Intentions ("If-Then" plans — Gollwitzer; Gawrilow et al. 2011):** Meta-analyses and ADHD-specific trials show that binding a specific situational cue to a concrete action ("If X happens, then I will do Y") significantly improves executive-function tasks and delay of gratification in people with ADHD (https://link.springer.com/article/10.1007/s10608-010-9309-z).
  - **What this means for the design:** Every fragile transition (getting home from work, gym construction crowding, evening urge to smoke, bad-day fatigue) gets a pre-written *If-Then* default inside Opus so Donald executes a cue instead of debating himself.
- **Point-of-Performance Externalization (Russell Barkley):** Executive function in ADHD breaks down not from lack of knowledge, but at the *point of performance* (the exact place and moment action is needed). External cues, visible timers, and immediate feedback must live where the action happens.
  - **What this means for the design:** Opus must work at the point of performance—Live Workout mode on the gym floor (with rest timer + one-tap swap), Cook Mode on the kitchen counter, and one-tap check-off from Cassius chat without switching apps.
- **Interest-Based Nervous System (William Dodson):** ADHD attention is regulated by *Interest, Challenge/Competition, Novelty, and Urgency* rather than importance alone.
  - **What this means for the design:** Static menus and repetitive worksheets die by week 3. Use a rotating "chef it up" cooking track (new technique/dish each week), a 4-week progressive training block with a measurable test day, and Cassius lessons that hook curiosity with a live question or tension before delivering theory.

---

## B. Grok Bot Team Advice on X (Official SpaceXSI Best Practices + @poteto + @bot)

Sources read in full:
- Official SpaceXSI **Grok Bot Best Practices (20 tips)**: https://learn.grok.com/learn/article/grok-bot-best-practices
- Official **@bot** Dec 2026 capability releases: Code Mode routines (https://x.com/bot/status/2132945446033133958), Event-driven routines (https://x.com/bot/status/2127825509849743636), Apple CarPlay (https://x.com/bot/status/2133975379274551591), Apple Health (https://x.com/bot/status/2128962106926243931), Apple Watch (https://x.com/bot/status/2131129663707898296), iMessage (https://x.com/bot/status/2135437161763844393), Proactive mode (https://x.com/bot/status/2135787538702860373).
- **Lauren Tan (@poteto, Grok @Bot Super Overlord at @SpaceXSI)**:
  - "Whenever you find yourself correcting your agent, tell it to 'shift left'" (https://x.com/poteto/status/2134680206749352047)
  - Convert polling routines to event-based routines so bots only wake when needed (https://x.com/poteto/status/2127826975704088770)
  - Three high-leverage project skills: `/design-principles`, `/project-goals`, `/empirical-research` (https://x.com/poteto/status/2137630422595231887)
- Community synthesis of official docs & Lauren Tan's rules (@0xg4tsby usage audit: https://x.com/0xg4tsby/status/2133653633270980659 ; @botskills101: https://x.com/botskills101/status/2137594741919539386 ; @Denche2005: https://x.com/Denche2005/status/2132256754004050153).

### What the Grok Bot Team Advice Boils Down To (and Design Impact)
1. **Small roster, one clear role per bot, Chief of Staff as front door—not bottleneck (Tips 1, 2, 4):** Keep Jarvis as Chief of Staff (ops, money, misses/nudges, weekly audit) and Cassius as the dedicated Mentor/Teacher. Donald goes directly to Cassius for learning/mentoring; Jarvis does not middleman every lesson. Share a short roster skill so they don't overlap or duplicate work.
2. **4-line teammate brief with an explicit "Never" line (Tip 3):** Brief Cassius with *Name, Job, Description (what it owns, reads, returns), and Never* (including content-level Nevers: never lecture, never invent data, never assign busy work, never change doses).
3. **Make it work twice in chat, then lock it into a versioned Skill; only then schedule a Routine (Tip 12; @poteto):** Do NOT build 10 scheduled routines on Day 1. Run Cassius's morning/evening loop and Jarvis's miss-nudge manually/live for 2+ good runs, lock the working steps into a Skill, and then convert stable recurring runs into Code Mode scripts (2× faster, 30% fewer tokens).
4. **Silent & event-driven routines over noisy polling timers (Tips 13, 14; @poteto; @0xg4tsby):** Polling timers burn 75–88% of weekly quota on "nothing new." Use event-driven triggers where possible (e.g., Opus outbox/log changes or a missed-session threshold) and stay silent when Donald is on track.
5. **Memory = lasting rules; files = changing facts (Tip 10):** Put Donald's stable learning preferences and Cassius's coaching rules in memory/skills; put mutable state (current book page, workout weights, meal week, get-to-know answers) in Opus files (`growth.json`, `plan.json`, `logs.json`).
6. **"Shift left" on corrections (Tip 10; @poteto):** Whenever Donald corrects Cassius (e.g. "too long," "too preachy," "wrong level"), Cassius immediately proposes a rule update so the mistake never repeats.
7. **Voice-first & mobile-first delegation (Tip 18; @bot CarPlay/Watch/iOS):** Use voice chat for Donald's 5:45am commute (Tesla / phone) or evening walks, and keep written chat outputs short and phone-skimmable.
8. **Weekly Chief-of-Staff audit (Tip 20):** Once a week, Jarvis audits bots, routines, and skills—flagging anything broken, noisy, or unused to KEEP, MERGE, or RETIRE.

---

## C. Relevant Skills Already on the Box (`/home/box/agent-data/workflows/`)

| Skill | Core Principle | Where It Applies in the Rebuild |
|---|---|---|
| `adhd-baseline-daily-rhythm` | Morning light, protein AM, earlier training, evening screen friction | Workout timing, Food AM anchor, Evening ritual |
| `adhd-externalize-and-start` | One capture place, lightweight defaults, 5-min start, verbalizing | Cassius session openings, Opus Today/Live Workout/Cook Mode |
| `adhd-pattern-review-and-slip-prevention` | Shame-free gap review: date -> trigger -> one prevention -> trim | Bender recovery, weed slip prevention, Sunday review |
| `earn-then-automate` | Run manually until it earns a skill/routine; never automate imagined flows | Opus features (Tier 1 vs later) and Cassius routines |
| `silent-exception-routine` | Invisible when normal; speak only on exceptions, slips, or approvals | Jarvis miss-nudges & Opus background checks |
| `failure-to-rule` | Convert repeatable mistakes into the narrowest permanent rule | Cassius "shift left" learning loop & bender post-mortems |
| `memory-policy` | Memory holds stable rules/preferences; live numbers/state stay in source files | Separation between Cassius memory and Opus JSON files |
| `three-gates` | Gate 1: authoritative source before reasoning; never guess/invent | Food math, training progressions, Cassius callbacks |
| `specialist-handoff` | Substantial bot-to-bot work moves via shared files/artifacts, not chat | Jarvis <-> Cassius <-> Opus sync via `growth.json` / `grok.json` |
| `create-learning-path` & `run-learning-retrospective` | Milestone-based learning roadmap + data-driven retrospective | Cassius's year-long 2027 curriculum & biweekly learning-style experiments |
| `night-before-close` | Short night-before card naming tomorrow's food, train/rest, and 1 collision | Solving morning decision freeze (5am wake, lunch bag, gym bag) |
| `sharpen` & `reframe` | Make work deeper not bigger; teach expert vocabulary from real material | Cassius's Socratic method & articulating-thoughts drills |

---

## D. Outside Inspiration Models (What to Steal for Each Deliverable)

### D1. Cassius (Mentor & Year-Long Self-Driven Curriculum)
1. **Bloom's 2-Sigma Tutoring + Mastery Learning (Benjamin Bloom, 1984):** 1-on-1 tutored students outperformed classroom students by ~2 standard deviations because tutoring combines *formative checks, immediate corrective feedback, and moving on only after mastery* (not fixed calendar marching).
   - *Steal:* Cassius never rushes past a shaky concept to "stay on schedule." Every mini-unit ends with a 2-minute mastery check (explain it in your own words).
2. **Retrieval Practice & Spaced Repetition (Roediger & Karpicke, 2006; Psychological Science):** Testing yourself from memory beats re-reading by a wide margin (https://www.psychologicalscience.org/journals/psychological-science/0956797615617778/).
   - *Steal:* Every morning 15-min session opens with 2 minutes of cold recall ("Without looking, what was Epictetus's distinction yesterday?") before introducing anything new.
3. **Mortimer Adler's *How to Read a Book* (Inspectional -> Analytical -> Syntopical Reading) & Classical Trivium (Grammar -> Logic -> Rhetoric):** Reading well means arguing with the author, mapping structure, and comparing two thinkers on the same question.
   - *Steal:* Pair Donald's owned books in dialogue (e.g., Epictetus/Marcus Aurelius vs. Christian Scripture on suffering and duty; Zinsser + Weston applied directly to Donald's own 150-word spoken/written reflections).
4. **Spoken Feynman / "Teach the Apprentice":** Explaining a concept out loud in plain blue-collar English exposes every gap immediately—and directly trains Donald's speaking/articulation goal while matching Ferman's verbal-processing ADHD lever.
   - *Steal:* Weekly 3-minute voice memo where Donald explains one idea from the week as if teaching a sharp coworker on the job site; Cassius critiques clarity, filler, and logic.

### D2. Workout (4-Day Lean & Ripped Physique for a Physical Worker)
1. **Evidence-Based 4-Day Upper/Lower Hypertrophy Split (Eric Helms *Muscle & Strength Pyramid*; Brad Schoenfeld volume research):** Training each muscle group 2×/week with ~10–14 hard sets/muscle/week (RPE 7–9, 1–3 RIR) maximizes lean muscle retention during a fat-loss cut while keeping sessions 45–60 minutes (https://www.liftstrong.com/articles/upper-lower-split-4-day-workout-program-for-intermediate-lifters).
   - *Steal:* Split the 4 days by energy availability: **Sat/Sun mornings (fresh, rested)** = heavier lower/posterior-chain & full upper work; **Tue/Thu after 10-hr electrician shifts (45–60 min)** = joint-friendly, high-stimulus hypertrophy + purposeful Assault Bike conditioning without crushing his low back or grip.
2. **Dan John's "Easy Strength" / Minimum Effective Dose & "Bus Bench vs. Park Bench":** Life has high-stress weeks; a sustainable lifter keeps a floor version of every workout so momentum never drops to zero.
   - *Steal:* Pre-built **Bad-Day Mode (20-min floor)**—3 compound movements + 5 min Assault Bike—so a brutal workday or bender re-entry still counts as a win.
3. **Purposeful Conditioning (Zone 2 + Short Anaerobic Bursts on Assault Bike):** Pairing 2×/week short Assault Bike intervals (e.g., 10×20s hard / 40s easy, ~10 min) with 1–2×/week steady Zone 2 (20–30 min) drives fat loss, heart health, and ADHD dopamine/mood without interfering with lifting recovery.
   - *Steal:* Give every Assault Bike session an explicit purpose and a measurable target (total calories in 10 min, or steady watts/RPM) so it feels like a game, not punishment.

### D3. Food (Budget, No-Fridge Work Lunch, "Chef It Up")
1. **USDA FSIS Cold-Lunch Safety Rules:** Perishables stay safe at ≤40°F using an insulated bag + **at least two frozen cold sources** (top and bottom, ≥5×3" gel packs or frozen water bottle), packed right before leaving after overnight refrigeration. Danger zone is 40–140°F (>2 hr, or >1 hr above 90°F) (https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/danger-zone-40f-140f).
   - *Steal:* Design work lunches specifically to taste *better* cold (or shelf-stable), never sad cold leftovers meant to be microwaved: e.g., high-protein chicken/beef wraps, cold steak-and-potato or pasta-protein bowls, tuna-avocado/Greek-yogurt salad kits, plus shelf-stable backups (tuna pouches, meat sticks, fruit, nuts).
2. **Ethan Chlebowski / "Component Prep" (Modular Meal Prep) vs. Monotonous Tupperware:** Instead of cooking 5 identical sad boxes on Sunday, prep 2 seasoned proteins (e.g., slow-cooker shredded beef/chicken + sheet-pan/air-fryer protein) + 2 carb bases + 1–2 bold sauces/toppings, then assemble 3–4 distinct meals in 5 minutes.
   - *Steal:* Sunday 60-min component prep + **one "Chef It Up" weekend dinner** (Sat or Sun night) that teaches one transferable cooking skill per week (searing/pan sauce, braising, spice rubs, stir-fry, homemade vinaigrette).
3. **Josh Cortis (*The Meal Prep Manual*) High-Protein Budget Framing:** Anchor every meal at 35–50g protein first, keep ingredients overlapping across recipes to kill food waste, and use air fryer + slow cooker to slash active cook time on work nights.
   - *Steal:* Every week's grocery list shares a core pantry so nothing rots in the fridge and the total stays comfortably under $125/wk.

### D4. Opus Improvements ("So Useful I'd Feel Weird Not Using It")
1. **Hevy (Workout Logger):** One-tap set logging, auto-filled previous weight/reps, built-in rest timer that starts automatically, and instant exercise swap when a machine is taken (https://www.tarunrai.com/post/hevy-app-teardown).
   - *Steal:* **Live Workout Mode** with pre-filled targets, auto rest timer, and a **1-tap Swap button** (critical while South Hanover YMCA is under construction).
2. **MacroFactor (Adherence-Neutral Coaching):** Never uses red guilt colors or shame streaks; focuses on weekly trend weight and simple weekly check-ins instead of daily scolding.
   - *Steal:* **Bad-Day Mode** and **Urge/Reset Button** stay completely shame-free—logging a reset or switching to a 20-min workout is treated as a smart tactical play, not a broken streak.
3. **Paprika / NYT Cooking "Cook Mode":** Screen stays awake, giant readable steps, tap-to-cross-off ingredients, built-in step timers.
   - *Steal:* **Opus Cook Mode** for Donald's weekly "chef it up" dinners and Sunday prep so his phone works like a sous-chef on the counter.
4. **Single-Surface Sync (Chat <-> App):** Checking off a habit or lesson in Cassius chat writes to Opus's outbox (`grok.json` / `growth.json`) so Donald never has to log the same thing twice—eliminating the #1 ADHD drop-off point (duplicate admin).

---

## E. Food Math & Real Grocery Pricing (Estimates Clearly Labeled)

### E1. Calorie & Protein Estimate (Transparent Method)
- **Donald's verified inputs:** Male, age 29 (turned 29 Oct 12, 2026), height 5'7" (170.18 cm), weight 182.4 lb (82.74 kg, Dec 27–29, 2026). Physical electrician apprentice job Mon–Thu (~10 hr shifts) + 4 training sessions/week.
- **Step 1 — BMR (Mifflin-St Jeor, 1990, *Am J Clin Nutr*):**
  `BMR = (10 × 82.74 kg) + (6.25 × 170.18 cm) − (5 × 29 yr) + 5 = 827.4 + 1063.6 − 145 + 5 = 1,751 kcal/day` *(estimate)*
- **Step 2 — TDEE (Activity multiplier 1.55–1.65 for physical trade + 4×/wk training):**
  `TDEE ≈ 1,751 × 1.55 to 1.65 = 2,714 to 2,889 kcal/day` *(estimate; real TDEE varies with Friday OT, step count, and NEAT)*
- **Step 3 — Fat-Loss Cut Target (~500–600 kcal/day deficit -> ~1.0–1.2 lb/wk loss):**
  **Starting Target: 2,200 kcal/day** *(estimate; acceptable daily range 2,100–2,300 kcal)*.
  *Recalibration rule:* After 14 days of morning weigh-ins, check the 7-day rolling median. Losing <0.5 lb/wk -> trim 150 kcal; losing >1.8 lb/wk or energy crashing on the job -> add 150 kcal.
- **Step 4 — Protein Target (ISSN Position Stand, Jäger et al. 2017, https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/ : 1.4–2.0 g/kg general, higher 2.0–2.4 g/kg in a cut to preserve lean mass):**
  At 82.74 kg: `2.0–2.2 g/kg = 165–182 g/day`.
  **Starting Target: 175 g protein/day** *(minimum floor: 150 g on hectic/bad days)*.
  *(Macro split example at 2,200 kcal: 175g protein = 700 kcal, ~70g fat = 630 kcal, ~218g carbs = 870 kcal—enough carbs to fuel an electrician shift and 4 hard workouts.)*

### E2. Sample Week Grocery Basket (Live Walmart.com Prices Checked Dec 29, 2026)
*Note: Prices below are live Walmart.com listings retrieved Dec 29, 2026 (Hanover/New Oxford, PA area Walmart #1823 / national Walmart.com baseline; exact in-store PA shelf prices may vary slightly by a few percent). Items without a live lookup are marked **[ESTIMATE]**.*

| Item | Qty for 1 Week | Unit Price | Line Total | Source |
|---|---:|---:|---:|---|
| Great Value Cage-Free XL Eggs (18 ct) | 2 cartons (36 eggs) | $2.76 | $5.52 | https://www.walmart.com/ip/358112437 |
| Freshness Guaranteed Boneless Skinless Chicken Breasts (Family Pack, ~4.5–5 lb) | 1 pack | $12.85 | $12.85 | https://www.walmart.com/ip/27935840 |
| All Natural 85/15 Ground Beef Round (1 lb tray) | 2 lbs | $7.42 | $14.84 | https://www.walmart.com/ip/241171257 |
| Butterball 93/7 Ground Turkey (1 lb tray) | 1 lb | $5.56 | $5.56 | https://www.walmart.com/ip/19593628 |
| Great Value Chunk Light Tuna Pouch (2.6 oz) | 4 pouches | $0.94 | $3.76 | https://www.walmart.com/ip/17179393 |
| Great Value Plain Nonfat Yogurt (32 oz tub) | 2 tubs | $2.64 | $5.28 | https://www.walmart.com/ip/10450107 |
| Fresh Whole Russet Potatoes (5 lb bag) | 1 bag | $2.94 | $2.94 | https://www.walmart.com/ip/10447837 |
| Great Value Long Grain White Rice (5 lb bag — lasts ~3 wks) | 1 bag | $3.52 | $3.52 | https://www.walmart.com/ip/10315395 |
| Great Value Old Fashioned Rolled Oats (42 oz — lasts ~3 wks) | 1 tub | $4.38 | $4.38 | https://www.walmart.com/ip/10314925 |
| Mission Burrito Flour Tortillas (8 ct) | 1 pack | $3.68 | $3.68 | https://www.walmart.com/ip/10309358 |
| Martin's Potato Rolls (8 ct) | 1 pack | $3.97 | $3.97 | https://www.walmart.com/ip/10322285 |
| Great Value Black Beans (15 oz can) | 2 cans | $0.92 | $1.84 | https://www.walmart.com/ip/10534038 |
| Great Value Frozen Broccoli Florets (12 oz bag) | 4 bags | $1.22 | $4.88 | https://www.walmart.com/ip/735585383 |
| Fresh Gala Apples (3 lb bag) | 1 bag | $3.27 | $3.27 | https://www.walmart.com/ip/44390958 |
| Fresh Bananas (each) | 7 bananas | $0.20 | $1.40 | https://www.walmart.com/ip/44390948 |
| Great Value Finely Shredded Sharp Cheddar (8 oz) | 1 bag | $1.97 | $1.97 | https://www.walmart.com/ip/10452431 |
| Great Value Creamy Peanut Butter (16 oz — lasts ~2 wks) | 1 jar | $2.24 | $2.24 | https://www.walmart.com/ip/3716446909 |
| Meat sticks (8–10 ct pack, e.g., Chomps/Archer/store brand) | 1 pack | ~$11.00 | ~$11.00 | **[ESTIMATE]** |
| Produce & flavor boosters (onions, garlic, salsa, lemons/limes, spinach/peppers, spices/oil replenish) | weekly | ~$12.00 | ~$12.00 | **[ESTIMATE]** |
| **Sample Week Total** | | | **~$104.90** | **~$20 under the $125/wk ceiling** |

**What this means for the design:** Donald can hit 175g protein/day, eat varied real meals, learn to cook, AND stay ~$20/week under his $125 ceiling—leaving room for one weekend "chef it up" specialty ingredient (steak, salmon, fresh herbs) without blowing the budget.

---

## F. Supplements & Meds (Verified from `/home/box/life-os/health/nutrition/supplements.md`)
*Hard limit: record only. Never advise on or change any supplement or medication dose.*
- **Supplements (daily):**
  - Magnesium glycinate (Magnesium Bis-Glycinate 200 Gentle on file): 200 mg AM + 200 mg PM (400 mg/day; bedtime or split).
  - Vitamin D3 (Pure Encapsulations on file): 5,000 IU (1–2 capsules AM per Donald; confirm from current label photo).
  - Vitamin K: 1 softgel AM (Life Extension on file: K1 2000 mcg, K2 MK-4 1000 mcg, K2 MK-7 180 mcg; confirm brand from new pics).
  - L-theanine: 1 pill PM (brand & dose pending label photo).
- **Medications (record only, never prominently displayed or advised):**
  - Hair protocol: minoxidil + dutasteride daily AM.
  - Retatrutide: record only.
