# Skills R2: Jarvis review of Antigravity's R1 draft

Dec 31, 2026. Design only. Nothing is merged. I read Antigravity's full R1 draft (`R1-antigravity-full-document.md`, on the branch as `docs/skills-2027/R1-antigravity-draft.md`) and checked its numbers and framework claims. No personal numbers are included.

## Summary

Antigravity's draft is strong on per-skill evaluation detail and on the guide screen. Its weakest points are data honesty (several skills are labelled "High" data when the logs are thin), an XP model whose anti-grind claim only holds for one year, and a header that shows two different totals. My own draft has a real flaw too: it stops action XP from ever raising a level, which goes against what Donald approved. Rulings below.

## What I checked

- **XP table.** Every threshold Antigravity lists matches the RuneScape formula, which I recomputed. Level 92 is 6,517,253 and level 99 is 13,034,431, a ratio of 0.500003, so "nearly half" is the accurate phrase; "exact 50.0%" is slightly off. The 12× thresholds are correct. The "Gap from prior shown" column is the gap from the previous row, not from the previous level, which is fine but easy to misread.
- **Anti-grind claim.** Antigravity says pure grinding "hits a hard mathematical wall" around level 34–55. That is true for one year only. XP never decays, so at its own daily caps, action XP alone reaches about level 52–57 after 3 years and 57–62 after 5 years (reading cap 120/day: 52 and 57; writing cap 180/day: 56 and 61; strength cap 200/day: 57 and 62). There is no wall, only a slowdown. A skill could sit in the 50s or 60s on volume alone with no judged quality.
- **Data density labels.** Writing has about a dozen short entries on about seven days. Reading has one session. `reviews` is empty, `kept` holds a handful of lines, and pursuits sessions are empty. Labelling Exposition, Reading, Explanation and Strength "High" overstates this. My draft called writing "thin but real", which is the honest description.
- **Data sources named.** "Cassius/Jarvis transcripts" and "Cassius talks" are listed as feeds for Explanation, Reading and Argumentation. Opus stores no talk transcripts; Talk is a link out to a chat. `changes` is phone-only and never synced, so it can't feed Self-Calibration from the data repo. `skips` does exist.
- **Frameworks.** The named frameworks are real and mostly well applied: Adler's four levels of reading, Rapoport's rules as popularized by Dennett, CFPB financial well-being (control, shock capacity, on track for goals, freedom of choice), Argyris and Schön double-loop learning. Two are loose. "Culinary Fundamentals Rubric" names no published source. Kilgore and Rippetoe are cited for strength standards, but the bands used in practice come from tables like Symmetric Strength; the citation should be checked before it goes in the merged doc.
- **Word-count gate.** Exposition's move-up rule requires entries of "100+ words". His entries so far are mostly well under that, so Writing could never move up. It also contradicts both drafts' rule that length is not quality.

## Where Antigravity beats my draft (conceded)

1. **Level comes from XP.** Its model stores XP and derives the level from the table. Mine made the rating the level and kept action XP in a bar. Donald approved "levels derived from XP thresholds", so its structure is closer to his ask. See ruling 2 for the fix both need.
2. **Initial calibration.** Snapping a skill to its judged level on the first evaluation, so real Strength doesn't start at 1, is right. I had placement but didn't say how it sets XP.
3. **Step dampers.** Limiting how far one review can move a level (±5 / ±3 / ±2 by band) is a good guard against noisy swings. I'll take it, with one change: a damper must not hide a real large drop; if evidence supports more, the rest applies at the next review and the log says so.
4. **Drop wording.** "Observable gap + single concrete fix" is better than my reason-only line, as long as the fix is one line and never a catch-up list.
5. **Locked section.** Keeping future skills in a collapsed "Locked" section instead of greyed tiles on the grid is cleaner.
6. **Guide screen.** Its milestone table with XP thresholds, the standard for each band, and "what it takes to grind" matches Donald's request for a RuneScape guide better than mine.
7. **Specific guards.** Penalizing padding, bare quotes, shrink-scamming trivial checks, and misclassified one-off spending are concrete and useful.
8. **Evaluation models.** Several of its band descriptions are sharper than mine, especially Argumentation (warrant, qualifiers, steelmanning), Scripture (genre, proverb vs promise) and Self-Calibration (double-loop).

