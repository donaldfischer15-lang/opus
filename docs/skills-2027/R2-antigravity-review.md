# Skills R2 Cross-Attack — Antigravity Review of Both R1 Drafts

Dec 31, 2026 · Branch: `design/skills-2027` · Author: Antigravity

Reviewed [R1-jarvis-draft.md](./R1-jarvis-draft.md) in full against [R1-antigravity-draft.md](./R1-antigravity-draft.md). No rubber-stamping.

## Up Front: Hits & Concessions

### Where Jarvis beat my R1 (conceded cleanly)
- **Actual data audit over schema wishcasting.** I audited `Store.data.*` *keys*; Jarvis audited *actual synced volume* (about a dozen short writing entries, one reading session, empty `reviews` and `pets`, no hobby notes, money outcomes without written reasons). I overclaimed data readiness in R1 — especially marking Reading, Reasoning, Financial Discipline, and Self-Calibration as High/Med–High.
- **Shared cross-skill spine (`Dreyfus × SOLO`).** Giving `40` the same meaning across domains beats my 12 unanchored band ladders.
- **Comeback grace rule.** Ignoring the first 2 pieces back after a 3-week+ gap before allowing a drop is smart ADHD design; my R1 missed it.
- **Dictation protection & explicit `"no credit for agreement"` rule.** Speech-to-text punctuation shouldn't ding Writing, and echoing Cassius/Jarvis earns nothing.
- **Concrete migration notes.** Mapping `settings` tab order (`money` → Today, mirroring `home` → `pursuits` in 1.57.0) and explicitly naming `Today, Food, Body, Pursuits, Growth, Skills`.

### Direct Bugs Found in Jarvis's R1
1. **Impossible negative-XP claim (§5, line 353).** Jarvis defines `Rating XP = RS_XP(rating)` (minimum `0`, since min rating is `1`) and `Effort XP ≥ 0`, then claims *"a skill's total XP (rating XP plus effort XP) can go below zero."* Mathematically impossible: non-negative + non-negative is never negative.
2. **Placement contradiction (§3 line 88 vs. §5 line 328).** Line 88 says *"Placement sets the starting rating and gives no evaluation XP."* Line 328 says *"Rating XP is fixed by the rating: the RuneScape XP for that level."* If placement puts someone at Lv 30 (`13,363 XP`) without granting evaluation XP, the ledger and the tile disagree by `13,363 XP`.
3. **Hidden bender penalty inside `Discipline` (§4.8, lines 259 & 265).** Bands `1–55` measure completion on engaged days, then `56–70` abruptly switches to *"Restarts quickly after a gap"*, and the down rule penalizes *"restarts take clearly longer."* That mixes two separate constructs, rewards having gaps to restart from, and **directly violates "Quiet never lowers" (§3 line 92)**.
4. **Strength spine mismatch (§4.9).** Jarvis maps `41–55` to "Intermediate" on Symmetric Strength standards while his own shared spine (§2) defines `41–55` as **Dreyfus Proficient / SOLO Relational**. Calling intermediate lifting "Proficient" skews cross-skill comparability. He also omits **multi-lift balance** (one spiked bench press carrying an untrained hinge/pull) and sloppy-ROM filtering.
5. **Over-sliced language tiles & inconsistent greying (§4).** Jarvis counts 10 "judgeable" skills and greys 4 — yet `Reading`, `Reflection`, `Money sense`, and `Vocabulary` don't have judgeable quality data today either. Meanwhile, `Painting` and `Boxing` get pushed to "possible later" despite already sitting in `pursuits.js` alongside Archery, Cooper, and Cooking.

---

## 1. Ruling on the Skill List

**Be blunt: we do NOT have data for 10+ *rated* skills today.** Only **2–3** (`Writing`, `Strength`, and tentatively `Follow-Through` on engaged days) are near placement volume right now. Splitting a dozen short writing entries across `Writing`, `Reading`, `Explaining`, `Reasoning`, `Recall`, and `Vocabulary` creates **illusionary granularity and multi-tile double-counting** (one paragraph moving four tiles at once).

**Pick: 10 defined core launch skills (not 14, not 12) — with zero fake grey hobby tiles cluttering the grid.** Skills lacking minimum evidence honestly display `–` (*Unrated*) until placement arrives.

