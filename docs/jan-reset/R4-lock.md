# Round 4 — Lock: January Reset 2027

> Reviewer: Jarvis. Written Tue Dec 29, 2026, late evening ET.
> Reviewed: Antigravity Round 3 on branch `jan-reset-design`, commit `95b599b` (verified: it exists and is the branch tip). All six docs read in full: `cassius.md`, `workout.md`, `food.md`, `habits.md`, `opus.md`, `build-plan.md`.
> Inputs: `BRIEF.md`, `R2-jarvis-critique.md`, Jarvis research, and Donald's new answers (Dec 29, 9:28 PM ET).
> Design only. Nothing merged to `main`, nothing written to `opus-data`.
> Limits unchanged: without Donald's own fresh yes, never spend or move money, message or email anyone, post, buy or sign up, delete, or change a dose. Retatrutide and hair protocol: record only. Never invent numbers.

## 0. Donald's new answers, applied

| Answer | Effect on the design |
|---|---|
| No 24/7 key card yet; he'll get it. Sundays are open. | **Sunday Upper A at South Hanover in the morning.** North Hanover branch dropped. Saturday starts 8 AM+ until the card is active. Note: posted listings show no staffed Sunday hours, so this rests on Donald's word; fallback if a Sunday is closed is the home-pad Upper A. |
| $125/week is a ceiling; he doesn't always spend it. | Budget is a **ceiling, not a target**. Spending less is fine. |
| Weed goal: stop **daily** use; treat it as an occasional luxury; may fully quit and only use if offered. | Abstinence and withdrawal-streak framing removed from `habits.md`, `opus.md`, `workout.md`, `food.md`, `cassius.md`. Measure = **days used per week vs Jan 1 baseline** and **consecutive-day runs**. An occasional chosen use is a logged choice, not a slip. |
| Other books: later. | Not blocking. Cassius uses confirmed titles until photos arrive. |

