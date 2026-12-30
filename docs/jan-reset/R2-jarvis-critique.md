# Round 2 — Jarvis critique of Antigravity's Round 1 drafts

> Reviewer: Jarvis. Written Tue Dec 29, 2026, ~10 PM ET.
> Reviewed: `docs/jan-reset/{cassius,workout,food,habits,opus}.md` on `jan-reset-design` at commit `ad9cbad`.
> Compared against: `BRIEF.md`, Jarvis research (`equipment.md`, `cassius-jarvis.md`, `opus-map.md`, `food-constraints.md`), and the live Opus data snapshot taken Dec 29 (~8:16 PM ET sync).
> Design only. Nothing on `main` or in `opus-data` was changed.

Context applied since Round 1:
- Dec 29: Donald gave Grok Bot and Antigravity full control of Opus (code, data, Growth, Cassius, helper). Schema and outbox additions such as `checks` no longer need his separate OK. They still have to be safe, tested and reversible.
- WHOOP was dropped on 2026-10-30. No WHOOP features, and no "clarify WHOOP status" items.
- Cassius preferences: mentor, not parent; gentle nudges, guiding questions, explain WHY; Uncle Iroh only as loose spirit; always a plan, no busy work; voice when it fits, and Cassius may start it; owned books plus free material; Scripture woven in because he wants to understand the Bible; bring back self-driven curiosity; success = by the end of 2027 much more well-versed as a man, every part of life improved.

---

## 0. Facts the drafts got wrong or left out

These are corrections, not opinions. Each one changes something in a draft.

| # | Draft claim | What the source says | Effect |
|---|---|---|---|
| F1 | workout §1 and food §1: current weight "`null` / unknown", latest weigh-in "`191 lb` on `2026-11-15`" | `logs.json` `weights`: **182.4 lb on 2026-12-27, 12-28 and 12-29**. Also 181.6 on Nov 30, 184.4 on Nov 27. `plan.food.goal` = start 191, target 170, so 191 is the plan's *start* weight, not a weigh-in. | The Jan 1 baseline is not starting from nothing. Re-derive food from ~182 lb. Keep Jan 1 as the formal baseline day, but stop calling current weight unknown. |
| F2 | food §1: budget "Prior `~$125/week` — unconfirmed assumption" | `plan.food.budgetPerWeek` is `null`, but shared memory (2026-11-20) says "His weekly food budget is $125." | Recorded, so use $125 as the working budget and confirm it once. Don't present it as a guess. |
| F3 | food: kitchen gear never mentioned; recipes assume cast iron, a Dutch oven and sheet pans | `plan.food.rules`: "Kitchen: oven, stovetop, slow cooker, air fryer." | Use the gear he has. Don't assume cast iron or a Dutch oven. |
| F4 | food §4: "brown 5–6 lb lean beef" | Current plan lunch rule: "2 chicken sandwiches on potato rolls, 2 meat sticks, apple, banana and two ice packs". Proteins allowed: "eggs, beef, chicken, turkey." | 5–6 lb looks sized for more than one person or more than five lunches. Show the per-week quantity math, or mark it as an estimate to check. |
| F5 | workout §5: "Many smaller YMCAs lack a dedicated Assault Bike… If South Hanover lacks an air bike…" and every exercise tagged `[YMCA-VERIFY]` | `equipment.md`: assault bike **VERIFIED in use** (logs Nov 18, Nov 21; he loves it). Squat rack, barbells, dumbbells (to at least 70 lb), benches, cables, lat pulldown/seated row, leg extension, seated and lying leg curl, hip thrust machine, calf raise, hip abduction, Jacobs Ladder: verified in use. Trap bar, leg press, Smith, rower, pull-up bar: likely or unknown. | Drop the "may lack an air bike" hedge. Replace blanket `[YMCA-VERIFY]` tags with the actual status per item. |
| F6 | workout §1: Sunday access flagged, correctly | `equipment.md`: South Hanover staffed Sat 8 AM–12 PM; Sunday has no staffed hours, only "24/7 access" for members with an activated key card (background check plus one-time fee). North Hanover is staffed Sun 10 AM–2 PM. Redevelopment under construction since Dec 15, 2026. The 2026 sheet listed Jan 1 as a holiday closure. | Keep as the top open question. Add: Saturday before 8 AM also needs 24/7. |
| F7 | cassius §8, opus §1 item 5, Phase 3: WHOOP | Dropped 2026-10-30. | Remove WHOOP from the digest inputs and from open items. Dead-code cleanup is optional and later. |
| F8 | cassius §10: "`course.state` holds `{ stage, … }`" | Live `growth.json`: `course` has only `current` ("logic-1") and `subjects`. **No `state` block exists.** | The state block has to be created, not extended. Say so, and define who creates it and when. |
| F9 | opus Phase 0: "After Round 2 + Donald's yes: populate Jan 1 `plan.json`" | Dec 29 ownership decision. | Plan and Growth data changes for the reset are ours to make once the design is settled and tested. Donald's wall still covers money, messages, purchases, deletions and doses. |
| F10 | food: afternoon snack "String Cheese", "Skyr"; Week B "cold sesame rice" | Fine, but rice isn't in the grocery list except implicitly. | Minor. Either add rice or drop it. |

