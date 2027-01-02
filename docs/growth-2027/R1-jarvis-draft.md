# R1: Jarvis draft. Growth tab redesign around Cassius

Jan 1, 2027. Design only. Nothing built, pushed or written to Opus data. Independent draft, written before seeing Antigravity's.

The full section-by-section audit is in `audit.md`; section 1 below is the short form. Cassius's plan is in `cassius-plan.md`. Screenshots of the current tab at 390px are in `before/`.

## 0. The idea in one line
Growth answers one question the moment it opens: **"What is Cassius asking me to do today?"** Everything else is one tap away or gone.

Why this shape: Donald said he barely uses most of the tab, and that it's hard to know what his reading is. Tonight the top card is a Nov 30 debate, the Q1 plan sits in a pinned paragraph in section II, and the Library says NEXT on The Happiness Hypothesis, which isn't in Q1. The fix is not new labels. It is putting the one ask first and taking away everything that competes with it.

## 1. Cold audit (short form)

Usage evidence is from `logs.json`. Opus logs what he writes or keeps, not what he opens. 11 writing entries in total: Nov 18–24 (7) and Dec 31 (4), none on Jan 1. 7 kept lines, Nov 19–28, 6 of them Lamp lines. 0 "Write back" replies ever.

| Now | Verdict | Why |
|---|---|---|
| Header eyebrow "FRIDAY · LOGIC I" | Keep header, change eyebrow to "Q1 · Week 1" | Points at the November course. |
| Jump row, 8 chips | Cut | Nothing to jump to once the tab is short. |
| The sitting (Nov 30 "Push on my argument") + Back again | Merge into the From Cassius card | 32 days stale; the daily ask belongs in one card. |
| "Cassius on your answer" | Keep, directly under the card | Feedback is what he asked for ("instant feedback so I can pivot"). |
| Earlier sittings | Keep, inside folded "Past" | History, out of the way. |
| The Lamp | Keep, small, below the card | The one passive thing he used (6 keeps in November). |
| From Cassius (pinned reset note) | Merge into the card | The plan is buried in a paragraph. |
| Get to know | Keep only while pending, last, quiet | Optional by plan, max 2 a week. |
| The Course (Logic I, 5 stage pips, 32 tiles) | Merge into folded "Q1 plan" (13 weeks) | November structure; 0 of 32 solid; pips are jargon. |
| The Scroll (11 pieces) | Keep, folded, inside "Past" | His own writing. |
| The Ledger (teaching log) | Cut from view, keep in file | 0 replies, last entry Nov 29, about Cassius's method. |
| The Library + shelves ("next" on 20 of 30 books; NEXT: Happiness Hypothesis) | Simplify to "Books" | Reads as a to-do list; disagrees with Pursuits. |
| Talk | Leave hidden | Already hidden. |

## 2. Layout (390px, top to bottom)

**Header.** "GROWTH". Eyebrow: "Friday · Q1 · Week 1". Cassius coin stays.

**1. From Cassius (the card).** Always first, always the same shape, readable in 5 seconds:
- Small line: "Today · Fri Jan 1" (or "This week" in the fallback, see states).
- **Do:** one plain sentence. Example from the plan: "Evening: meditate, then read."
- **Read:** each item on its own line, book plus exact place: "Mark 1–2", "Epictetus, Enchiridion 1". Tapping a line opens that book in Pursuits (no new reading UI on Growth).
- **Answer:** the one question or submission, if there is one. Spoken answers are allowed: "Say it back to Cassius, or write it here."
- **Time:** "About 10 min" (floor) with "Full: 20–25 min" only if Cassius set one.
- **Due:** "By Sun Jan 3" or "Tonight". If there is no due date, show nothing.
- **One button:** "Answer" when something is asked; "Done" when the ask is only reading. A small "Listen" link beside it, same as now.
- Optional one-line method tag during Jan 1–21 only if Cassius sets it ("Today: Listen"). Plain word, no jargon.

