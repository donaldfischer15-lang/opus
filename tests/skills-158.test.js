'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness');

function makeSkillsEnv() {
  return loadOpus(['js/core.js', 'js/skills.js', 'js/ui.js', 'js/tabs/skills.js']);
}

function rsFormula(lvl) {
  let pts = 0;
  for (let l = 1; l < lvl; l++) pts += Math.floor(l + 300 * Math.pow(2, l / 7));
  return Math.floor(pts / 4);
}

test('RS XP table matches exact RuneScape formula for every level 1..99', () => {
  const { Opus } = makeSkillsEnv();
  const SK = Opus.skills;
  assert.equal(SK.RS_XP.length, 100);
  for (let l = 1; l <= 99; l++) {
    assert.equal(SK.xpForLevel(l), rsFormula(l), 'Mismatch at level ' + l);
  }
  assert.equal(SK.xpForLevel(1), 0);
  assert.equal(SK.xpForLevel(2), 83);
  assert.equal(SK.xpForLevel(50), 101333);
  assert.equal(SK.xpForLevel(92), 6517253);
  assert.equal(SK.xpForLevel(99), 13034431);
  assert.ok(Math.abs(SK.xpForLevel(92) / SK.xpForLevel(99) - 0.5) < 0.0001);
});

test('Skill roster has 9 core skills (no Money Sense) and 6 locked skills, each with an SVG icon', () => {
  const { Opus } = makeSkillsEnv();
  const SK = Opus.skills;
  assert.deepEqual(
    Array.from(SK.CORE_SKILLS.map(s => s.id)),
    ['writing', 'reading', 'explaining', 'reasoning', 'scripture', 'recall', 'reflection', 'follow-through', 'strength']
  );
  assert.equal(SK.byId('money-sense'), null);
  assert.equal(SK.byId('money'), null);
  assert.deepEqual(
    Array.from(SK.LOCKED_SKILLS.map(s => s.id)),
    ['cooking', 'archery', 'dog-training', 'painting', 'boxing', 'conditioning']
  );
  for (const s of SK.ALL_SKILLS) {
    assert.ok(Opus.skillsUI.ICONS[s.id], 'Missing icon for ' + s.id);
    assert.equal(s.bands.length, 7, 'Expected 7 bands for ' + s.id);
  }
});

test('levelForXp and applyXpDelta floor safely at 0 XP / level 1 and cap at 99', () => {
  const { Opus } = makeSkillsEnv();
  const SK = Opus.skills;
  assert.equal(SK.levelForXp(-5000), 1);
  assert.equal(SK.levelForXp(0), 1);
  assert.equal(SK.levelForXp(82), 1);
  assert.equal(SK.levelForXp(83), 2);
  assert.equal(SK.levelForXp(13034431), 99);
  assert.equal(SK.levelForXp(99999999), 99);
  assert.equal(SK.applyXpDelta(500, -900), 0);
  assert.equal(SK.applyXpDelta(1000, -250), 750);
  assert.equal(SK.applyXpDelta(1000, 500), 1500);
});

