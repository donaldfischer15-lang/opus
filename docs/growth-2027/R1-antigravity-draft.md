# Growth Tab Redesign — R1 Independent Draft (Antigravity)

**Date:** 2027-01-01  
**Branch:** `design/growth-2027` (branched from `main` at `e105e90`, Opus `1.58.1`)  
**Status:** Design draft only — no code changes, no PR, no data writes.

---

## 0. What I Checked (and What Is Missing)

### Cassius's 2027 plan: NOT in this repository
I searched `GUIDE.md`, `helper/worker.js`, `js/`, `plan/`, `tests/`, and git history on `origin/main`. **Cassius's actual 2027 curriculum plan and live `growth.json` are not present in this public repo** (live data lives in private `opus-data`). I did not invent one.

What *does* exist in the codebase that hints at the 2027 shape:
- `js/tabs/pursuits.js` (lines 11–66, 353) and `tests/round-157.test.js` (line 39) reference `course.state.term.mainTexts`, `course.state.scripture`, and `course.state.q1Weeks`, alongside built-in guides for `Gospel of Mark`, `Proverbs`, `Enchiridion`, `Meditations`, `On Writing Well`, `Rulebook for Arguments`, `Happiness Hypothesis`, and `Demon-Haunted World`.
- `GUIDE.md` §5 (lines 432–496) and `helper/worker.js` (lines 443–507) still describe the older `opus-growth` v2 layout (`energy`, `lesson`, `recall`, `seal`, `notes`, 5-subject `course`, `changelog`, 4-shelf `reading`, plus 10 unrendered legacy keys).
- `js/tabs/growth.js` (lines 68–84, 594–605) supports `course.state` fields (`stage`, `lastAnswerId`, `pendingTurn`, `replyBy`, `askedAt`, `messagesToday`, `seq`, `getToKnow`).

So this draft designs a **clean container and strict daily contract** that makes Cassius's ask unmistakable *regardless* of the specific syllabus—ready to align to the real 2027 plan once Jarvis shares it in R2.

### Live 390×844 baseline (preview data only, `OPUS_EXAMPLE_GROWTH`)
Rendered headless at `390×844`:
- **Total height, folds closed:** `2,357px` (**2.79 viewports**)
- **Total height, folds open:** `3,668px` (**4.35 viewports**)
- **Section heights (closed):** Jump row `57px` (clips `"The Co"` off-screen), `The sitting` `764px`, `The Lamp` `301px`, `From Cassius` `175px`, `The Course` `380px`, `The Scroll` `69px`, `The Ledger` `69px`, `The Library` `94px`.

**Core diagnosis:** Growth stopped being a desk for today's work and turned into a miniature museum. Almost an entire phone screen is spent inside a single nested-box lesson card before you see anything else, while reading, prompts, course progress, notes, and writing history fight across overlapping widgets—and **none** of them clearly answer: *"What is Cassius asking me to read and do right now, and when is it due?"*

### Scope boundaries
- **Pursuits keeps reading progress, sessions, and `1.58.1` edit/delete untouched.** Growth stops competing with it and delegates every book tap straight to Pursuits.
- **Skills tab (`1.58.x`) XP paths stay intact** (mapped in §3.4).

---

## 1. Cold Audit of the Current Growth Tab

Read directly from `js/tabs/growth.js` (`1,171` lines), `GUIDE.md` §5, `helper/worker.js`, `js/example-plan.js`, `js/tabs/today.js`, `js/tabs/pursuits.js`, and the `390×844` render.

### 1.1 Rendered sections & sub-views

