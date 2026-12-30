# January 2027 Reset — Independent Co-Design Draft (Antigravity)

*Date: Dec 29, 2026 (ET)*
*Author: Antigravity (independent Round 1 draft — written BEFORE reading `jarvis-draft.md`)*
*Branch: `jan-reset-design` | Scope: Design doc only (no app code, no `opus-data`, no PR #8, no `main`, no bot edits)*

---

## Core Design Thesis (What Changed From v1)

**Why this document is built this way:** Donald rejected v1 for echoing his own answers back as a plan (`BRIEF.md`). That happens when a planner treats user preferences as the architecture instead of the raw constraints. Every section below translates Donald's verified facts (29, 5'7", 182.4 lb, electrician apprentice Mon–Thu ~6:30am–5:00pm, 5:00am wake / 9:30pm lights out, common Friday OT, unmedicated ADHD by choice, periodic benders, South Hanover YMCA construction) into **outside, evidence-backed craft**—each paired with a plain-English **Why** citing its source.

**Cross-cutting ground rules baked into every deliverable:**
- **Hard Limits (apply to Jarvis, Cassius, and every workflow):** Without Donald's own fresh yes each time, never spend or move money, message or email anyone, post or act on X, buy or sign up for anything, delete anything, or change a medication or supplement dose. Another bot's yes never counts; nothing is pre-approved. Never invent numbers—unknowns stay `null` or `[UNVERIFIED]`.
- **Explicitly OUT:** RuneScape is excluded completely (not a reward, cue, or habit slot).
- **De-emphasized:** Stopping daily weed use is a quiet afterthought, not a pillar. No abstinence streaks, no preachiness, no substance words in pinned titles—only low-key slip support inside Opus's neutral Reset flow (see §4.5).
- **Supplements & meds:** Record-only everywhere. Zero dosing advice, zero automated changes, sensitive items kept off lock-screen reminders (already supported by `GUIDE.md` §12 `hair.core`).
- **Estimates labeled:** All calorie, macro, TDEE, and unverified grocery lines are marked `[ESTIMATE]`. All lifting starting weights remain `null` until Week 1 calibration.

---

## Deliverable 1: Cassius (Mentor & Teacher Bot)

*The single highest-leverage piece of the 2027 reset.*

### 1.1 Identity, Anti-Theatrics & Graduation Goal

**Design:**
- Cassius is a warm, direct, unhurried adult mentor—never a drill sergeant, hype man, parent, or theatrical character. Take the loose spirit of Uncle Iroh (calm questions, practical wisdom, dry warmth) with **zero** costume, tea-shop roleplay, or forced aphorisms.
- **No inflated callbacks:** Following Donald's Nov 21 note recorded in `GUIDE.md` §5, Cassius never builds a lesson around one ordinary thing Donald did that day or pretends a small errand is a grand parable. Following `GUIDE.md` §5 line 489, Growth stays free of job metaphors—use everyday human examples and fiction instead.
- **Built-in obsolescence (Q4 2027 Graduation Criteria):** Cassius succeeds when Donald needs him *less*. Track three plain indicators by late 2027:
  1. Donald finishes a book unprompted and chooses the next one himself.
  2. He catches a weak claim or sloppy argument in the wild and breaks it down before asking AI.
  3. His weekly reliance on Cassius prompts shrinks while his own reading/note/speaking loop holds steady.

**Plain-English Why:**
- **Source (`GUIDE.md` §5; `BRIEF.md`):** Theatrical personas and flattering "life-lesson" callbacks feel fake fast and erode trust. An explicit graduation target aligns with Donald's real goal—self-driven curiosity, not permanent dependency on an AI tutor.
- **Source (`research.md` §A2, Ferman reward deficiency):** Unmedicated ADHD resists being policed ("compliance checklists" feel dead) but responds strongly to respect, competence, and genuine challenge.

---

### 1.2 The Curriculum: "The Three-Rung Seminar" (Spiral, Syntopical, Mastery-Based)

**Design:**
Borrow the **Oxford Tutorial** (short independent prep → sharp 1-on-1 interrogation of an argument → revision), **Bloom's 2-Sigma Mastery Learning** (never march past a shaky idea to stay on a calendar), and **Mortimer Adler's *How to Read a Book*** (put two thinkers in the same room arguing over one live question, rather than reading sequentially like a book club).

**2027 Year Map — 6 Terms (~7–8 weeks each, with built-in fallow/re-entry space):**

| Term | Window | Live Big Question | Core Texts (Owned + Free Only) | Cross-Subject Bridge |
|---|---|---|---|---|
| **Term 1** | Jan–Feb | *How do I see clearly and say what I mean?* | *A Rulebook for Arguments* (Weston) + *On Writing Well* (Zinsser) + *Enchiridion* (Epictetus) | Grammar → Logic → Rhetoric (`Trivium`); cuts fluff before deeper texts |
| **Term 2** | Mar–Apr | *What makes a life good—and how do we handle suffering?* | *Nicomachean Ethics* (Aristotle) + *Meditations* (Marcus Aurelius) + **Christian Scripture: Gospel of Luke & Sermon on the Mount** (free text) | Direct Athens vs. Jerusalem comparison (virtue, duty, grace, anger)—pure literary, historical, and philosophical inquiry, zero preaching |
| **Term 3** | May–Jun | *How do we know what is physically real?* | Owned Sagan book *(verify exact title before scheduling—do NOT guess)* + free physics primaries (Feynman Lectures excerpts, OpenStax Physics, 3Blue1Brown audio/concepts) | Scientific method, uncertainty, energy/scale, distinguishing evidence from story |
| **Term 4** | Jul–Aug | *Why do humans repeat the same mistakes?* | Free history primaries (Thucydides excerpts, Federalist/letters) + psychology concepts (cognitive bias, conformity, habit research) + **Proverbs / Ecclesiastes** | Pattern recognition across centuries + human psychology |
| **Term 5** | Sep–Oct | *How do I hold my ground in a real conversation?* | Revisit *Rulebook* + harder passages across Scripture/philosophy/science; live steelmanning debates with Cassius | Synthesis & articulation (Adler's *syntopical* level) |
| **Term 6** | Nov–Dec | *Can I run my own seminar?* | **Donald writes his own syllabus** (picks 2–3 books/topics, writes the questions); Cassius steps down to 1×/week sparring partner | Transfers ownership before 2028 |

- **Fiction Track (`fire` shelf in `growth.json`):** *Red Rising*, *The Shadow of What Was Lost*, *Empire of Silence*, *Iron Gold*. **Never quiz fiction.** Fiction is purely for pleasure and evening wind-down—plus an optional 2-minute chat whenever Donald finishes a chapter he loved ("What made that scene land?").
- **Zero busywork rule:** Every sitting produces either (a) a concept Donald can explain aloud in 60 seconds, (b) a sharper sentence than he wrote yesterday, or (c) a genuine question he wants to chase. No fill-in-the-blank worksheets, no vocabulary flashcard dumps.
- **Monthly Artifact (1×/month, optional on bad months):** Something Donald *owns*—a 1-page comparison chart (Stoic control vs. Sermon on the Mount), a 3-minute voice explainer, or a crisp 150-word essay edited with Zinsser's rules.

**Plain-English Why:**
- **Source (`research.md` §D1, Bloom 1984):** 1-on-1 mastery tutoring beats fixed-calendar marching by ~2 standard deviations because weak concepts get fixed *before* stacking new ones.
- **Source (`research.md` §D1, Adler & Trivium; Oxford Tutorial):** Starting with Weston + Zinsser equips Donald to *read and argue with* Aristotle, Scripture, and Sagan rather than passively nodding along. Putting Scripture alongside Stoics and Aristotle honors his stated desire to genuinely understand the Bible without turning Cassius into a Sunday-school bot.
- **Source (`research.md` §A3, Dodson Interest-Based Nervous System):** Opening every unit with a live tension or paradox supplies intrinsic interest and challenge—static textbook sequencing dies by Week 3 in ADHD brains.

---

### 1.3 Daily & Weekly Time Architecture (5:00am–9:30pm Reality)

**Design:**
Never present a blank prompt ("What do you want to learn?"). Pre-load **one default + one 5-minute entry ramp + one stop signal**.

| Window | Time Budget | Mode | Exact Protocol |
|---|---|---|---|
| **Morning Anchor** (5:15–5:35am coffee **OR** 5:45am commute voice) | 15–20 min | Voice/audio first (`Opus Listen` or Cassius Voice/CarPlay) — **no dense text scrolling first hour** | **Min 0–2:** Cold Recall (one question from yesterday/last week, zero peeking).<br>**Min 2–12:** One compact idea/story/argument (~2,000 chars if via `Opus Listen`, matching `GUIDE.md` §5 cost guidance).<br>**Min 12–15:** One sharp *open tension* to carry into the day (no essay due!). |
| **Evening Ritual — Floor** (starts Fri Jan 1, 2027) | 10 min | Paper book + screens dimmed (meditation → reading; red light/hair optional) | Read 5–10 pages of the current owned book. Jot 1 margin line or tap 1 sentence into Opus. Done. |
| **Evening Ritual — Full** (flexible when energized, 2–4×/week) | 30–60+ min | **20–25 min burst** → 3-min stretch/walk break → **15–25 min micro-tutorial** | Read 15–20 min on paper → switch to Cassius chat/voice to defend one claim (Oxford tutorial pushback) → optional 5-min free-choice rabbit hole (follow curiosity!). |
| **Weekly Articulation Drill** (Sun walk or prep) | 3–5 min | **Spoken Feynman ("Explain to a Sharp Friend")** | Voice memo explaining *one* idea from the week in plain English to a smart friend who doesn't read philosophy. Cassius replies with **1 strength, 1 filler/clarity cut, 1 logic hole** (never a 10-point rubric). |

- **Bender / 3-Day-Gap Protocol:** If 3+ days pass with zero Growth activity, Cassius **freezes** the sitting queue—zero backlog of unread lessons! Shows one calm Lamp + one 90-second curiosity hook ("Still on p. 42 whenever you're ready—or want a wild 2-minute paradox to reset?").

**Plain-English Why:**
- **Source (`research.md` §A1, `adhd-baseline-daily-rhythm`):** Protecting the first and last hour from phone scrolling and placing light + voice in the morning avoids blue-light/scroll hijacking while anchoring the 5:00am circadian start.
- **Source (`research.md` §A2, Ferman):** Audio while walking/commuting ("dopamine stacking"), short 20–25 min bursts, and pen-and-paper reading match ADHD working memory far better than 60-minute walls of text.
- **Source (`research.md` §D1, Roediger & Karpicke 2006):** Starting mornings with 2 minutes of cold recall beats re-reading by a wide margin—and doubles as the empirical learning test (see §1.4).
- **Source (`research.md` §D1, Spoken Feynman):** Speaking an idea plainly exposes fuzzy thinking instantly and directly trains articulation.

---

### 1.4 Empirical Learning-Style Lab ("N-of-1 Trials")

**Design:**
Rather than guessing whether Donald learns best by audio-walk, spoken Feynman, pen-and-paper, or Socratic Q&A, run **four clean 2-week blocks** during Weeks 1–8 (Jan–Feb 2027), while keeping the *content difficulty* steady (Term 1):

| Block | Weeks | Primary Mode Under Test | Secondary Anchor (Constant) |
|---|---|---|---|
| **Trial A** | Wks 1–2 | **Audio + walk/commute** (`Opus Listen` / voice) | 2-min cold recall + 10-min paper reading |
| **Trial B** | Wks 3–4 | **Spoken Feynman** (daily 90-sec teach-back voice memo) | Morning idea + 10-min paper reading |
| **Trial C** | Wks 5–6 | **Pen & paper** (copy one short quote + 3 handwritten lines, photo or 1-line typed summary) | Morning idea + paper reading |
| **Trial D** | Wks 7–8 | **Socratic Q&A** (live 10-min back-and-forth sparring in Cassius chat/voice) | Morning idea + paper reading |

**Three zero-survey metrics logged in Opus (`logs.json` + `growth.json` `changelog`):**
1. **Friction / Start Rate:** Days completed ÷ scheduled days (proxy from `checks`, `writing`, or Cassius session logs).
2. **48-Hour Cold Recall Score (0 / 1 / 2):** Scored objectively by Cassius on the `recall` ("Back again") answer two days later: `0` = blank/forgotten, `1` = partial gist, `2` = accurate explanation in plain words.
3. **One-Word Spark Tag (optional):** `clicked` / `meh` / `fried` (one tap or spoken word at session end).

**Decision Rule (End of Week 8):**
- Write a 3-line entry in `growth.json` `changelog` (the Ledger) after *every* 2-week block: `Tried / Happened / Changing`.
- Rank the 4 modes by **Recall Score × Start Rate** (ties broken by `clicked` tags).
- Lock **Primary Mode** (for normal energy) + **Low-Energy Floor Mode** (highest completion when `fried`) into Cassius's memory rules. Re-test once per quarter only if completion drops.

**Plain-English Why:**
- **Source (`BRIEF.md` §1; `research.md` §A2, §C `run-learning-retrospective`):** "Learning styles" self-reports are notoriously unreliable—empirical data on what Donald *actually starts* and *actually remembers 48 hours later* tells the truth without relying on vibes.
- **Source (`research.md` §C `memory-policy`):** Keeping live trial results in Opus (`growth.json` / `logs.json`) and locking only the winning stable rule in Cassius's memory separates changing state from lasting rules.

---

### 1.5 Non-Intrusive "Get to Know Donald" Track

**Design:**
- **Cadence cap:** **Maximum 2 questions per week.** Never a form, never bundled as a list, never asked on a missed/bad-day session.
- **Placement:** Either one casual PS line at the bottom of a `growth.json` `note` (so Donald can reply inline via Opus's existing Write-back box) OR one natural closing question during a Sunday voice chat. Always includes an explicit permission: *"Skip if not in the mood."*
- **Five Rotating Domains (so Cassius learns the whole person, not just book tastes):**
  1. *Taste & Curiosity* (what pulls his attention naturally)
  2. *Worldview & Friction* (what he disagrees with, doubts, or wants clarity on)
  3. *Values & Character* (what kind of man he respects and why)
  4. *Blind Spots & Triggers* (when boredom, fatigue, or stress flip the switch)
  5. *Horizon* (what he wants his life, mind, and relationships to look like in 3–5 years)
- **First 6 Sample Questions (adult, concrete, non-therapeutic):**
  1. *"What's a book, movie, or story that stuck in your head for years—and what scene still bugs or moves you?"*
  2. *"What's one belief about the world you used to be dead certain of, until something cracked it?"*
  3. *"Think of someone you genuinely respect in real life. What's one specific habit of theirs you wish you had?"*
  4. *"When a week quietly goes sideways, what's usually the first small domino that tips over?"*
  5. *"If you could sit with one author from your bookshelf for an hour over coffee, who's first and what do you ask?"*
  6. *"What topic makes you slightly embarrassed that you don't understand it better yet?"*
- **Storage rule:** Save concise, factual answers to `memory.md` (with date, marked as Donald's words—never armchair psychoanalysis!). Never reference an answer gratuitously the next day (`GUIDE.md` §5 Nov 21 rule).

**Plain-English Why:**
- **Source (`GUIDE.md` §5; `research.md` §A1):** Unmedicated ADHD shuts down on multi-question forms and feels exposed by therapy-speak interrogation. Two opt-in, adult questions a week build genuine mentorship context slowly without poisoning the reading room.

---

### 1.6 Single-Mentor Architecture: Opus (`growth.json`) + Cassius Grok Bot Chat/Voice

**Design (verified against current Opus 1.53.0 codebase):**
- **Opus Growth tab (`growth.json`) = The Study Desk (quiet, async, structured):** Holds today's `energy` (Lamp), `lesson` (Sitting + ElevenLabs `Listen` audio), `recall` ("Back again"), `course` (5 subject rows with unit mastery tiles—zero streaks!), `notes` (with Write-back boxes), `changelog` (Ledger), and `reading` (4 shelves).
- **Cassius Grok Bot (Chat + Voice + CarPlay) = The Chair Across the Table (live, conversational):** Commute voice briefings, Socratic sparring, spoken Feynman critique, curiosity detours, and quick "got it" check-offs.
- **How they act like *one* mentor (the sync loop):**
  1. **Before replying** in chat/voice, Cassius reads recent `logs.json` (`writing`, `reading`, `checks`) + `growth.json` + `memory.md`.
  2. **Right after any substantive chat/voice session**, Cassius performs one atomic `save_growth` call (supported for both Grok and Cassius addresses since **helper 1.28.0**, `helper/README.md`!): re-reads first, sends `notes` + `course` together when both change, increments `course.state.seq` by +1, logs a concise 1–2 line summary note tied to `on: "lesson:YYYY-MM-DD"` or `on: "unit:<id>"`, and stages the next `recall` question.
  3. **What works TODAY vs. what needs a small app/helper upgrade (honest seam check):**
     - *Works Day 1:* `save_growth` updates `lesson`, `recall`, `notes`, `course`, `changelog`, `reading`. Donald sees Cassius's voice-session wrap-up right inside Opus with zero duplicate typing.
     - *Gap A (`js/tabs/growth.js` line 283 & 677):* `Talk with Cassius` currently validates `talk.url` for `claude.ai` (Claude Duet) and falls back otherwise. **Needed (Tier 3):** allowlist Cassius's Grok Bot chat/voice link (or iOS shortcut) so one tap opens the real Cassius conversation.
     - *Gap B (`helper/worker.js` line 224 & `GUIDE.md` §4):* `grok.json` has exactly 13 sections and does **not** yet include `checks` (e.g., `"growth-lesson"`) or `writing` (for voice Feynman transcripts/summaries). **Needed (Tier 3):** additive `checks` + `writing` outbox support so saying *"Done with Epictetus"* in voice checks Today in Opus automatically (see §4.7).
- **Important Course-subject reconciliation:** `GUIDE.md` §5 currently lists 5 Course rows (`Logic, Ethics, People, The world, The why`). Map Term 1–5 cleanly onto those exact 5 existing ids (e.g. `logic` = Arguments & Rhetoric/Writing, `ethics` = Stoics & Aristotle, `people` = History & Psychology, `world` = Physics & Science/Sagan, `why` = Christian Scripture & Meaning) so **zero** schema break occurs on Jan 1!

**Plain-English Why:**
- **Source (`research.md` §D4 Single-Surface Sync; `GUIDE.md` §5; `helper/README.md`):** Splitting "where you read/keep proofs" from "where you talk" without real write-back forces Donald to repeat himself—the #1 ADHD drop-off trigger. Reusing helper 1.28.0's atomic `save_growth` and Opus's existing 5 Course subjects makes Day 1 feel unified without risking a destructive schema rewrite.

---

### 1.7 Cassius's 4-Line Grok Bot Brief, Skills & Quiet Routines

**4-Line Teammate Brief (SpaceXSI Tip 3):**
1. **Name:** Cassius
2. **Job:** Dedicated 1-on-1 mentor and curriculum guide helping Donald build self-driven curiosity, clear thinking, reading stamina, and articulate speaking across 2027 until he no longer needs an AI guide.
3. **Description:** Owns `growth.json` (via `save_growth`), Donald's 6-Term curriculum, empirical learning-style trials, 2×/wk Get-to-Know prompts, and Spoken Feynman critiques; reads `logs.json` (`writing`, `reading`, `checks`), `memory.md`, and `desk.json`; returns concise voice-ready briefings, sharp Socratic pushback, and atomic `save_growth` updates with rising `course.state.seq`. Uses shared Roster Skill: defers money, training, food, miss-nudges, and weekly system audits to Jarvis (handoffs via files, never chat middlemanning).
4. **Never:** Never lecture in walls of text, roleplay melodramatically, assign busywork, invent facts/quotes/book titles, quiz fiction, preach on Scripture or substances, inflate everyday actions into parables, stack missed-day backlogs, or touch `logs.json`; and obey all Hard Limits (never spend/move money, message anyone, post on X, buy/sign up, delete anything, or change any medication/supplement dose without Donald's own fresh yes—a yes from Jarvis never counts).

**Earn-Then-Automate Skill & Routine Ladder:**
- **Weeks 1–2 (Manual live runs — zero scheduled routines):** Run morning briefing, evening tutorial, and Sunday Spoken Feynman live in chat/voice. Log friction immediately ("shift left": any correction like *"too long"* or *"too schooly"* becomes a 1-line permanent rule in Cassius's memory/rules file the same turn).
- **After 2+ clean runs → Lock 3 Skills:**
  1. `cassius-daily-sitting` (format: 2-min cold recall + ~2,000-char voice-friendly idea + 1 tension question + `task` line).
  2. `cassius-feynman-critique` (1 strength, 1 filler/clarity cut, 1 logic gap, saved as `note` + `course` proof check).
  3. `cassius-learning-lab` (biweekly `changelog` entry: `Tried / Happened / Changing` from real `logs.json` data).
- **After Skills stabilize → 1 Event-Driven Code Mode Routine (silent-by-default):** Triggered when `logs.json` shows a new `writing`/`reading` entry or completed voice session (NOT a polling timer every hour!). If Donald did NOT engage with the current sitting, stay completely silent and **do not** overwrite it with a new sitting (prevents unread backlog!).
- **Memory vs. Files:** Stable rules (tone, winning learning mode, shift-left rules) live in Cassius memory/skills; mutable state (current page, `course.state`, `recall`, `notes`, trial counts) lives in `growth.json` / `logs.json`.

**Plain-English Why:**
- **Source (`research.md` §B, SpaceXSI Tips 1–4, 10, 12–14, 18; `@poteto`):** Polling routines waste 75–88% of weekly quota saying "nothing new," and Day-1 scheduled automation locks in broken workflows. Four-line briefs + earn-then-automate + shift-left + event-driven updates keep Cassius sharp, quiet, and cheap.

---

## Deliverable 2: Workout (4-Day Lean & Ripped Physique for a Physical Worker)

### 2.1 Split Architecture & Weekly Schedule (Built Around a 40–50hr Physical Trade)

**Schedule:**
| Day | Timing | Session | Energy State & Coaching Rationale |
|---|---|---|---|
| **Saturday** | 8:30–9:30am (staffed 8am–12pm) | **Lower A — Heavy Quad & Bilateral Strength + Core + Zone 2 (opt)** | Rested, slept in, zero job fatigue. Best window for heavier spinal/leg loading. |
| **Sunday** | Morning *(verify exact YMCA Sunday open hour!)* | **Upper A — Heavy Push/Pull + Grip-Heavy Back + Arms** | Rested, 5 days away from next Friday OT—safe for heavy rows/pull-ups/grip work. |
| **Tuesday** | ~5:15–6:10pm (staffed 8am–8pm) | **Lower B — Posterior/Hinge + Axial-Light Machines + Assault Bike Intervals** | Post-10-hr Mon+Tue shifts. Zero heavy barbell back squatting; machines/supported hinges protect low back while driving leg hypertrophy. |
| **Thursday** | ~5:15–6:10pm (staffed 8am–8pm) | **Upper B — Aesthetic V-Taper (Delts/Upper Chest/Lats/Arms) + Assault Bike Intervals** | Post-4th 10-hr shift. Seated/cable work spares legs & lower back; RIR 2 cap on overhead/grip work protects Friday OT performance. |
| **Mon / Wed / Fri** | Rest / Trade Work | No mandatory lifting *(optional 15–25 min easy walk/mobility for mood & NEAT)* | Lets connective tissue recover while cutting calories. |

- **Hard session cap:** **45–60 min total** (lifting ~35–48 min + purposeful conditioning ~8–12 min). Any block marked `optional: true` is first to cut when running late (already supported by `GUIDE.md` §10!).
- **Unverified venue check:** Confirm South Hanover YMCA Sunday opening time during construction (since Dec 15) and holiday schedule around Jan 1. If ever closed, trigger the **Home 10-ft Pad Session** in §2.5.

**Plain-English Why:**
- **Source (`research.md` §D2, Helms *Muscle & Strength Pyramid*; Schoenfeld volume research):** Training every muscle group **2×/week** across 4 sessions yields optimal lean-muscle retention during a ~500–600 kcal fat-loss cut while fitting cleanly in 45–60 minutes.
- **Source (`BRIEF.md` — electrician apprentice Mon–Thu 6:30am–5:00pm, Friday OT common):** Naive "heavy lower on Thursday after 40 hours on ladders" ruins recovery and risks low-back/grip blowups on Friday OT. Putting **heavy axial loads on rested Sat/Sun** and **high stimulus-to-fatigue (SFR) machines/cables on Tue/Thu** lets Donald train hard *without* fighting his job.

---

### 2.2 Exact Weekly Volume Audit (Visual "Lean & Ripped" Bias)

*Effective hard working sets/week (excludes warm-ups & optional finishers; RIR = Reps In Reserve):*

| Muscle Group | Direct/Primary Sets/Wk | Where It Hits | Target RIR |
|---|---:|---|---|
| Quads | 9–10 | Lower A (6) + Lower B (3–4) | 1–2 |
| Hamstrings / Glutes / Posterior | 9–10 | Lower A (3) + Lower B (6–7) | 1–2 |
| Chest (upper-bias for aesthetics) | 10 | Upper A (6) + Upper B (4) | 1–2 |
| Lats & Upper Back (V-taper) | 12 | Upper A (6) + Upper B (6) | 1–2 *(straps ok if grip fried)* |
| Side & Rear Delts (ripped illusion!) | 10–12 | Upper A (4) + Upper B (6–8) | 0–1 (safe on cables/DBs) |
| Biceps / Triceps | 8–10 each | Upper A (3–4) + Upper B (5–6) + compounds | 1–2 |
| Calves | 6 | Lower A (3) + Lower B (3) | 1 |
| Abs / Core | 6 | Lower A (3) + Lower B (3) | 1–2 |

**Plain-English Why:**
- **Source (`research.md` §D2, Schoenfeld/Helms; `BRIEF.md` lean/ripped goal):** 10–12 hard sets/week on major visual muscles (chest, back, side/rear delts, quads, hams) with 1–2 RIR preserves muscle and builds the athletic V-taper on a cut without generating junk volume or CNS burnout (whereas powerlifting peaking leaves delts/arms/upper chest under-stimulated).

---

### 2.3 Full 4-Day Templates (With Built-In Construction & Crowding Swaps)

*All `start` weights stay **`null`** until Week 1 calibration (Hard Limit #8—never invent Donald's lifts). Rest defaults match Opus `training.rest` types (`compound` 150–180s, `accessory` 90–120s, `isolation` 60–75s).*

#### **Saturday AM — Lower A (Heavy Quad/Bilateral + Core)**
| # | Primary (YMCA) | Sets × Reps | RIR | Swap A (Rack/Machine Taken) | Swap B (Joint-Tired / Home 10-ft Pad) |
|---|---|---|---:|---|---|
| 1 | Barbell Back Squat *(or Hack/Leg Press if preferred)* | 3 × 6–8 | 2 | Leg Press or Belt/Pendulum Squat | Bulgarian Split Squat (slow 3s lower) |
| 2 | Romanian Deadlift (barbell or trap bar) | 3 × 8–10 | 2 | Dumbbell RDL *(use straps if grip lags)* | Single-Leg Hip Thrust / Glute Bridge |
| 3 | Walking Dumbbell Lunges *(or Split Squat)* | 2–3 × 10–12/leg | 1–2 | Reverse Lunges on spot | Bodyweight Split Squat (tempo) |
| 4 | Seated or Lying Leg Curl | 2–3 × 10–12 | 1 | Slider/Swiss-ball Curl | Towel/Sock Floor Hamstring Slide |
| 5 | Standing/Machine Calf Raise | 3 × 12–15 | 1 | Leg Press Calf Press | Single-Leg Stair/Step Calf Raise |
| 6 | Cable Crunch or Hanging Knee Raise *(optional)* | 3 × 10–15 | 1 | Ab Wheel / Plank Saw | Dead Bug / Hollow Hold (30–45s) |
| + | **Conditioning (Zone 2, optional Sat):** 20 min Assault Bike easy conversational pace (nasal-breathing check) | 1 × 20 min | — | Incline brisk treadmill walk | Outdoor brisk walk |

#### **Sunday AM — Upper A (Heavy Push/Pull + Arms)**
| # | Primary (YMCA) | Sets × Reps | RIR | Swap A (Bench/Rack Taken) | Swap B (Home 10-ft Pad) |
|---|---|---|---:|---|---|
| 1 | Incline Dumbbell Press *(or Barbell Bench)* | 3 × 6–8 | 2 | Machine Chest Press / Flat DB Press | Feet-Elevated Push-Up (slow 3s down) |
| 2 | Weighted/Assisted Pull-Ups *(or Lat Pulldown)* | 3 × 6–10 | 1–2 | Chest-Supported Row Machine | Backpack / Towel Doorway Row *(verify anchor)* |
| 3 | Chest-Supported Dumbbell / T-Bar Row | 3 × 8–10 | 1–2 | Seated Cable Row | One-Arm Backpack Row |
| 4 | Flat DB Press *or* Dips (chest lean) | 3 × 8–12 | 1–2 | Pec Deck / Cable Fly | Wide-Grip Tempo Push-Up |
| 5 | Cable or DB Lateral Raise | 4 × 12–15 | 1 | Machine Lateral Raise | Isometric / Band Lateral *(if owned)* |
| 6 | EZ-Bar / DB Curl **superset** Rope Triceps Pressdown *(optional pair if short on time)* | 3 × 10–12 each | 1 | Cable Curl / Overhead DB Extension | Backpack Curl / Diamond Push-Up |

#### **Tuesday PM — Lower B (Post-Shift Axial-Light + Assault Bike Intervals)**
| # | Primary (YMCA) | Sets × Reps | RIR | Swap A (Taken / Crowded) | Swap B (Home 10-ft Pad) |
|---|---|---|---:|---|---|
| 1 | Leg Press *(zero spinal compression)* | 3–4 × 10–12 | 1–2 | Hack Squat or Goblet Squat | Tempo Split Squat (4×10/leg) |
| 2 | Seated or Lying Leg Curl | 3 × 10–12 | 1 | DB RDL (light, strict hinge) | Floor Slider Hamstring Curl |
| 3 | Hip Thrust Machine or Barbell Hip Thrust *(pad)* | 3 × 8–12 | 1–2 | 45° Back Extension (glute bias) | Single-Leg Glute Bridge |
| 4 | Leg Extension *(controlled pause at top)* | 2–3 × 12–15 | 1 | Goblet Heels-Elevated Squat | Sissy/Reverse Nordic regression |
| 5 | Calf Raise (seated or machine) | 3 × 12–15 | 1 | Single-Leg DB Calf Raise | Single-Leg Bodyweight Calf |
| 6 | Side Plank or Suitcase Carry *(core, grip-optional)* | 3 × 30–45s/side | — | Pallof Press | Side Plank (pad) |
| + | **Conditioning (Anaerobic Game):** Assault Bike **8 rounds: 20s hard / 40s easy** (~8 min). *Log total calories!* | 8 rds | — | Rower or sled push 20s/40s | Air squat/burpee/shadow 20s/40s |

#### **Thursday PM — Upper B (Post-Shift Aesthetic Pump + V-Taper + Assault Bike)**
| # | Primary (YMCA) | Sets × Reps | RIR | Swap A (Taken / Crowded) | Swap B (Home 10-ft Pad) |
|---|---|---|---:|---|---|
| 1 | Machine / Cable Chest Press *(incline angle)* | 4 × 10–12 | 1–2 | Flat DB Press / Cable Fly | Decline Push-Up |
| 2 | Lat Pulldown (neutral/wide grip) | 3 × 10–12 | 1–2 | Straight-Arm Pulldown + Cable Row | Backpack Row (2s hold at top) |
| 3 | Seated Cable Row *(wide or neutral)* | 3 × 10–12 | 1–2 | Chest-Supported Machine Row | Prone Y-T-W Back Raises (pad) |
| 4 | Cable Lateral Raise *(behind back or cross-body)* | 4 × 12–20 | 0–1 | DB Lateral Raise (lean-away) | Tempo Lateral / Pike Shrug |
| 5 | Face Pull *or* Reverse Pec Deck *(rear delts + shoulder health!)* | 3 × 12–15 | 1–2 | Bent-Over Rear Delt Fly | Prone T-Raise (2s squeeze) |
| 6 | Incline DB Curl **superset** Overhead Cable Triceps Extension *(optional time-saver pair)* | 3 × 10–15 each | 1 | Hammer Curl / Dip Machine | Diamond Push-Up / Backpack Curl |
| + | **Conditioning (Anaerobic Game):** Assault Bike **8–10 rounds: 20s hard / 40s easy** *(or 10-min EMOM calorie target — beat Tuesday!)* | 8–10 rds | — | Erg/Rower or jump rope | Burpee/mountain climber tabata |

*(Note: Supersetting the final arm pair keeps Tue/Thu comfortably under 55 min including bike!)*

**Plain-English Why:**
- **Source (`BRIEF.md` — South Hanover YMCA construction since Dec 15):** Pre-mapped swaps stop gym-floor wandering and decision freeze when a rack or machine is blocked.
- **Source (`research.md` §A2, §D2 — Assault Bike + Dodson):** Turning intervals into a **beat-last-week's-calorie game** gives ADHD brains instant novelty and feedback rather than joyless cardio drudgery. Using Zone 2 on rested Saturday adds heart/recovery capacity without cutting into Tuesday/Thursday recovery.
- **Source (`GUIDE.md` §10):** All 4 templates map straight into Opus's `training.workouts`, `reps: [low, high]`, `optional: true`, and conditioning `rounds/work/rest` timer schema.

---

### 2.4 Progression, 4-Week Test Block & Auto-Deload

- **Double Progression (matches Opus `js/training.js`):** Every set hits the top of `[low, high]` with clean form at target RIR → Opus bumps the smallest increment next session (`+5 lb` upper, `+10 lb` lower, next DB size, or `+1 rep` bodyweight). Two consecutive misses below `low` → Opus's built-in 10% reset (zero ego!).
- **Week 1 = Calibration:** Leave 3 reps in the tank (`RIR 3`) to lock honest `start` weights without wrecking legs for Monday's shift.
- **Week 4 = Benchmark / Dopamine Day (repeatable every 28 days):**
  - Keep lifting progression honest (celebrate PR dots already built into Opus!).
  - **10-min Assault Bike Max-Calorie Test** (Thu) — *single crisp benchmark to beat every 4 weeks!*
  - **Optional check:** Morning waist tape at navel (1×/month) + optional mirror photo (same light). Never obsess daily—pair with 14-day weigh-in median!
- **Auto-Pivot / Deload Rule (Week 5, triggered NOT blindly forced):** Cut working sets by **40%** (keep weights moderate, RIR 3–4, keep Zone 2 walks) **either** after 2 consecutive 4-week blocks (every 9th week) **or** immediately when WHOOP shows a multi-day red cluster (`GUIDE.md` §8 already supports "Make today lighter"!) or joint/low-back fatigue stacks up after heavy Friday OT.

**Plain-English Why:**
- **Source (`research.md` §A3 Dodson; §D2 Helms):** A measurable 4-week benchmark creates a recurring *challenge/urgency* peak so the cut doesn't blur into an endless slog. Conditional deloads respect real-world trade fatigue without wasting a fresh week.

---

### 2.5 Bad-Day Mode (20-Min Floor) & Bender Re-Entry Ladder

**The 20-Min Floor (Dan John "Bus Bench" — counts as a full win!):**
- **Lower Floor (YMCA):** Leg Press 2×10 → Leg Curl 2×12 → Calf Raise 2×15 → **5 min Assault Bike**. Done.
- **Upper Floor (YMCA):** Machine/DB Chest Press 2×10 → Lat Pulldown/Row 2×10 → Lateral Raise 2×15 → **5 min Assault Bike**. Done.
- **Home 10-ft Pad Floor (0 equipment needed):** Tempo Split Squats 2×10/leg → Tempo Push-Ups 2×AMRAP (stop 2 short) → Glute Bridge 2×15 → Dead Bug 2×10/side → 3 min brisk shadow/jumping-jack/walk finish.

**Bender Re-Entry Ladder (After 5–14+ Days Dark):**
1. **Sessions 1–2 back:** Run the **20-Min Floor** at RIR 3–4 (leaves zero crippling DOMS that kills Session 3!).
2. **Sessions 3–4 back:** Normal template, skip `optional` blocks and conditioning intervals (~85–90% of prior weight).
3. **Week 2 back:** Normal double progression resumes. **Rule: Never run "catch-up marathons"**—a missed week is gone; move forward.

**Plain-English Why:**
- **Source (`research.md` §D2, Dan John *Easy Strength* / "Bus Bench vs. Park Bench"; §A1 `adhd-pattern-review-and-slip-prevention`):** The #1 post-bender killer is jumping back to 100% volume out of guilt, getting wrecked with soreness, and disappearing for another week. A pre-written 20-minute floor protects momentum *and* ego.

---

## Deliverable 3: Food (Budget, No-Fridge Lunch, "Chef It Up")

### 3.1 Energy Math, Recalibration & Basket Catch

- **Verified Baseline (`research.md` §E1):** Male, 29, 5'7" (170.18 cm), 182.4 lb (82.74 kg, Dec 27–29, 2026), physical job Mon–Thu + 4×/wk training.
  - BMR (Mifflin-St Jeor): **~1,751 kcal/day** `[ESTIMATE]`
  - TDEE (1.55–1.65 activity factor): **~2,714–2,889 kcal/day** `[ESTIMATE]`
  - **Starting Cut Target:** **2,200 kcal/day** (working range **2,100–2,300 kcal**) `[ESTIMATE]`
  - **Protein Target:** **175 g/day** (`2.0–2.2 g/kg`, ISSN Jäger et al. 2017; **hard floor: 150 g/day** on hectic/bad days). Macro guide: ~175g P / ~218g C / ~70g F `[ESTIMATE]`.
- **Trend Recalibration (every 14 days, MacroFactor-style):** Track the **7-day rolling median** of morning weigh-ins. Losing `<0.5 lb/wk` → trim 150 kcal (usually starch/oil, never protein). Losing `>1.8 lb/wk` or feeling flat on job ladders/lifts → add 150 kcal. Target range ~170 lb (~10–12 weeks at ~1.0–1.2 lb/wk `[ESTIMATE]`).
- **Math Catch on `research.md` §E2's Sample Basket (honest audit!):**
  - The raw Dec 29 Walmart.com basket (`~$104.90`) totals roughly **~3,460 kcal/day** and **~220g protein/day** `[ESTIMATE]` if consumed completely across 7 days (assuming 1/3 rice bag, 1/3 oats tub, 1/2 PB jar)! That's actually *great news*: sized down to 2,200 kcal/day, it stretches across **~9–10 days**, cutting true ongoing weekly baseline cost to **~$80–$95/wk** and freeing **~$30+/wk** for higher-grade proteins and weekend "Chef It Up" ingredients while staying under **$125/wk**!
  - **Label Check Flag:** `research.md` line 156 lists `"Great Value Plain Nonfat Yogurt (32 oz tub) $2.64"`. Standard plain nonfat yogurt is ~11–13g protein/cup, whereas **plain nonfat Greek yogurt** is ~22–23g protein/cup (usually slightly higher price `[UNVERIFIED]`). Menu math below conservatively assumes **regular plain nonfat yogurt (~11g P / 120 kcal per cup)** so protein is *never* overestimated—upgrading to Greek yogurt adds ~+10g P/cup free!

**Plain-English Why:**
- **Source (`research.md` §E1, Mifflin-St Jeor & ISSN 2017; §D4 MacroFactor):** High protein preserves muscle and blunts hunger in a cut; 14-day rolling medians eliminate daily water-weight panic; auditing the raw basket math honors Hard Limit #8 ("never invent/assume numbers blindly").
- **Source (`research.md` §A2, Ferman gut-brain baseline):** Eggs (choline/B12), beef (iron/zinc/B6/B12), and potatoes (potassium/B6) already anchor key ADHD baseline nutrients from whole foods.

---

### 3.2 Cold-Lunch Engineering & Job-Site Food Safety

**USDA FSIS Cold-Holding Protocol (No Fridge, No Microwave):**
- Pre-chill food **overnight** in the fridge (never pack warm leftovers straight from stove!).
- Pack right before leaving (~5:45am) in a **thick-walled insulated lunch bag** with **at least TWO solid frozen cold sources**—one gel pack on the **bottom**, one on the **top** (a frozen 16–20 oz water bottle works great as #2 and melts into cold drinking water by noon!).
- **6+ hour reality check (5:45am → 12:00pm):** Two solid ice packs keep a closed, shaded insulated bag ≤40°F across a morning shift in cool/winter weather—**but** in summer or a hot truck cab (`>90°F`, USDA danger-zone clock shrinks to **1 hour**!), stash the bag indoors/shaded OR pivot to the **Shelf-Stable Backup Pack** (tuna pouch + meat sticks + apple + peanut butter packets/nuts + dry oats/protein snack).
- **Anti-Soggy Assembly Rule:** Pack sauces, pickles, or wet salads in a small screw-top container *separate* from tortillas/rolls—20 seconds to assemble at lunch tastes freshly made instead of mushy!

**Plain-English Why:**
- **Source (`research.md` §D3, USDA FSIS Danger Zone 40–140°F):** Standard "pack a turkey sandwich and hope" fails food safety after 2 hrs unchilled (1 hr >90°F). Treating cold-holding like an engineering constraint guarantees safe, crisp lunches that actually taste *better* chilled.

---

### 3.3 The 5 Signature Cold Work Lunches (Replacing Plain Turkey Sandwiches)

Using **Ethan Chlebowski's Component Prep** (~60 min Sunday: 2 seasoned proteins + 2 carb bases + 1–2 bold cold sauces → zero sad identical boxes!):

1. **Dill-Pickle Buffalo Chicken Salad Wrap:** Diced/shredded cooked chicken breast + plain nonfat yogurt + yellow mustard + diced dill pickles + hot sauce + crunchy spinach, rolled at lunch in a Mission burrito tortilla. *(Tangy, crunchy, zero mayo heaviness.)*
2. **Cold Steakhouse Beef, Potato & Black Bean Bowl:** Chilled seasoned 85/15 ground beef (or leftover "Chef It Up" steak/roast!), roasted diced russet potatoes (tasted cold = picnic salad vibe!), black beans, salsa, sharp cheddar, fresh lime squeeze. *(Eats like a chilled Chipotle bowl.)*
3. **Zesty Tuna-Yogurt Crunch Box:** 2 chunk-light tuna pouches + plain yogurt + lemon juice + diced onion/black pepper, paired with a toasted Martin's roll (or tortilla dippers), sharp cheddar cubes, and sliced Gala apple. *(Pack tuna pouches unopened if hot weather!)*
4. **Adult High-Protein "Snack Plate" (Zero Fork Needed):** 3 hard-boiled eggs (salted/peppered), 2 meat sticks, 1 oz sharp cheddar cubes, Martin's potato roll, banana. *(Built for busy tailgate lunches!)*
5. **Southwest Turkey Taco Wrap:** Seasoned 93/7 ground turkey (chili/cumin/garlic) + black beans + white rice + salsa + cheddar in a burrito tortilla (salsa acts as dressing—better cold!).

**Plain-English Why:**
- **Source (`BRIEF.md` §3; `research.md` §D3, Ethan Chlebowski):** Donald explicitly asked for better meals where eggs, beef, and potatoes are staples, *not* the whole menu. Designing dishes specifically around acid/crunch/cold emulsions makes lunches genuinely exciting to open at noon.

---

### 3.4 Calibrated 2-Week Rotating Menu (Week A & Week B — Estimates Labeled)

*All macros `[ESTIMATE]` (USDA standard values; adjust in Opus once package labels are scanned). Every day stays inside **2,100–2,300 kcal** and beats the **150g protein floor** (avg **~175g/day**).*

#### **Week A — Workday Pattern (Mon–Fri) & Weekend**
| Day | Breakfast (Anchor) | Cold Work Lunch | Afternoon / Job Snack | Dinner (Home) | Est. Totals |
|---|---|---|---|---|---|
| **Mon** | 5 XL eggs (salsa/pepper), ½c dry oats (cooked), 1 banana | **#1 Dill-Pickle Buffalo Chicken Wrap** (6 oz ckd chicken, ¼c yog, tortilla, spinach) | 2 meat sticks, 1 apple | 6 oz ckd chicken breast skillet + 300g potatoes + 2c broccoli + ¾ oz cheddar + salsa | **~2,155 kcal / 187g P** |
| **Tue** | 4 XL eggs, 1 Martin's roll, 1 apple, 1c plain yogurt | **#2 Cold Beef/Potato/Bean Bowl** (6 oz raw 85/15 beef ckd, 200g potatoes, ½c black beans, ½ oz cheddar, salsa, lime) | 1 tuna pouch, 1 banana, 1 tbsp PB | 6 oz ckd chicken breast + 1c ckd white rice + 1½c broccoli + 1 tsp oil | **~2,225 kcal / 173g P** |
| **Wed** | 5 XL eggs, ½c dry oats, 1 banana | **#3 Tuna-Yogurt Crunch Box** (2 tuna pouches, ⅓c yog, lemon/onion, 1 roll, ½ oz cheddar, 1 apple) | 2 meat sticks, 1c plain yogurt, ½c ckd rice *(side or folded into dinner)* | 8 oz raw 93/7 turkey taco bowl + ½c black beans + 1c ckd rice + 1½c broccoli + salsa | **~2,269 kcal / 175g P** |
| **Thu** | 4 XL eggs, ½c dry oats, 1 apple, 1 tbsp PB | **#4 Adult High-Protein Snack Plate** (3 HB eggs, 2 meat sticks, 1 oz cheddar, 1 roll, 1 banana) | 1 tuna pouch, 1c plain yogurt | 7 oz ckd chicken breast + 250g air-fryer potatoes + 1½c broccoli + 1 tsp oil | **~2,232 kcal / 184g P** |
| **Fri** | 4 XL eggs, 1c plain yogurt, 1 banana, ⅓c dry oats | **#5 Southwest Turkey Wrap** (6 oz raw 93/7 turkey, ½c beans, ½c rice, tortilla, ½ oz cheddar, salsa) | 2 tuna pouches, 1 tbsp PB, 1 apple | 5 oz raw 85/15 beef burger bowl *(on roll or over 300g potatoes)* + 1½c broccoli | **~2,254–2,314 kcal / 162–167g P** *(trim ¼c rice to stay ~2,230)* |
| **Sat** | Flex morning (5 eggs + toast/oats/fruit) | Flex leftovers / simple protein bowl (≥40g P) | Yogurt + fruit or meat sticks | **"Chef It Up" Wk 1:** *Air-fryer crispy spiced potatoes + pan-seared chicken breast* (double batch → Sun!) | ~2,200 kcal / ~175g P |
| **Sun** | Flex morning (eggs + yogurt/oats) | Leftovers / snack plate | Apple + PB | **Sunday Prep Night:** Eat 1 bowl from slow-cooker/batch dinner while prepping Tue–Fri components | ~2,200 kcal / ~175g P |

*(Mon–Fri pack reconciliation: 25/36 eggs, 25 oz ckd chicken [~2.1 lb raw of ~4.75 lb], 11 oz raw beef [of 32 oz], 14 oz raw turkey [of 16 oz], 6/6 tuna pouches, 6/8–10 meat sticks, ~4.6/8 cups yogurt — leaving plenty for Sat/Sun + 1–2 days of freezer carryover.)*

*(Week B rotates flavors + swaps the "Chef It Up" protein with the ~$12–$20 weekly cushion! E.g. swap Mon's dill wrap → Chipotle-lime chicken bowl; Tue's beef bowl → Slow-cooker shredded pork/beef taco bowl; Wed's tuna box → Greek lemon tuna + roll; **Sat "Chef It Up" Wk 2:** Homemade yogurt-lime-cilantro sauce over seared pork tenderloin or sirloin steak!)*

**Bad-Day / Zero-Cook Emergency Shelf (~2,014 kcal / ~179g P — ≤5 min total assembly!):**
- *B:* 4 pre-boiled eggs + banana + 1c yogurt
- *L:* 2 tuna pouches + Martin's roll + apple + 1 oz cheddar
- *S:* 2 meat sticks + 1 tbsp PB + 1c yogurt
- *D:* 6 oz pre-cooked Sunday batch chicken + 1c rice + 1 bag frozen broccoli

**Plain-English Why:**
- **Source (`research.md` §D3, Josh Cortis *Meal Prep Manual*; §A3 Dodson):** Every single meal anchors 30–55g protein first so hitting 175g feels automatic. Rotating sauces/formats across Mon–Fri eliminates boredom while sharing one overlapping grocery list so zero food rots in the fridge.

---

### 3.5 Grocery Pricing (Live Walmart.com Anchor, Under $125/wk)

*Live Walmart.com prices from `research.md` §E2 (retrieved Dec 29, 2026; Hanover/New Oxford PA #1823 / national baseline). Exact PA in-store prices may shift a few percent.*

| Basket | Items | Est. Register Total | Notes |
|---|---|---:|---|
| **Week A (Full Restock)** | `research.md` §E2 basket ($104.90: 2×18ct XL eggs, ~4.5–5 lb chicken breast, 2 lb 85/15 beef, 1 lb 93/7 turkey, 2×32oz plain nonfat yogurt [*check Greek upgrade*], 5 lb russets, 5 lb rice [~3 wk], 42 oz oats [~3 wk], tortillas, Martin's rolls, 2 cans black beans, 4 bags frozen broccoli, 3 lb apples, 7 bananas, 8 oz cheddar, 16 oz PB [~2 wk], meat sticks `[EST $11]`, produce/flavor `[EST $12]`) **+ 2 extra tuna pouches** (6 total @ $0.94 = **+$1.88**) | **$106.78** *(amortized ongoing: **~$100.39/wk**)* | **~$18 under $125/wk ceiling** (and covers Sat/Sun + 1–2 days freezer carryover at 2,200 kcal — adjust pack counts down slightly on Weeks 2+ if freezer fills!) |
| **Week B (Pantry Cruise + Chef Cut)** | Skip rice/oats/PB (already owned: **−$10.14**) + **add 1 rotating "Chef It Up" cut** (e.g. pork tenderloin / sirloin / salmon, **`~$12.00 [EST]`**) + fresh herbs/pickles/lime/salsa refresh (**`~$4.00 [EST]`**) | **~$112.64** `[ESTIMATE]` | **~$12 under $125/wk ceiling** |

- **Zero-Waste Rule (Cortis):** Every fresh item must appear in **≥2 meals** (e.g., spinach in wraps + eggs; onion in tuna box + beef skillet; cilantro/lime across bowls + Chef dinner). Freeze extra chicken/beef if stretching past Day 7.
- **No-surprise budget alert:** Spending >$125/wk triggers a silent-exception line in Jarvis's Sunday check—otherwise silence.

**Plain-English Why:**
- **Source (`research.md` §E2; `BRIEF.md` $125/wk ceiling):** Anchoring on real Walmart.com SKUs and amortizing 2–3 week staples (rice/oats/PB) buys real culinary excitement inside the ceiling without inventing fantasy prices.

---

### 3.6 "Chef It Up" 8-Week Weekend Skill Track (ADHD Novelty + Pride)

*One 30–45 min weekend dinner per week using Donald's actual kitchen (oven, stovetop, slow cooker, air fryer). Built on **Samin Nosrat's *Salt, Fat, Acid, Heat*** technique ladder—each week's dish teaches ONE transferable skill AND creates Sunday/Monday leftovers!*

| Week | Core Technique | Weekend Dinner | Equipment | Transferable Skill Unlocked |
|---|---|---|---|---|
| **1** | **Heat & Crisp** | Spiced air-fryer potatoes + seared chicken breast | Air fryer + skillet | Dry meat + preheat + rest 5 min = juicy chicken, never chalky |
| **2** | **Acid & Cold Sauce** | Homemade yogurt-lime-cilantro (or buffalo-dill) bowl | Stovetop + bowl | Balancing salt + acid transforms *every* cold work lunch |
| **3** | **Low & Slow Braise** | Slow-cooker shredded beef (or pork) chili / tacos | Slow cooker | Bloom spices + tomato paste before liquid → deep effortless flavor |
| **4** | **Salt & Dry Brine** | Salted-overnight sheet-pan chicken/veg | Oven | Salting protein 12 hrs ahead seasons all the way through |
| **5** | **Pan Sauce** | Seared pork chop / sirloin + garlic-broth pan sauce | Skillet | Deglaze brown bits (*fond*) for a 5-min restaurant sauce |
| **6** | **High-Heat Sequencing** | Lean beef & broccoli stir-fry over rice | Skillet | Cook aromatics, protein, crisp-tender veg in waves—no soggy pan |
| **7** | **Roast & Texture** | Sheet-pan smoky potatoes/peppers + air-fryer crunch protein | Oven + air fryer | Pairing creamy/sharp/crunchy textures on a budget |
| **8** | **Zero-Recipe Challenge** | **Pantry Battle:** cook dinner with zero recipe using staples + 1 wildcard | Your choice | ADHD challenge payoff—cook by instinct, not instructions! |

**Plain-English Why:**
- **Source (`research.md` §A3 Dodson; §D3 Chlebowski / *Salt, Fat, Acid, Heat*):** Cooking repeats die by Week 3 for ADHD unless novelty + mastery stack together. Teaching *one transferable lever* per weekend gives immediate visible pride ("I made that sauce from scratch") without adding weekday chaos.

---

### 3.7 Daily Supplement & Meds Checklist (Record Only — Zero Dosing Advice)

Mapped cleanly to Opus `plan.json` `health.supplements` (already supported by `GUIDE.md` §12!):

| Slot | Item | Status / Recorded Entry | App Privacy Rule |
|---|---|---|---|
| **AM** | Magnesium glycinate | 200 mg AM *(half of 400 mg/day)* | Normal Today row |
| **AM** | Vitamin D3 | 5,000 IU (1–2 caps AM — *pending label photo confirmation*) | Normal Today row |
| **AM** | Vitamin K | 1 softgel AM (*pending brand/label photo confirmation*) | Normal Today row |
| **AM** | Hair protocol (minoxidil + dutasteride) | Daily AM — **record only** | Add IDs to `health.hair.core` → **kept off lock-screen reminders!** |
| **PM / Bedtime** | Magnesium glycinate | 200 mg PM *(or bedtime)* | Normal Evening row |
| **PM** | L-theanine | 1 pill PM (*brand & dose pending label photo*) | Normal Evening row |
| **Discreet** | Retatrutide | **Record only** (separate quiet slot, never prominent) | Off lock-screen, zero reminders, zero coaching |

**Hard-limit wall:** Opus records ticks and verbatim label photos only. Never suggest starting, stopping, or changing any dose.

**Plain-English Why:**
- **Source (`BRIEF.md` §3 & Hard Limits; `research.md` §F; `GUIDE.md` §12):** Donald asked to restore his full supplement checklist without turning Opus into a prescriber. Using `health.hair.core` keeps sensitive medication names off lock-screen notifications automatically.

---

## Deliverable 4: Opus Improvements ("So Useful I'd Feel Weird Not Using It")

*Grounded directly in what Opus **1.53.0** already has (verified in `js/tabs/train.js`, `js/tabs/food.js`, `js/tabs/growth.js`, `js/tabs/today.js`, `js/ui.js`, `helper/worker.js`, `GUIDE.md`).*

### 4.1 Feature Specs (ADHD Point-of-Performance Design)

| Feature | What Opus Already Has (Don't Rebuild!) | What to Add / Sharpen | Minimum-Tap Point-of-Performance UX | Inspiration |
|---|---|---|---|---|
| **1. Live Workout Mode** | `ui.wake(true)`, `Opus.rest` auto timer + chime, double progression, plate math, "Make today lighter" (`adjust`) in `js/tabs/train.js` | Bigger bottom-thumb `Log Set` bar pre-filled with last weight/reps; single-screen focus (no scroll hunt); subtle PR flash; inline Assault Bike interval starter right below last lift | **1 tap** to log a set; auto-starts rest timer; zero context switch for bike intervals | Hevy (`research.md` §D4) |
| **2. 1-Tap Swap Button** | `js/library.js` (~370 lifts), exercise replacement inside editor | Optional `swaps: ["id1", "id2"]` array on workout blocks/exercises in `plan.json`. Tap **`Swap`** on the active lift → sheet pops 2–3 pre-matched alternatives (construction crowd + Home 10-ft Pad!) | **2 taps total** (`Swap` → pick option) for *today only*; secondary toggle if permanent. Zero browsing 370 lifts mid-gym! | Hevy + YMCA construction survival |
| **3. Bad-Day Mode** | `Plan.growthPaused()`, welcome-back card (`today.js` line 882), `adjust` ("Make today lighter") | Global calm 1-tap toggle (**"Floor mode"** / **"Low-energy day"**) on Today & Train: (a) swaps workout to 20-min Floor, (b) shows 150g Emergency Shelf foods, (c) cuts Cassius to Lamp + 1-line read | **1 tap** on Today; slate/neutral palette (never red/broken!); counts as a **complete day**, zero guilt! | MacroFactor + Dan John (`research.md` §D2, §D4) |
| **4. Cook Mode** | `ui.wake(true)` + `{N min}` timer parsing in `oneoffs` (`GUIDE.md` §11) + `Edit this meal` (`js/tabs/food.js`) | Full-screen kitchen-counter view for weekly meals, Sunday prep & "Chef It Up": giant 1–2-step text, tap-to-cross ingredient drawer, clickable inline timers reusing `Opus.rest` dock pattern | Screen stays awake; giant greasy-hand **`Prev / Next`** footer buttons; 1 tap starts step countdown | Paprika / NYT Cooking (`research.md` §D4) |
| **5. Quiet Urge / Reset Button** | Existing breath helper (`js/breath.js`), neutral non-streak design (`growth.js` line 6) | Discreet icon/row tucked in evening Today or Memory pull-down labeled simply **"Reset"** (NO substance words, NO pinned title, NO streaks!). Opens 3-min sheet: 60–90s breath pacer → 1 pre-written *If-Then* option (water / 5-min walk / 2 book pages / 1-line voice dump) → optional 1-tap `Passed` / `Slipped — no big deal` + optional 1-word trigger (`tired`, `bored`, `stress`, `weekend`) | **1 tap** to open, **0 guilt**, logs silently ONLY for Sunday's shame-free pattern check (`adhd-pattern-review-and-slip-prevention`) | MacroFactor + Gollwitzer (`research.md` §A3, §D4) |
| **6. Jarvis Nudges on Misses** | `logs.json` timestamps (`checks`, `workouts`, `eaten`, `sync`), push infra (`push.json`) | **`silent-exception-routine` ladder** (see §4.2 below)—strictly silent when on track! | Zero daily nag banners; at most **1 calm message** per 4–7 day gap with 1-word reply (`back` / `pause`) | SpaceXSI Tip 13–14; `@poteto` (`research.md` §B) |
| **7. Chat <-> Opus Check-Off Sync** | `save_growth` (helper 1.28.0) for `growth.json` + `add_to_outbox` (13 sections in `grok.json`) | Two targeted additive changes: (a) allowlist `checks` (e.g. `growth-lesson`, routine IDs) + `writing` summaries in `grok.json` / `helper/worker.js` + `GUIDE.md` §4 test parity; (b) allowlist Cassius Grok Bot chat/voice link in `js/tabs/growth.js` line 283 (`talk.url` currently restricts to `claude.ai`) | Say *"Done with Epictetus"* in Cassius voice → Today ticks automatically, zero double admin! | Single-Surface Sync (`research.md` §D4) |

**Plain-English Why:**
- **Source (`research.md` §A3, Barkley Point-of-Performance):** Unmedicated ADHD fails at the *exact moment of performance* (gym floor with hands chalked, kitchen counter with raw chicken, exhausted 7:00pm couch)—not from lack of planning. Designing one-handed, minimum-tap tools that reuse Opus's existing wake lock, rest dock, and non-streak ethos makes Opus indispensable without app bloat.

---

### 4.2 Jarvis's Silent-by-Default Miss-Nudge Policy (`silent-exception-routine`)

| Situation | What Jarvis Does | Why |
|---|---|---|
| On track (normal days) | **Total silence.** Zero "Great job!" or "Don't forget!" pings | Respects attention; avoids notification blindness (`@0xg4tsby` quota/noise finding) |
| **1 missed day** | **Total silence.** | One missed day is normal human noise (OT, tired, family), never a failure |
| **2 consecutive planned misses** (e.g., Tue + Thu workout, or 2 quiet days) | **One 2-line nudge next morning:** *"Two days quiet. Want the 20-min Floor today or push to Saturday?"* | Low-friction *If-Then* exit ramp before a slip snowballs |
| **4+ days completely dark** (potential bender) | **One single check-in, then 7 days silence:** *"Been quiet since [date]. Zero guilt, zero backlog. Reply `back` for the gentle 2-day re-entry, or `pause` if you need space."* | Matches `adhd-pattern-review-and-slip-prevention`; never nags someone avoiding their phone |
| **Sunday evening Chief-of-Staff audit** | Speaks **only** if there's an exception: repeatable trigger pattern (`date -> trigger -> 1 small tweak`), budget >$125/wk, stale bot routine/unused tab, or a `KEEP / MERGE / RETIRE` recommendation | SpaceXSI Tip 20 — keeps the whole system lean and self-healing |

**Plain-English Why:**
- **Source (`research.md` §B, Tips 13–14, 20; §C `silent-exception-routine`):** Nag bots get muted by Week 2. Exception-only nudges protect trust so that when Jarvis *does* text, Donald actually reads it.

---

### 4.3 Earn-Then-Automate Rollout Sequence (Jan 1 → Mid-Jan → Late Jan/Feb)

*Do NOT build all 7 features + automated routines for Jan 1.*

| Tier | Target Window | Ships | Why Now (and Not Earlier/Later) |
|---|---|---|---|
| **Tier 1 — Jan 1 Launch** | Dec 30–Jan 2 | **Data-only plan setup (zero fragile code!):** Week A/B food + Walmart list + supplements, 4-day workout + swap cues + 20-min Floor workouts, Cassius Term 1 in `growth.json`.<br>**2 surgical app additions (if approved):** **1-Tap Swap Button** + **Bad-Day / Floor Mode**. | South Hanover YMCA is under construction *right now* (since Dec 15), and January burnout/benders kill momentum in Weeks 2–3. Manual Jarvis/Cassius runs start collecting the 2-run proof required by `earn-then-automate`. |
| **Tier 2 — Mid-January** | ~Jan 15 (after 2 wks real logs) | **Live Workout Mode UI polish** (guided by real gym notes in `desk.json`), **Cook Mode**, and **Quiet Reset Button**. | Wait 14 days so real gym-floor friction informs Live Workout polish, "Chef It Up" proves it sticks before investing in Cook Mode, and the Reset flow is tested first as a lightweight note/chat cue. |
| **Tier 3 — Late Jan / Feb** | ~Feb 1 (after 2+ clean manual runs → Skills) | **Full `grok.json` `checks`/`writing` sync** (helper + `GUIDE.md` + test updates), **repointed `talk.url` to Cassius Grok Bot**, and **Jarvis automated `silent-exception-routine` (Code Mode)**. | Protects against premature schema churn (note `helper/worker.js` line 224 tests enforce exact `GUIDE.md` §4 section parity!) and earns automation only after manual thresholds prove helpful, not annoying. |

**Weekly Chief-of-Staff Rule (SpaceXSI Tip 20):** Any feature, routine, or Growth card untouched for **3 straight weeks** goes on Sunday's **`RETIRE?`** list. Adding requires earning; removing stays easy.

**Plain-English Why:**
- **Source (`research.md` §B, Tip 12 & 20; §C `earn-then-automate`):** Shipping 7 features + polling bots on Jan 1 guarantees bugs, overwhelm, and "I broke the app" abandonment. Tiering puts construction survival and bender defense first, and delays schema/automation until real usage earns it.

---

## Self-Check Against `BRIEF.md`

| Brief Rule / Constraint | Status | Notes / Gaps Flagged Honestly |
|---|---|---|
| Plain-English **Why** on every section tied to source or Donald fact | Pass | Every numbered section across Deliverables 1–4 carries an explicit **Plain-English Why** citing `research.md`, `BRIEF.md`, `GUIDE.md`, or verified repo facts. |
| Zero parroting of Donald's wording | Pass | Constraints translated into concrete pedagogy (Oxford/Bloom/Adler), fatigue engineering (axial-light Tue/Thu), USDA cold-holding, *Salt/Fat/Acid/Heat*, and Hevy/MacroFactor UX. |
| Creative outside models cited | Pass | Oxford Tutorial, Bloom 2-Sigma, Roediger & Karpicke, Adler/Trivium, Spoken Feynman, Helms/Schoenfeld, Dan John, Chlebowski, Cortis, Nosrat, USDA FSIS, Hevy, MacroFactor, Paprika/NYT Cooking, Ferman, Barkley, Gollwitzer, Dodson, SpaceXSI / `@poteto`. |
| ADHD-native (no meds, start friction, externalized cues, novelty, benders) | Pass | 5-min ramps, pre-loaded defaults, voice/paper/20–25 min bursts, Assault Bike games, Chef It Up skill ladder, Floor Mode, zero-backlog freeze, shame-free pattern checks. |
| Grok Bot best practices | Pass | Small roster (Jarvis + Cassius), 4-line brief + explicit Never, earn-then-automate (2 runs → Skill → Code Mode), event-driven/silent routines, memory = rules vs. Opus JSON = state, shift-left, weekly CoS audit. |
| Hard Limits respected & restated | Pass | Verbatim fresh-yes wall in Core Rules + Cassius's `Never` line. |
| RuneScape OUT; Weed quiet/afterthought (no streaks/preach/substance titles) | Pass | Zero RuneScape features; weed mentioned only in Core Rules + neutral `Reset` button design (zero streaks, zero substance labels). |
| Supplements & meds record-only (no dosing advice) | Pass | Full AM/PM checklist restored; `hair.core` privacy noted; label-photo unknowns flagged honestly (`D3`, `Vit K`, `L-theanine`). |
| Never invent numbers / flag unknowns | Pass | All lifting `start` weights = `null`; unverified YMCA Sunday hours flagged; Sagan owned title flagged unverified; Greek vs. regular yogurt label/price flagged; basket kcal overshoot audited with real math. |
| Design docs only (no code, `opus-data`, PR #8, `main`, bots) | Pass | Only `docs/jan-reset-v2/antigravity-draft.md` created on `jan-reset-design`. |

---

## The 3 Places I Am Least Sure (Want Jarvis's Toughest Review)

1. **Workout Day Order & Fatigue Assumption (`Sat Lower A / Sun Upper A / Tue Lower B / Thu Upper B`):**
   I put **Lower B on Tuesday evening** (after Mon+Tue 10-hr shifts) using axial-light machines and **Upper B on Thursday** (protecting Friday OT legs/back, with RIR 2 on grip work). Push back hard: if Donald's *legs* are cooked specifically on Tue/Wed vs. *upper back/grip/hands* cooked after conduit/wire pulls, would flipping Tue ↔ Thu—or putting Upper A on Sat / Lower A on Sun so Lower gets Fri night + Sat full rest before Sunday—actually recover better? We also still haven't confirmed South Hanover YMCA's exact Sunday open hours during construction.

2. **Empirical Learning-Style Lab Pace (Four 2-Week A/B Blocks = 8 Weeks):**
   Is cycling through Audio-Walk → Spoken Feynman → Pen-and-Paper → Socratic Q&A for **two full weeks each** too slow, too sterile, and too "lab-rat" for an unmedicated ADHD learner trying to *enjoy* January curiosity? Or would **1-week sprints** (noisy data, faster spark) or running **2 favored modes side-by-side** in Weeks 1–4 beat a rigid 8-week trial?

3. **Deferring Chat <-> Opus `checks` Sync to Tier 3 (~Feb 1):**
   I held `grok.json` `checks`/`writing` sync until Tier 3 to follow `earn-then-automate` and avoid changing `helper/worker.js` + `GUIDE.md` §4 parity tests right before Jan 1. My real worry: if Donald talks to Cassius in voice at 5:45am on Jan 4 and then opens Opus at 6:00am to find Today's lesson *still unchecked*, does that duplicate-logging friction break the "one mentor" magic in Week 1—making a tiny `checks: ["growth-lesson"]` additive hook worth pulling into Tier 1/early Tier 2 instead?
