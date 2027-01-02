# R3: Opus Growth Tab Redesign — Merged Build Spec

**Date:** 2027-01-01
**Branch:** `design/growth-2027` (targets `main` at `e105e90` / Opus `1.58.1`)
**Status:** Merged design spec — ready for Donald's approval before any code is written. Design docs only; no code changes, no PR, no data writes.

**Authorities:** Cassius's plan (`cassius-plan.md`, `R1-cassius-input.md`) governs content, cadence, and pedagogy. Codebase citations are verified against `main` (`e105e90`). Pursuits keeps reading progress, sessions, and `1.58.1` edit/delete untouched.

---

## 0. One-Line Purpose & Design Constraints

Growth opens to one question: **"What is Cassius asking me to do right now?"**

- **Target height at `390×844` (real Q1 data, folds closed):** **≤ 1.3 viewports** (~`950–1,100px`), down from `2,357px` closed / `3,668px` open.
- **Zero nested boxes:** flat **From Cassius** card; question sits directly above its button; hide every empty field.
- **Keep existing labels** wherever a concept stays (`GROWTH`, `From Cassius`, `The Lamp`, `Keep`, `Get to know`, `Commonplace`, `The Scroll`, `Earlier sittings`, `Listen`, `Dictate`, `Cassius last wrote here…`). No new jargon, no due dates, no catch-up lists, no guilt.
- **No helper redeployment required:** `course.state.today` lives inside `course.state`, which `helper/worker.js` (`443, 451–468`) already accepts.
- **No personal numbers** in repo docs or example fixtures.

---

## 1. Layout at 390px (Top to Bottom)

```text
┌─────────────────────────────────────┐
│ FRIDAY · Q1 · WEEK 1                │  ← eyebrow: "<Day> · Q1 · Week <N>" (or "Rest day" / "Paused")
│ GROWTH                              │  ← Cassius coin REMOVED from header
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ FROM CASSIUS · TONIGHT · ~10 MIN│ │  ← slot label ("This morning" / "Tonight" / "This week" / "Sunday")
│ │ [Listen]                        │ │  ← optional inline button when `listen` script exists
│ │                                 │ │
│ │ Beat 1 (only if recall set):    │ │  ← "From memory: <recall>" (first in morning Listen audio)
│ │                                 │ │
│ │ Core idea (1–2 plain sentences) │ │  ← `idea` — leads the card (foundation first)
│ │                                 │ │
│ │ Meditate, then read 5–10 pages  │ │  ← `ask` — 1 imperative sentence
│ │ of Mark 1.                      │ │
│ │                                 │ │
│ │ Mark 1  (Gospel of Mark)      › │ │  ← tappable passage row → opens book in Pursuits
│ │                                 │ │
│ │ Method: Listen                  │ │  ← ONLY Jan 1–21 (plain word, never Paper/B&F on Mon–Thu AM)
│ │                                 │ │
│ │ [             Done            ] │ │  ← ONE primary button: Done (or Answer when answerMode='either')
│ │                                 │ │
│ │ Optional full: read 20–25 min,  │ │  ← ONLY if `full` set; quiet secondary section
│ │ then talk with Cassius 10–15m.  │ │
│ │ [Voice / Dictate]   [Write]     │ │  ← opens answer sheet; stays available AFTER floor Done!
│ │                                 │ │
│ │ ▸ This morning · Done           │ │  ← other slot folded to 1 quiet line (no "missed" badge)
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ CASSIUS REPLIED · TODAY         │ │  ← ONLY when a reply exists on his latest answer; FULL text
│ │ "Short correction / feedback…"  │ │  ← NO Write back button
│ │ ▸ Your answer                   │ │  ← folded under reply
│ └─────────────────────────────────┘ │
│                                     │
│ ▸ This week · Who is Jesus in Mark… │  ← folded: week question + passages + 13-week Q1 plan inside
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ [lamp icon] "Verified Q1 quote" │ │  ← small The Lamp (~110–140px), tap for `why`, Keep + hold
│ │              — Source   [Keep]  │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ▸ Past · Earlier sittings & writing │  ← folded: Earlier sittings, The Scroll, Commonplace, past notes
│                                     │
│ GET TO KNOW              (if owed)  │  ← LAST, optional, Dictate/Skip/Save; hidden on return/bad days
│                                     │
│ Books & reading progress → Pursuits │  ← one quiet navigation row (switches to Pursuits tab)
│                                     │
│     Cassius last wrote today.       │  ← existing footer timestamp
└─────────────────────────────────────┘
```

