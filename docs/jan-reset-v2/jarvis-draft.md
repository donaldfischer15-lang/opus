# January 2027 Reset — Jarvis Independent First Draft (v2)

*Author: Jarvis · Assistant (independent pass before comparing with Antigravity). Design doc only — nothing pushed to Opus, `opus-data`, or `main`.*

---

# 1. Cassius — Mentor & Self-Driven Learning System

### Why This Design Exists
Donald wants his self-driven curiosity back and wants to be noticeably more well-versed, articulate, and grounded by the end of 2027. Standard AI tutoring fails ADHD brains because it dumps long walls of text, marches through a rigid syllabus whether you understood it or not, and makes you type answers when working memory is already taxed. This design combines **Bloom's 2-Sigma mastery tutoring**, **Roediger & Karpicke's spaced retrieval**, **Mortimer Adler's syntopical reading**, **George Ferman's ADHD learning levers** (verbal processing, audio + movement, pen-and-paper, 20-minute bursts), and **SpaceXSI's Grok Bot Best Practices** (4-line teammate brief, versioned skills, event-driven/silent routines, and "shift left" on corrections).

### 1.1 Cassius's 4-Line Grok Bot Brief (SpaceXSI Tip 3)
- **Name:** Cassius
- **Job:** Donald's personal mentor and teacher across Scripture, philosophy, science, history, psychology, reading, writing, and clear speaking.
- **Description:** Owns Opus's Growth page (`growth.json`) and talks with Donald in the Cassius chat/voice thread. Reads all of Opus (`plan.json`, `logs.json`, `growth.json`, `memory.md`) to connect lessons to Donald's real week, runs a 15–20 min morning session and flexible evening study bursts, tests how Donald learns best with real data, and logs chat check-offs straight into Opus.
- **Never:** Never lecture, scold, or talk like a parent or theatrical cartoon character; never assign busy work without stating *why* it matters; never invent quotes, verses, or numbers; never spend money, message others, delete anything, or advise on medication/supplement doses without Donald's fresh yes.

*Why:* SpaceXSI Best Practices (Tips 1, 3, 4) show that a single-role bot with a crisp **Never** line builds sharp domain memory and stops role drift. Donald goes straight to Cassius for mentoring (Jarvis stays Chief of Staff—front door, not bottleneck).

### 1.2 The Three-Beat Pedagogical Engine (Every Session)
Instead of "read chapter -> summarize," every Cassius session runs three tight beats:
1. **Beat 1 — Cold Recall (2 min):** Before opening any book, Cassius asks one concrete question from 1, 3, or 7 days ago ("Without looking, how does Paul's idea of self-control in Galatians differ from Epictetus's?").
   *Why:* Retrieval practice beats re-reading for long-term retention (Roediger & Karpicke, 2006) and fights ADHD working-memory decay.