| Section / Feature | Code location | Current height / shape | Verdict | Why |
|---|---|---|---|---|
| **Header + Cassius coin** | `growth.js:1074–1084, 1128–1132` | Eyebrow `DAY · LOGIC II` + coin modal (`story` notes) | **Simplify** | Keep the small coin button for "About Cassius" and pause/restart controls. Drop Roman-numeral course codes (`LOGIC II`) from the eyebrow; use plain `Friday · Week N` or `Rest day`. |
| **Sticky jump row** | `growth.js:1029–1071` | `57px` horizontal pill bar; clips `"The Co"` at `390px` | **Cut** | Pure symptom of a 2.8–4.4 viewport page. Once the tab fits in ~1.2 viewports, a sticky nav bar is pure clutter. |
| **The sitting** | `growth.js:415–492` | `764px` card with nested `YOUR TASK` box inside it | **Replace** | Repeats `"THE SITTING"` twice (section header + card eyebrow) and `"4 min"` twice. Puts `Answer in writing` **above** the question while fallback text says `"Tap Answer in writing below"`. Shows no reading assignment and no due date. Replaced by the single **From Cassius** card. |
| **Back again (`recall`)** | `growth.js:477–489` | Second full card stacked directly under the `764px` sitting | **Merge (demote)** | Two competing primary tasks stacked vertically invites ADHD stall. Fold into one optional 1-line row inside the **From Cassius** card when active (e.g. `From memory · 2 min`), never a second hero card. |
| **The Seal (`sealCard`)** | `growth.js:528–552` | Wax seal SVG card inside sitting section | **Cut** | Clever novelty, rarely used, extra visual grammar. If Cassius wants a locked-answer question, deliver it as a normal `ask` with the revealed answer posted as his reply afterward. Keep historical `kind: "seal"` entries in `logs.json`. |
| **The Lamp (`lamp`)** | `growth.js:341–363` | `301px` quote billboard with hold-to-keep | **Cut billboard → 1-line footer** | Takes over a third of a viewport for an inspirational quote that often lacks a real source (`from: null` prints `"— Cassius"`, contradicting `GUIDE.md:472`). Demote to a quiet 1-line attributed quote at the very bottom (hidden entirely if `from` is missing). |
| **From Cassius (`notes`)** | `growth.js:557–583` | `175px` card showing up to 3 unattached notes/letters for 14 days | **Merge + tuck** | Unread reply/feedback belongs directly on the top **From Cassius** card as a 1-line indicator (dot + tap to read/write back). Older notes and letters move into a single quiet sheet under **More → Notes & letters**. |
| **Get to know (`getToKnowCard`)** | `growth.js:587–671` | Full inline textarea + Dictate + Skip + Save box | **Move behind 1 row** | An inline form between lessons and reading adds friction on days he barely has energy for the main ask. Show only as a compact optional line (`"One quick question · skip anytime"`) when today's ask is done or on a rest day, opening a sheet to answer or skip. |
| **The Course (`courseCard`)** | `growth.js:674–830` | `380px` `"Where we are"` card + 5-stage pip bar + duplicate `Write the piece` / `Teach it back` buttons + folded 5-subject Roman-numeral mosaic | **Cut from main view → sheet** | Five subjects, Roman-numeral tiles (`solid`/`thin`/`current`/`ahead`), and a 5-stage pip bar demand decoding a curriculum map just to use the tab. Duplicate piece/teach-back buttons compete with the sitting's CTA. Replace on the main screen with **one quiet row** under **More** (`Plan & progress`), opening the unit/term overview sheet only when wanted. |
| **Talk (`talkCard`)** | `growth.js:293–307, 833–840` | Standalone external link card | **Merge as link** | Move `"Talk with Cassius"` into the **From Cassius** card/sheet as a quiet secondary link (shown only when `talk.url` is valid). No standalone section. |
| **The Scroll (`scrollCard`)** | `growth.js:875–942` | Folded 3-pane `Cold / Piece / Teach-back` strip + horizontal wet/dry ink-drop timeline + gilded marks | **Cut visual → plain list row** | Poetic concept, poor usability: horizontal scrolling bars whose opacity represents "drying ink" explain nothing at a glance. Replace with a plain **Your writing (`N`)** row under **More** opening the existing `allWriting()` list. |
| **The Ledger (`changedCard`)** | `growth.js:843–872` | Folded section for Cassius's teaching log (`tried` / `happened` / `changing`) + monthly letters | **Cut** | Internal bot self-reflection journal taking a permanent slot (with an empty placeholder card when blank!). Any monthly letter worth Donald reading belongs in **Notes & letters**; drop `The Ledger` section from the app. |
| **The Library (`libraryCard` + `shelvesSheet`)** | `growth.js:945–1025` | Folded card with duplicate `bookSheet()` + 4 cryptic shelves (`foundation`, `workbench`, `tribunal`, `fire`) + Commonplace | **Rebuild & unify with Pursuits** | Biggest pain point in the app: almost every book shows `"next"` (looks like overdue homework), 4 shelf names invent jargon, and tapping a book opens an **older duplicate `bookSheet()`** instead of Pursuits' guide. Keep only **2–3 active rows** on the main screen (`Now`), tuck everything else under a collapsed `Later & finished` row, and route every tap to **Pursuits' `bookGuideSheet()`**. Move Commonplace to **More**. |
| **Footer timestamp** | `growth.js:1142–1147` | One quiet line (`Cassius last wrote here…`) | **Keep** | Honest, calm, tells him if sync/Cassius is current. |
| **Pause & restart guard** | `growth.js:1087–1118` | Full-tab pause card + restart-pending card | **Keep & fix copy** | Keep the calm guard, **fix the wording**: `"goes back to the beginning"` contradicts the 2027 rule that restarts are always **"from today."** |

