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
  assert.equal(Opus.VERSION, '1.58.0');
});
