# Food Plan — January Reset 2027

> Status: Round 1 Design (Antigravity -> Jarvis adversarial review).
> Scope: Design only. Do NOT modify `plan.json` or `opus-data` yet.
> Standing limit: **Retatrutide = record only. Never advise on dose, timing, titration, or schedule.**
> Price rule: **Never invent grocery prices.** All Giant prices stay `null` / `TBD` until confirmed via real receipt scan (`js/receipts.js`).

---

## 1. Derivation of Targets (Explicit Assumptions!)

Because current body weight is **`null` / unknown** (last recorded weigh-in was `191 lb` on `2026-11-15`, 45 days stale as of Dec 30), targets below are **derived transparently** from two weight scenarios using **Mifflin-St Jeor** (`5'7"` = 170.18 cm, age 29, male):

| Scenario | BMR | Assumed Activity Factor `[ASSUMPTION]` | Est. TDEE | Target Deficit (~1.0–1.4 lb/wk) |
|---|---|---|---|---|
| **If ~191 lb** (86.6 kg) | `1,790 kcal` | `1.55–1.65` (electrician job + 4x/wk lift) | `~2,775–2,955 kcal` | **`~2,100–2,400 kcal`** |
| **If ~180 lb** (81.6 kg) | `1,740 kcal` | `1.55–1.65` | `~2,700–2,870 kcal` | **`~2,000–2,300 kcal`** |

### Provisional Starting Targets *(Confirm/Re-Derive After Jan 1 Weigh-In + 14 Days Trend)*
- **Calories:** **`2,200 kcal/day`** *(prior setting matches derived midpoint well — tagged `[ASSUMPTION]` until 2–3 weeks of real 7-day avg weigh-ins calibrate true TDEE).*
  - *Adjustment rule:* Lose `<0.5 lb/wk` avg over 21 days (with waist flat & logged honestly) → `-150 kcal` (mostly carbs/fat). Lose `>2.0 lb/wk` consistently or gym/work energy tanks → `+150–200 kcal`.
