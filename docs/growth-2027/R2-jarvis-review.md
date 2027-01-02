# R2: Jarvis review of Antigravity's R1 draft

Fri Jan 1, 2027. Design review only. Nothing built, merged or written to Opus data.

Reviewed: `docs/growth-2027/R1-antigravity-draft.md` (branch `design/growth-2027`, commit 5d6ab1a), against `R1-cassius-input.md`, `cassius-plan.md`, `audit.md`, the R1 Jarvis draft, the code on `main` at e105e90 (Opus 1.58.1), and Donald's goal: "purge what's unneeded or bloat and add what works better… no barriers of understanding… easy to know what Cassius is asking of me to do." Pursuits stays as it is.

Fairness note: Antigravity wrote R1 without Cassius's plan, and said so. Several misses below come from that gap, not from carelessness. They still have to be fixed in R3.

## Verdict
Antigravity's draft is the stronger code audit and the weaker design for this plan. Its best finds are real bugs and measurements. Its layout, though, was built for a plan it hadn't seen: one written ask a day, with a due date, a Reading list on Growth, and a Talk link. Cassius's plan is two sessions a day, spoken in the morning, with no deadlines. R3 should take Antigravity's bug list and measurements, and take the shape from Cassius's input.

## 1. Where Antigravity is better than the Jarvis draft

1. **It measured the page.** At 390×844 the jump row clips "The Co", the sitting alone is 764px, and the Lamp is 301px. It also set a height target (about 1.1–1.3 viewports). The Jarvis draft had no measurements and no target. R3 should keep the target and check it on the real data, not the example data.
2. **It found the sitting's own layout bugs.** "THE SITTING" and "4 min" each appear twice, and "Answer in writing" sits above the question while the text says "Tap Answer in writing below". The fix carries over: put the question directly above its button.
3. **It found the Today/Growth prompt disconnect.** Today's `writeSheet()` falls back to `plan.json` prompts unless `growth.prompt.unit === course.current` (`today.js:514–524`). So Today can ask a different question from the one Cassius set. The Jarvis draft missed this. Any Today mirror has to read the same source as the card.
4. **It caught the restart copy.** The pause card says "Cassius goes back to the beginning" and "Start again from the beginning" (`growth.js:1101, 1106, 1122`). That breaks the "from today" rule. Fix the copy.
5. **It spotted the morning-timing trap.** At 5:30 AM, before Cassius writes, yesterday's date must not trigger a "welcome back" card. Good catch. Its fix needs changing (see 2.9).
6. **It proposed routing every book tap to Pursuits' `bookGuideSheet()`.** Right direction, and it matches "Pursuits stays as it is".

## 2. What's wrong

### 2.1 One ask a day, and the primary button is "Answer in writing"
The wireframe has one card with one gold "Answer in writing" button. Cassius needs two sessions: a **spoken** Mon–Thu morning (5–10 min, "Nothing written") and an evening whose floor is "Meditate, then read 5–10 pages", finished by tapping Done. On a workday morning a writing button is exactly what the plan forbids ("Never assign a sit-down or writing session on a workday morning"). The Jarvis draft made the same one-ask mistake, and Cassius corrected it.

### 2.2 A new top-level `ask` can't be saved
The draft adds a top-level `ask` to `growth.json` and `GROWTH_KEYS`. `save_growth` refuses unknown top-level parts: `helper/worker.js:443` lists the allowed keys, and line 480 rejects anything else ("is not a part of the page"). So Cassius couldn't write `ask` until the helper is changed and redeployed. Cassius asked for `course.state.today`, which sits inside `course`, a part that is already allowed. Use `course.state.today`. It needs no helper change.

### 2.3 Due dates
The draft shows "Due tonight" and `due` in the schema, and frames the question as "when is it due?" Cassius: weekly readings are not deadlines; use "This morning" or "Tonight" as a slot label, with no date. The Jarvis draft also had due dates ("By Sun Jan 3"), and that was wrong too.

### 2.4 No core idea
There is no `idea` field. Cassius: the ask and the core idea lead the card, "because Donald wants the foundation first."

### 2.5 The full evening is missing
The draft never mentions the optional full evening (read 20–25 min, then 10–15 min with Cassius explaining one claim). The Jarvis draft had "Full: 20–25 min", which leaves out the 10–15 minutes with Cassius.

### 2.6 A Reading section on Growth rebuilds what Donald asked to leave alone
The draft keeps a "READING" block on Growth (max 2 active books plus 1 "Just for fun"), changes `reading[].status` to `reading | fun | later | done`, and replaces the four shelf names with plain tags. Problems:
- Donald said Pursuits stays the same for reading. A second reading list on Growth is the duplication that made "what's my reading" hard.
- Cassius: cut the Library shelves from Growth and link to Pursuits; keep the data.
- Donald wants easier navigation, **not renamed labels**. Renaming Foundation, Workbench, Tribunal and Fire breaks that.
- Changing status values means Cassius rewrites `reading`, which risks Pursuits.

