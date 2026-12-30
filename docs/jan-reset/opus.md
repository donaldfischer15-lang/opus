# Opus — Product, Architecture, Schema & Test Plan (Jan Reset 2027)

> Status: Round 1 Design (Antigravity -> Jarvis adversarial review).
> Scope: Design only. **No code changes, no `plan.json` / `growth.json` / `opus-data` writes in Round 1.**
> Base version audited: **Opus `1.53.0`** (`js/core.js:5`), **Helper `1.28.0`** (`helper/worker.js`, `tests/helper-growth.test.js:45`), **28/28 existing pure-logic tests passing** (`node --test tests/*.test.js`).

> **Design North Star:** *Make Opus so frictionless and honest at 5:15 AM, 5:45 PM in the squat rack, Sunday at Giant, and 8:15 PM during a weed urge that Donald would feel weird NOT opening it.* Zero gamified noise. Zero bloat.

---

## 1. Codebase Audit — What Already Exists vs. Actual Gaps

Several "approved features" are **partially or largely built** in Opus 1.53.0. Rebuilding them would waste time; the specs below target the **exact delta**.

| Feature | Already Exists in Opus 1.53.0 | Actual Gap / What Must Change |
|---|---|---|
| **Live workout mode** | `js/tabs/train.js` already has full-screen `openLogger`, wake lock (`ui.wake(true)`), `defaultsFor` prefilling from `T.lastFor`, `T.suggest` progressive overload + `"Use X"` button, `Opus.rest` auto rest timer, plate math (`plateView`). | Logger renders **all exercises in one vertical scroll**, NOT **one exercise at a time** (focused card mode w/ big thumb targets). Progressive overload `"Add weight"` requires spotting a small `.sug` line and tapping `"Use X"` — needs loud, unmistakable 1-tap accept. Add optional `List` toggle for quick overview. |
| **Swap button** | `js/tabs/train.js:292-297` (`bSwap`) opens `pickExercise` with `opts.near`, sorting same-family lifts from `js/library.js` (~370 lifts). | Shows *all* same-family library lifts regardless of South Hanover YMCA availability; wipes `blk.start` + `blk.cue`. Needs **curated `alts[]` per exercise/block** (instant 1–2 Y-verified equivalents + home pad option), `"This session only" vs "Always swap"`, and prefill from the alt's own prior history (`T.lastFor(alt)`). |
| **Bad-day mode** | `train.js` has `adjustLine` (`training.adjust[date]`) for dated set reductions & `optional: true` blocks. | **No one-tap `"Bad day · 20 min"` / `"At home · pad"` button** on Today/Body hero card or logger header. Needs `badDay` + `homeFallback` block specs on workouts, instant undo before first logged set, and `mode` tag on saved `workouts[]` (counts as completed!). |
| **Cook mode** | `js/tabs/food.js` already has `mealSheet` (`parts`, `ingredients`, `prep`), `prepCard`/`prepSheet` (`food.js:576-604`), `groceryCard` (`food.js:533-574`) with `Opus.receipts.lastPrice`. | (1) No **step-by-step Cook Mode** (1 card/step, wake lock, embedded step timer, ingredients *for that step*, serving multiplier, big thumb buttons). (2) `Plan.prepSteps` lists steps *serially by meal* instead of **parallel Sunday kitchen flow** (`food.prepFlow`). (3) Grocery list shows past single-item prices *only* after scanning a receipt — no **pre-checkout `"Est. Cart: $X / $125 budget"`** (`food.prices`). |
| **Urge button (weed)** | **None.** | Net-new private module (`js/urge.js`): discreet label (`"Reset"` / `"Hold steady"` — configurable, never screams `"WEED"`), Donald's verbatim `"My Own Reasons"`, 10:00 phased urge-surf timer w/ wake lock, Excuse Spotter chips, honest non-shaming outcome log (`urges[]`), **zero reset-to-zero streak counter**. |
| **Nudges (miss-only)** | `helper/worker.js:754` (`sendDue`) **already skips** push events ticked off in `logs.json` `checks[date]`. | Alerts currently fire *at* scheduled time (proactive nagging) rather than after a miss window. Add `nudgeMode: "miss-only"` + `graceMinutes`, max **2 nudges/day cap**, Amber/Red silence, and deep-link to exact tab/sheet. |
| **Cassius sees all of Opus** | `read_opus_file` reads `plan`, `logs`, `outbox`, `growth`, `desk`, `memory`, `whoop` (14k-char paginated chunks). | Multi-file paginated reading is slow & error-prone for daily chat. Add read-only **`read_opus_file file "digest"`** (~3–5k char pre-computed snapshot across mind, body, food, money, urges, baseline diff). |
| **Chat check-offs sync** | `grok.json` (`js/sync.js:183-198`) supports 13 outbox sections (`weights`, `money.*`, `workouts`, `eaten`, `labs`, `pets`, `supps`, `remember`, `receipts`). | **Missing** `checks`, `reading`, `writing`, `urges`, `measurements`! Add additive validated sync + conflict rules so phone unticks always win over older chat writes. |
| **Growth Get-to-Know** | **None.** (`growth.js` has Lamp, sitting, recall, seal, notes, course, talk, scroll, changelog, library.) | Add 1-at-a-time queued question card (`getToKnow` in `growth.json`, answers saved in `logs.json` `writing` w/ `kind: "profile"`, `on: "gtk:<id>"`). |
| **Year-in-Review** | Today › Trends has weight, lifts, debt, % day done charts (`js/tabs/today.js:217-263`). | No **Jan 1, 2027 baseline vs. quarterly / Dec 31 side-by-side** snapshot across Mind, Body, Money, Habits. Add `snapshots[]` + `"2027 Arc"` sheet (blanks stay `—`, never interpolated). |

