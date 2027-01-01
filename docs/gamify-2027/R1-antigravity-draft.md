# Round 1 Independent Draft — Gamifying Opus

Dec 31, 2026 · Branch: `design/gamify-2027` · Author: Antigravity

**Core thesis:** Opus already solved its game design inside the workout logger (`js/tabs/train.js`): **"up next"** action, **"Last time"** ghost, **"New best"** laurel, and `ui.buzz`. It works because the reward is reality catching up to effort. Export that craft everywhere: **next move, real action, earned receipt, better choice.** No XP, no streaks, no guilt.

## 1. Nested Loops

Based on nested loop design where progression changes *decisions*, not inflated numbers:

- **Core (seconds–minutes):** **See** one next move. **Do** it off-screen. **Stamp** it in one or two taps. **Read** a receipt showing what changed and what opens next.
- **Session (one open):** **Open** to one dominant action. **Close** one loop. **Pocket** the phone (winning means less time in-app). **Stage** next time's starting cue.
- **Meta (weeks–seasons):** **Build** real proof (strength baselines, finished books, kept lines, hobby rungs, debt cleared). **Unlock** better choices (harder progressions, book branches, debt-pace levers, new Pursuits). **Review** monthly and **pivot**.

## 2. Completion Moment Spec

Build on the reusable completion component, reusing `ui.buzz`, `ui.chime`, `ui.toast`, `ui.icon('laurel', '')`, and `prefers-reduced-motion`. Rare wins feel bigger; routine taps stay crisp.

- **Tier 1 — Tap** (meals, home checks, single sets, supplements): check settles, row softens without vanishing; `ui.buzz(10)`. No chime or overlay. Reduced motion: tint pulse only.
- **Tier 2 — Beat** (all three Mind · Spirit · Body done, Growth sitting answered, reading logged, rotation dinner cooked, bill cleared): inline receipt expands briefly showing *what changed* (`4 of 7 this week`, page stop, `Last time` vs now) with calm accent and `ui.toast` Undo where mis-taps hurt. Double pulse `ui.buzz([12, 50, 20])`. Optional `ui.chime()` only if opted in.
- **Tier 3 — Milestone** (workout finished, book finished, Growth unit done, `7 of 7` week, debt milestone cleared, first session in a Pursuit): non-blocking receipt card (scroll or tap past) showing the earned artifact (what, date, sessions shown up—never a streak) plus **one unlocked choice**. Haptic `ui.buzz([20, 60, 40])`. Reduced motion: clean fade.

**Rule:** Never celebrate opening the app, switching tabs, or editing settings—only real-world action or honest reflection.

## 3. Progression Without Grindy Points

Favor white-hat drives (mastery, meaning, accomplishment) over black-hat pressure. No XP, coins, levels, or global score.

- **Mind:** Finished books and answered questions fill a visual shelf/branch map; completing slots opens next branches.
- **Spirit:** Quiet rhythm: `x of 7` weekly count plus **kept lines** in a commonplace shelf. Never score prayer or scripture.
- **Body:** Keep `train.js` untouched as benchmark (`Last time`, `New best` laurel, est. max, real load/rep gains).
- **Pursuits:** Concrete real-world **skill rungs** per hobby (Reading first; bow, painting, boxing later)—counting session one as a rung—plus a finished-artifacts shelf.
- **Money:** Cleared milestones (held-back bills, debt steps) plus `tryPace` (*More or less to debt*) framed as a live lever: *what tradeoff moves the payoff date?*

## 4. Tab-by-Tab Design (Labels Intact)

