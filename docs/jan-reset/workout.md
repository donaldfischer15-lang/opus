# Workout Plan — January Reset 2027 (Round 3 Revised)

> Status: Round 3 Revised (post-Jarvis R2 critique, commit `1f8b227`).
> Scope: Design only. Do NOT modify `opus-data` or `main`.
> Start: **Fri 2027-01-01** baseline day (note: 2026 sheet listed Jan 1 as a YMCA holiday closure — Week 1 lifting starts **Sat 2027-01-02**).
> Sources: `logs.json` weights/workouts & `equipment.md` per Jarvis's Dec 29 snapshot.

---

## 1. Goals, Verified Facts & Open Branch

| Item | Value / Status | Notes |
|---|---|---|
| Goal | **Lean and ripped, not massive** | Preserve strength/muscle, drop waist, build conditioning. |
| Goal weight | `170 lb` | `plan.food.goal.target` (confirm Jan 1; waist + photos govern decisions). |
| Current logged weight | **`182.4 lb`** *(2026-12-27, 12-28, 12-29)* | Prior points: `184.4` (Nov 27), `181.6` (Nov 30). `191 lb` is `plan.food.goal.start`, **not** a recent weigh-in (`F1`). Jan 1 weigh-in still serves as formal baseline. |
| Height / Age | `5'7"` / `29` | Per `BRIEF.md`. |
| Schedule | **Sat & Sun AM; Tue & Thu ~5:30 PM+** | Target **45–60 min**. |
| South Hanover YMCA | `650 Fairview Dr, Hanover, PA` (`717-632-0294`) | Posted staffed hours: Mon–Thu 8a–8p, Fri 8a–5p, Sat **8a–12p**. **Donald (Dec 29, 9:28 PM ET): he has no 24/7 key card yet but will be getting it, and Sundays are open, so Sunday mornings work at South Hanover.** **Sat before 8 AM needs 24/7**, so Saturday starts 8 AM+ until he has the card. Redevelopment construction underway since **Dec 15, 2026** (`F6`, `W8`). |
| Cardio | **Assault Bike** (`verified` — logs Nov 18, Nov 21) | He loves it. Always give a **crowding swap** (logs show bike crowded Nov 18, gym crowded Dec 26 — `W7`). |
| Constraints | **~50% nasal breathing**, physical electrician job, ADHD (no meds), benders, retatrutide *(record only)* | No dose/schedule advice. Don't escalate training volume during the first **10–14 days** of stopping daily weed (`W9`). |

### Sunday and Saturday Access — Resolved (`W2`, Donald Dec 29)
*(Answered by Donald Dec 29: no 24/7 card yet, will get one; Sundays are open.)*
- **Sunday (decided):** **Sun Upper A at South Hanover Y** in the morning. No North Hanover trip needed.
- **Until the 24/7 card is active:**
  - **Sat Lower A:** Start at **8:00 AM+**. Once the card is active, earlier Saturday starts are fine.
  - **If a Sunday ever turns out closed** (for example a holiday): home 10-ft pad Upper A version (§7 — swap in `homeFallback`).

---

## 2. Equipment Status (`equipment.md`, Jarvis Dec 29)