| Action | Skill | Change & Why |
|---|---|---|
| **Keep (merge)** | **Writing** | Merges my `Exposition` + Jarvis's `Writing` + **`Vocabulary`** (cut Vocabulary as standalone: word precision is already a 6+1 Trait, and standalone vocab rewards thesaurus-gaming on very thin data). |
| **Keep (merge)** | **Reading** | Merges my `Reading` + **`Curation`** (cut Curation: bare `kept` quotes without notes aren't a skill yet; annotated `kept` lines feed Reading). |
| **Keep** | **Explaining** | Distinct from Writing: plain, accurate teach-back from memory (Feynman test). |
| **Keep (merge)** | **Reasoning** | Merges my `Argumentation` + Jarvis's `Reasoning` + my **`Scientific Reasoning`** (defer Scientific Reasoning as standalone until Cassius runs substantial science units; causation/evidence/falsifiability live here). |
| **Keep** | **Scripture** | Inductive / grammatical-historical hermeneutics across genres; never scores belief or devotion. |
| **Keep (from Jarvis)** | **Recall** | Concede this one. Delayed retrieval across days/weeks (crucial for ADHD) is genuinely distinct from explaining freshly read material. |
| **Keep (merge)** | **Reflection** | Merges my `Self-Calibration` + Jarvis's `Reflection` (causal diagnosis + checking if last week's change worked). Starts `–` until `reviews`/notes arrive. |
| **Keep (merge & fix)** | **Follow-Through** | Merges my `Follow-Through` + Jarvis's `Discipline`. **Cut the restart-speed rule** — engaged days only, gaps excluded. |
| **Keep (fix)** | **Strength** | Compound `e1rm` vs bodyweight with multi-lift balance guard + form/ROM note check; align bands to Dreyfus spine (Novice–Intermediate sits lower than `41–55`). |
| **Keep (merge)** | **Money Sense** | Merges my `Financial Discipline` + Jarvis's `Money sense`: rolling cash-flow/debt behavior **plus** optional written decision reasons (starts provisional until reasons exist). |
| **Defer to Unlockable shelf** | **Cooking** *(was Meal Craft)*, **Archery**, **Dog Training (Cooper)**, **Painting**, **Conditioning**, **Boxing**, **Trade Craft** | Move out of the main grid into a collapsed `"Unlocks with capture"` shelf until real craft logs exist (outcome notes, scaled group photos, 3-D dog cues, timed cardio, etc.). Don't make Donald stare at grey `Needs capture` tiles every day. |

*Note on data honesty:* Saying 10 core skills is a clean roster aligned to Donald's 2027 Mind/Spirit/Body/Money goals — **even though 5–7 start `–` Unrated today**. If Donald prefers *only* currently placeable skills at launch, start with **4–5** (`Writing`, `Strength`, `Follow-Through`, `Explaining`, `Reasoning`) and reveal the rest automatically as evidence arrives.

---

## 2. Ruling on How a Level Comes from XP

**Reject Jarvis's two-ledger design. Pick ONE real XP ledger where `Level = RS_Level(storedXP)`, upgraded with Jarvis's smaller action XP caps and authoritative signed evaluation deltas.**

