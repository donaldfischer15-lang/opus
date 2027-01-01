/* Opus Skills engine (1.58.0): exact RuneScape XP table (capped at 99), 9 core skills + 6 locked skills,
   7-band milestone guides from R3-merged-design.md, one-level action-XP ceiling + banked XP,
   9x Total level math, pending action XP from local logs, and dispute filing via Store.data.remember.
   Pure logic (no DOM): read-only against skills.json; never invents levels when skills.json is absent. */
(function () {
  'use strict';
  const Opus = (window.Opus = window.Opus || {});

  /* Exact RuneScape XP table: XP(L) = floor(1/4 * sum_{l=1..L-1} floor(l + 300 * 2^(l/7))), 1..99 */
  const RS_XP = [
    0, 0, 83, 174, 276, 388, 512, 650, 801, 969, 1154,
    1358, 1584, 1833, 2107, 2411, 2746, 3115, 3523, 3973, 4470,
    5018, 5624, 6291, 7028, 7842, 8740, 9730, 10824, 12031, 13363,
    14833, 16456, 18247, 20224, 22406, 24815, 27473, 30408, 33648, 37224,
    41171, 45529, 50339, 55649, 61512, 67983, 75127, 83014, 91721, 101333,
    111945, 123660, 136594, 150872, 166636, 184040, 203254, 224466, 247886, 273742,
    302288, 333804, 368599, 407015, 449428, 496254, 547953, 605032, 668051, 737627,
    814445, 899257, 992895, 1096278, 1210421, 1336443, 1475581, 1629200, 1798808, 1986068,
    2192818, 2421087, 2673114, 2951373, 3258594, 3597792, 3972294, 4385776, 4842295, 5346332,
    5902831, 6517253, 7195629, 7944614, 8771558, 9684577, 10692629, 11805606, 13034431
  ];

  const MAX_LEVEL = 99;
  const CORE_COUNT = 9;
  const TOTAL_MAX_XP = CORE_COUNT * RS_XP[MAX_LEVEL]; // 117,309,879
  const DAILY_CAP = 40;
  const DISPUTE_TAG = 'Skill dispute';

  const BANDS = [
    { id: 'novice', min: 1, max: 10, tier: 'Novice', spine: 'Starting', dreyfus: 'Novice', solo: 'prestructural to unistructural' },
    { id: 'apprentice', min: 11, max: 25, tier: 'Apprentice', spine: 'Basics in place', dreyfus: 'Advanced beginner', solo: 'unistructural to multistructural' },
    { id: 'journeyman', min: 26, max: 40, tier: 'Journeyman', spine: 'Reliable on familiar ground', dreyfus: 'Competent', solo: 'multistructural' },
    { id: 'adept', min: 41, max: 55, tier: 'Adept', spine: 'Connects and adapts', dreyfus: 'Proficient', solo: 'relational' },
    { id: 'expert', min: 56, max: 70, tier: 'Expert', spine: 'Handles hard or new cases', dreyfus: 'Proficient to expert', solo: 'relational, strong' },
    { id: 'master', min: 71, max: 85, tier: 'Master', spine: 'Sees the structure, judges well', dreyfus: 'Expert', solo: 'extended abstract' },
    { id: 'grandmaster', min: 86, max: 99, tier: 'Grandmaster', spine: 'Original, teaches others, sustained', dreyfus: 'Mastery', solo: 'extended abstract, sustained' }
  ];

  /* ---------- Pure XP & Level math ---------- */
  function clampLevel(l) {
    const n = Math.floor(Number(l) || 1);
    return Math.max(1, Math.min(MAX_LEVEL, n));
  }
  function xpForLevel(level) {
    return RS_XP[clampLevel(level)];
  }
  function totalXpForLevel(level) {
    return CORE_COUNT * xpForLevel(level);
  }
  function levelForXp(xp) {
    const v = Number(xp) || 0;
    if (v <= 0) return 1;
    if (v >= RS_XP[MAX_LEVEL]) return MAX_LEVEL;
    let lo = 1, hi = MAX_LEVEL;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (RS_XP[mid] <= v) lo = mid; else hi = mid - 1;
    }
    return lo;
  }
  function totalLevelForXp(totalXp) {
    const v = Math.max(0, Number(totalXp) || 0);
    if (v >= TOTAL_MAX_XP) return MAX_LEVEL;
    let lo = 1, hi = MAX_LEVEL;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (CORE_COUNT * RS_XP[mid] <= v) lo = mid; else hi = mid - 1;
    }
    return lo;
  }
  function bandForLevel(level) {
    const l = clampLevel(level);
    return BANDS.find(b => l >= b.min && l <= b.max) || BANDS[0];
  }
  function tierForLevel(level) {
    const l = clampLevel(level);
    if (l === 99) return 'Maxed';
    if (l >= 92) return 'Halfway to Max';
    return bandForLevel(l).tier;
  }
  function ceilingXp(judgedLevel) {
    if (judgedLevel == null) return null;
    const topLvl = Math.min(MAX_LEVEL, clampLevel(judgedLevel) + 1);
    return topLvl >= MAX_LEVEL ? RS_XP[MAX_LEVEL] : RS_XP[topLvl + 1] - 1;
  }
  function applyXpDelta(storedXp, delta) {
    const next = (Number(storedXp) || 0) + (Number(delta) || 0);
    return Math.max(0, Math.round(next));
  }
  function applyActionXp(state, actionXp) {
    const cur = Math.max(0, Math.round(Number(state && state.storedXp) || 0));
    const bank = Math.max(0, Math.round(Number(state && state.bankedXp) || 0));
    const gain = Math.max(0, Math.round(Number(actionXp) || 0));
    const J = state && state.judgedLevel != null ? clampLevel(state.judgedLevel) : null;
    if (!gain) return { storedXp: cur, bankedXp: bank, added: 0, banked: 0, level: levelForXp(cur), capped: false };
    if (J == null) {
      return { storedXp: cur, bankedXp: bank + gain, added: 0, banked: gain, level: null, capped: true };
    }
    const cap = ceilingXp(J);
    if (cur >= cap) {
      return { storedXp: cur, bankedXp: bank + gain, added: 0, banked: gain, level: levelForXp(cur), capped: true };
    }
    const room = cap - cur;
    const added = Math.min(gain, room);
    const banked = gain - added;
    const storedXp = cur + added;
    return { storedXp, bankedXp: bank + banked, added, banked, level: levelForXp(storedXp), capped: banked > 0 };
  }
  function applyReviewXp(state, newJudgedLevel) {
    const cur = Math.max(0, Math.round(Number(state && state.storedXp) || 0));
    const bank = Math.max(0, Math.round(Number(state && state.bankedXp) || 0));
    const oldJ = state && state.judgedLevel != null ? clampLevel(state.judgedLevel) : null;
    const nextJ = clampLevel(newJudgedLevel);
    const floorXp = RS_XP[nextJ];
    const nextCap = ceilingXp(nextJ);
    let storedXp = cur;
    let bankedXp = bank;
    let released = 0;

    if (oldJ == null) {
      // Initial placement: snap to placed level, then release banked XP within ceiling J+1
      storedXp = floorXp;
      if (bankedXp > 0 && storedXp < nextCap) {
        released = Math.min(bankedXp, nextCap - storedXp);
        storedXp += released;
        bankedXp -= released;
      }
    } else if (nextJ > oldJ) {
      if (storedXp < floorXp) storedXp = floorXp;
      if (bankedXp > 0 && storedXp < nextCap) {
        released = Math.min(bankedXp, nextCap - storedXp);
        storedXp += released;
        bankedXp -= released;
      }
    } else if (nextJ < oldJ) {
      // Drop: move XP down into the range of the new judged level (floored at 0 / level 1)
      storedXp = Math.max(0, Math.min(storedXp, floorXp));
    }
    // Hold (nextJ === oldJ): action XP already earned stays; a hold never removes XP
    const reviewDelta = storedXp - cur;
    const prevNet = Math.round(Number(state && state.reviewNetXp) || 0);
    return {
      storedXp,
      bankedXp,
      judgedLevel: nextJ,
      level: levelForXp(storedXp),
      reviewDelta,
      released,
      reviewNetXp: oldJ == null ? prevNet : prevNet + (reviewDelta - released)
    };
  }
  function progressFor(xp, isTotal) {
    const v = Math.max(0, Math.round(Number(xp) || 0));
    const lvl = isTotal ? totalLevelForXp(v) : levelForXp(v);
    const scale = isTotal ? CORE_COUNT : 1;
    const maxXp = scale * RS_XP[MAX_LEVEL];
    const prevXp = scale * RS_XP[lvl];
    const nextXp = lvl >= MAX_LEVEL ? maxXp : scale * RS_XP[lvl + 1];
    const span = Math.max(1, nextXp - prevXp);
    const pct = lvl >= MAX_LEVEL ? 100 : Math.max(0, Math.min(100, ((v - prevXp) / span) * 100));
    return {
      level: lvl,
      tier: tierForLevel(lvl),
      band: bandForLevel(lvl),
      xp: v,
      prevXp,
      nextXp,
      remaining: Math.max(0, nextXp - v),
      pct,
      maxXp
    };
  }

  /* ---------- Skill catalog: 9 core + 6 locked (Money Sense removed per Jan 1, 2027 change) ---------- */
  const CORE_SKILLS = [
    {
      id: 'writing',
      name: 'Writing',
      shortName: 'Writing',
      tone: 'gold',
      scope: 'Saying something clearly, in order, in your own words, with precise word choice.',
      unratedHint: 'Write a few Growth answers or replies across 2+ days to unlock your starting level.',
      grind: [
        'Answer the prompt’s actual question in your own words and put the point first.',
        'Give the reason behind every opinion, then cut one sentence that repeats.'
      ],
      framework: '6+1 Trait Writing (ideas, organization, voice, word choice, sentence fluency, conventions), CEFR written production descriptors (A2–C2), Orwell’s plain-prose rules, and SOLO depth. Vocabulary lives here as word choice.',
      actionRules: [
        { label: 'Writing or lesson answer', xp: '+10 XP' },
        { label: 'Reply to Cassius or Get-to-know', xp: '+5 XP' },
        { label: 'Daily cap', xp: '40 XP / day' }
      ],
      guards: 'Length ignored; padding and thesaurus swaps earn nothing; dictated text is never penalized for punctuation; agreeing with or echoing Cassius earns nothing.',
      bands: [
        { evidence: 'Fragments or a loose thought; the reader has to guess the point.', milestones: [[1, 'First sentences'], [5, 'One clear sentence that says what you mean'], [10, 'A short answer with a beginning and an end']] },
        { evidence: 'A clear topic, but rambling, filler, and vague words.', milestones: [[15, 'Says the point first'], [20, 'Links ideas with because, so, but'], [25, 'One point, in order, readable']] },
        { evidence: 'One coherent point, basic order, minor clutter.', milestones: [[30, 'Paragraphs that each do one job'], [35, 'Everyday words chosen precisely'], [40, 'Clear structure with a real close']] },
        { evidence: 'Deliberate structure, trims repeats, precise nouns and verbs.', milestones: [[45, 'Cuts words that don’t serve the point'], [50, 'Handles a harder purpose (persuade, compare)'], [55, 'Anticipates the reader']] },
        { evidence: 'Tight across several paragraphs, varied rhythm, concrete examples.', milestones: [[60, 'Voice that sounds like you'], [65, 'Complex idea made clear'], [70, 'Revises toward strength, not just correctness']] },
        { evidence: 'Crisp on complex topics, no padding, tone matched to reader.', milestones: [[75, 'Controls tone for purpose'], [80, 'Structure and style work together'], [85, 'Sustained quality across purposes']] },
        { evidence: 'Writing that teaches or moves a reader across many pieces and purposes.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed: clear, precise, alive, every time']] }
      ]
    },
    {
      id: 'reading',
      name: 'Reading',
      shortName: 'Reading',
      tone: 'amber',
      scope: 'Understanding what an author actually says and means, and judging it fairly.',
      unratedHint: 'Log reading sessions and answer 3 discussion questions across 2+ days to get rated.',
      grind: [
        'After reading, answer from memory: "What was the author’s main point, and why?"',
        'Keep lines in Commonplace only with one short note on why they matter.'
      ],
      framework: 'Mortimer Adler’s How to Read a Book (elementary, inspectional, analytical, syntopical), PISA reading processes (locate, understand, evaluate, reflect), and SOLO depth. Annotated kept lines feed here.',
      actionRules: [
        { label: 'Reading session logged', xp: '+1 XP / page (max 15)' },
        { label: 'Reading discussion answer', xp: '+10 XP' },
        { label: 'Kept line with your own note', xp: '+5 XP' },
        { label: 'Book finished (within daily cap)', xp: '+25 XP' },
        { label: 'Daily cap', xp: '40 XP / day' }
      ],
      guards: 'Pages alone never raise the level. Closed-book answers weigh more. A bare quote without your own note is not comprehension evidence.',
      bands: [
        { evidence: 'Logs pages; can’t yet say what a passage said.', milestones: [[1, 'Pages logged'], [5, 'Names the topic'], [10, 'Says roughly what a passage was about']] },
        { evidence: 'Retells events in order; misses or blurs the main claim.', milestones: [[15, 'Retells the main point in your own words'], [20, 'Separates author’s claim from opinion'], [25, 'Accurate retelling']] },
        { evidence: 'Inspectional grasp: topic, kind of book, main question, chapter summary.', milestones: [[30, 'Names the key idea and one support'], [35, 'Names key terms as the author uses them'], [40, 'Tracks claims and their reasons']] },
        { evidence: 'Analytical basics: explains how parts connect and why the author says it.', milestones: [[45, 'Explains the author’s reasons'], [50, 'Outlines the argument'], [55, 'Says what must be true for it to hold']] },
        { evidence: 'Evaluates: agrees or disagrees with reasons and spots assumptions.', milestones: [[60, 'Finds an unspoken assumption'], [65, 'Points out a weak link without strawmanning'], [70, 'Remembers the core argument weeks later']] },
        { evidence: 'Critical dialogue across books; applies ideas precisely to life.', milestones: [[75, 'Compares two authors on one question'], [80, 'Weighs them fairly'], [85, 'Applies an idea precisely']] },
        { evidence: 'Syntopical reading: integrates and judges several authors on one question.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'explaining',
      name: 'Explaining',
      shortName: 'Explaining',
      tone: 'warm',
      scope: 'Making an idea clear and accurate for someone who doesn’t know it yet.',
      unratedHint: 'Log 3 teach-backs or explain-it-back pieces across 2+ days to unlock your rating.',
      grind: [
        'Write teach-backs from memory with one concrete example that fits.',
        'Drop borrowed lesson phrasing — explain it so someone new gets it on the first read.'
      ],
      framework: 'Feynman technique and self-explanation, revised Bloom’s taxonomy (understand, apply, create), and Growth’s rule that a unit turns solid only when explained start to finish.',
      actionRules: [
        { label: 'Teach-back or piece', xp: '+15 XP' },
        { label: 'Recall answer (secondary)', xp: '+5 XP' },
        { label: 'Daily cap', xp: '40 XP / day' }
      ],
      guards: 'Borrowed lesson wording lowers that piece. Accuracy beats smoothness. From-memory answers weigh more.',
      bands: [
        { evidence: 'Repeats a phrase from the lesson; stalls on "what does that mean?"', milestones: [[1, 'Repeats terms'], [5, 'Gives one correct piece'], [10, 'Rough gist']] },
        { evidence: 'Rough gist with hidden leaps or hand-waving.', milestones: [[15, 'Main pieces in order'], [20, 'Less borrowed wording'], [25, 'Plain explanation of a familiar idea']] },
        { evidence: 'Covers the main pieces in order, some borrowed wording.', milestones: [[30, 'Accurate short steps'], [35, 'Fewer jargon hideouts'], [40, 'Own words, start to finish']] },
        { evidence: 'Own words, start to finish, with an example or analogy that maps.', milestones: [[45, 'Example that fits'], [50, 'Handles one "why?" follow-up'], [55, 'Simple enough for someone new']] },
        { evidence: 'Tailored to the listener; says why it matters; flags where an analogy breaks.', milestones: [[60, 'Names why it matters'], [65, 'Flags limits of the analogy'], [70, 'Clear in a few lines and expandable']] },
        { evidence: 'Handles "what if" follow-ups and connects across ideas.', milestones: [[75, 'Answers curveballs'], [80, 'Connects across subjects'], [85, 'Finds the core fast']] },
        { evidence: 'Teaches clearly, finds the core in a line or two, corrects misunderstandings.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'reasoning',
      name: 'Reasoning',
      shortName: 'Reasoning',
      tone: 'bronze',
      scope: 'Building claims from reasons, weighing evidence, and handling the other side.',
      unratedHint: 'Complete 3 lesson, debate, case, trial, or science answers across 2+ days.',
      grind: [
        'State the claim, the evidence, and why the evidence supports the claim.',
        'Restate the strongest opposing view fairly before answering it.'
      ],
      framework: 'Toulmin model (claim, grounds, warrant, backing, qualifier, rebuttal), Paul-Elder standards, Rapoport’s rules (steelmanning), and NGSS science practices for evidence and mechanisms.',
      actionRules: [
        { label: 'Reasoning or science answer', xp: '+10 XP' },
        { label: 'Daily cap', xp: '40 XP / day' }
      ],
      guards: 'Confident tone is not a good argument. Science buzzwords count only when applied correctly. Fairness to the other side earns credit.',
      bands: [
        { evidence: 'States a view with no reason.', milestones: [[1, 'Opinion stated'], [5, 'A reason given'], [10, 'Reason loosely tied to the claim']] },
        { evidence: 'A reason, loosely linked; common fallacies slip in.', milestones: [[15, 'Claim plus a relevant reason'], [20, 'Spots a fallacy when pointed out'], [25, 'Reasons that support the claim']] },
        { evidence: 'Claim plus relevant reasons or evidence.', milestones: [[30, 'Asks "compared to what?"'], [35, 'Links reasons to the claim explicitly'], [40, 'Spots a weak reason']] },
        { evidence: 'States the warrant; qualifies claims; avoids common fallacies unprompted.', milestones: [[45, 'Says why the evidence supports the claim'], [50, 'Uses qualifiers honestly'], [55, 'Considers the other side']] },
        { evidence: 'Steelmans the opposing view, then answers the strongest version.', milestones: [[60, 'Fair restatement of the other side'], [65, 'Names the crux'], [70, 'Weighs evidence quality']] },
        { evidence: 'Qualifies, weighs evidence, finds assumptions, holds up under pushback.', milestones: [[75, 'Concedes weak points cleanly'], [80, 'Says what would change his mind'], [85, 'Updates when shown wrong']] },
        { evidence: 'Builds and tests arguments fairly, including against his own view.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'scripture',
      name: 'Scripture',
      shortName: 'Scripture',
      tone: 'gold',
      scope: 'Reading the Bible accurately in context and genre, and applying it honestly.',
      unratedHint: 'Log 3 Scripture answers across 2+ days in Growth or reading replies.',
      grind: [
        'For each passage: what it says, what comes before/after, what it meant then, and what it asks today.',
        'Watch the genre — narrative, proverb, poetry, epistle, or prophecy.'
      ],
      framework: 'Inductive study (observation, interpretation, application), grammatical-historical reading, and Fee & Stuart genre awareness. Judged strictly on interpretive accuracy and honesty — never belief or devotion.',
      actionRules: [
        { label: 'Scripture unit or answer', xp: '+10 XP' },
        { label: 'Scripture note', xp: '+5 XP' },
        { label: 'Daily cap', xp: '40 XP / day' }
      ],
      guards: 'Piety or length is not evidence. Proof-texting and reversing context count against. Cassius reviews crossings into 71+.',
      bands: [
        { evidence: 'Quotes or names a verse without saying what it means.', milestones: [[1, 'Verse named'], [5, 'Retells a passage'], [10, 'Says what it means in general terms']] },
        { evidence: 'Retells accurately at surface level; misses genre cues.', milestones: [[15, 'Retells in context of the chapter'], [20, 'Notices who is speaking'], [25, 'Observes repeated words and context']] },
        { evidence: 'Says what it says and means, reading the unit in sequence.', milestones: [[30, 'What it says vs what it means'], [35, 'Notices genre'], [40, 'Reads in context: who, when, before and after']] },
        { evidence: 'Respects genre and setting; distinguishes meaning then and now.', milestones: [[45, 'Concrete application'], [50, 'Distinguishes meaning then and now'], [55, 'Connects passages']] },
        { evidence: 'Connects passages and books; holds tensions without flattening.', milestones: [[60, 'Traces a theme across books'], [65, 'Handles a hard passage carefully'], [70, 'Notes where faithful readers differ']] },
        { evidence: 'Handles tough interpretive questions humbly, weighing readings.', milestones: [[75, 'Weighs interpretations'], [80, 'Names textual limits'], [85, 'Applies with depth across books']] },
        { evidence: 'Interprets carefully across books with depth and honesty, no proof-texting.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'recall',
      name: 'Recall',
      shortName: 'Recall',
      tone: 'silver',
      scope: 'Remembering accurately after a delay, in your own words.',
      unratedHint: 'Complete 3 "Back again" recall answers across 2+ days from memory.',
      grind: [
        'Answer "Back again" prompts from memory before looking at notes.',
        'Explain an earlier lesson again a week later in one crisp paragraph.'
      ],
      framework: 'Retrieval practice and the spacing effect (Roediger & Karpicke, 2006; Cepeda et al., 2006). Delay since learning is part of the score.',
      actionRules: [
        { label: 'Recall answer', xp: '+10 XP' },
        { label: 'Daily cap', xp: '40 XP / day' }
      ],
      guards: 'Same-day recall counts less than delayed retrieval. A faded mark is evidence to refresh, not a penalty by itself.',
      bands: [
        { evidence: 'Can’t recall, or recalls only the topic name.', milestones: [[1, 'Topic recalled'], [5, 'One point recalled'], [10, 'One point after a few days']] },
        { evidence: 'Recalls one point.', milestones: [[15, 'Main points after a day or two'], [20, 'Main points after several days'], [25, 'Main points after a few days, in order']] },
        { evidence: 'Recalls the main points after a few days.', milestones: [[30, 'Own words'], [35, 'Accurate after a week'], [40, 'Accurate after a week or more']] },
        { evidence: 'Recalls accurately after a week or more, in own words.', milestones: [[45, 'Adds supporting detail'], [50, 'Uses the idea later'], [55, 'Recalls and uses it without being asked']] },
        { evidence: 'Recalls and uses the idea unprompted later.', milestones: [[60, 'Recalls across weeks'], [65, 'Links recalled ideas'], [70, 'Recalls across subjects']] },
        { evidence: 'Recalls across subjects and links them accurately.', milestones: [[75, 'Long gaps, still accurate'], [80, 'Recall used in new answers'], [85, 'Stable long-term recall']] },
        { evidence: 'Long-term recall that stays accurate and gets used.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'reflection',
      name: 'Reflection',
      shortName: 'Reflection',
      tone: 'silver',
      scope: 'Seeing honestly what worked and why, and changing the approach.',
      unratedHint: 'Save 3 weekly reviews or reflective answers to unlock your starting level.',
      grind: [
        'Weekly review: what worked, what slipped, why, and one concrete change.',
        'Next week, check honestly whether that change actually worked.'
      ],
      framework: 'Zimmerman’s self-regulated learning cycle (forethought, performance, self-reflection) and Argyris & Schön’s double-loop learning (fixing an action vs questioning the assumption behind it).',
      actionRules: [
        { label: 'Weekly review saved', xp: '+15 XP' },
        { label: 'Reflective answer', xp: '+10 XP' },
        { label: 'Daily cap', xp: '40 XP / day' }
      ],
      guards: 'Harshness is not honesty ("I’m lazy" is not a diagnosis). Specific causal diagnosis plus a testable change earns credit.',
      bands: [
        { evidence: 'Says good or bad with no detail.', milestones: [[1, 'A verdict'], [5, 'Names something that happened'], [10, 'Names what happened']] },
        { evidence: 'Names what happened.', milestones: [[15, 'Names what worked'], [20, 'Names what slipped'], [25, 'Names both']] },
        { evidence: 'Names what worked and what slipped.', milestones: [[30, 'Gives a reason'], [35, 'Names a real trigger'], [40, 'Says why, and picks one change']] },
        { evidence: 'Specific cause and one concrete change.', milestones: [[45, 'Change is specific'], [50, 'Checks whether last change worked'], [55, 'Checks and adjusts']] },
        { evidence: 'Checks prior change; questions the assumption behind repeated misses.', milestones: [[60, 'Notices a repeated pattern'], [65, 'Retires an approach that isn’t working'], [70, 'Sees patterns across weeks']] },
        { evidence: 'Sees patterns across weeks and adjusts the plan, not just effort.', milestones: [[75, 'Spots drift early'], [80, 'Calibrated about own blind spots'], [85, 'Adjusts systems']] },
        { evidence: 'Honest, specific self-assessment that reliably leads to better choices.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'follow-through',
      name: 'Follow-Through',
      shortName: 'Follow-Through',
      tone: 'bronze',
      scope: 'Closing what you planned on the days you engage — never streaks, never restart speed.',
      unratedHint: 'Needs 10+ engaged days across 3+ weeks to place honestly.',
      grind: [
        'Pick fewer, right-sized items that actually fit your workweek.',
        'Close the commitments you chose on the days you open Opus.'
      ],
      framework: 'Gollwitzer’s implementation intentions (cue and action plans) and Barkley’s framing of ADHD as a performance problem aided by externalized structure.',
      actionRules: [
        { label: 'Daily check item completed', xp: '+2 XP' },
        { label: 'Planned workout logged', xp: '+10 XP' },
        { label: 'Daily cap', xp: '40 XP / day' }
      ],
      guards: 'Days with no logs are unknown, not missed. Trivial checks added to inflate close rate don’t count. Restart speed is never judged. Placement requires 10+ engaged days across 3+ weeks.',
      bands: [
        { evidence: 'Starts things, rarely finishes planned items on engaged days.', milestones: [[1, 'Starts'], [5, 'Finishes an easy anchor'], [10, 'Finishes some planned items']] },
        { evidence: 'Finishes urgent or easy anchors; harder items drop.', milestones: [[15, 'Core daily items sometimes closed'], [20, 'Core items often closed'], [25, 'Core items usually closed on engaged days']] },
        { evidence: 'Usually finishes the core daily items on engaged days.', milestones: [[30, 'Plans ahead sometimes'], [35, 'Plans fit the work week'], [40, 'Keeps the plan on most engaged days']] },
        { evidence: 'Sizes plans realistically and finishes what was chosen.', milestones: [[45, 'Fewer over-planned days'], [50, 'Closes across more than one area'], [55, 'Reliable across areas on engaged weeks']] },
        { evidence: 'Reliable across competing areas on engaged weeks.', milestones: [[60, 'Balances areas'], [65, 'Shrinks scope early on hard weeks'], [70, 'Adjusts plans and still follows through']] },
        { evidence: 'Keeps long commitments moving without burnout.', milestones: [[75, 'Long commitments kept'], [80, 'Rest built in'], [85, 'Steady across seasons']] },
        { evidence: 'Word and plan match closely even under heavy load.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'strength',
      name: 'Strength',
      shortName: 'Strength',
      tone: 'iron',
      scope: 'Force across the main lifts relative to bodyweight, balanced across squat, hinge, push, and pull.',
      unratedHint: 'Log working sets with weight and reps on 3+ sessions across 2+ dates.',
      grind: [
        'Log working sets accurately with weight and reps across all four patterns.',
        'Progress gradually; note sloppy reps or deloads honestly.'
      ],
      framework: 'Bodyweight-relative strength standards (Symmetric Strength bands, aligned to the shared ladder), Epley estimated 1RM (already built into Opus), and NSCA progressive overload.',
      actionRules: [
        { label: 'Workout logged', xp: '+10 XP' },
        { label: 'Daily cap', xp: '40 XP / day' }
      ],
      guards: 'Only sets with weight and reps count. One lucky PR never moves the level alone. Bodyweight changes are accounted for; one strong lift can’t carry untrained patterns. Tagged illness or deloads excluded.',
      bands: [
        { evidence: 'Untrained range; first sessions, loads still settling.', milestones: [[1, 'First logged lifts'], [5, 'Main patterns logged'], [10, 'Baseline on main lifts']] },
        { evidence: 'Beginner range; steady logging of reps and load.', milestones: [[15, 'Regular progression'], [20, 'All four patterns trained'], [25, 'Beginner to novice range']] },
        { evidence: 'Around novice range on main lifts; reliable tracking.', milestones: [[30, 'Gains continue'], [35, 'Balanced patterns'], [40, 'Solid novice range across patterns']] },
        { evidence: 'Around intermediate on most main lifts, no neglected pattern.', milestones: [[45, 'Intermediate on some lifts'], [50, 'Intermediate on most'], [55, 'Intermediate across patterns']] },
        { evidence: 'Around proficient, strong relative to bodyweight, planned progressions.', milestones: [[60, 'Proficient on some lifts'], [65, 'Proficient on most'], [70, 'Proficient across patterns']] },
        { evidence: 'Advanced, balanced, sustained across months.', milestones: [[75, 'Advanced on some lifts'], [80, 'Advanced on most'], [85, 'Advanced and balanced']] },
        { evidence: 'Elite and above, balanced, sustained.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    }
  ];

  const LOCKED_SKILLS = [
    {
      id: 'cooking', name: 'Cooking', shortName: 'Cooking', tone: 'iron',
      unlockCapture: 'One line after cooking: dish, recipe or not, how it turned out.',
      scope: 'Technique, seasoning, timing, and cooking freely from staples.',
      framework: 'Dreyfus model (novices follow recipes step by step; experts adapt to ingredients and taste).',
      bands: [
        { evidence: 'Follows a recipe with help.', milestones: [[1, 'First cooked meal'], [10, 'Basic steps completed']] },
        { evidence: 'Follows recipes alone.', milestones: [[15, 'Solo recipe'], [25, 'Reliable repeats']] },
        { evidence: 'Basic knife, heat, and seasoning control.', milestones: [[30, 'Controlled heat'], [40, 'Solid everyday prep']] },
        { evidence: 'Adjusts seasoning by taste.', milestones: [[45, 'Tastes and adjusts'], [55, 'Balanced plates']] },
        { evidence: 'Cooks from staples without a recipe.', milestones: [[60, 'No-recipe staples'], [70, 'Timing lands hot together']] },
        { evidence: 'Builds new meals and fixes mistakes mid-cook.', milestones: [[75, 'Rescues leftovers'], [85, 'Improvises cleanly']] },
        { evidence: 'Cooks flexibly and well, and can teach it.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'archery', name: 'Archery', shortName: 'Archery', tone: 'iron',
      unlockCapture: 'One tap card after a session: distance, arrows, score or group size (photo optional).',
      scope: 'Recurve form first (stance, grip, anchor, release, follow-through), then tighter groups.',
      framework: 'World Archery 10-ring target scoring; form before score for beginners.',
      bands: [
        { evidence: 'Safe handling and basic stance.', milestones: [[1, 'Safe range setup'], [10, 'Basic stance']] },
        { evidence: 'Consistent stance and relaxed bow-hand grip.', milestones: [[15, 'Repeatable grip'], [25, 'Relaxed bow hand']] },
        { evidence: 'Repeatable anchor point.', milestones: [[30, 'Consistent anchor'], [40, 'Clean release']] },
        { evidence: 'Grouping arrows at short range.', milestones: [[45, 'Short-range groups'], [55, 'Repeatable shot cycle']] },
        { evidence: 'Tighter groups and repeatable shot process.', milestones: [[60, 'Tighter groups'], [70, 'Distance steps up']] },
        { evidence: 'Consistent scores at longer distances.', milestones: [[75, 'Longer range holds'], [85, 'Consistent scoring']] },
        { evidence: 'High scores under pressure.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'dog-training', name: 'Dog Training', shortName: 'Dog Training', tone: 'iron',
      unlockCapture: 'One tap card: cue, place, distraction level, successes out of tries.',
      scope: 'Building calm, reliable real-world cues and manners with Cooper.',
      framework: 'AKC Canine Good Citizen test items (friendly stranger, petting, loose-lead, crowd, sit/down stay, recall, dogs, distraction, separation).',
      bands: [
        { evidence: 'Knows a few basic cues.', milestones: [[1, 'First practice reps'], [10, 'Cue recognition']] },
        { evidence: 'Basic cues reliably at home.', milestones: [[15, 'Home cues'], [25, 'Calm focus indoors']] },
        { evidence: 'Sit, down, stay reliable at home.', milestones: [[30, 'Indoor stays'], [40, 'Short distraction holds']] },
        { evidence: 'Loose-lead walking.', milestones: [[45, 'Quiet-street leash'], [55, 'Consistent check-ins']] },
        { evidence: 'Reliable around distractions and other dogs.', milestones: [[60, 'Distraction holds'], [70, 'Calm past other dogs']] },
        { evidence: 'CGC-level manners in public.', milestones: [[75, 'Public reliability'], [85, 'CGC-level composure']] },
        { evidence: 'Reliable in hard situations; teaches new cues cleanly.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'painting', name: 'Painting', shortName: 'Painting', tone: 'iron',
      unlockCapture: 'One line plus optional photo: what you practiced (value, color, perspective).',
      scope: 'Landscape craft basics: value, edges, color mixing, perspective, composition.',
      framework: 'Dreyfus stages applied to foundational painting craft.',
      bands: [
        { evidence: 'First studies on paper or canvas.', milestones: [[1, 'First study'], [10, 'Regular brushwork']] },
        { evidence: 'Basic shapes and values.', milestones: [[15, 'Simple shapes'], [25, 'Light vs dark blocks']] },
        { evidence: 'Controlled values.', milestones: [[30, 'Value studies'], [40, 'Readable depth']] },
        { evidence: 'Color mixing that matches observation.', milestones: [[45, 'Accurate mixes'], [55, 'Edge control']] },
        { evidence: 'Perspective and composition planned.', milestones: [[60, 'Strong thumbnails'], [70, 'Clean perspective']] },
        { evidence: 'Mood and light handled on purpose.', milestones: [[75, 'Atmospheric depth'], [85, 'Cohesive light']] },
        { evidence: 'Finished landscapes with a personal style.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'boxing', name: 'Boxing', shortName: 'Boxing', tone: 'iron',
      unlockCapture: 'One line: rounds, drill focus, coach note if any.',
      scope: 'Fundamentals before combinations: stance, guard, footwork, jab, cross, defense.',
      framework: 'Coached or noted form progression from fundamentals to controlled sparring.',
      bands: [
        { evidence: 'Stance and guard.', milestones: [[1, 'First round'], [10, 'Balanced stance']] },
        { evidence: 'Jab and cross with form.', milestones: [[15, 'Clean jab'], [25, 'Straight cross']] },
        { evidence: 'Footwork and balance.', milestones: [[30, 'Clean movement'], [40, 'Weight transfer']] },
        { evidence: 'Basic defense (slip, parry, high guard).', milestones: [[45, 'Active guard'], [55, 'Defense after punching']] },
        { evidence: 'Combinations with defense.', milestones: [[60, 'Clean combos'], [70, 'Controlled exits']] },
        { evidence: 'Coached sparring basics.', milestones: [[75, 'Light sparring calm'], [85, 'Reads timing']] },
        { evidence: 'Skilled, controlled boxing.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    },
    {
      id: 'conditioning', name: 'Conditioning', shortName: 'Conditioning', tone: 'iron',
      unlockCapture: 'One line or one tap: time, distance, or effort.',
      scope: 'Aerobic base built through steady, sustainable work — never judged from gaps.',
      framework: 'Consistent aerobic base progression tracked by time, distance, or perceived effort.',
      bands: [
        { evidence: 'First sessions started.', milestones: [[1, 'First session'], [10, 'Easy pacing learned']] },
        { evidence: 'Short sessions done regularly.', milestones: [[15, 'Repeatable week'], [25, 'Consistent easy base']] },
        { evidence: 'Steady easy sessions.', milestones: [[30, 'Longer easy time'], [40, 'Comfortable recovery']] },
        { evidence: 'Longer or faster at the same effort.', milestones: [[45, 'Pace holds steady'], [55, 'Clear base gain']] },
        { evidence: 'Planned mix of easy and hard work.', milestones: [[60, 'Polarized week'], [70, 'Repeatable intervals']] },
        { evidence: 'Strong sustained capacity.', milestones: [[75, 'Long efforts hold'], [85, 'Fast recovery']] },
        { evidence: 'High, sustained conditioning.', milestones: [[92, 'Halfway to Max'], [99, 'Maxed']] }
      ]
    }
  ];

  const ALL_SKILLS = CORE_SKILLS.concat(LOCKED_SKILLS);
  const byId = id => ALL_SKILLS.find(s => s.id === id) || null;

  /* ---------- Pending action XP (computed on device from logs since skills.updated) ---------- */
  function addDailyCapped(map, skillId, date, amount, bypassCap) {
    if (!amount || amount <= 0 || !date) return 0;
    const slot = (map[skillId] = map[skillId] || { total: 0, byDate: {}, entries: [] });
    if (bypassCap) {
      slot.total += amount;
      return amount;
    }
    const used = slot.byDate[date] || 0;
    const room = Math.max(0, DAILY_CAP - used);
    const give = Math.min(amount, room);
    if (give > 0) {
      slot.byDate[date] = used + give;
      slot.total += give;
    }
    return give;
  }

  function classifyWritingSkill(w) {
    const k = String(w.kind || '').toLowerCase();
    const text = String((w.prompt || '') + ' ' + (w.unit || '') + ' ' + (w.on || '')).toLowerCase();
    if (k === 'teachback' || k === 'piece') return { primary: 'explaining', xp: 15 };
    if (k === 'recall') return { primary: 'recall', xp: 10, secondary: 'explaining', secondaryXp: 5 };
    if (k === 'reading') return { primary: 'reading', xp: 10 };
    if (k === 'reply') {
      if (/scripture|mark|proverb|gospel|bible|psalm|epistle/.test(text)) return { primary: 'scripture', xp: 5 };
      return { primary: 'writing', xp: 5 };
    }
    if (k === 'workshop' || k === 'walk') return { primary: 'reflection', xp: 10 };
    if (/scripture|mark|proverb|gospel|bible/.test(text)) return { primary: 'scripture', xp: 10 };
    if (/debate|case|trial|logic|science|argument/.test(text)) return { primary: 'reasoning', xp: 10 };
    return { primary: 'writing', xp: 10 };
  }

  const SKILL_TZ = 'America/New_York';
  function dateKeyInTz(ms, tz) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: tz || SKILL_TZ,
        year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date(ms));
      const get = t => (parts.find(p => p.type === t) || {}).value || '';
      const y = get('year'), m = get('month'), d = get('day');
      if (y && m && d) return y + '-' + m + '-' + d;
    } catch (e) {}
    return new Date(ms).toISOString().slice(0, 10);
  }

  function afterCutoffOf(doc) {
    const raw = doc && typeof doc.updated === 'string' ? doc.updated.trim() : '';
    if (!raw) return dt => typeof dt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dt.slice(0, 10));
    const hasTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(raw);
    const cutoffMs = hasTime ? Date.parse(raw) : NaN;
    // Compare untimestamped local dates (U.key() in America/New_York) against the cutoff date in America/New_York
    const datePart = (hasTime && isFinite(cutoffMs)) ? dateKeyInTz(cutoffMs, SKILL_TZ) : raw.slice(0, 10);
    return (dt, ts) => {
      if (typeof dt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dt.slice(0, 10))) return false;
      const d = dt.slice(0, 10);
      if (hasTime && isFinite(cutoffMs)) {
        if (ts) {
          const entryMs = Date.parse(ts);
          if (isFinite(entryMs)) return entryMs > cutoffMs;
        }
        return d > datePart;
      }
      return d > datePart;
    };
  }

  function computePendingActionXp(data, skillsDoc) {
    const d = data || {};
    const doc = validSkillsDoc(skillsDoc);
    const afterCutoff = afterCutoffOf(doc);
    const out = {};
    const seen = new Set();
    const once = key => { if (seen.has(key)) return false; seen.add(key); return true; };

    // Writing entries (deduplicated per kind/date/unit/on; uses creation `at`, never `editedAt`)
    (Array.isArray(d.writing) ? d.writing : []).forEach(w => {
      if (!w || !w.date || !afterCutoff(w.date, w.at || w.saved)) return;
      const key = 'w:' + (w.id || (w.date + ':' + (w.kind || '') + ':' + (w.unit || w.on || '')));
      if (!once(key)) return;
      const c = classifyWritingSkill(w);
      addDailyCapped(out, c.primary, w.date, c.xp, false);
      if (c.secondary) addDailyCapped(out, c.secondary, w.date, c.secondaryXp, false);
    });

    // Reading sessions (+1/page max 15/day) and book finished (+25, within 40/day cap)
    const readPagesByDay = {};
    (Array.isArray(d.reading) ? d.reading : []).forEach(r => {
      if (!r || !r.id) return;
      const sessions = Array.isArray(r.sessions) ? r.sessions : [];
      sessions.forEach(s => {
        if (!s || !s.date || !afterCutoff(s.date, s.at)) return;
        const p = Math.max(0, Math.round(Number(s.pages) || 0));
        if (!p) return;
        const sk = 'rs:' + r.id + ':' + s.date + ':' + (s.fromPage || '') + ':' + (s.toPage || '');
        if (!once(sk)) return;
        const used = readPagesByDay[s.date] || 0;
        const give = Math.min(p, Math.max(0, 15 - used));
        if (give > 0) {
          readPagesByDay[s.date] = used + give;
          addDailyCapped(out, 'reading', s.date, give, false);
        }
      });
      if (r.done) {
        const lastSess = sessions.length ? sessions[sessions.length - 1] : null;
        const finDate = r.doneDate || r.date || (lastSess && lastSess.date) || null;
        const finAt = r.doneAt || (!r.doneDate ? (r.at || (lastSess && lastSess.at)) : null) || null;
        if (finDate && afterCutoff(finDate, finAt) && once('rf:' + r.id)) {
          addDailyCapped(out, 'reading', finDate, 25, false);
        }
      }
    });

    // Commonplace kept lines with own note (+5 Reading)
    (Array.isArray(d.kept) ? d.kept : []).forEach(k => {
      if (!k || !k.date || !afterCutoff(k.date, k.at)) return;
      if (!k.note || !String(k.note).trim()) return;
      if (!once('k:' + (k.id || k.date + ':' + String(k.text || '').slice(0, 24)))) return;
      addDailyCapped(out, 'reading', k.date, 5, false);
    });

    // Weekly reviews (+15 Reflection)
    (Array.isArray(d.reviews) ? d.reviews : []).forEach(rv => {
      const ts = rv && (rv.saved || rv.at);
      const tsMs = ts ? Date.parse(ts) : NaN;
      const dt = rv && (rv.date || (isFinite(tsMs) ? dateKeyInTz(tsMs, SKILL_TZ) : (rv.saved ? String(rv.saved).slice(0, 10) : rv.weekOf)));
      if (!rv || !dt || !afterCutoff(dt, ts)) return;
      if (!once('rv:' + (rv.weekOf || dt))) return;
      addDailyCapped(out, 'reflection', dt, 15, false);
    });

    // Daily checks (+2 Follow-Through; uses per-check timestamp in checkAt when present)
    if (d.checks && typeof d.checks === 'object') {
      const checkAt = d.checkAt && typeof d.checkAt === 'object' ? d.checkAt : {};
      Object.keys(d.checks).forEach(dt => {
        const list = Array.isArray(d.checks[dt]) ? d.checks[dt] : [];
        const tsMap = checkAt[dt] && typeof checkAt[dt] === 'object' ? checkAt[dt] : {};
        list.forEach(id => {
          const ts = tsMap[id] || null;
          if (!afterCutoff(dt, ts)) return;
          if (!once('ck:' + dt + ':' + id)) return;
          addDailyCapped(out, 'follow-through', dt, 2, false);
        });
      });
    }

    // Workouts (+10 Strength, +10 Follow-Through for planned workout; excludes custom workout === 'free')
    (Array.isArray(d.workouts) ? d.workouts : []).forEach(wk => {
      if (!wk || !wk.date || !afterCutoff(wk.date, wk.finished || wk.at || wk.started)) return;
      if (!once('wk:' + (wk.id || wk.date + ':' + (wk.name || '')))) return;
      addDailyCapped(out, 'strength', wk.date, 10, false);
      const isCustom = !wk.workout || wk.workout === 'free' || wk.workout === 'custom' || (Opus.training && Opus.training.isCustom && Opus.training.isCustom(wk));
      if (!isCustom) addDailyCapped(out, 'follow-through', wk.date, 10, false);
    });

    // Locked hobbies (+5 + floor(minutes/5), max 15 per session)
    const hobbyMap = {
      'cooking': 'cooking',
      'recurve-bow': 'archery',
      'archery': 'archery',
      'training-cooper': 'dog-training',
      'dog-training': 'dog-training',
      'painting': 'painting',
      'boxing': 'boxing',
      'conditioning': 'conditioning'
    };
    (Array.isArray(d.pursuits) ? d.pursuits : []).forEach(hb => {
      if (!hb || !hb.id) return;
      const skillId = hobbyMap[hb.id];
      if (!skillId) return;
      (Array.isArray(hb.sessions) ? hb.sessions : []).forEach(s => {
        if (!s || !s.date || !afterCutoff(s.date, s.at)) return;
        if (!once('hb:' + hb.id + ':' + (s.id || s.date + ':' + (s.note || '').slice(0, 16)))) return;
        const mins = Math.max(0, Math.round(Number(s.minutes) || 0));
        const amt = Math.min(15, 5 + Math.floor(mins / 5));
        addDailyCapped(out, skillId, s.date, amt, false);
      });
    });

    const totals = {};
    Object.keys(out).forEach(k => { totals[k] = out[k].total; });
    return totals;
  }

  /* ---------- Disputes (saved via existing remember list so logs.json schema stays untouched) ---------- */
  function disputesForSkill(data, skillsDoc, skillId) {
    const out = [];
    const fromDoc = skillsDoc && Array.isArray(skillsDoc.disputes) ? skillsDoc.disputes : [];
    fromDoc.forEach(dp => {
      if (!dp) return;
      if (!dp.skillId || dp.skillId === skillId) out.push({ id: dp.id || '', historyId: dp.historyId || '', date: dp.date || '', note: dp.note || '', result: dp.result || 'Pending review', source: 'skills' });
    });
    const rem = data && Array.isArray(data.remember) ? data.remember : [];
    rem.forEach(r => {
      if (!r || r.tag !== DISPUTE_TAG) return;
      if (r.skillId === skillId || String(r.text || '').toLowerCase().startsWith('skill dispute [' + skillId + ']')) {
        out.push({ id: r.id, historyId: r.historyId || '', date: r.date || '', note: r.note || r.text || '', result: 'Sent for next review', source: 'local' });
      }
    });
    return out;
  }

  function fileDispute(opts) {
    opts = opts || {};
    const Store = Opus.store, U = Opus.util;
    if (!Store || !Store.data) return null;
    const skill = byId(opts.skillId);
    const label = skill ? skill.name : String(opts.skillId || 'Skill');
    const date = U ? U.key() : new Date().toISOString().slice(0, 10);
    const refPart = opts.historyId ? ' (' + opts.historyId + ')' : opts.level != null ? ' (Lv ' + opts.level + ')' : '';
    const note = String(opts.note || '').trim();
    const rec = {
      id: 'dispute-' + (opts.skillId || 'skill') + '-' + Date.now().toString(36),
      text: 'Skill dispute [' + (opts.skillId || '') + '] ' + label + refPart + (note ? ': ' + note : ': Requested re-review'),
      skillId: opts.skillId || '',
      historyId: opts.historyId || '',
      note: note || 'Requested re-review of this rating.',
      date,
      time: null,
      yearly: false,
      tag: DISPUTE_TAG,
      pinned: false,
      at: new Date().toISOString()
    };
    Store.data.remember = Array.isArray(Store.data.remember) ? Store.data.remember.concat([rec]) : [rec];
    Store.save(true);
    return rec;
  }

  /* ---------- View-model helpers (strict: NO made-up levels when skills.json missing or malformed) ---------- */
  function validSkillsDoc(doc) {
    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return null;
    if (!doc.skills || typeof doc.skills !== 'object' || Array.isArray(doc.skills)) return null;
    if (doc.format && doc.format !== 'opus-skills') return null;
    return doc;
  }

  function skillViewState(def, skillsDoc, pendingMap, data) {
    const doc = validSkillsDoc(skillsDoc);
    const entry = doc && doc.skills[def.id] && typeof doc.skills[def.id] === 'object' ? doc.skills[def.id] : null;
    const pendingXp = (pendingMap && pendingMap[def.id]) || 0;
    const isLocked = LOCKED_SKILLS.some(s => s.id === def.id);
    const rated = !!(entry && entry.status === 'rated' && entry.judgedLevel != null);
    const storedXp = rated ? Math.max(0, Math.round(Number(entry.storedXp) || 0)) : 0;
    const bankedXp = entry ? Math.max(0, Math.round(Number(entry.bankedXp) || 0)) : 0;
    const judgedLevel = rated ? clampLevel(entry.judgedLevel) : null;
    const prog = rated ? progressFor(storedXp, false) : null;
    const rawHist = entry && Array.isArray(entry.history) ? entry.history : [];
    const history = rawHist
      .map((item, idx) => ({ item, idx }))
      .filter(x => x.item && typeof x.item === 'object')
      .sort((a, b) => {
        const da = String(a.item.date || '');
        const db = String(b.item.date || '');
        if (da !== db) return db.localeCompare(da);
        return b.idx - a.idx;
      })
      .map(x => x.item);
    const latestReview = history.find(h => h && (h.type === 'review' || h.type === 'placement')) || null;
    const summaryWeek = doc && doc.summary && doc.summary.weekOf ? doc.summary.weekOf : null;

    let movedDir = null;
    if (latestReview && latestReview.type === 'review' && latestReview.levelBefore != null && latestReview.levelAfter != null) {
      const recent = !summaryWeek || (latestReview.date && latestReview.date >= summaryWeek);
      if (recent) {
        if (latestReview.levelAfter > latestReview.levelBefore) movedDir = 'up';
        else if (latestReview.levelAfter < latestReview.levelBefore) movedDir = 'down';
      }
    }

    return {
      def,
      isLocked,
      rated,
      status: rated ? 'rated' : (isLocked ? 'locked' : 'unrated'),
      storedXp,
      bankedXp,
      pendingXp,
      judgedLevel,
      level: prog ? prog.level : null,
      tier: prog ? prog.tier : null,
      band: prog ? prog.band : null,
      prevXp: prog ? prog.prevXp : 0,
      nextXp: prog ? prog.nextXp : RS_XP[2],
      remaining: prog ? prog.remaining : 0,
      pct: prog ? prog.pct : 0,
      reviewNetXp: entry ? Math.round(Number(entry.reviewNetXp) || 0) : 0,
      placedOn: entry && entry.placedOn ? entry.placedOn : null,
      history,
      latestReview,
      movedDir,
      disputes: disputesForSkill(data, doc, def.id)
    };
  }

  function totalSummary(skillsDoc, pendingMap) {
    const doc = validSkillsDoc(skillsDoc);
    const coreIds = new Set(CORE_SKILLS.map(s => s.id));
    let ratedCount = 0; // core skills only (so eyebrow never reads "10 of 9")
    let ratedAny = 0;
    let totalXp = 0;
    let sumLevels = 0;
    let pendingTotal = 0;

    ALL_SKILLS.forEach(def => {
      pendingTotal += (pendingMap && pendingMap[def.id]) || 0;
      const entry = doc && doc.skills[def.id];
      if (entry && entry.status === 'rated' && entry.judgedLevel != null) {
        const xp = Math.max(0, Math.round(Number(entry.storedXp) || 0));
        ratedAny++;
        if (coreIds.has(def.id)) ratedCount++;
        totalXp += xp;
        sumLevels += levelForXp(xp);
      }
    });

    if (ratedAny === 0) {
      return {
        ratedCount: 0,
        ratedExtraCount: 0,
        coreCount: CORE_COUNT,
        totalXp: 0,
        sumLevels: 0,
        sumMax: CORE_COUNT * MAX_LEVEL,
        level: null,
        tier: null,
        prevXp: 0,
        nextXp: totalXpForLevel(2),
        remaining: totalXpForLevel(2),
        pct: 0,
        maxXp: TOTAL_MAX_XP,
        pendingTotal,
        updated: doc && typeof doc.updated === 'string' ? doc.updated : null,
        summary: doc && doc.summary && typeof doc.summary === 'object' ? doc.summary : null
      };
    }

    const prog = progressFor(totalXp, true);
    return {
      ratedCount,
      ratedExtraCount: ratedAny - ratedCount,
      coreCount: CORE_COUNT,
      totalXp,
      sumLevels,
      sumMax: CORE_COUNT * MAX_LEVEL,
      level: prog.level,
      tier: prog.tier,
      prevXp: prog.prevXp,
      nextXp: prog.nextXp,
      remaining: prog.remaining,
      pct: prog.pct,
      maxXp: TOTAL_MAX_XP,
      pendingTotal,
      updated: doc && typeof doc.updated === 'string' ? doc.updated : null,
      summary: doc && doc.summary && typeof doc.summary === 'object' ? doc.summary : null
    };
  }

  function fmtXp(n) {
    const v = Math.round(Number(n) || 0);
    if (v < 0) return '−' + Math.abs(v).toLocaleString('en-US');
    return v.toLocaleString('en-US');
  }
  function fmtSignedXp(n) {
    const v = Math.round(Number(n) || 0);
    if (v > 0) return '+' + v.toLocaleString('en-US');
    if (v < 0) return '−' + Math.abs(v).toLocaleString('en-US');
    return '0';
  }

  Opus.skills = {
    RS_XP,
    MAX_LEVEL,
    CORE_COUNT,
    TOTAL_MAX_XP,
    DAILY_CAP,
    DISPUTE_TAG,
    BANDS,
    CORE_SKILLS,
    LOCKED_SKILLS,
    ALL_SKILLS,
    byId,
    validSkillsDoc,
    xpForLevel,
    totalXpForLevel,
    levelForXp,
    totalLevelForXp,
    bandForLevel,
    tierForLevel,
    ceilingXp,
    applyXpDelta,
    applyActionXp,
    applyReviewXp,
    progressFor,
    computePendingActionXp,
    disputesForSkill,
    fileDispute,
    skillViewState,
    totalSummary,
    fmtXp,
    fmtSignedXp
  };
})();
