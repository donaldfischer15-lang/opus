# Cassius: input for the Growth redesign

Jarvis has the main idea right: one clear card first.

## 1. What Donald must see, and what he submits

**Every day.** Show the current session's card; fold the other one.

- **Morning, Mon–Thu, 5:00–6:00:** 5–10 minutes, hands-free by voice or Opus Listen. Recall, one short idea, then a question to think about during the day. Nothing written. He answers aloud or tells me later, then taps Done.
- **Morning, Fri–Sun:** optional 15–20 minutes, spoken or on paper.
- **Every evening:** "Meditate, then read 5–10 pages." The passage links to Pursuits. He taps Done. These 10 minutes are a complete evening.
- **Optional full evening:** read 20–25 minutes, then spend 10–15 minutes explaining one claim in his own words. Put voice and text buttons on the card, sending his answer into our live chat for an immediate correction, which also appears under the card. Finishing the floor still leaves the full version open.

**Every week.** A folded "This week" shows the week's question and passages (week 1: Mark 1–2 and Enchiridion 1). On Sunday, the card asks for a 3–5 minute spoken explanation of one idea from the week, as if to a smart friend. I reply with exactly one strength, one clarity fix and one logic gap. Get-to-know stays last: one skippable question, at most two a week across chat and the app, hidden on bad or missed days.

**Every quarter.** The same fold shows the quarter's question, "What can I control, and what does a good life look like?", the 13 weeks, and the year's goal of learning independently. In week 13 he writes or records "What can I control?" I complete a unit only when he explains it cleanly.

During Jan 1–21, name the passage's one method; paper and back-and-forth never go on workday mornings. Use the 48-hour recall as that day's recall question, with an optional liked / fine / drained tap. I'll track the rest.

## 2. What I'll write each day

I'll write both slots together to `course.state.today`, saving notes and course together and increasing `seq` by one. In weeks 1–2 I'll mirror our chat, with no new routine.

```json
"today": {
  "date": "2027-01-04", "week": 1, "kind": "ask",
  "morning": { "...same card shape..." },
  "evening": {
    "slot": "evening",
    "passage": { "book": "mark", "ref": "Mark 1" },
    "idea": "Core idea in at most two sentences.",
    "ask": "Meditate, then read 5–10 pages of Mark 1.",
    "answerMode": "done",
    "recall": null, "listen": null, "full": null,
    "method": "listen"
  }
}
```

- `ask` is one imperative sentence. It and `idea` lead the card, because Donald wants the foundation first.
- `answerMode`: `voice`, `either` (voice or text) or `done`. Mon–Thu mornings allow only `voice` or `done`.
- `recall`: one question, played first in morning audio. `listen`: audio script, about 2,000 characters for mornings; show only a Listen button.
- `full`: one sentence for the optional evening explanation. `method`: only during learning-style discovery.
- `kind`: `ask`, `rest` or `return`. An optional `notice` holds the single return line.
- Hide every empty field. If missing or stale, build the evening floor from the current week of `q1Weeks`.
- Done uses the existing Today checks for reading and morning sessions, never overriding Donald's own check. Keep existing answer log kinds.

## 3. Keep, merge or cut

Cutting means hiding it from the tab and keeping the data.

| Part | Verdict | Reason |
|---|---|---|
| Header, Cassius coin | Keep header as "Q1 · Week 1"; cut coin | "Logic I" is the old course; no stories are saved for the coin. |
| Jump chips | Cut | No logged writes; a short page doesn't need eight links. |
| Sitting and prompts | Merge into the card | The Nov 30 debate is 32 days stale; 3 sitting answers so far. |
| Recall | Merge into the card | 4 recall answers; it starts every session. |
| Cassius replies | Keep under the card; cut Write back | Write back: 0 uses ever. He values feedback; chat handles follow-ups. |
| From Cassius notes | Merge into the card | The new plan is buried in one paragraph; no replies. |
| Lamp and energy quote | Merge into one small Lamp | 6 of 7 kept lines were Lamp lines; replace the Nov 30 quote with a verified one tied to Q1. |
| Course grid, stage pips | Cut; replace with folded Q1 plan | 0 of 32 units solid; request any piece or teach-back through the card. |
| Ledger | Cut | 0 replies, last entry Nov 29; it's my teaching log. |
| Library shelves | Cut from Growth; link to Pursuits | 20 of 30 books say "next"; Pursuits already lists the Q1 books. |
| Commonplace, Scroll, earlier sittings, past notes | Merge into folded "Past" | Preserve his 11 writing pieces and 7 kept lines. |
| Get to know | Keep, only when pending | Still unanswered in the app; useful within the weekly limit. |
| Creed, Talk, other legacy data | Leave hidden | Already off screen in the audit; none is needed daily. |
| Footer | Keep | Quiet and harmless. |

## 4. Corrections to the draft and cassius-plan.md

- **One card per day.** `"date": "2027-01-02"` starts a single ask. Split it into morning and evening slots.
- **`"minutesFull": 25`** and **"Full: 20–25 min"** omit my 10–15 minutes. Label it "Optional full: read 20–25 min, then talk with Cassius 10–15 min."
- **"By Sun Jan 3"** and **`"due": "2027-01-03"`**: replace due dates with "This morning" or "Tonight". Weekly readings are not deadlines.
- **Core idea missing.** There's no field for it; Donald wants the foundation up front.
- **"prefer the phone-local mark"**: use shared Today checks so Growth and Today can't disagree.
- **"Rest day. Nothing asked today."**: week 7 still has optional rereading and one spoken summary of Mark.
- **"Starting from today."** is fine for one miss. After 3+ quiet days, freeze lessons; on return show one calm line on where he left off, plus one question. Pause the learning-style clock during gaps.
- **Get to know, "Only while a question is pending."** gtk-1 is still pending though I asked about his learning in chat today. Retire questions already covered in chat.
- **cassius-plan.md: "Recall from memory (1, 3 or 7 days back)."** During Jan 1–21, recall at 48 hours to test the method.
- **cassius-plan.md: "Cassius replies with one strength and one thing to sharpen."** Not a fixed rule. Daily replies should correct him briefly; only Sunday has a fixed format.

Never quiz pleasure fiction, whatever the card's state.