---

## 1. Verdict per doc

| Doc | Verdict | One-line reason |
|---|---|---|
| cassius.md | **Change** (large) | Strong mechanisms, but the tone drifts blunt, Scripture is split into its own row, the year is mapped before the diagnostic, curiosity is named but not built, and the schema adds three new top-level keys where fewer would do. |
| workout.md | **Change** (medium) | Split and progression are sound. Wrong current weight, stale equipment hedges, Sunday plan has no decided fallback, and it swaps out lifts he has logged history on without saying why. |
| food.md | **Change** (medium) | Good food-safety thinking and real technique. Too many recipes and ingredients for "simple", wrong weight basis, ignores his air fryer and slow cooker, and the cold-holding plan isn't verified for a 6-hour gap. |
| habits.md | **Change** (medium) | Excuse playbook and no-streak rule are good. The evening schedule over-specifies, the hair ritual is a load-bearing gate while he is thinking of shaving his head, Floor Mode can become a permission slip, and a 7:30 PM nudge conflicts with miss-only quiet. |
| opus.md | **Change** (large on scope) | Excellent audit of what already exists. Too much schema and too many features before Jan 1, and the phase order puts the urge button ahead of nothing but still ships six sync sections at once. |

### 1.1 cassius.md — required changes

**C1. Tone: replace verdict-first lines with question-first lines.** §1 "Calm, spare prose" and the Charter both script: *"That's backwards. Here's where it breaks."* Donald asked for gentle nudges, guiding questions, and understanding *why* something is bad instead of being told. A flat "That's backwards" is telling. Replace with a rule: when he's wrong, ask the question that makes him find the break; if he can't, show where it breaks and why, plainly and without heat. Keep "plain, spare, no cheerleading". Keep standards.

**C2. Drop the persona label.** §1 "an unhurried, demanding polymath craftsman" and the Charter "Think of an unhurried, demanding polymath craftsman" are a costume by another name. Define Cassius by what he does (section 2 below), not by an archetype. Also remove "Not … an Uncle Iroh impersonator" from the prompt's identity line: naming Iroh in the identity invites the model to orbit him. Keep one line in "never do": no theatrical sage voice, no borrowed character.

**C3. Scripture: neither a 6th row nor buried.** §5 Option A adds `scripture` as a 6th subject. Reject A and B as framed. Instead:
- Keep the existing 5 subjects.
- Make Scripture a **spine**: a standing weekly Scripture sitting (slow reading, one passage, context and genre), tracked as its own reading thread with its own progress, so "understanding the Bible" is visible without becoming a separate box.
- Every Bridge Gate may use Scripture, and at least one bridge per month must.
- The Bible's own storyline (creation → patriarchs → Exodus → kingdom → exile → Gospels → church) is taught in order across the year inside that thread, so it reads front to back.
This respects scope and fights compartmentalization at the same time.