- **Protein target:** **`175 g/day`** (~`1.0 g/lb` of earlier `170 lb` goal weight — strongly justified during fat loss *especially* on a GLP-1/GIP/glucagon agonist like retatrutide, where protecting lean muscle mass is priority #1).
- **Protein floor (hard minimum):** **`140 g/day`** (~`0.82 g/lb` goal weight). On low-appetite days, hit protein *first* and let carbs/fat float lower.
- **Fat floor:** **`60 g/day`** (supports hormones & fat-soluble vitamins; eggs + beef hit this naturally).
- **Carbs (remainder):** **`~240 g/day`** (`175×4 + 60×9 + 240×4 = 700 + 540 + 960 = 2,200 kcal`) — fuels physical workdays + lifting!
- **Retatrutide appetite note (record only):** On high-suppression days, heavy greasy plates feel awful and protein slips. Keep **easy-down high-protein backups** ready (Greek yogurt, cottage cheese, lean broth-based beef soup, eggs, whey/milk if tolerated). If appetite suppression keeps intake chronically far below the `140 g` protein floor or leaves Donald feeling weak/unwell, **flag it for his prescriber** — never suggest changing a dose.
- **Micronutrient gaps to plug deliberately** (aligned to Opus's 13-key `micros` / `js/body.js` `men-19-30` DRI reference — confirm exact birthday since age 30 flips magnesium from 400→420 mg):
  - *Eggs + beef + potatoes crush:* B12, zinc, iron, potassium, phosphorus.
  - *Typical gaps if you ONLY eat eggs/beef/potatoes:* **fiber (38 g DRI), calcium (1,000 mg), vitamin C (90 mg), vitamin K (120 µg), folate (400 µg), magnesium (400 mg)**.
  - *Cheap built-in fixes used below:* cabbage/slaw, bell peppers, broccoli, spinach, carrots, citrus/lime, beans/oats, Greek yogurt/cottage cheese, potatoes with skin.
- **Budget:** Prior **`~$125/week`** — **unconfirmed assumption; verify on Jan 1.** (Note: `plan.json` previously used `budgetPerWeek: { low: 100, high: 150 }` as example.)

---

## 2. Work Lunch Safety Spec (No Fridge, No Microwave!)

Electrician vans, trucks, and unconditioned jobsites swing from freezing winter to **90–110°F summer**.

### USDA Temperature Rule (Non-Negotiable)
- **Danger Zone:** `40°F–140°F`. Perishable meat/eggs/dairy cannot sit in that zone **>2 hours** (`>1 hour` if ambient >90°F).
- *Never* pack cooked beef in a plain canvas bag assuming "it'll be fine by noon."

### Two Validated Carry Systems (Pick by Season)
1. **Cold Box (Year-round default):**
   - Insulated hard-sided (or thick-foam soft) lunch bag.
   - **2 frozen gel ice packs** — one flat on the bottom, one on top, sandwiching the protein container (pre-chill food **fully in fridge overnight**, never pack warm!).
   - *Extreme summer (>85°F truck):* keep lunch bag in shade/cab AC or swap perishable meat for the **Ambient Fallback Pack** below.
2. **Hot Thermos (PA Winter Game-Changer, Nov–Mar):**
   - Wide-mouth vacuum stainless food jar (e.g., 16–24 oz — *only buy if Donald doesn't already own one and approves!*).
   - **Mandatory preheat:** fill with boiling water, lid on for 5 min, dump, add **piping-hot** chili/stew (>165°F), seal immediately. Holds >140°F for ~5–7 hours.
3. **Ambient / Low-Risk Emergency Backup (Always in truck/bag):**
   - Shelf-stable beef stick / jerky + packet of tuna/chicken + apple/orange + salted almonds/pretzels (check label sodium/kcal). Zero spoilage risk if a morning rush or jobsite heat wrecks cold holding.

### The Culinary Secret to Great Cold Beef & Potatoes
Most meal-prep beef & potatoes taste terrible cold because **rendered beef fat turns waxy** and **plain cooled russet potatoes turn chalky**.
Fixes used in this plan:
1. Use **90/10 or 93/7 lean ground beef** (or trimmed flank/sirloin/top round) for cold lunches — drain well so fat doesn't solidify white.
2. **Waxy potatoes** (Yukon Gold or red potatoes, *not* russets) tossed **while hot** with **acid + salt + light oil/mustard/herb dressing** — warm starch absorbs flavor and stays silky straight out of a cold pack!
3. **Acidity + crunch packed separately** (quick-pickled onions, shredded cabbage slaw, chili crisp, lime wedge, scallions) added *at lunch* so texture pops!

---

## 3. Three-Week Rotation — "Chef It Up" (Eggs · Beef · Potatoes Base)

Fits Opus's `food.days: ["mon","tue","wed","thu","fri"]` (5 planned workday sets/wk; weekends = flexible log-what-you-eat, OR extend to 7 days if Donald prefers!). **1 Free Meal per week** (§5).

> *Exact gram weights & macro labels are standard USDA **estimates** (`estimate: true` per `GUIDE.md` §9) — swap in real Giant package labels during Week 1. Macros below illustrate **per-day targeting (~2,150–2,250 kcal / ~170–180 g P)** across 4 slots.*

### Week A — *Steakhouse & Diner Classics*
| Slot | Meal | Real Technique ("Chef It Up") | Est. Target (approx.) |
|---|---|---|---|
| **Breakfast** *(hot, 8 min)* | **Steakhouse Eggs & Crispy Smashed Potato Hash** + side berries/yogurt | Parboil/microwave baby golds Sunday; smash flat & pan-sear in hot cast-iron/skillet w/ cast-iron crust + smoked paprika/garlic salt. Soft-set 3 eggs + 1/2 cup liquid egg whites (or 4 eggs) w/ cracked black pepper + scallions; cup 0–2% plain Greek yogurt w/ berries on the side. | ~520 kcal · ~44 g P |
| **Work Lunch** *(Cold OR Thermos)* | **Warm-Dressed Mustard-Herb Beef & Gold Potato Salad** *(cold)* — **OR** — **Smoked-Paprika Chuck & Bean Chili** *(Thermos)* | *Cold:* Brown 93/7 beef hard in wide pan (leave undisturbed 3 min for Maillard crust, **don't steam!**), deglaze w/ splash beef broth + Worcestershire. Toss hot diced Yukon Golds w/ Dijon, apple cider vinegar, fresh dill/parsley, celery, salt. Pack crunchy pickles/slaw on side.<br>*Thermos:* Simmer diced chuck/beef, kidney/black beans, crushed tomatoes, bloomed cumin + smoked paprika + cocoa pinch. | ~580 kcal · ~48 g P |
| **Afternoon Snack** *(pocket)* | **Beef Stick + Apple + String Cheese / Skyr** *(or cottage cheese cup if cold bag)* | Zero prep, crunchy + salty + protein bridge before 5:30 PM gym / drive home. | ~280 kcal · ~24 g P |
| **Dinner** *(15 min weeknight)* | **Cast-Iron Smashburger Potato Bowls** | Press thin seasoned beef patties onto screaming-hot dry skillet for lacy crisp edges; layer over roasted potato cubes, shredded romaine/pickles/diced tomato, **quick-pickled red onions** (red onion + vinegar + pinch salt made Sunday), and **light burger sauce** (Greek yogurt + ketchup + mustard + pickle brine). | ~780 kcal · ~56 g P |
| **Day Total (est.)** | | *Fiber ~32–36 g w/ beans/apple/slaw/potato skins* | **~2,160 kcal · ~172 g P** |

### Week B — *Bright Acid, Ginger & Char*
| Slot | Meal | Real Technique ("Chef It Up") | Est. Target (approx.) |
|---|---|---|---|
| **Breakfast** *(hot, 7 min)* | **Chili-Crisp Soft-Scrambled Eggs, Sourdough/Toast & Spinach** + Greek yogurt | Low-and-slow buttered/spray-pan French-style curds (pull off heat slightly glossy!), top w/ spoonful chili crisp + scallions; wilt handful fresh spinach w/ pinch salt/lemon. | ~500 kcal · ~42 g P |
| **Work Lunch** *(Cold OR Thermos)* | **Cold Soy-Ginger Lean Beef & Crispy Cabbage Slaw Bowl** *(over cold sesame rice or waxy potatoes)* — **OR** — **Beef, Potato & Carrot Stew** *(Thermos)* | *Cold:* Hard-sear 90/10–93/7 beef w/ grated garlic/ginger, soy sauce, rice vinegar, dash honey/gochujang (caramelizes dark!). Cool fast; pack beside crisp shredded cabbage + shredded carrot + cucumber dressed in lime/sesame oil so it stays cold-crisp! | ~590 kcal · ~48 g P |
| **Afternoon Snack** | **Cottage Cheese Bowl** *(or beef jerky + orange + almonds on truck days)* | Sweet (pineapple/berries + cinnamon) OR savory (black pepper + cherry tomatoes). | ~260 kcal · ~25 g P |
| **Dinner** *(15 min weeknight)* | **Chimichurri Steak Bites, Crispy Roasted Potatoes & Charred Broccoli** | Dry-brine cheap **sirloin/flat iron/London broil** overnight w/ kosher salt on a rack! Screaming-hot sear, rest 5 min, cube; spoon fresh **parsley-garlic-oregano-red-wine-vinegar chimichurri** over meat + sheet-pan broccoli charred at 450°F (dry florets well so they roast, not steam!). | ~800 kcal · ~58 g P |
| **Day Total (est.)** | | *Vit C + Vit K + folate boosted by broccoli/parsley/cabbage/orange* | **~2,150 kcal · ~173 g P** |

### Week C — *Sunday Braise & Comfort*
| Slot | Meal | Real Technique ("Chef It Up") | Est. Target (approx.) |
|---|---|---|---|
| **Breakfast** *(reheat 60 s or room temp)* | **Baked Beef, Pepper & Cheddar Egg Frittata** + fruit | Whisk eggs + egg whites + lean browned beef + sautéed bell pepper/onion + cottage cheese (makes it custard-creamy, boosts protein without heaviness!) — bake Sunday in 9×13 pan, slice into 5 squares. | ~510 kcal · ~44 g P |
| **Work Lunch** *(Cold OR Thermos)* | **Taco-Spiced Lean Beef & Lime-Cilantro Potato Salad** *(cold)* — **OR** — **Beef & Black-Bean Enchilada Bowl** *(Thermos)* | *Cold:* Bloom chili powder, cumin, garlic, smoked paprika in the pan oil 30 s before adding tomatoes/beef; toss roasted gold potatoes w/ lime juice, cilantro, pickled jalapeños, and Greek-yogurt lime crema! Add romaine/corn separately. | ~590 kcal · ~48 g P |
| **Afternoon Snack** | **2 Jammy Hard-Boiled Eggs** (6.5–7 min boil -> ice bath!) + **Bell pepper strips / banana / beef stick** | Salt + Tajín or Everything seasoning transforms boring boiled eggs. | ~280 kcal · ~22 g P |
| **Dinner** *(10 min reheat — zero weeknight work!)* | **Balsamic-Herb Slow-Cooked Chuck Roast over Whipped Gold Potatoes + Honey-Mustard Glazed Carrots** | Brown seasoned chuck roast hard in Dutch oven/skillet first (**non-negotiable flavor step**), slow-cook w/ onion, garlic, carrots, beef broth, balsamic/Worcestershire, rosemary. Mash boiled Yukon Golds w/ reserved broth + small splash milk + Greek yogurt (velvety for ~1/3 the butter kcal!). | ~790 kcal · ~58 g P |
| **Day Total (est.)** | | | **~2,170 kcal · ~172 g P** |

---

## 4. Sunday Parallel Prep Protocol (~90 Min Total)

Designed for **one cook** so oven, stovetop, and sink run simultaneously instead of 3 hours serial cooking (feeds Opus's new `food.prepFlow` in `opus.md`):

- **0:00–0:10 · Setup & Preheat:** Preheat oven to **425°F** (450°F if roasting broccoli). Line 2 sheet pans w/ parchment/foil. Set big pot of salted water on to boil for potatoes/eggs. Put on podcast/Cassius audio.
- **0:10–0:25 · Prep & Stage:** Scrub/cut Yukon Golds (toss w/ measured oil + salt + pepper -> Pan 1). Slice red onions into jar w/ 1:1 vinegar:water + pinch salt + pinch sugar (instant fridge pickles!). Chop veg (peppers/onions/slaw/broccoli).
- **0:25–0:45 · Active Heat:** Potatoes in oven (~30–35 min, don't crowd!). Drop eggs for hard-boil/parboil if Week C. In wide cast-iron/skillet, brown **5–6 lb lean beef in batches** (never dump all cold meat at once — grey steamed beef kills flavor!). Leave crust untouched 3 min before flipping.
- **0:45–1:05 · Flavor & Sauce:** Deglaze pan w/ broth/acid, add Week A/B/C spice bloom. Toss *hot* lunch potatoes immediately in acid dressing. Whisk weekly sauce jar (burger sauce / chimichurri / lime crema — 3 min in one jar!). Pull eggs into ice bath (if Week C) or bake frittata pan.
- **1:05–1:25 · Cool, Portion & Safety Check:** Spread hot meat/potatoes shallow to cool fast (**never seal steaming hot food straight into stacked Tupperware** — traps steam & slows cooling through Danger Zone!). Pack 5 workday lunches + pre-portion snacks. Put gel ice packs in freezer!
- **1:25–1:30 · Reset:** Wipe counters, run dishwasher/soak 1 skillet. Kitchen clean for Monday 5 AM.

> *Food-safety fridge limit:* Cooked beef stays best **3–4 days** refrigerated! For **Mon–Fri prep**, refrigerate **Mon–Wed** portions and **freeze Thu–Fri** lunch boxes Sunday night (move Thu–Fri from freezer → fridge Wed night so they stay safe AND double as extra cold mass!).

---

## 5. One Free Meal Rule + Weekends

- **One Free Meal per week** (prior rule — kept!). Guidelines:
  - *One meal* (dinner out, burger & fries, mom's Sunday dinner, pizza night) — **not** an all-day graze or a late-night drunk binge.
  - Still aim for a reasonable breakfast/lunch protein anchor earlier that day so appetite doesn't run feral.
  - Rough-log or mark `"free meal"` in Opus `eaten` without guilt.
- **Alcohol / Bender recovery** (cross-ref `habits.md`): if a drinking night happens, **do not punish with a 0-calorie fast the next day**. Hydrate + electrolytes + eggs/broth/protein shake first. Resume regular rotation at the next meal.
- **Weekends (Sat–Sun):** Keep `food.days: ["mon","tue","wed","thu","fri"]` so weekends feel human (breakfast eggs + flexible dinner + free meal), logging extras loosely in Opus to keep the weekly deficit honest.

---

## 6. Giant (Hanover, PA) Core Grocery List & Swaps

Local stores verified: **GIANT — `455 Eisenhower Dr`** and **`801 Baltimore St`**, Hanover, PA 17331 (`7 AM – 11 PM` daily; pickup/delivery `8 AM – 9 PM`).

*Grouped by Opus's exact `food.sections` (`core.js` / `example-plan.js`). Prices = **`null` / `TBD`** until captured from Donald's real Giant receipt scans in Opus (`js/receipts.js`!).*

| Section | Weekly Staple (Mon–Fri base + weekend flex) | Est. Qty/wk *(adjust for weekends)* | Price (Giant) | Cheaper / Sale Swap |
|---|---|---|---|---|
| **Meat** | 90/10 or 93/7 lean ground beef (family pack) | 3–4 lb | `TBD` | 85/15 drained well (hot dinners only) or Giant circular chuck/top round |
| **Meat** | Dinner cut (sirloin / flat iron / chuck roast) | 1.5–2.5 lb | `TBD` | Chicken thighs or pork tenderloin if beef spikes > budget |
| **Meat** | Beef sticks / jerky (pocket snacks) | 1 multi-pack | `TBD` | Hard-boiled eggs / string cheese (much cheaper/g protein!) |
| **Dairy & eggs** | Large eggs (store brand) | 2 dozen | `TBD` | 18-ct bulk carton + liquid egg white carton (when cheaper/g P) |
| **Dairy & eggs** | Plain Greek yogurt (0% or 2%, large tub) | 1–2 large tubs (32 oz) | `TBD` | Plain low-fat cottage cheese (high P/$) |
| **Dairy & eggs** | Shredded cheddar / mozzarella (small) or string cheese | 1 pack | `TBD` | Block cheese shredded at home (melts better, cheaper) |
| **Dairy & eggs** | Milk (if used) | 0.5–1 gal | `TBD` | Unsweetened carton milk or skip if not used |
| **Produce** | Yukon Gold / red waxy potatoes | 3–5 lb bag | `TBD` | Russets for baked/mash (keep waxy for cold salad!) |
| **Produce** | Bagged shredded cabbage / coleslaw mix | 1–2 bags | `TBD` | Whole head green cabbage (1/3 the price, lasts 2 weeks!) |
| **Produce** | Broccoli crowns / carrots / bell peppers / spinach | 2–3 lb mixed | `TBD` | Frozen broccoli florets / baby carrots on sale |
| **Produce** | Red onion, garlic, lemons/limes, fresh parsley/cilantro | 1 bunch/each | `TBD` | Bottled lime juice / dried herbs in pinch |
| **Produce** | Apples, bananas, or oranges | 5–7 pieces | `TBD` | Seasonal sale fruit |
| **Frozen** | Frozen mixed berries / broccoli | 1 bag each | `TBD` | Giant store brand bags |
| **Pantry** | Black/kidney beans (canned), crushed tomatoes, beef broth | 1–2 cans + 1 carton | `TBD` | Dry beans (pennies/lb if using slow cooker) |
| **Pantry** | One-time stock: Dijon, apple cider & rice vinegar, soy sauce, Worcestershire, smoked paprika, cumin, garlic powder, kosher salt, black pepper, chili crisp/hot sauce | As needed | `TBD` | Giant store brand spices/condiments |
| **Bakery** | Sourdough / whole-wheat bread (Week B toast, optional) | 0–1 loaf | `TBD` | Corn tortillas or extra potatoes |
| **Other** | Electrolyte packets / salt (optional, esp. hot workdays / quit wk) | As needed | `TBD` | Table salt + lemon + water (nearly free!) |

### Budget Tracking Rule (`~$125/wk` Unconfirmed)
- **Before shopping:** Grocery list shows `Est. Cart Total` based on *actual last Giant receipt prices* (`food.prices`, see `opus.md`).
- **After shopping:** Snap Giant receipt via `js/receipts.js` (note: strip any card/member digits automatically per `GUIDE.md` §2!). Over 4 weeks, compare actual spend vs. `$125/wk` and decide whether to keep Giant-only or split shelf staples/beef bulk packs (e.g., Aldi/Sam's Club — *only* if Donald wants an extra stop).