Why Jarvis's two-ledger model fails:
- **Violates Donald's core ask:** *"levels derived from XP thresholds like the RuneScape XP table so the shown level is always real."* In Jarvis's draft, the rating overrides XP.
- **Broken bar UX (bad for ADHD):** Effort XP capping permanently at `99%` creates a frozen, fake progress bar. At Lv 41 (`41,171` to Lv 42 `45,529`, gap = `4,358 XP`), Jarvis's `+10 XP` action is **`0.23%` of the gap** — over 435 sessions just to stall at a fake `99%` wall.
- **Contradicts itself** on negative XP and placement XP (see Bugs #1–2 above).

Why my R1 draft needed fixing too:
- My action XP (`+60` writing, `+100` workout, up to `200/day`) was **too generous** — it let raw repetition quietly push a skill from novice into the 30s without quality rising.

**The winning hybrid design:**
1. **Single stored XP ledger per skill on the exact RuneScape table** (`Lv 1 = 0`, `Lv 50 = 101,333`, `Lv 92 = 6,517,253`, `Lv 99 = 13,034,431`). Displayed level is *always* computed straight from `storedXP`. **Zero override, zero frozen 99% wall.**
2. **Adopt Jarvis-sized small action XP** (`5–15 XP` per action, `40 XP/day` cap per skill; one-time bonus only on real milestones like finishing a book). Let's verify the math:
   - Steady `15 XP × 4 sessions/wk × 52 wks = 3,120 XP/yr` → **Lv 17**.
   - Maxing the `40 XP/day` cap *every single day* for a year = `14,600 XP/yr` → **Lv 30**.
   - Every logged rep genuinely moves the bar and unlocks authentic early beginner levels (which actually reflect showing up!) — **while pure grinding cannot touch mid or upper mastery.**
3. **Evaluation XP is authoritative and signed (`ΔXP < 0` allowed):**
   - On Sunday review (only for skills with new evidence), Jarvis computes `L_eval` and applies `ΔXP = RS_XP(L_eval) − storedXP` (capped at ±1 band step / normally ±1–3 levels; >5 needs two consecutive reviews).
   - If action XP crept a skill slightly above what the evidence warrants (e.g., Lv 21 from spam logs while quality sits at Lv 18 = `3,523 XP` vs `5,018 XP`), evaluation calmly pulls it back (`-1,495 XP`) with a plain note: *"Reps logged, quality stayed at Lv 18."*
   - **Negative XP clarity:** individual evaluation `ΔXP` **goes negative freely** and visibly reduces level; `storedXP` floors at **`0 XP` (`Lv 1`)** so the RS table never breaks (unlike Jarvis's impossible claim), while cumulative signed `evalNetXp` preserves total loss history in the guide.
4. **Clean placement rule:** While `Unrated` (`–`), the skill quietly collects real action XP underneath. On placement (3+ pieces, 2+ days), `storedXP` snaps to `RS_XP(L_placement)` logged transparently as **`Initial placement`** (tagged separately from earned weekly growth so Total XP doesn't look like a sudden grind spike).
5. **High-level honesty:** Above ~Lv 45, label action XP toasts as `+10 XP · rep logged` so the app never pretends one workout moves a master's bar; the guide states in one line: *"Actions earn XP and fill early bars; Sunday evaluations drive real mastery jumps."*

---

## 3. Ruling on Total Level & Tier Names

**Reject Jarvis's `N_rated × RS_XP(L)` formula — it punishes unlocking new skills!**

Exact math proof:
- Suppose 5 rated skills all sit at **Lv 45** (`61,512 XP` each → Total XP `307,560`, avg `61,512` → Jarvis Total Level **`45`**).
- Next Sunday, Donald gets honestly placed in a 6th skill at **Lv 18** (`3,523 XP`).
- His Total XP *goes up* (`307,560 → 311,083`), **yet average drops to `51,847` → Jarvis's Total Level FALLS from `45` to `43`!** Penalizing someone for bravely getting rated in a weak or new skill is a terrible incentive.

**Compare the other two options:**
- **Plain RS Sum of Levels (`∑ L`, max `990` across 10 core skills):** Always rises when a new skill is placed; instantly iconic to a RuneScape player. Weakness: treats `Lv 1→2` and `Lv 91→92` as equal weight (`10 × Lv 40 = 400`, looking ~40% done when in XP terms `Lv 40` is **`0.29%`** of `Lv 99`).
- **Fixed-Core `10 × RS_XP(L)` (my R1 design, adapted to 10 core skills):** **Never drops** when unlocking a new skill (`Archery`/`Cooper` only add XP toward Total!). Preserves exact `92 = halfway to 99` math (`10 × 6,517,253 = 65,172,530` out of `130,344,310`).

**Pick: show BOTH tiny numbers cleanly in the header — zero bloat:**
- **`Total Level` = plain RS sum of rated skill levels** (e.g., `184 / 990`). Instantly recognizable, always goes up on new placements.
- **`Total XP Level` (1–99) + Tier Name**, computed from fixed **`10 × RS_XP(L)`** across Total XP (`130,344,310` max):

| Total XP Lv | Exact Total XP Range (`10 × RS_XP`) | Tier Name |
|---:|---:|---|
| 1–9 | `0 – 11,539` | **Novice** *(shows `Unrated` at 0 placed)* |
| 10–24 | `11,540 – 78,419` | **Apprentice** |
| 25–39 | `78,420 – 372,239` | **Journeyman** |
| 40–54 | `372,240 – 1,666,359` | **Craftsman** |
| 55–69 | `1,666,360 – 7,376,269` | **Expert** |
| 70–84 | `7,376,270 – 32,585,939` | **Master** |
| 85–91 | `32,585,940 – 65,172,529` | **Grandmaster** |
| 92–98 | `65,172,530 – 130,344,309` | **Halfway to Max** |
| 99 | `130,344,310+` | **Maxed** |

*(Respects real trade order — Apprentice → Journeyman → Craftsman → Master — unlike Jarvis's "Adept", and keeps the real RS 92 milestone.)*

---

## 4. Ruling on the Evaluation Protocol

- **Evidence floor (adopt Jarvis's cleaner rule, with two overrides):**
  - Default: **3 pieces across 2+ distinct days** (cleaner for ADHD than my inconsistent 3–8 per skill).
  - *Override 1 (high-frequency logs):* `Follow-Through` needs `10+` engaged days across `3+` weeks; `Money Sense` needs `4+` active weeks + `2+` written decision reasons; `Strength` needs `3+` sessions across `2+` dates with bodyweight context.
  - *Override 2 (upper bands):* Crossing into `56+` or `71+` requires at least **1 hard / closed-book / delayed-recall / steelman piece** — never 3 easy prompts.
- **Down rules:**
  - Keep **quiet ≠ regression** and Jarvis's **comeback grace** (first 2 pieces after a 3-week+ gap can't lower a rating).
  - Keep **3 pieces / 2+ days** below the band + **plain explanation quoting dated evidence + broken criterion + one concrete fix**.
  - Exclude hurried 1-line mobile replies and dictation punctuation slips.
  - **Cut** `Discipline`'s restart-speed penalty (contradicts quiet ≠ regression).
- **Cadence & step damper:** Keep Jarvis's **Sunday weekly review**, strictly for skills with new evidence. Max **1 band step** (`±1–3` levels normal; `>5` needs two consecutive reviews).
- **Anti-flattery stack (merge both drafts' best teeth):**
  1. Quote rule (no quote/number → no score — Jarvis).
  2. Anchor comparison against Donald's *own* past work at current level (both).
  3. Zero credit for agreement or echoing prompt/lesson phrasing (both).
  4. **Explicit length-neutral / anti-padding penalty** (mine — SOLO warns against long answers, but needs an explicit rule deducting fluff).
  5. **Closed-book + adversarial follow-up** on `Reading`, `Explaining`, `Reasoning`, and `Scripture` (mine).
  6. Dictation-safe (Jarvis) + **`Disagree` dispute button** (both).
- **Is a second judge realistic? Blunt answer: NO as a default gate.**
  - Two LLMs (Jarvis + Cassius) share **correlated training-distribution flattery and blind spots** — they aren't independent human judges. Worse, Cassius's mentor persona is explicitly warm/encouraging, biasing him upward; and holding drops as `"provisional"` waiting for a second bot adds latency, complexity, and token burn.
  - **Better:** Jarvis runs a **cold, decoupled second pass** (separate context, stripped of chat warmth, instructed to *steelman the case against moving up*) for every evaluation. Call in **Cassius only as a tie-breaker on Donald's `Disagree` disputes** or crossings into `71+`.

---

## 5. What Both Drafts Missed

1. **Primary-skill attribution rule (anti-double-counting).** One Teach-back can touch `Writing`, `Explaining`, `Reasoning`, `Scripture`, and `Recall` at once. Rule: **1 primary skill gets full evaluation weight + action XP; at most 1 secondary skill gets half weight.** Never let one paragraph swing 4–5 tiles.
2. **Prompt-scaffold tagging.** If Cassius writes a leading prompt that hands Donald the structure, the answer isn't independent mastery. Tag every prompt `guided` / `open` / `closed-book`; `guided` prompts **cannot** qualify for `56+` band crossings.
3. **Day-1 cold-start UX.** Neither draft described launch day. Don't spam 3 placement popups or dump historical XP alerts on Day 1: silently run one initial placement pass on existing logs, show `–` on the rest, and let Donald explore the guide calmly.
4. **Data-architecture & privacy boundary.** Where does `skills` state (XP, anchors, eval history, disputes) live? It **must not** live in the public repo or overwrite Cassius's `growth.json`. Give Jarvis a separate `skills.json` inside private `opus-data` (phone appends pending action XP events; Jarvis reconciles Sunday reviews).
5. **Safe retirement of 1.57.0 `Store.data.completions` / `"Done today"` pill.** Jarvis notes deleting the feature later; specify **archiving existing `completions` read-only** rather than wiping history (never delete user data without Donald's fresh yes).
6. **Sunday review cognitive-load cap.** If 5 skills change on Sunday (including 2 drops), dumping 5 cards on Today or opening modals invites ADHD overwhelm. Show **one quiet summary line** at the top of Skills (*"2 up · 1 down · 7 held"*) and keep drop details inside each tapped tile.
7. **External ground-truth anchors (escaping the AI echo chamber).** For text skills, periodically test against non-chat reality — e.g., explaining a concept aloud to a real person, delayed cold recall weeks later, or real-world debt/lift numbers — so the entire ladder never grades itself in a closed loop.