test('One-level action-XP ceiling and banked XP release behave strictly per R3 spec', () => {
  const { Opus } = makeSkillsEnv();
  const SK = Opus.skills;

  // Unrated keeps all action XP banked without assigning a level
  const u = SK.applyActionXp({ storedXp: 0, bankedXp: 0, judgedLevel: null }, 35);
  assert.equal(u.storedXp, 0);
  assert.equal(u.bankedXp, 35);
  assert.equal(u.level, null);

  // Judged at 10 -> ceiling is top of level 11 = RS_XP[12] - 1 (1583)
  assert.equal(SK.ceilingXp(10), SK.xpForLevel(12) - 1);
  const a1 = SK.applyActionXp({ storedXp: SK.xpForLevel(10), bankedXp: 0, judgedLevel: 10 }, 500);
  assert.equal(a1.storedXp, SK.xpForLevel(12) - 1);
  assert.equal(a1.level, 11);
  assert.equal(a1.bankedXp, 500 - ((SK.xpForLevel(12) - 1) - SK.xpForLevel(10)));
  assert.equal(a1.capped, true);

  // Further action XP while at ceiling banks entirely
  const a2 = SK.applyActionXp({ storedXp: a1.storedXp, bankedXp: a1.bankedXp, judgedLevel: 10 }, 40);
  assert.equal(a2.storedXp, a1.storedXp);
  assert.equal(a2.bankedXp, a1.bankedXp + 40);

  // Hold (same judged level) never removes earned action XP
  const hold = SK.applyReviewXp({ storedXp: a2.storedXp, bankedXp: a2.bankedXp, judgedLevel: 10, reviewNetXp: 0 }, 10);
  assert.equal(hold.storedXp, a2.storedXp);
  assert.equal(hold.reviewDelta, 0);

  // Raising judged level to 12 releases banked XP up to top of 13 (RS_XP[14] - 1)
  const up = SK.applyReviewXp({ storedXp: a2.storedXp, bankedXp: a2.bankedXp, judgedLevel: 10, reviewNetXp: 0 }, 12);
  assert.equal(up.judgedLevel, 12);
  assert.ok(up.storedXp >= SK.xpForLevel(12));
  assert.ok(up.storedXp <= SK.ceilingXp(12));
  assert.ok(up.released > 0);
  assert.ok(up.reviewDelta > 0);

  // Drop lowers XP into new judged level range and tracks negative reviewNetXp
  const drop = SK.applyReviewXp({ storedXp: SK.xpForLevel(48), bankedXp: 0, judgedLevel: 48, reviewNetXp: 0 }, 45);
  assert.equal(drop.storedXp, SK.xpForLevel(45));
  assert.equal(drop.level, 45);
  assert.equal(drop.reviewDelta, SK.xpForLevel(45) - SK.xpForLevel(48));
  assert.ok(drop.reviewDelta < 0);
  assert.equal(drop.reviewNetXp, drop.reviewDelta);

  // Drop down to 1 floors stored XP at 0
  const floor = SK.applyReviewXp({ storedXp: 500, bankedXp: 0, judgedLevel: 5, reviewNetXp: 0 }, 1);
  assert.equal(floor.storedXp, 0);
  assert.equal(floor.level, 1);
});

test('Total level uses 9x the RuneScape table and tiers match R3 names', () => {
  const { Opus } = makeSkillsEnv();
  const SK = Opus.skills;
  assert.equal(SK.CORE_COUNT, 9);
  assert.equal(SK.TOTAL_MAX_XP, 9 * 13034431);
  assert.equal(SK.TOTAL_MAX_XP, 117309879);
  assert.equal(SK.totalXpForLevel(92), 9 * 6517253);
  assert.equal(SK.totalLevelForXp(0), 1);
  assert.equal(SK.totalLevelForXp(9 * 83 - 1), 1);
  assert.equal(SK.totalLevelForXp(9 * 83), 2);
  assert.equal(SK.totalLevelForXp(9 * 6517253), 92);
  assert.equal(SK.totalLevelForXp(9 * 13034431), 99);

  assert.equal(SK.tierForLevel(1), 'Novice');
  assert.equal(SK.tierForLevel(10), 'Novice');
  assert.equal(SK.tierForLevel(11), 'Apprentice');
  assert.equal(SK.tierForLevel(25), 'Apprentice');
  assert.equal(SK.tierForLevel(26), 'Journeyman');
  assert.equal(SK.tierForLevel(40), 'Journeyman');
  assert.equal(SK.tierForLevel(41), 'Adept');
  assert.equal(SK.tierForLevel(55), 'Adept');
  assert.equal(SK.tierForLevel(56), 'Expert');
  assert.equal(SK.tierForLevel(70), 'Expert');
  assert.equal(SK.tierForLevel(71), 'Master');
  assert.equal(SK.tierForLevel(85), 'Master');
  assert.equal(SK.tierForLevel(86), 'Grandmaster');
  assert.equal(SK.tierForLevel(91), 'Grandmaster');
  assert.equal(SK.tierForLevel(92), 'Halfway to Max');
  assert.equal(SK.tierForLevel(98), 'Halfway to Max');
  assert.equal(SK.tierForLevel(99), 'Maxed');

  // With no skills.json, never invent levels
  const emptyTot = SK.totalSummary(null, {});
  assert.equal(emptyTot.ratedCount, 0);
  assert.equal(emptyTot.level, null);
  assert.equal(emptyTot.totalXp, 0);
  assert.equal(emptyTot.sumMax, 891);
  for (const def of SK.CORE_SKILLS) {
    const vm = SK.skillViewState(def, null, {}, {});
    assert.equal(vm.rated, false);
    assert.equal(vm.level, null);
  }

  // With 2 rated skills (Lv 40 + Lv 20), Total XP Level uses 9x denominator
  const doc = {
    version: 1,
    updated: '2027-01-01',
    skills: {
      writing: { status: 'rated', storedXp: SK.xpForLevel(40), judgedLevel: 40 },
      strength: { status: 'rated', storedXp: SK.xpForLevel(20), judgedLevel: 20 }
    }
  };
  const tot = SK.totalSummary(doc, {});
  assert.equal(tot.ratedCount, 2);
  assert.equal(tot.sumLevels, 60);
  assert.equal(tot.totalXp, SK.xpForLevel(40) + SK.xpForLevel(20));
  assert.equal(tot.level, SK.totalLevelForXp(tot.totalXp));
});