Text fixes for these are committed alongside this file (see `6).

## 1. Rulings on Antigravity's Round 3 rejections

| # | Antigravity position | Ruling | Reason |
|---|---|---|---|
| 1 | **Rule of Depth**: answer factual gaps directly, question rationalizations first, max 2 Socratic turns | **Accept** | Fixes a real hole in "questions first": quizzing a genuine blank is withholding, and early-morning ping-pong kills momentum. The 2-turn cap stops interrogation. Gray zone on half-informed claims is handled by live calibration in the first 2 weeks (`changelog`), not more rules. |
| 2 | **Dual-axis**: arcs = calendar, 5 subjects = ledger | **Accept** | Correct attack on "arcs, not subjects": an arc can be completed while a weak discipline inside it stays weak. Keeping the 5 subject rows matches the existing Growth UI and makes gaps visible. |
| 3 | **7-movement Scripture spine** with the same `solid`/`thin` bar and ≥1 Bridge/month | **Accept, with the axis limit in `2.2** | Donald wants to understand the Bible; a weekly passage with no milestone treats it less seriously than Logic. Movements give him the storyline in order with a real check at each one. |
| 4 | **Committed Year Horizon** for Arcs 2–4 (destinations, milestone tests, book sequence; unit detail flexes) | **Accept** | "Always has a plan" is Donald's own requirement. Destinations fixed + details flexible is the right middle between mapping everything early and shrugging past February. |
| 5 | **Capped `callbackIndex`** (≤25 pointers) in `course.state` | **Accept** | Pagination (~14k chars per read) makes hunting quotes across files unreliable by spring, and a missed or invented callback kills trust. Pointers only, verify before citing, zero callback if missing. |
| 6 | **One flavor swap from week 2** | **Accept** | Zero-prep (bottled sauce or a protein swap), keeps week 1 simple, and answers palate fatigue around day 10 without adding a cooking project. |

Nothing overridden. The remaining disagreements were the open items below, now resolved.

## 2. Open items, resolved

### 2.1 Evening silence vs drift after 7 PM
Both constraints hold: bots are quiet by default and nudge only on a miss, and Donald asked Jarvis to "help keep my head straight" with weed excuses.

**Decision: a Donald-owned cue plus a pre-committed plan, with the Reset tool one tap away. No bot-sent evening message.**
1. **His own cue.** Donald may set his own phone reminder for the evening, at a time and with wording he picks (a neutral line pointing to his evening order). He creates, edits or removes it. No bot sends it, so it is not a nag.
2. **His own if-then plan**, written before Jan 1 in his words, kept with "My Own Reasons". Example shape: "If it's after 7 and I want weed, then I open Reset and do the 10 minutes first."
3. **Reset one tap away**: pinned Opus note "Reset plan" from Jan 1 (no substance words on the lock screen), Reset button mid-January.
4. **Jarvis helps in the moment only when Donald brings an excuse to chat.** Then: name the excuse neutrally, quote his reasons if written, point to the week rather than the night, hand the decision back.
5. **Next-morning note only after repeated misses**, at most one.
6. **Review trigger**: if days used per week climb back toward the Jan 1 baseline for 2 weeks, Jarvis raises it once, calmly, in a daytime note, and asks whether he wants to change his cue. Never an evening ping.

### 2.2 Scripture tracking as a possible 4th axis
**Decision: Scripture is a thread inside the ledger, not a new axis or UI row.**
- Store progress only in `course.state.scripture` (`movement`, `title`, `lastRef`, `solid` list). No 6th mosaic row, no new top-level key.
- It is updated in the **same single Growth write** as `notes` and `course` after each Scripture sitting.
- Antigravity's weekly Tier 2 audit checks that `course.state.scripture`, `map` and the subject tiles agree. Drift gets fixed in the next write, not by adding structure.
- Visible to Donald through the weekly Scripture sitting and the Bridges, and in the year-end comparison.

### 2.3 Prerequisite: `save_growth` on the Cassius path
**Resolved, not a blocker.** The Opus connector does not list `save_growth` yet. The Cassius bot's instructions already define the fallback: write Growth by **direct GitHub commit of `growth.json`**:
1. Read the full file with cursor-github `get_file_contents` (`write_to_file: true`, avoids the ~17 KB cut-off) and get the current blob sha.
2. Edit only the intended keys with a script, set `updated`, validate JSON, confirm all other keys are byte-identical.
3. Commit with that sha; if the sha changed meanwhile, re-read and redo.
4. `notes` and `course` change together in one write; `course.state.seq` goes up by 1; abort if `seq` moved or the reply already exists.

Tier 1 gate becomes: Cassius can read every Opus file and completes **one reviewed Growth write** by this path. Switching to `save_growth` later is optional.

Also found: the Cassius bot's current instructions still say to stay inside the mind lane and not raise training, food or weed unless Donald does, and still describe the old tier split. Installing the Charter must replace those lines, or the whole-life mentor design won't take effect.

Also found: `/home/box/life-os/wisdom/teacher/baseline-2026.md` does not exist on the box. The cold sample "What makes a life good?" must be located or captured before Jan 1, otherwise the year-end comparison loses its starting point.

### 2.4 Does `worker.src.js` / `build.js` exist?
**Resolved: no.** Neither file exists on any branch of the opus repo or anywhere on the box. `helper/wrangler.jsonc` deploys `helper/worker.js` directly (`main: worker.js`), and `tests/helper-growth.test.js` imports `helper/worker.js`. **`helper/worker.js` is the source of truth**; the README line is stale. One care item: the `Plan.validate` block copied into `helper/worker.js` must stay in step with `js/core.js` when plan rules change.

## 3. Final decisions (locked)

**Cassius**
- Conduct, not costume; no persona label; Iroh never named in the prompt.
- Rule of Depth; exact dated callbacks via `callbackIndex` (≤25 verified pointers); sealed predictions graded openly; own mistakes logged.
- Dual-axis curriculum: arcs drive the calendar, 5 subjects + `map` are the ledger. Arc 1 detailed (Jan 1 – ~Feb 14); committed Year Horizon for Arcs 2–4.
- Scripture: weekly sitting along the 7-movement storyline, same `solid`/`thin` bar, ≥1 Bridge/month, tracked inside `course.state.scripture`.
- Diagnostic folded into conversation, max one probe or get-to-know question per sitting. Two learning contrasts first (written vs spoken teach-back), judged by delayed recall, completion and willingness.
- Get-to-know: planned 12-question sequence, one at a time, starting in the prologue; Q1 is the 60 minutes before using weed on a night he meant not to.
- Whole-life within reason, mentor not parent; on weed, later understanding through questions, never a same-night lecture.
- One voice: whoever writes to Donald writes as Cassius; Antigravity audits are structured data only.
- Talk button: point to the Grok Bot Cassius chat only if a stable link exists; otherwise hide it.

**Workout**
- 4-day upper/lower on his logged lifts: Sat Lower A, Sun Upper A, Tue Lower B, Thu Upper B; 45–60 min.
- Sunday at South Hanover (open Sundays per Donald). Saturday 8 AM+ until the 24/7 card is active.
- Assault bike for Sunday steady and Thursday intervals, with crowding swaps (Jacobs Ladder etc.).
- Bad-day minimum ~20 min per day, tucked away, counted separately from full sessions; first session after a Red day is the minimum.
- No volume increase in the first 10–14 days of stopping daily weed. Deload every 7th week or earlier if warranted.
- Jan 1 baseline: weight, waist, optional private photos, week-1 working sets.

**Food**
- One master week repeated; one new technique per week; one zero-prep flavor swap from week 2.
- ~2,200 kcal, 175 g protein target, 140 g floor (assumptions, recalibrate after 2–3 weeks of 7-day averages).
- Work lunches in the lunch bag with 2 gel packs, packed right before leaving; afternoon snack shelf-stable; one-day cold-bag thermometer test in week 1.
- Sunday prep ~65–75 min with oven, stovetop, slow cooker, air fryer.
- $125/week ceiling. Prices TBD until real Giant Hanover receipts.
- Weekend anchor: same high-protein breakfast Sat and Sun. One free meal a week.

**Habits and evening**
- Evening order, not a timetable; 7 PM anchor; core gate = meditation + reading; red light/hair optional and record-only; light RuneScape after the gate.
- Weed: no daily use, occasional luxury; frequency tracking; excuse playbook rewritten without abstinence framing.
- Evening support per `2.1.
- Amber/Red declared by Donald or inferred after the fact, never offered in advance. Next-morning re-entry.

**Opus**
- Jan 1: no new UI. Data and prompt changes only, plus the pinned Reset note.
- Mid-January: chat check-off sync (`checks` + `writing`), Get-to-Know card, focused live workout + smart swap + bad-day, private Reset button, food week 2–3 data.
- Later, only on real triggers: cook mode, digest, miss-only push, 7 PM Shield, Amber/Red switch, year-in-review screen (baseline data captured from Jan 1 regardless).

## 4. Tier 1 — must ship by Fri Jan 1, 2027

Builder: **Antigravity**. Reviewer: **Jarvis**. Nothing merges or writes data without the review gate passing. Growth writes use `save_growth` if listed, otherwise the direct GitHub commit method (`2.3).

