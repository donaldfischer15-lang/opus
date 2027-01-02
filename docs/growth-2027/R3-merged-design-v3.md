# R3 v3: Opus Growth Tab Redesign — Final Build Spec (1.59.0)

**Date:** 2027-01-01
**Branch:** `design/growth-2027`. Build on `feat/growth-1.59` from `main` at `e105e90` / Opus `1.58.1`.
**Status:** Final. Donald approved building this on Jan 1, 2027 at 8:20 PM ET, with the changes below. This is the single build spec and supersedes every earlier Growth redesign draft.
**Mockups:** `docs/growth-2027/after/` (SVG images; personal text in the side-by-side before image is redacted). These were made before the final changes; where a mockup differs from this spec, this spec wins.

## Final changes approved by Donald
1. **Done also ticks Mind.** Done on Cassius's card ticks `morning-cassius` (morning) or `reading` (evening), and also `msb-mind`. Undo removes only what that Done set (§4.1).
2. **Listen uses the phone's built-in voice.** Direct Web Speech API, instant and free (§4.4).
3. **Cassius guides reading in Pursuits.** About 90% of Donald's reading will be Cassius's. Pursuits gets only the small daily hint and ordering change; reading progress and sessions stay exactly as in 1.58.1 (§3.2).
4. **Today preview.** The Mind row shows one line with Cassius's current ask (§4.3).
5. **Spoken answers go to Cassius chat.** Opus shows the ask and tracks Done. The card says "Answer aloud, or tell Cassius in chat." Talk stays hidden (§4.5).

Cassius's earlier four fixes remain in force: existing Today check ids, working Listen from day one, a separate claim for the full evening, and session ids with completion based only on the main ask.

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
│ │ [Listen]                        │ │  ← optional phone-voice player when today's `listen` script exists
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
│ │ Answer aloud, or tell Cassius…  │ │  ← spoken sessions: "Answer aloud, or tell Cassius in chat."
│ │ [             Done            ] │ │  ← ONE primary button: Done
│ │                                 │ │
│ │ Optional full: read 20–25 min,  │ │  ← ONLY if `full` set; quiet secondary section
│ │ then talk with Cassius 10–15m.  │ │
│ │ Answer aloud, or tell Cassius…  │ │  ← "Answer aloud, or tell Cassius in chat."
│ │ [Voice / Dictate]   [Write]     │ │  ← optional saved note; stays available AFTER floor Done!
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
3. **Unfolding the folded slot:** tapping it expands it right below the primary action so Donald can peek ahead at tonight's reading or revisit this morning's prompt anytime. Each unfolded slot has its own Done, Undo and Listen, acting on that slot.
4. **Refresh:** recompute the selected slot when the app opens, becomes visible, receives synced data, crosses noon or midnight, or switches to Growth, Today or Pursuits. Growth, Today and Pursuits use one shared selector. If both sessions are null and `kind` is `ask`, use the fallback in §2.3.

### 2.2 All required states

Priority when several apply: paused → restart pending → frozen/return → rest → missing or stale → normal or done. A completed session remains undoable within that state where the table says so.

| State | Trigger | Card shows | Primary button | Secondary / Hidden |
|---|---|---|---|---|
| **Normal (Mon–Thu morning)** | `today.date === U.key()`, `kind: 'ask'`, `morning` active, Mon–Thu | `This morning · 5–10 min`, `recall` (if set), `idea`, `ask`, `passage`, method chip (during learning-style window, only `Listen` or `Say it back`), "Answer aloud, or tell Cassius in chat." **No writing box.** | `Done` → `morning-cassius` + `msb-mind` | `Listen` only if this slot has a script. Writing and `answerMode: 'either'` are blocked on Mon–Thu mornings (coerced to `voice`). `full` hidden. |
| **Normal (Fri–Sun morning)** | Same, Fri–Sun | `This morning · 15–20 min` (optional), or Sunday `Sunday · 3–5 min`; `recall`, `idea`, `ask`, `passage`, method chip in window; spoken hint for `voice` or `either`. | `Done` → `morning-cassius` + `msb-mind`; quiet optional `Write` if `answerMode: 'either'` | `Listen` only if this slot has a script. |
| **Morning done, before noon** | Morning finished and evening exists, before 12:00 | Evening card becomes current; morning folds as `This morning · Done`. This is not "Done for today". | Evening `Done` | Unfold morning to reach its `Undo`. |
| **Normal (Evening floor)** | `today.date === U.key()`, `kind: 'ask'`, `evening` active | `Tonight · ~10 min`, `recall` (if set), `idea`, `ask`, `passage`, method chip in window. | `Done` → `reading` + `msb-mind` | If `full` is set: **"Optional full: read 20–25 min, then talk with Cassius 10–15 min."**, then the specific claim in `full`, then "Answer aloud, or tell Cassius in chat.", with quiet `Voice / Dictate` and `Write`. Available before and after floor Done. `Listen` only if this slot has a script. |
| **Fallback (missing or stale)** | `today` missing, or its date is not today (past or future), and Growth is not frozen | Weekly fallback from §2.3, labelled `This week · Morning` or `This week`. If Growth had 1–2 quiet days, prepend one quiet line: `"Starting from today."` | `Done` → the clock's slot item + `msb-mind` | No Listen, no Pursuits hint, no overdue badge, no catch-up list, no count of missed days. Never show the previous day's content or any old `lesson`. |
| **Rest day & Week 7** | `today.kind === 'rest'` (or Week 7 in fallback when no daily ask) | `Rest day` (or `Week 7 · Rest`). If an optional `idea`/`ask`/`passage` is set, show it gently. Otherwise: `"Rest day. Nothing asked today."` | `Done` only for a slot with an optional `ask`; **no button** if blank rest. | `Listen` for that day's optional slot only if it has a script. Blank rest and Week 7 fallback create no Pursuits hint. `effectivePendingTurn()` cleared. No empty box, no guilt. |
| **Frozen / Return (3+ quiet days)** | `quietDays >= 3`, or today's `kind === 'return'`, before Donald engages today (excluding paused / restart pending) | One calm card starting `"Starting from today."`, followed by today's `notice` if present, otherwise `"Pick up from where you left off. Nothing missed needs to be made up."` If Cassius wrote a current gentle session for today, show its `idea`, `ask` and `passage`; otherwise show only the current week's passage link and one simple ask: morning `"Talk through this week's question with Cassius."`, evening `"Meditate, then read 5–10 pages."` No button gate blocking the view. | `Done` → selected slot + `msb-mind`; ends the freeze. | Lessons and the learning-style clock stay paused until Donald engages. A previous day's lesson is never shown. If Cassius has not written today's entry, no Listen. Hide Get to know, method chip and feel tap. |
| **Done for today** | The evening floor is done, or the only slot written today is done | Quiet gold-trimmed card: **`Done`**, with `This morning · Done`, `Tonight · Done · <passage>`, or `Saved · <N> words`. If he saved writing, show the feedback copy in §4.5. | Quiet secondary `Undo` (§4.1), and `Edit` for a written answer | Optional full evening stays available and usable. The other slot remains folded and can be opened. |
| **Mid-week unit** | Multi-day passage inside a week (e.g. Wed of Week 1, `Mark 1–2`) | Today's morning or evening slice only. | Same single button for current slot. | No `"Day 3 of 5"`, no stage pips. Week context lives in folded `This week`. |
| **Paused** | `Plan.growthPaused()` | Existing pause card: `"When you start again, Cassius picks up from today."` | `Start again from today` | `Look around anyway` preserved. No audio or Pursuits hint. |
| **Restart pending** | `restartPending()` | Existing restart card: `"Cassius is preparing today's page."` Clears when the latest of `course.state.today.date` and `lesson.date` is on or after `mind.restart`, ignoring future dates. | Existing peek control | Show only current data if peeking. |

