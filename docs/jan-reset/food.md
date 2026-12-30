# Food Plan — January Reset 2027 (Round 3 Revised)

> Status: Round 3 Revised (post-Jarvis R2 critique, commit `1f8b227`).
> Scope: Design only. Do NOT modify `opus-data` or `main`.
> Standing limits: **Retatrutide = record only** (never advise dose/schedule). **Never invent prices** (Instacart ≠ Giant Hanover shelf price; prices stay `TBD` until a real Hanover receipt).
> Facts updated from Jarvis Dec 29 snapshot (`F1–F4`, `F10`): current weight **`182.4 lb`** (`2026-12-27..29`), grocery budget **`$125/week` is a ceiling** (Donald, Dec 29: that's what we've been using, but he doesn't always spend it), kitchen gear = **oven, stovetop, slow cooker, air fryer** (no cast iron / Dutch oven assumed), allowed proteins = **eggs, beef, chicken, turkey**.

---

## 1. Macro & Calorie Derivation From `182.4 lb` (`F1`, `D1`)

Using **Mifflin-St Jeor** (`182.4 lb = 82.74 kg`, `5'7" = 170.18 cm`, age 29, male):
- `BMR = (10 × 82.74) + (6.25 × 170.18) − (5 × 29) + 5` = **`1,751 kcal/day`**
- Activity factor `[ASSUMPTION — calibrate after 2–3 wks of 7-day avg weigh-ins]`:
  - Conservative (`1.45`): `TDEE ≈ 2,539 kcal/day`
  - Physical electrician + 4×/wk lift (`1.55–1.65`): `TDEE ≈ 2,714–2,889 kcal/day`

| Target | Value | Math / Justification |
|---|---|---|
| **Calories** | **`2,200 kcal/day`** | Gives **`~340–690 kcal/day` deficit (`~0.7–1.4 lb/wk`)** across `1.45–1.65` TDEE. Still solidly justified at `182.4 lb` — re-derive after **2–3 weeks of real 7-day avg data**. |
| **Protein target** | **`175 g/day`** | `0.96 g/lb` current (`1.03 g/lb` of `170 lb` goal). High retention priority during lean-out on retatrutide. |
| **Protein floor** | **`140 g/day`** | `0.77 g/lb` current (`0.82 g/lb` goal). On low-appetite days, hit protein *first* and let carbs/fat float lower. |
| **Fat floor** | **`60 g/day`** | `0.33 g/lb` current — supports hormones & fat-soluble vitamins. |
| **Carbs (remainder)** | **`~240 g/day`** | `175×4 + 60×9 + 240×4 = 700 + 540 + 960 = 2,200 kcal`. |

- **Adjustment rule:** 21-day 7-day-avg drops `<0.5 lb/wk` (waist flat, logged honestly) → `-150 kcal`. Drops `>2.0 lb/wk` or gym/work energy crashes → `+150–200 kcal`.
- **Retatrutide appetite note (record only — `D8`):** Heavy/greasy meals sit badly when appetite is suppressed. Keep easy-down backups on hand (Greek yogurt, cottage cheese, broth-based chicken/beef soup, soft eggs). Flag persistent inability to hit `140 g` protein to Donald's **prescriber** — never suggest changing a dose.
- **Micronutrient watch** (`js/body.js` `men-19-30` reference): Eggs/beef/chicken/potatoes cover B12, zinc, iron, potassium. Deliberately plug **fiber (38 g), calcium (1,000 mg), vit C (90 mg), vit K (120 µg), folate (400 µg), magnesium (400 mg)** with cabbage/slaw, broccoli, bell peppers, spinach, citrus, apples, potatoes with skin, Greek yogurt, and canned beans (Week 2+ optional).
- **Budget (`F2`, `D6`):** **`$125/week` is a ceiling, not a target** (Donald, Dec 29). Spending less is fine; don't pad the list to reach it.

---

## 2. Work Lunch Safety Spec (6+ Hour Gap — `D4`, `D5`)

Packing at **`~5:40 AM` → eating at `12:00 PM` = 6 h 20 min** (even longer for afternoon snack!). **USDA Danger Zone = `40°F–140°F` (max 2 hrs; 1 hr if `>90°F`).**

1. **Mandatory 1-Day Verification Test (`D4`):** Don't *assume* the bag holds `≤40°F` for 6+ hours. On one test workday, put a cheap fridge thermometer (or cup of water + instant-read at noon) in the packed bag at 5:40 AM with **2 frozen gel packs** and check temp at noon. *If `>40°F` at noon:* upgrade packs/bag (only with Donald's approval) or switch lunches to lower-risk shelf-stable/insulated options.
2. **Packing rules:**
   - Pre-chill food **fully overnight** — never pack warm!
   - Pack the bag **right before walking out the door** (~5:50–6:00 AM), NOT the night before.
   - Sandwich perishable container between **2 flat frozen gel packs**; keep out of direct sun/hot cab.
   - Freeze Thu–Fri portions Sunday night; move to fridge Wed night (keeps cooked meat within the **3–4 day fridge limit** AND adds cold mass).