### 1.2 Real bugs & contradictions found in the code
1. **Data-loss bug in `js/tabs/growth.js:959–968`:** Growth's `bookSheet().put()` overwrites the matching `Store.data.reading` record with `{ id, page, date, at, done?, doneDate?, doneAt? }` — **dropping `sessions`, `title`, `author`, `totalPages`, `chapter`, and `avgPages`**. Using Growth's Library wipes Pursuits' session history and destroys Skills reading-session XP!
2. **`talk.url` allowlist deadlock:** `helper/worker.js:487` and `GUIDE.md:464` accept **only** `https://claude.ai/...`, whereas `js/tabs/growth.js:293–304` allowlists **only** `grok.com`, `www.grok.com`, `x.com`, `www.x.com`. No URL can pass both checks, so the Talk button is structurally dead unless one side changes.
3. **Stale sitting acts like overdue homework:** `sitting()` (`growth.js:424`) shows an unanswered sitting from days or weeks ago with the full `"Answer in writing"` CTA and `"YOUR TASK"` box—only appending a tiny date string. Nothing resets automatically to "from today" after a quiet stretch.
4. **Disconnected prompts between Today and Growth:** Today's `writeSheet()` calls `resolvePrompts()` (`today.js:514–524`), which falls back to `plan.json` prompts unless `growth.prompt.unit === course.current`. Today can ask a random prompt while Growth asks Cassius's actual lesson question.
5. **Retired & dead schema bloat:** Ten keys (`season`, `map`, `portrait`, `portraits`, `creed`, `lexicon`, `made`, `gilded`, `constellations`, and `seal` outside its live week) stay in `GUIDE.md` §5 and `GROWTH_KEYS` (`worker.js:443`) while rendering nothing. `js/example-plan.js` (`1077–1125`) still uses `version: 1` and retired keys `ledger` and `subjects`.
6. **Stale one-off migration:** `pause146` (`growth.js:1150–1161`) is hardcoded for Nov 30, 2026 and can be retired once everyone is past it.
7. **Unreachable Skills XP rule:** `js/skills.js:640–646` awards `+5` Reading XP for Commonplace kept lines that include `k.note`, yet neither Growth nor Pursuits has a note field when keeping a line. (Worth noting honestly; not proposing inline bloat here.)

---

## 2. First-Principles Layout

**Design rules:**
- **One obvious next action.** At `390×844`, the entire **From Cassius** card fits above the fold without scrolling, with no nested bordered boxes inside it.
- **No jargon to decode.** Plain English labels (`Now`, `Later`, `Finished`, `Rest day`, `Due tonight`). No Roman-numeral course codes, no 4-shelf taxonomy, no ink-drying metaphor, no sticky jump row.
- **Target height:** **~1.1–1.3 viewports** (~950–1,100px total), down from `2,357px` closed / `3,668px` open.
- **Single source of truth for books:** Every book tap anywhere in Growth calls `Opus.pursuits.bookGuideSheet(bk)`.

### 2.1 Wireframe at 390px (Normal Day)

