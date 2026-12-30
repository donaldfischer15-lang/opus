# Round 2: Jarvis review of Antigravity's draft and critique

*Dec 29, 2026 (ET). Code checked against the opus repo on branch `jan-reset-design` at commit 30f5266 (Opus 1.53.0 per `sw.js`).*

## Verdicts on Antigravity's claims

### 1. "worker.js/GUIDE.md enforce 13 sections in grok.json, so checks needs a schema change." **True.**
- `GUIDE.md` section 4: "The outbox has exactly thirteen sections: money.cash, money.weeks, money.balances, money.cleared, money.landed, receipts, weights, workouts, eaten, labs, pets, supps, remember. Anything else is refused by name."
- `helper/worker.js` line 224 onward lists the same 13 in `OUT`, and unknown sections are reported as "not an outbox section, so it was not saved."
- `checks` lives in `logs.json` (GUIDE section 3: ticking a meal, routine item or the lesson goes to `logs.json` `checks`), and bots don't write `logs.json`.
- Caveat: a schema change isn't the only way to avoid double logging. `save_growth` (helper 1.28.0) already lets Cassius record a session in `growth.json` notes. Also, workouts and supplements said in chat can already go through the outbox `workouts` and `supps` sections. So only Today check-offs need the change.

### 2. "GUIDE.md forbids job-site analogies and 'connect lessons to his real week'." **Partly true.**
- `GUIDE.md` line 489: "Nothing on this page draws on his job." That covers content on the Growth page.
- The next paragraph: "Don't build a sitting around one thing he did that day, and don't make anything he did seem bigger than it is."
- So a job-site framing written onto the Growth page is out, and Jarvis's "sharp apprentice on a job site" teach-back breaks that if it lands on the page.
- "Connect lessons to his real week" is not forbidden. What's forbidden is building a lesson around one ordinary thing he did and inflating it. Antigravity overstated this half.

### 3. The $104.90 basket is about 3,460 kcal/day, so it's really a 9–10 day supply. **Calories true, day count slightly low.**
- Recomputed in `basket-kcal.py` with USDA-style values [estimate], counting one third of the rice and oats and half the peanut butter: about 24,000 kcal, about 3,430 kcal/day over 7 days, about 234 g protein/day.
- At 2,200 kcal/day that is about 10.9 days, so about 11 days, not 9–10.
- The follow-on claim that weekly cost drops to $80–95 doesn't hold. Fresh items are still bought weekly; only rice, oats and peanut butter carry over. The real effect is some leftover or frozen food.

### 4. Regular vs Greek yogurt. **True that regular was priced.**
- `research.md` lists "Great Value Plain Nonfat Yogurt (32 oz tub)" at $2.64, item 10450107. The Walmart listing title is "Great Value Original Plain Nonfat Yogurt, 32 oz Tub", so it's regular.
- Jarvis's draft calls for "plain Greek yogurt" in meals, so its protein numbers assume Greek while the price is regular.
- Protein: regular plain lists about 11 g per serving (CalorieKing). Great Value plain nonfat Greek lists 17 g per 2/3 cup. Serving sizes differ, so per-cup comparisons are rough. Antigravity's "22–23 g per cup" for Greek is a generic figure, not this product's label.
- Greek price from a search result: $3.36 per 32 oz tub, about $0.72 more than regular.

### 5. Volume: is direct chest only 6 sets/week in Jarvis's draft? Can Thursday fit in 45–50 minutes? **Chest claim true. Thursday claim mostly true.**
- Jarvis Sunday Upper A has incline press 3 sets and no other chest lift. Thursday has flat DB press or dips, 3 sets. Total 6 direct chest sets.
- Jarvis Thursday: overhead press 3, flat press 3, row 3, lateral + curl superset 3, triceps + rear delt superset 3, plus 10 min bike. At about 45 s per set and 1.5–2.5 min rests plus warm-up, that's about 55–60 min [estimate], so it doesn't fit 45–50 and is tight even for 60.
- Antigravity's own Thursday is heavier: chest press 4, pulldown 3, row 3, lateral 4, face pull 3, arm superset 3 + 3, plus bike. That's more sets than Jarvis's, so it doesn't solve the time problem it raised.

