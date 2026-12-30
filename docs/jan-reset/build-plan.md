# Build Plan — January Reset 2027

> Status: Round 3 Plan (post-Jarvis R2 critique, commit `1f8b227`).
> Scope: Execution roadmap only — **no code, `main`, or `opus-data` changes until design settles.**
> Ownership (`F9`, Dec 29): Grok Bot (Jarvis) and Antigravity jointly own Opus code, data, Growth, Cassius, and helper. All changes must be **safe, tested, and reversible** (branch + PR + `node --test`). Standing wall still covers money, messages, X, purchases, deletions, and doses.
> Adversarial review rule: **Whoever builds a step does NOT self-approve it — the other agent reviews it before merging to `main` or writing `opus-data`.**

---

## Gate #0 — 4 Questions Only Donald Can Answer (Dec 30–31)

*(Do NOT re-ask current weight [`182.4 lb` logged Dec 27–29], WHOOP [dropped Oct 30], job-context policy [resolved C12], or schema OK [`F9`].)*

| # | Question | Unlocks | Fallback If Unanswered by Jan 1 |
|---|---|---|---|
| **Q1** | Activated **24/7 key card** at South Hanover Y? | Sunday Upper A (Branch A South Hanover vs. Branch B North Hanover Sun 10a–2p / home pad) & Sat pre-8 AM. | Assume **Branch B** (Sat 8 AM+, Sun North Hanover 10a–2p or home pad). |
| **Q2** | Confirm **`$125/week`** grocery budget (recorded Nov 20)? | `plan.food.budgetPerWeek` + cart comparison once Giant receipts arrive. | Use `$125/week` as working target, flagged confirmable. |
| **Q3** | Resend **bookshelf photos** | Full owned-book list for Cassius (`Sagan` title, `Epictetus` edition, Bible translation). | Use only confirmed titles (`Weston`, `Zinsser`, `Nicomachean Ethics`, Bible, `Fire` shelf). |
| **Q4** | **`"My Own Reasons"`** for quitting weed (verbatim, when ready) | Urge support & Reset button (`habits.md` `H6`). | Ships empty — 10-min plan works Day 1 and asks Donald once. |

---

## Tier 1 — Must Exist on Jan 1, 2027 (Dec 30–31 · Zero Risky UI Deploys!)

*Prioritize **Cassius readiness** first (`R2 §3`). No untested UI refactors on Dec 31.*