```text
┌────────────────────────────────────┐
│ FRIDAY · WEEK 1                (C) │  ← coin opens About Cassius + Pause/Restart
│ GROWTH                             │
├────────────────────────────────────┤
│ ┌────────────────────────────────┐ │
│ │ FROM CASSIUS · 15 MIN          │ │  ← status + minutes + due date
│ │ Due tonight                    │ │
│ │                                │ │
│ │ Title of today's ask           │ │  ← 1 short plain line (serif)
│ │ Read the chapter slowly, then  │ │  ← "do": 1–2 plain imperative lines
│ │ answer from memory.            │ │
│ │                                │ │
│ │ READ                           │ │  ← tappable row → Pursuits bookGuideSheet()
│ │ Gospel of Mark · Mark 1:1–20   │ │
│ │ p. 0 of 48 · ~10 min         › │ │
│ │                                │ │
│ │ ANSWER                         │ │  ← question sits DIRECTLY above its button
│ │ "One clear question here?"     │ │
│ │                                │ │
│ │ [       Answer in writing    ] │ │  ← ONE primary gold CTA
│ │                                │ │
│ │ ▸ Listen   ·   Talk   ·   Why  │ │  ← quiet secondary text actions
│ │ ────────────────────────────── │ │
│ │ ● Reply from Cassius (tap)   › │ │  ← ONLY shown when unread reply exists
│ │   or: Back again · 2 min     › │ │  ← optional single line (never a 2nd big card)
│ └────────────────────────────────┘ │
│                                    │
│ READING                            │
│ ┌────────────────────────────────┐ │
│ │ Gospel of Mark      p. 0 / 48 ›│ │  ← max 2 active books (+ optional 1 "Just for fun")
│ │ Main text title     p. 12/200 ›│ │  ← taps open Pursuits bookGuideSheet()
│ │ ────────────────────────────── │ │
│ │ Later & finished (6)         › │ │  ← collapsed sheet; NO "next" backlog badges
│ └────────────────────────────────┘ │
│                                    │
│ MORE                               │
│ ┌────────────────────────────────┐ │
│ │ Plan & progress   Week 1 / … › │ │  ← opens unit/term overview + past sittings
│ │ Your writing      N pieces   › │ │  ← opens allWriting() sheet
│ │ Notes & saved     N items    › │ │  ← kept lines, Cassius notes/letters, optional Q
│ └────────────────────────────────┘ │
│                                    │
│  "Short attributed line." — Name   │  ← optional 1-line footer (only if `from` set)
│     Cassius last wrote today.      │
└────────────────────────────────────┘
```

### 2.2 What makes the library stop reading as homework
1. **Kill the 4 shelves from the UI** (`foundation`, `workbench`, `tribunal`, `fire`). If a category helps inside the sheet, use plain tags (`Scripture`, `Philosophy`, `Writing`, `Reasoning`, `Fiction`).
2. **Retire the `"next"` status.** Almost every book marked `"next"` creates an instant wall of unstarted chores. Use only four honest statuses:
   - `reading` — **hard cap of 2** books shown on the Growth main screen under `READING` (e.g. current Scripture + current main study text).
   - `fun` — optional **max 1** leisure/fiction pick, labeled `"Just for fun"` (no pace, no guilt).
   - `later` — parked silently inside the collapsed **`Later & finished`** sheet (no urgency label, no progress bar).
   - `done` — archived under `Finished` in the same sheet.
3. **Never duplicate `bookSheet()`.** Delete Growth's copy completely so `Store.data.reading` sessions, `avgPages`, edit/delete (`1.58.1`), and Skills XP can never diverge or be wiped.

### 2.3 What lives in `MORE` (3 sheets, zero clutter on the main screen)
- **Plan & progress:** Current unit & Cassius's week/term breakdown (replaces the mosaic on the main screen) + link to `Earlier sittings`. Shows `Cold → Read → Piece → Teach-back` *inside* the active unit sheet only.
- **Your writing:** Existing `allWriting()` list, newest first, tapping any piece opens `writingSheet()` with Cassius's note on it and `Write back` reply box.
- **Notes & saved:** Three clean tabs or grouped sections inside one sheet: **Commonplace** (kept lines), **From Cassius** (unattached notes & monthly letters with reply boxes), and **Optional question** (if a `getToKnow` question is pending and he feels like answering or skipping).

### 2.4 Skills (`1.58.x`) data paths preserved unchanged
Growth continues writing to the exact same `logs.json` fields that `js/skills.js` reads:

| User action | Storage write | Skills XP mapping (`js/skills.js`) |
|---|---|---|
| Answer daily `ask` | `Store.data.writing` (`kind` from `ask.answer.writingKind`, default `'lesson'`; `lessonId`, `unit`, `prompt`, `at`, `editedAt`) | `lesson` → Writing / Scripture / Reasoning (`+10`); `teachback` / `piece` → Explaining (`+15`); `reading` → Reading (`+10`); `workshop` / `walk` → Reflection (`+10`) |
| Answer `Back again` | `Store.data.writing` (`kind: 'recall'`, `prompt`, `at`, `editedAt`) | Recall (`+10`) + Explaining (`+5`) |
| Reply to Cassius note / optional Q | `Store.data.writing` (`kind: 'reply'`, `on`, `prompt`, `at`, `editedAt`) | Scripture (`+5`) if Scripture keywords match, else Writing (`+5`) |
| Log reading pages / finish book (via Pursuits) | `Store.data.reading` (`sessions[].pages`, `sessions[].at`, `done`, `doneDate`, `doneAt`) | Reading (`+1/page`, max `15/day`) + `+25` finished (within `40/day` cap) |
| Keep a line | `Store.data.kept` (`id`, `date`, `text`, `from`, `at`) | Preserved; `+5` Reading if `note` is ever populated |

**Explicit change to flag for Skills:** Adding `ask.answer.writingKind` makes skill routing explicit instead of relying only on regex keyword matching in `classifyWritingSkill()`. No breaking change to `logs.json` or `skills.js` is required; regex fallback stays for legacy entries.

---

## 3. States

| State | Trigger | What the **From Cassius** card shows | Primary CTA | Reading & More |
|---|---|---|---|---|
| **1. Normal day** | `ask.date === today()` (and `kind !== 'rest'`), unanswered | Tag `FROM CASSIUS · N MIN`, due label (`Due tonight`), title, 1–2 line `do`, tappable `READ` row with exact pages/chapter, `ANSWER` question directly above CTA, quiet `Listen · Talk · Why` links | `Answer in writing` (or `Open reading` when `answer === null`) | Active `READING` rows (max 2 + 1 fun) + `MORE` |
| **2. Rest day (no ask)** | `ask.kind === 'rest'` (e.g. Friday Thought, Quiet day, scheduled rest) OR `readOnly(lesson)` | Calm muted card: `REST DAY · NO ASK`, short title, optional short reflection/note to read (`body`), **no question**, **no due date**, **no pending-reply nag** (`effectivePendingTurn` cleared) | None (or quiet `Read` / `Listen` only if `body` exists) | Active `READING` remains available without pressure; optional `getToKnow` line may show below if desired |
| **3. Missed day / returning after gap** | `ask.date < today()` (unanswered) **or** `mind.restart` active with no newer `ask` | **No overdue badge, no catch-up list, no "N days missed" counter.** Two sub-cases:<br>• **Short gap / waiting for today's morning drop** (`lastActive` yesterday or `< 48h` ago): `"Today's page isn't up yet. Nothing from yesterday is owed."` (optional quick link to `Read 10 pages` of current book).<br>• **Quiet stretch (≥ 2 days away or `mind.restart` set):** `"Welcome back. Start from today — nothing to catch up on."` Quiet `Look at earlier` link tucked at bottom. | `Ready for today` (sets `mind.restart = today()` once tapped; clears stale asks) | Active `READING` stays calm with current page only (no red/overdue state); earlier history stays safe in `MORE` |
| **4. Done for today** | Matching `writing` entry saved for `ask.id`, or `ask.kind === 'read'` and a reading session logged today on `ask.read.bookId` | Quiet gold-trimmed card: `DONE TODAY`, short checkmark line (`"Answered · 64 words"` or `"Read 12 pages"`), reply status (`"Saved — Cassius will answer here"`, switching softly to `"Still waiting on Cassius"` after 24h), optional 1-line link for `Back again · 2 min` if un-answered | Quiet secondary `Read or edit` button (no loud gold fill) | Active `READING` + `MORE`; optional `1 quick question` row may appear calmly if pending |
| **5. Mid-week unit** | Multi-day unit in progress (e.g. Day 3 of 5) | **Shows today's slice only**, never the whole week's checklist or a 5-stage pip bar. Subtle eyebrow `UNIT NAME · DAY 3`, today's exact pages/chapter + today's single ask. When the unit needs its wrap-up piece or teach-back, **that** becomes `ask` (`kind: 'piece'` or `'teachback'`)—never a duplicate card below. | Same single CTA for today's slice | Tapping `MORE → Plan & progress` opens the full unit sheet (`Cold → Read → Piece → Teach-back`) and prior sittings for that unit |

---

## 4. `growth.json` Shape Changes, Cassius Write Contract & Today Mirroring