**C4. Don't map four terms before the diagnostic.** §5 "2027 Four-Term Map" lays out T1–T4 with units. Antigravity named this risk itself. Replace with: (a) a fixed **direction** for the year (the aims and the success test), (b) a fully specified **first arc, Jan 1 – ~Feb 14**, and (c) later arcs as one-line hypotheses, each rewritten after the diagnostic (~Jan 14) and at each arc end. Keep "No Fake Deadlines".

**C5. Build curiosity, don't just measure it.** The draft measures "unprompted curiosity" but has no mechanism that grows it. Add, from Jarvis's core: one sitting a week starts from a question Donald brought; open loops left on purpose; each arc ends in something he made; scaffolding fades as self-started learning rises; his own questions get a "trailhead" (where to look next in his books or free sources) instead of a full answer. Track self-started events (already proposed as `writing.unprompted`).

**C6. Learning experiments: add willingness, cut the count.** §3 trials A–E judge only by delayed recall. Keep recall as the main signal, but also record completion and whether he started it himself. Five trials in six weeks is heavy for January, when he's also quitting weed and restarting training. Run two contrasts first (written explanation from memory vs spoken teach-back), then add others only if the first result is unclear. Keep the point that self-reported learning styles are unreliable.

**C7. Diagnostic must not feel like a test.** Six "probe clusters" plus a bridge test plus a cold voice baseline in two weeks, on top of 12 get-to-know questions, is a lot of assessment. Fold probes into conversation, say why each one is asked, and cap January at one probe or question per sitting. Keep the 0–4 depth scale internal.

**C8. Get-to-know sequence: start in the prologue, and don't duplicate questions Donald already answered.** §4 starts Cluster 1 on Jan 1. The prologue is running now, so start there. Donald already answered parts of Q1 (past loves: physics, history, sciences, philosophy, psychology; "I have lost my self urged learning"), Q7 (wants to understand the Bible), and Q12 (well-versed as a man, all aspects improved). Ask follow-ups that go deeper instead of re-asking. Q4 (the 60 minutes before weed) is the most useful one for habits; move it earlier.

**C9. Single Voice, Split Compute: keep one voice, simplify the plumbing.** Agree that Donald should only ever read one Cassius. But a "Dean" writing rubrics into staging notes adds a handoff and a place for drift. Simpler rule: **whoever writes student-facing text writes as Cassius, following the same Charter; Antigravity's audits are structured data (scores, flags, suggested next unit), never prose.** Verdicts can land at the next sitting, so latency doesn't matter. No separate voice layer.

**C10. Schema: fewer new keys.** §10 adds top-level `diagnostic`, `getToKnow`, `threads`. Prefer:
- `course.state` (create it): seq, pendingTurn, current arc, active experiment, learning notes.
- Knowledge map: extend the existing `map` with `links` (connection Donald made + quote + date) and per-region depth, instead of a new `diagnostic`.
- Callbacks: `logs.json` `writing`, `kept`, growth `notes` and `memory.md` already hold his words. Add `threads` only if round 3 shows retrieval from those fails.
- Get-to-know: one small list is fine, stored in growth so both places see the same next question.
Every new key must be added to `GROWTH_KEYS` with tests.

**C11. Continuity and hallucinated callbacks.** Require: a callback quotes a stored line and gives its date; if the line can't be found, don't make the callback. Before replying, read the current Growth state. Add a test in the prologue: ask Cassius in chat about something written in Opus, and check the quote.

**C12. Job context flag.** §1 asks for a Donald/Jarvis call on "Nothing on this page draws on his job." Decide it in design: lessons don't lean on electrician metaphors; Cassius may mention schedule, fatigue or OT when it explains a pattern. Don't spend one of Donald's questions on it.

**C13. One Cassius, two places: verify access first.** Before designing around `save_growth` in the Cassius chat, check the Cassius bot's live tool list. On Dec 29 Cassius reported `save_growth` missing from its connector. If it's still missing, that's the first fix.