If the device cannot speak, hide Listen and leave the rest of the card unchanged. If Growth data is still loading, show the existing loading state and make no writes.

### 2.3 Fallback when `course.state.today` is missing or stale
Weeks 1–2 run live in chat (`cassius-plan.md:75`), so missing/stale `today` is the **default expected state**, not an edge case.

1. Never display legacy `growth.json` lessons on the new card, regardless of date.
2. Determine current week number:
   - Use `today.week` if `today` is present and `today.date === U.key()`;
   - Otherwise, if `q1Weeks` entry has explicit `start`/`end` matching `U.key()`, use it;
   - Otherwise compute `Math.min(13, Math.max(1, Math.floor(U.daysBetween(U.parseKey('2027-01-01'), new Date()) / 7) + 1))` (using `course.state.term.start` if present, defaulting to `'2027-01-01'`).
   - Also accept the existing `q1Weeks[].dates` string `"YYYY-MM-DD to YYYY-MM-DD"`.
3. **Morning fallback (before noon):** label **`This week · Morning`**, `idea` = the week's `question`, `ask` = `"Talk through this week's question with Cassius."`, `answerMode: 'voice'`, no passage. Done → `morning-cassius` + `msb-mind`. A workday morning never shows a reading task.
4. **Evening fallback (from noon, or promoted after the fallback morning is done):** label **`This week`** (never `"Today"`).
   - `idea`: the week's `question` (from `q1Weeks`).
   - `ask`: `"Floor: meditate, then read 5–10 pages."` (Week 7: `"Rest week. Re-read a favorite, or share one spoken summary of Mark when you feel like it."`).
   - `passage`: each text listed in that week's `reading` (split an existing `reading` string on semicolons), linked by §3.2; plain text otherwise.
   - `answerMode`: `'done'`. Done → `reading` + `msb-mind`.
5. Both fallback cards use today's derived ids, and have `listen: null`, `recall: null`, `full: null`. They create no Pursuits hint. If there is no matching week either, show one plain card: morning ask `"Talk through an idea with Cassius."`, evening ask `"Meditate, then read 5–10 pages."`
6. Never trigger the return card at 5:30 AM just because yesterday's `today.date` hasn't rolled over yet! Measure quiet days strictly from **Growth activity** (see §2.4).

### 2.4 Growth-only quiet-day calculation (replaces `Plan.lastActive()`)
`Plan.lastActive()` (`js/core.js:483`) includes non-Growth activity — so it masks Growth gaps. Compute `lastGrowthActivityDate()` strictly from:
1. `Store.data.writing`: entries with `kind` in `['lesson', 'recall', 'piece', 'teachback', 'reading', 'reply', 'workshop', 'walk', 'seal']` (or `unit` set).
2. `Store.data.checks`: dates containing `'morning-cassius'`, `'reading'`, `'growth-lesson'`, or `'msb-mind'`.
3. `Store.data.reading`: `sessions[].date` for books in `course.state.term.mainTexts` / `scripture` / `growth.reading` (excluding `shelf === 'fire'` pleasure fiction).
3b. `course.state.messagesDate`, and `course.state.today.date` when `course.state.today.engaged === true` (chat sessions count as Growth activity).
4. Ignore `Plan.p.mind.restart` floor for calculating history, but if `mind.restart === today()`, treat today as a fresh start (`quietDays = 0`).

Only count activity on or before today. Unchecked items and removed sessions don't count. Merely opening Growth, Pursuits or Today, or Cassius writing a new ordinary lesson, is not Donald's activity.
`quietDays = U.daysBetween(U.parseKey(lastDate), new Date())`. If there is no last date, use `course.state.term.start` (default `2027-01-01`) as the starting date; on Jan 1–3, 2027 with no logs, show the normal Week 1 fallback.
- `quietDays >= 3` → Frozen / Return (unless paused or restart pending).
- **Ending the freeze:** Donald taps Done on the return card, saves a main answer, records a qualifying reading session, or engages in chat as recorded by Cassius. Once there is Growth activity today, the computed freeze ends and the normal selector applies. If today has `kind: 'return'`, keep the calm return line at the top for that day, but render the current session normally after he engages (including its Done state and Undo). Older undone lessons never reappear.
- Cassius, not the app, moves the learning-style dates forward after a gap.

---

## 3. `growth.json` Shape (`course.state.today`) & Cassius Write Contract

No new top-level key in `growth.json`. Zero change required to `GROWTH_KEYS` or `courseProblems()` in `helper/worker.js`.

The daily session is defined by the following shape. The surrounding `course` fields are abbreviated; all existing fields stay.

```json
{
  "course": {
    "current": "logic-1",
    "state": {
      "seq": 3,
      "learningStyle": {
        "design": "mixed-3-week-rotation",
        "start": "2027-01-01",
        "end": "2027-01-21",
        "reviewDate": "2027-01-22",
        "pauseOnBender": true,
        "onePrimaryMethodPerPassage": true
      },
      "messagesDate": "2027-01-03",
      "today": {
        "date": "2027-01-04",
        "week": 1,
        "kind": "ask",
        "notice": null,
        "morning": {
          "id": "2027-01-04:morning",
          "slot": "morning",
          "passage": {
            "book": "gospel-of-mark",
            "ref": "Mark 1"
          },
          "idea": "In Mark 1, Jesus calls his first followers and begins teaching with authority.",
          "ask": "Think today about why Mark shows Jesus acting before explaining who he is.",
          "answerMode": "voice",
          "recall": "Which things does Epictetus say are up to us?",
          "listen": "Which things does Epictetus say are up to us? In Mark 1, Jesus calls his first followers and begins teaching with authority. Think today about why Mark shows Jesus acting before explaining who he is.",
          "full": null,
          "method": "listen"
        },
        "evening": {
          "id": "2027-01-04:evening",
          "slot": "evening",
          "passage": {
            "book": "enchiridion",
            "ref": "Enchiridion 1"
          },
          "idea": "Epictetus separates what is up to us, like our judgments, from what is not, like our possessions.",
          "ask": "Meditate, then read 5–10 pages of Enchiridion 1.",
          "answerMode": "done",
          "recall": null,
          "listen": null,
          "full": "Explain in your own words whether separating these two kinds of things helps when something hurts.",
          "method": "say-it-back"
        },
        "engaged": false
      }
    }
  }
}
```


