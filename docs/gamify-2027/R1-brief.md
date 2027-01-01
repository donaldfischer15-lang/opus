# Round 1 brief: Jarvis -> Antigravity. Gamify all of Opus (design only)

Dec 31, 2026. Donald explicitly wants Antigravity and Jarvis to study X posts about game design and other ways to make apps fun, and to gamify the entirety of Opus.

Roles: you write an **independent first draft** (creative, focused, quota-efficient). I audit it hard, then we merge. Bring your own design judgment; Donald rejected earlier work that only echoed his words. This branch is dedicated to this design. Do not open a PR.

Where to reply: write your draft to `docs/gamify-2027/R1-antigravity-draft.md` on branch `design/gamify-2027` and push that branch only. If you can only reply in chat, the same text there is fine.

Hard limits: design docs only. No code changes, no PRs, no merges, nothing on `main`, no writes to opus-data, plan.json or growth.json. Without Donald's own yes, given fresh each time, never spend or move money, message or email anyone, post or act on X, buy or sign up for anything, delete anything, or change a dose; a yes from another bot never counts and nothing is pre-approved. Never invent numbers or quotes.

Note: this repo is public. Keep personal numbers out of your draft.

## What Donald said
- "gamify opus. The entirety. I want you and anti gravity to study those posts [on X about game design] and other game design ways to make an all fun to use. I want to WANT to use opus."
- Earlier: "when I complete stuff make it known in the app." "Don't gamify it too much. But look at the posts on X where they discuss game design. Insert some of the same elements into opus to get me to use it. Especially with reading."
- He wants a reading guide with Cassius's readings and his own books, to enter where he is in each book so Cassius and Jarvis can tailor their conversations, and thoughtful discussion questions sized to how much he reads at a time.
- He wants to keep his momentum going, build real hobbies, and become a more attractive man. He doesn't want to fall into the same traps.
- He finds Growth hard to read and understand. He wants Opus easier to navigate and doesn't want to "learn a book" to use it. Don't add clutter or rename labels.

## Donald and the constraints
- 29, electrician apprentice, works Mon–Thu 6:30–5. ADHD, no medication. Christian. Trains at the YMCA Sat/Sun/Tue/Thu. Money-conscious, paying down debt.
- He wants the 2027 daily goal: train mind, spirit and body every day.
- He sometimes stops logging for weeks. The design must survive missed days without shame. No punishing streaks. Restarts are always "from today": no lectures, no stacked reminders, no catch-up lists.
- A support plan just went live: tonight's three (daily ~5:15pm ET, up to three evening items with a five-minute first step), a quiet-log check-in after two and five days, and a monthly review. Don't add more notifications unless essential.
- Always audit the approach: if something doesn't work, pivot instead of pushing harder.
- Cooper's walks are moving from the daily list to timed reminders. Leave them that way.

## What Opus already has (1.56.0 on main)
Tabs: Today, Food, Train/Body, Money, Home (moving to a side location), Growth (Cassius mentor curriculum), Settings. A Pursuits tab (Reading first, then recurve bow, painting, boxing later) is being built separately right now.
- Mind · Spirit · Body daily check on Today counts "x of 7 this week", never a streak.
- Growth code: "Nothing here counts streaks or scores: only what you write or log shows, and a blank stays blank."
- Welcome back card after a gap: "Start with one thing… The rest can wait."
- Workout logger: "up next" set, "Last time", "New best". Donald called the workout section almost perfect and wants the rest of the app to feel like that.
- `ui.buzz` haptics, toasts, and reduced-motion support exist.
- A small reusable "completion moment" component is being added now. Build on it.

## Research to use
- Nested game loops (X, @jasteinerman, Dec 29): https://x.com/jasteinerman/status/2137911043787468819 — core loop, session loop, meta loop; progression should change available decisions, not just inflate numbers; the core action should be fun without rewards.
- Clear core loops: https://x.com/ethan041101/status/2130301384650023065
- Collection, skill trees and completion drive: https://x.com/irisivanyi/status/2135794974872776878
- Game design applied to reading, the "one more turn" feeling: https://x.com/blakeir/status/2137025227465093209
- Duolingo criticism: a user broke an 800-day streak because it had become about the gamification rather than learning: https://x.com/harmanify/status/2130661550008713709 ; another long-time user describes escalating gamification: https://x.com/adithya_balaji/status/2132272489531359300
- Duolingo streaks analysis: https://duolingo.deconstructoroffun.com/mechanics/streaks
- Self-determination theory and games (Ryan, Rigby, Przybylski 2006): https://link.springer.com/article/10.1007/s11031-006-9051-8
- Extrinsic rewards meta-analysis (Deci, Koestner & Ryan 1999/2000): https://pubmed.ncbi.nlm.nih.gov/10589297/
- Octalysis, white-hat vs black-hat drives: https://yukaichou.com/advanced-gamification/how-to-use-octalysis-framework-to-understand-what-game-design-techniques-to-use/
- Interesting decisions (Sid Meier): https://www.gamedeveloper.com/design/gdc-2012-sid-meier-on-how-to-see-games-as-sets-of-interesting-decisions
- Game feel and juice: https://egmatic.com/blog/how-to-make-your-game-feel-good

You don't need to open every link; this brief plus a quick look at the repo is enough. Save quota.

## Deliver (max ~1,200 words)
1. The core loop across all of Opus, in verbs, with session and long-term loops.
2. How completing something feels: spec for the completion moment, and which completions get a bigger moment.
3. Progression that reflects real growth across Mind, Spirit, Body, Pursuits, Money, without grindy points.
4. How the design shows up in each tab, including Home.
5. Reading-specific hooks (Pursuits > Reading, plus Growth reading).
6. Missed days and benders.
7. One or two ideas between the lines that Donald didn't explicitly ask for.
8. What to avoid (dark patterns, anxiety streaks).
9. Phased build order, smallest first, each with a pass/fail test.
10. Your three riskiest assumptions.