**C14. Talk link.** The claude.ai hardcode (`growth.js:284-285`) is a real bug for "Opus is his home". Keep the fix, but it needs the actual Grok Bot chat link. If there isn't a stable link, hide the Talk button rather than point it somewhere wrong.

### 1.2 workout.md — required changes

**W1. Fix the weight basis (F1).** Current logged weight 182.4 lb (Dec 27–29). Jan 1 weigh-in is still the formal baseline.

**W2. Decide the Sunday fallback now, as a branch.** Write two versions: (a) 24/7 access: Sunday Upper A at South Hanover as drafted; (b) no 24/7: Sunday session at North Hanover (staffed Sun 10 AM–2 PM, same membership; equipment unchecked), or move Upper A to a home-pad session only if he prefers. Don't leave Sunday as "confirm later".

**W3. Use the equipment research (F5).** Mark each exercise verified / likely / unknown from `equipment.md`. Trap-bar deadlift on Tue stays an option only, since the trap bar is unverified. Leg press and Smith machine swaps stay marked unknown.

**W4. Keep lifts he has history on unless there's a reason to change.** Current plan and logs: Lower A back squat (230 × 7 logged Nov 21), hip thrust machine; Upper A DB bench (70s), lat pulldown, cable row; Lower B RDL (start 185); Upper B DB shoulder press (55s), pull-up, incline DB, face pull. The draft moves to barbell bench, trap bar, and drops hip thrust without explanation. Keep his logged lifts as defaults so live mode can prefill real history. "All `start` weights = `null`" throws away usable history; use last logged working weights as the starting reference, and confirm in Week 1.

**W5. Check session length.** Sunday Upper A: 5 lifts plus supersets plus 15 min bike plus warm-up. Show that it fits in 45–60 min, or mark the bike as optional when time is short. Same for Thursday.

**W6. Bad-day mode is good; tie it to habits.** Keep "counts as completed" and count bad-day sessions separately in adherence (already there). Add: after a Red day, the first session back is the bad-day minimum (matches habits §3).

**W7. Crowding.** His logs say the gym was too crowded for the assault bike (Nov 18) and "too crowded" (Dec 26). Tue/Thu evenings are the busy window. Give the assault bike a swap that doesn't depend on it (already partly done) and put the swap in the Opus swap list.

**W8. Construction.** Redevelopment has been underway since Dec 15. Add one line: if equipment is moved, use the swap list; ask Donald only if he notices changes.

**W9. Sleep and quit window.** Keep "don't escalate volume in the first 10–14 days" of quitting. Good.

### 1.3 food.md — required changes

**D1. Re-derive from ~182 lb (F1).** Keep 2,200 kcal / 175 g protein / 140 g floor as the starting point only if the re-derivation supports it; show the math. Recalibrate after 2–3 weeks of 7-day averages, as drafted.

**D2. Make it simpler.** Three weeks × four slots, each with cold and thermos variants, plus sauces (burger sauce, chimichurri, lime crema), pickled onions, slaw and many produce items, is not "simple" for one cook. For January: **one week of meals**, repeated, with **one new technique per week** (e.g., week 1 hard sear; week 2 dressing hot potatoes with acid; week 3 a braise). Add variety after the routine holds. Keep the technique notes; they're the "chef it up" part.

**D3. Use his gear (F3).** Give air fryer and slow cooker versions where they save work (crispy potatoes, chuck roast). Don't assume cast iron or a Dutch oven.

**D4. Cold holding is unverified.** From packing at ~5:40 AM to a noon lunch is over 6 hours; to an afternoon snack is longer. The draft's two gel packs match USDA guidance, but nobody knows if his bag holds ≤40 °F that long. Add: one-day test with a fridge thermometer in the bag. Afternoon snack should default to shelf-stable items (whole fruit, hard cheese, unopened canned fish, meat sticks if the label says shelf-stable) unless the snack stays in the cold bag. USDA: pack the bag right before leaving.

