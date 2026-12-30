'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness');

function makeTrain(extraPlan, extraData) {
  const plan = Object.assign({
    format: 'opus-plan',
    version: 1,
    schedule: { wake: '05:00', lightsOut: '21:30', workdays: ['mon', 'tue', 'wed', 'thu', 'fri'] },
    training: {
      bar: 45,
      plates: [45, 35, 25, 10, 5, 2.5],
      dumbbells: [10, 15, 20, 25, 30, 35, 40],
      increments: { 'barbell-lower': 10, 'barbell-upper': 5, machine: 10, cable: 5 },
      rest: { compound: 180, accessory: 120, isolation: 75 },
      exercises: {
        squat: { name: 'Back squat', type: 'compound', load: 'barbell-lower', cue: 'Chest up' },
        curl: { name: 'Leg curl', type: 'isolation', load: 'machine' }
      },
      workouts: {
        'lower-a': {
          name: 'Lower A',
          focus: 'Quads',
          blocks: [
            { ex: 'squat', sets: 2, reps: [6, 8], start: 185 },
            { ex: 'curl', sets: 2, reps: [10, 12], start: 90 }
          ]
        }
      }
    }
  }, extraPlan || {});
  const data = Object.assign({
    workouts: [
      {
        id: 'prev-1',
        workout: 'lower-a',
        date: '2026-12-20',
        finished: '2026-12-20T18:00:00Z',
        sets: [
          { ex: 'squat', weight: 185, reps: 7 },
          { ex: 'squat', weight: 185, reps: 7 }
        ]
      }
    ]
  }, extraData || {});
  const { Opus } = loadOpus(['js/core.js', 'js/training.js', 'js/tabs/train.js'], { plan, data });
  return { Opus, T: Opus.train._, Store: Opus.store };
}

test('liveState returns current block, set target, last numbers, and advances cleanly', () => {
  const { T } = makeTrain();
  const s = T.newSession('lower-a', '2026-12-30');
  const st0 = T.liveState(s);
  assert.equal(st0.done, 0);
  assert.equal(st0.total, 4);
  assert.equal(st0.complete, false);
  assert.equal(st0.block.ex, 'squat');
  assert.equal(st0.blockIndex, 0);
  assert.equal(st0.setIndex, 0);
  assert.equal(st0.plannedSets, 2);
  assert.match(st0.lastText, /185 × 7, 7/);
  assert.equal(st0.draft.w, 185);
  assert.equal(st0.draft.r, 7);

  // Focus index can jump to another exercise without mutating logged sets
  const jumped = T.liveState(s, 1);
  assert.equal(jumped.block.ex, 'curl');
  assert.equal(jumped.setIndex, 0);
  assert.equal(jumped.draft.w, 90);
});

test('recordSet reuses active session, prevents duplicate logging for same (ex, set), and advances to next block', () => {
  const { T } = makeTrain();
  const s = T.newSession('lower-a', '2026-12-30');
  const b0 = s.blocks[0];

  const r1 = T.recordSet(s, b0, 0, 185, 8);
  assert.equal(r1.duplicate, false);
  assert.equal(s.logged.length, 1);
  assert.equal(r1.nextBlock.ex, 'squat');

  // Re-recording the exact same exercise/set index must NOT double-log
  const dup = T.recordSet(s, b0, 0, 185, 8);
  assert.equal(dup.duplicate, true);
  assert.equal(s.logged.length, 1);

  // Complete squat set 2 -> advances to curl
  const r2 = T.recordSet(s, b0, 1, 185, 8);
  assert.equal(r2.duplicate, false);
  assert.equal(s.logged.length, 2);
  assert.equal(r2.nextBlock.ex, 'curl');

  // Complete curl -> session marked complete
  T.recordSet(s, s.blocks[1], 0, 90, 12);
  const r4 = T.recordSet(s, s.blocks[1], 1, 90, 12);
  assert.equal(r4.nextBlock, null);
  assert.equal(T.liveState(s).complete, true);
  assert.equal(s.logged.length, 4);
});

test('liveState degrades gracefully on empty session or null active session', () => {
  const { T } = makeTrain();
  assert.equal(T.liveState(null), null);
  const empty = T.newSession('free', '2026-12-30', { name: 'Empty', blocks: [] });
  const st = T.liveState(empty);
  assert.equal(st.total, 0);
  assert.equal(st.block, null);
  assert.equal(st.complete, false);
});