3. **Afternoon snack = shelf-stable by default (`D4`):** Whole fruit (apple/banana/orange), unopened tuna/chicken packet, hard-cheese mini pack *only if inside cold bag*, OR meat sticks *only if label says shelf-stable* (keep current `"2 meat sticks, apple, banana"` habit intact!).
4. **Thermos (`D5`):** **Optional** — only use if Donald already owns a wide-mouth stainless vacuum jar or approves buying one. (Boiling-water preheat 5 min → piping-hot stew/chili >165°F holds >140°F ~5–7 h.)

---

## 3. Simple January Plan — **One Core Week, Repeated** (`D2`, `D3`, `F3`, `F4`, `F10`)

Jarvis nailed it: 3 separate weeks of sauces + pickled onions + slaws + Dutch ovens is **too complex** for Week 1 while he stops daily weed. January uses **ONE dead-simple, tasty master week** built for Donald's **actual kitchen gear (`oven · stovetop · slow cooker · air fryer`)**, layering **1 new technique per week** to "chef it up" without multiplying groceries!

*(Pushback note on repeating identically: eating the exact same cold plate 20 days straight can trigger ADHD palate fatigue around Day 10 — so each week also permits **1 zero-prep swap** from allowed proteins `chicken/turkey/beef` or bottled sauce without adding a cooking project!)*

### Per-Week Raw Meat Math (`F4` — Sized for 1 Person, Mon–Fri!)
- **Workday lunches (5×):** ~`6 oz` raw (`~170 g` raw ≈ `4.5 oz` cooked) × 5 = **`1.9 lb` raw** *(default: lean ground beef OR chicken breast/thighs — keeps his existing chicken sandwich option alive as Swap!)*
- **Weeknight dinners (5×):** ~`6.5 oz` raw × 5 = **`2.0 lb` raw** *(default: chuck roast in slow cooker OR lean ground beef OR sirloin/chicken)*
- **Total raw meat/week (Mon–Fri):** **`~3.9–4.2 lb` raw** (NOT 5–6 lb!). Add eggs (`2 dozen`), Greek yogurt (`1–2 large tubs`), optional meat sticks, potatoes (`3–4 lb`).

### Master Week 1 (Mon–Fri Planned · All Gear Verified!)

