/* Opus 1.48: the exercise library. Nearly every way to lift, each one already set up (type for the rest timer,
   load for the weight jumps and plate math, muscle, equipment, a cue, per side or seconds or meters, leg work),
   so adding an exercise is a search and a tap. Nothing here is saved until it is picked: picking one copies it
   into plan training.exercises under its own id, with "lib" pointing back here. Exercises already in the plan
   keep their own ids, so their history and bests carry on.

   One row per exercise: Name | type | equipment | other names to search by | flags
     type: C big compound, A accessory, I isolation, K conditioning
     equipment: BL barbell (lower body jumps), BU barbell (upper body jumps), TB trap bar, SS safety squat bar,
       EZ EZ bar, DB dumbbell, KB kettlebell, M machine, SM Smith machine, LM landmine, C cable, BW bodyweight,
       BD band, WT added weight (belt, vest or plate), PL plate, MB medicine ball, SL sled, SB sandbag, RP battle ropes
     flags: s per side, t seconds, m meters (comma between two)
     last, if given: a cue for this one exercise in place of its family's
   A line starting with # opens a family: # muscle | family | cue | legs (legs = leave out near a squat day). */
(function () {
  'use strict';
  const Opus = window.Opus = window.Opus || {};

  const RAW = `
# chest | Bench press | Shoulder blades pinned, feet planted. Lower to mid-chest, press up and slightly back.
Barbell bench press|C|BU|bench, flat bench, bb bench
Close grip barbell bench press|A|BU|close grip bench, narrow grip bench, cgbp
Wide grip barbell bench press|C|BU|wide bench
Paused barbell bench press|C|BU|pause bench, competition bench
Spoto press|A|BU|pause above the chest
Larsen press|A|BU|feet up bench
Barbell floor press|A|BU|floor press
Board press|A|BU|bench lockout
Pin press|A|BU|bench from pins
Reverse grip barbell bench press|A|BU|underhand bench
Tempo barbell bench press|A|BU|slow bench
Dumbbell bench press|C|DB|db bench, flat dumbbell press
Close grip dumbbell press|A|DB|crush press, squeeze press
Neutral grip dumbbell bench press|A|DB|hammer grip press
Single-arm dumbbell bench press|A|DB|one arm db press|s
Dumbbell floor press|A|DB|db floor press
Smith machine bench press|A|SM|smith bench
Close grip Smith machine bench press|A|SM|close grip smith
Machine chest press|A|M|seated chest press
Hammer Strength chest press|A|M|plate loaded chest press, iso-lateral chest press
Cable chest press|A|C|standing cable press
Kettlebell floor press|A|KB|kb floor press|s
# chest | Incline press | Bench at 30 to 45 degrees, elbows slightly tucked, touch high on the chest.
Incline barbell bench press|C|BU|incline bench
Close grip incline barbell bench press|A|BU|close grip incline
Incline dumbbell press|C|DB|incline db press, incline db bench
Low incline dumbbell press|A|DB|15 degree press
Incline neutral grip dumbbell press|A|DB|incline hammer press
Incline Smith machine press|A|SM|incline smith
Incline machine press|A|M|incline chest press
Incline Hammer Strength press|A|M|plate loaded incline
# chest | Decline press | Feet locked in, lower to the bottom of the chest.
Decline barbell bench press|A|BU|decline bench
Decline dumbbell press|A|DB|decline db
Decline Smith machine press|A|SM|decline smith
Decline machine press|A|M|decline chest press
# chest | Fly | Soft bend in the elbows. Open until the chest stretches, then hug back up.
Dumbbell fly|I|DB|flat fly, flye, db fly
Incline dumbbell fly|I|DB|incline fly
Decline dumbbell fly|I|DB|decline fly
Cable fly|I|C|cable crossover, standing fly, crossover
High to low cable fly|I|C|high cable fly, lower chest fly
Low to high cable fly|I|C|low cable fly, upper chest fly
Seated cable fly|I|C|seated crossover
Single-arm cable fly|I|C|one arm fly|s
Pec deck|I|M|machine fly, butterfly, pec fly
Svend press|I|PL|plate squeeze press
# chest | Push-up | One straight line from head to heels, chest to an inch off the floor.
Push-up|A|BW|pushup, press up
Incline push-up|A|BW|hands up push-up
Decline push-up|A|BW|feet up push-up
Diamond push-up|A|BW|close grip push-up, triangle push-up
Wide push-up|A|BW|wide grip push-up
Weighted push-up|A|WT|plate push-up
Deficit push-up|A|BW|push-up on handles
Band push-up|A|BD|banded push-up
Archer push-up|A|BW|side to side push-up|s
Clap push-up|A|BW|plyo push-up, explosive push-up
# chest | Dip | Shoulders down. Lean forward for chest, stay upright for triceps.
Chest dip|A|BW|dip, dips, parallel bar dip
Weighted dip|A|WT|weighted chest dip
Assisted dip|A|M|machine assisted dip
Seated dip machine|A|M|machine dip
Bench dip|A|BW|triceps bench dip
# back | Deadlift | Weight over the middle of the foot, brace, push the floor away, finish with the glutes.
Conventional deadlift|C|BL|deadlift, dl
Sumo deadlift|C|BL|sumo
Trap bar deadlift|C|TB|hex bar deadlift
High handle trap bar deadlift|C|TB|high handle hex bar
Deficit deadlift|C|BL|deficit pull
Paused deadlift|C|BL|pause deadlift
Rack pull|A|BL|block pull, partial deadlift
Snatch grip deadlift|A|BL|wide grip deadlift
Dumbbell deadlift|A|DB|db deadlift
Kettlebell deadlift|A|KB|kb deadlift
Smith machine deadlift|A|SM|smith deadlift
Jefferson deadlift|A|BL|straddle deadlift
# hamstrings | Romanian deadlift and hinge | Push the hips back, keep the weight close and the back flat. Stop when the hamstrings stop stretching.|legs
Romanian deadlift|C|BL|rdl, barbell rdl
Dumbbell Romanian deadlift|A|DB|db rdl
Single-leg Romanian deadlift|A|DB|sl rdl, single leg rdl, one leg rdl|s
Kettlebell single-leg Romanian deadlift|A|KB|kb single leg rdl|s
Cable Romanian deadlift|A|C|cable rdl
Smith machine Romanian deadlift|A|SM|smith rdl
Trap bar Romanian deadlift|A|TB|hex bar rdl
Stiff-leg deadlift|A|BL|sldl, stiff legged deadlift
Dumbbell stiff-leg deadlift|A|DB|db sldl
Good morning|A|BL|barbell good morning
Seated good morning|I|BL|seated good mornings
Safety bar good morning|A|SS|ssb good morning
# back | Row | Flat back, pull the elbows back toward the hips, squeeze, lower slowly.
Barbell row|C|BU|bent over row, bb row, bent row
Pendlay row|C|BU|dead stop row
Underhand barbell row|A|BU|reverse grip row, yates row
Barbell seal row|A|BU|seal row
Dumbbell seal row|A|DB|db seal row
T-bar row|A|LM|landmine row
Chest-supported T-bar row|A|M|t-bar row machine
Single-arm dumbbell row|A|DB|one arm row, db row, dumbbell row|s
Kroc row|A|DB|heavy db row|s
Chest-supported dumbbell row|A|DB|chest supported row, incline db row
Meadows row|A|LM|landmine single arm row|s
Seated cable row|A|C|cable row, low row
Wide grip seated cable row|A|C|wide cable row
Single-arm cable row|A|C|one arm cable row|s
Machine row|A|M|seated row machine
Hammer Strength row|A|M|iso-lateral row, plate loaded row
Smith machine row|A|SM|smith row
Inverted row|A|BW|body row, australian pull-up, ring row
Kettlebell row|A|KB|kb row|s
Gorilla row|A|KB|alternating kb row
Band row|A|BD|banded row
# back | Pull-up | Start from a dead hang, pull the chest toward the bar, control the way down.
Pull-up|A|BW|pullup, overhand pull-up
Chin-up|A|BW|chinup, underhand pull-up
Neutral grip pull-up|A|BW|hammer grip pull-up
Wide grip pull-up|A|BW|wide pull-up
Weighted pull-up|A|WT|weighted pullup
Weighted chin-up|A|WT|weighted chinup
Assisted pull-up|A|M|machine assisted pull-up, gravitron
Band-assisted pull-up|A|BD|banded pull-up
Negative pull-up|A|BW|eccentric pull-up
Scapular pull-up|I|BW|scap pull
Dead hang|I|BW|hang from the bar|t|Hang long, shoulders gently pulled down, breathe slowly.
# back | Pulldown | Chest up, pull the elbows down to your sides, no swinging.
Lat pulldown|A|C|pulldown, wide grip pulldown
Close grip lat pulldown|A|C|v-bar pulldown, narrow pulldown
Neutral grip lat pulldown|A|C|hammer grip pulldown
Underhand lat pulldown|A|C|reverse grip pulldown, supinated pulldown
Single-arm lat pulldown|A|C|one arm pulldown|s
Machine lat pulldown|A|M|plate loaded pulldown
Straight-arm pulldown|I|C|straight arm pushdown, lat pushdown, cable pullover
Dumbbell pullover|I|DB|db pullover
Machine pullover|I|M|pullover machine
# back | Upper back and traps | Shoulders down and back, squeeze at the top, no jerking.
Face pull|I|C|rope face pull
Band pull-apart|I|BD|pull apart||Arms straight, pull the band to your chest, squeeze the shoulder blades.
Barbell shrug|I|BU|shrugs, traps
Dumbbell shrug|I|DB|db shrug
Trap bar shrug|I|TB|hex bar shrug
Smith machine shrug|I|SM|smith shrug
Cable shrug|I|C|cable shrugs
Machine shrug|I|M|shrug machine
# back | Lower back | Move from the hips, flat back, squeeze the glutes at the top.
Back extension|A|BW|hyperextension, 45 degree back extension, back raise
Weighted back extension|A|WT|loaded back extension
Reverse hyperextension|A|M|reverse hyper
Superman|I|BW|superman hold
# shoulders | Overhead press | Brace hard, squeeze the glutes, press up and slightly back, head through at the top.
Overhead press|C|BU|ohp, military press, standing press, strict press, barbell overhead press
Seated barbell overhead press|C|BU|seated ohp, seated military press
Push press|C|BU|barbell push press
Behind the neck press|A|BU|btn press
Z press|A|BU|floor seated press
Bradford press|A|BU|front to back press
Dumbbell shoulder press|C|DB|db shoulder press, seated dumbbell press, overhead dumbbell press
Standing dumbbell shoulder press|C|DB|standing db press
Arnold press|A|DB|arnold
Single-arm dumbbell shoulder press|A|DB|one arm db press|s
Neutral grip dumbbell shoulder press|A|DB|hammer grip shoulder press
Smith machine shoulder press|A|SM|smith ohp
Machine shoulder press|A|M|shoulder press machine
Kettlebell overhead press|A|KB|kb press|s
Landmine press|A|LM|single-arm landmine press|s
Half-kneeling landmine press|A|LM|kneeling landmine press|s
Pike push-up|A|BW|pike press
Handstand push-up|A|BW|hspu
# shoulders | Lateral raise | Lead with the elbows, raise to shoulder height, no swinging.
Dumbbell lateral raise|I|DB|lateral raise, side raise, lat raise, db lateral
Seated dumbbell lateral raise|I|DB|seated lateral
Cable lateral raise|I|C|cable side raise|s
Machine lateral raise|I|M|lateral raise machine
Leaning lateral raise|I|DB|lean away lateral|s
Incline Y raise|I|DB|y raise
Band lateral raise|I|BD|banded lateral raise
Barbell upright row|A|BU|upright row
Cable upright row|A|C|rope upright row
Dumbbell upright row|A|DB|db upright row
# shoulders | Front raise | Arms nearly straight, raise to eye level, lower slowly.
Dumbbell front raise|I|DB|front raise, db front raise
Plate front raise|I|PL|plate raise
Cable front raise|I|C|rope front raise
Barbell front raise|I|BU|bb front raise
# shoulders | Rear delts and rotator cuff | Arms long, sweep out and back, squeeze the backs of the shoulders.
Reverse pec deck|I|M|rear delt fly machine, reverse fly machine
Dumbbell rear delt fly|I|DB|bent over reverse fly, rear delt raise, reverse fly
Incline rear delt fly|I|DB|chest supported reverse fly
Cable rear delt fly|I|C|reverse cable crossover
Dumbbell rear delt row|I|DB|rear delt row
Cable external rotation|I|C|rotator cuff, external rotation|s
Side-lying dumbbell external rotation|I|DB|side lying external rotation|s
Cuban press|I|DB|cuban rotation
# biceps | Curl | Elbows pinned to your sides, curl up, lower slowly.
Barbell curl|I|BU|bb curl, standing curl, bicep curl
EZ bar curl|I|EZ|ez curl
Dumbbell curl|I|DB|db curl, bicep curl, alternating curl
Hammer curl|I|DB|neutral grip curl, db hammer curl
Cross-body hammer curl|I|DB|cross body curl
Incline dumbbell curl|I|DB|incline curl
EZ bar preacher curl|I|EZ|preacher curl
Dumbbell preacher curl|I|DB|single arm preacher|s
Machine preacher curl|I|M|machine curl, curl machine
Concentration curl|I|DB|seated concentration curl|s
Spider curl|I|DB|prone incline curl
Cable curl|I|C|straight bar cable curl
Rope hammer curl|I|C|cable hammer curl
Bayesian curl|I|C|behind the body cable curl|s
Single-arm cable curl|I|C|one arm cable curl|s
EZ bar reverse curl|I|EZ|reverse curl, reverse grip curl
Zottman curl|I|DB|zottman
Barbell drag curl|I|BU|drag curl
Barbell 21s|I|BU|21s, twenty ones
Band curl|I|BD|banded curl
# triceps | Triceps extension | Elbows stay still, straighten all the way, squeeze.
Triceps pushdown|I|C|pushdown, rope pushdown, tricep pushdown, cable pushdown
Straight bar pushdown|I|C|bar pushdown
V-bar pushdown|I|C|v bar pushdown
Reverse grip pushdown|I|C|underhand pushdown
Single-arm pushdown|I|C|one arm pushdown|s
Overhead cable triceps extension|I|C|rope overhead extension, cable overhead extension
Overhead dumbbell triceps extension|I|DB|french press, seated overhead extension, db overhead extension
Single-arm overhead dumbbell extension|I|DB|one arm overhead extension|s
EZ bar skull crusher|I|EZ|skull crusher, lying triceps extension, skullcrusher
Barbell skull crusher|I|BU|bb skull crusher
Dumbbell skull crusher|I|DB|db skull crusher
JM press|A|BU|jm
Dumbbell kickback|I|DB|triceps kickback|s
Cable kickback|I|C|cable triceps kickback|s
Machine triceps extension|I|M|triceps machine
Tate press|I|DB|elbows out extension
# forearms | Grip and forearms | Slow and full range, squeeze hard at the top.
Dumbbell wrist curl|I|DB|wrist curl
Barbell wrist curl|I|BU|bb wrist curl
Reverse wrist curl|I|DB|wrist extension
Plate pinch|I|PL|pinch grip|t|Pinch two plates smooth side out and hold.
Wrist roller|I|M|forearm roller
# quads | Squat | Brace, sit down between the hips, knees track over the toes, drive up.|legs
Back squat|C|BL|squat, high bar squat, barbell squat
Low bar back squat|C|BL|low bar squat
Paused back squat|C|BL|pause squat
Pin squat|C|BL|squat from pins
Box squat|C|BL|barbell box squat
Tempo back squat|A|BL|slow squat
Front squat|C|BL|barbell front squat
Zercher squat|A|BL|zercher
Safety bar squat|C|SS|ssb squat
Overhead squat|A|BL|ohs
Goblet squat|A|DB|db goblet squat
Paused goblet squat|A|DB|goblet squat pause, 3 second pause goblet
Kettlebell goblet squat|A|KB|kb goblet squat
Heel-elevated goblet squat|A|DB|cyclist squat
Dumbbell squat|A|DB|db squat
Smith machine squat|A|SM|smith squat
Hack squat|A|M|machine hack squat
Pendulum squat|A|M|pendulum
Belt squat|A|M|belt squat machine
V-squat|A|M|v squat machine
Landmine squat|A|LM|landmine goblet squat
Bodyweight squat|A|BW|air squat
Sissy squat|I|BW|sissy
Jump squat|A|BW|squat jump
# quads | Leg press | Feet shoulder width, lower until the hips start to tuck, press through the whole foot.|legs
Leg press|A|M|45 degree leg press, sled leg press
Single-leg leg press|A|M|one leg press|s
Horizontal leg press|A|M|seated leg press
Narrow stance leg press|A|M|close stance leg press
Wide stance leg press|A|M|wide leg press
# quads | Lunge and split squat | Front shin fairly upright, back knee drops straight down.|legs
Bulgarian split squat|A|DB|rear foot elevated split squat, rfess, bss, rear-foot-elevated|s
Barbell Bulgarian split squat|A|BL|barbell bss|s
Smith machine Bulgarian split squat|A|SM|smith bss|s
Split squat|A|DB|static lunge, dumbbell split squat|s
Barbell split squat|A|BL|bb split squat|s
Smith machine split squat|A|SM|smith split squat|s
Walking lunge|A|DB|dumbbell walking lunge|s
Barbell walking lunge|A|BL|bb walking lunge|s
Reverse lunge|A|DB|dumbbell reverse lunge, back lunge|s
Barbell reverse lunge|A|BL|bb reverse lunge|s
Deficit reverse lunge|A|DB|deficit lunge|s
Forward lunge|A|DB|dumbbell lunge|s
Bodyweight lunge|A|BW|lunge|s
Lateral lunge|A|DB|side lunge|s
Cossack squat|A|BW|cossack|s
Curtsy lunge|A|DB|curtsy|s
Step-up|A|DB|dumbbell step-up, box step-up|s
Barbell step-up|A|BL|bb step-up|s
# quads | Leg extension | Pause at the top, lower slowly.|legs
Leg extension|I|M|quad extension, leg extensions
Single-leg leg extension|I|M|one leg extension|s
# hamstrings | Leg curl | Hips stay down, curl all the way, lower slowly.|legs
Seated leg curl|I|M|hamstring curl
Lying leg curl|I|M|prone leg curl
Standing leg curl|I|M|single leg curl|s
Nordic curl|A|BW|nordic hamstring curl, nordics
Glute-ham raise|A|BW|ghr
Stability ball leg curl|I|BW|swiss ball curl
Slider leg curl|I|BW|sliding leg curl
Dumbbell leg curl|I|DB|db leg curl
# glutes | Hip thrust and bridge | Chin tucked, ribs down, drive through the heels, squeeze the glutes at the top.|legs
Barbell hip thrust|A|BL|hip thrust, bb hip thrust
Hip thrust machine|A|M|machine hip thrust, glute drive
Smith machine hip thrust|A|SM|smith hip thrust
Dumbbell hip thrust|A|DB|db hip thrust
Single-leg hip thrust|A|BW|one leg hip thrust|s
Barbell glute bridge|A|BL|glute bridge
Bodyweight glute bridge|I|BW|bridge
Single-leg glute bridge|I|BW|one leg bridge|s
Frog pump|I|BW|frog pumps
Cable pull-through|A|C|pull through||Face away from the cable, hinge back, then drive the hips through and squeeze.
# glutes | Glute and hip isolation | Slow and controlled, squeeze at the end of each rep.|legs
Cable glute kickback|I|C|kickback, glute kickback|s
Glute kickback machine|I|M|kickback machine|s
Hip abduction machine|I|M|abductor, outer thigh
Hip adduction machine|I|M|adductor, inner thigh
Cable hip abduction|I|C|standing abduction|s
Band lateral walk|I|BD|monster walk, band walk
Kettlebell swing|A|KB|kb swing, russian swing||Hike it back, snap the hips forward, let the bell float to chest height.
# calves | Calf raise | Full stretch at the bottom, pause, rise as high as you can.|legs
Standing calf raise|I|M|calf raise, standing calf machine, calves
Seated calf raise|I|M|seated calves
Leg press calf raise|I|M|calf press
Smith machine calf raise|I|SM|smith calf raise
Single-leg dumbbell calf raise|I|DB|one leg calf raise|s
Bodyweight calf raise|I|BW|calf raise on a step
Donkey calf raise|I|M|donkey calf
Tibialis raise|I|BW|tib raise
# core | Abs | Ribs down, move slowly, breathe out as you curl up.
Hanging leg raise|I|BW|hanging leg raises
Hanging knee raise|I|BW|knee raise
Toes to bar|I|BW|t2b
Captain's chair leg raise|I|BW|roman chair leg raise, vertical knee raise
Cable crunch|I|C|kneeling cable crunch, rope crunch
Machine crunch|I|M|ab crunch machine, ab machine
Crunch|I|BW|crunches
Decline sit-up|I|BW|decline crunch
Weighted decline sit-up|I|WT|weighted sit-up
Sit-up|I|BW|situp
Ab wheel rollout|I|BW|ab roller, rollout, ab wheel
Barbell rollout|I|BU|bb rollout
Lying leg raise|I|BW|leg raise
Reverse crunch|I|BW|reverse crunches
Dead bug|I|BW|deadbug|s
Bicycle crunch|I|BW|bicycles
V-up|I|BW|v ups
Dragon flag|I|BW|dragon flags
Hollow body hold|I|BW|hollow hold|t|Low back pressed into the floor, arms and legs long, hold.
L-sit|I|BW|lsit|t
# core | Plank and anti-rotation | Squeeze the glutes, ribs down, don't let the hips sag or twist.
Plank|I|BW|front plank|t
Weighted plank|I|WT|plate plank|t
Side plank|I|BW|side planks|t,s
Copenhagen plank|I|BW|adductor plank|t,s
Pallof press|I|C|anti-rotation press, cable pallof|s
Band Pallof press|I|BD|banded pallof|s
Cable woodchop|I|C|wood chop, cable chop|s
Landmine rotation|I|LM|landmine twist, rainbows
Russian twist|I|PL|weighted russian twist
Bird dog|I|BW|birddog|s
# full body | Olympic lifts | Light and fast. Stop the set if the weight slows down.
Power clean|C|BL|clean
Hang clean|C|BL|barbell hang clean
Hang power clean|C|BL|hpc
Squat clean|C|BL|full clean
Clean and jerk|C|BL|c&j
Clean pull|A|BL|clean pulls
Clean and press|C|BL|barbell clean and press
Power snatch|C|BL|snatch
Hang snatch|C|BL|hang power snatch
Squat snatch|C|BL|full snatch
Snatch pull|A|BL|snatch pulls
Push jerk|C|BU|jerk
Split jerk|C|BU|jerk
Barbell thruster|C|BL|thruster
Dumbbell thruster|A|DB|db thruster
Dumbbell snatch|A|DB|db snatch|s
Dumbbell clean|A|DB|db clean
Kettlebell clean|A|KB|kb clean|s
Kettlebell snatch|A|KB|kb snatch|s
Turkish get-up|A|KB|tgu, get-up|s
Man maker|A|DB|manmaker
# carries | Carries | Stand tall, ribs down, short quick steps.|legs
Farmer carry|A|DB|farmers walk, farmer walk, farmers carry|m
Trap bar farmer carry|A|TB|trap bar carry, hex bar carry|m
Kettlebell farmer carry|A|KB|kb carry|m
Suitcase carry|A|DB|single-arm carry, one arm carry|m,s
Overhead carry|A|DB|waiter walk|m
Front rack carry|A|KB|kb front rack carry|m
Sandbag carry|A|SB|bear hug carry|m
Yoke walk|A|M|yoke|m
# conditioning | Conditioning | Hard but steady. Keep every rep clean.
Sled push|K|SL|prowler push, prowler|m
Sled drag|K|SL|backward sled drag|m
Box jump|K|BW|box jumps
Broad jump|K|BW|standing long jump
Burpee|K|BW|burpees
Battle ropes|K|RP|rope waves|t
Medicine ball slam|K|MB|ball slam, slam ball, med ball slam
Wall ball|K|MB|wall ball shot, wall balls
Mountain climber|K|BW|mountain climbers|t
Jump rope|K|BW|skipping|t
Bear crawl|K|BW|bear crawls|m
`;

  /* each equipment code: the load Opus uses for weight jumps and plate math, and the word shown */
  const EQ = {
    BL: ['barbell-lower', 'Barbell'], BU: ['barbell-upper', 'Barbell'], TB: ['barbell-lower', 'Trap bar'], SS: ['barbell-lower', 'Safety squat bar'],
    EZ: ['cable', 'EZ bar'], DB: ['dumbbell', 'Dumbbell'], KB: ['machine', 'Kettlebell'], M: ['machine', 'Machine'], SM: ['machine', 'Smith machine'],
    LM: ['machine', 'Landmine'], C: ['cable', 'Cable'], BW: ['bodyweight', 'Bodyweight'], BD: ['bodyweight', 'Band'], WT: ['cable', 'Added weight'],
    PL: ['machine', 'Plate'], MB: ['machine', 'Medicine ball'], SL: ['machine', 'Sled'], SB: ['machine', 'Sandbag'], RP: ['bodyweight', 'Battle ropes']
  };
  const TYPE = { C: 'compound', A: 'accessory', I: 'isolation', K: 'conditioning' };
  const RANGE = { compound: [6, 10], accessory: [8, 12], isolation: [10, 15], conditioning: [10, 20] };

  const slug = s => String(s).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  /* words that mean the same thing in a gym: both what's typed and what's searched are spelled out first */
  const SAY = {
    db: 'dumbbell', dbs: 'dumbbell', bb: 'barbell', kb: 'kettlebell', kbs: 'kettlebell', ez: 'ez', sm: 'smith', ssb: 'safety squat bar',
    cg: 'close grip', cgbp: 'close grip bench press', wg: 'wide grip', ng: 'neutral grip', ohp: 'overhead press', rdl: 'romanian deadlift',
    rdls: 'romanian deadlift', sldl: 'stiff leg deadlift', dl: 'deadlift', bss: 'bulgarian split squat', rfess: 'rear foot elevated split squat',
    ghr: 'glute ham raise', hspu: 'handstand push up', hpc: 'hang power clean', ohs: 'overhead squat', tgu: 'turkish get up', t2b: 'toes to bar',
    pullup: 'pull up', pullups: 'pull up', chinup: 'chin up', chinups: 'chin up', pushup: 'push up', pushups: 'push up', situp: 'sit up', situps: 'sit up',
    tbar: 't bar', vbar: 'v bar', hex: 'trap bar', tri: 'triceps', tris: 'triceps', tricep: 'triceps', bi: 'biceps', bis: 'biceps', bicep: 'biceps',
    delt: 'delts', delts: 'delts', lats: 'lat', hammy: 'hamstring', hammies: 'hamstring', hams: 'hamstring', quad: 'quads', abs: 'abs', ab: 'abs',
    pec: 'pec', pecs: 'pec', flye: 'fly', flyes: 'fly', flies: 'fly', skullcrusher: 'skull crusher', skullcrushers: 'skull crusher', inc: 'incline', dec: 'decline',
    sl: 'single leg', sa: 'single arm', bw: 'bodyweight', oh: 'overhead', lat: 'lat', mil: 'military', press: 'press'
  };
  const norm = s => String(s || '').toLowerCase().replace(/['’]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
  const words = s => { const out = []; norm(s).split(' ').forEach(w => { if (!w) return; (SAY[w] || w).split(' ').forEach(x => out.push(x)); }); return out; };

  const LIST = [], BY = {}, FAMILIES = [];
  let fam = null;
  RAW.split('\n').forEach(line => {
    line = line.trim(); if (!line) return;
    if (line[0] === '#') {
      const [muscle, family, cue, opts] = line.slice(1).split('|').map(x => (x || '').trim());
      fam = { muscle, family, cue, legs: /\blegs\b/.test(opts || '') }; FAMILIES.push(fam); return;
    }
    const [name, t, eq, aka, flags, cue] = line.split('|').map(x => (x || '').trim());
    const e = EQ[eq] || EQ.M, type = TYPE[t] || 'accessory', f = (flags || '').split(',').map(x => x.trim());
    let id = slug(name); while (BY[id]) id += '-2';
    const x = { id, name, type, load: e[0], equip: e[1], muscle: fam.muscle, family: fam.family, cue: cue || fam.cue,
      aka: aka ? aka.split(',').map(a => a.trim()).filter(Boolean) : [] };
    if (fam.legs) x.legs = true;
    if (f.includes('t')) x.repsNote = f.includes('s') ? 'seconds per side' : 'seconds';
    else if (f.includes('m')) x.repsNote = f.includes('s') ? 'meters per side' : 'meters';
    else if (f.includes('s')) x.repsNote = 'per side';
    x.repRange = f.includes('t') ? [20, 45] : f.includes('m') ? [20, 40] : RANGE[type];
    x.nameW = words(name); x.akaW = words(x.aka.join(' ')); x.restW = words(x.equip + ' ' + x.muscle + ' ' + x.family);
    x.i = LIST.length; LIST.push(x); BY[id] = x;
  });

  /* exercises already in plans before the library, by their old ids: their history stays under those ids */
  const OLD = {
    rdl: 'romanian-deadlift', 'db-bench': 'dumbbell-bench-press', 'db-shoulder-press': 'dumbbell-shoulder-press', 'calf-raise': 'standing-calf-raise',
    'lateral-raise': 'dumbbell-lateral-raise', pushdown: 'triceps-pushdown', 'incline-db': 'incline-dumbbell-press', 'cable-row': 'seated-cable-row',
    'db-curl': 'dumbbell-curl', 'rfe-split-squat': 'bulgarian-split-squat', 'goblet-squat': 'paused-goblet-squat', deadlift: 'conventional-deadlift',
    'chest-supported-row': 'chest-supported-dumbbell-row', 'seated-good-mornings': 'seated-good-morning', 'leg-extensions-l': 'leg-extension',
    squat: 'back-squat', bench: 'barbell-bench-press', ohp: 'overhead-press', 'pull-ups': 'pull-up', 'chin-ups': 'chin-up', 'hip-thrust': 'barbell-hip-thrust',
    'leg-curl': 'seated-leg-curl', 'cg-bench': 'close-grip-barbell-bench-press'
  };
  const byName = {};
  LIST.forEach(x => { byName[norm(x.name)] = x.id; byName[words(x.name).join(' ')] = byName[words(x.name).join(' ')] || x.id; });

  const MUSCLES = [['chest', 'Chest'], ['back', 'Back'], ['shoulders', 'Shoulders'], ['biceps', 'Biceps'], ['triceps', 'Triceps'], ['forearms', 'Forearms'],
    ['quads', 'Quads'], ['hamstrings', 'Hamstrings'], ['glutes', 'Glutes'], ['calves', 'Calves'], ['core', 'Core'], ['full body', 'Olympic'], ['carries', 'Carries'], ['conditioning', 'Conditioning']];

  /* how well one entry fits what's typed: 0 is no fit. Every typed word has to start a word of the name,
     another name for it, its equipment or its muscle. */
  function score(x, qw, phrase) {
    if (!qw.length) return 1;
    let s = 0;
    for (const q of qw) {
      const stem = q.length > 3 && q.endsWith('s') ? q.slice(0, -1) : null;
      const hit = arr => arr.some(w => w.startsWith(q) || (stem && w.startsWith(stem)));
      const exact = arr => arr.some(w => w === q || w === stem);
      if (hit(x.nameW)) s += exact(x.nameW) ? 6 : 4;
      else if (hit(x.akaW)) s += exact(x.akaW) ? 3 : 2;
      else if (hit(x.restW)) s += 1;
      else return 0;
    }
    const nm = x.nameW.join(' ');
    if (phrase && qw.length > 1 && nm.includes(phrase)) s += 3;
    if (x.akaW.length && phrase && x.aka.some(a => words(a).join(' ') === phrase)) s += 4;
    return s;
  }

  const Lib = {
    list: LIST, families: FAMILIES, muscles: MUSCLES,
    get(id) { return BY[id] || null; },
    words, norm,
    /* the library entry a plan exercise is, if any */
    of(id, e) {
      e = e || {};
      if (e.lib && BY[e.lib]) return BY[e.lib];
      if (OLD[id] && BY[OLD[id]]) return BY[OLD[id]];
      if (BY[id]) return BY[id];
      const n = norm(e.name); if (n && byName[n]) return BY[byName[n]];
      const w = words(e.name).join(' '); if (w && byName[w]) return BY[byName[w]];
      return null;
    },
    /* search the library: best fit first. muscle narrows it. */
    search(q, muscle) {
      const qw = words(q), phrase = qw.join(' ');
      const out = [];
      for (const x of LIST) {
        if (muscle && x.muscle !== muscle) continue;
        const s = score(x, qw, phrase);
        if (s > 0) out.push([s, x]);
      }
      out.sort((a, b) => b[0] - a[0] || a[1].i - b[1].i);
      return out.map(r => r[1]);
    },
    score(x, q) { const qw = words(q); return score(x, qw, qw.join(' ')); },
    /* what gets saved in the plan when one is picked */
    planEntry(x) {
      const e = { name: x.name, type: x.type, load: x.load, lib: x.id };
      if (x.cue) e.cue = x.cue;
      if (x.legs) e.legs = true;
      if (x.repsNote) e.repsNote = x.repsNote;
      return e;
    }
  };
  Opus.lib = Lib;
})();
