'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness');

test('moneyGlanceData hides cleanly when there is no cash reading', () => {
  const { Opus } = loadOpus(['js/core.js', 'js/training.js', 'js/tabs/today.js'], {
    plan: { format: 'opus-plan', version: 1, money: { payday: 'fri' } },
    data: { money: { weeks: [], balances: [], cash: [] } }
  });
  assert.equal(Opus.today._.moneyGlanceData(Opus.util.parseKey('2026-12-30')), null);

  Opus.money = { latestCash: () => null, freeOf: () => null, nextPayday: () => null };
  assert.equal(Opus.today._.moneyGlanceData(Opus.util.parseKey('2026-12-30')), null);
});

test('moneyGlanceData computes free cash and days to payday from existing Opus.money helpers', () => {
  const { Opus } = loadOpus(['js/core.js', 'js/training.js', 'js/tabs/today.js'], {
    plan: { format: 'opus-plan', version: 1, money: { payday: 'fri' } },
    data: { money: { weeks: [], balances: [], cash: [] } }
  });
  const wed = Opus.util.parseKey('2026-12-30');
  const fri = Opus.util.parseKey('2027-01-01');
  Opus.money = {
    latestCash: () => ({ date: '2026-12-30', free: 412.5, held: [{ name: 'Phone', amount: 85 }] }),
    freeOf: c => c.free,
    nextPayday: () => fri
  };
  const mg = Opus.today._.moneyGlanceData(wed);
  assert.ok(mg);
  assert.equal(mg.free, 412.5);
  assert.equal(mg.daysToPay, 2);
  assert.equal(mg.heldCount, 1);
  assert.equal(mg.asOf, '2026-12-30');
});