| Slot | Meal | Gear & Real Technique *(Fast, Tastes Great)* | Est. *(USDA approx — swap real labels Wk 1)* |
|---|---|---|---|
| **Breakfast** *(hot, 7 min)* | **Soft-Scrambled Eggs, Air-Fryer Crispy Potatoes & Greek Yogurt + Berries** | **Air fryer:** Toss cubed Yukon Golds w/ tiny spray oil + garlic salt + smoked paprika (`400°F, 12–15 min`, shake once — crispier than a skillet!). **Stovetop:** Low-heat glossy 3 eggs + splash egg whites *(or 4 eggs)* + black pepper. Side `1 cup` plain Greek yogurt + frozen berries. | `~510 kcal · ~44 g P` |
| **Work Lunch** *(cold bag — 2 gel packs)* | **Lean Beef & Warm-Dressed Gold Potato Bowl** *(+ side slaw/crunch)*<br>*Alt (existing habit):* **2 chicken sandwiches on potato rolls** | **Stovetop (no cast iron needed):** Brown **`~2 lb` 93/7 beef** in 2 batches in a wide nonstick/stainless pan — let sit undisturbed 3 min for Maillard crust (**no steaming!**). **Oven/air fryer:** Roast/boil waxy **Yukon Golds**; toss **while hot** with **Dijon + apple cider vinegar + salt + pepper** so cold potatoes stay silky, not chalky! Keep lean fat drained so nothing turns waxy cold. | `~580 kcal · ~48 g P` |
| **Afternoon Snack** *(shelf-stable)* | **2 Meat Sticks** *(verify shelf-stable)* **+ Apple or Banana** | Zero cold-chain failure risk; matches Donald's current lunch-bag rhythm. | `~270 kcal · ~18–20 g P` |
| **Dinner** *(10 min weeknight!)* | **Slow-Cooker Seasoned Chuck Roast + Air-Fryer Potatoes/Broccoli** *(or sheet-pan oven)* | **Slow cooker:** Drop **`~2 lb` chuck roast** *(trimmed; quick stovetop brown first if energy allows!)* w/ sliced onion, garlic, splash beef broth, Worcestershire, kosher salt, pepper (`LOW 7–8 h` — makes 5 tender dinners effortlessly!). Reheat w/ steamed/oven-roasted broccoli & Yukon Golds (mash w/ broth + scoop Greek yogurt for creamy potatoes at ~⅓ the butter kcal!). | `~790 kcal · ~60 g P` |
| **Day Total (est.)** | | *Fiber boosted w/ apple/banana/potato skins/broccoli (add canned beans Wk 2 if low)* | **`~2,150 kcal · ~170–172 g P`** |

### One New Technique Per Week (Same Groceries — Progressive Skill!)
- **Week 1 (Jan 4–10):** **Hard Sear (Maillard) + Batching** — dry pan, 2 batches, don't stir beef for 3 min. Zero grey steamed meat!
- **Week 2 (Jan 11–17):** **Acid + Hot Starch** — dress hot Yukon Golds w/ vinegar/mustard/lime immediately off heat + add 1 bottled flavor swap (e.g., salsa, hot sauce, or soy-ginger) so Week 2 tastes fresh with zero extra prep.
- **Week 3 (Jan 18–24):** **Slow-Cooker Braise Balance + Air-Fryer Char** — brown roast before slow cooking, deglaze stuck bits w/ broth, balance rich beef w/ vinegar/citrus at the end; dry broccoli completely before `400°F` air-fry/oven roast so it chars instead of steaming.
- **Week 4+ (only after Jan holds!):** Introduce 2nd/3rd protein rotation (`chicken thighs`, `ground turkey`, `black-bean chili`) or quick homemade burger sauce / chimichurri.

---

## 4. Sunday Parallel Prep (~65–75 Min, Donald's Actual Gear)