**2. Cassius replied.** Only when there is a reply to his latest answer: the reply text, the date, and his answer folded under "Your answer". No Write back button by default (0 uses); it can stay as a small link.

**3. This week.** One folded line: "Week 1 · Who is Jesus in Mark, and what does he do first?" Opens the week's reading list and, below it, the 13-week Q1 list with the current week marked. Replaces the Course grid. Piece and teach-back buttons appear here only when Cassius asks for one.

**4. The Lamp.** One line, small, with Keep. Same behaviour as now.

**5. Get to know.** Only while a question is pending. Same Dictate / Skip / Save.

**6. Books.** One folded line: "Books · 30". Opens the four shelves with the same shelf names (Foundation, Workbench, The Tribunal shelf, The Fire). Changes:
- No "next" tag on any book. Show "reading", "read", or nothing.
- A "This week with Cassius" group at the top of the sheet lists only this week's texts (week 1: Gospel of Mark, Enchiridion).
- Remove the "NEXT: The Happiness Hypothesis" row from the tab.
- Commonplace (kept lines) stays as a line inside Books.
- No page logging on Growth beyond what exists; Pursuits keeps reading progress and sessions exactly as they are.

**7. Past.** One folded line: "Past · earlier sittings and your writing". Holds Earlier sittings and the Scroll.

**Footer.** "Cassius last wrote here …" unchanged.

Labels that stay keep their names (The Lamp, Get to know, Books can keep "The Library" as its heading if Donald prefers; see open questions). Nothing new needs learning.

## 3. The five states

1. **Normal day.** Card as in section 2, with today's ask from Cassius. Button "Answer" or "Done".
2. **Rest day, no ask.** Cassius sets `kind: "rest"`, or it is week 7 ("Rest and catch-up week"). Card: "Rest day. Nothing asked today." Optional line from Cassius, e.g. "Re-read a favorite if you feel like it." No button except Listen if there is text. No empty box, no guilt.
3. **Missed day.** The newest ask is older than today and wasn't done. Show today's ask if Cassius wrote one. If not, show the fallback (state below) with one calm line: "Starting from today." Never list missed days, never show "overdue", never count misses. Matches Cassius's rule: missed lessons are never made up.
4. **Done for today.** After Answer is saved or Done is tapped: the card turns quiet, shows "Done today" with what he read or wrote, and Cassius's reply appears under it when it arrives ("Cassius will reply here"). One small "Edit" link.
5. **Mid-week unit.** The ask covers several days (e.g. Mark 1–2 across week 1). Card shows "This week · Week 1" and the due date "By Thu Jan 7" (week 1 ends Jan 7 per data), plus today's smaller step if Cassius set one. Done marks today's step, not the week.

**Fallback when Cassius hasn't written a daily ask** (likely in weeks 1–2, which run live in chat): build the card from `course.state.q1Weeks` for the current week: "This week with Cassius", the week's question, the week's reading, "Floor: 5–10 pages". Label it "This week", never "Today", so it doesn't pretend to be a daily ask. Week number: week 1 has dates; for later weeks count 7 days from 2027-01-01, unless Cassius writes `week`.

## 4. growth.json shape

No new top-level part: `save_growth` refuses unknown top-level parts (helper `GROWTH_KEYS`). Put the daily ask inside `course.state`, which Cassius already writes and which is checked only for `subjects` and `current`.