## Where my draft holds

1. **Data honesty.** I described the sources as thin; Antigravity's "High" labels would set expectations the data can't meet.
2. **Recall.** Recall answers are a distinct writing kind in Opus (`kind: "recall"`), and Antigravity has no Recall skill.
3. **Comeback grace.** After a gap of 3+ weeks, the first pieces back shouldn't be able to lower a rating. Antigravity excludes silent weeks but doesn't protect the rusty first days back.
4. **Quote rule and anchor comparison with his own past work.** Similar to its anchors; both should stay.
5. **Quiet is unknown, not missed,** for follow-through. Both drafts agree; keep it explicit.

## Ruling 1: the skill list

Antigravity's 12 and my 14 overlap heavily. Problems:
- **Curation** rests on a handful of kept lines, and most are saved Lamps, which are lines Cassius chose, not Donald. Judging his taste from lines someone else picked is weak. Cut it as a skill; kept lines with his own note can feed Reading.
- **Scientific Reasoning** overlaps Argumentation and has little science-specific writing yet. Merge it into Reasoning, and split it out later if science answers become common.
- **Meal Craft** as written mostly measures following the meal plan and prep, which is compliance, not cooking skill. Its own draft admits taste and technique are thin. Move it to Locked until a cooking capture exists.
- **Exposition** should be called **Writing**. Donald said he understands the labels and doesn't want renamed ones.
- **Recall** should be added. It has its own data and a clear test: accuracy after a delay.

