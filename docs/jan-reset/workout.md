# Workout Plan — January Reset 2027

> Status: Round 1 Design (Antigravity -> Jarvis adversarial review).
> Scope: Design only. Do NOT modify `plan.json` or `opus-data` yet.
> Start date: **Fri 2027-01-01** (baseline weigh-in & calibration; Week 1 begins Sat 2027-01-02).

---

## 1. Goals, Known Facts & Explicit Assumptions

| Item | Status | Notes |
|---|---|---|
| Primary goal | Confirmed | **Lean and ripped, not massive** — preserve muscle & athletic conditioning while dropping fat. |
| Earlier goal weight | `170 lb` | Recorded previously; confirm with Donald on Jan 1 (waist/photos matter more than hitting an arbitrary scale number). |
| Current weight | **`null` / unknown** | Latest weigh-in `191 lb` was `2026-11-15` (45 days stale as of Dec 30). Do **not** assume 191 lb. Baseline weigh-in on **Jan 1, 2027**. |
| Height / Age | `5'7"` / `29` | Per `BRIEF.md`. |
| Schedule | Confirmed | **Sat & Sun mornings; Tue & Thu after work (~5:30 PM+)**. Target **45–60 min** per session. |
| Gym | **South Hanover YMCA** | `650 Fairview Dr, Hanover, PA 17331` (`717-632-0294`). **Verify Sunday access:** Hanover YMCA site (`hanoverymca.org/locations`) lists staffed hours Mon–Thu 8a–8p, Fri 8a–5p, Sat 8a–12p, **Sun 24/7 access** — while `ymca.org` lists **Sun Closed**. Confirm keycard 24/7 access directly; backup on the same membership is **North Hanover YMCA** (`500 George St`, Sat 6a–4p, Sun 10a–2p). |
| Equipment | **`[YMCA-VERIFY]`** | Pending Jarvis's equipment check. Every exercise below has `[YMCA-VERIFY]` where specific stations aren't confirmed, plus **2 swaps** (alternate station + home 10-ft pad fallback). |
| Home fallback | Confirmed | **10-ft pad/cushion, bodyweight only** (no rack/DBs assumed). |
| Cardio preference | Confirmed | Loves the **Assault Bike** (air bike); all other cardio only if it has a clear purpose. |
| Constraints | Confirmed | **~50% nasal breathing**, physical electrician job (Mon–Thu + frequent Fri OT), ADHD (no meds — low friction & tight session clocks matter), periodic benders, retatrutide *(record only; never advise dose/schedule)*. |
| Prior split | Confirmed | Sat squat / Sun upper / Tue hinge / Thu overhead. |
| Starting weights | **`null` everywhere** | Never invent. Week 0/1 (Jan 2–7) sets baseline weights at RPE 7–8 (2–3 reps in reserve). |

---

## 2. Split Architecture (4-Day Upper / Lower)

Keeping Donald's proven rhythm (**Sat squat / Sun upper / Tue hinge / Thu overhead**) makes sense because **Sat + Sun are back-to-back** (must split lower vs. upper to avoid overlapping systemic fatigue!) while **Tue + Thu** have Wed rest between them.

| Day | Window | Session | Purpose | Fatigue / Work Interaction |
|---|---|---|---|---|
| **Sat** | Morning | **Lower A — Squat & Quad** | Main squat strength, quad/adductor muscle, abs + optional easy Assault Bike | Fresh weekend morning; zero work-shift fatigue. |
| **Sun** | Morning | **Upper A — Horizontal Push/Pull** | Bench/horizontal press, horizontal row, arms/lateral delts + **purposeful Zone 2 Assault Bike** | Upper body fresh after Sat lower; Sunday morning primes week. |
| **Tue** | ~5:30 PM | **Lower B — Hinge & Posterior** | Posterior chain, single-leg balance/hypertrophy, loaded carry/core + short nasal flush | **Post-electrician shift.** Spinal-compression cautious: cap grinders, trap-bar/RDL/machine hinge options built in. |
| **Thu** | ~5:30 PM | **Upper B — Overhead & Vertical** | Overhead press, vertical pull, upper chest/rear delts + **Assault Bike intervals** | Ends lifting week before Fri OT; high-output bike finish feels rewarding. |

**Why NOT Push/Pull/Legs or Full Body?**
- 4-day PPL leaves legs hit only 1x/week (suboptimal during fat loss) or shifts unevenly week-to-week.
- Full-body back-to-back Sat+Sun crushes recovery and creates too many decisions for a 45–60 min ADHD-friendly session.

