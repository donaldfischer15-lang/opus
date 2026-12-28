'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness');

test('folded Plan helpers: skips, live filtering, growthPaused, and checked auto-ticks', () => {
  const { Opus } = loadOpus(['js/core.js'], {
    plan: {
      format: 'opus-plan',
      version: 1,
      schedule: { wake: '05:00', lightsOut: '21:30', workdays: ['mon', 'tue', 'wed', 'thu', 'fri'] },
      mind: { paused: '2026-11-30' },
      money: { checkInDay: 'sun' },
      routine: [
        { id: 'write', title: 'Write', part: 'evening', kind: 'writing' },
        { id: 'stretch', title: 'Stretch', part: 'morning' }
      ]
    },
    data: {
      checks: {},
      writing: [{ date: '2026-12-27', text: 'A short thought.', words: 3 }],
      money: { weeks: [{ weekEnding: '2026-12-27' }] }
    }
  });
  const Plan = Opus.plan, U = Opus.util;
  const sun = U.parseKey('2026-12-27');

  assert.equal(Plan.growthPaused(), '2026-11-30');
  assert.equal(Plan.itemsFor(sun).some(it => it.kind === 'writing'), false);

  Plan.p.mind.paused = null;
  assert.equal(Plan.growthPaused(), null);
  assert.equal(Plan.itemsFor(sun).some(it => it.kind === 'writing'), true);

  // writing saved anywhere ticks writing; money week ticks money-checkin
  assert.equal(Plan.isChecked(sun, 'write'), true);
  assert.equal(Plan.isChecked(sun, 'money-checkin'), true);

  // skip removes from live() and unchecks
  Plan.setChecked(sun, 'stretch', true);
  assert.equal(Plan.isChecked(sun, 'stretch'), true);
  Plan.setSkipped(sun, 'stretch', true);
  assert.equal(Plan.isSkipped(sun, 'stretch'), true);
  assert.equal(Plan.isChecked(sun, 'stretch'), false);
  assert.equal(Plan.live(Plan.itemsFor(sun), sun).some(it => it.id === 'stretch'), false);
  assert.equal(Plan.live([{ id: 'hair:x', kind: 'hair', detail: 'Extra wash' }], sun).length, 0);

  // holiday helper moved to U.holiday
  assert.equal(U.holiday(U.parseKey('2026-12-25')), 'Christmas');
  assert.equal(U.holiday(U.parseKey('2026-01-01')), 'New Year’s Day');
  assert.equal(U.holiday(U.parseKey('2026-12-28')), null);
});

test('folded sync.keep preserves phone edits to routine and bills when remote reverts them', () => {
  const { Opus } = loadOpus(['js/core.js', 'js/sync.js'], {
    plan: {
      format: 'opus-plan',
      version: 1,
      routine: [{ id: 'stretch', title: 'Stretch', part: 'morning', time: '06:00' }],
      money: { bills: [{ name: 'Phone', amount: 50, dueDay: 12 }] }
    }
  });
  const S = Opus.sync._;
  S.noteEdit('routine', { id: 'stretch', title: 'Stretch', part: 'morning', time: '06:00' }, { id: 'stretch', title: 'Stretch', part: 'evening', time: '19:00' });
  S.noteEdit('bills', { name: 'Phone', amount: 50, dueDay: 12 }, { name: 'Phone', amount: 60, dueDay: 15 });

  const staleRemote = {
    format: 'opus-plan',
    version: 1,
    routine: [{ id: 'stretch', title: 'Stretch', part: 'morning', time: '06:00' }],
    money: { bills: [{ name: 'Phone', amount: 50, dueDay: 12 }] }
  };
  const merged = S.keep(staleRemote);
  assert.equal(merged.routine[0].part, 'evening');
  assert.equal(merged.routine[0].time, '19:00');
  assert.equal(merged.money.bills[0].amount, 60);
  assert.equal(merged.money.bills[0].dueDay, 15);
});