### Bonus Bug / Debt Audit Findings (Fix During Build Phases!)
1. **Hardcoded Claude Duet link (`js/tabs/growth.js:284-285`):** `TALK = 'https://claude.ai/messages'` and domain regex `/^https:\/\/claude\.ai\/.../` reject Grok Bot Cassius URLs! **Must fix** so Talk opens the Grok Bot Cassius chat.
2. **Hardcoded `"Duet"` default (`js/tabs/train.js:66,106`):** `a.by || 'Duet'` should default to `'Jarvis'` / `'Cassius'` (or display `a.by` cleanly).
3. **Helper version lag (`js/sync.js:21`):** Expects `HELPER = '1.27.6'`, while `helper/worker.js` is already `1.28.0`.
4. **`pause146` auto-pause hook (`js/tabs/growth.js:929-939`):** Sets `m.paused = '2026-11-30'` if `lastActive <= '2026-12-01'`. Verify `pause146` won't accidentally re-pause on a fresh device restoring pre-Jan-1 logs!
5. **WHOOP status mismatch:** `js/breath.js:1` says `(WHOOP metrics removed in 1.49.0)`, yet `GUIDE.md` §8 and `helper/worker.js:1560` still run `whoopScheduled`. Confirm whether Donald still uses WHOOP; either remove dead docs/polling or explicitly surface it.
6. **Helper build source missing:** `helper/README.md` says `worker.js` is built from `worker.src.js` via `node build.js`, but **neither exists in this repo** (only `helper/worker.js` is tracked). Clarify source-of-truth before editing `helper/worker.js`!
7. **Hard-gate `GROWTH_KEYS` (`helper/worker.js:442`):** Strictly rejects new top-level keys in `growth.json`. Any new key (`diagnostic`, `getToKnow`, `threads`) must be added there + covered by `tests/helper-growth.test.js`.

---

## 2. Detailed Feature Specs (Approved Set)

### 2.1 Live Workout Mode (Focused 1-Exercise View)
- **Default view in `openLogger`:** **Focused Card** (one exercise fills the screen; big `56px` thumb targets for `-1` / `+1` rep & `"Log Set"`). Top progress rail shows tiny dots per exercise (`done` / `now` / `ahead`); swipe or tap `‹ Prev` / `Next ›` to jump; small `"All"` button toggles back to existing scrolling list.
- **Prefill & Progression banner:** Prefills **last session's exact weight/reps** *unless* `T.suggest(blk).kind === 'up'`, in which case a crisp gold pill reads **`ADD WEIGHT: 185 → 190 lb · aim 6`** with one-tap **`Accept 190`** (still lets Donald keep 185 if today feels heavy).
- **Auto rest timer:** Starts immediately on `"Log Set"` (uses `Plan.restFor(blk.ex)`), big countdown inside card header + `−15 / +15 / Skip`, haptic/chime at 0 (already handled by `Opus.rest`). Auto-advances to the next exercise *only after* last set + chime (or user tap), never ripping the screen away mid-edit!
- **Plate math inline:** For barbell/base-loaded machines, shows plate stack immediately beneath the weight input (reuses existing `plateView`).
- **Offline safety:** Zero network calls needed mid-gym; `Store.data.active` persists after every tap.