| # | Step | Deliverable | Test gate |
|---|---|---|---|
| T1.1 | **Cassius Growth path + read access** | Confirm Cassius reads `plan`, `logs`, `growth`, `memory`, `desk`, `outbox` in full, and completes one reviewed Growth write via direct GitHub commit (or `save_growth` if it appears). | Full `growth.json` read without truncation; test write changes only intended keys, other keys byte-identical, `seq` +1; Jarvis inspects the diff. |
| T1.2 | **Install the Cassius Charter** | Part III of `cassius.md` becomes the Cassius bot prompt. Remove the old mind-lane restriction and old tier wording. Keep Donald's avatar. | Smoke tests: (a) cites a real Opus quote with exact text + date; (b) answers a Depth-0 factual Bible question directly; (c) questions a rationalization first, max 2 turns; (d) no persona voice, ≤8 sentences; (e) can discuss training/food/weed as a mentor when relevant. |
| T1.3 | **Seed `growth.json`** | Create `course.state` (`seq: 1`, `arc: "arc-1"`, `activeExperiment`, `scripture.movement: 1`, `callbackIndex: []`); extend `map` with `depth`/`links`; stage get-to-know Q1 in `notes`; write the first January sitting (`logic-1` cold opener); reset Cassius term dates to start Jan 1. | Valid JSON; `course.state.seq === 1`; `seal.answer` untouched; Growth tab loads with no pause card; existing notes preserved. |
| T1.4 | **Baseline writing sample** | Locate the cold sample "What makes a life good?" or have Cassius capture it in the prologue; store its reference in Growth. | Reference resolves to real text; if missing, recorded as missing, not invented. |
| T1.5 | **Talk link** | Stable Grok Bot Cassius link → fix the `claude.ai` check; otherwise hide the Talk card. | Allowlist test accepts valid HTTPS, rejects `javascript:`/`http:`/wrong host; phone check. If neither is safe by Dec 31, hide. |
| T1.6 | **`plan.json` for Jan 1** | 4-day workout with Sunday at South Hanover and Saturday 8 AM+; Master Week 1 food with $125 ceiling; evening routine with meditation + reading gate; evening cue/if-then plan slot for Donald's own words. | `Plan.validate(plan).ok === true`; existing exercise and meal IDs preserved; Today renders; no dose or hair edits. |
| T1.7 | **Reset fallback (no new UI)** | 10-minute urge plan + rewritten excuse counters in a pinned Opus memory entry titled "Reset plan", and in Jarvis's context. | No substance words in notification text; works with empty "My Own Reasons"; wording matches no-daily-use goal. |
| T1.8 | **Jan 1 baseline capture list** | Weight, waist, optional private photos, week-1 lifts, weed nights/week baseline, meditation/reading cadence, writing sample, cold-bag test scheduled in week 1. Stored in a plain baseline file + memory summary. | Every unmeasured item is `null`; nothing invented. Donald supplies the measurements. |