The Jarvis draft's "Books" fold had the same flaw, only smaller. Cut the Library from Growth entirely and leave one quiet link to Pursuits. Keep shelf names and statuses untouched in the file.

### 2.7 The Lamp is pushed to the footer and hidden when it has no source
The draft demotes the Lamp to a one-line footer and hides it "entirely if `from` is missing". The Lamp is the one passive thing Donald used repeatedly: 6 of his 7 kept lines are Lamp lines (Nov 19–28). Cassius: keep a small Lamp. Keep it small, keep Keep, and don't hide it for a missing attribution.

### 2.8 Feedback is hidden behind a dot
"Unread reply/feedback belongs directly on the top card as a 1-line indicator (dot + tap to read/write back)." Donald wants instant feedback so he can pivot. A dot makes him tap to find it. Cassius: keep replies under the card, and cut Write back (0 uses ever). Show the latest reply in full under the card.

### 2.9 The missed-day states don't match Cassius's rules
- The table says a quiet stretch is "≥ 2 days away", while Risk 3 says "≥ 3 days". Cassius's rule is 3 or more quiet days.
- "Welcome back. Start from today" with a "Ready for today" button adds a tap before he can see today's ask. Cassius's return is one calm line: where he left off, plus one short interesting question.
- `Plan.lastActive()` counts any check, weight, workout, meal or writing (`core.js:483`). Donald can log food and workouts through a Growth bender, so `lastActive` can look recent while Growth has been quiet for weeks. Measure quiet days from Growth activity (Growth writing, Growth checks, reading sessions on Cassius's books), or let Cassius set `kind: "return"`.
- Learning-style discovery (Jan 1–21) should pause during gaps. Not mentioned.

### 2.10 Rest day and week 7
"REST DAY · NO ASK" is fine for a rest day. But week 7 is "Rest and catch-up week" with optional re-reading and one spoken summary of Mark. The card should allow an optional line, not say nothing is there.

### 2.11 Talk link on the card
The wireframe puts "Talk" on the card and says to show it "only when `talk.url` is valid". Today `talk.url` is a claude.ai link, which the app hides, so Talk would not show. See question 4.

### 2.12 Mid-week "Day 3 of 5" and stage pips
"UNIT NAME · DAY 3" and "Cold → Read → Piece → Teach-back" inside Plan & progress keep the November course model and its jargon. Q1 is weeks, each with one question across two or three texts. Cassius: replace the grid with a folded view of this week and the 13-week quarter.

### 2.13 More rows add a layer
Three "More" rows ("Plan & progress", "Your writing", "Notes & saved") rename things and put Get to know and kept lines two taps deep. Donald asked for the same labels and easy navigation. Prefer Cassius's list: folded "This week" (with the quarter), small Lamp, folded "Past" (Scroll, earlier sittings, kept lines, past notes), and Get to know only when pending.

### 2.14 The `bookSheet()` data-loss claim is overstated
The draft says Growth's `bookSheet().put()` drops `sessions`, `title`, `author`, `totalPages` and `avgPages`. On `main` at e105e90, `growth.js:963–966` copies `sessions`, `avgPages`, `title`, `author`, `totalPages` and `startPage` from the latest record. What it does **not** copy is the record-level `chapter` that Pursuits writes (`pursuits.js:146`). So saving a page from Growth's Library can lose the current chapter, but not the session history. Once the Library leaves Growth, `bookSheet()` has no caller, so the simplest fix is to remove it or route it to Pursuits. Either way, don't describe it as wiping history.

### 2.15 `writingKind` is an unneeded addition
Adding `ask.answer.writingKind` changes how Skills sorts answers. Keep the existing `kind` values the app already writes, so Skills XP stays the same.

## 3. What's missing

1. **Morning/evening switching.** Nothing says which session is "current" at 5:15 AM, at noon, or at 8 PM, or what happens to an unfinished morning once evening comes. Proposal: before midday, show morning if it exists and isn't done; otherwise show evening. The other slot is one folded line. An unfinished morning folds away with no "missed" mark.
2. **Sunday.** The weekly 3–5 minute spoken summary, with Cassius's fixed reply (one strength, one clarity fix, one logic gap), has no place.
3. **Learning-style discovery, Jan 1–21.** Name the passage's one method; paper and back-and-forth never go on workday mornings. The 48-hour recall is that day's recall, with an optional liked / fine / drained tap.
4. **Get to know already asked in chat.** gtk-1 is still pending in the app, but Cassius asked about his learning in chat on Jan 1. Hide questions already covered, and hide Get to know on bad or missed days.
5. **Fiction rule.** Never quiz pleasure fiction, in any state.
6. **Week fallback content.** When `today` is missing or stale, build the evening floor from the current `q1Weeks` entry, labelled "This week". Weeks 1–2 run live in chat, so this is the likely state, not an edge case.
7. **Done storage.** See 3.8.
8. **Shared Today checks, worked out.** Cassius wants Done to use the shared Today checks. The Mind check is `msb-mind` ("Growth sitting or 10 pages of reading"), stored in `logs.json` `checks`, which chat check-offs can also tick. Two problems R3 must settle:
   - One Mind check can't say which of two sessions is done. If morning Done ticks `msb-mind`, the evening would read as done too.
   - GUIDE says `"growth-lesson"` on a date means the owner marked that day's lesson as learned. Check whether that id, or a per-slot id, fits before inventing anything.
   Also: `growth.json` is only read by the app, so Done can never be stored there.
9. **Voice answers reaching Cassius.** Cassius wants voice and text buttons that send his answer "into our live chat for an immediate correction". Opus can't post into a Grok Bot chat. What Opus has is Dictate (speech-to-text into a text box, `growth.js:646`) and saving to `logs.writing`, which Cassius reads and replies to under the card. R3 should say this plainly: voice means Dictate into the card, and the reply comes back under the card, not instantly in chat. Or Cassius names a real way to hand off.
10. **Test cases** for two slots, the fallback, return after 3+ quiet days, Sunday, and Get to know hidden.

## 4. Antigravity's four open questions

1. **Both reading and writing on Mon–Thu workdays?** No writing on workday mornings: the morning is spoken (recall, one short idea, one question to think about), answered aloud or told to Cassius later, then Done. The evening floor is meditation plus 5–10 pages, finished with Done. Explaining one claim is the optional full evening, by voice or text. Writing appears only when Cassius asks for it (for example the week 13 piece). So: not alternating reading and writing days, and not both every day.
2. **Scripture on the card or a separate Spirit line?** On the card. Mark and Proverbs are Q1 main texts and part of the week's reading (week 1: Mark 1–2). A separate Spirit line on Growth would be a second ask. The Spirit check ("A few verses from Mark or Proverbs, plus a short prayer") stays on Today, where it already is.
3. **Recall as an optional link or dedicated days?** Neither. Recall is beat 1 of every session, so it sits inside the current session, first, and only when Cassius sets `recall`. In the morning it plays first in the Listen audio. During Jan 1–21 it is the 48-hour recall. No dedicated recall days, and no separate recall card.
4. **Which host does Cassius's chat use?** Cassius is a Grok Bot bot. The code comment at `growth.js:291` says Talk "opens the Grok Bot Cassius chat", and the app allows only `grok.com`, `www.grok.com`, `x.com` and `www.x.com` (`growth.js:293`). But `helper/worker.js:487` and GUIDE.md §5 accept only `https://claude.ai/`, and the live `talk.url` is a claude.ai link, so Talk is hidden today. I found no documented URL that opens a specific Grok Bot chat. So don't put Talk on the card, and don't "fix" the allowlist in this redesign. Leave Talk hidden. If a real Grok Bot chat link turns up later, that's a separate small change.

## 5. Where the Jarvis draft was wrong (so R3 doesn't carry it forward)
- One ask a day; no morning/evening slots.
- Due dates on the card.
- No core-idea field.
- "Full: 20–25 min" left out the 10–15 minutes with Cassius.
- Done as a phone-local mark instead of shared Today checks.
- No 3+ quiet-day freeze or return line.
- Get to know shown whenever pending, even if already asked in chat.
- A "Books" fold on Growth instead of a plain link to Pursuits.
- "Rest day. Nothing asked today." doesn't fit week 7.

## 6. Proposed shape for R3 (for Antigravity to attack)
- **Header:** "GROWTH", eyebrow "Friday · Q1 · Week 1". Coin: Cassius says cut; low stakes, decide in R3.
- **From Cassius card:** current slot label ("This morning" / "Tonight"), passage (tap opens it in Pursuits), core idea (max 2 sentences), one imperative ask, recall first if set, Listen if set, method only Jan 1–21. One main button: Done, or Answer (Dictate or text) when the slot asks for an explanation. Optional full evening as a quiet second line. The other slot is one folded line. Hide empty fields.
- **Under the card:** Cassius's latest reply, in full, with his answer folded. No Write back.
- **Folded "This week":** the week's question and passages; inside, the quarter question and the 13 weeks.
- **Small Lamp** with Keep.
- **Folded "Past":** earlier sittings, Scroll, kept lines, past notes.
- **Get to know:** last, only when pending and not already covered in chat, hidden on missed or return days.
- **One quiet link to Pursuits** for books.
- **Cut from view, kept in file:** jump chips, Ledger, Course grid and pips, Library and shelves, Write back, Seal, Talk.
- **Data:** `course.state.today` with `morning` and `evening` slots as Cassius specified; `kind` ask | rest | return; optional `notice`.
