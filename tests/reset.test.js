'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadOpus } = require('./harness');

test('logReset stores timestamp only and resetStats counts current week and month accurately', () => {
  const { Opus } = loadOpus(['js/core.js', 'js/reset.js'], { data: { resets: [] } });
  const R = Opus.reset._;

  // Wednesday 2026-12-30 (week starts Sunday 2026-12-27; month starts 2026-12-01)
  const now = new Date(2026, 11, 30, 18, 0, 0);
  R.logReset(new Date(2026, 10, 29, 12, 0, 0)); // Nov 29 (prior month)
  R.logReset(new Date(2026, 11, 10, 9, 0, 0));  // Dec 10 (this month, earlier week)
  R.logReset(new Date(2026, 11, 28, 20, 0, 0)); // Dec 28 (this week & month)
  const e = R.logReset(now);                    // Dec 30 (this week & month)

  // Strictly timestamp only
  assert.deepEqual(Object.keys(e), ['at']);
  assert.ok(!Number.isNaN(Date.parse(e.at)));

  const st = R.resetStats(now);
  assert.equal(st.week, 2);
  assert.equal(st.month, 3);
  assert.equal(st.total, 4);
  assert.equal(R.statsLine(st), 'This week: 2 · This month: 3');
});

test('Reset UI copy contains no streaks, shame language, or substance words', () => {
  const src = fs.readFileSync(path.resolve(__dirname, '..', 'js', 'reset.js'), 'utf8');
  const forbidden = /\b(weed|cannabis|marijuana|thc|alcohol|booze|drunk|drink(ing)?\s+problem|bender|sober|sobriety|clean\s+days?|relapse|lapse|streak|addict|craving|urge|smoke|smoking|vape|nicotine|substance|shame|fail|guilt)\b/i;
  assert.equal(forbidden.test(src), false, 'reset.js matched forbidden term: ' + String(src.match(forbidden)));
});

test('resets stays private on phone and is not exported into synced logs.json', () => {
  const { Opus } = loadOpus(['js/core.js', 'js/reset.js', 'js/sync.js'], { data: { resets: [{ at: '2026-12-30T12:00:00.000Z' }] } });
  const logs = Opus.sync._.logsOf(Opus.store.data);
  assert.equal('resets' in logs, false);
});
