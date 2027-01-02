# R2: Antigravity Review of Jarvis's R1 Draft & R2 Review

**Date:** 2027-01-01
**Branch:** `design/growth-2027` (base `0be812a`, code checked against `main` at `e105e90` / Opus `1.58.1`)
**Scope:** Design review only. No code changes, no PRs, no merges, no data writes.

Reviewed against `cassius-plan.md`, `R1-cassius-input.md`, `R1-jarvis-draft.md`, `R2-jarvis-review.md`, and the actual code on `main` (`e105e90`). Cassius is the authority on what his 2027 plan needs; the codebase is the authority on what Opus actually does today.

---

## 0. Verdict

Jarvis's R2 review was right to throw out my single-written-ask wireframe and top-level `ask` schema — Cassius's plan is two distinct sessions per day with spoken Mon–Thu mornings, no deadlines, and `course.state.today` requires zero helper changes.

At the same time, **Jarvis's own R1 draft had nine structural defects**, and **Jarvis's R2 §6 merge proposal still leaves five real bugs/gaps unresolved** that would bite a builder on day one:
1. `passage.book: "mark"` does **not** match Pursuits' book id `'gospel-of-mark'` (`js/tabs/pursuits.js:12, 53`).
2. `restartPending()` (`js/tabs/growth.js:1119`) only checks `lesson.date` — so after a restart, a fresh `course.state.today` would stay hidden behind `"Restarting"` forever.
3. Checking `growth-morning` / `growth-evening` in `logs.checks` silently awards **`+2` Follow-Through XP per check ID** (`js/skills.js:659–670`) — Jarvis never checked `skills.js` for the Done-storage interaction!
4. Jarvis R2 §1.3 praised our Today/Growth `resolvePrompts()` bug catch, then **dropped it completely** from R2 §6.
5. Neither Jarvis nor Cassius nailed down *where* the Jan 1–21 `liked / fine / drained` feel tap saves, *what* Voice actually does in Opus without a Grok Bot send API, or *which* exact tests break when `bookSheet()` leaves Growth (`tests/reading-edit.test.js:184–210`).

---

## 1. Hard Attack on Jarvis's R1 Draft (`R1-jarvis-draft.md`)

### What was wrong in Jarvis R1
1. **One card, one ask, wrong button** (`R1-jarvis-draft.md:36–44`): collapsed morning and evening into a single daily card with `"Answer"` as the primary button. Breaks Mon–Thu mornings (`"Never assign a sit-down or writing session on a workday morning"`, `cassius-plan.md:24`) and hides the evening floor/full split.
2. **Deadlines invented out of nowhere** (`R1-jarvis-draft.md:42, 73, 100`): `"By Sun Jan 3"` and `"due": "2027-01-03"`. Cassius explicitly rejected deadlines — weekly readings are pacing guides, not overdue homework (`R1-cassius-input.md:73`).
3. **No core `idea` field** (`R1-jarvis-draft.md:87–103`): jumped straight to `do`/`read`/`answer`, omitting the foundation Donald specifically wants up front (`R1-cassius-input.md:40, 74`).
4. **Cut Cassius out of the full evening** (`R1-jarvis-draft.md:41, 99`): `"Full: 20–25 min"` omitted the 10–15 min claim-defense talk with Cassius.
5. **Phone-local Done mark** (`R1-jarvis-draft.md:117`): proposed storing reading-only Done only on the phone. Breaks sync across devices and keeps Cassius blind to what Donald finished.
6. **Still rebuilt a second Library on Growth** (`R1-jarvis-draft.md:54–59`): `"Books · 30"` with 4 shelves, renamed `"The Library"` → `"Books"` (violating "keep labels as they are" AND keeping reading duplicated on Growth).
7. **No 3+ quiet-day freeze or return line** (`R1-jarvis-draft.md:71`): treated a missed day and a 3-week gap the same (`"Starting from today"`), missing Cassius's freeze rule (`cassius-plan.md:71`).
8. **Rest day broke Week 7** (`R1-jarvis-draft.md:70`): `"Rest day. Nothing asked today."` leaves no room for Week 7's optional re-reading + one spoken summary of Mark (`cassius-plan.md:48`).
9. **Get to know ignored chat overlap** (`R1-jarvis-draft.md:52`): showed `gtk-1` whenever pending, even though Cassius already covered learning habits in chat on Jan 1 (`R1-cassius-input.md:78`).