### Exact labels & placement rules
| Slot | Label | Notes |
|---|---|---|
| Header | `GROWTH` / eyebrow `<Day> · Q1 · Week <N>` | Replaces stale `LOGIC I`. When `mind.paused`, eyebrow is `Paused`. When `term` specifies another quarter (e.g. `Q2`), read `Q<N>` from `course.state.term.name` instead of hardcoding `Q1`. |
| Primary card | `FROM CASSIUS` + slot (`This morning` / `Tonight` / `This week` / `Sunday`) + time (`5–10 min` / `~10 min` / `15–20 min` / `3–5 min`) | **No due dates.** Never show `"Due"`, `"By Sun..."`, or `"Overdue"`. **No duplicated heading** (drop `"I THE SITTING"` above the card). |
| Other slot | `This morning` or `Tonight` (1 folded line) | Shows `· Done` if checked. Shows **no** `"missed"` or `"skipped"` label if unchecked. Tapping unfolds that slot inline. |
| Feedback card | `CASSIUS REPLIED` (only when a reply exists on latest answer/turn) | Shows reply text **in full** (never hidden behind a dot), Donald's own answer folded under `Your answer`, **no `Write back` button**. |
| Fold 1 | `This week · <week question>` | Opens: (1) week's passages (each tappable → Pursuits), (2) quarter question (`"What can I control, and what does a good life look like?"`), (3) the 13-week Q1 list (`q1Weeks`) with current week marked, (4) year's independent-learning goal (1 line), (5) week-13 piece button *only* in Week 13 or when requested. Remembers open/closed state in `settings.growthNav.folds.week` (starts closed). |
| `The Lamp` | Compact quote block (`~110–140px`, down from `301px`) | Keeps `Keep` button and hold-to-keep (`Store.data.kept`, `id: 'lamp:' + today()`, `at`). Tap toggles `why` (and `"You kept this on…"` if brought back). **Do not hide if `from` is null.** |
| Fold 2 | `Past` | Contains plain links (each opening its existing sheet, no ink-drop scroll widget): `Earlier sittings`, `The Scroll` (existing `allWriting()` list), `Commonplace` (kept lines), `Past notes` (unattached notes/letters + any legacy `kind: 'reply'` entries + any `kind: 'story'` notes). Remembers open/closed state in `settings.growthNav.folds.past` (starts closed). |
| Optional card | `Get to know` | Shown **last**, only when unanswered, not skipped/retired, and **not** a return/3+-quiet-day state. Keeps existing `Dictate` / `Skip` / `Save` and draft persistence. |
| Pursuits link | `Books & reading progress → Pursuits` | One quiet row calling `Opus.go('pursuits')`. **Zero** reading shelf list on Growth. |
| Footer | `Cassius last wrote here …` | Existing logic (`growth.js:1150–1155`). |

---

## 2. States & Slot Switching

### 2.1 Morning vs. Evening selection (local time, `America/New_York`)
Evaluate only slots that are non-null in `course.state.today` (for `today.date === U.key()`):
1. **Before `12:00` PM local (`hour < 12`):**
   - If `morning` exists and is **not Done** → show `morning` as current, fold `evening` (if present).
   - If `morning` exists and **is Done** (and `evening` exists) → promote `evening` as current, fold `morning` with `· Done`.
   - If only `morning` exists → show `morning` (Done or open).
   - If only `evening` exists → show `evening`.
2. **From `12:00` PM local onward (`hour >= 12`):**
   - If `evening` exists → show `evening` as current, fold `morning` quietly (`This morning` or `This morning · Done` — **never** `"missed"`).
   - If only `morning` exists → show `morning`.
3. **Unfolding the folded slot:** tapping it expands it right below the primary action so Donald can peek ahead at tonight's reading or revisit this morning's prompt anytime.

### 2.2 All required states