test('Pending action XP respects cutoff, daily cap 40 (incl. book finish), real reading fields, timestamp cutoff, and excludes free workouts', () => {
  const { Opus } = makeSkillsEnv();
  const SK = Opus.skills;
  const data = {
    writing: [
      { id: 'old', date: '2026-12-31', text: 'Old entry', kind: 'lesson' },
      { id: 'w1', date: '2027-01-02', text: 'One', kind: 'lesson' },
      { id: 'w2', date: '2027-01-02', text: 'Two', kind: 'lesson' },
      { id: 'w3', date: '2027-01-02', text: 'Three', kind: 'lesson' },
      { id: 'w4', date: '2027-01-02', text: 'Four', kind: 'lesson' },
      { id: 'w5', date: '2027-01-02', text: 'Five', kind: 'lesson' }, // capped at 40
      { id: 't1', date: '2027-01-02', text: 'Teach', kind: 'teachback' }
    ],
    reading: [
      // Real pursuits.js record shape: done + date (no doneDate)
      { id: 'mark', done: true, date: '2027-01-02', sessions: [{ date: '2027-01-02', pages: 30, fromPage: 1, toPage: 30 }] },
      // Finished book alone on a separate day gives +25
      { id: 'proverbs', done: true, date: '2027-01-03', sessions: [] }
    ],
    kept: [
      { id: 'k1', date: '2027-01-02', text: 'Bare quote' },
      { id: 'k2', date: '2027-01-02', text: 'Noted quote', note: 'Changed how I think about anger.' }
    ],
    workouts: [
      { id: 'wk1', date: '2027-01-02', workout: 'upper-a', name: 'Upper A' },
      { id: 'wk2', date: '2027-01-03', workout: 'free', name: 'Custom arms' }
    ],
    pursuits: [
      { id: 'recurve-bow', sessions: [{ id: 's1', date: '2027-01-02', minutes: 60, note: 'Anchor work' }] }
    ]
  };
  const pending = SK.computePendingActionXp(data, { updated: '2027-01-01', skills: {} });
  assert.equal(pending.writing, 40);
  assert.equal(pending.explaining, 15);
  // Day 2: min(40, 15 pages + 5 noted quote + 25 book finish) = 40; Day 3: +25 finished book = 65 total
  assert.equal(pending.reading, 40 + 25);
  assert.equal(pending.strength, 20); // both planned and free workouts count for Strength
  assert.equal(pending['follow-through'], 10); // only planned workout; workout === 'free' excluded
  assert.equal(pending.archery, 15); // capped at 15/session

  // Same-day ISO timestamp cutoff includes entries after updated time and excludes earlier/un-timestamped ones
  const tsData = {
    writing: [
      { id: 'before', date: '2027-01-02', at: '2027-01-02T09:00:00Z', kind: 'lesson', text: 'Earlier' },
      { id: 'after', date: '2027-01-02', at: '2027-01-02T18:30:00Z', kind: 'lesson', text: 'Later' },
      { id: 'nots', date: '2027-01-02', kind: 'lesson', text: 'No timestamp' }
    ]
  };
  const tsPending = SK.computePendingActionXp(tsData, { updated: '2027-01-02T14:00:00Z', skills: {} });
  assert.equal(tsPending.writing, 10);
});