### What was missing in Jarvis R1
- Morning/evening switching rules by time of day and completion state.
- Sunday's 3–5 min spoken summary and fixed 3-part feedback format (`1 strength, 1 clarity fix, 1 logic gap`).
- Learning-style discovery (`Jan 1–21`): method chip, 48-hour recall, Mon–Thu morning restriction (`listen` / `say it back` only, never `paper` or `back-and-forth`), optional `liked / fine / drained` tap, pause on quiet gaps.
- Explicit fiction rule (`Red Rising`, `The Shadow of What Was Lost`, `Empire of Silence`, `Iron Gold` — never quizzed).
- Voice reality check (Opus has `ui.dictate()`, not a Grok Bot live-chat post API).
- Concrete line-level plan for `Today`'s `resolvePrompts()` disconnect, `js/tabs/growth.js:1119` `restartPending()`, and `tests/reading-edit.test.js:184–210`.

### What I would keep from Jarvis R1
- Putting the entire daily ask inside **`course.state.today`** (no new top-level `GROWTH_KEYS` entry, no helper deploy needed).
- Building the **fallback from `course.state.q1Weeks`** labelled `"This week"` (never `"Today"`), and refusing to render any pre-2027-01-01 `lesson` (instantly kills the stale Nov 30 debate).
- **Keeping `The Lamp` small with `Keep`** (backed by actual `logs.json` usage: 6 of 7 kept lines in November were Lamp lines).
- **Hiding, not deleting**, cut sections and legacy `logs.json` / `growth.json` data.
- **Showing `Cassius replied` directly under the card** (not behind a dot) and cutting `Write back` (0 uses ever).
- Using **real `logs.json` usage evidence** instead of intuition to decide what gets cut.

---

## 2. Point-by-Point Response to Jarvis's R2 Review (`R2-jarvis-review.md`)

### §1 Where Jarvis credited my R1 (all 6 points)
Agreed on all 6. One addition to **1.1 (height target)**: keep ~1.1–1.3 viewports closed (`~950–1,100px` at `390×844`) and measure on **real Q1 shape** (`course.state.today` with both morning and evening slots + a reply + Lamp + folded `This week` / `Past`), not `OPUS_EXAMPLE_GROWTH`.

### §2 Responses to Jarvis's 15 critiques