1. **0:00–0:10:** Start **slow cooker** (`chuck roast` + onion + garlic + broth + Worcestershire — runs passively!). Cube `3–4 lb` Yukon Golds.
2. **0:10–0:30:** Potatoes into **oven (`425°F`)** or **air fryer batches (`400°F`)**. Meanwhile brown **`~2 lb` 93/7 beef** on **stovetop** in 2 batches (don't crowd!).
3. **0:30–0:45:** Toss *hot* lunch potatoes in Dijon + vinegar + salt. Cool beef & potatoes spread shallow on plates/trays (**never seal steaming hot food!**). Roast/prep broccoli if batching.
4. **0:45–1:05:** Portion **Mon–Wed** lunches into fridge, **Thu–Fri** into freezer (move Wed night). Portion Greek yogurt/snack grab-bags; put **2 gel packs** flat in freezer.
5. **1:05–1:15:** Wipe counter, wash 1 pan. Set alarm reminder to pack lunch bag *right before leaving* (~5:50 AM).

---

## 5. Weekend Anchor (`D7`) & One Free Meal Rule

- **Weekend eating decides the cut!** Keep `food.days: ["mon","tue","wed","thu","fri"]`, **plus one simple non-negotiable anchor on Sat & Sun:** **same high-protein breakfast as weekdays (~40–45 g P, eggs + Greek yogurt)**. No rigid planning needed for Sat/Sun lunch/dinner — just log loosely so the weekly deficit doesn't quietly vanish every weekend.
- **One Free Meal/week:** 1 meal out or comfort dinner (not an all-day cheat day, not a drunk binge). Hit breakfast protein first.
- **Post-bender/Red day:** Never crash-fast to "make up for it" — electrolytes + eggs/yogurt/broth first (`habits.md`).

---

## 6. Giant (Hanover, PA) Core Grocery List — Budget Ceiling `$125/week`

Verified Hanover locations: **`455 Eisenhower Dr`** and **`801 Baltimore St`** (`7 AM–11 PM` daily). **Prices = `TBD` until real Giant Hanover receipt scans (`js/receipts.js`). Instacart prices are NOT Hanover shelf prices (`D6`).**

| Opus Section | Item (Master Week — 1 Person, Mon–Fri + Wknd Eggs) | Qty/Week | Giant Price | Swap (Allowed Proteins / Sales) |
|---|---|---|---|---|
| **Meat** | 93/7 lean ground beef *(lunches)* | `~2 lb` | `TBD` | Chicken breast/thighs (`~2 lb`) or 93/7 turkey |
| **Meat** | Chuck roast *(slow-cooker dinners)* | `~2 lb` | `TBD` | Top round, pork loin, or bone-in chicken thighs |
| **Meat** | Meat sticks *(check shelf-stable label)* | 1 pack (10 ct) | `TBD` | Unopened tuna/chicken packets |
| **Dairy & eggs** | Large eggs *(Mon–Fri + Sat/Sun anchor!)* | 2 dozen *(+ optional egg whites carton)* | `TBD` | 18-ct + store-brand whites |
| **Dairy & eggs** | Plain Greek yogurt (0% or 2%) | 1–2 tubs (32 oz) | `TBD` | Plain low-fat cottage cheese |
| **Produce** | Yukon Gold / red waxy potatoes | 3–4 lb bag | `TBD` | Same (keep waxy for cold lunch!) |
| **Produce** | Broccoli crowns (fresh) *or* frozen | 2 lb | `TBD` | Bagged coleslaw/cabbage (cheap fiber + crunch) |
| **Produce** | Yellow/red onion + garlic | 1–2 onions, 1 bulb | `TBD` | — |
| **Produce** | Apples + bananas | 5 each *(or mix w/ oranges)* | `TBD` | Seasonal sale fruit |
| **Frozen** | Frozen berries *(for yogurt)* | 1 bag | `TBD` | Store brand |
| **Pantry** | Stock as needed: Dijon, apple cider vinegar, Worcestershire, beef broth, smoked paprika, garlic salt, black pepper, spray oil | As needed | `TBD` | Store brand |
| **Bakery** | *Optional:* Potato rolls *(only if keeping chicken sandwich swap — `F10`)* | 0–1 pack | `TBD` | Skip when eating potato bowls |

*(Note: Rice removed completely from January master list per `F10`!)*

---

## 7. Weakest Points After Round 3 Revision
1. **Unverified Cold-Holding (`5:40 AM → 12:00 PM`):** Until Donald runs the 1-day thermometer test, cold safety at hour 6+ in an unconditioned truck/jobsite is assumed, not proved.
2. **Beef Price Volatility vs. `$125/wk`:** Lean beef (`93/7`) + chuck roast prices fluctuate sharply — if real Giant Hanover receipts blow past `$125`, chicken thighs/turkey will need to carry 50%+ of the protein slots immediately.
3. **Weekend Drift & Palate Fatigue:** A single high-protein breakfast anchor helps, *but* unlogged Sat/Sun evening drinks/takeout can still erase 3,500 kcal of weekday discipline — and repeating 1 core week risks boredom around Day 10 if he doesn't use the Week 2 flavor/protein swap.