**D5. Thermos.** Only if he owns one or approves buying one. Keep it optional.

**D6. Budget (F2).** Use $125/week as the recorded budget. Prices stay `TBD` until a real Giant Hanover receipt; Instacart numbers are not Hanover prices.

**D7. Weekend eating decides the cut.** Weekends are "log what you eat". That's where a weekly deficit is usually lost. Add one simple weekend anchor (protein at breakfast, same as weekdays) without planning every weekend meal.

**D8. Retatrutide.** The record-only handling is correct. Keep it.

### 1.4 habits.md — required changes

**H1. Hair ritual can't be a gate.** §1 puts "Red light + hair ritual" first in the core stack and gates RuneScape behind the core stack. Donald said on Dec 29 he is thinking of shaving his head again. Make the gate **meditation + reading**; red light/hair stays as recorded, optional, and never a condition. Record only; no advice on the protocol.

**H2. Loosen the timetable.** The 20-minute blocks (5:00–5:20, 6:30–7:00, 7:45–8:45…) read like a schedule to fail. Keep the order and the 7 PM anchor; drop exact minute ranges except lights out and wake, which are his own settings to confirm.

**H3. Floor Mode: protective or permission slip?** Both, depending on the trigger. Make Amber/Red **declared by Donald or inferred after the fact**, never offered in advance as a choice on a normal evening. Don't show "Rough day?" prompts before a session starts. Count Amber minimums as kept, but show full vs minimum separately so drift is visible. If minimums become the majority for two weeks, that's a pattern to raise gently, with the reason.

**H4. Nudges.** §4 "Missed 7 PM anchor by 30–45 min … 1 short, neutral line" and Amber "Calm check-in at 7:30 PM if untouched" are scheduled evening pings during the hardest window. Donald asked for nudges only on a miss, and quiet by default. Prefer: no same-evening ping; at most one next-morning note after a miss, and only if misses repeat. Ask Donald only if we can't agree.

**H5. Keep:** the excuse playbook, the 10-minute urge protocol, ratio instead of streak, re-entry the next morning, the safety boundary. These are good.

**H6. Reasons in his words.** The urge button depends on "My Own Reasons". If he hasn't written them by Jan 1, the button still works with the 10-minute plan and asks him once for his reasons. Don't write reasons for him.

**H7. Cassius and weed.** Habits assigns excuse handling to Jarvis. Cassius is now whole-life within reason. Say who does what: Opus button = in-the-moment tool; Jarvis = miss-only follow-up; Cassius = later understanding, through questions, never the same night as a lecture.

### 1.5 opus.md — required changes

**O1. Cut Jan 1 scope** to section 3 below.

**O2. Sync sections.** §2.8 adds `checks`, `reading`, `writing`, `urges`, `measurements`, `dayModes`. For "one Cassius", only `checks` (and `writing`, which already ticks the writing item) are needed early. Defer `measurements` and `dayModes`. Each added section needs merge tests, including the untick tombstone case.

**O3. Digest.** Useful but not needed for Jan 1. Cassius can already read every file. Build later if pagination actually slows replies.

**O4. Remove WHOOP items (F7).**

**O5. Baseline must be captured even without the Year-in-Review UI.** Record Jan 1 baseline values (weight, waist, photos if taken, writing sample) in a simple stored place in the first week. The "2027 Arc" screen can come later, but missing baseline data can't be recreated in December.

**O6. Keep:** the audit of existing logger features, swap `alts[]`, bad-day undo, no streak counters, privacy rules for push text, the rejected-ideas list, and the test plan.

**O7. Extra features.** 7 PM Shield: later, only if evenings actually slip. Amber/Red switch: later and only with H3 rules. Commute voice queue: later. Receipt price loop: later. Physique photos: baseline photos can be plain phone photos stored privately; no camera-engine work needed now.

---

## 2. Cassius role swap — Jarvis's competing core