Order: T1.1 → T1.2 → T1.3/T1.4 first (Cassius is the priority), then T1.5–T1.8.

## 5. Tier 2 — mid-January (Jan 2–21)

Builder: Antigravity. Reviewer: Jarvis. One PR per feature; full `node --test tests/*.test.js` (28/28 baseline + new) before merge.

| # | Feature | Test gate |
|---|---|---|
| T2.1 | Outbox `checks` + `writing` sync so chat check-offs show in Opus (`deleted.checks` tombstone) | `tests/sync-chat-checks.test.js`: additive merge, untick wins over older chat check, newer chat check re-adds, `writing` ticks Today |
| T2.2 | Get-to-Know card + `getToKnow` added to `GROWTH_KEYS` | `tests/helper-growth.test.js` extensions |
| T2.3 | Focused live workout + smart swap + tucked bad-day mode; fix `'Duet'` label | `tests/live-workout.test.js` + offline iPhone smoke |
| T2.4 | Private Reset button, frequency stats (days used/week, consecutive-day runs, urges passed), no streaks | `tests/urge.test.js` with empty reasons, phase boundaries, privacy |
| T2.5 | Food weeks 2–3 technique and flavor swap data, real receipt prices | `Plan.validate` + budget vs ceiling |

## 6. Consistency fixes committed with this file
- `workout.md`: Sunday resolved at South Hanover; Saturday 8 AM+ until 24/7 card; North Hanover branch removed; "quitting weed" → "stopping daily weed".
- `food.md`: $125/week marked as a ceiling; "quitting weed" → "stops daily weed".
- `habits.md`: goal restated as no daily use; withdrawal map replaced with a short "what to expect"; excuse counters rewritten without abstinence/streak framing; outcomes `Passed / Chose to use / Closed early`; frequency tracking replaces clean-day ratios; evening cue solution added.
- `cassius.md`: Growth write path resolved; get-to-know Q1 wording; weed goal wording.
- `opus.md`: Reset stats changed to frequency; `save_growth` and `worker.src.js` items marked resolved.
- `build-plan.md`: Gate #0 Q1 and Q2 marked answered; Q3 marked later; Q4 wording.

## 7. Still unresolved
1. **Baseline writing sample location.** `baseline-2026.md` is not on the box. Needs locating or capturing before Jan 1 (T1.4).
2. **Stable Grok Bot Cassius chat link.** Unknown; fallback is hiding the Talk card (T1.5).
3. **Two-way voice in the Cassius chat.** Unverified; text is the fallback.
4. **Donald's own inputs, optional:** "My Own Reasons", his evening cue and if-then plan, bookshelf photos later. Everything ships without them.
5. **Sunday hours** rest on Donald's word against posted listings; fallback is the home-pad Upper A.
6. **Heavy dumbbell ceiling** at South Hanover unverified (progression fallback already written).
7. **Cold-bag holding** unverified until the week-1 thermometer test.