| State | Trigger | Card shows | Primary button | Secondary / Hidden |
|---|---|---|---|---|
| **Normal (Mon–Thu morning)** | `today.date === U.key()`, `kind: 'ask'`, `morning` active, Mon–Thu | `This morning · 5–10 min`, `recall` (if set), `idea`, `ask` (spoken question to mull over), `passage` (optional tap → Pursuits), `method` chip (Jan 1–21, **only `Listen` or `Say it back`**). **No writing box.** | `Done` (marks `growth-morning` check) + `Listen` if `listen` set | `Write` / `answerMode: 'either'` **blocked** on Mon–Thu mornings (coerced to `'voice'`). `full` hidden. |
| **Normal (Fri–Sun morning)** | Same, Fri–Sun | `This morning · 15–20 min` (optional, spoken or paper), `recall`, `idea`, `ask`, `passage`, `method` chip (Jan 1–21). | `Done` (or `Answer` if `answerMode: 'either'`) | Quiet `Listen` if set. |
| **Normal (Evening floor)** | `today.date === U.key()`, `kind: 'ask'`, `evening` active | `Tonight · ~10 min`, `recall` (if set), `idea`, `ask` (`"Meditate, then read 5–10 pages of …"`), `passage` row (tap → Pursuits), `method` chip (Jan 1–21). | `Done` (marks `growth-evening` check; ticks `msb-mind` if untombstoned) | **`Optional full: read 20–25 min, then talk with Cassius 10–15 min.`** stays visible below with `Voice / Dictate` + `Write` buttons **both before and after floor Done**. |
| **Rest day & Week 7** | `today.kind === 'rest'` (OR Week 7 in fallback when no daily ask) | `Rest day` (or `Week 7 · Rest`). If `idea`/`ask`/`passage` are set (e.g. Week 7 optional re-read + one spoken summary of Mark), show them gently. Otherwise: `"Rest day. Nothing asked today."` | `Done` only if an optional `ask` exists (or `Listen` if `listen` exists); **no button** if blank rest. | `effectivePendingTurn()` cleared (no reply-owed nag). No empty box, no guilt. |
| **Missed (1–2 quiet days)** | `today.date < U.key()` and Growth quiet days `< 3` (e.g. morning before Cassius writes, or 1 missed day) | Uses **Fallback (§2.3)** labelled **`This week`** (never `"Today"`). If Growth had `>= 1` quiet day, prepend one quiet line: `"Starting from today."` | `Done` (evening floor) | **No overdue badge, no catch-up list, no count of missed days.** Never shows a pre-`2027-01-01` `lesson`. |
| **Frozen / Return (3+ quiet days)** | `today.kind === 'return'` **OR** Growth quiet days `>= 3` (excluding `mind.paused` / `restartPending`) | Calm card: **`Welcome back`**. Displays `today.notice` (one calm line from Cassius: where he left off + one short interesting question) — or if Cassius hasn't written `notice` yet: `"Welcome back. Pick up from today — nothing missed needs to be made up."` + current `q1Weeks` passage link. **No button gate blocking view.** | `Done` (or `Answer` if `notice` asks a question and `answerMode === 'either'`). | **Freezes lessons & pauses learning-style clock** until Donald engages again. **Hides `Get to know`**. Zero recap of missed days, zero guilt. |
| **Done for today** | Current slot check (`growth-morning` or `growth-evening`) is ticked, OR a `logs.writing` entry exists for today's slot `id` | Quiet gold-trimmed card: **`Done`**. Summarizes what he did (`"This morning · Done"` or `"Tonight · Done · <passage>"` or `"Saved · <N> words"`). If he answered in writing, shows `"Saved for Cassius. His reply appears under this card."` (switching gently after 24h to `"Cassius still owes you a reply."` if un-replied). | Quiet secondary `Undo` (for check-only Done) or `Edit` (for written answer). | **On evening:** finishing the floor **keeps `Optional full`** open below (`Voice / Dictate` / `Write`). **On morning:** promotes `evening` as the active card while folding morning to `This morning · Done`. |
| **Mid-week unit** | Multi-day passage inside a week (e.g. Wed of Week 1, `Mark 1–2`) | Shows **today's** morning/evening slice only (`"Tonight · ~10 min"`, `"Mark 2"`). Eyebrow says `Wednesday · Q1 · Week 1`. **No** `"Day 3 of 5"`, **no** 5-stage pip bar. | Same single button for current slot. | Week context (`Mark 1–2; Epictetus, Enchiridion 1`) lives in folded `This week`. |
| **Paused / Restart pending** | `Plan.growthPaused()` or `restartPending()` | Existing pause card / restart card, **with fixed copy**: `"When you start again, Cassius picks up from today."` / `"Start again from today"` / `"Cassius is preparing today's page."` (`restartPending` checks `max(course.state.today.date, lesson.date) >= rs`!). | `Start again from today` (sets `mind.restart = U.key()`). | `Look around anyway` peek link preserved. |

### 2.3 Fallback when `course.state.today` is missing or stale
Weeks 1–2 run live in chat (`cassius-plan.md:75`), so missing/stale `today` is the **default expected state**, not an edge case.

1. Never display a `lesson` with `date < '2027-01-01'` (eliminates the stale Nov 30 debate immediately).
2. Determine current week number:
   - Use `today.week` if `today` is present and `today.date === U.key()`;
   - Otherwise, if `q1Weeks` entry has explicit `start`/`end` matching `U.key()`, use it;
   - Otherwise compute `Math.min(13, Math.max(1, Math.floor(U.daysBetween(U.parseKey('2027-01-01'), new Date()) / 7) + 1))` (using `course.state.term.start` if present, defaulting to `'2027-01-01'`).
3. Build an **evening floor card** from the matching `q1Weeks` entry:
   - Slot label: **`This week`** (never `"Today"`).
   - `idea`: the week's `question` (from `q1Weeks`).
   - `ask`: `"Floor: meditate, then read 5–10 pages."` (Week 7: `"Rest week. Re-read a favorite, or share one spoken summary of Mark when you feel like it."`).
   - `passage`: each text listed in that week's `reading` (tappable → Pursuits when it matches a book id; plain text otherwise).
   - `answerMode`: `'done'`.
   - `full`: `"Optional full: read 20–25 min, then talk with Cassius 10–15 min."`
   - Never trigger `"Welcome back"` at 5:30 AM just because yesterday's `today.date` hasn't rolled over yet! Measure quiet days strictly from **Growth activity** (see §2.4).