| # | Step | Exact Deliverable / Target | Builds | Reviews | Test / Verification Gate | Rollback |
|---|---|---|---|---|---|---|
| **1.1** | **Verify Cassius bot tools (`C13`)** | Confirm live MCP tool list on Cassius bot endpoint includes `save_growth` + reads for `plan`, `logs`, `growth`, `memory`, `desk`, `outbox`. Fix binding if missing. | **Jarvis** | **Antigravity** (audit tool list/test log) | Live call: Cassius reads `growth.json` + performs reversible dry-run note/state check (or test commit). | Revert connector config / `helper/worker.js` if changed. |
| **1.2** | **Install Merged Cassius Charter** | Paste Part III of `docs/jan-reset/cassius.md` into Grok Bot Cassius system prompt. | **Jarvis** | **Antigravity** (diff prompt verbatim against `cassius.md`) | **Prologue smoke tests:** (a) ask about a real quote written in Opus (`C11` — must cite exact text + date, zero hallucination); (b) ask a Depth-0 factual Bible question (must answer directly, NOT stall with Socratic ping-pong); (c) check tone (no Iroh voice, no `"That's backwards"`, ≤8 sentences). | Restore previous Cassius prompt text. |
| **1.3** | **Seed `growth.json` (`F8`, `C10`)** | Re-read live `growth.json`. Create `course.state` (`seq: 1`, `stage: "cold"`, `arc: "arc-1"`, `activeExperiment: "written-vs-voice"`, `scripture.movement: 1`, `callbackIndex: []`). Extend `map` with `depth`/`links`. Confirm `baseline-2026.md` read & referenced. Write **first January sitting** (`logic-1` cold opener). Stage **Q1 (`weed 60-min lead-up`)** in `notes` *(moves to `getToKnow` after helper deploy)*. | **Jarvis** | **Antigravity** (inspect diff + validate JSON) | Passes `save_growth` validation; `course.state.seq === 1`; `seal.answer` untouched; Opus Growth tab loads cleanly without pause card (`pause146` check!). | Revert commit on `opus-data` (`growth.json`). |
| **1.4** | **Resolve Talk link (`C14`)** | Confirm whether Grok Bot Cassius has a stable HTTPS chat URL. If YES → PR fixing `js/tabs/growth.js:284-285` domain check + `growth.json` `talk.url`. If NO → hide Talk card cleanly behind flag. | **Antigravity** | **Jarvis** | Pure-logic test for `talk.url` allowlist (accepts valid HTTPS, rejects `javascript:` / `http:` / wrong host); visual check on phone. | Revert PR on `opus`. |
| **1.5** | **Update `plan.json` for Jan 1** | Re-read live `plan.json`. Load **4-day logged-lift workout** (`workout.md` §5, Nov refs, `status`, `alts` notes, `badDay`/`homeFallback` descriptions, Branch A or B), **Food Master Week 1** (`$125` working budget, `oven/stovetop/slow cooker/air fryer`, meat ~4 lb/wk, cold-bag note, Sat/Sun breakfast anchor), **Evening routine** (`Meditation + Reading` gate; hair/red light optional, record-only; `wake`/`lightsOut` preserved). | **Jarvis** | **Antigravity** (run `Plan.validate` + diff macros/math/ids) | `Plan.validate(plan).ok === true`; existing exercise & meal IDs preserved so history stays linked; Today renders cleanly; **no dose/hair edits**. | Settings › Sync Undo / revert `plan.json` commit. |
| **1.6** | **Urge fallback (no new UI)** | Put 10-min Urge Protocol + 8 Excuse Counters into a pinned **Opus Memory** entry (`remember`, `pinned: true`, discreet title `"Reset plan"` — zero `"WEED"` text on lock screen!) + load in Jarvis prompt context. | **Jarvis** | **Antigravity** (privacy & wording check) | Verify lock-screen notification/card text contains zero substance keywords; works even with empty `"My Own Reasons"`. | Remove Memory entry via outbox `{ id, delete: true }`. |
| **1.7** | **Capture Jan 1 Baseline (`O5`)** | Record: Jan 1 AM fasted weight (`weights`), waist navel avg (`in`), 3 plain private phone photos (local/private folder, separate from `hair/`), Week 1 working-set lifts, habit baselines (weed nights/wk, med/read cadence, RuneScape hrs/wk), `baseline-2026.md` reference, + 1-day cold-bag thermometer test (`D4`) scheduled in Week 1. Store in `opus-data/baseline-2027-01.json` + `memory.md` summary. | **Jarvis + Donald** | **Antigravity** (audit completeness; no invented numbers, blanks stay `null`) | Every unmeasured item explicitly `null`; `backups/opus-backup-2027-01.json` exists after first Jan 2027 sync. | Additive only (no deletes). |

---

## Tier 2 — Mid-January (Jan 2–21 · Tested Feature PRs)

*One clean PR per feature. Always run `node --test tests/*.test.js` (`28/28` baseline + new tests) before merging.*

| # | Feature PR | Scope | Builds | Reviews | Required Tests |
|---|---|---|---|---|---|
| **2.1** | **Outbox `checks` + `writing` sync (`O2`)** | Extend `js/sync.js` `GROK` + `helper/worker.js` `add_to_outbox` with `checks` (`deleted.checks` tombstone!) and `writing` (`source`, `kind: "profile"`, `unprompted`). Bump `js/sync.js:21` `HELPER` constant. *(First confirm `worker.src.js` source-of-truth!)* | **Antigravity** | **Jarvis** (live dry-run sync check) | `tests/sync-chat-checks.test.js`: additive merge, untick tombstone blocks stale chat check, newer chat check re-adds, `writing` auto-ticks Today item, zero dropped logs. |
| **2.2** | **Get-to-Know card + `GROWTH_KEYS`** | Add `getToKnow` to `helper/worker.js:442` `GROWTH_KEYS`. Render 1-at-a-time collapsible card in `js/tabs/growth.js`; answers write `logs.json` `writing` (`kind: "profile"`, `on: "gtk:<id>"`). | **Antigravity** | **Jarvis** (test Q1–Q2 flow end-to-end) | Extend `tests/helper-growth.test.js`: accepts `getToKnow`, rejects retired `ledger`/`subjects`, `seal.answer` immutable, `callbackIndex` ≤25. |
| **2.3** | **Focused Live Workout + Smart Swap + Bad-Day (`train.js`)** | Default 1-exercise-at-a-time focused card (`56px` targets + `"All"` list toggle), loud 1-tap `ADD WEIGHT` pill, curated `alts[]` (`Just today` vs `Replace in plan`, keeps alt `cue` + `lastFor`), tucked Bad-Day / Home-Pad menu toggle (`H3` — never a pre-session excuse banner!), `mode: "bad-day" | "home-pad"` tag. Fix `'Duet'` default (`train.js:66,106`). | **Antigravity** | **Jarvis** (phone/viewport smoke + progression audit) | `tests/live-workout.test.js`: swap history/cue retention, `fullBlocks` undo, `bad-day` counts done separately & never triggers 10% weight reset. + Offline airplane-mode smoke test on iPhone! |
| **2.4** | **Private Urge / Reset Button (`js/urge.js`)** | Discreet `"Reset"` button (`habits.urge.label`), Donald's `"My Own Reasons"` (works blank, prompts once — `H6`), `10:00` phased wake-lock timer, Excuse Spotter chips, `urges[]` log in `logs.json` (`KEYED`/`TOMBS`), **ratio stats only (zero streak reset)**. | **Antigravity** | **Jarvis** (tone/privacy/H6 audit) | `tests/urge.test.js`: empty `reasons[]`, phase boundaries (`120/360/600 s`), ratio math, privacy check (zero substance terms in push). |
| **2.5** | **Food Weeks 2–3 Upgrades (data only)** | *Only if Master Week 1 held!* Layer Week 2 technique (hot-potato acid + 1 bottled flavor swap) and Week 3 (slow-cooker braise balance + air-fryer char), plus real Giant Hanover receipt prices as Donald snaps them. Update calories only after 21 days of 7-day avg weigh-ins! | **Jarvis** | **Antigravity** (macro/budget math check) | `Plan.validate(plan).ok === true`; budget check vs real Giant receipts (`TBD` where unreceipted). |