---

## 3. Nasal Breathing Constraint (~50% Patency) — Practical Rules

Training *around* ~50% nasal flow (rather than pretending it doesn't exist or forcing miserable breath-holding):

1. **Lifting sets (all days):** Do **not** force nasal-only breathing on working sets. Inhale through nose *or* nose+mouth before bracing, brace trunk, and exhale smoothly through the mouth at lockout/top of rep. Never hold breath into dizziness.
2. **Rest periods:** Stick to full recovery (`compound: 180 s`, `accessory: 120 s`, `isolation: 75 s` — matches `js/core.js:343` defaults). If breathing hasn't settled by 180 s on a squat/hinge, **take an extra 30 s** rather than starting the next set air-starved.
3. **Assault Bike — 2 Purposeful Modes Only:**
   - **Mode 1 · Aerobic Base (Sun, 15–20 min steady):** Purpose = fat-loss energy turnover, recovery, lowering resting HR. Normally people use "nasal-only" as the Zone 2 proxy, *but at ~50% nasal flow that caps effort artificially low.* Use the **short-phrase talk test / RPE 5–6** (steady, sustainable, mouth breathing allowed gently if nose clogs) + track avg watts/calories across weeks.
   - **Mode 2 · Power Intervals (Thu, 8–10 min):** Purpose = VO2 / conditioning work Donald enjoys without junk volume. Protocol: **8 rounds × 15–20 s hard / 40–45 s easy** (mouth breathing **allowed** during hard work; focus on calm nasal recovery exhales during easy phase to drop HR quickly).
4. **Medical note (non-diagnostic):** If chronic ~50% nasal blockage disrupts sleep or exercise tolerance, worth raising with a doctor/ENT. Opus only tracks `strips` (nose strips) neutrally in `js/breath.js`.

---

## 4. Warm-Up Protocol (5–7 Min, Zero Fluff)

Long 20-minute mobility circuits kill ADHD momentum. Every session uses the **same 3-step template**:

1. **Raise (2 min):** Easy Assault Bike `[YMCA-VERIFY]` (or brisk walk / 60 s jumping jacks + marching).
2. **Open (2 min):** 2 targeted dynamic drills — *Lower:* 8 hip airplanes/leg swings + 8 deep goblet/bodyweight pry squats. *Upper:* 10 band pull-aparts (or prone Y-T-W) + 8 dead-hang/scapular shrugs + 8 thoracic rotations.
3. **Ramp (2–3 min, first lift only):**
   - Bar / light (~40% working wt) × 8
   - ~65% × 4
   - ~85% × 2 → *Rest 90 s, start working sets.*

*(Bad-day version: skip step 1–2 if pressed, just do 2 quick ramp sets!)*

---

## 5. Full 4-Day Program (With `[YMCA-VERIFY]` & 2 Swaps Each)

All lifts align with Opus's `js/library.js` IDs/types/loads (`compound`/`accessory`/`isolation`, `barbell-lower`/`barbell-upper`/`dumbbell`/`machine`/`cable`/`bodyweight`). **All `start` weights = `null`.**

### Day 1 — Saturday AM: Lower A (Squat & Quad) · ~50 min

| # | Exercise *(Plan ID)* | Sets × Reps | Rest | RIR | Swap A *(Gym Alt — if taken/missing)* | Swap B *(Home 10-ft Pad)* |
|---|---|---|---|---|---|---|
| 1 | **Back squat** *(or High-bar)* `[YMCA-VERIFY: squat rack]` | 3–4 × 6–8 | 180 s | 2 | Leg press `[YMCA-VERIFY]` or Hack squat / Goblet squat (DB) | Tempo bodyweight squat (3-1-1, 4 × 12–20) or Bulgarian split squat (couch/pad) |
| 2 | **Dumbbell Romanian deadlift** `[YMCA-VERIFY: DBs]` | 3 × 8–12 | 120 s | 1–2 | Hamstring curl machine `[YMCA-VERIFY]` or 45° back extension | Single-leg hip hinge (slow 3s eccentric) |
| 3 | **Bulgarian split squat** (DB or BW) `perSide` `[YMCA-VERIFY: bench/DBs]` | 3 × 8–10 /leg | 90 s | 1–2 | Reverse lunge (DB) or Step-up | Split squat / Reverse lunge (BW, slow tempo) |
| 4 | **Standing/Seated calf raise** `[YMCA-VERIFY]` *(optional)* | 2–3 × 12–15 | 75 s | 1 | DB single-leg calf raise on step | Single-leg calf raise on stair/floor |
| 5 | **Hanging knee raise / Cable crunch** `[YMCA-VERIFY]` | 3 × 10–15 | 75 s | 1 | Ab-wheel / Decline sit-up | Dead bug or Hollow-body hold (30–45 s) |

*Optional cardio:* **Easy Assault Bike 8–10 min** if time/energy good `[YMCA-VERIFY: air bike]` (purpose: extra calorie burn + quad flush; **cut first** on low-recovery days).

### Day 2 — Sunday AM: Upper A (Horizontal Push/Pull) · ~55 min

| # | Exercise | Sets × Reps | Rest | RIR | Swap A *(Gym Alt)* | Swap B *(Home 10-ft Pad)* |
|---|---|---|---|---|---|---|
| 1 | **Barbell bench press** `[YMCA-VERIFY: flat bench]` | 3–4 × 6–8 | 180 s | 2 | DB bench press `[YMCA-VERIFY]` or Machine chest press / Hammer Strength | Slow push-ups or feet-elevated push-ups (3s down, pause) |
| 2 | **Chest-supported DB/machine row** `[YMCA-VERIFY]` *(protects lower back after Sat squat)* | 3–4 × 8–12 | 120 s | 1–2 | Seated cable row `[YMCA-VERIFY]` or Single-arm DB row | Prone T/Y/W raises + isometric towel row *(honest gap: no pure BW heavy pull without bar/bands)* |
| 3 | **Incline DB press** (30°) `[YMCA-VERIFY: adj. bench]` | 3 × 8–12 | 120 s | 1–2 | Incline machine / Smith press `[YMCA-VERIFY]` | Deficit / Decline push-up (hands on pad edge/books) |
| 4 | **Cable lateral raise** `[YMCA-VERIFY: cable]` | 3 × 12–15 | 75 s | 1 | DB lateral raise | Waiter/side plank + pike shoulder taps *(weak BW match — flag honestly)* |
| 5 | **Superset:** **Rope triceps pushdown** + **EZ/DB curl** `[YMCA-VERIFY]` | 3 × 10–15 each | 60 s | 1 | Overhead DB triceps ext + Hammer curl | Diamond push-ups + towel/bag curl *(approx)* |

*Purposeful Cardio:* **Assault Bike Mode 1 (Aerobic Base) — 15 min steady** `[YMCA-VERIFY: air bike]` (swap: incline treadmill walk 20 min, purpose: aerobic base + recovery).

### Day 3 — Tuesday PM (~5:30 PM): Lower B (Hinge & Posterior) · ~45–55 min

| # | Exercise | Sets × Reps | Rest | RIR | Swap A *(Gym Alt)* | Swap B *(Home 10-ft Pad)* |
|---|---|---|---|---|---|---|
| 1 | **Trap-bar deadlift** *or* **Barbell RDL** `[YMCA-VERIFY: trap bar / platform]` *(pick whichever feels cleaner post-work)* | 3 × 5–8 (TB) / 6–8 (RDL) | 180 s | 2 | Seated/lying leg curl + Heavy DB RDL (saves lumbar on heavy job days!) | Single-leg glute bridge + tempo good-morning (hands behind head) |
| 2 | **Goblet squat** or **Leg press** `[YMCA-VERIFY]` *(light-moderate, quad volume 2x/wk)* | 3 × 10–12 | 120 s | 2 | Walking DB lunge | Pause bodyweight squat (3 s bottom) |
| 3 | **Lying/Seated leg curl** `[YMCA-VERIFY]` | 3 × 10–15 | 75 s | 1 | Stability-ball / Nordic eccentric (partner/anchor) | Towel hamstring slide / Glute-bridge walkout on pad |
| 4 | **Farmer's carry** *(optional, grip + core + traps)* `[YMCA-VERIFY: space/DBs]` | 3 × 30–40 yd | 90 s | — | Heavy DB suitcase march (in place) | Suitcase hold w/ loaded backpack or Plank shoulder taps |
| 5 | **Plank / Pallof press** `[YMCA-VERIFY: cable]` | 3 × 30–45 s / 10–12 | 60 s | — | Dead bug | Side plank (30 s/side) |

*Finish:* **5 min easy nasal-focus cooldown walk** (drops post-work nervous system before heading home to evening ritual!).

### Day 4 — Thursday PM (~5:30 PM): Upper B (Overhead & Vertical) · ~50–55 min

| # | Exercise | Sets × Reps | Rest | RIR | Swap A *(Gym Alt)* | Swap B *(Home 10-ft Pad)* |
|---|---|---|---|---|---|---|
| 1 | **Standing/Seated DB or Barbell overhead press** `[YMCA-VERIFY]` | 3–4 × 6–8 | 180 s | 2 | Landmine / Machine shoulder press `[YMCA-VERIFY]` | Pike push-up (elevate feet as stronger) |
| 2 | **Lat pulldown** *or* **Assisted/BW pull-up** `[YMCA-VERIFY: pull-up bar/lat pulldown]` | 3–4 × 8–12 | 120 s | 1–2 | Neutral-grip cable pulldown or Single-arm DB row | Doorway towel isometric / prone swimmer *(weak BW match — optional doorway bar ONLY with Donald's approval later, price TBD, never assume owned!)* |
| 3 | **Cable fly / Pec deck** `[YMCA-VERIFY]` | 3 × 10–15 | 75 s | 1 | Flat DB fly | Wide slow push-up |
| 4 | **Face pull** *or* **Rear-delt machine** `[YMCA-VERIFY]` | 3 × 12–15 | 75 s | 1 | Bent-over DB rear-delt raise | Prone Y-T-W raises |
| 5 | **Superset:** **Hammer curl** + **Overhead rope/DB triceps ext** `[YMCA-VERIFY]` | 2–3 × 10–15 each *(optional)* | 60 s | 1 | Standard DB curl + Dips | Close-grip push-up + bag curl |

*Purposeful Cardio:* **Assault Bike Mode 2 (Intervals) — 8 rounds: 20 s hard / 40 s easy** `[YMCA-VERIFY: air bike]` (~8 min total; swap: rower 8 × 20/40 or hill/stair sprints). Matches Opus's built-in `conditioning: { rounds, work, rest }` timer!

> **Key honesty note on `South Hanover YMCA` equipment:** Many smaller YMCAs lack a dedicated **Assault Bike** (may have Schwinn Airdyne, Concept2 BikeErg, spin bike, or rower) and may have **no trap bar** or **only 1 squat rack**. Jarvis must verify exact floor inventory before Jan 2. If South Hanover lacks an air bike, check North Hanover (`500 George St`) or lock the Swap A cardio option.

---

## 6. Progression Rules, Deficit Guardrails & Deloads

### Double Progression (Aligned 100% With `js/training.js`)
- Stay in `reps: [lo, hi]` across all working sets.
- Build reps up until **every set hits `hi`** with clean form and >=1 RIR.
- Next session: Opus suggests **`step()` increase** (`barbell-lower +10 lb`, `barbell-upper +5 lb`, `dumbbell` next size in `dumbbells[]`, `machine +10 lb`, `cable +5 lb`, `bodyweight +1 rep`) and resets target reps to `lo`.
- **Two sessions in a row below `lo`** → automatic **10% weight reset** (`js/training.js:87-90`).
- **Calorie-deficit guardrail (lean-out specific):** During a deficit with physical labor, *maintaining* strength while waist drops is winning! Stop compound lifts at **1–2 RIR** (no grinding ugly reps, no forced negatives). Add weight only when form speed is crisp.

### Deloads (Scheduled + Autoregulated)
- **Scheduled:** Every **7th week** (Weeks 7, 14, 21, ...). Same schedule, **keep weight ~85–90%** (or same weight), **cut sets in half (2 sets/lift)**, **3–4 RIR**, skip Mode 2 intervals (keep easy walk/bike). Show up anyway — preserves the gym identity habit!
- **Triggered early** if **any 2 occur in the same week**: (a) 2+ lifts stall below `lo` reps, (b) sleep <6h × 3+ nights, (c) heavy Fri OT + noticeable joint/low-back ache, or (d) coming out of a **Red/bender day**.

### Catch-Up Rule (Avoiding Domino Chaos)
Never try to cram 4 lifts into Fri/Sat/Sun/Mon after missing Tue. If you miss 1 workout, push it 1 day *only* if it doesn't compress Lower A + Lower B within 48 hours; otherwise use Opus's built-in catch-up summary or move cleanly to the next scheduled day.

---

## 7. Bad-Day Minimum (~20 Min) & Home 10-ft Pad Fallback

Activated with **one tap** in Opus (see `opus.md`). **Counts as a full completed win** on Today — protects momentum on ADHD crash days, brutal job shifts, or post-bender recovery.

| Day | Gym Bad-Day Minimum (~20 min) | Home 10-ft Pad (~15–20 min, zero equipment) |
|---|---|---|
| **Sat (Lower A)** | Squat (or Leg press) **2 × 6–8** @ RIR 2–3 + DB RDL **2 × 10** + 4 min easy bike | 3 rounds: 15 tempo squats, 10/leg reverse lunges, 30 s dead bug |
| **Sun (Upper A)** | Bench (or machine press) **2 × 6–8** + Row **2 × 10** + 5 min easy bike | 3 rounds: 10–15 slow push-ups, 30 s prone Y-T-W hold, 30 s side plank |
| **Tue (Lower B)** | RDL/Trap bar **2 × 6** (light-mod) + Leg curl **2 × 10** + 5 min walk | 3 rounds: 12/leg glute bridge, 10/leg split squat, 30 s hollow hold |
| **Thu (Upper B)** | OHP **2 × 6–8** + Lat pulldown **2 × 10** + **4 rounds** bike 15s/45s | 3 rounds: 8–12 pike push-ups, 12 diamond/incline push-ups, 45 s plank |

*(Safety line: if severely hungover, dehydrated, or acutely unwell on a Red day, skip lifting entirely and take a 10-min easy walk + electrolytes — see `habits.md`.)*

---

## 8. Steps / NEAT & Sleep

- **Steps / NEAT:** Workday baseline for an electrician is **`null` / unknown** (measure from iPhone Health/watch Jan 1–7 — don't invent!). Target rule once measured:
  - *Workdays:* natural job activity (likely high — verify). Don't chase pointless extra steps if exhausted.
  - *Non-workdays (Sat/Sun/days off):* **minimum 8,000 steps** `[ASSUMPTION — revise once Jan 1–7 avg is known]` so weekend NEAT doesn't crater to 1,500 steps during the cut.
- **Sleep:** `GUIDE.md` / `example-plan.js` show `lightsOut: "21:30"`, `wake: "05:00"` (7.5 h **in bed**, often only ~6.5–7 h actual sleep). Confirm Donald's real bedtime/wake on Jan 1. **High-leverage cut lever:** nudging `lightsOut` toward `21:00` (if feasible) protects lean mass and blunts late-night weed cravings (fewer tired-and-bored hours past 9 PM). Note **first 10–14 days quitting weed** can temporarily disrupt sleep — do *not* escalate training volume during that window.

---

## 9. Baseline (Jan 1, 2027) & Progress Testing

Track quarterly (**Jan 1 · Apr 1 · Jul 1 · Oct 1 · Dec 31, 2027**) so December Donald sees undeniable proof. All blanks stay `null` until measured!

| Metric | How to Measure | Cadence | Baseline (`2027-01-01`) |
|---|---|---|---|
| **Scale weight** | Fasted AM, post-bathroom, same scale; use **7-day rolling avg** for decisions | 3–7x/wk | `null` *(stale: 191 lb on 2026-11-15)* |
| **Waist (navel)** | Relaxed exhale, tape level at navel, average of 2 readings (`in`) | Every 2–4 wks + quarterly | `null` |
| **Optional tape** | Chest, relaxed/flexed upper arm, mid-thigh (`in`) | Quarterly | `null` |
| **Physique photos** | 3 angles (front, side, back), same morning light & spot, relaxed. Stored in **`opus-data/body-photos/`** (separate from `hair/`!) | Monthly/Quarterly | `null` |
| **Strength benchmarks** | Best e1RM (Epley: `w × (1 + r/30)` per `js/core.js:42`) on: (1) Squat pattern, (2) Hinge pattern, (3) Bench/OHP, (4) Row/Pulldown | Logged organically Week 1 (`Jan 2–7`) + quarterly | `null` |
| **Assault Bike benchmark** | **5-minute total calories (or watts)** at sustainable max effort (same damper/machine) | Quarterly (optional Wk 2 start) | `null` |
| **Adherence** | Workouts completed (full + bad-day counted apart!) out of 4/wk | Weekly | `null` |

*(No single scale spike causes a calorie panic. Decisions trigger only on 14–21 day 7-day-avg trend + waist direction!)*

---

## 10. Open Items to Verify Before Jan 2
1. **Jarvis:** Exact South Hanover YMCA equipment list (rack count, trap bar, air bike model, DB max weight/increments, cable stations, lat pulldown, leg press, leg curl).
2. **Donald:** Confirm Sunday South Hanover 24/7 access vs. North Hanover backup; confirm real `wake`/`lightsOut`; record Jan 1 weight, waist, and photos; share current phone/watch step average (if tracked).