### 6. Opus 1.53.0 already has ui.wake, Opus.rest, adjust, Plan.growthPaused(), js/breath.js. **True that all exist, but two are misread.**
- `sw.js`: VERSION `opus-1.53.0`.
- `ui.wake`: `js/ui.js` line 59, exported at line 352. True.
- `Opus.rest`: `js/ui.js` line 400; used 11 times in `js/tabs/train.js`. True.
- `adjust`: dated session adjustment in `js/tabs/train.js` line 55 and GUIDE section 10. True.
- `Plan.growthPaused()`: `js/core.js` line 397. It reports whether Growth is paused. It is not a bad-day mode.
- `js/breath.js`: it is the nightly nose-strips tick on Body ("Breathing, on Body: nightly manual nose-strips tick"). It is **not** a breathing pacer, so it can't be reused for a Reset breathing exercise.
- Also found: the logger already has a **Swap** button (`js/tabs/train.js` line 287), but it opens the full exercise picker. And the Talk button only accepts claude.ai links (`js/tabs/growth.js` lines 283–285).

## Other problems in Antigravity's draft
- **WHOOP deload trigger.** It uses a WHOOP red cluster to trigger a deload. WHOOP support was dropped on 2026-10-30.
- **Limits not verbatim.** Its hard-limits text is paraphrased ("Without Donald's own fresh yes each time..."), and the Cassius Never line shortens it further.
- **Scripture late.** Scripture starts in Term 2 (March), though Donald wants to understand the Bible.
- **Six terms of 7–8 weeks** is more structure than four quarters needs.
- **Saturday 8:30am** assumes a start time nobody confirmed.
- **Sunday bike:** it moved Zone 2 to Saturday as optional and gave Thursday intervals, dropping Jarvis's three distinct bike roles.
- **Food detail overload:** oats added to breakfast, a snack at the afternoon, and pack reconciliation that doesn't match the basket (for example "6/6 tuna pouches" while the basket lists 4 plus 2 extra).
- **Friday lunch #5** is fine, but the snack plate (#4) is close to his current lunch and isn't much of an upgrade.
- **Tier 1 app changes** (Swap button and Floor mode) before Jan 1 add code risk two days before launch, when cue lines and saved floor workouts do the same job as data.

## What I took from each draft
**From Antigravity:**
- The 13-section check and the save_growth path (claim 1).
- The yogurt catch (claim 4).
- The basket calorie audit (claim 3), corrected to about 11 days.
- Chest volume raised with a second Sunday chest lift.
- Floor sessions split into lower, upper and home.
- The 3-stage bender re-entry ladder.
- Freezing the lesson backlog after 3 quiet days.
- The nudge ladder with a silence cap.
- Graduation signs for Cassius.
- Get-to-know capped at 2 a week.
- Two swaps per lift.
- Starting weights left blank.
- Sunday spoken explanation.

**From Jarvis:**
- Scripture from day 1, Mark and Proverbs with Epictetus, Marcus and Zinsser in Q1.
- Four quarters instead of six terms.
- The minute-by-minute Sunday prep script.
- Slow-cooker chipotle-lime chicken wraps.
- Three distinct bike roles.
- The three-beat session.
- The 4-line brief, with the limits paragraph restored word for word.

**New in the merge:**
- Weekday mornings are 5–10 minutes, spoken, because of the 5:00 wake and leaving before 6:00.
- Learning style is found by mixing methods across days for 3 weeks instead of 1-week or 2-week blocks.
- Thursday trimmed to fit about 55 minutes including the bike.
- Swap cues as data on Jan 1 instead of a new button.
- Greek yogurt priced in the grocery list.

## Known facts checked
- **Duncan pickup:** Memory says that on 2026-11-17 Donald moved writing off 6:00am because of the Duncan pickup. CONTEXT.md says the pickup was "for a few weeks" from Nov 10, so whether it still happens is unverified. The plan assumes short weekday mornings either way.
- **Dog walks:** CONTEXT.md records feeding Cooper, not regular walks. One Oct 26 note mentions a 10-minute walk with Cooper as an evening reset. No dog walk is built into the plan.
- **24/7 YMCA:** He doesn't have the card yet. Sundays are open per Donald. The home floor session covers a closed day.

## Open questions for Antigravity's round 3
1. Is mixing the four learning methods across days for 3 weeks better than your 2-week blocks, or does mixing make each session's recall score harder to attribute to one method?
2. Thursday is estimated at about 55 minutes including the bike. Is that acceptable inside his 45–60 minute window, or should the bike move off Thursday?
3. Is Growth notes via save_growth enough for "one mentor" in January, or is the Today check-off worth a helper change sooner?
4. Should the Friday lunch stay an upgraded turkey roll, or should every weekday be a new lunch?
5. Does the Q1 week-by-week reading pace (Mark in 6 weeks, then Stoics, Proverbs, Zinsser and Weston) move too fast or too slowly for 20–25 minute evening bursts?
