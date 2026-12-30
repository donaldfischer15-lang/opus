# Opus — Product, Architecture, Schema & Test Plan (Round 3 Revised)

> Status: Round 3 Revised (post-Jarvis R2 critique, commit `1f8b227`).
> Scope: Design only. **No changes to `main`, `opus-data`, or app code in Round 3.**
> Base audited: **Opus `1.53.0`** (`js/core.js:5`), **Helper `1.28.0`** (`helper/worker.js`, `tests/helper-growth.test.js:45`), **28/28 tests passing** (`node --test tests/*.test.js`).
> Ownership update (`F9`): Per Donald's Dec 29 decision, Grok Bot (Jarvis) and Antigravity jointly own Opus code, data, Growth, Cassius, and helper — **safe, tested, reversible changes** without separate approval prompts. Standing wall still covers money, messages, X, purchases, deletions, and doses.
> WHOOP removed (`F7`): Dropped `2026-10-30`. Zero WHOOP features or open items.

---

## 1. Codebase Audit — Already Built vs. Exact Gaps

| Area | Already Exists in Opus `1.53.0` | Exact Gap for Jan Reset |
|---|---|---|
| **Live workout mode** | `js/tabs/train.js`: full-screen `openLogger`, wake lock (`ui.wake(true)`), `defaultsFor` prefill from `T.lastFor`, `T.suggest` + `"Use X"`, `Opus.rest` auto timer, `plateView`. | Renders all exercises in one vertical scroll instead of **1 exercise at a time** (focused card w/ `56px` thumb targets + `"All"` list toggle). `"Add weight"` needs a louder 1-tap accept pill. *(Note: existing logger is good enough for Jan 1! Focused mode = mid-Jan.)* |
| **Swap button** | `js/tabs/train.js:292-297` (`bSwap`) opens `pickExercise` w/ `opts.near` (library same-family sort). | Dumps all ~370 library lifts, wipes `blk.start` + `blk.cue`. Needs **curated `alts[]`** (YMCA-verified + crowding swaps like Jacobs Ladder + home pad), `"Just today"` vs `"Replace in plan"`, preserving alt's `cue` and prefilling `T.lastFor(alt)`. |
| **Bad-day mode** | `train.js` has `adjustLine` (`training.adjust[date]`) and `optional: true` blocks. | No 1-tap minimum session button (`badDay` / `homeFallback`). **H3 rule:** tucked behind an explicit session menu/link, *never* a loud `"Rough day?"` banner tempting an exit before starting! Saves `fullBlocks` for undo; records `mode: "bad-day" | "home-pad"` separately (`full` vs `minimum`) and excludes from triggering a 10% weight reset. |
| **Urge / Reset button** | **None.** | Net-new private `js/urge.js` (**mid-Jan**; Jan 1 uses pinned note + chat!). Discreet label (`"Reset"`, configurable), Donald's `"My Own Reasons"` (**works without them & asks once** — `H6`!), `10:00` phased timer w/ wake lock, Excuse Spotter, honest outcome log (`urges[]`: `passed` / `chose to use` / `closed early`), **frequency tracking for the no-daily-use goal, no streak**. |
| **Chat check-offs sync** | `grok.json` (`js/sync.js:183-198`) has 13 outbox sections. | **Mid-Jan scope cut (`O2`):** Add **`checks`** (with `deleted.checks` untick tombstone!) and **`writing`** (for voice captures / Get-to-Know / teach-backs; *already ticks Today's writing item!*). **Defer** `measurements` & `dayModes` (and `urges` outbox — phone writes `urges[]` directly via `KEYED`/`TOMBS`, readable by Jarvis/Cassius!). |
| **Growth Get-to-Know** | **None.** | 1-at-a-time card below Course reading `growth.json` `getToKnow`; answers saved to `logs.json` `writing` (`kind: "profile"`, `on: "gtk:<id>"`). **Mid-Jan UI** (Jan 1 queues Q1 in Growth data/notes!). |
| **Jan 1 Baseline** | Trends has weight, lifts, debt, % day done (`js/tabs/today.js:217-263`). | **Capture data Jan 1 WITHOUT waiting for UI (`O5`!):** Store baseline values (weight, waist, plain private phone photos, writing sample, habit ratios) immediately in Week 1. `"2027 Arc"` comparison UI = **Later**. |
| **Cook mode / `prepFlow` / priced cart** | `food.js`: `mealSheet`, `prepSheet`, `groceryCard` w/ `Opus.receipts.lastPrice`. | **Later** (don't ship before Week 1 holds). When built: wake-lock 1-step cards + multi-timer, parallel `prepFlow`, pre-checkout `Est. Cart` from real Giant receipts (`null`/unpriced shown honestly). |
| **Miss-only push nudges** | `helper/worker.js:754` (`sendDue`) skips ticked items. | **Later** (until then, Jarvis checks manually & sparingly next-morning only on repeated misses — `H4`!). When built: next-morning-only miss logic, **zero 7:30 PM nagging**, 2/day cap, privacy assertion. |
| **Compact `digest` tool** | `read_opus_file` paginates at ~14k chars. | **Later (`O3`)** — *explicit trigger to build early:* once `logs.json` `writing`/`workouts` crosses 2 paginated chunks (`>28k chars`) OR Cassius drops/misquotes a callback once! |

### Codebase Debt & Pre-Launch Fixes Found
1. **Growth writes from the Cassius bot (`C13` — resolved R4):** the Opus connector does not list `save_growth` yet. Use the Cassius bot's direct GitHub commit method for `growth.json` (full read with `write_to_file: true`, blob sha, edit only intended keys, validate, byte-identical check on other keys, commit with sha, redo on sha change). Not a Jan 1 blocker.
2. **Hardcoded `claude.ai` Talk URL (`js/tabs/growth.js:284-285`, `C14`):** Update regex + fallback to Grok Bot Cassius URL **once a stable URL is confirmed**; otherwise **hide the Talk card** rather than sending Donald to the wrong app!
3. **`'Duet'` default (`js/tabs/train.js:66,106`):** Replace `'Duet'` fallback with `'Jarvis'` / `'Cassius'`.
4. **`HELPER` version constant (`js/sync.js:21`):** Bump `'1.27.6'` → `'1.28.0'`+ (matches live `helper/worker.js`).
5. **`pause146` boot guard (`js/tabs/growth.js:929-939`):** Confirm it won't re-pause fresh restored pre-Jan-1 logs.
6. **`worker.src.js` / `build.js` (resolved R4):** neither file exists on any branch of this repo or on the box; `helper/wrangler.jsonc` deploys `helper/worker.js` directly (`main: worker.js`), and `tests/helper-growth.test.js` imports `helper/worker.js`. **`helper/worker.js` is the source of truth.** The README line is stale. Keep the copied `Plan.validate` block in step with `js/core.js` when plan rules change.
7. **`GROWTH_KEYS` gate (`helper/worker.js:442`):** Strictly rejects unknown top-level keys; update + test whenever adding `getToKnow`. *(Note: optional WHOOP dead-code cleanup in `helper/worker.js` / `GUIDE.md` is strictly deferred/low-priority — `F7`.)*

---

## 2. Schema Changes — Tightened Round 3 Set (`O2`, `C10`, `F8`)

Every addition is **optional & backwards-compatible**.

### Jan 1 (Phase 0 — Data Only, Minimal Code)
- **`growth.json` → `course.state` *(CREATE — does not exist today per `F8`!)*:**
  `{ stage: "cold", lastAnswerId: null, pendingTurn: null, replyBy: null, askedAt: null, messagesToday: 0, seq: 1, arc: "arc-1", activeExperiment: "written-vs-voice", learningNotes: "", scripture: { movement: 1, title: "Creation & Fall", lastRef: null, solid: [] }, callbackIndex: [] }` (`callbackIndex` ≤25 pointers `{ id, date, ref, hook }`).
- **`growth.json` → `map` *(EXTEND existing allowed key)*:** per-region `depth: 0..4` + `links: [{ from, to, quote, date, proof }]`.
- **`growth.json` → `getToKnow` *(add to `GROWTH_KEYS` — or hold Q1 in `notes` until helper deploys!)*:** `{ currentId: "gtk-1", queue: [...] }`.
- **`plan.json`:** Jan 1 `training` (logged lifts + verified/likely/unknown notes + `alts` + `badDay`/`homeFallback` descriptions), `food` (Master Week 1, `$125` budget, `kitchen` gear rule), `routine` (loose evening order + meditation/reading core, hair optional), `baseline` note/record location (`memory.md` + `opus-data/baseline-2027-01.json` — plain file, no app change needed!).

### Mid-January (Phase 1 — Tested PRs)
- **`grok.json` (`GROK` in `js/sync.js:183` + `helper/worker.js` `add_to_outbox`):** Add **2 sections only** (`O2`):
  1. `checks`: `[{ id, date, item, at, by }]` — additive into `logs.json` `checks[date]`, respecting **`deleted.checks`** tombstone (`{ "<date>:<item>": "<iso>" }`) so phone unticks always win over older chat writes!
  2. `writing`: `[{ id, date, kind, unit, on, prompt, text, words, sentences, source, unprompted, at, by }]` — carries voice captures, Get-to-Know answers (`kind: "profile"`, `on: "gtk:<id>"`), and chat-completed teach-backs. *(Auto-ticks Today's writing item via existing `js/core.js:438-439`!)*
- **`logs.json` (phone-written, synced via `KEYED`/`TOMBS`):**
  - `urges[]`: `{ id, date, at, durationSec, need, excuse, outcome, note }` (private; zero push text leakage!).
  - `workouts[]`: optional `mode: "full" | "bad-day" | "home-pad"`.
  - `deleted.checks`: `{ "<date>:<item>": "<iso>" }`.
- **`plan.json`:**
  - `training.exercises[id]`: optional `alts: [exId]`, `gym: "ymca-sh" | "ymca-nh" | "home" | "all"`, `status: "verified" | "likely" | "unknown"`.
  - `training.workouts[id]`: optional `badDay: { minutes, blocks, note }`, `homeFallback: { minutes, blocks, note }`.
  - `habits.urge`: `{ label: "Reset", reasons: [], excuses: [{ id, line, counter }], switches: [] }` (`reasons` editable **only by Donald**!).

### Later (Phase 2+ — Deferred Until Triggered, `O7`)
- `food.prepFlow`, `food.prices` (Cook Mode + pre-checkout cart total).
- `push.json` miss-only fields (`nudgeMode`, `graceMinutes`, `skipOnRed`).
- `logs.json` `snapshots[]` + `"2027 Arc"` UI; `measurements[]`; `dayModes[]` (with `H3` rules!).
- `read_opus_file file "digest"` (trigger: >28k chars or 1 dropped callback).
- 7 PM Shield (trigger: evenings actually slip after Week 2), Commute Voice Queue, Receipt Price Loop, shared `hair.js` camera helper for `body-photos/`.

---

## 3. Extra Features & Rejected List (`O6`, `O7`)

- **Deferred Extra Features (build *only* if real friction proves them needed):**
  1. 7 PM Shield view *(only if evening distraction beats the simple gate)*
  2. Global Amber/Red toggle *(only with `H3` non-permission-slip rules!)*
  3. Commute Voice Queue *(after verifying voice sticks in Jan)*
  4. Receipt → Grocery Price Jump Alert *(after 4+ Giant receipts exist)*
  5. Extracted `hair.js` camera helper for quarterly physique photos *(plain phone photos work great on Jan 1!)*
- **Rejected Ideas (Permanent):**
  - Streak flames, XP, badges, leaderboards (triggers Abstinence Violation Effect).
  - Custom in-app AI chat UI (duplicates Grok Bot chat, breaks voice).
  - Social feed / buddy sharing (kills honesty on urges/benders).
  - Auto-ordering groceries / auto-moving money (violates standing limits).
  - RuneScape screen-time blocker spyware (invasive, unreliable on iOS PWA).
  - Micro-score rings / barcode gamification (feeds ADHD perfectionism).
  - Dose / retatrutide / bloodwork optimizer (strictly forbidden).
  - React/Next.js + Postgres rewrite (current static vanilla JS + GitHub + Worker is free, fast, offline, 28/28 passing).
  - 7th bottom tab (clutters mobile bar).

---

## 4. Test Plan (Extending `node --test tests/*.test.js` — `28/28` baseline)

*(Detailed per-step owners and review gates live in `docs/jan-reset/build-plan.md`.)*

- **`tests/sync-chat-checks.test.js` (mid-Jan):** Additive `grok.json` `checks` merges cleanly; phone untick at `T2` blocks older chat check at `T1` (`deleted.checks` tombstone wins); newer chat check at `T3` re-adds cleanly; `writing` (`source: "voice-chat"`, `kind: "profile"`) preserves phone edits and ticks Today's writing item.
- **`tests/live-workout.test.js` (mid-Jan):** Focused 1-exercise navigation; `Swap` shows curated `alts[]` first, preserves alt's `cue`, pulls `T.lastFor(alt)`, handles `"Just today"` vs `"Replace in plan"`; `badDay`/`homeFallback` keeps `fullBlocks` for undo, marks `mode: "bad-day"` (counts completed on Today, tracked separately from `full`, **excluded from 10% reset** in `T.suggest`).
- **`tests/urge.test.js` (mid-Jan):** Works cleanly with **empty `reasons[]`** (`H6`); 10:00 phase boundaries (`0–120`, `120–360`, `360–600`); stats compute **days used per week vs Jan 1 baseline**, **consecutive-day runs**, and **urges passed** (never a `clean / total` abstinence ratio, never reset to `0`); zero push payloads leak substance terms.
- **`tests/helper-growth.test.js` extensions:** `GROWTH_KEYS` accepts `getToKnow`; rejects retired `ledger`/`subjects`; `course.state` creation & `seq + 1` monotonicity; `seal.answer` immutability; `callbackIndex` pointer format + `≤25` cap; `talk.url` allows Grok Bot HTTPS URL and blocks unsafe schemes (`javascript:`, `http:`).
- **Deferred (Phase 2+):** `tests/cook-mode.test.js`, `tests/miss-nudges.test.js`, `tests/digest.test.js`, `tests/snapshots.test.js`.
- **Manual iPhone PWA Smoke Checklist:** Standalone safe-area, wake lock (Workout + Urge 10:00 timer), airplane-mode offline set logging + swap + sync recovery, lock-screen privacy check (`"Reset"` label, zero weed/supplement terms), `backups/opus-backup-2027-01.json` verified intact.

---

## 5. Weakest Points After Round 3 Revision
1. **Resolved R4:** `helper/worker.js` is the deployed source (no `worker.src.js` anywhere reachable). Remaining care: the copied `Plan.validate` block can drift from `js/core.js`.
2. **Deferred Sync Until Mid-Jan:** Between Jan 1 and mid-Jan, chat check-offs won't reflect in Opus (`checks`/`writing` outbox not yet built), creating ~2 weeks of "logged in chat only" friction right during launch momentum.
3. **Baseline File Outside Dedicated UI:** Storing Jan 1 baseline in raw JSON / `memory.md` / phone photos solves data loss (`O5`), *but* relies on clean discipline so photos don't vanish and waist/writing sample actually get saved during Week 1.