### 2.2 Smart Swap Button (YMCA-Verified Equivalents)
- Tapping **`Swap`** on the focused card opens a tight **3-tier sheet** (instead of dumping 370 lifts first):
  1. **Instant equivalents** (`blk.alts` / `ex.alts`, filtered by gym availability flag `ymca-sh` / `home`), showing last weight used on that alt if history exists!
  2. **Same-family library lifts** (existing `opts.near` logic).
  3. **Search all** (existing `pickExercise`).
- Toggle at bottom: **`Just today`** *(keeps plan intact; logs under alt `ex` ID so alt's PRs stay clean!)* vs. **`Replace in plan`** *(updates `training.workouts[id].blocks`)*.
- **Fix existing bug-like behavior:** Keep `cue` from the *new* alt exercise (not blanked out), and pull `T.lastFor(newEx)` into drafts instead of starting empty.

### 2.3 Bad-Day Mode (One Tap = ~20-Min Minimum)
- Entry points: Small subtle pill on Today/Body workout hero (`"Rough day? 20 min"`) + inside logger header menu (`"Switch to Bad-Day / Home Pad"`).
- **Two instant presets** (defined in `plan.json` per workout):
  - `badDay` (Gym ~20 min: 2 main lifts × 2 sets @ RIR 2–3 + short optional bike/walk).
  - `homeFallback` (Home 10-ft pad, zero equipment, ~15–20 min).
- Saves original `blocks` inside `active.fullBlocks` so Donald can tap **"Back to full session"** anytime before finishing.
- Marks saved workout record with `mode: "bad-day"` or `"home-pad"`. **Counts 100% as a completed workout on Today's arch** (and `T.suggest` ignores `bad-day` / `home-pad` low-volume sets from triggering a 10% weight reset!).

### 2.4 Cook Mode + Parallel Sunday Prep + Priced Grocery List
1. **Cook Mode (from any meal or Sunday Prep):**
   - Full-screen sheet with **wake lock (`ui.wake(true)`)**.
   - **1 step per card**, large readable type (arm's-length legible on kitchen counter!), showing **only the ingredients + amounts used in THIS step** (no scrolling back up with raw-beef hands!).
   - Inline **`Start 20:00`** timer chip wherever a step has `timer` (minutes) — runs concurrently with a small stacked timer strip so oven + stovetop timers don't collide!
   - Big bottom `‹ Back` / `Done → Next` bar (>=52px tall). Optional `×1 / ×2 / ×5` batch scaler.
2. **Parallel Sunday Prep (`food.prepFlow`):**
   - Ordered timeline cards (`0:00`, `0:10`, `0:25`, ...) grouped by kitchen phase (`Preheat` / `Chop` / `Oven` / `Stove` / `Sauce` / `Cool & Freeze`) instead of meal-by-meal serial list. Falls back gracefully to `Plan.prepSteps` if `prepFlow` is absent.
3. **Priced Grocery List (`food.prices`):**
   - Sticky top bar: **`Est. Cart: $XX.XX / $125 budget`** *(showing `"$XX.XX across 9 of 14 items · 5 unpriced"` — **NEVER invents missing prices**!)*.
   - Item prices auto-populate from `Opus.receipts.lastPrice` (Giant Hanover scans), overridable per item with 1 tap (`estPrice`, `unitPrice`, `asOf`, `store: "Giant"`).

### 2.5 Urge Button (Private · No Streak Shaming)
- **Discreet access:** Compact pill on Today header (or pinned bottom bar slot only during 6 PM–11 PM — **configurable label**, default `"Reset"`, never `"WEED URGE"` in view of coworkers!) + inside Amber/Red banner.
- **Opens calm full-screen sheet (`js/urge.js`):**
  1. **My Own Reasons** — Donald's exact verbatim lines (stored in `plan.json` `habits.urge.reasons` — **read-only to bots**, only Donald edits!).
  2. **10:00 Urge-Surf Timer** (wake lock + subtle vibrating/chime transition at `2:00` and `6:00`):
     - `0:00–2:00` *State break* (cold water, stand up, 5 slow exhales 4s in / 6–8s out).
     - `2:00–6:00` *Name the real need* — 1-tap tag (`Bored` / `Stressed` / `Tired` / `Lonely` / `Habit` / `Hungry` / `Drinking` / `Other`) + optional **Excuse Spotter** chip (`"Just tonight"`, `"Start Monday"`, `"Can't sleep"`, etc.) showing Donald's/Jarvis's 1-line counter.
     - `6:00–10:00` *One tiny switch* — random/picked 4-min reset (20 squats, cold air outside, tea/sparkling water, 2 pages reading, or `"Vent to Jarvis"` deep link).
  3. **Outcome buttons (honest, zero judgment):** `Rode it out` · `Still chose to use` · `Closed early`. Optional 1-line note.
- **Privacy:** Stored in `logs.json` `urges[]` (`{ id, date, at, durationSec, need, excuse, outcome, note, by }`). **Zero lock-screen push notifications ever contain substance keywords.**
- **Zero streak shaming:** Displays quiet stats only — *"Ridden out this month: N"* and *"Clean days: X / Y"*. No red flames, no reset-to-0 counters.

### 2.6 Miss-Only Nudges from Jarvis
- Extends `js/notify.js` + `helper/worker.js` `sendDue`:
  - `nudgeMode: "miss-only"` + `graceMinutes` per kind (e.g., workout `+45m`, morning anchor `+90m`, evening 7 PM stack at `19:30` if core untouched).
  - Before sending, `sendDue` re-reads `logs.json`: skips if completed in `checks`, if a `workout` exists that date, if an `urge` was logged within 2 hours, or if `dayMode === 'red'` (bender floor silence — only morning Re-Entry ping allowed!).
  - **Hard cap:** `maxNudgesPerDay: 2` (excludes bills/calendar/oneoffs Donald opted into). Quiet hours respected (`lightsOut` → `wake`).
  - Tap deep-links directly into the right action (`#today?urge=1`, `#train?badday=1`, `#today?shield=1`). *(Note: iOS Web Push does not support inline text reply; keep tap actions simple deep links.)*

### 2.7 Compact `digest` Tool for Cassius & Jarvis
- Add virtual read-only target `file: "digest"` to `read_opus_file` in `helper/worker.js` (~3–5k chars, single tool call — zero pagination!).
- Returns JSON summary: `date`, `dayMode`, `baselineDiff` (Jan 1 vs latest), `weights` (latest, 7d avg, 14d delta), `training` (last 14d sessions + modes + stalled lifts), `food` (7d avg kcal/protein vs `140g` floor, unlogged days), `habits` (last 7d weed-free ratio, urges count + top 2 needs/excuses, 7 PM core completion), `money` (free cash, debt total, weekly food spend), `growth` (`course.current`, `course.state`, `pendingTurn` age, active experiment, `getToKnow` current ID, last 3 verbatim `threads[]`), `limitsReminder` (`recordOnly: [retatrutide, hair]`).

### 2.8 Chat Check-Off Sync (`grok.json` -> `logs.json`)
- Expand `GROK` in `js/sync.js:183` and `add_to_outbox` in `helper/worker.js` from 13 → **17 sections** (plus `dayMode`):
  - `checks`: `[{ id, date, item, at, by }]` — **strictly additive** into `logs.json` `checks[date]`, *unless* Donald explicitly unticked that `item` on the phone **after** `at` (uses `deleted.checks` tombstone `{ "<date>:<item>": "<iso>" }`!).
  - `reading`: `[{ id, page, done, date, at, by }]` — latest `at` wins.
  - `writing`: `[{ id, date, kind, unit, on, prompt, text, words, sentences, source, unprompted, at, by }]` — carries voice talk-through transcripts / chat-completed teach-backs / Get-to-Know answers.
  - `urges`: `[{ id, date, at, need, excuse, outcome, note, by }]` — additive, tombstone-aware.
  - `measurements`: `[{ id, date, waistIn, chestIn, armIn, thighIn, note, at, by }]` — latest `at` wins.
  - *(And `dayModes`: `[{ date, mode: "green"|"amber"|"red", at, by }]` — latest `at` wins, phone beats bot if same timestamp!)*

### 2.9 Growth "Get to Know Donald" Card & Year-in-Review ("2027 Arc")
- **Get-to-Know Card (`growth.js`):** Single collapsible card below Course (shows **1 queued question at a time**, *Why we're asking*, quick textarea + `"Talk it through"` deep link + `"Skip for now"`). Answered items move to a quiet `"What we know"` sheet and save into `logs.json` `writing` (`kind: "profile"`, `on: "gtk:<id>"`).
- **Year-in-Review (`"2027 Arc"`):** Accessible from Today › Trends (and a quiet Dec 2027 banner). Reads quarterly `snapshots[]` (`2027-01-01`, `04-01`, `07-01`, `10-01`, `12-31`) side-by-side: **Body** (weight 7d avg, waist, 4 lift e1RMs, Assault Bike 5-min, physique photo link), **Habits** (weed-free ratio, urges ridden out, avg Red->Green recovery, 7 PM core %), **Mind** (solid/thin units, diagnostic depth shifts, Scroll word count, unprompted inquiries, Dec 2026 vs current `"What makes a life good?"` answer!), **Money** (total counted debt, net worth if known, avg weekly food spend vs `$125`). **Missing = `—`, never interpolated or guessed.**

---

## 3. Extra Features Pass (High-Leverage Only + Rejected List)

### Proposed Additions (5 Only — Each Earned Its Spot)
1. **7 PM "Shield" View (1-tap calm evening mode):** Auto-suggested at `19:00` (optional toggle). Hides work/bills/tomorrow's clutter on Today and leaves **only**: Red light/hair core, Meditation, Reading, RuneScape gate (locked visually until core done, soft — never blocks Donald!), Lights-Out countdown, and the Reset/Urge button. *Massive ADHD friction cut during the hardest window.*
2. **Global Amber / Red Day Switch ("Floor Mode"):** One tap on Today header (or chat command via `dayModes`). Simultaneously shifts Today (3–4 pilot-light rows only), Body (offers Bad-Day/Home Pad), Growth (pauses full sittings, offers 1 voice line/Quiet), Food (shows `140 g protein` bar instead of full 4-meal grid), and Push nudges (silences non-morning alerts on Red). Next morning auto-surfaces the **24-hour Re-Entry Checklist** (water, protein, 10-min walk, 1-line debrief).
3. **Commute Voice Queue + 1-Tap Audio Capture:** Extends `js/voice.js` (already built!) with *"Recall Quickie"* (2–3 min spoken delayed-recall prompt for the drive) + a **1-tap iOS Shortcut / deep link** to open Grok Bot Cassius voice mode directly. Zero new server needed.
4. **Receipt → Grocery Price Loop Alert:** Extends `js/receipts.js` + `food.prices` so after snapping a Giant receipt, Opus updates item `lastPrice` AND flags big jumps on the next grocery list (`"93/7 beef up vs. last time — check chuck roast sale"`). Uses existing receipt parser!
5. **Quarterly Physique Photos (Reusing `js/hair.js`'s Proven Camera Engine):** Extracts the IndexedDB + ghost-overlay capture helper from `js/hair.js` into a shared utility for **3-angle body check-ins** (front, side, back) uploaded privately to `opus-data/body-photos/`. Zero duplicate camera code! *(Keep strictly separate from `hair/`.)*

### Rejected Ideas (With Reasons)
- **Streak flames, XP, badges, leaderboards:** Actively harmful during weed/bender recovery (triggers Abstinence Violation Effect).
- **Custom in-app AI chat UI inside Opus:** Duplicates Grok Bot chat, bloats vanilla JS codebase, breaks voice; deep-link + `grok.json` sync is cleaner and more reliable.
- **Social feed / accountability sharing:** Private life app; social exposure kills honesty on urges and benders.
- **Auto-ordering Giant groceries / auto-moving money:** Directly violates Donald's standing approval wall.
- **Screen-time / RuneScape blocker spyware:** Invasive, unreliable in iOS PWA, easy to bypass; soft self-tapped gate respects adult agency.
- **Micro-score rings / barcode gamification:** Already have `micros` + food camera; scoring tweaks feed ADHD perfectionism.
- **Dose / bloodwork / retatrutide optimizer:** Strictly forbidden by standing limits.
- **Framework rewrite (React/Next.js + Postgres):** Current static vanilla JS + GitHub repo + Cloudflare Worker is free, instant, offline-first, and already passes 28/28 unit tests. Zero reason to torch it.
- **Adding a 7th bottom tab ("Habits" or "Year"):** Crowds mobile tab bar; Today + 7 PM Shield + Trends › 2027 Arc keep navigation clean.

---

## 4. Schema Changes Summary

All additions are **optional & backwards-compatible** (`Plan.validate` and `growth.js` keep working with existing data files).

- **`plan.json`:**
  - `training.exercises[id]`: optional `alts: [exId]`, `gym: "ymca-sh" | "home" | "all"`, `verified: boolean`.
  - `training.workouts[id]`: optional `badDay: { minutes, blocks, note }`, `homeFallback: { minutes, blocks, note }`.
  - `food`: optional `prepFlow: [{ at, phase, minutes, timer, text, mealIds }]`, `prices: { "<itemKey>": { estPrice, unitPrice, store, asOf } }`.
  - `habits` *(new optional top-level key)*: `{ urge: { label: "Reset", reasons: [], excuses: [{ id, line, counter }], switches: [] }, runescape: { capMinutes: 45, gateAfter: ["hair", "meditate", "read"] }, shieldStart: "19:00", maxNudgesPerDay: 2 }`.
  - `mind.cassius` *(new optional)*: `{ voiceOk, preferredWindow, allowWholeLife, allowJobContext }`.
- **`logs.json`:**
  - New optional lists (added to `KEYED` + `TOMBS` in `js/sync.js`): `urges[]`, `measurements[]`, `dayModes[]`, `snapshots[]`, `bodyPhotos[]`.
  - `deleted.checks`: `{ "<date>:<item>": "<iso>" }` tombstone map so unticking on phone blocks older chat `checks` resurrection.
  - `workouts[]`: optional `mode: "full" | "bad-day" | "home-pad"`.
  - `writing[]`: allow `kind: "profile"`, `on: "gtk:<id>"`, optional `source: "phone"|"chat"|"voice-chat"`, `unprompted: boolean`.
- **`grok.json` (`GROK` in `js/sync.js` + `helper/worker.js` `add_to_outbox`):**
  - Add: `checks`, `reading`, `writing`, `urges`, `measurements`, `dayModes`.
- **`growth.json` + `helper/worker.js:442` `GROWTH_KEYS`:**
  - Add top-level keys: `diagnostic`, `getToKnow`, `threads`.
  - Update `js/tabs/growth.js:284-285` `talk.url` allowlist & fallback; `js/tabs/train.js:66,106` `'Duet'` default; `js/sync.js:21` `HELPER` constant (`'1.28.0'+`).
- **`push.json`:**
  - Event entries gain optional `nudgeMode: "miss-only"`, `graceMinutes`, `skipOnRed: true`, `deepLink`.

---

## 5. Build Phases (Realistic Around Dec 30 → Jan 1!)

> **Honest schedule note:** Only ~48 hours remain before Fri 2027-01-01. **Do NOT push risky untested UI rewrites on Dec 31!** Launch clean on Jan 1 with Phase 0, then ship Phase 1–3 incrementally.

| Phase | Target Window | Deliverables | Go/No-Go Risk |
|---|---|---|---|
| **Phase 0 — Launch Ready (Zero App Breakage)** | **Dec 30–31** | After Round 2 + Donald's yes: populate Jan 1 `plan.json` (workouts w/ `null` starts, food Week A–C, evening routine, `health.reference` check), seed `growth.json` (diagnostic opener, Get-to-Know Q1, `talk.url` fix once domain confirmed), verify `pause146` doesn't fire, stash Donald's `"My Own Reasons"` in Memory/pinned note as Day-1 Urge fallback. Verify `worker.src.js` pipeline. | Very low — data & 2-line config fix only. |
| **Phase 1 — Core Reset Loop** | **Jan 1–7** | `js/urge.js` (`Reset` button + 10m timer + `urges[]` log), Amber/Red `dayModes` + Bad-Day/Home-Pad 1-tap toggle, `train.js` focused 1-exercise mode + Smart Swap `alts[]`, `helper/worker.js` `GROWTH_KEYS` + `digest` tool, `grok.json` additive `checks`/`reading`/`writing`/`urges` sync, Growth Get-to-Know card. | Medium — sync & helper changes require full test pass first. |
| **Phase 2 — Friction Killers** | **Jan 8–21** | Miss-only push nudges (`graceMinutes`, 2/day cap, Red silence), Cook Mode (wake lock + multi-timer + step ingredients), Parallel `food.prepFlow`, Priced Grocery List (`Est. Cart` + Giant receipt loop), 7 PM Shield view. | Low–medium — mostly additive UI sheets. |
| **Phase 3 — Depth & 2027 Arc** | **Jan 22–Feb 15** | `snapshots[]` + `"2027 Arc"` Year-in-Review sheet, extract `hair.js` camera helper for quarterly `body-photos/`, Commute Voice Queue (`Recall Quickie`), clean up dead `Duet`/WHOOP docs mismatch. | Low — polish & long-horizon tracking. |

---

## 6. Test Plan (Extending `node --test tests/*.test.js`)

Existing baseline: **28/28 pass** (`561 ms`). Keep every new feature testable in pure logic via `tests/harness.js` before UI wiring.

### New Pure-Logic Test Files
1. **`tests/sync-chat-checks.test.js`:**
   - Additive `grok.json` `checks` merges cleanly alongside phone `checks`.
   - Phone unticks item at `T2` → older chat check at `T1` does **not** resurrect it (`deleted.checks` tombstone wins); newer chat check at `T3` re-adds cleanly.
   - `reading`, `writing` (`source: "voice-chat"`), `urges`, `measurements`, `dayModes` round-trip without dropping unknown fields or phone edits.
2. **`tests/live-workout.test.js`:**
   - Focused-card index navigation, `Swap` preserves alt's `cue` & pulls `T.lastFor(alt)`, `"Just today"` vs `"Replace in plan"`.
   - `badDay` / `homeFallback` toggle preserves `fullBlocks` for undo; saved `mode: "bad-day"` counts as complete on Today **and** is excluded from triggering a 10% weight reset in `T.suggest`.
3. **`tests/urge-and-modes.test.js`:**
   - 10:00 timer phase boundaries (`0–120s`, `120–360s`, `360–600s`).
   - Stats compute **ratio** (`clean / total`) and **urges ridden out**, NEVER resetting to 0.
   - `Red` mode mutes non-morning push events & switches Food view goal to `140 g` floor; next-morning Re-Entry triggers cleanly.
4. **`tests/cook-mode.test.js`:**
   - Parallel `prepFlow` rendering + fallback to serial `Plan.prepSteps`.
   - Batch scaler (`×2`, `×5`) updates per-step amounts accurately.
   - `Est. Cart Total` ignores `null`/unpriced items **without** inventing `0` or fake prices; displays exact `pricedCount / totalCount`.
5. **`tests/miss-nudges.test.js` (extends `helper-growth.test.js`):**
   - `miss-only` waits until `scheduledAt + graceMinutes`, skips when checked off or workout logged or Red mode active.
   - Daily cap (`maxNudgesPerDay: 2`) enforces ceiling.
   - **Privacy assertion:** No generated push payload `title`/`body` ever contains weed/retatrutide/supplement names.
6. **`tests/digest-and-growth.test.js`:**
   - `GROWTH_KEYS` accepts `diagnostic`, `getToKnow`, `threads`; still rejects retired `ledger`/`subjects` and keeps `seal.answer` immutable.
   - `digest` output stays `< 6,000 chars`, computes 7d avg weight/protein/weed-free ratio accurately, leaves unknown values `null` (never `0` or `NaN`!).
   - `snapshots` Year-in-Review diff handles missing Jan 1 or mid-year fields as `—`.
   - `talk.url` accepts Grok Bot Cassius URL and blocks unsafe schemes (`javascript:`, non-HTTPS).

### Manual iPhone PWA Smoke Checklist (Before Each Phase Rollout)
- Home-screen standalone mode: no clipped footer/safe-area overlap, wake lock holds on **Live Workout**, **Cook Mode**, and **10:00 Urge Timer**.
- Offline test (airplane mode mid-gym): log 4 sets, swap 1 lift, restart app → resumes intact, syncs cleanly on reconnect.
- Greasy-hands test: Cook Mode buttons >= 44×44 pt, step timer chime fires with screen locked or awake.
- Privacy check: screenshot lock screen after test push & inspect Today header label (`"Reset"`) from arm's length.
- Sync safety: confirm `backups/opus-backup-2027-01.json` is written on first Jan 2027 sync and existing `logs.json` rows are 100% preserved.