### 4.1 Proposed schema addition (backward-compatible on `version: 2`, path to `version: 3`)
Add one top-level `ask` object to `growth.json` and `GROWTH_KEYS` in `helper/worker.js` (keeping `lesson` as a read fallback during transition, then retiring it in `version: 3` once Cassius switches over):

```json
{
  "format": "opus-growth",
  "version": 2,
  "updated": "2027-01-04T10:00:00Z",
  "ask": {
    "id": "2027-01-04-mark-1",
    "date": "2027-01-04",
    "kind": "sit",
    "title": "Who moves first in Mark",
    "do": "Read the opening scene, then answer in 3–5 plain sentences.",
    "read": {
      "bookId": "gospel-of-mark",
      "title": "Gospel of Mark",
      "part": "Mark 1:1–20",
      "pages": null,
      "minutes": 10
    },
    "answer": {
      "prompt": "One clear question to answer in writing.",
      "writingKind": "lesson",
      "unit": null,
      "hint": "From memory is fine. A few plain sentences."
    },
    "minutes": 15,
    "due": "2027-01-04",
    "body": "Optional short context or letter (also read aloud by Listen).",
    "takeaway": "Optional one line to remember.",
    "why": "Optional one line on why this today."
  },
  "reading": [
    {
      "id": "gospel-of-mark",
      "title": "Gospel of Mark",
      "author": "New Testament",
      "status": "reading",
      "pages": 48,
      "category": "Scripture",
      "verdict": "Optional one-line note on why it's on the list."
    }
  ]
}
```

**Backward-compatibility rule in the app:** If `g.ask` is absent, synthesize it in memory from `g.lesson` (`readOnly(lesson)` → `kind: 'rest'`, `answer: null`; otherwise `kind: 'sit'`, `read: null`, `answer: { prompt: lesson.question, writingKind: kindFor(lesson), unit: lesson.unit || null }`). Zero breakage for existing `growth.json` files.

**Field cleanup in `helper/worker.js` + `GUIDE.md` §5:**
- **Add:** `ask` (validated in `save_growth`: valid `kind`, `date`, `do` ≤ 180 chars, single `answer.prompt` string, `read.bookId` matches an entry in `reading` when present).
- **Change `reading[].status`:** `reading` | `fun` | `later` | `done` (map legacy `"next"` to `"later"` in the UI immediately so nothing looks like homework before Cassius migrates!).
- **Align `talk.url`:** Pick **one** allowlist shared by `helper/worker.js:487`, `GUIDE.md`, and `js/tabs/growth.js:293` (confirm host in R2!).
- **Deprecate (stop writing; keep ignored if present):** `season`, `map`, `portrait`, `portraits`, `creed`, `lexicon`, `made`, `gilded`, `constellations`, `seal`, `changelog`, `prompt`, `prompts`.
- **Update `js/example-plan.js`:** Upgrade `OPUS_EXAMPLE_GROWTH` to `version: 2` with `ask`, drop retired `ledger` and `subjects`.

### 4.2 What Cassius must write (strict daily contract)
1. **One `ask` per day, always explicit.** On rest days, write `kind: "rest"`, `answer: null`, and clear stale `pendingTurn`. Never leave yesterday's `ask` sitting as today's ask.
2. **Reading must be exact.** When `read` is set, include a real `bookId` from `reading` plus exact `part` (chapter/verses or page range like `"pp. 12–24"`). Never vague `"read a bit"`.
3. **One question max.** `do` is 1–2 plain lines; `answer.prompt` is **one** question (no compound homework prompts). Put wrap-up `piece` or `teachback` tasks directly into `ask` on the day they are due—not as side buttons.
4. **Cap active reading.** At most **2** books with `status: "reading"` and **1** with `status: "fun"`. Everything else is `"later"` or `"done"`.
5. **Atomic saves & honest timestamps.** Keep sending `notes` + `course` (and `ask`) together in one `save_growth` call with incrementing `course.state.seq`. Set `updated` to a full ISO timestamp (matching the `1.58.0` Skills cutoff requirement). Keep `body` concise and listenable (~1,500–2,000 chars for ElevenLabs).