test('Malformed cached skills doc is rejected cleanly and core ratedCount excludes promoted locked skills', () => {
  const { Opus } = makeSkillsEnv();
  const SK = Opus.skills;
  for (const bad of ['corrupt', 42, [], {}, { format: 'wrong', skills: {} }, { skills: [] }]) {
    assert.equal(SK.validSkillsDoc(bad), null);
    const t = SK.totalSummary(bad, {});
    assert.equal(t.updated, null);
    assert.equal(t.level, null);
    assert.equal(t.ratedCount, 0);
  }
  const withPromoted = {
    format: 'opus-skills',
    updated: '2027-01-01',
    skills: {
      writing: { status: 'rated', storedXp: SK.xpForLevel(30), judgedLevel: 30 },
      cooking: { status: 'rated', storedXp: SK.xpForLevel(20), judgedLevel: 20 }
    }
  };
  const tot = SK.totalSummary(withPromoted, {});
  assert.equal(tot.ratedCount, 1); // core skills only, never 2 of 9
  assert.equal(tot.ratedExtraCount, 1);
  assert.equal(tot.totalXp, SK.xpForLevel(30) + SK.xpForLevel(20));
  assert.equal(tot.sumLevels, 50);
});

test('Disputes save to Store.data.remember, appear in disputesForSkill, and stay hidden in Memory views', () => {
  const { Opus } = loadOpus(['js/core.js', 'js/skills.js', 'js/ui.js', 'js/memory.js', 'js/tabs/skills.js']);
  const SK = Opus.skills;
  Opus.store.data.skills = { version: 1, updated: '2027-01-01', skills: { writing: { status: 'rated', storedXp: SK.xpForLevel(25), judgedLevel: 25 } } };
  Opus.store.data.remember.push({ id: 'note-1', text: 'Dentist appointment', date: '2027-01-03', tag: 'Plan', at: new Date().toISOString() });
  const rec = SK.fileDispute({ skillId: 'writing', historyId: 'h1', level: 25, note: 'Prompt was dictated.' });
  assert.ok(rec);
  assert.equal(rec.tag, 'Skill dispute');
  assert.equal(Opus.store.data.remember.length, 2); // dispute preserved in remember, not deleted
  const found = SK.disputesForSkill(Opus.store.data, Opus.store.data.skills, 'writing');
  assert.equal(found.length, 1);
  assert.equal(found[0].source, 'local');
  assert.equal(Opus.store.data.skills.disputes, undefined);
  // Hidden from Memory search and upcoming calendar
  assert.equal(Opus.memory.search('dispute').length, 0);
  assert.equal(Opus.memory.search('dentist').length, 1);
  const cal = Opus.memory.upcoming(Opus.util.parseKey('2027-01-01'), 30);
  assert.equal(cal.some(x => x.tag === 'Skill dispute'), false);
  assert.equal(cal.some(x => x.title === 'Dentist appointment'), true);

  // History sorts newest-first regardless of input array order
  const doc = {
    version: 1,
    updated: '2026-12-28',
    skills: {
      writing: {
        status: 'rated', storedXp: SK.xpForLevel(38), judgedLevel: 37,
        history: [
          { id: 'newest', date: '2026-12-28', type: 'review', xp: 100, levelBefore: 36, levelAfter: 37, reason: 'Newest reason' },
          { id: 'oldest', date: '2026-12-10', type: 'placement', xp: 500, levelBefore: null, levelAfter: 36, reason: 'Initial placement' }
        ]
      }
    }
  };
  const vm = SK.skillViewState(SK.byId('writing'), doc, {}, {});
  assert.equal(vm.latestReview.id, 'newest');
  assert.equal(vm.latestReview.reason, 'Newest reason');
});