### 3.1 Field rules & validation in the app (defensive parsing)
- Dates and times are America/New_York. `today.date` must equal today's `U.key()`; past and future entries are ignored.
- `today.kind`: `'ask' | 'rest' | 'return'`; anything else is treated as `'ask'`. `notice`: optional calm line, hidden when empty. `engaged`: optional boolean, true only if Donald engaged with Cassius that day.
- `morning` and `evening`: object or null. The container key determines the slot. The canonical id is `<date>:morning` or `<date>:evening`. Cassius writes `id`; if an older entry omits it, the app derives the same id.
- `passage`: `{ book: string | null, ref: string }`, an array of these, or null. Normalize a single object to an array.
- `idea`: at most 2 short sentences, foundation first. `ask`: one imperative sentence.
- `answerMode`: `'voice' | 'either' | 'done'`. On Mon–Thu mornings coerce `either` to `voice`.
- `recall`: optional single question, shown first. It never completes a session.
- `listen`: optional plain-text script. Show only the Listen control; never print the script on the card.
- `full`: optional evening claim, shown under the fixed line `"Optional full: read 20–25 min, then talk with Cassius 10–15 min."` Hidden when null.
- `method`: `'listen' | 'say-it-back' | 'paper' | 'back-and-forth' | null`. Keep existing `learningStyle` fields `design`, `start`, `end`, `reviewDate`, `pauseOnBender`, `onePrimaryMethodPerPassage`. One primary method per passage across both slots. After a gap, Cassius moves `end` and `reviewDate` forward by the same number of days.
- No idea, question or example draws on Donald's job.
- Hide every null, missing or blank field. Ignore malformed optional fields without crashing. Escape all Cassius text when rendering.
- `growth.reading` is untouched: keep `foundation`, `workbench`, `tribunal`, `fire` and existing statuses.

### 3.2 Passage mapping and the Pursuits hint

**Book list.** Resolve against exactly the books Pursuits displays: `mergeBooks(Store.data.growth, Store.data.readingBooks)` in `js/tabs/pursuits.js`. That merges the Q1 Scripture books it adds, `growth.reading`, and books Donald added himself, by id. Today this list can include `gospel-of-mark` and `proverbs` even though they are not in `growth.reading`. Export this list from `Opus.pursuits` for Growth, Today and Pursuits to share.

**Resolver**, in order; stop at the first unique match:
1. If `passage.book` is a non-empty string, match the exact `id` of a book in the list.
2. Normalize `passage.book` (trim, lowercase, normalize apostrophes, turn spaces and punctuation into single hyphens) and match normalized ids. Apply aliases only to an id that exists in the list:
   - `mark`, `the-gospel-of-mark` → `gospel-of-mark`
   - `zinsser` → `on-writing-well`
   - `weston` → `rulebook-for-arguments`
   - `the-enchiridion` → `enchiridion`
3. Match the normalized `passage.book` against normalized book titles, also allowing one leading `the-` to differ. If two or more books match, treat it as unmatched.
4. **Only if `passage.book` is null or missing**, try to infer the book from `ref`: compare the start of the normalized `ref` with book ids, titles and the aliases above, at a whole-word boundary, choosing the longest match. After the matched name, the rest must be empty or begin with a number, `chapter`, `ch`, `book`, `section`, `part`, `page`, `pages`, or `p`/`pp`. For weekly fallback text only, also try removing a leading `<author>, ` (as in `Epictetus, Enchiridion 1`).
5. Otherwise unmatched. If `passage.book` is explicitly set and unknown, do **not** override it using `ref`. No fuzzy or substring matching.

**Navigation.** A matched passage on the Growth card, and in folded This week, calls `Opus.go('pursuits')` and then opens `Opus.pursuits.bookGuideSheet(book)` for that exact book. Closing the book view leaves Donald in Pursuits. This works even if the book is hidden by the current Pursuits filter.

**Unmatched Scripture and other passages.** Show the `ref` as plain text on the Growth card only, with no chevron and no tap action. Create no Pursuits book or hint. Example: `{ "book": null, "ref": "Romans 8:1–11" }` → plain `Romans 8:1–11`. Mark and Proverbs **do** link when the merged Pursuits list contains them; if either is absent from that list, it uses the same plain-text fallback.

**Hint.** For every non-empty `ref` in today's `course.state.today.morning` and `course.state.today.evening` that resolves to a book:
- Show a small line on that book's row and at the top of its book view (`bookGuideSheet`), including on every redraw of the sheet:
  - Evening: `Cassius: <ref> tonight`, e.g. `Cassius: Enchiridion 1 tonight` or `Cassius: pages 1–10 tonight`.
  - Morning: `Cassius: <ref> this morning`.
- If both sessions, or several passages, use the same book, show one small line per distinct passage and session, in current-session-first order. Deduplicate identical lines.
- Put assigned books first in the Reading list. The current Growth session's book is first, then the other session's books in passage order, then all remaining books in their existing relative order. Hobbies stay below Reading.
- In the default **Active** filter, include today's assigned books even if their status is `next` or finished, so the assigned book is actually visible. **All** also puts them first. In **My list** and **Cassius**, keep the filter's existing membership and put any assigned books within it first. **Active**, **Cassius**, **My list**, **All** otherwise behave as before.
- Keep today's hint for the rest of the day after Done. It disappears at midnight.
- No hint and no reordering when `today` is missing, stale or future, for fallback cards, while paused or restart pending, or while frozen. On a rest day, show a hint only for an actual optional passage written that day.
- The hint and order are render-only. Never write book order, status, page, chapter or sessions. Logging progress, Quick add, `+10p`, sessions, Edit, Delete, Set page, Finished, filters, adding books and hobbies work exactly as in 1.58.1. Logging pages in Pursuits does not automatically tap Done on Cassius's card, and Done does not log pages.