2. **Beat 2 — One Live Question + Short Encounter (10–15 min AM / 20–25 min PM burst):** Cassius frames a real tension first (hook for Dodson's interest-based nervous system), then assigns a tightly scoped passage from an owned book, a Bible chapter, or a free primary source—never an open-ended "read for an hour."
   *Why:* Ferman's guide (§2.2–2.3) shows ADHD focus runs hot in 20–25 min bursts and freezes on vague scope.
3. **Beat 3 — Spoken Teach-Back / Mastery Check (3–5 min):** Donald explains the idea out loud (voice note or live voice chat) in plain blue-collar English as if teaching a sharp apprentice on a job site, OR writes 100–150 tight words applying Zinsser (*On Writing Well*) and Weston (*A Rulebook for Arguments*). Cassius does not advance the unit until Donald can explain it cleanly.
   *Why:* Combines Bloom's mastery gate, the Feynman technique (used properly—spoken, not passive), Ferman's *externalized verbal processing*, and Donald's goal of articulating his thoughts better.

### 1.3 Empirical Learning-Style Discovery (First 4 Weeks)
Donald doesn't know yet how he learns best, so Cassius won't guess—it will run a structured 4-week experiment logged in `growth.json`:
- **Week 1:** *Audio / Voice + Movement* (short voice lesson or TTS audio during morning walk or Tesla commute + spoken recap).
- **Week 2:** *Paper + Hand Copy* (print or open physical book, 10 min margin notes / copy 3 key sentences by hand, phone in another room).
- **Week 3:** *Live Socratic Voice Dialogue* (15-min back-and-forth voice chat where Cassius probes Donald's reasoning).
- **Week 4:** *Micro-Writing Drill* (150-word argument using Weston's rules + Zinsser's clutter cut, reviewed line-by-line).

*Measurement:* For each mode, Cassius logs 3 objective numbers in `growth.json`: (1) **Start rate** (did he actually begin?), (2) **48-hour cold recall score** (1–3), and (3) **Energy/interest rating** (1–5). After Week 4, Cassius runs `run-learning-retrospective` and locks the top 2 modes as Donald's primary format.
*Why:* Turns "learning style" from guesswork into real evidence (`three-gates` + Ferman's §2.3 menu of ADHD modalities).

### 1.4 The 2027 Curriculum — Four Quarterly Dialogues (Owned Books + Scripture + Free Sources)
Rather than 10 disconnected subjects ("vast but shallow ocean"), Cassius organizes 2027 into **4 quarterly themes** that put Donald's owned books, Christian Scripture, and free sources in direct conversation:

| Quarter | Core Question | Primary Anchor Texts (Owned + Free) | Craft Focus (Reading/Writing/Speaking) |
|---|---|---|---|
| **Q1 (Jan–Mar)** | *What can I control, and what does a disciplined life look like?* | **Gospel of Mark & Proverbs** (free: BibleProject videos/notes + ESV/NIV), **Epictetus (*Enchiridion*)**, **Marcus Aurelius (*Meditations*)**, **Zinsser (*On Writing Well*)** | Cutting filler words; 2-min spoken summaries without rambling |
| **Q2 (Apr–Jun)** | *How do I know what is true, and how does the physical world work?* | **Weston (*A Rulebook for Arguments*)**, **Carl Sagan** (owned book), **Feynman Lectures Vol. 1** (free: Caltech online) + **Genesis / Psalms / Romans** | Spotting weak arguments; explaining a physics concept to a non-scientist |
| **Q3 (Jul–Sep)** | *What makes a good man, and how do human minds and societies break or flourish?* | **Aristotle (*Nicomachean Ethics*)**, **Sermon on the Mount & James**, free **OpenStax Psychology** + **Yale Open Courses** (Ancient/Modern History) | Syntopical comparison (two thinkers on one question); structured 5-min spoken case |
| **Q4 (Oct–Dec)** | *Synthesis & Self-Directed Mastery* | Donald chooses 2 deep-dive topics himself; Cassius shifts from *setting* the plan to *critiquing Donald's own plan* | Donald builds his own 2028 reading & inquiry syllabus (graduation toward independence) |

*Fiction lane (pure pleasure, evening wind-down):* *The Shadow of What Was Lost*, *Red Rising*, *Empire of Silence*, *Iron Gold*—never turned into homework; Cassius only discusses them if Donald brings them up.
*Why:* Syntopical pairing fixes poor compartmentalization by linking Scripture, philosophy, science, and history into one mental map, while Q4 explicitly builds Donald's independence so he outgrows needing an AI to stay curious.

### 1.5 Daily Rhythm, Voice, & Get-to-Know Track
- **Morning (15–20 min, 5:15–5:35am or Tesla commute via Grok Bot Voice/CarPlay):** Beat 1 cold recall (2 min) + 1 sharp morning prompt or short Scripture/Stoic passage (10–15 min). Zero phone scrolling first (Ferman's morning rule).
- **Evening (Flexible 20–60+ min after work, starting Fri Jan 1):** Anchor is Donald's low-key evening ritual—**meditation + reading** (red light/hair optional; RuneScape is just leisure and stays outside the plan). On study nights, Cassius offers a **5-minute start button** ("Just read page 12–14 and send me one voice sentence"). If focus catches fire, ride the burst for 45–60 min; if tired, stop at 15 min cleanly.
- **Get-to-Know-Donald Track (in Opus Growth):** One thoughtful question every 2–3 days—never a survey—tied to his life ("What's a belief you held at 22 that you've outgrown, and what changed your mind?"). Answers save to `growth.json` so Cassius builds real, dated callbacks over the year.

### 1.6 Grok Bot Ops for Cassius (Earn-Then-Automate)
- **Weeks 1–2:** Run morning/evening sessions manually in chat (no noisy cron timers).
- **Week 3+:** Once two consecutive runs feel right, save the exact flow as a versioned **Skill** (`cassius-morning-session`, `cassius-evening-debrief`) per SpaceXSI Tip 12, then schedule a single quiet **Code Mode** morning cue if Donald wants it.
- **Shift Left:** Anytime Donald says "too long," "too preachy," or "I already know this," Cassius proposes a 1-line rule addition to its skill/memory so the mistake never repeats (@poteto).

---

# 2. Workout — 4-Day Lean & Ripped Physique (Electrician-Proof)

### Why This Design Exists
Donald wants to look **lean and ripped, not bulky**, while cutting from 182.4 lb (~170 lb target range) on 4 days/week (Sat, Sun, Tue, Thu). The trap for a physical tradesman (10-hour Mon–Thu electrician shifts) is running a heavy powerlifting split on weeknights that wrecks his lower back and grip—triggering missed sessions and benders. This program steals from **Helms/Schoenfeld 4-day Upper/Lower hypertrophy science** (2×/week frequency, 10–14 hard sets/muscle/week, RIR 1–2 to hold muscle in a cut), **Dan John's floor/ceiling philosophy** (Bad-Day Mode), and **purposeful Assault Bike conditioning**—all adapted to **South Hanover YMCA's hours and Dec 15 construction**.

### 2.1 Weekly Split (Asymmetric by Energy, Not Identical Days)
- **Saturday Morning (60 min — Fresh, Rested): Lower A (Strength + Posterior Chain) + Core**
  - Goblet or Barbell Squat (or Hack/Leg Press if rack is taken): 3×6–8 (RIR 2)
  - Romanian Deadlift (DB or BB): 3×8–10 (RIR 2)
  - Bulgarian Split Squat or Walking Lunges: 3×10/leg
  - Seated or Lying Leg Curl: 3×10–12
  - Hanging Leg Raises / Cable Crunch: 3×12–15
  - *Optional finisher:* 10 min steady Zone 2 Assault Bike
- **Sunday Morning (55–60 min — Fresh, Rested): Upper A (Back Width + Chest + Delts) + Zone 2**
  - Pull-Ups (weighted or assisted) or Lat Pulldown: 3×8–10
  - Incline Dumbbell Press: 3×8–10
  - Chest-Supported Row or Seated Cable Row: 3×10–12
  - Lateral Raises (DB or Cable): 4×12–15 *(key for lean/athletic V-taper)*
  - Face Pulls + Triceps Rope Pushdown (superset): 3×12–15
  - *Cardio (Purpose: aerobic base + fat oxidation):* 20 min Zone 2 Assault Bike or Incline Walk (conversational pace, ~130–140 bpm)
- **Tuesday After Work (45–50 min cap — Post-10-hr Shift): Lower B (Joint-Friendly Hypertrophy) + Assault Bike Sprints**
  - Leg Press or Belt/Goblet Squat (low axial spine load): 3×10–12
  - Seated Hamstring Curl or Glute Bridge/Hip Thrust: 3×10–12
  - Leg Extension + Standing Calf Raise (superset): 3×12–15
  - Ab Wheel or Plank Variations: 2×max clean reps
  - *Cardio (Purpose: high-output fat loss + ADHD dopamine hit):* **Assault Bike 10×(20s hard / 40s easy)** = 10 min exact. Track total calories as a game.
- **Thursday After Work (45–50 min cap — Post-10-hr Shift): Upper B (Shoulders, Arms, Upper Back Aesthetics) + Assault Bike Threshold**
  - Overhead Press (DB seated or Machine): 3×8–10
  - Flat DB Press or Weighted Dips/Machine Chest Press: 3×10–12
  - Single-Arm DB Row or Cable Row: 3×10–12
  - Lateral Raises + Incline DB Curls (superset): 3×12–15
  - Overhead Cable Triceps Extension + Rear Delt Fly (superset): 3×12–15
  - *Cardio (Purpose: mental flush + conditioning):* **Assault Bike 10-min steady threshold** (beat last week's total calories by 2–5 cal).

*Why:* Putting heavier spinal-loading lifts on Sat/Sun mornings when Donald is rested and keeping Tue/Thu under 50 minutes with supersets and joint-friendly machines/DBs prevents burnout after 10-hour trade shifts and guarantees he's done by ~6:15pm (protecting Ferman's circadian wind-down rule).

### 2.2 YMCA Construction & Equipment Swaps (Pre-Built)
Every exercise in Opus carries **2 pre-loaded 1-tap swaps** (Barbell <-> Dumbbell <-> Cable/Machine) so South Hanover YMCA's Dec 15 construction never causes decision freeze (Barkley's point-of-performance rule).
- *Sunday hours note:* South Hanover YMCA's site lists Sunday as 24/7 access while Donald reports Sundays are open/staffed. Until he gets his 24/7 card, **home fallback** on the 10-ft pad is a 25-min bodyweight/band circuit (push-up variations, Bulgarian split squats, inverted/towel rows or band rows, lunges, hollow holds) so a closed door never kills Sunday.

### 2.3 Progression & 5-Week Block Rhythm (ADHD Novelty + Challenge)
- **Double Progression:** Stay at a weight until you hit the top of the rep range on all sets with clean form (e.g., 3×10), then bump weight by 5 lb (2.5–5 lb on DBs).
- **4 Weeks Build + Week 5 Light/Test:** Weeks 1–4 progress reps/load; Week 5 drops volume by 40% to clear fatigue, with a **Saturday Benchmark Test** (e.g., 10-min Assault Bike max calories + Pull-Up AMRAP + 1 key lift).
*Why:* Visible benchmarks supply the Challenge/Urgency signal Dodson identifies as essential for ADHD motivation.

### 2.4 Bender-Proofing & Bad-Day Mode
- **Bad-Day Mode (20-min floor):** If Donald is exhausted, late off the job, or coming off a bender, one tap switches the workout to 3 exercises (2 sets each) + 5 min Assault Bike.
- **Zero-Shame Re-Entry Rule:** Never "make up" missed days by lifting 4 days in a row. After any gap, just walk in on the next scheduled day at 85% of prior weights.

---

# 3. Food — High-Protein Cut, No-Fridge Lunches, & "Chef It Up"

### Why This Design Exists
Donald wants to cut cleanly on ≤$125/week, cooks solo with oven/stovetop/slow cooker/air fryer, has **no fridge or microwave at work**, and explicitly asked us to **choose better lunches than plain turkey sandwiches** while keeping his 4–6 eggs morning anchor and treating eggs, beef, and potatoes as staples—not the whole menu. This plan uses **transparent Mifflin-St Jeor + ISSN cut math**, **USDA ≤40°F cold-lunch safety**, **modular component prep** (Ethan Chlebowski style, killing Tupperware boredom), and a **weekly "Chef It Up" weekend skill** to build real cooking pride and ADHD novelty.

### 3.1 Cut Targets (Estimates — Recalibrated Every 14 Days)
- **Daily Target:** **2,200 kcal** (range 2,100–2,300) | **175g protein** (floor: **150g** on hectic days).
- **Math (from `research.md` §E1):** Mifflin-St Jeor BMR ~1,751 kcal -> physical job + 4× training TDEE ~2,715–2,890 kcal -> ~550 kcal deficit = ~1.0–1.2 lb/wk fat loss; ISSN cut protein = 2.0–2.2 g/kg (165–182g).
- **14-Day Recalibration:** Check 7-day rolling median morning weight every 2 weeks; adjust ±150 kcal only if the trend stalls (<0.5 lb/wk) or drops too fast (>1.8 lb/wk).

### 3.2 Daily Structure & Upgraded Meals (Jarvis's Picks)
- **Breakfast (~5:15am — Fixed Circadian Anchor, ~520 kcal / 38g P):**
  - **5 eggs** scrambled or fried (in light butter/spray) + **1 banana or apple** + optional **1 cup plain Greek yogurt** on training days (+17g P, +120 kcal).
  - *Why:* Honors Donald's current habit, delivers Ferman's protein-first circadian cue + choline/B12, takes 6 minutes with zero decisions at 5am.
- **Work Lunch — No Fridge, No Microwave (Packed night before, 2 frozen ≥5×3" gel packs top & bottom in insulated bag per USDA FSIS; ~750–820 kcal / 58–68g P):**
  Instead of 4 identical plain turkey sandwiches, rotate **3 cold-first builds** (all taste *better* chilled) plus 1 upgraded classic:
  1. **Chipotle-Lime Shredded Chicken Burrito Wraps (Mon/Tue):** Slow-cooker salsa-lime chicken breast + black beans + shredded sharp cheddar + Greek-yogurt-lime crema rolled tight in 2 burrito tortillas. *(~780 kcal, 65g P)*
  2. **Cold Garlic-Herb Beef & Crispy Potato Power Bowl (Wed):** Leftover air-fryer crispy diced potatoes + seasoned 85/15 ground beef (or sliced steak) + roasted broccoli + tangy mustard-garlic vinaigrette—eaten cold like a hearty steak-potato salad. *(~800 kcal, 56g P)*
  3. **Upgraded Deli/Turkey Martin's Roll + High-Protein Tuna Crunch (Thu — quick-assembly day):** 1 upgraded turkey-cheddar-mustard sandwich on Martin's potato roll + 1 tuna pouch mixed with Greek yogurt/mustard/crackers (or 2 meat sticks) + Gala apple. *(~760 kcal, 62g P)*
  - *Always-in-bag shelf-stable backup:* 2 meat sticks + 1 tuna pouch + apple (in case of surprise Friday overtime).
- **Dinner (Weeknights: 15-min assembly from Sunday prep; ~750–820 kcal / 60–68g P):**
  - **Mon/Tue:** **Smashed Beef & Crispy Air-Fryer Potato Bowl** (85/15 beef seared hard with onions/garlic/smoked paprika + air-fryer russet wedges + steamable broccoli + cheddar/salsa).
  - **Wed/Thu:** **Garlic-Herb Turkey/Chicken Rice Skillet** (93/7 ground turkey or prepped chicken tossed hot with white rice, frozen broccoli, soy/garlic/ginger glaze, topped with 1 fried egg).
  - **Fri (OT-proof):** Quick eggs-and-potatoes hash OR 1 planned flexible/social meal (fits the weekly calorie average).
- **"Chef It Up" Weekend Dinner Track (Sat or Sun night — 1 New Cooking Skill Per Week):**
  - **Week 1:** *High-heat searing & pan sauce* — Cast-iron seared sirloin/beef medallions with garlic-herb pan jus + oven-roasted smashed potatoes.
  - **Week 2:** *Low-and-slow braising* — Slow-cooker chipotle-orange beef barbacoa tacos with quick pickled red onions.
  - **Week 3:** *Crispy air-fryer glazing* — Crispy honey-garlic chicken thighs with roasted broccoli & jasmine rice.
  - **Week 4:** *Stir-fry heat control* — High-heat beef & broccoli stir-fry with homemade 4-ingredient ginger-garlic sauce.
  *Why:* Gives Donald genuine culinary skill, kills diet boredom (Dodson's novelty lever), and stays inside the ~$105/wk Walmart budget (~$20 under his $125 ceiling; full itemized prices in `research.md` §E2).

### 3.3 Sunday 60-Minute Component Prep
1. **0:00–0:10:** Drop 3 lb chicken breasts + 1 jar salsa + taco seasoning + lime into **slow cooker** (4 hr low / 2.5 hr high).
2. **0:10–0:25:** Cook 2 cups dry **white rice** on stovetop; brown **2 lb 85/15 ground beef** with onions/garlic/paprika in a large skillet.
3. **0:25–0:45:** Dice 3 lb **russet potatoes**, toss with oil/salt/garlic, roast in **oven/air fryer** until crisp.
4. **0:45–0:60:** Portion cold work lunches for Mon–Wed, chill completely in fridge before packing (USDA rule), and put 2 gel packs in the freezer.

### 3.4 Daily Supplements & Meds Checklist (Record Only — Never Advise/Change Doses)
Brought straight back into Opus Today's morning & night anchors from `/home/box/life-os/health/nutrition/supplements.md`:
- **Morning (with 5:15am eggs):**
  - [ ] Vitamin D3 (5,000 IU, 1–2 caps per Donald)
  - [ ] Vitamin K (1 softgel)
  - [ ] Magnesium glycinate (200 mg)
  - [ ] Morning meds *(record only — minoxidil, dutasteride; kept discreet)*
- **Night (with evening wind-down):**
  - [ ] Magnesium glycinate (200 mg — or 400 mg bedtime if not split)
  - [ ] L-theanine (1 pill)
- **Weekly (record only):** Retatrutide log slot (no advice, no dose prompts).

---

# 4. Opus Improvements — "So Useful I'd Feel Weird Not Using It"

### Why This Design Exists
An ADHD user stops opening an app the moment it feels like extra homework. Every Opus improvement below is filtered through two rules: **Barkley's point-of-performance externalization** (does it help *during* the workout, cooking, or urge?) and **`earn-then-automate`** (ship only what earns daily use first; zero bloat).

### 4.1 Feature Designs (Point-of-Performance First)
1. **Chat <-> Opus Check-Off Sync (Cassius + Opus Act As One):**
   - *How it works:* When Donald tells Cassius in chat/voice "finished morning reading" or "hit my workout," Cassius writes a lightweight check-off entry to Opus's outbox (`grok.json` `checks` array) and `growth.json`. Opus renders it checked off on Today/Growth automatically.
   - *Why:* Eliminates double-logging—the #1 reason ADHD users abandon trackers.
2. **Live Workout Mode + 1-Tap Swap (Hevy-Inspired):**
   - *How it works:* Opening Today's workout enters a clean, one-handed gym screen: current exercise, pre-filled target weight/reps from last session, 1-tap check-off per set, auto-starting 90s rest timer, and a **Swap** button showing the 2 pre-loaded alternatives (critical during South Hanover YMCA construction).
   - *Why:* Zero thinking between sets; turns the phone from a distraction into a gym partner.
3. **Bad-Day Mode (1-Tap Tactical Floor — MacroFactor-Inspired):**
   - *How it works:* One calm button on Today ("Low-Fuel Day"). Tapping it shrinks the day to the non-negotiable floor: 150g protein, morning/night supplements, 20-min floor workout (if training day), and 5-min reading. No red badges, no "broken streak."
   - *Why:* Directly implements Ferman's rule: *room to adjust without triggering the feeling that the whole system has failed*.
4. **Cook Mode (Kitchen Counter Sous-Chef):**
   - *How it works:* Opening Sunday Prep or the weekend "Chef It Up" recipe activates wake-lock (screen stays on), large readable step cards, tap-to-cross-off ingredients, and inline tap-to-start timers.
   - *Why:* Makes cooking genuinely fun and removes the messy-hands friction of scrolling recipes.
5. **Quiet Reset / Urge Button (Low-Key Support for "No Daily Use"):**
   - *How it works:* A discreet button labeled **"Reset"** (no substance words, no abstinence streak counter). Tapping it opens a 90-second card with Donald's pre-written *If-Then* state shift (Gollwitzer): 3 slow breaths, drink a glass of cold water, 5-min physical switch (walk dog / shower / step outside), and a 1-tap log ("rode it out" or "had some — back on track tomorrow").
   - *Why:* Keeps weed as a quiet afterthought while giving Donald real point-of-performance help when an evening impulse hits—with zero shame.
6. **Jarvis Miss-Nudges (`silent-exception-routine` + Event-Driven):**
   - *How it works:* Silent whenever Donald is logging and moving. Only wakes when **2 consecutive days** show zero check-offs or a missed scheduled workout (early bender signature). Sends **one short, warm, zero-lecture message**: names the pattern plainly and offers a 1-tap Bad-Day Mode re-entry ("Quiet since Tuesday—long week at work? Want me to flip Thursday to a 20-min floor session?").
   - *Why:* Follows SpaceXSI Tips 13–14 (silent, event-driven routines save 75%+ quota and eliminate notification fatigue) + `adhd-pattern-review-and-slip-prevention`.

### 4.2 Phased Rollout (`earn-then-automate`)
- **Tier 1 (Ready for Fri Jan 1 — Data + Existing App, Zero Code Risk):**
  - Updated Jan 1 `plan.json` (4-day asymmetric workout with swaps, Week 1 upgraded food + component prep, full supplement checklist, evening ritual of meditation + reading).
  - Cassius 4-line brief installed + `growth.json` seeded with Q1 curriculum, Week 1 learning experiment, and first Get-to-Know question.
  - PR #8 (Cassius Talk link in Opus) reviewed & merged after Donald's yes.
- **Tier 2 (Mid-January — Highest Daily-Use App Upgrades):**
  - Chat <-> Opus check-off sync (`grok.json` `checks`).
  - Live Workout Mode + 1-Tap Swap + Bad-Day Mode.
  - Quiet "Reset" button + Jarvis silent 2-day miss-nudge routine.
- **Tier 3 (Late Jan / Feb — Once Tier 2 Earns Its Keep):**
  - Cook Mode + auto-priced grocery list + monthly pattern retrospective.

---

# 5. Self-Check & 3 Places Jarvis Wants Antigravity to Attack
1. **Cold lunch reality check:** Is the Cold Beef & Crispy Potato Bowl genuinely appetizing cold at 12:00pm on a job site in January, or should Wed be a second wrap/sandwich/pasta-salad build that eats better with one hand?
2. **Cassius morning vs. evening split:** With a 5:00am wake and leaving before 6:00am (picking up Duncan Mon–Thu), is a 15–20 min sit-down morning session realistic on weekdays, or should Mon–Thu mornings be a **5-min audio/recall spark** and save the 20-min morning block for Fri/Sat/Sun?
3. **Opus Tier 1 vs. Tier 2 boundary:** Should Live Workout Mode + 1-Tap Swap be pulled forward right after Jan 1 given South Hanover YMCA's active Dec 15 construction, rather than waiting until mid-January?