### 4.3 What Today should mirror (and what it must stop duplicating)
Today already carries the `Mind · Spirit · Body` daily check (`dailyCheckCard` in `js/tabs/today.js:208–227`) and a writing routine item (`today.js:514–524`).
- **Mirror one compact line under `Mind` (and as the writing row subtitle):**
  - Normal day: `From Cassius: <ask.title> · <ask.read.part or ask.minutes min>` → tap opens Growth (or today's ask directly).
  - Rest day: `From Cassius: Rest day` (no writing prompt nag).
  - Missed / stale day: `From Cassius: Start fresh from today`.
  - Done today: `From Cassius: Done today`.
- **Kill the disconnected prompt conflict:** When `g.ask` is for today with `answer.prompt`, Today's `writeSheet()` opens **that exact prompt** (with `kind: ask.answer.writingKind`, `lessonId: ask.id`, `unit: ask.answer.unit`) instead of falling back to an unrelated `plan.json` writing prompt. Writing from Today and writing from Growth write the **exact same `logs.json` record** and feed Skills XP identically.
- **No duplicate reading widget on Today.** Keep reading logging in Pursuits (reached in one tap from Growth's `READ` row).

---

## 5. Top 3 Risks & How to Fix Them

### Risk 1: Bloat & multi-ask creep returns inside `ask`
Over time, a mentor bot naturally appends side notes, bonus questions, recall checks, and extra `"next"` books—recreating the exact overwhelm Donald feels today.
- **Fix:** Enforce hard caps **both in `save_growth` validation and in the UI renderer**:
  - Single `ask`, single `answer.prompt`, `do` capped at `180` characters.
  - Hard UI cap on `READING`: max `2` `reading` + `1` `fun` rows visible; any extras automatically fall into `Later & finished`.
  - Hard UI cap on the top card: **one** primary gold button; `Back again` and `Reply` never exceed 1 compact row each.

### Risk 2: Unifying Growth & Pursuits reading or changing `growth.json` breaks history or Skills XP
Removing Growth's `bookSheet()` and introducing `ask` could accidentally drop reading sessions or misclassify `writing.kind` in `js/skills.js` (`1.58.x`).
- **Fix:**
  - **Delete** Growth's duplicate `bookSheet().put()` completely and call `Opus.pursuits.bookGuideSheet(bk)` everywhere—automatically preserving `sessions`, `avgPages`, `1.58.1` edit/delete, and Skills reading XP.
  - Keep every `logs.json` write field identical (`kind`, `lessonId`, `unit`, `on`, `at`, `editedAt`, `doneDate`, `doneAt`).
  - Add contract tests verifying `ask` → `writeSheet` / `saveWriting` / `bookGuideSheet` → `Opus.skills.computePendingActionXp()`.

### Risk 3: "Restart from today" collides with normal async timing (morning before Cassius writes)
At 5:30 AM before work, Cassius may not have pushed today's `ask` yet (`ask.date` is still yesterday). If the staleness guard treats *every* `ask.date < today()` identically, Donald gets a false `"Welcome back!"` banner every single morning.
- **Fix:** Separate **two** states using `Plan.lastActive()` (already in `js/core.js:483`):
  - **Engaged within ~48h, waiting on today's drop:** Show `"Today's page isn't up yet — nothing from yesterday is owed"`, plus one calm link to open the active book for 10 pages.
  - **Quiet ≥ 3 days (or explicit `mind.restart`):** Show `"Welcome back. Start from today"` with one tap (`Ready for today`) that records `mind.restart = today()`. Never show `"N days missed"` or a catch-up queue in either case.

---

## 6. Questions to Resolve in R2 (Once Cassius's 2027 Plan Is Shared)

1. **Daily cadence vs. Mon–Thu shifts:** On 6:30–5 workdays, does Cassius ask for both reading **and** writing every day, or alternating light days (read-only Mon/Wed, short answer Tue/Thu, deeper piece Sat/Sun)?
2. **Spirit vs. Mind split:** Does Scripture (`Gospel of Mark`, `Proverbs`, etc.) live as `ask.read` on the **From Cassius** card, or does Spirit need its own separate daily line so it doesn't compete with philosophy/science/writing?
3. **`Back again` recall placement:** Keep it strictly as an optional 1-line link inside **From Cassius**, or schedule dedicated recall days so normal days have literally one task?
4. **Actual `talk.url` host:** Which host does Cassius's chat actually use (`claude.ai`, `grok.com`, or `x.com`) so we can resolve the `worker.js` ↔ `growth.js` allowlist deadlock once and for all?