test('Tab remap removes money, migrates home -> pursuits, appends skills, and clears money from hidden', () => {
  const { Opus, storage } = makeSkillsEnv();
  assert.deepEqual(
    Array.from(Opus.store.migrateTabs(['today', 'money', 'food', 'train', 'home', 'growth'])),
    ['today', 'food', 'train', 'pursuits', 'growth', 'skills']
  );
  assert.deepEqual(
    Array.from(Opus.store.migrateTabs(['today', 'train', 'money', 'food', 'pursuits', 'growth'])),
    ['today', 'train', 'food', 'pursuits', 'growth', 'skills']
  );
  storage.setItem('opus.v1', JSON.stringify({
    format: 'opus-data',
    completions: [{ id: 'old-1', label: 'Preserved' }],
    settings: { tabs: ['today', 'food', 'money', 'train', 'growth'], hidden: ['money'] }
  }));
  Opus.store.load();
  assert.deepEqual(
    Array.from(Opus.store.data.settings.tabs),
    ['today', 'food', 'train', 'growth', 'skills']
  );
  assert.deepEqual(Array.from(Opus.store.data.settings.hidden), []);
  // Existing completions data is preserved untouched, never deleted
  assert.equal(Opus.store.data.completions.length, 1);
  assert.equal(Opus.store.data.completions[0].id, 'old-1');
  assert.equal(Opus.VERSION, '1.60.0');
});

function withFakeClock(ctx, isoString, fn) {
  const vm = require('node:vm');
  const RealDate = vm.runInContext('Date', ctx);
  const fixedMs = RealDate.parse(isoString);
  class FakeDate extends RealDate {
    constructor(...args) {
      if (args.length === 0) super(fixedMs);
      else super(...args);
    }
    static now() { return fixedMs; }
  }
  ctx.Date = FakeDate;
  try {
    return fn();
  } finally {
    ctx.Date = RealDate;
  }
}

test('Real saveWriting() stamps creation `at`, handles same-day cutoff, and never re-awards on edits', () => {
  const { Opus, ctx } = loadOpus(['js/core.js', 'js/skills.js', 'js/tabs/growth.js'], {
    data: {
      writing: [
        { id: 'legacy-1', date: '2027-01-02', kind: 'lesson', unit: 'u-legacy', text: 'Pre-1.58 legacy answer' }
      ]
    }
  });
  const SK = Opus.skills;
  const saveWriting = Opus.growth._.saveWriting;
  const doc = { format: 'opus-skills', updated: '2027-01-02T14:01:00Z', skills: {} };

  // Pre-cutoff answer saved through real saveWriting()
  const pre = withFakeClock(ctx, '2027-01-02T14:00:00Z', () =>
    saveWriting({ date: '2027-01-02', kind: 'lesson', unit: 'u-pre', text: 'Before judge', words: 2, sentences: 1 })
  );
  assert.equal(pre.at, '2027-01-02T14:00:00.000Z');
  assert.equal(SK.computePendingActionXp(Opus.store.data, doc).writing || 0, 0);

  // Post-cutoff answer saved 1 minute after skills.updated (exact R2 reproduction)
  const post = withFakeClock(ctx, '2027-01-02T14:02:00Z', () =>
    saveWriting({ date: '2027-01-02', kind: 'lesson', unit: 'u-post', text: 'After judge', words: 2, sentences: 1 })
  );
  assert.equal(post.at, '2027-01-02T14:02:00.000Z');
  assert.equal(SK.computePendingActionXp(Opus.store.data, doc).writing, 10);

  // Editing pre-cutoff answer preserves original `at`, sets `editedAt`, and awards 0
  const preEdited = withFakeClock(ctx, '2027-01-02T18:00:00Z', () =>
    saveWriting({ date: '2027-01-02', kind: 'lesson', unit: 'u-pre', text: 'Edited before judge', words: 3, sentences: 1 })
  );
  assert.equal(preEdited.at, '2027-01-02T14:00:00.000Z');
  assert.equal(preEdited.editedAt, '2027-01-02T18:00:00.000Z');
  assert.equal(SK.computePendingActionXp(Opus.store.data, doc).writing, 10);

  // Editing legacy entry (no `at`) does NOT invent `at`, sets `editedAt`, and awards 0
  const legEdited = withFakeClock(ctx, '2027-01-02T18:05:00Z', () =>
    saveWriting({ date: '2027-01-02', kind: 'lesson', unit: 'u-legacy', text: 'Edited legacy answer', words: 3, sentences: 1 })
  );
  assert.equal(legEdited.at, undefined);
  assert.equal(legEdited.editedAt, '2027-01-02T18:05:00.000Z');
  assert.equal(SK.computePendingActionXp(Opus.store.data, doc).writing, 10);

  // Editing post-cutoff answer keeps original `at` and still counts once
  const postEdited = withFakeClock(ctx, '2027-01-02T19:00:00Z', () =>
    saveWriting({ date: '2027-01-02', kind: 'lesson', unit: 'u-post', text: 'Edited after judge', words: 3, sentences: 1 })
  );
  assert.equal(postEdited.at, '2027-01-02T14:02:00.000Z');
  assert.equal(postEdited.editedAt, '2027-01-02T19:00:00.000Z');
  assert.equal(SK.computePendingActionXp(Opus.store.data, doc).writing, 10);
});