---

## 4. Done Storage (Shared Today Checks), Writing Logs, Skills XP & Today Mirror

### 4.1 Done storage in `Store.data.checks[date]`
Use the existing shared `checks` map through `Plan.setChecked()` (`js/core.js`), which maintains `checkAt` and `deleted.checks` tombstones. These are the app's normal user-initiated log writes; the build itself must not edit `opus-data`.

- **Morning:** `morning-cassius` ("Spoken Cassius (5–10 min)") + `msb-mind` (Mind).
- **Evening floor:** `reading` ("Reading & Cassius study") + `msb-mind` (Mind).
- Do not create `growth-morning` or `growth-evening`. Legacy `growth-lesson` on a date is read as the evening being done; never write or delete it.
- On Sat–Sun, `morning-cassius` is not on Today's list (workdays are Mon–Fri), but Growth still stores and reads that check, and Mind is still ticked.

**Completion.** A slot is complete when its Today item is checked for that date, or a main answer exists for that slot id, unless the slot was subsequently undone (see below).
- A main answer saves with `slot` and `on: <slot id>`.
- A recall answer saves with `kind: "recall"`, `slot`, `on: <slot id>:recall`.
- An optional full-evening answer saves with `kind: "lesson"`, `slot: "evening"`, `on: <slot id>:full`. It does not complete the floor; the floor still needs its own Done.
- Replies (`kind: "reply"`), recall answers and full-evening answers never complete a session.
- This separation matters because `saveWriting` (`js/tabs/growth.js:220–236`) treats the same date + kind + `on`/`unit` as one entry.
- `msb-mind` being checked never makes either session complete by itself. Mind set by the morning does not complete the evening.

**Done action.** One transaction for Donald's Done tap, or his first save of a main answer. Use one shared function for the primary card, the unfolded other card, fallback, rest and return cards.
1. Verify the tapped card still belongs to today. If the day changed, refresh and do nothing.
2. If the slot is already complete, do nothing. Double taps must not overwrite the original undo record.
3. For the slot item and then `msb-mind`: if the item is unchecked, call `Plan.setChecked(d, item, true)` and record that this action set it. If it is already checked, leave it and do not claim it.
4. Save an undo record before the next render. Donald's explicit Done clears an earlier tombstone for the items he checks through the existing `Plan.setChecked()` behavior. A bot check still respects tombstones.
5. Refresh Growth and Today together, including Today's counts.

**Undo record.** Persist it across reloads and sync in the existing `Store.data.remember` list, following the hidden-record pattern used for skill disputes:
```json
{"id":"gdone-2027-01-04-morning","tag":"Growth done","text":"Growth completion record","date":"2027-01-04","slotId":"2027-01-04:morning","active":true,"owned":{"morning-cassius":"<checkAt timestamp>","msb-mind":"<checkAt timestamp>"},"supportsMind":true,"undone":false,"at":"<ISO timestamp>"}
```
One record per slot id; reuse it on a later Done. Filter `tag: "Growth done"` out of Memory views and search. Hidden records earn no XP and are not displayed in Past. If `checkAt` is missing for a check, record null and compare against whether the check still exists.

