'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus, plain } = require('./harness');

const { Opus } = loadOpus(['js/core.js', 'js/sync.js']);
const S = Opus.sync._;

test('mergeSetMap keeps local removals, preserves local additions, adds new remote items', () => {
  const base = { '2026-12-01': ['a', 'b'] };
  const local = { '2026-12-01': ['a', 'c'] }; // removed 'b', added 'c'
  const remote = { '2026-12-01': ['a', 'b', 'd'], '2026-12-02': ['x'] }; // added 'd' and new day
  const out = S.mergeSetMap(base, local, remote);
  assert.deepEqual(plain(out['2026-12-01']), ['a', 'c', 'd']);
  assert.deepEqual(plain(out['2026-12-02']), ['x']);
});

test('mergeKeyed: phone wins conflict, unchanged remote is updated, deleted stays deleted', () => {
  const key = x => x.id;
  const base = [
    { id: '1', v: 'old' },
    { id: '2', v: 'old' },
    { id: '3', v: 'old' }
  ];
  const local = [
    { id: '1', v: 'phone' }, // conflict: local changed
    { id: '2', v: 'old' }    // unchanged locally; remote updated
    // '3' removed locally
  ];
  const remote = [
    { id: '1', v: 'remote' },
    { id: '2', v: 'remote-new' },
    { id: '3', v: 'old' },   // unchanged remotely -> stays removed
    { id: '4', v: 'new' }    // remote-only -> added
  ];
  const out = S.mergeKeyed(base, local, remote, key, null);
  assert.deepEqual(plain(out), [
    { id: '1', v: 'phone' },
    { id: '2', v: 'remote-new' },
    { id: '4', v: 'new' }
  ]);
});

test('mergeKeyed respects tombstones unless entry was rewritten with a newer timestamp', () => {
  const key = x => x.id;
  const tomb = { w1: '2026-12-10T10:00:00.000Z', w2: '2026-12-10T10:00:00.000Z' };
  const local = [];
  const remote = [
    { id: 'w1', at: '2026-12-09T10:00:00.000Z', note: 'stale' },
    { id: 'w2', at: '2026-12-11T10:00:00.000Z', note: 're-added' }
  ];
  const out = S.mergeKeyed([], local, remote, key, tomb);
  assert.equal(out.length, 1);
  assert.equal(out[0].id, 'w2');
});

test('mergeLogs preserves unknown remote top-level and money sections without dropping entries', () => {
  const base = S.logsOf({ workouts: [], checks: {}, money: {} });
  const local = S.logsOf({ workouts: [{ id: 'l1', date: '2026-12-01', sets: [] }], checks: {}, money: {} });
  const remote = Object.assign(S.logsOf({ workouts: [{ id: 'r1', date: '2026-12-02', sets: [] }], checks: {}, money: {} }), {
    futureSection: [{ x: 1 }],
    money: { weeks: [], balances: [], cash: [], cleared: [], landed: [], futureMoney: [42] }
  });
  const merged = S.mergeLogs(base, local, remote);
  assert.equal(merged.workouts.length, 2);
  assert.deepEqual(plain(merged.futureSection), [{ x: 1 }]);
  assert.deepEqual(plain(merged.money.futureMoney), [42]);
  assert.equal(S.droppedFrom(remote, merged), 0);
});

test('merge3: GitHub wins scalar clashes, keeps local-only additions in id-keyed lists', () => {
  const base = { a: 1, b: 1, items: [{ id: 'x', name: 'X' }] };
  const local = { a: 2, b: 10, items: [{ id: 'x', name: 'X' }, { id: 'y', name: 'Local Y' }] };
  const remote = { a: 3, b: 1, items: [{ id: 'x', name: 'Remote X' }, { id: 'z', name: 'Remote Z' }] };
  const out = S.merge3(base, local, remote);
  assert.equal(out.a, 3); // clash -> remote wins
  assert.equal(out.b, 10); // only local changed -> local wins
  assert.deepEqual(plain(out.items.map(i => i.id)), ['x', 'z', 'y']);
  assert.equal(out.items[0].name, 'Remote X');
});

test('applyGrok adds valid weigh-in, skips phone-owned conflict, and rejects bad entry', () => {
  const d = {
    plan: { money: { debts: [] } },
    money: { weeks: [], balances: [], cash: [], cleared: [], landed: [] },
    weights: [{ date: '2026-12-01', lb: 190 }] // no by:'grok' -> phone owns it
  };
  const g = {
    weights: [
      { date: '2026-12-01', lb: 999 },         // conflict with phone entry
      { date: '2026-12-02', lb: 189.2 },       // valid new entry
      { date: 'bad-date', lb: 'nope' }         // invalid entry
    ]
  };
  const res = S.applyGrok(d, g);
  assert.equal(res.added, 1);
  assert.equal(res.kept.length, 1);
  assert.equal(res.bad.length, 1);
  assert.equal(d.weights.find(w => w.date === '2026-12-01').lb, 190);
  assert.equal(d.weights.find(w => w.date === '2026-12-02').lb, 189.2);
});