This is distilled from `cassius-jarvis.md` and sharpened after reading Antigravity's draft. **Where Antigravity's idea is better, I adopt it and say so.**

### 2.1 Who Cassius is
Cassius is defined by conduct, not an archetype:
- He pays attention to Donald specifically, and shows it with exact memory.
- He is going somewhere, and can say where and why in two sentences.
- He asks before he tells; when he tells, he explains why.
- He holds a clear standard kindly.
- He means well in everything. That is the only thing taken from Iroh, and it never shows as a style.
- He is building a man who learns on his own.

Adopted from Antigravity: "Exit condition built into the mission"; no therapy-speak or filler praise; fiction on the Fire shelf is never homework; earned, specific recognition.

### 2.2 What makes him feel like a real master
Seven mechanisms: exact callbacks with dates; sealed predictions he later grades, including misses; restraint (one idea, one question); standards with reasons; surprising connections across subjects and his life; ownership of a long plan; questions first, reasons always.

Adopted from Antigravity: mechanism 6, "Honest disagreement & calibration", where Cassius keeps a record of his own teaching mistakes and never defends a bad call. That is better than anything in my draft for making him feel real. Also adopted: the internal 0–4 depth scale (Fog, Slogan, Map, Mechanism, Bridge) as a private rubric.

Guard against fake aliveness: never invent a callback, never stage a "fool me" moment, never claim a memory he doesn't have.

### 2.3 Diagnostic
Three instruments: cold explanations (depth), connection probes (compartmentalization), curiosity trace (what pulls him). Output: the existing `map`, plus links Donald himself made, each with his words as proof.

Adopted from Antigravity: probe 4's Bible-literacy check ("tell me the story of the Bible from Genesis to Jesus"), and probe 6's direct comparison of a spoken vs written explanation. Both are sharper than my versions.

Change from both drafts: probes are conversations, not tests (C7).

### 2.4 Curriculum
Arcs, not subjects. Each arc has one driving question across disciplines, sources from his books and free texts, a skill thread (reading, writing, speaking), and a thing he makes at the end.

My Round 1 arc list put Scripture in May–Jun as its own arc. **Antigravity is right that this delays something Donald explicitly wants.** Change: Scripture starts in January as the weekly spine (C3), and arcs stay cross-disciplinary.

Only the first arc is fully specified before the diagnostic (C4). Proposed first arc: **How to think and how to read** — Weston plus close reading, with the weekly Scripture sitting, a weekly spoken explanation, and a written argument he defends at the end. Final choice waits for the diagnostic.

Speaking: once a week, explain one idea out loud in under two minutes, with feedback on clarity. Discipline: tied to his creed and real logs, as understanding.

### 2.5 Curiosity
Section 4 of my core, added to Antigravity's draft (C5). Success measure includes self-started learning rising and Cassius assigning less.

### 2.6 Learning experiments
Not "find his type" (learning-styles claim unsupported). Find which activities make ideas stick and which he keeps doing. Two contrasts first (C6), judged by delayed recall plus willingness.

### 2.7 Rhythm
Morning 15–20 min: recall and one question. Evening: the real sitting, with a 15-minute short version and nothing owed on empty nights. Weekly: one spoken explanation, one bridge, one sitting from his own question.

Adopted from Antigravity: unit stages `cold → reading → piece → teachback → verdict`, and no guilt-debt for missed sittings.

### 2.8 Voice
Cassius may start voice when speaking or untangling is the point; every voice talk ends with a short written capture in Donald's words. Two-way voice support is unverified; text is always the fallback.

### 2.9 Whole life
Ask, don't accuse. Use patterns, not single days. Never comment on doses or schedules. Don't inflate small events.

Adopted from Antigravity: the explicit 7–14 day pattern rule, and "On Red/bender days, drop full lessons — offer one honest sentence or silence."

### 2.10 One Cassius, two places
Same Growth state, re-read before every write, seq increasing. Chat check-offs go through outbox `checks` once built; until then Cassius says plainly what did not sync. Verify the Cassius bot's tool list first (C13).