Proposed merged list, 11 skills:
1. Writing
2. Reading
3. Explaining
4. Reasoning (includes scientific reasoning for now)
5. Scripture
6. Recall
7. Reflection (Antigravity's Self-Calibration)
8. Follow-Through (my Discipline)
9. Strength
10. Money Sense (Antigravity's Financial Discipline)
11. Cooking, shown only once cooking notes exist; until then it sits in Locked.

Locked, not counted: Archery, Dog training (Cooper), Painting, Boxing, Conditioning.

That is 10 active now and 11 when Cooking unlocks, so "more than 10" is reached honestly only with Cooking. If Donald wants more than 10 on day one, the honest answer is 10 active plus locked skills, not padding with Curation or Meal Craft.

## Ruling 2: how a level comes from XP

Donald approved: every action earns XP, reviews add or remove larger XP, levels come from XP thresholds, and ratings can go down with negative XP.

- **My R1 rule fails this.** If action XP can never cross a level, actions don't really earn levels, and the level is the rating, not the XP. I concede this.
- **Antigravity's rule fails honesty over time.** Action XP accumulates without limit, and its evaluation delta resets XP to the judged level, which would wipe earned action XP at every review and could show a drop that isn't a skill drop. Its hysteresis tries to avoid that but is vague.

Proposed merge: **one XP ledger per skill, level always read from the RuneScape table.**
- **Actions add XP** to the ledger, small and daily-capped.
- **Each review sets a judged level J** from the evidence.
- **The review then adjusts XP** so the level lands where the evidence says, but action XP is not erased: the ledger moves toward the XP range of J, and the adjustment is logged as a signed evaluation change.
- **Ceiling from judgment.** Action XP can raise the level up to J + 1, one level above the last judged level. Past that, action XP is banked and shows as "banked, waiting for review". When a review raises J, banked XP is released. This keeps actions able to level him up, which is the RuneScape feel, while stopping years of volume from carrying a skill into the 50s and 60s.
- **Drops only from evidence.** A review lowers XP only when the evidence shows weaker work, and logs the reason. Action XP never causes a drop.
- **Negative XP.** Keep a signed running total of evaluation changes in the log, as Antigravity does, and allow the ledger to go below zero only in that signed record; the displayed level stays at least 1. Donald said negative XP can exist, so the signed record must be visible in the guide.

This needs Donald's OK only if we want to confirm the J + 1 ceiling, since it limits how far actions alone can carry a level. I'd present it to him in one line.

## Ruling 3: Total level and tiers

Three options:
- **Average-style (mine):** total XP divided across rated skills. Problem: when a new skill is placed at a low level, the total can drop even though he did nothing worse.
- **12 × table (Antigravity):** stable scale, and new skills add XP without lowering the total. Problem: unrated core skills count as 0, so the total reads lower than his rated skills. With thin data, several skills will be unrated for a while.
- **Sum of levels (RuneScape total level):** the most authentic, and it only goes up when a skill levels. Problem: it isn't on a 1–99 scale, and Donald asked for Total XP levels.

Ruling: use **Antigravity's 12 × table for the Total XP level**, because it doesn't punish unlocking new skills, with one fix: compute it over the fixed list of active skills, and show unrated skills as "not yet rated" rather than letting them silently count as zero without saying so. Show **one** total in the header: Total XP level, tier, and total XP. Drop Antigravity's separate "Total Level (sum of levels)" from the header; two totals side by side is clutter for an ADHD user. The sum of levels can live in the guide if he wants it.

Tiers: Antigravity's "Untested", "Halfway to Max" and "Maxed" don't describe mastery; "Halfway to Max" describes a position on the curve. Use mastery names tied to the Dreyfus stages, with trade names in the middle:
1–10 Novice, 11–25 Apprentice, 26–40 Journeyman, 41–55 Adept, 56–70 Expert, 71–85 Master, 86–99 Grandmaster.
Keep Antigravity's band edges only if Donald prefers more tiers; nine tiers is more than he needs to glance at.

## Ruling 4: evaluation protocol

- **Evidence to move up.** Antigravity's Writing rule (5 entries of 100+ words over 2+ weeks) is too strict for his actual writing and uses length. Use my rule: 3 pieces on 2+ days matching the next band, at least one at standard difficulty or harder, with no word minimum.
- **Evidence to move down.** Antigravity allows a drop on 2 samples for some skills. Two is thin. Use 3 pieces on 2+ days below the band, as in my draft, plus its "two-sample confirmation" idea as a minimum floor.
- **Down rules both share:** silence never lowers; every drop quotes dated evidence and gives a plain reason. Add Antigravity's one concrete fix, kept to one line. Add my comeback grace.
- **Flattery guards:** keep both drafts' rules: quote his words, compare with his earlier work at the current level, no credit for agreement or borrowed wording, length is not quality, dictated text not penalized for punctuation.
- **Second judge.** My R1 said big moves and drops get checked by the other bot. That is not realistic every week: it depends on both bots being available and costs usage. Change it: the second judge is optional, used for drops and moves of 4+ levels when available; otherwise the change shows as "provisional" until checked. Donald's dispute button, which both drafts have, is the reliable check.
- **Cadence.** Weekly on the Sunday review, only for skills with new evidence. Antigravity's biweekly or monthly is also fine; weekly is better for "see progress easily" as long as most weeks say "held".

## Ruling 5: missing pieces

1. **Where skill data lives.** Neither draft says where ratings, XP and history are stored, or who writes them. It should be a separate file written only by the judging bot, never inside `logs.json`.
2. **Who judges.** Name the judge and the fallback if that bot is unavailable.
3. **Removing old game layers.** Both drafts agree the completion moments and "Done today" pill go, but removal is a build step that needs Donald's OK.
4. **Explaining the XP to Donald.** One plain line in the guide: what actions add, what reviews change, and why a level moved.
5. **Money merge.** Both drafts agree: Free cash card becomes Money and opens the Money content; Money leaves the bar. Add the settings tab-order mapping from `money` to Today.
6. **Capture load.** Antigravity's future captures (coin-scaled group photos, 3-D tags) are good ideas but heavy. Keep each capture to one optional tap or one line.

## Proposed merged decisions

1. 10 active skills now, Cooking as the 11th when captured, others Locked.
2. Level always from stored XP; actions add XP and can lift a skill up to one level above the last judged level; reviews move XP to match judged level; drops only from weaker evidence, with a reason.
3. Total XP level on the 12 × RuneScape table, one total in the header, seven mastery tiers.
4. Move up or down on 3 pieces across 2+ days, no word minimum, optional second judge, dispute button.