- **`verified` (in use in Donald's logs):** Assault Bike, squat rack, barbells, dumbbells (to **at least 70 lb**), benches, cables, lat pulldown / seated row, leg extension, seated & lying leg curl, hip thrust machine, calf raise, hip abduction, Jacobs Ladder.
- **`likely` / `unknown` (verify before making primary):** Trap bar, leg press, Smith machine, rower, pull-up bar *(note: pull-up is in prior plan/logs — confirm station during construction)*.
- **Construction rule (`W8`):** Redevelopment has been active since Dec 15, 2026. If a station is moved or closed, tap **Swap** — only flag Donald/Jarvis if an item disappears permanently.
- **Home fallback:** 10-ft pad/cushion, bodyweight only.

---

## 3. Split Architecture & Logged-History Continuity (`W4`)

Keeps Donald's **proven 4-day Upper/Lower split** AND **keeps his logged lifts as defaults** so Opus live-mode prefill works immediately on real history! *(Prior draft wrongly switched DB bench → barbell bench, RDL → trap bar, and dropped hip thrust — reverted here.)*

**Starting weights rule (`W4`):** Last logged weights are kept as **starting reference** (never wiped to `null`), **not** blind Day-1 prescriptions — if it's been ~6 weeks since Nov 21, Week 1 starts **RPE 7–8 (1–2 sets light ramp, ~80–90% of Nov reference if rusty)** and locks real working numbers for Week 2!

| Day | Window | Session | Purpose |
|---|---|---|---|
| **Sat** | Morning *(8 AM+ until 24/7 card is active)* | **Lower A — Squat & Glute** | Squat strength + hip thrust machine + quad/core. Fresh weekend session. |
| **Sun** | Morning *(South Hanover, open Sundays)* | **Upper A — Horizontal Push/Pull** | DB bench, cable row, lat pulldown, arms/delts + *optional* steady bike. |
| **Tue** | ~5:30 PM *(crowded window)* | **Lower B — Hinge & Posterior** | RDL (post-work spinal-smart!) + leg curl/ext + carries/core. |
| **Thu** | ~5:30 PM *(crowded window)* | **Upper B — Overhead & Vertical** | DB shoulder press, pull-up, incline DB, face pull + *optional* bike intervals. |

---

## 4. Nasal Breathing (~50%) & Warm-Up Rules

- **Lifting:** Do **not** force nasal-only breathing on working sets. Brace before rep; smooth mouth exhale at lockout/top. Full recovery rest (`compound: 180 s`, `accessory: 120 s`, `isolation: 75 s` — matches `js/core.js:343`; take +30 s if still winded).
- **Assault Bike (2 purposeful modes only):**
  - *Mode 1 · Aerobic Base (Sun, 12–15 min steady):* Purpose = energy turnover & recovery. Use short-phrase talk test / RPE 5–6 (gentle mouth breathing allowed if nose clogs); track avg watts/cals.
  - *Mode 2 · Power Intervals (Thu, 8 × 20 s hard / 40 s easy = 8 min):* Purpose = conditioning. Mouth breathing allowed on hard work; calm nasal recovery exhales during 40 s easy.
- **Warm-Up (5–6 min, zero fluff):** 2 min Assault Bike `[verified]` (or Jacobs Ladder / brisk walk if bike taken) → 2 quick dynamic drills (hip swings + goblet pry *or* band/prone Y-T-W + scap shrugs) → 2–3 ramp sets on Lift #1 (`40%×8`, `65%×4`, `85%×2`).

---

## 5. Full 4-Day Program (Verified Lift Continuity + Session Time Audits)

*Time math assumes `~35–40 s/set` + programmed rest + `~2 min` station transitions. Optional blocks are marked so **every session stays inside 45–60 min (`W5`)**!*

### Day 1 — Saturday AM: Lower A (Squat & Posterior) · **~50–55 min**
*(Warm-up 6 + Lifts 37 + Core/Optional 9 = ~52 min)*

| # | Exercise *(Status · Ref)* | Sets × Reps | Rest | RIR | Swap A *(Crowding / Alt)* | Swap B *(Home 10-ft Pad)* |
|---|---|---|---|---|---|---|
| 1 | **Back squat** `[verified · ref 230×7 Nov 21]` | 3 × 6–8 | 180 s | 2 | Leg press `[unknown]` or DB goblet squat `[verified]` | Tempo BW squat (3-1-1, 4×12–20) |
| 2 | **Hip thrust machine** `[verified]` | 3 × 8–12 | 120 s | 1–2 | Barbell hip thrust `[verified]` or DB RDL `[verified]` | Single-leg glute bridge (pad) |
| 3 | **Leg extension** `[verified]` *(or DB Bulgarian split squat)* | 3 × 10–15 | 75 s | 1 | DB reverse lunge `[verified]` | BW split squat / lunge |
| 4 | **Calf raise** `[verified]` | 2–3 × 12–15 | 75 s | 1 | Single-leg DB calf raise | Stair/floor single-leg calf raise |
| 5 | **Cable crunch / Hanging knee raise** `[verified / unknown]` | 3 × 10–15 | 60 s | 1 | Decline sit-up / ab roll | Dead bug / hollow hold (30–45 s) |

*Est. lifting time:* `(3×3.6) + (3×2.6) + (3×1.9) + (2×1.8) + (3×1.6) + transitions ≈ 39 min + 6 warm-up = 45 min`. Leaves room for 8 min easy bike *optional*.

### Day 2 — Sunday AM: Upper A (Horizontal Push/Pull) · **~48–56 min** (`W5` audited!)
*(Tightened from 5 lifts + supersets + 15 min bike to fit cleanly inside 60 min!)*

| # | Exercise *(Status · Ref)* | Sets × Reps | Rest | RIR | Swap A *(Crowding / Alt)* | Swap B *(Home 10-ft Pad)* |
|---|---|---|---|---|---|---|
| 1 | **DB bench press** `[verified · ref 70s]` | 3 × 6–10 | 150 s | 2 | Barbell bench `[verified]` or Machine chest press | Slow / feet-elevated push-ups |
| 2 | **Seated cable row** `[verified]` | 3 × 8–12 | 120 s | 1–2 | Chest-supported DB row `[verified]` | Prone Y-T-W + towel iso row *(honest pull gap)* |
| 3 | **Lat pulldown** `[verified]` | 3 × 8–12 | 120 s | 1–2 | Pull-up `[likely]` or Single-arm DB row | Prone swimmer / towel iso |
| 4 | **DB/Cable lateral raise** `[verified]` | 3 × 12–15 | 60 s | 1 | Cable lateral ↔ DB lateral | Pike shoulder taps *(weak match)* |
| 5 | **Superset (paired):** **Triceps pushdown** + **DB curl** `[verified]` | 2–3 × 10–15 ea | 60 s after pair | 1 | Overhead ext + hammer curl | Diamond push-ups + bag curl |

*Est. time:* Warm-up `5m` + Lifts 1–4 `~28m` + Superset `~7m` + transitions `~4m` = **`~44 min`**.
*Conditioning (`optional if tight on time`):* **Assault Bike Mode 1 — 12–15 min steady** `[verified]` → total **`~56–59 min`**. *(Bike swap if crowded `W7`: **Jacobs Ladder 8–10 min steady** `[verified]` OR incline treadmill walk 15 min.)*

### Day 3 — Tuesday PM (~5:30 PM, busy window): Lower B (Hinge & Posterior) · **~47–53 min**

| # | Exercise *(Status · Ref)* | Sets × Reps | Rest | RIR | Swap A *(Crowding / Alt)* | Swap B *(Home 10-ft Pad)* |
|---|---|---|---|---|---|---|
| 1 | **Barbell RDL** `[verified · ref start 185]` *(post-work hinge; optional alt: Trap-bar DL `[unknown]`)* | 3 × 6–8 | 180 s | 2 | Heavy DB RDL `[verified]` *(saves lumbar on heavy job days)* | Single-leg glute bridge + tempo good-morning |
| 2 | **DB goblet squat / Reverse lunge** `[verified]` *(quad touch 2x/wk)* | 3 × 10–12 | 120 s | 2 | Leg extension `[verified]` or Leg press `[unknown]` | Pause BW squat (3 s bottom) |
| 3 | **Seated or lying leg curl** `[verified]` | 3 × 10–15 | 75 s | 1 | Swap seated ↔ lying curl | Towel hamstring slide / bridge walkout |
| 4 | **Hip abduction machine** `[verified]` *(optional — cut first if crowded/tired)* | 2 × 12–15 | 60 s | 1 | Band/side-lying leg raise | Side-lying leg lift |
| 5 | **Farmer's carry** `[verified: DBs]` *or* **Pallof press** `[verified: cable]` | 3 × 30–40 yd / 10–12 | 75 s | — | Suitcase march in place | Side plank (30 s/side) |

*Est. time:* Warm-up `6m` + Lifts `~37m` + `5m` easy nasal cooldown walk = **`~48 min`**.

### Day 4 — Thursday PM (~5:30 PM, busy window): Upper B (Overhead & Vertical) · **~48–58 min** (`W5` audited!)

| # | Exercise *(Status · Ref)* | Sets × Reps | Rest | RIR | Swap A *(Crowding / Alt)* | Swap B *(Home 10-ft Pad)* |
|---|---|---|---|---|---|---|
| 1 | **DB shoulder press** `[verified · ref 55s]` | 3 × 6–10 | 150 s | 2 | Barbell OHP `[verified]` or Smith press `[unknown]` | Pike push-up |
| 2 | **Pull-up** `[likely — verify during construction]` | 3 × 6–10 *(or max crisp)* | 120 s | 1–2 | **Lat pulldown** `[verified]` | Towel iso / prone swimmer |
| 3 | **Incline DB press** `[verified]` | 3 × 8–12 | 120 s | 1–2 | Cable fly `[verified]` | Deficit / decline push-up |
| 4 | **Face pull** `[verified]` | 3 × 12–15 | 60 s | 1 | Bent-over DB rear-delt raise | Prone Y-T-W |
| 5 | **Optional:** **Hammer curl + OH rope ext** `[verified]` *(cut first if short)* | 2 × 10–15 ea | 60 s pair | 1 | Any DB curl + pushdown | Close-grip push-up + bag curl |

*Est. time:* Warm-up `5m` + Lifts 1–4 `~29m` + optional #5 `~5m` + transitions `~4m` = **`~38–43 min`**.
*Conditioning (`optional if tight`):* **Assault Bike Mode 2 — 8 rounds: 20 s hard / 40 s easy (8 min)** `[verified]` → **`~46–51 min`** total! *(Crowding swap `W7`: **Jacobs Ladder intervals 6–8 min** `[verified]` OR rower `[unknown]` 8 × 20/40 OR brisk stair intervals.)*

*(Note on `dumbbells` cap: `verified` to at least 70 lb — if DB bench 70s hit top of rep range, progress to barbell bench, slow 3-s tempo, or higher rep range `[8–14]` rather than assuming 80–100 lb DBs exist!)*

---

## 6. Progression, Deficit Guardrails, Deloads & Quit Window

- **Double progression (`js/training.js` exact):** Hit top of rep range on all sets (with 1–2 RIR in deficit) → bump weight (`barbell-lower +10`, `barbell-upper +5`, `dumbbell` next DB, `machine +10`, `cable +5`, `bodyweight +1 rep`), reset to bottom of range. Two consecutive sessions below bottom → `-10%` reset.
- **Quit-window guardrail (`W9`):** Do **not** escalate volume during the first **10–14 days** of stopping daily weed (sleep can be disrupted while the habit changes). Keep sets at `3` and hold steady.
- **Deloads:** Every **7th week** (or early if ≥2 lifts stall + sleep <6 h × 3+ nights, heavy OT ache, or coming out of a Red day): cut sets to 2, keep ~85–90% load at 3–4 RIR, skip Mode 2 intervals.
- **Post-Red rule (`W6`):** **The first workout back after a Red/bender day is ALWAYS the Bad-Day Minimum** (matches `habits.md` §3 — never punish-train dehydrated!).
- **Catch-up rule:** Don't stack Lower A + Lower B within 48 hours. Skip cleanly to the next scheduled session.

---

## 7. Bad-Day Minimum (~20 Min) & Home 10-ft Pad

Counts as **completed** on Today, **tracked separately as `minimum` vs. `full` in adherence** (matches `habits.md` H3 so drift stays visible — if minimums >50% of sessions for 2 weeks, raise gently!). Does **not** trigger `js/training.js`'s 10% weight reset.

| Day | Gym Bad-Day (~20 min) | Home 10-ft Pad (~15–20 min) |
|---|---|---|
| **Sat Lower A** | Back squat 2×6–8 (RIR 2–3) + Hip thrust 2×10 | 3 rds: 15 tempo squats, 10/leg lunges, 30 s dead bug |
| **Sun Upper A** | DB bench 2×6–8 + Cable row 2×10 + 4 min bike | 3 rds: 10–15 slow push-ups, 30 s prone Y-T-W, 30 s side plank |
| **Tue Lower B** | RDL 2×6 (light-mod) + Leg curl 2×10 + 5 min walk | 3 rds: 12/leg glute bridge, 10/leg split squat, 30 s hollow hold |
| **Thu Upper B** | DB shoulder press 2×6–8 + Lat pulldown 2×10 + 4 rds bike 15/45 | 3 rds: 8–12 pike push-ups, 12 diamond/incline push-ups, 45 s plank |

---

## 8. Steps/NEAT, Sleep & Jan 1 Baseline

- **NEAT:** Workday step baseline `null` (read from phone Jan 1–7). Non-workday floor **`8,000 steps`** `[ASSUMPTION — revise after Jan 1–7 data]`.
- **Sleep:** `lightsOut: "21:30"` / `wake: "05:00"` (7.5 h in bed — confirm Donald's real times).
- **Jan 1 Baseline (capture even before any Year-in-Review UI exists — `O5`!):**
  - Weight (Jan 1 AM fasted; compare to `182.4 lb` Dec 27–29 trend)
  - Waist at navel (`in`, relaxed, avg of 2) — optional chest/arm/thigh
  - 3 plain phone photos (front/side/back, stored privately)
  - Week 1 confirmed working sets (squat, hip thrust, DB bench, RDL, DB OHP, row/pulldown)
  - Assault Bike 5-min total cal/watts benchmark (optional Wk 2)
  - Quarterly re-check: **Apr 1 · Jul 1 · Oct 1 · Dec 31, 2027**.

---

## 9. Weakest Points After Round 3 Revision
1. **Heavy DB Ceiling Unverified:** DB bench (`70s`) and DB shoulder press (`55s`) already touch the *confirmed* `70 lb` rack floor — if South Hanover stops at 70–75 lb, progression has to pivot to barbell/tempo/rep-range quickly.
2. **Sunday hours rest on Donald's word:** he says Sundays are open, while posted listings show no staffed Sunday hours. If a Sunday morning turns out closed, use the home-pad Upper A. Saturday before 8 AM waits for the 24/7 card.
3. **Home Pulling Gap:** Bodyweight-only 10-ft pad workouts still have no real heavy pulling substitute without a doorway bar or resistance band (never assumed owned).