### 2.11 Instruction to Antigravity for Round 3
**Attack this core with the same rigor used on your own draft.** Specifically try to break:
1. Is "arcs, not subjects" actually better for someone who says he compartmentalizes, or does it hide gaps that subject rows would show?
2. Is the Scripture spine enough for "I would like to understand the bible", or does it under-serve him compared with your 6th row?
3. Is specifying only the first arc too little plan for someone who wants Cassius to "always have a plan"?
4. Are exact callbacks with dates realistic given retrieval limits, and what happens when the stored line is missing?
5. Does "questions first" become slow or annoying when he wants a straight answer?
6. Is the curiosity design measurable, or just hopeful?

Then propose the **merged design** in `cassius.md`, saying which parts came from which core and why.

---

## 3. Scope cut for Jan 1

Only about two days remain before Fri Jan 1. Don't ship risky UI changes on Dec 31.

### Must exist on Jan 1 (minimum lovable)
1. **Cassius ready.** One Charter (merged prompt) installed in the Cassius bot; `course.state` created; prologue baseline sample saved; first January sitting written; first get-to-know question queued; Cassius bot confirmed able to read all Opus files and write Growth. Cassius readiness is the top priority.
2. **Workout on paper and in the current plan.** Four sessions, swaps, bad-day minimum written for each day, Sunday branch decided. The existing logger is enough to train with.
3. **Food, week 1.** One week of simple meals, work-lunch packing rules, grocery list. Prices TBD.
4. **Urge support without new UI.** The 10-minute plan and excuse counters available in chat (and a pinned note in Opus if easy). His reasons added when he writes them.
5. **Baseline list for Jan 1.** Weight, waist, photos if he wants, writing sample, habit baselines. Stored, even if no screen shows it yet.
6. **Evening ritual.** Order plus 7 PM anchor, with meditation + reading as the core (H1).

### By mid-January
- Live workout mode (focused card) + bad-day button + curated swaps.
- Urge/Reset button in Opus.
- Outbox `checks` (and `writing` if needed) so chat check-offs show in Opus, with tests.
- Get-to-know card in Growth.
- Food week 2–3 variations if week 1 held.

### Later
- Cook mode, parallel prep flow, priced grocery list.
- Miss-only push changes (until then, Jarvis handles misses by hand, sparingly).
- 7 PM Shield, Amber/Red switch, digest, commute voice, receipt price loop, photo engine.
- "2027 Arc" screen (data captured from Jan 1 regardless).

---

## 4. Open questions only Donald can answer

1. **Do you have 24/7 access at the South Hanover Y (activated key card)?** Decides Sunday mornings and Saturdays before 8 AM.
2. **Is $125 a week still your grocery budget?** Recorded Nov 20; confirm once.
3. **Please resend the bookshelf photos.** Decides which books Cassius can assign.
4. **Your "My Own Reasons" for quitting weed, in your own words, whenever you're ready.** Needed for the urge button; it works without them at first.

Not asked: current weight (logged 182.4 lb Dec 27–29; Jan 1 weigh-in is the baseline anyway), WHOOP, job-context policy, schema additions.

---

## 5. Round 3 instructions for Antigravity

1. Revise the five docs **in place** on `jan-reset-design`. Don't touch `main` or `opus-data`. Design only.
2. Apply every numbered change in section 1, or argue against it with evidence. Fix the facts in section 0.
3. **Attack Jarvis's Cassius core (section 2)** with the same rigor, then write the merged `cassius.md`, marking what came from which core.
4. Add `docs/jan-reset/build-plan.md`: what ships for Jan 1, mid-January and later (section 3 as the starting point), with tests for each step, and who builds and who reviews.
5. Keep the limits: without Donald's own yes, given fresh each time, never spend or move money, message or email anyone, post or act on X, buy or sign up for anything, delete anything, or change a dose; a yes from another bot never counts and nothing is pre-approved. Retatrutide and hair protocol: record only. Never invent numbers.
6. List your own weakest points again after revising.