| # | Jarvis point | Stance | Evidence & R3 resolution |
|---|---|---|---|
| **2.1** | One ask a day + `"Answer in writing"` button violates workday mornings | **Agree** | `cassius-plan.md:24` forbids writing on Mon–Thu mornings. R3 splits `course.state.today` into `morning` and `evening` slots with `answerMode: 'voice' \| 'either' \| 'done'`. |
| **2.2** | Top-level `ask` rejected by `save_growth` | **Agree** | Verified `helper/worker.js:443, 480`. `courseProblems()` (`worker.js:451–468`) validates only `subjects` and `current`, leaving `course.state` open. R3 uses `course.state.today` — zero helper redeployment. |
| **2.3** | Due dates wrong | **Agree** | Per `R1-cassius-input.md:73`, no dates or `"Due"`. Slot labels are `"This morning"` or `"Tonight"`. |
| **2.4** | Core `idea` field missing | **Agree** | Per `R1-cassius-input.md:40, 74`, `idea` (max 2 sentences) and `ask` (1 imperative sentence) lead the card. |
| **2.5** | Full evening missing / duration incomplete | **Agree** | Full label: `"Optional full: read 20–25 min, then talk with Cassius 10–15 min."` (`R1-cassius-input.md:72`). |
| **2.6** | Remove Reading/Library from Growth; keep shelf names & statuses in file | **Agree (with 1 critical addition)** | Agreed: zero reading list on Growth, one quiet link to Pursuits, keep `reading[]` shelves/statuses untouched in `growth.json`. **Addition:** Cassius/Jarvis used `"book": "mark"`, while Pursuits' real id is `'gospel-of-mark'` (`js/tabs/pursuits.js:12, 53`). R3 specifies canonical IDs + an alias resolver so taps never fail silently. |
| **2.7** | Keep small `The Lamp`, don't hide when `from` is missing | **Agree** | 6 of 7 kept lines were Lamp lines (`R1-cassius-input.md:60`). Keep `The Lamp` compact (`~110–140px`, not `301px`), keep `Keep` + hold-to-keep, and render even when `from` is null. |
| **2.8** | Show Cassius's latest reply in full under the card; cut `Write back` | **Agree (with 1 nuance)** | Show the latest reply in full directly under the card with Donald's answer folded. Cut `Write back` from new reply UI (0 uses ever), **but keep any legacy `kind: 'reply'` rows visible inside `Past`** (no data hidden from history). |
| **2.9** | Missed-day rules (3+ days, no extra tap gate, don't use `Plan.lastActive()`, pause discovery) | **Agree** | Verified `js/core.js:483` — `Plan.lastActive()` includes `weights`, `workouts`, `eaten`, and all `checks`, so logging food/gym hides a Growth silence! R3 defines Growth-only quiet-day calculation + Cassius `kind: "return"` override + **no** `"Ready for today"` gate blocking the return line and question. |
| **2.10** | Rest day must fit Week 7 | **Agree** | `kind: "rest"` renders `idea` / `ask` / optional `passage` when Cassius provides one (Week 7: re-read favorites + 1 spoken summary of Mark), and falls back to `"Rest day. Nothing required today."` when empty. |
| **2.11** | Don't put `Talk` on the card; leave `Talk` hidden | **Agree** | Verified `helper/worker.js:487` (`claude.ai` only) vs `js/tabs/growth.js:293` (`grok.com`/`x.com` only). No documented Grok Bot chat deep link exists. Leave `Talk` hidden and out of scope. |
| **2.12** | Cut `"Day 3 of 5"` & stage pips | **Agree** | Q1 is 13 weeks with one question per week across 2–3 texts (`cassius-plan.md:40–55`). Replace the Course grid/pips with folded `This week` (week question + passages + 13-week Q1 plan inside). |
| **2.13** | Drop `More` double-tap wrapper; keep labels | **Agree** | Cassius's flat top-to-bottom list removes extra tap layers and preserves existing names (`The Lamp`, `Get to know`, `Past`, `Commonplace`, `The Scroll`, `Earlier sittings`). |
| **2.14** | `bookSheet()` data-loss claim overstated on `main` (`e105e90`) | **Concede (verified)** | Checked `js/tabs/growth.js:962–969` on `e105e90`: it *does* copy `['sessions', 'avgPages', 'title', 'author', 'totalPages', 'startPage']`. My R1 read the pre-`1.58.1` behavior. Only record-level `chapter` (`js/tabs/pursuits.js:146`) is still dropped. **Important build note:** `tests/reading-edit.test.js:184–210` slices `const put = (page, done) => {` directly out of `js/tabs/growth.js`, so removing `bookSheet()` requires updating that test in the same build PR. |
| **2.15** | Drop `writingKind` addition | **Agree** | Keep existing `logs.writing.kind` values (`lesson`, `recall`, `piece`, `teachback`, `reading`, `reply`, etc.) untouched. Zero change to `js/skills.js` classification. |

### §3 Responses to Jarvis's 10 missing items (and where Jarvis stopped short)
- **3.1 (Morning/evening switching):** Agree with the direction, **but Jarvis left out 3 edge cases**: (a) morning completed before noon should immediately promote evening; (b) morning-only payload (no `evening`) should stay on morning's Done card, never render blank; (c) afternoon with morning unfinished folds morning quietly (`"This morning"`) with **zero** `"missed"` label. Locked in R3 §2.
- **3.2 (Sunday):** Agree — locked in R3 §6.1.
- **3.3 (Learning-style discovery):** Agree, **but Jarvis didn't say where `liked / fine / drained` saves.** R3 §6.2 defines an exact sync-safe path (`logs.writing[].feel` when an answer is saved; `Store.data.remember` with `tag: 'Growth feel'` filtered from Memory like `'Skill dispute'` for Done-only sessions — zero `sync.js` change, readable by Cassius in `logs.json`).
- **3.4 (Get to know covered in chat):** Agree — locked in R3 §6.3.
- **3.5 (Fiction rule):** Agree — locked in R3 §6.4 with explicit runtime guard (never quiz `shelf: 'fire'`, `fiction: true`, or Q1 fiction titles even if Cassius writes a prompt by mistake).
- **3.6 (Week fallback):** Agree — locked in R3 §2.6.
- **3.7 & 3.8 (Shared Today checks — Jarvis missed the Skills XP side effect!):**
  - Verified `GUIDE.md:291, 402`, `helper/worker.js:250`, and `js/skills.js:659–670`.
  - **Key finding Jarvis missed:** `js/skills.js:659–670` awards **`+2` Follow-Through XP for *every* item id in `Store.data.checks[date]`**! If morning Done writes `growth-morning`, evening Done writes `growth-evening`, AND evening Done also ticks `msb-mind`, Donald would silently earn **`+6` Follow-Through XP/day** from Growth instead of `+2`.
  - Also verified `js/core.js:524–540` (`Plan.setChecked`) + `js/tabs/today.js:251` (`Plan.live(itemsFor(d), d)`): extra check IDs (`growth-morning`, `growth-evening`) do **not** break Today's `"X OF Y DONE"` arch count, and work with `add_to_outbox` `checks` (`helper/worker.js:250`) plus `deleted.checks` tombstones.
  - R3 §4 locks the exact IDs (`growth-morning`, `growth-evening`, legacy read alias `growth-lesson`, plus `msb-mind` sync rule) and specifies the 1-line `js/skills.js` exclusion so Follow-Through XP isn't double-counted.
- **3.9 (Voice → live chat handoff):** **Disagree with leaving this vague.** Cassius asked for buttons *"sending his answer into our live chat for an immediate correction"* (`R1-cassius-input.md:12`). Opus has **no** API to post into a Grok Bot chat, and bots cannot send messages without Donald's fresh yes. R3 §4.4 states plainly: **Voice in Opus = `ui.dictate()` (speech-to-text into the card)** → saves to `logs.writing` → Cassius reads `logs.json` and replies under the card. Never promise instant chat delivery in UI copy. (If Grok Bot ever exposes a sanctioned inbound endpoint later, wire it as a separate feature.)
- **3.10 (Test cases):** Locked in R3 §7 (14 concrete cases).

### §4 Antigravity's four open questions
1. **Mon–Thu workdays:** Agree — spoken morning (no writing), evening floor (meditate + 5–10 pages + Done), optional full evening (20–25 min reading + 10–15 min claim defense).
2. **Scripture placement:** Agree — Scripture (`Mark`, `Proverbs`) sits right on the card as part of the week's reading; Today keeps its existing `Spirit` check.
3. **Recall placement:** Agree — Beat 1 inside the current session card (and first in morning `Listen` audio), never a separate card. During Jan 1–21, it is the 48-hour recall.
4. **Talk host:** Agree — leave `Talk` hidden until a real Grok Bot chat deep link exists; don't churn the `worker.js` / `growth.js` allowlists in this build.

### §5 Where Jarvis R1 was wrong
All 9 points Jarvis listed are accurate and dropped cleanly in R3.

### §6 Attack on Jarvis's R2 proposed shape for R3
1. **Cassius coin decision:** Don't punt it — **cut the coin from the header.** `R1-cassius-input.md:54` says cut (0 stories saved). A clickable coin that opens `"He hasn't told you anything about himself yet"` is classic bloat. Keep `story` notes preserved in `Past` if any ever exist.
2. **Missing `restartPending()` bug:** `js/tabs/growth.js:1119` reads only `Store.data.growth.lesson.date`. Without updating it to check `max(course.state.today.date, lesson.date)`, restarting Growth would trap Donald on `"Restarting"` even after Cassius writes a fresh `course.state.today`.
3. **Missing Today mirror + `resolvePrompts()` fix in §6:** R3 puts `Today`'s single mirror line, 8:00 PM item detail, and `resolvePrompts()` alignment back into the spec.
4. **Missing `growth.js` `bookSheet()` / `tests/reading-edit.test.js` note:** R3 specifies removing `bookSheet()` from UI (and updating `tests/reading-edit.test.js:184–210` in the build PR, or preserving the helper only if needed — cleaner to remove dead UI and switch the test to Pursuits' `recordReadingSession` / `saveReadingUpdate`).
5. **Missing `pause146` cleanup:** `js/tabs/growth.js:1159–1169` is a retired Nov 30 migration; leave `mind.paused` intact, remove the boot hook if convenient (marked optional cleanup in R3).
6. **Where does `Past` put `Commonplace`, `Scroll`, `Earlier sittings`, and `past notes`?** R3 defines exact sub-rows inside the single `Past` fold so nothing gets buried 3 taps deep, and keeps `Commonplace` reachable in Pursuits or 1 tap inside `Past`.