- **Today:** Launchpad. Calm **7-dot week strip** on Mind · Spirit · Body (filled vs blank, no red X) with a Tier 2 close. Highlight one "Up next" card in tonight's three with its 5-minute starter. Leave Cooper's walks on timed reminders.
- **Food:** Weekday dinner rotation as a ready **loadout**. Keep `food.js` `Last time` quick-picks; give cooked dinners and weekly upgrades a Tier 2 close via `cook.js`. Zero calorie guilt.
- **Train/Body:** Reference standard. Add only a Tier 3 workout-end receipt (beats vs `Last time`, one next-time cue).
- **Money:** One active milestone, one lever (`tryPace`). Quiet Tier 2/3 receipts on cleared bills or debt milestones.
- **Home (side location):** Low-drama upkeep. Tier 1 routine checks; monthly tasks get "Done for the month" and hide until next cycle. Zero overdue piles.
- **Growth:** Biggest clarity win. Metaphor headings (`the Lamp`, `the sitting`, `the Scroll`, `The Ledger`, `the Library`) force readers to decode labels first. Keep nav labels and `growth.json` untouched; add plain-English one-line cues under active headings (*Today's question*, *Lessons*, *Saved lines*) and collapse unused parts so one sitting stands out. Keep `growth.js`'s rule: *"Nothing here counts streaks or scores: only what you write or log shows, and a blank stays blank."*
- **Pursuits (in progress):** Cap **Active bench** at one or two hobbies; hide unstarted ones.
- **Settings:** No gamification—one sound/haptic toggle only.

## 5. Reading Hooks (Pursuits > Reading + Growth)

- **One-tap bookmark:** Log `chapter / page / %` across Cassius's readings and Donald's books. Surface **"Last time: [position]"** automatically.
- **Chunk-sized questions:** Size *one* prompt strictly to what was just read—never spoilers or study guides. Cassius and Jarvis read live position to tailor conversation.
- **"One more turn" exit:** After logging, show the next natural pause (e.g., end of chapter) plus an optional short breadcrumb (*"Next time, watch for…"*). Showing his own breadcrumb first removes ADHD reload friction.
- **Kept lines + branches:** Save quotes straight into the shared commonplace shelf. Finishing a book adds a one-line takeaway and reveals next choices (*deeper*, *counter-view*, *for fun*).
- **Five-minute floor:** One-tap *"Read 2 pages"* starter for tired nights.

## 6. Missed Days and Benders

- **No broken chains:** Blank days stay neutral; never reset to zero or count missed days.
- **No extra pings:** Stick to the existing support plan—tonight's three (~5:15pm ET), quiet-log check-ins (days 2 and 5), and monthly review.
- **Single-action restart:** Extend Today's Welcome Back card (`v3-back`) to hide stale noise and offer one 5-minute action—no catch-up list, no lecture.
- **Optional "off rhythm" toggle:** Simplifies Today to essentials (Mind · Spirit · Body + one cue) on rough weeks. No comeback-XP gimmicks.
- **Quiet cleanup:** Stale unchecked one-offs drift to an optional drawer for monthly review.

## 7. Two Ideas Between the Lines

1. **Monthly Proof Receipt:** Inside the monthly review, one private card of earned facts (sessions trained, new bests, chapters/books moved, debt direction, pursuits touched)—counters ADHD time-blindness and grounds "becoming a more attractive man" in real evidence.
2. **Trap-Breaker Loadouts:** Mon–Thu 6:30–5 shifts make exhausted evenings vulnerable to autopilot. Let Donald pre-save one-tap fallback nights (*Tired Thursday*, *Low-spend weekend*): a 5-minute Mind/Spirit/Body floor, pre-picked dinner, and 2-page reading cue—deciding once while fresh.

## 8. What to Avoid

- Streaks, flames, streak freezes, "don't break it" prompts (Duolingo burnout).
- XP, levels, coins, gems, leaderboards, loot boxes (extrinsic rewards crowd out intrinsic drive; Deci, Koestner & Ryan).
- Red overdue dots, catch-up backlogs, shame copy, extra nag pings.
- Rewarding app opens over off-screen action.
- Metaphor-only labels; social comparison feeds.

## 9. Phased Build Order (Smallest First)

1. **Completion feel + Growth cues:** Wire Tiers 1–3 into Today (`msb`), Train (`New best` + end receipt), and Growth (sitting done); add plain Growth subtitles. *Pass/fail:* feedback feels crisp, not noisy; Donald names each visible Growth section without docs.
2. **Reading loop:** Bookmark sync, `Last time` breadcrumb, single chunk-sized prompt, kept-line save, *Read 2 pages* starter. *Pass/fail:* active books stay current for two weeks and feed real Cassius/Jarvis talk; cut fields to one tap if it feels like homework.
3. **Decision hooks:** Highlighted "Up next" in tonight's three, `cook.js` beat, monthly Home reset, `tryPace` milestone framing, Trap-Breaker loadouts. *Pass/fail:* used on tired Mon–Thu nights; zero Home overdue pile after gaps.
4. **Quiet meta loop:** Rungs for one chosen Pursuit, finished-book branches, Monthly Proof Receipt. *Pass/fail:* first monthly review triggers one real pivot or choice; else slim or drop.
5. **Gap audit:** Test Welcome Back and *off rhythm* mode after a gap. *Pass/fail:* zero guilt, zero backlog, one-tap restart.

## 10. Three Riskiest Assumptions

1. **Calm receipts hold attention.** Outside barbell PRs, subtle feedback may feel flat. *Audit:* watch organic opens after two weeks; add juice only to weak tabs, never XP.
2. **Bookmark + breadcrumb won't feel like homework.** With unmedicated ADHD, extra fields stall capture. *Audit:* keep optional/one-tap; if logging lags while reading continues, capture position in chat.
3. **Subtitles alone fix Growth.** Density or prose length may be the real barrier. *Audit:* walk through once with Donald; hide secondary sections before adding more helper text.