test('Real Today writeSheet() stamps `at` on new writing and preserves original `at` (or absence) on edits', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const vm = require('node:vm');
  const { Opus, ctx } = loadOpus(['js/core.js', 'js/skills.js'], {
    data: {
      writing: [
        { id: 'leg-t', date: '2027-01-02', kind: 'lesson', unit: 'old-u', text: 'Legacy today piece' }
      ],
      settings: {}
    }
  });
  // Minimal DOM stub installed before today.js captures `const h = ui.h`
  function makeNode() {
    const kids = [];
    return {
      style: {},
      value: '',
      textContent: '',
      innerHTML: '',
      children: kids,
      classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      setAttribute() {},
      getAttribute: () => null,
      addEventListener() {},
      appendChild(c) { kids.push(c); return c; },
      insertBefore(c) { kids.unshift(c); return c; },
      querySelector(sel) {
        if (sel === '#write-text' || sel === 'textarea') return ta;
        if (sel === '[data-cnt]') return cnt;
        if (sel === '.serif-h') return prTitle;
        if (sel === 'button') return promptBtn;
        return null;
      },
      querySelectorAll: () => []
    };
  }
  const ta = makeNode(), cnt = makeNode(), prTitle = makeNode(), promptBtn = makeNode();
  const body = makeNode(), foot = makeNode();
  Opus.ui.I = Object.assign({ spark: '' }, Opus.ui.I);
  Opus.ui.h = html => {
    const n = makeNode();
    if (String(html).includes('id="write-text"')) return ta;
    if (String(html).includes('>Save<')) n._isSave = true;
    return n;
  };
  Opus.ui.sheet = opts => opts.render({ body, foot, close() {} });
  const todayAbs = path.resolve(__dirname, '..', 'js', 'tabs', 'today.js');
  vm.runInContext(fs.readFileSync(todayAbs, 'utf8'), ctx, { filename: todayAbs });

  const runSave = (iso, opts, text) => {
    foot.children.length = 0;
    withFakeClock(ctx, iso, () => {
      Opus.today.writeSheet(null, opts);
      ta.value = text;
      const saveBtn = foot.children.find(c => c._isSave);
      assert.ok(saveBtn, 'Expected Save button in writeSheet footer');
      saveBtn.onclick();
    });
  };

  const doc = { format: 'opus-skills', updated: '2027-01-02T14:01:00Z', skills: {} };
  runSave('2027-01-02T14:00:00Z', { date: '2027-01-02', kind: 'lesson', unit: 'u1', free: true }, 'Before cutoff');
  assert.equal(Opus.skills.computePendingActionXp(Opus.store.data, doc).writing || 0, 0);

  runSave('2027-01-02T14:02:00Z', { date: '2027-01-02', kind: 'lesson', unit: 'u2', free: true }, 'After cutoff');
  const savedU2 = Opus.store.data.writing.find(w => w.unit === 'u2');
  assert.equal(savedU2.at, '2027-01-02T14:02:00.000Z');
  assert.equal(Opus.skills.computePendingActionXp(Opus.store.data, doc).writing, 10);

  // Editing legacy entry via writeSheet does NOT invent `at`
  runSave('2027-01-02T15:00:00Z', { date: '2027-01-02', kind: 'lesson', unit: 'old-u', free: true }, 'Edited legacy');
  const leg = Opus.store.data.writing.find(w => w.unit === 'old-u');
  assert.equal(leg.at, undefined);
  assert.equal(leg.editedAt, '2027-01-02T15:00:00.000Z');
  assert.equal(Opus.skills.computePendingActionXp(Opus.store.data, doc).writing, 10);

  // Editing pre-cutoff entry keeps its original `at`
  runSave('2027-01-02T15:05:00Z', { date: '2027-01-02', kind: 'lesson', unit: 'u1', free: true }, 'Edited pre');
  const u1 = Opus.store.data.writing.find(w => w.unit === 'u1');
  assert.equal(u1.at, '2027-01-02T14:00:00.000Z');
  assert.equal(u1.editedAt, '2027-01-02T15:05:00.000Z');
  assert.equal(Opus.skills.computePendingActionXp(Opus.store.data, doc).writing, 10);
});

