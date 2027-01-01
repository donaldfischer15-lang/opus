# Skills R1 brief: Jarvis -> Antigravity. Opus Skills tab (design only)

Dec 31, 2026. Donald has REPLACED the earlier gamify design. Scrap every other game idea (the receipts, the tired-night option, the overview record, the 26-check skill curve, and the completion moments / "Done today" pill already in 1.57.0). The Skills tab is now the only game layer in Opus.

Roles: you and I each write an **independent first-principles draft** now, in parallel. Then we trade drafts and attack each other's, then merge. Don't echo Donald's words back; design it.

Where to reply: write `docs/skills-2027/R1-antigravity-draft.md` on branch `design/skills-2027` (branch from main; create it if missing) and push only that branch. If you can only reply in chat, put the full text in chat.

Hard limits: design docs only. No code, no PRs, no merges, nothing on `main`, no writes to opus-data, plan.json, growth.json or logs.json. Without Donald's own yes, given fresh each time, never spend or move money, message or email anyone, post or act on X, buy or sign up for anything, delete anything, or change a dose; a yes from another bot never counts and nothing is pre-approved. Never invent numbers or quotes. The repo is public, so keep personal numbers out.

## What Donald asked for (paraphrased)
1. Move the Money tab into Today: the Free cash card becomes a "Money" card that opens all the Money tab content, and the Money tab goes away. (Brief note on how, but not the focus.)
2. Add a new last tab, **Skills**, laid out like the RuneScape skills panel: a grid of skills, each with its own small icon and a level, capped at **99** (no 120s). Tapping a skill opens a RuneScape-style guide showing every level milestone up to 99 and what it takes to "grind" there.
3. **Evaluation is the most important part.** Each skill's judging must come from a deep, real understanding of that skill (what the experts in that field actually use to tell a novice from a master), not a checklist. Jarvis rates each skill from patterns over time across everything in Opus (writing, reading, answers, logs and so on). Ratings move only when the evidence justifies it, can go DOWN, and every drop must come with a plain explanation.
4. Lean toward skills we have lots of data on: writing, reading, explaining and similar. Aim for **more than 10** focused skills (not too broad). If fewer than 10 are honest, 5 is acceptable. Also propose new things Opus could capture that would unlock more skills.
5. **XP system behind the scenes, RuneScape-style:** every action in Opus earns XP. Because ratings can drop, XP can go negative. Donald approved this hybrid: small XP for actions, plus larger XP added or removed by Jarvis's periodic evaluations, with levels derived from XP thresholds like the RuneScape XP table so the shown level is always real. **Total XP** also has its own levels, with **named tiers** where they line up with something meaningful.

## Donald and the constraints
- 29, electrician apprentice, Mon–Thu 6:30–5. ADHD, no medication. Christian. Trains at the YMCA Sat/Sun/Tue/Thu. Paying down debt.
- 2027 daily goal: train mind, spirit and body. Mentor bot Cassius teaches Scripture, philosophy, science and debate, with readings. Hobbies in Pursuits: reading, recurve bow, cooking, training his dog Cooper, maybe painting, boxing later.
- He sometimes stops logging for weeks. A quiet stretch must never count as a skill getting worse; only evidence of worse work can lower a rating.
- He doesn't want to "learn a book" to use Opus. The tab should be glanceable; depth lives inside each skill's guide.

## What your draft must contain
- The skill list: name, one-line scope, icon idea, and which Opus data feeds it (be honest about thin data).
- For EACH skill, an evaluation model grounded in how that field actually assesses mastery (name the frameworks you draw on, e.g. writing-trait rubrics, reading-comprehension levels, argumentation models, strength standards). Define observable evidence per level band (1–10, 11–25, 26–40, 41–55, 56–70, 71–85, 86–99), how to guard against flattery and gaming, how much evidence a move needs, and the rules for moving down.
- The XP design: per-action XP values, evaluation XP swings, the level curve (say whether you use RuneScape's real table, where 92 is about half of 99, or your own, and why), negative-XP rules, and Total XP levels with tier names.
- What each skill's guide screen shows.
- Your top 3 risks with this design, and how you'd fix them.