---

## Tier 3 — Later (Feb+ · Build *Only* When Real Friction Triggers It!)

| Feature | Concrete Trigger to Start | Builds / Reviews | Tests |
|---|---|---|---|
| **Cook Mode + Parallel `prepFlow` + Priced Cart** | Donald cooks Sunday prep 3+ weeks in a row and asks for hands-free timers / pre-checkout cart math. | Antigravity / Jarvis | `tests/cook-mode.test.js` (`null` prices never faked!) |
| **Compact `digest` helper read (`O3`)** | `logs.json` `writing`/`workouts` exceeds 2 paginated chunks (`>28k chars`) **OR** Cassius drops/misquotes a callback once. | Antigravity / Jarvis | `tests/digest.test.js` (`<6k chars`, nulls preserved) |
| **Miss-only Push Nudges (`H4`)** | Manual next-morning check-ins miss real gaps (no 7:30 PM nagging — keep next-morning, 2/day cap!). | Antigravity / Jarvis | `tests/miss-nudges.test.js` + push privacy assertion |
| **7 PM Shield View** | Evenings slip past 7 PM on ≥3 non-Red nights/wk after Jan 15 due to Opus clutter. | Antigravity / Jarvis | Manual standalone PWA check |
| **Amber/Red Global Switch (`H3`)** | Declared manually ≥2×/mo and toggling tabs feels annoying. *(Must stay tucked, never pre-session prompt!)* | Antigravity / Jarvis | `tests/modes.test.js` (`>50%` minimums 2-wk flag) |
| **`"2027 Arc"` Year-in-Review UI + `snapshots[]`** | Ahead of **Apr 1 Q1 checkpoint** (data already captured from Jan 1!). | Antigravity / Jarvis | `tests/snapshots.test.js` (missing = `—`) |
| **Commute Voice Queue / Receipt Price Loop / Shared `hair.js` Physique Photos** | Only after core Jan loop sticks 30+ days. | Antigravity / Jarvis | Unit + iPhone smoke tests |
| **Optional dead-code cleanup** | Remove leftover WHOOP polling/docs (`helper/worker.js`, `GUIDE.md`) if cluttering maintenance (`F7`). | Antigravity / Jarvis | Existing 28+ tests pass |

---

## Weakest Points of This Build Plan
1. **Tier 1 Bottlenecked on Jarvis's Live Connector Access (`1.1`):** Everything for Jan 1 Cassius readiness depends on verifying `save_growth` on the Cassius bot endpoint and reading `baseline-2026.md` — neither is reachable from Antigravity's VM directly.
2. **`helper/worker.js` Source-of-Truth Unknown:** Editing `helper/worker.js` directly in Step `2.1`/`2.2` risks drift if an out-of-repo `worker.src.js` / `build.js` actually exists. Resolve *before* opening PR `2.1`.
3. **Manual Discipline Bridges Tier 1 → Tier 2:** Between Jan 1 and mid-Jan, chat check-offs don't sync, nudges are manual, and Urge lives in a pinned note/chat — if Donald expects polished app magic on Day 1, clear expectation-setting on Dec 31 matters.