### 2.4 Growth-only quiet-day calculation (replaces `Plan.lastActive()`)
`Plan.lastActive()` (`js/core.js:483`) includes workouts, weights, meals, and non-Growth checks — so it masks Growth gaps. Compute `lastGrowthActivityDate()` strictly from:
1. `Store.data.writing`: entries with `kind` in `['lesson', 'recall', 'piece', 'teachback', 'reading', 'reply', 'workshop', 'walk', 'seal']` (or `unit` set).
2. `Store.data.checks`: dates containing `'growth-morning'`, `'growth-evening'`, `'growth-lesson'`, or `'msb-mind'`.
3. `Store.data.reading`: `sessions[].date` for books in `course.state.term.mainTexts` / `scripture` / `growth.reading` (excluding `shelf === 'fire'` pleasure fiction).
4. **Ignore** `Plan.p.mind.restart` floor — if `mind.restart === today()`, treat today as a fresh start (`quietDays = 0` after today's restart line shows).

`quietDays = U.daysBetween(U.parseKey(lastDate), new Date())` (where `lastDate` missing and `today >= '2027-01-04'` counts as `>= 3` **only** once Q1 has started for 3+ days — on Jan 1–3 with no logs yet, show the normal Week 1 fallback, NOT `"Welcome back"`!).
- `quietDays >= 3` → Frozen / Return state (unless `mind.paused` or `restartPending` takes precedence).

---

## 3. `growth.json` Shape (`course.state.today`) & Cassius Write Contract

No new top-level key in `growth.json`. Zero change required to `GROWTH_KEYS` or `courseProblems()` in `helper/worker.js`.

```json
"course": {
  "current": "logic-1",
  "subjects": [ "...unchanged, kept for archive/legacy..." ],
  "state": {
    "seq": 3,
    "term": { "...unchanged: name, start, end, question, mainTexts, skillFocus..." },
    "scripture": { "...unchanged..." },
    "learningStyle": {
      "mode": "mixed-3-week-rotation",
      "start": "2027-01-01",
      "end": "2027-01-21",
      "review": "2027-01-22"
    },
    "q1Weeks": [ "...13 weeks; Week 1 has dates, Weeks 2–13 optional start/end..." ],
    "getToKnow": { "id": "gtk-1", "date": "2027-01-01", "question": "...", "skipped": true },
    "today": {
      "date": "2027-01-04",
      "week": 1,
      "kind": "ask",
      "notice": null,
      "morning": {
        "slot": "morning",
        "passage": { "book": "gospel-of-mark", "ref": "Mark 1:1–20" },
        "idea": "Mark opens at a run — watch what Jesus does before he explains himself.",
        "ask": "Sit with this today: why does Mark start with action instead of a birth story?",
        "answerMode": "voice",
        "recall": "From two days ago: what is the one test Epictetus uses to sort every worry?",
        "listen": "Spoken audio script (~1,500–2,000 chars). Plays recall first, then idea, then the question.",
        "full": null,
        "method": "listen"
      },
      "evening": {
        "slot": "evening",
        "passage": { "book": "gospel-of-mark", "ref": "Mark 1" },
        "idea": "Core idea in at most two plain sentences.",
        "ask": "Meditate, then read 5–10 pages of Mark 1.",
        "answerMode": "done",
        "recall": null,
        "listen": null,
        "full": "Optional full: read 20–25 min, then talk with Cassius 10–15 min.",
        "method": "say-it-back"
      }
    }
  }
}
```

### Field rules & validation in the app (defensive parsing)
- `today.kind`: `'ask' | 'rest' | 'return'` (anything else treated as `'ask'`).
- `today.notice`: optional single short line for `kind: 'return'` (where he left off + one interesting question). Hidden when null/empty.
- `slot` (`morning` / `evening`):
  - `passage`: `{ book: string | null, ref: string }` — optional. **Multiple passages:** allow either a single object OR an array of `{ book, ref }` so weeks/Sundays with two texts work cleanly; normalize single object to `[passage]` internally.
  - **Canonical `book` ID resolver** (fixes the `"mark"` vs `"gospel-of-mark"` mismatch!):
    ```js
    const BOOK_ALIASES = {
      'mark': 'gospel-of-mark',
      'gospel-of-mark': 'gospel-of-mark',
      'proverbs': 'proverbs',
      'enchiridion': 'enchiridion',
      'meditations': 'meditations',
      'zinsser': 'on-writing-well',
      'on-writing-well': 'on-writing-well',
      'weston': 'rulebook-for-arguments',
      'rulebook-for-arguments': 'rulebook-for-arguments'
    };
    ```
    Resolve via `BOOK_ALIASES[id] || id` against `Opus.pursuits` book list; if found, tapping opens `Opus.pursuits.bookGuideSheet(bk)`. If not found, navigate to Pursuits Reading tab (`Opus.go('pursuits')`) — never crash or drop the tap!
  - `idea`: max 2 short sentences (foundation first). Hidden if empty.
  - `ask`: 1 imperative sentence. Hidden if empty.
  - `answerMode`: `'voice' | 'either' | 'done'`. **App enforces:** on Mon–Thu `morning`, coerce `'either'` → `'voice'` (no writing prompt on workday mornings!).
  - `recall`: optional single question (beat 1; plays first in morning audio).
  - `listen`: optional script string (~1,500–2,000 chars for mornings; **show only a `Listen` button**, never dump the script onto the card!). Note: keep `helper/worker.js` `listen` route working by reading `course.state.today.morning.listen` when present (fallback to `g.lesson` for old data) — if helper isn't changed in pass 1, also keep `lesson.body` readable or mirror the morning script into `g.lesson` during transition. **Check:** flag clearly in build notes so `Listen` plays the real morning script!
  - `full`: optional one-line string for the optional full evening. Displayed verbatim as `"Optional full: read 20–25 min, then talk with Cassius 10–15 min."` (no truncated `"20–25 min"`).
  - `method`: `'listen' | 'say-it-back' | 'paper' | 'back-and-forth' | null`. Shown **only** during `[learningStyle.start, learningStyle.end]`. App enforces: suppress `'paper'` and `'back-and-forth'` on Mon–Thu `morning`.
- **Legacy `reading[]` untouched:** keep `foundation`, `workbench`, `tribunal`, `fire`, and existing `status` values in `growth.json` untouched so Pursuits is unaffected.

### What Cassius writes each time
1. Send `sections: { notes, course }` atomically in one `save_growth` call, incrementing `course.state.seq` by 1.
2. Always write `growth.json` `updated` as a full ISO timestamp (keeps `1.58.x` Skills cutoff accurate).
3. In Weeks 1–2 (live in chat, no polling routine), mirror the chat's active morning/evening ask into `course.state.today` after talking with Donald.
4. Populate `idea` (≤ 2 sentences) + `ask` (1 imperative sentence) + canonical `passage.book` ids (`gospel-of-mark`, `proverbs`, `enchiridion`, `meditations`, `on-writing-well`, `rulebook-for-arguments`).
5. Never set `due` dates. Never quiz pleasure fiction. Keep `getToKnow` at ≤ 2/week across chat + app; mark `skipped: true` on any question already covered in chat (retire `gtk-1` now!).
6. On a 3+ day silence, freeze lessons, pause the `learningStyle` end date when he returns, and write `kind: "return"` with a calm `notice` (where he left off + 1 interesting question).
7. On replies to Donald's writing, set `notes[].on = "writing:<writing.id>"` (so the reply lands straight under the card!).

---

## 4. Done Storage (Shared Today Checks), Writing Logs, Skills XP & Today Mirror

### 4.1 Done storage in `Store.data.checks[date]`
Two slot-specific check IDs live inside the existing shared `checks` map (`logs.json`, synced automatically, supported by `Plan.setChecked()`, `checkAt`, `deleted.checks` tombstones, and Cassius's `add_to_outbox` `checks`!):

- **`growth-morning`** — Morning spoken session Done.
- **`growth-evening`** — Evening floor (`Meditate + 5–10 pages`) Done.
- **Legacy read alias:** treat `'growth-lesson'` on a date as satisfying `growth-evening` when reading state (never delete old `'growth-lesson'` checks).

**Exact write rules:**
- Tapping **Morning `Done`**: calls `Plan.setChecked(d, 'growth-morning', true)`. Does **not** tick `msb-mind` (so morning never prematurely marks evening complete!).
- Tapping **Evening floor `Done`**: calls `Plan.setChecked(d, 'growth-evening', true)`. **Also** ticks `'msb-mind'` **only if** `'msb-mind'` is not already checked **and** not tombstoned in `Store.data.deleted.checks[date + ':msb-mind']` (never overrides Donald's manual uncheck!).
- Tapping **Undo** on Done: calls `Plan.setChecked(d, slotId, false)` (writes `deleted.checks` tombstone so a bot outbox check cannot silently re-check it; does **not** force-uncheck `msb-mind` in case Donald separately read 10 pages in Pursuits).
- **Today arch safety:** Today's `"X OF Y DONE"` arch (`Plan.live(itemsFor(d), d)` at `js/tabs/today.js:251`) ignores IDs not in `plan.routine`, so `growth-morning` and `growth-evening` never distort the Today ring.
- **Bot check-offs (`add_to_outbox` `checks`):** Cassius can send `{ id: "2027-01-04:growth-morning", date: "2027-01-04", item: "growth-morning", done: true, at: "..." }` (and same for `growth-evening`). Existing `applyGrokChecks()` (`js/sync.js:231–273`) already enforces idempotency and never overwrites Donald's checks/unchecks!

### 4.2 Skills (`1.58.x`) XP safeguard — critical!
`js/skills.js:659–670` awards **`+2` Follow-Through XP for every check id in `checks[date]`**. Without a 1-line guard, ticking `growth-morning` + `growth-evening` + `msb-mind` would grant `+6` Follow-Through XP instead of `+2`!
- **Required 1-line guard in `js/skills.js:664`:** exclude `'growth-morning'` and `'growth-evening'` from the `+2` loop **only when** `'msb-mind'` is also present in `d.checks[dt]`, OR count at most one Growth check (`growth-morning` / `growth-evening` / `growth-lesson` / `msb-mind` — wait: even simpler and strictly honest: skip `growth-morning` and `growth-evening` when `msb-mind` is checked on that day, leaving `growth-morning` = `+2` and `msb-mind` = `+2`, or cap Growth-session check XP at `+2/day` total). **Decision for build:** keep `msb-mind` counting `+2` as today, and exclude `'growth-morning'` and `'growth-evening'` from double-counting if `'msb-mind'` is already counted (so one day of Growth + Mind never inflates Follow-Through XP past `+2` for the Mind anchor + `+2` if only morning was done).
- **Writing log kinds unchanged:** Answer sheets continue saving to `Store.data.writing` using existing `kind` values (`'lesson'`, `'recall'`, `'piece'`, `'teachback'`, `'reading'`, `'reply'`, `'workshop'`, `'walk'`, `'seal'`) with `at` / `editedAt` (`1.58.0` Fix Round 2). Reading XP continues coming strictly from Pursuits sessions (`Store.data.reading`).

### 4.3 What Today mirrors (single source of truth)
1. **Mind · Spirit · Body card (`msb-mind` row, `js/tabs/today.js:185–227`):** show one concise subtitle line pulled from Growth's active slot (replacing static text only when `course.state.today` or fallback exists; tapping opens Growth):
   - Morning active: `"This morning: <ref or short ask> · 5–10 min"`
   - Evening active: `"Tonight: <ref or Floor: 5–10 pages> · ~10 min"`
   - Rest / Week 7: `"Rest day"` (or `"Week 7 · optional reading"`)
   - Return (3+ quiet days): `"Welcome back — pick up from today"`
   - Done: `"Done today"`
2. **8:00 PM `"Reading & Cassius study"` item:** detail line mirrors the **evening** slot (`"Floor: 5–10 pages (<ref>). Full: 20–25 min + 10–15 min with Cassius."`). No second checkbox, no duplicate card.
3. **`Today`'s `writeSheet()` / `resolvePrompts()` (`js/tabs/today.js:514–524`):**
   - If `course.state.today` is for today with a non-morning-blocked `ask` (`evening.full` or Fri–Sun `morning` with `answerMode: 'either'`), use that exact prompt so Today and Growth never disagree.
   - On Mon–Thu mornings (when `morning.answerMode === 'voice'`), Today's writing sheet never shows the spoken morning question as a written assignment.

### 4.4 Honest Voice & Full-Evening contract
Opus has **no** API to post directly into a Grok Bot chat.
- **`Voice / Dictate` button** opens the card's answer sheet with `ui.dictate()` (speech-to-text into the textarea) pre-focused.
- **`Write` button** opens the same answer sheet for typing.
- Saving writes to `Store.data.writing` (`kind: 'lesson'` for evening explanation, `'recall'` for recall, `'piece'`/`'teachback'` when requested) with honest toast: `"Saved for Cassius. His reply appears under this card."`
- Never claim `"Sent to chat"` or `"Instant reply in chat"` in UI copy.

---

## 5. Cut from View vs. Kept Hidden (Data Stays)

Nothing in `logs.json` or `growth.json` is deleted.

| Feature / Field | Status | Where it goes / why |
|---|---|---|
| **Jump row (`8` chips)** | **Cut from view** | Short page (`≤ 1.3` viewports) needs no section nav bar. |
| **Cassius coin in header** | **Cut from view** | 0 stories saved (`R1-cassius-input.md:54`). Keep `notes` with `kind: 'story'` readable inside `Past → Past notes`. |
| **Old `The sitting` + nested `YOUR TASK` box** | **Replaced** | Merged into the flat **From Cassius** card. |
| **Separate `Back again` card** | **Merged** | Beat 1 (`recall`) inside the current slot card (plays first in morning audio). |
| **`Write back` box under replies** | **Cut from view** | 0 uses ever. Chat handles follow-ups. Legacy `kind: 'reply'` entries stay readable in `Past`. |
| **Separate `From Cassius` 14-day notes wall** | **Merged / tucked** | Latest reply on his writing shows **in full** under the card; older/unattached notes live in `Past → Past notes`. |
| **`The Course` grid, 32 tiles, 5 stage pips, duplicate piece/teach-back buttons** | **Cut from view** | 0 of 32 solid; pips are November jargon. Replaced by folded **`This week`** (week + 13-week Q1 plan). |
| **`The Ledger` (`changelog`)** | **Cut from view** | 0 replies, last entry Nov 29. Keep data in `growth.json`. |
| **`The Library` + 4 shelves (`foundation`, `workbench`, `tribunal`, `fire`) + `bookSheet()`** | **Cut from Growth** | 20 of 30 books said `"next"`, disagreeing with Pursuits. Replace with 1 quiet link to Pursuits. **Keep shelf names & `reading[]` statuses untouched in `growth.json`!** Update `tests/reading-edit.test.js:184–210` in the build PR (it currently slices `bookSheet`'s `put()`). |
| **`The Scroll` wet/dry ink visualization** | **Cut visual** | Keep existing `allWriting()` list sheet under `Past → The Scroll` (preserves all writing pieces). |
| **`The Seal` (wax seal widget)** | **Cut from view** | Keep historical `kind: 'seal'` entries in `logs.json` / `Past`. |
| **`Talk` card** | **Leave hidden** | `worker.js:487` (`claude.ai`) vs `growth.js:293` (`grok.com`/`x.com`) deadlock; no documented Grok Bot deep link. |
| **`season`, `map`, `portrait`, `portraits`, `creed`, `lexicon`, `made`, `gilded`, `constellations`** | **Leave hidden** | Already off screen; keep in `growth.json` untouched. |
| **`pause146` migration (`growth.js:1159–1169`)** | **Safe cleanup** | Optional removal in build PR; never clear existing `mind.paused`. |
| **`OPUS_EXAMPLE_GROWTH` (`js/example-plan.js`)** | **Update fixture** | Replace retired `ledger`/`subjects` + `version: 1` with `version: 2` + `course.state.today` (no personal numbers) so preview renders the new layout accurately. |

---

## 6. Special Rules

### 6.1 Sunday (3–5 min spoken summary)
- Detected when `U.dayKey(new Date()) === 'sun'` (or `today.morning` / `today.evening` explicitly flags Sunday).
- Slot label: **`Sunday · 3–5 min`**.
- Prompt: explain **one** idea from the week out loud as if to a smart friend (`answerMode: 'either'`, Dictate/voice encouraged, text optional).
- Hint line: `"Cassius replies with 1 strength, 1 clarity fix, and 1 logic gap."` (Only Sunday uses that fixed 3-part reply format; daily replies are brief corrections.)
- Completion: saving an answer OR tapping `Done` (if he explained it aloud in chat) marks the slot complete. Evening floor reading remains available below.

### 6.2 Learning-style discovery (Jan 1–21, review Jan 22)
- Active when `learningStyle` exists and `today` is inside `[learningStyle.start, learningStyle.end]` (Cassius adjusts `end` forward after quiet-day freezes).
- **Method tag:** show one plain chip on the card for the passage's primary method: `Listen` | `Say it back` | `Paper` | `Back and forth`.
- **Workday morning safety:** on Mon–Thu `morning`, `paper` and `back-and-forth` are **never** shown (coerce/suppress to `listen`).
- **48-hour recall:** sits in `slot.recall` as beat 1 of the session (and plays first in morning audio).
- **Optional feel tap (`Liked` / `Fine` / `Drained`):** shown quietly on the Done card (or inside the answer sheet) *only* during discovery.
  - **Storage (no `sync.js` change needed):** if a `logs.writing` entry was saved for that session, attach `feel: 'liked' | 'fine' | 'drained'` right on that entry. If Done-only (spoken session), save a single `Store.data.remember` record `{ id: 'gfeel-' + date + '-' + slot, tag: 'Growth feel', date, slot, feel, method, at }` and filter `tag === 'Growth feel'` out of Memory views in `js/memory.js` (same proven pattern as `'Skill dispute'` in `1.58.0`!). Cassius reads both from `logs.json` for the Jan 22 report.
- **Pause on gaps:** when quiet days `>= 3`, show the Return state and suppress the feel tap & method chip until Donald resumes.

### 6.3 Get to know
- Render **last**, only when a pending question exists (`course.state.getToKnow` or `notes` with `kind: 'get-to-know'`).
- **Hide** when:
  - `getToKnow.skipped === true` or `getToKnow.done === true` (so Cassius can retire questions already answered in chat, including **`gtk-1`**, which must be marked `skipped: true` now),
  - user already replied (`logs.writing` `kind: 'reply'`, `on: ref`) or skipped on phone (`settings.gtkSkipped`),
  - `today.kind === 'return'` or `quietDays >= 3` (bad/missed days),
  - `mind.paused` or `restartPending()`.
- Hard cadence cap (enforced by Cassius): at most **2 questions/week** across chat + app combined, never as a list.

### 6.4 Fiction rule (hard guard, all states)
Pleasure fiction is **never quizzed**, in any state (normal, evening full, Sunday, recall, fallback, or return).
- A passage/book is treated as fiction when **any** of:
  - `shelf === 'fire'` in `growth.reading`,
  - `fiction === true` on the book record,
  - id/title matches `['red-rising', 'shadow-of-what-was-lost', 'empire-of-silence', 'iron-gold']` (case-insensitive substring guard on title).
- When a slot's *only* passage is fiction: coerce `answerMode` to `'done'`, strip `recall`, and strip `full` claim-defense prompts in the UI. Reading/logging in Pursuits works normally with zero quiz.

---

## 7. Build Notes & Test Cases (One Pass)

### Files to touch in the build PR
1. `js/tabs/growth.js` — new dual-slot **From Cassius** card, `BOOK_ALIASES` → `Opus.pursuits.bookGuideSheet()`, folded `This week` (13-week Q1 plan), small `The Lamp`, folded `Past` (`Earlier sittings`, `The Scroll`, `Commonplace`, `Past notes`), `Get to know` gating, fiction guard, Growth-only `quietDays`, fixed `restartPending()` (checks `course.state.today.date`) and `"from today"` copy, remove `bookSheet()` & coin & jump row & `Ledger` & `Course` grid & `Write back`.
2. `js/tabs/pursuits.js` — export `bookGuideSheet` & `mergeBooks` if not already public (`Opus.pursuits.bookGuideSheet` is already exported; expose `findBook(id)` helper cleanly).
3. `js/tabs/today.js` — 1-line mirror under `msb-mind`, evening slot line on 8:00 PM `"Reading & Cassius study"` detail, and align `resolvePrompts()` with `course.state.today`.
4. `js/skills.js` — 1-line dedupe guard so `growth-morning` / `growth-evening` don't double-count Follow-Through XP alongside `msb-mind`.
5. `js/memory.js` — filter `tag === 'Growth feel'` alongside `'Skill dispute'` in `visibleList()` (only if using `remember` for Done-only feel taps).
6. `css/opus.css` — compact flat card styling, small Lamp (`~110–140px`), quiet secondary `Optional full` block, zero jump-row rules needed.
7. `js/example-plan.js` — upgrade `OPUS_EXAMPLE_GROWTH` to `version: 2` with `course.state.today` (no personal numbers).
8. `GUIDE.md` §5 — document `course.state.today`, `growth-morning` / `growth-evening`, canonical book IDs, fiction rule, and `Feel` storage.
9. `tests/reading-edit.test.js` — update lines `184–210` (which slice `bookSheet`'s `put()` from `growth.js`) to test Pursuits' `recordReadingSession()` / `correctReadingSession()` directly.
10. **Separate follow-up note (not blocking UI):** update `helper/worker.js` `listen` route to read `course.state.today.morning.listen` (with `g.lesson` fallback) so morning audio plays the new script.

### Required test cases
1. **Normal Mon–Thu morning (5:30 AM):** shows `This morning · 5–10 min`, `recall` first, `idea`, `ask`, `Done` button, **no** writing input even if Cassius accidentally sent `answerMode: 'either'`. Evening is folded.
2. **Morning completed at 6:00 AM:** `growth-morning` written to `checks` (NOT `msb-mind`); morning folds to `This morning · Done`; `evening` promotes as the active card with floor `Done` + `Optional full`.
3. **Normal evening (8:00 PM, morning unfinished):** `evening` shows as primary; `morning` folds quietly to `This morning` (zero `"missed"` text). Tapping `Done` writes `growth-evening` and ticks `msb-mind` (unless tombstoned in `deleted.checks`); `Optional full` stays visible and usable after floor `Done`.
4. **Rest day & Week 7:** `kind: 'rest'` renders calm rest card with no button and clears `pendingTurn`. Week 7 renders optional re-reading + spoken summary prompt when provided, never `"Nothing asked today"` blanking it out.
5. **Fallback when `today` missing or stale (Weeks 1–2):** builds `This week` evening floor card from `q1Weeks`; never renders the stale Nov 30 `lesson`; never labels it `"Today"`; never shows false `"Welcome back"` at 5:30 AM on day 2.
6. **Missed (1–2 quiet days) vs. Frozen / Return (3+ quiet days):** logging workouts/food during a Growth silence does **not** reset `quietDays` (Growth-only calculation). At `quietDays >= 3` or `kind: 'return'`, card shows `Welcome back` + `notice` (no blocking tap gate), hides `Get to know`, suppresses discovery method/feel chips.
7. **Mid-week unit:** Wednesday of Week 1 shows only today's slice (no `"Day 3 of 5"`, no stage pips). Folded `This week` shows the full week question, passages, and 13-week Q1 plan with Week 1 marked.
8. **Sunday:** shows `Sunday · 3–5 min` spoken summary with `1 strength, 1 clarity fix, 1 logic gap` hint; `Done` or saved answer completes it.
9. **Learning-style discovery (Jan 1–21):** renders `method` chip inside date window and hides it after Jan 21; blocks `paper` / `back-and-forth` on Mon–Thu mornings; saves optional `Liked / Fine / Drained` (`writing[].feel` or hidden `Growth feel` entry in `remember`, not visible in Memory search).
10. **Get to know:** hidden when `skipped: true`, already replied, on `return` / `quietDays >= 3`, paused, or `restartPending`. Shown last when eligible.
11. **Fiction rule:** a slot whose only passage is `shelf: 'fire'`, `fiction: true`, or a Q1 fiction title (`Red Rising`, `The Shadow of What Was Lost`, `Empire of Silence`, `Iron Gold`) coerces `answerMode: 'done'` and hides `recall` and `full`.
12. **Canonical book link:** `passage.book: 'mark'` and `'gospel-of-mark'` both open Pursuits' `bookGuideSheet` for `Gospel of Mark`; unknown id falls back cleanly to `Opus.go('pursuits')`.
13. **Done checks, tombstones & Skills XP:** unchecking `growth-evening` sets `deleted.checks` tombstone so bot outbox never re-checks it; `msb-mind` uncheck is never overwritten by Growth; `growth-morning` + `growth-evening` + `msb-mind` never double-count Follow-Through XP; `writing.kind` XP totals match `1.58.1` before/after on identical data.
14. **Restart guard + viewport layout:** `restartPending()` clears as soon as `course.state.today.date >= mind.restart` (even when `lesson.date` is old); `"from today"` copy appears everywhere; `390×844` (real Q1 fixture, folds closed) is `≤ 1.3` viewports with no clipped labels; `320px` has zero horizontal overflow.

---

## 8. Before Building — Donald's Confirmations
1. Approve this merged R3 spec (especially: removing Cassius's coin, keeping `The Lamp` small with `Keep`, cutting `Library` from Growth in favor of 1 Pursuits link, and removing `Write back`).
2. Confirm on `Today`: when Donald taps `Done` on the **evening floor** in Growth, auto-ticking `msb-mind` (unless manually unchecked) matches how he expects Today to behave.
3. Confirm Cassius's side retires `gtk-1` (`skipped: true`) and writes `course.state.today` (starting in Weeks 1–2 chat sessions).