test('Evening ET review (UTC next day) converts fallback cutoff to America/New_York and respects date-only cutoffs', () => {
  const { Opus } = makeSkillsEnv();
  const SK = Opus.skills;
  // 2027-01-03T02:00:00Z is Jan 2, 2027 9:00 PM EST
  const eveningDoc = { format: 'opus-skills', updated: '2027-01-03T02:00:00Z', skills: {} };
  const data = {
    writing: [
      { id: 'jan2-nots', date: '2027-01-02', kind: 'lesson', text: 'Jan 2 untimestamped' },
      { id: 'jan2-before', date: '2027-01-02', at: '2027-01-03T01:59:00Z', kind: 'lesson', text: 'Jan 2 8:59 PM ET' },
      { id: 'jan2-after', date: '2027-01-02', at: '2027-01-03T02:01:00Z', kind: 'lesson', text: 'Jan 2 9:01 PM ET' },
      { id: 'jan3-nots', date: '2027-01-03', kind: 'lesson', text: 'Jan 3 untimestamped' }
    ],
    checks: {
      '2027-01-02': ['a'],
      '2027-01-03': ['b']
    },
    reviews: [
      { weekOf: '2026-12-27', saved: '2027-01-03T02:30:00Z', worked: 'Steadiness' }
    ]
  };
  const pend = SK.computePendingActionXp(data, eveningDoc);
  assert.equal(pend.writing, 20); // jan2-after (10) + jan3-nots (10)
  assert.equal(pend['follow-through'], 2); // Jan 3 untimestamped check passes because Jan 3 ET > Jan 2 ET
  assert.equal(pend.reflection, 15); // Jan 2 9:30 PM ET review > Jan 2 9:00 PM ET cutoff

  // Summer EDT: 2027-07-03T02:00:00Z is July 2, 10:00 PM EDT
  const summerDoc = { format: 'opus-skills', updated: '2027-07-03T02:00:00Z', skills: {} };
  const summerPend = SK.computePendingActionXp({
    writing: [
      { id: 'jul2', date: '2027-07-02', kind: 'lesson', text: 'Jul 2 no ts' },
      { id: 'jul3', date: '2027-07-03', kind: 'lesson', text: 'Jul 3 no ts' }
    ]
  }, summerDoc);
  assert.equal(summerPend.writing, 10);

  // Date-only cutoff (R3 §9 format) remains supported
  const dateOnly = SK.computePendingActionXp({
    writing: [
      { id: 'same', date: '2027-01-02', kind: 'lesson', text: 'Same day' },
      { id: 'next', date: '2027-01-03', kind: 'lesson', text: 'Next day' }
    ]
  }, { format: 'opus-skills', updated: '2027-01-02', skills: {} });
  assert.equal(dateOnly.writing, 10);
});