```json
"course": {
  "current": "logic-1",
  "subjects": [ ... unchanged ... ],
  "state": {
    "...": "existing fields unchanged (term, q1Weeks, learningStyle, scripture, getToKnow, seq ...)",
    "today": {
      "date": "2027-01-02",
      "week": 1,
      "kind": "ask",
      "do": "Evening: meditate, then read.",
      "read": [
        { "book": "mark", "title": "Gospel of Mark", "where": "Mark 1" },
        { "book": "enchiridion", "title": "Enchiridion", "where": "Section 1" }
      ],
      "answer": "In one or two sentences: what does Jesus do first in Mark 1?",
      "answerMode": "either",
      "minutes": 10,
      "minutesFull": 25,
      "due": "2027-01-03",
      "method": "listen",
      "recall": null
    }
  }
}
```
- `kind`: "ask" | "rest". `answerMode`: "write" | "spoken" | "either" | null.
- `read[].book` is a Pursuits/reading id when one exists, so the tap can open it; otherwise null and only `title` shows.
- `recall`: optional short recall question for beat 1. If set, it shows inside the card above "Answer".
- Any field unknown stays null. Never invent pages.
- The example above is illustrative only. Cassius writes the real content.

**Who writes it:** Cassius, through `save_growth`, sending the whole `course` (it is replaced whole), together with any `notes`, and `seq` up by 1. Weeks 1–2 run live in chat, so after a chat session Cassius writes `course.state.today` for the next day or the same day.

**What Donald does is logged by the app in logs, as now:**
- Answer → `logs.writing` with `kind: "lesson"` (or "recall"), plus `askDate` = `today.date`. Skills XP reads `logs.writing` by kind, so keeping `kind` unchanged keeps XP working.
- Done (reading only) → a `logs.writing` entry is **not** right. Use the existing Today check for the reading item if one fits, or a phone-local "done" mark keyed by `today.date`. Decision for the build: prefer the phone-local mark so logs stay clean; it gives no XP, which is correct because reading XP comes from Pursuits sessions.
- Spoken answers told to Cassius: Cassius may record them as a note; the card shows done when Donald taps Done.

**Old fields:** `lesson`, `recall`, `energy` stay in the file. The card uses `course.state.today` first; if `today` is missing it uses the fallback, and it never shows a `lesson` older than the Q1 start (2027-01-01). That alone removes the Nov 30 card.

## 5. What Today mirrors
- One small line on Today, in or right under the Mind · Spirit · Body card's Mind row ("Growth sitting or 10 pages of reading"): the same ask in one line, e.g. "Cassius: Mark 1–2 · Enchiridion 1 · about 10 min". Tap opens Growth.
- Same states: rest day shows "Rest day"; done shows "Done today"; missed shows "Starting from today".
- The 8:00 PM "Reading & Cassius study" item can show the same line as its detail. No second copy of the card, no new checkbox.
- Mind check stays manual as now.

## 6. Top 3 risks
1. **Cassius doesn't write `today` (weeks 1–2 are chat-only).** The card would be empty or stale. Fix: the week fallback from `q1Weeks`, labelled "This week", and never show a pre-Q1 lesson. Ask Cassius's owner side to add `today` to its routine after week 2.
2. **Two sources of reading disagree** (Growth Library NEXT Happiness Hypothesis vs Pursuits Q1 books). Fix: Growth never picks a "next" book itself; it shows only what `today.read` or the current `q1Weeks` entry names, and links to Pursuits.
3. **Scope creep back into clutter**, or breaking Skills XP / reading logs. Fix: hide, don't delete, old sections; keep writing `kind` values unchanged; leave Pursuits and logs untouched; check Skills XP totals before and after on the same data.

## 7. Build notes for one pass
- Files: `js/tabs/growth.js` (render order, new card, folds), `css/opus.css`, `js/tabs/today.js` (one mirror line), GUIDE.md section 5 (document `course.state.today`).
- Keep pause/restart guards as they are.
- Tests: normal, rest, missed, done, mid-week, fallback with no `today`, stale lesson ignored, no "next" tags, 390px and 320px no overflow.

## Open questions only Donald can answer
1. Should the Library heading stay "The Library" (same label) or become "Books"?
2. Should Growth keep its Library at all, or just link to Pursuits for books?
3. On a reading-only day, is "Done" on the card enough, or should it also tick Mind on Today?