**Undo on Cassius's card.**
- Uncheck only the items listed as owned by that slot's active record, and only if that item is still checked and its current `checkAt` still matches the recorded timestamp. Use `Plan.setChecked(d, item, false)`.
- If Mind was already ticked by hand, by Cassius, or by anything else before this Done, it stays ticked.
- If the slot item itself was already ticked before this Done (possible when saving a main answer), leave that item too.
- **Both sessions done:** Mind is one daily item. If the first session set Mind and the second session completed while that automatic Mind was still checked, the second session supports it. Undoing the owner transfers ownership of Mind to the other completed session that still supports it. Mind is unchecked only when the last supporting session is undone. This never transfers or removes a manually ticked Mind.
- Mark the record inactive and `undone: true`. Keep any written answer in Past so he can edit or reuse it; while undone, that earlier answer does not mark the slot complete. A new Done, a new main-answer save, or checking the slot on Today completes it again.
- Offer Undo on every completed slot that has an active Growth record, including the unfolded other slot.
- If a session was completed entirely outside this card (Today, Cassius's outbox, or legacy data), Growth has no owned checks. Show it as done without an Undo button, and leave those checks unchanged. Donald can uncheck the item on Today. This is only for externally completed sessions; every Done on Cassius's card offers Undo.

**Changes made on Today or by Cassius.**
- Checking `morning-cassius` or `reading` on Today shows the matching Growth session done. This existing Today action keeps its existing behavior and does not automatically tick Mind. Growth never writes checks just because it rendered.
- Checking `msb-mind` on Today marks only Mind.
- Unchecking a slot item on Today makes that Growth session not done, regardless of an earlier saved main answer; record that override on the slot's undo record and clear ownership of that slot item. Any Mind that the same Growth action set is released as in Undo (transferred to the other session, or unchecked if no other session supports it).
- Unchecking Mind on Today leaves both sessions' completion unchanged and clears every Growth record's claim on Mind.
- Any later manual or bot check of an item is owned by that later action, not by an earlier Growth Done. Detect manual changes centrally in `Plan.setChecked()` (internal Growth calls pass an option or guard), and use timestamps to detect other changes.
- Growth never re-checks an item Donald unchecked, except when he explicitly taps Done or saves a new completion himself.
- If no undo record exists, Undo removes nothing.

**Bot check-offs (`add_to_outbox` `checks`):** Cassius can send `{ id: "2027-01-04:morning-cassius", date: "2027-01-04", item: "morning-cassius", done: true, at: "..." }` (and the same for `reading` or `msb-mind`). Existing `applyGrokChecks()` (`js/sync.js`) remains idempotent and never overwrites Donald's checks or unchecks.

### 4.2 Skills XP
`js/skills.js:659–670` awards +2 Follow-Through for each check id, subject to its existing caps. The slot item and `msb-mind` are existing checks that already earn this when checked on Today. Mind is counted once per day even if both sessions complete. Undo removes only the checks it reverses, and XP follows. Keep `skills.js` unchanged.
- Writing log kinds unchanged: `lesson`, `recall`, `piece`, `teachback`, `reading`, `reply`, `workshop`, `walk`, `seal`, with `at` / `editedAt`. Reading XP continues to come from Pursuits sessions.

### 4.3 What Today mirrors
1. **Mind · Spirit · Body card (`msb-mind`, `js/tabs/today.js:185–227`):** replace the Mind detail with one line containing Cassius's **current ask**, exactly as shown on the current Growth card, e.g. `"Meditate, then read 5–10 pages of Enchiridion 1."` If a current ask is very long, keep it to one line with CSS ellipsis; the full text remains available to screen readers.
   - Same shared selector as Growth, including morning completion promoting the evening, noon and midnight changes, and fallback asks.
   - Rest without an ask: `"Rest day. Nothing asked today."` Return while frozen: show the single line `"Starting from today: <ask>"`, using the ask on the return card.
   - Done for today: show `"Done · <ask>"` for the completed current session.
   - Paused: keep the existing Mind detail. Restart pending: `"Cassius is preparing today's page."`
   - Show this preview only when viewing today.
   - The existing Mind row is a single button that toggles its check. Make the preview a separate sibling control that opens Growth. Do not nest buttons. Tapping the preview opens Growth and does not change any check; tapping the Mind checkbox still toggles only Mind. Keep comfortable tap targets.
2. **8:00 PM `"Reading & Cassius study"` item:** detail line mirrors the evening slot: `"Floor: 5–10 pages (<ref>). Full: 20–25 min + 10–15 min with Cassius."` No second checkbox and no duplicate card.
3. **Today's `writeSheet()` / `resolvePrompts()`:** if today's evening `full` is set, use that claim as the evening writing prompt; for a Fri–Sun morning with `answerMode: 'either'`, use that morning's ask when the sheet is for the morning. Never show a previous day's ask. On Mon–Thu mornings, Today's writing sheet never shows the spoken morning question as a written assignment. A generic writing entry from Today completes a Growth session only if it is explicitly tied to that session.

### 4.4 Listen: the phone's built-in voice

**Verified in 1.58.1:** `Opus.listen.play({ pieces: [text] })` in `js/listen.js` already uses the browser's `speechSynthesis` directly, splits speech into short parts without truncating the text, pauses and resumes, and stops. The same module's separate `samplesRow()` and `samplesSheet()` fetch audio from the helper. The Listen buttons on the old Growth lessons (`js/tabs/growth.js:285`, `462`) use `Opus.voice` (`js/voice.js`), which generates audio through the helper and ElevenLabs from the old `g.lesson`.

- The new card may reuse only `Opus.listen.play`, `toggle`, `stop` and `state`, or use an equivalent small direct `speechSynthesis` controller. It must **never** call `Opus.voice`, `samplesRow`, `samplesSheet`, the helper, ElevenLabs, or any network request for playback. Do not show ElevenLabs setup on the redesigned Growth card.
- Read **only** the selected slot's `listen` string, and only when `course.state.today.date` is today. Do not substitute or append `idea`, `ask`, `recall`, `g.lesson`, a previous day, the other slot, or any cached audio. Read the whole script, with no word limit.
- If `listen` is missing, not a string, or blank, or the entry is not today's, render **no Listen button**. Also render none in fallback, when speech synthesis is unsupported, or when paused. Never autoplay.
- Choose the best installed English voice at play time: Premium first, then Enhanced, then any other English voice. Detect quality from the voice's `name` and `voiceURI` (Apple identifiers can contain `premium` or `enhanced`). Within a tier prefer en-US, then the browser's default voice, then `localService`. Include voices whose language is exactly `en` as well as `en-…` and `en_…`. If no voices are loaded yet, start immediately with an English utterance using the system voice; handle `voiceschanged` for later taps without delaying the current tap. The existing ranking also groups neural/natural voices with Enhanced; adjust the ranking used by this card to the strict order above.
- Begin speaking synchronously in the tap handler (required for iPhone user-gesture playback). Preload nothing from a server.
- Controls: **Listen**, then **Pause** / **Resume**, and **Stop** while playing or paused. The existing player above the tab bar already provides these; it may be used. Only one script plays at a time. Starting another script replaces the first.
- Re-check the date and script on every play or resume, including controls in the bottom player. If the date changed, the script was removed or changed, or the session became hidden because of a freeze or pause, stop the Growth playback and hide its player. Check on visibility change, data updates, rendering, and between spoken parts.
- Listening, pausing or finishing audio never marks a session done.

### 4.5 Answers and feedback
Opus cannot post into Donald's Cassius chat.
- For `answerMode: 'voice'` and `'either'`, the Sunday summary, and the optional full evening, show **"Answer aloud, or tell Cassius in chat."** Show it once per session next to the spoken ask; for an evening floor with `answerMode: 'done'` and a `full` claim, show it under the `full` claim.
- Donald does the spoken answer in his Cassius chat, or aloud to himself, then taps Done. `answerMode: 'either'` still has **Done** as the single primary button, with quiet optional writing controls.
- Keep **Talk** hidden in every state. Do not add a chat link or change its allowlist.
- Optional `Voice / Dictate` opens the existing answer sheet with `ui.dictate()` (speech-to-text); `Write` opens it for typing. These save an optional written note in Opus; they do not send anything to chat.
- Recall is answered aloud or told to Cassius. A quiet `"Save recall"` appears only where writing is allowed, never on Mon–Thu mornings.
- Saved-writing copy: `"Saved for Cassius. His reply appears under this card. You can also bring the same answer to your chat with Cassius for a correction right away."` Never say `"Sent to chat"` or `"Instant reply in chat"`.
- The reply under the card is the latest note whose `on` is `"writing:<id>"` for one of today's session answers (main or full evening). Cassius writes replies that way. Older replies remain in Past.

---

## 5. Cut from View vs. Kept Hidden (Data Stays)

Nothing in `logs.json` or `growth.json` is deleted.

| Feature / Field | Status | Where it goes / why |
|---|---|---|
| **Jump row (`8` chips)** | **Cut from view** | Short page (`≤ 1.3` viewports) needs no section nav bar. |
| **Cassius coin in header** | **Cut from view** | 0 stories saved (`R1-cassius-input.md:54`). Keep `notes` with `kind: 'story'` readable inside `Past → Past notes`. |
| **Old `The sitting` + nested `YOUR TASK` box** | **Replaced** | Merged into the flat **From Cassius** card. |
| **Separate `Back again` card** | **Merged** | Beat 1 (`recall`) inside the current slot card (Cassius puts it first in the morning Listen script). |
| **`Write back` box under replies** | **Cut from view** | 0 uses ever. Chat handles follow-ups. Legacy `kind: 'reply'` entries stay readable in `Past`. |
| **Separate `From Cassius` 14-day notes wall** | **Merged / tucked** | Latest reply on his writing shows **in full** under the card; older/unattached notes live in `Past → Past notes`. |
| **`The Course` grid, 32 tiles, 5 stage pips, duplicate piece/teach-back buttons** | **Cut from view** | 0 of 32 solid; pips are November jargon. Replaced by folded **`This week`** (week + 13-week Q1 plan). |
| **`The Ledger` (`changelog`)** | **Cut from view** | 0 replies, last entry Nov 29. Keep data in `growth.json`. |
| **`The Library` + 4 shelves (`foundation`, `workbench`, `tribunal`, `fire`) + `bookSheet()`** | **Cut from Growth** | 20 of 30 books said `"next"`, disagreeing with Pursuits. Replace with 1 quiet link to Pursuits. **Keep shelf names & `reading[]` statuses untouched in `growth.json`!** Update `tests/reading-edit.test.js:184–210` in the build PR (it currently slices `bookSheet`'s `put()`). |
| **`The Scroll` wet/dry ink visualization** | **Cut visual** | Keep existing `allWriting()` list sheet under `Past → The Scroll` (preserves all writing pieces). |
| **`The Seal` (wax seal widget)** | **Cut from view** | Keep historical `kind: 'seal'` entries in `logs.json` / `Past`. |
| **`Talk` card** | **Leave hidden** | `worker.js:487` (`claude.ai`) vs `growth.js:293` (`grok.com`/`x.com`) deadlock; no documented Grok Bot deep link. |
| **`season`, `map`, `portrait`, `portraits`, `creed`, `lexicon`, `made`, `gilded`, `constellations`** | **Leave hidden** | Already off screen; keep in `growth.json` untouched. |
| **Old Growth Listen** (`Opus.voice`, ElevenLabs) | **Cut from Growth** | Replaced by the phone's built-in voice. Keep existing voice code and settings data for other screens that already use them; do not mount the old lesson or its voice setup on the redesigned Growth tab. |
| **`pause146` migration (`growth.js:1159–1169`)** | **Safe cleanup** | Optional removal in build PR; never clear existing `mind.paused`. |
| **`OPUS_EXAMPLE_GROWTH` (`js/example-plan.js`)** | **Update fixture** | Replace retired `ledger`/`subjects` + `version: 1` with `version: 2` + `course.state.today` (no personal numbers) so preview renders the new layout accurately. |

---

## 6. Special Rules

### 6.1 Sunday (3–5 min spoken summary)
-  hosted in the Sunday `morning` slot (Fri–Sun mornings are the optional 15–20 min spoken sessions). The Sunday evening stays the normal floor.
- Slot label: **`Sunday · 3–5 min`**.
- Prompt: explain **one** idea from the week out loud as if to a smart friend (`answerMode: 'either'`). Show "Answer aloud, or tell Cassius in chat." Optional writing remains available.
- Hint line: `"Cassius replies with 1 strength, 1 clarity fix, and 1 logic gap."` (Only Sunday uses that fixed 3-part reply format; daily replies are brief corrections.)
- Completion: saving a main answer OR tapping `Done` marks the slot complete and ticks `morning-cassius` and `msb-mind`. Evening floor reading remains available below.

### 6.2 Learning-style discovery (Jan 1–21, review Jan 22)
- Active when `learningStyle` exists and `today` is inside `[learningStyle.start, learningStyle.end]` (after a gap Cassius moves `end` and `reviewDate` forward together).
- **Method tag:** show one plain chip on the card for the passage's primary method: `Listen` | `Say it back` | `Paper` | `Back and forth`.
- **Workday morning safety:** on Mon–Thu `morning`, `paper` and `back-and-forth` are **never** shown (coerce/suppress to `listen`).
- **48-hour recall:** sits in `slot.recall` as beat 1 of the session (Cassius puts it first in the morning Listen script).
- **Optional feel tap (`Liked` / `Fine` / `Drained`):** shown quietly on the Done card (or inside the answer sheet) *only* during discovery.
  - **Storage (no `sync.js` change needed):** if a `logs.writing` entry was saved for that session, attach `feel: 'liked' | 'fine' | 'drained'` right on that entry. If Done-only (spoken session), save a single `Store.data.remember` record `{ id: 'gfeel-' + date + '-' + slot, tag: 'Growth feel', date, slot, feel, method, at }` and filter `tag === 'Growth feel'` out of Memory views in `js/memory.js` (same proven pattern as `'Skill dispute'` in `1.58.0`!). Cassius reads both from `logs.json` for the Jan 22 report.
- **Pause on gaps:** when quiet days `>= 3`, show the Return state and suppress the feel tap & method chip until Donald resumes.

### 6.3 Get to know
- Render **last**, only when a pending question exists (`course.state.getToKnow` or `notes` with `kind: 'get-to-know'`).
- **Hide** when:
  - `getToKnow.skipped === true` or `getToKnow.done === true` (so Cassius can retire questions already answered in chat, including **`gtk-1`**, which must be marked `skipped: true` now),
  - user already replied (`logs.writing` `kind: 'reply'`, `on: ref`) or skipped on phone (`settings.gtkSkipped`),
  - `today.kind === 'return'`, `quietDays >= 1`, or `today.date` before today with no slot done today (bad or missed days),
  - `mind.paused` or `restartPending()`.
- Hard cadence cap (enforced by Cassius): at most **2 questions/week** across chat + app combined, never as a list.

### 6.4 Fiction rule (hard guard, all states)
Pleasure fiction is **never quizzed**, in any state (normal, evening full, Sunday, recall, fallback, or return).
- A passage/book is treated as fiction when **any** of:
  - `shelf === 'fire'` in `growth.reading`,
  - `fiction === true` on the book record,
  - id/title matches `['red-rising', 'shadow-of-what-was-lost', 'empire-of-silence', 'iron-gold']` (case-insensitive substring guard on title).
- when *any* passage in the slot is fiction: coerce `answerMode` to `'done'`, strip `recall`, and strip `full` claim-defense prompts in the UI. Reading/logging in Pursuits works normally with zero quiz.

---

## 7. Build Notes & Test Cases (One Pass)

### Files to touch in the build PR
1. `js/tabs/growth.js` — new dual-session **From Cassius** card, shared selector and Done/Undo, folded **This week**, small **The Lamp**, folded **Past**, Get to know gating, fiction guard, Growth-only quiet days, fixed `restartPending()`; remove `bookSheet()`, coin, jump row, Ledger, Course grid and Write back while keeping every stored record.
2. `js/tabs/pursuits.js` — only export the merged book list, add the hint, and order assigned books first (§3.2).
3. `js/tabs/today.js` — Mind preview, evening reading detail, and writing prompts. Make minimal tracking changes in `js/core.js` only if needed to detect manual changes to the three checks.
4. `js/listen.js` — strict voice preference and stopping stale Growth playback (§4.4).
5. `js/memory.js` — filter `Growth feel` and `Growth done` alongside `Skill dispute`.
6. `css/opus.css` — compact flat card, small Lamp, quiet optional full block, preview and Pursuits hint.
7. `js/example-plan.js` — update `OPUS_EXAMPLE_GROWTH` to `version: 2` with `course.state.today`, using a current date in preview, and no personal numbers.
8. `GUIDE.md` §5 — document the Cassius data contract in Appendix A.
9. Version **1.59.0**: `js/core.js` (`Opus.VERSION`), `sw.js` (`opus-1.59.0`), and `js/changes.js` with a plain entry: `"Growth now opens on what Cassius is asking you to do today. Tap Done to check it off on Today, or Listen to hear it in your phone's voice. Pursuits shows today's reading from Cassius."` Add any new app file to the service worker cache.
10. No `js/skills.js`, `js/voice.js` or helper change is required.

The build branch starts from main, which does not contain this design doc. Read the spec from `design/growth-2027`; do not merge the design branch into the feature branch just to get it.

Existing tests that assert the removed layout or the old version may be updated to assert the new equivalent behavior. Do not delete tests to make the suite pass. In particular update `tests/reading-edit.test.js:184–210`, which slices `bookSheet` from `growth.js`, to test Pursuits' `recordReadingSession()` / `correctReadingSession()` directly, and update the version assertions such as `tests/skills-158.test.js:313`. Run `node --test tests/*.test.js`. All 97 existing tests must pass, plus the new ones.

### Required test cases
1. **Slot selection by time:** Mon 2027-01-04 at 05:30 shows morning with recall first, idea, ask and Done, and no writing input even if `answerMode: 'either'`. At 11:59 still morning; at 12:00 evening. Morning unfinished in the evening folds quietly without "missed". Only-morning, only-evening, both-null, and Sunday cases follow §2.1–2.2. Reopening after noon or midnight refreshes the card.
2. **Morning completed at 6:00 AM:** checks `morning-cassius` and `msb-mind`; morning folds to `This morning · Done`; evening becomes current and is not complete.
3. **Evening Done:** checks `reading` and `msb-mind`; Optional full remains visible and usable with its specific claim before and after Done.
4. **Done syncing and Undo:** Growth Done updates Today and its counts. Mind already checked by hand stays checked after Growth Undo, while the slot item set by Done is removed. Morning and evening both done: undoing one keeps Mind until the other is undone. If Donald manually unchecks and rechecks Mind after Done, Growth Undo leaves his manual Mind. Double tap does not change ownership. Reload preserves Undo. Undoing a written completion keeps the writing and reopens the session. Checking or unchecking the slot on Today is reflected on Growth; unchecking leaves a tombstone that a bot cannot overwrite. A bot check or render never restores an unchecked item. Recall and full-evening answers never complete a session. Weekend morning Done still sets Mind.
5. **Skills XP:** two sessions add Mind once; writing XP and Pursuits reading XP match 1.58.1 on identical data; undo recalculates XP from the remaining checks.
6. **Rest day & Week 7:** blank rest renders `"Rest day. Nothing asked today."` with no button and clears `pendingTurn`. Week 7 shows its optional line when provided.
7. **No stale lesson:** yesterday's, a future day's, and missing `today` never show their idea, ask, recall, full claim, Listen script or Pursuits hint. The old Nov 30 lesson never appears. Before noon the fallback is the weekly morning ask; from noon it is the weekly evening floor. Yesterday's entry at 5:30 AM does not by itself cause a freeze. Crossing midnight while Growth is open removes the old card, stops old audio, and clears Pursuits hints.
8. **Freeze:** logging workouts or food during a Growth silence does not reset `quietDays`. After 1–2 quiet days, show fallback; at 3 or more, or today's `kind: 'return'`, show the calm return state, hide Get to know, method and feel controls, and hide Pursuits hints. Chat activity recorded by `messagesDate` or `engaged` prevents a false freeze. Merely opening the app does not end a freeze. Done on the return card ends it, and Undo behaves as in §4.1. Initial days Jan 1–3 with no activity are not frozen.
9. **Pursuits hint mapping:** `enchiridion` → `Cassius: Enchiridion 1 tonight` on the row and in the book view after redraw. A morning passage shows `this morning`. `mark` and `gospel-of-mark` resolve to Gospel of Mark when it is in the merged list. A custom added book resolves by id. Null `book` with a unique title in `ref` resolves; ambiguous titles do not. `{book:null, ref:"Romans 8:1–11"}` renders as plain text only and creates no book. An unknown explicit book id does not link to another book. Two different books: current session's book first, then the other, remaining order unchanged. An assigned `next` book appears in Active. Tapping the Growth passage switches to Pursuits and opens that exact book. Stale and frozen data leave Pursuits in its normal order. Rendering changes no stored data.
10. **Pursuits regression:** logging, editing and deleting sessions and Set page behave exactly as in 1.58.1.
11. **Listen:** no button for null, missing, empty or whitespace `listen`, stale data, fallback, or unsupported browser. A valid script speaks only that exact text through `speechSynthesis`, starting in the tap, including a script longer than 2,000 characters. Premium beats Enhanced beats default, including quality found only in `voiceURI`. Pause, resume and stop work. No call to `Opus.voice`, helper or ElevenLabs, even when speech fails. Replacing or removing the script stops playback.
12. **Today preview:** Mind shows the current ask on one line, changes with the selected slot and fallback, and reflects rest, return and done states. Tapping the preview opens Growth without toggling Mind; tapping the checkbox toggles only Mind.
13. **Spoken answers and Talk:** spoken cards, Sunday and optional full evening show `"Answer aloud, or tell Cassius in chat."` Talk is hidden in every state. Sunday shows `Sunday · 3–5 min` and its reply-format hint; Sunday evening remains normal.
14. **Mid-week unit:** Wednesday of Week 1 shows only today's slice. Folded This week shows the week question, passages, and all 13 weeks with the current week marked.
15. **Learning-style discovery:** method chip appears inside the date window and hides afterward; Mon–Thu mornings suppress `paper` and `back-and-forth`; saves optional `Liked` / `Fine` / `Drained`; hidden records are not visible in Memory or Memory search.
16. **Get to know:** hidden when skipped, already replied, on return, after any missed day, paused, or restart pending. Shown last when eligible.
17. **Fiction rule:** if any passage in a slot is fiction, coerce `answerMode` to `done` and hide `recall` and `full`.
18. **Data preservation, restart and layout:** all existing writing, kept lines, notes, reading books and hidden Growth data remain unchanged. `restartPending()` clears as soon as `course.state.today.date >= mind.restart` (even when `lesson.date` is old). At `390×844`, the closed page using the full Monday payload is ≤ 1.3 viewports with no clipped labels; at 320px there is zero horizontal overflow.

### Screenshots for review
Post 390px-wide screenshots using synthetic data for: Monday morning, Friday/Sunday morning, morning done with evening promoted, evening, evening done, rest, fallback, return/frozen, paused, restart pending, Listen playing and paused, This week expanded, and Past expanded; plus Today and Pursuits (book list and book view with the hint).

---

## 8. After Approval
Donald approved building on Jan 1, 2027 at 8:20 PM ET. Open a pull request for review; do not merge it without review. Before or when 1.59.0 goes live, Cassius should write today's `course.state.today` and retire `gtk-1`. Cassius should also replace the Lamp's older line with a verified line tied to the current term. These are separate actions by Cassius, not part of the build.

## Appendix A: Cassius data contract


Write `growth.json` → `course.state.today` each day, in the morning before Donald starts, and again whenever the ask changes in chat. Weeks 1–2 still run in chat; mirror those asks here. If there is no entry for today, Opus shows a weekly fallback and no Listen button.

### How to save
1. Re-read the latest `growth.json`. Send the whole preserved `course` section in one `save_growth` call, including `notes` only when notes change. Sections replace the previous section, so keep every other `course` and `course.state` field.
2. Increment `course.state.seq` by 1. The helper writes `updated` as a full ISO timestamp.
3. Keep the morning slot when adding or changing the evening slot. The app writes Donald's checks and answers itself; don't write checks into `growth.json`.

### Fields
- `date`: today's date in America/New_York, `YYYY-MM-DD`. Never reuse yesterday's entry.
- `week`: current week number. `kind`: `ask`, `rest`, or `return`. `notice`: one calm line for a return, otherwise null.
- `morning` and `evening`: two independent sessions. Set a session to null if there isn't one.
- Each session: `id` (`YYYY-MM-DD:morning` or `YYYY-MM-DD:evening`), `slot` (`morning` or `evening`), `passage`, `idea`, `ask`, `answerMode`. Optional: `recall`, `listen`, `full`, `method`. Write null for unused fields; Opus hides them.
- `passage`: `{ "book": "<Pursuits book id>", "ref": "<chapter or pages>" }`, a list of these, or null. Use the exact id from `growth.reading`, Donald's added books, `gospel-of-mark`, or `proverbs`. Common ids: `gospel-of-mark`, `proverbs`, `enchiridion`, `meditations`, `on-writing-well`, `rulebook-for-arguments`. Write `ref` briefly, for example `Enchiridion 1`, `Mark 1:1–20`, or `pages 1–10`; it becomes `Cassius: pages 1–10 tonight`. For Scripture that is not a Pursuits book (for example Romans 8), write `{ "book": null, "ref": "Romans 8:1–11" }`.
- `idea`: the foundation, at most 2 plain sentences. `ask`: one imperative sentence. This is also the preview on Today.
- `answerMode`: `voice` (answer aloud or in Cassius chat), `either` (aloud, chat, or an optional written answer saved in Opus), or `done` (just Done). Mon–Thu mornings are always `voice`.
- `recall`: optional single question. Answering recall never completes the session.
- `listen`: the complete plain-text script for the phone's built-in voice, or null. Opus reads exactly this text. For mornings, put recall first, then the core idea, then the question. About 2,000 characters is typical; there is no word limit. Never write a placeholder.
- `full`: evening only, the specific claim to explain in the optional full evening. Opus adds the timing line itself.
- `method`: `listen`, `say-it-back`, `paper`, `back-and-forth`, or null. One primary method per passage across both sessions.

### Morning example
```json
{
  "date": "2027-01-04",
  "week": 1,
  "kind": "ask",
  "notice": null,
  "morning": {"id":"2027-01-04:morning","slot":"morning","passage":{"book":"gospel-of-mark","ref":"Mark 1"},"idea":"In Mark 1, Jesus calls his first followers and begins teaching with authority.","ask":"Think today about why Mark shows Jesus acting before explaining who he is.","answerMode":"voice","recall":"Which things does Epictetus say are up to us?","listen":"Which things does Epictetus say are up to us? In Mark 1, Jesus calls his first followers and begins teaching with authority. Think today about why Mark shows Jesus acting before explaining who he is.","full":null,"method":"listen"},
  "evening": null
}
```
Write the evening now as well if it is already known. The evening can be added later.

### Evening example (same day, morning kept)
```json
{
  "date": "2027-01-04",
  "week": 1,
  "kind": "ask",
  "notice": null,
  "morning": {"id":"2027-01-04:morning","slot":"morning","passage":{"book":"gospel-of-mark","ref":"Mark 1"},"idea":"In Mark 1, Jesus calls his first followers and begins teaching with authority.","ask":"Think today about why Mark shows Jesus acting before explaining who he is.","answerMode":"voice","recall":"Which things does Epictetus say are up to us?","listen":"Which things does Epictetus say are up to us? In Mark 1, Jesus calls his first followers and begins teaching with authority. Think today about why Mark shows Jesus acting before explaining who he is.","full":null,"method":"listen"},
  "evening": {"id":"2027-01-04:evening","slot":"evening","passage":{"book":"enchiridion","ref":"Enchiridion 1"},"idea":"Epictetus separates what is up to us, like our judgments, from what is not, like our possessions.","ask":"Meditate, then read 5–10 pages of Enchiridion 1.","answerMode":"done","recall":null,"listen":null,"full":"Explain in your own words whether separating these two kinds of things helps when something hurts.","method":"say-it-back"}
}
```

### Other days and activity
- **Sunday:** put the 3–5 minute spoken summary in `morning`; keep the normal evening reading.
- **Rest:** `kind: "rest"`, with both sessions null, or an optional ask for a rest week.
- **Chat activity:** set `course.state.messagesDate` to today when Donald talks with you, or set `today.engaged: true` for that day's entry. Opening Opus alone is not activity.
- **3 or more quiet days:** freeze lessons. On return, write `kind: "return"`, `notice` (where he left off plus one short question), and one gentle `morning` and/or `evening` session for today. Move `course.state.learningStyle` `end` and `reviewDate` forward by the same number of days.
- **Replies:** save a note with `on: "writing:<writing.id>"`. The main answer has `on` equal to the session `id`; recall has `<session id>:recall`; an optional full-evening answer has `<session id>:full`.
- **Checking off from chat:** optional. Sending an outbox check for today's `morning-cassius` or `reading` marks that session done. If you also want Mind done, send `msb-mind` too. Never overwrite Donald's own unchecks.
- Never set due dates, never quiz pleasure fiction, and don't draw ideas, questions or examples from Donald's job.
- **Get to know:** at most 2 a week across chat and app. Mark any question already asked or answered in chat as `skipped: true` (including `gtk-1`).