test('Real Plan.setChecked() checkAt timestamps, sync merge, and recordReadingSession doneDate preservation', () => {
  const { Opus, ctx } = loadOpus(['js/core.js', 'js/skills.js', 'js/sync.js', 'js/tabs/pursuits.js'], {
    data: {
      checks: { '2027-01-02': ['legacy-ck'] },
      workouts: [],
      writing: [],
      reading: []
    }
  });
  const SK = Opus.skills;
  const doc = { format: 'opus-skills', updated: '2027-01-02T14:01:00Z', skills: {} };
  const day = new Date(2027, 0, 2, 10, 0, 0);

  // Re-checking an already-checked legacy item does NOT invent a timestamp
  withFakeClock(ctx, '2027-01-02T14:05:00Z', () => Opus.plan.setChecked(day, 'legacy-ck', true));
  assert.equal(((Opus.store.data.checkAt || {})['2027-01-02'] || {})['legacy-ck'], undefined);

  // Pre-cutoff check -> 0 XP; post-cutoff check -> +2 Follow-Through
  withFakeClock(ctx, '2027-01-02T14:00:00Z', () => Opus.plan.setChecked(day, 'early-ck', true));
  withFakeClock(ctx, '2027-01-02T14:02:00Z', () => Opus.plan.setChecked(day, 'late-ck', true));
  assert.equal(SK.computePendingActionXp(Opus.store.data, doc)['follow-through'], 2);

  // Unchecking removes checkAt timestamp
  Opus.plan.setChecked(day, 'late-ck', false);
  assert.equal(((Opus.store.data.checkAt || {})['2027-01-02'] || {})['late-ck'], undefined);
  Opus.plan.setChecked(day, 'late-ck', true);

  // Sync logsOf exports checkAt and mergeLogs preserves active check timestamps while dropping unchecked ones
  const S = Opus.sync._;
  const localLogs = S.logsOf(Opus.store.data);
  assert.ok(localLogs.checkAt && localLogs.checkAt['2027-01-02']['late-ck']);
  const remoteLogs = S.logsOf({
    checks: { '2027-01-02': ['remote-ck'], '2027-01-03': ['orphan-removed'] },
    checkAt: { '2027-01-02': { 'remote-ck': '2027-01-02T16:00:00.000Z' }, '2027-01-03': { 'gone': '2027-01-03T10:00:00.000Z' } }
  });
  const merged = S.mergeLogs(S.logsOf({ checks: {} }), localLogs, remoteLogs);
  assert.equal(merged.checkAt['2027-01-02']['remote-ck'], '2027-01-02T16:00:00.000Z');
  assert.equal((merged.checkAt['2027-01-03'] || {}).gone, undefined);

  // Real recordReadingSession preserves original doneDate/doneAt on later chapter edits (and never invents doneAt for legacy books)
  const recRead = Opus.pursuits._.recordReadingSession;
  const firstFin = recRead(null, { id: 'bk1', title: 'Book 1', page: 100, done: true, date: '2027-01-02', at: '2027-01-02T12:00:00Z' }).rec;
  const editedFin = recRead(firstFin, { id: 'bk1', page: 100, chapter: 'Afterword', date: '2027-01-02', at: '2027-01-02T16:00:00Z' }).rec;
  assert.equal(editedFin.doneDate, '2027-01-02');
  assert.equal(editedFin.doneAt, '2027-01-02T12:00:00Z');
  assert.equal(SK.computePendingActionXp({ reading: [editedFin] }, doc).reading || 0, 0);

  const legacyDone = { id: 'bk2', done: true, date: '2027-01-02', page: 200, sessions: [] };
  const legacyEdited = recRead(legacyDone, { id: 'bk2', chapter: 'Notes', date: '2027-01-02', at: '2027-01-02T16:00:00Z' }).rec;
  assert.equal(legacyEdited.doneDate, '2027-01-02');
  assert.equal(legacyEdited.doneAt, undefined);
  assert.equal(SK.computePendingActionXp({ reading: [legacyEdited] }, doc).reading || 0, 0);
});
