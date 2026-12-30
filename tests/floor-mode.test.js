'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness');

function makeEnv(training, data) {
  const plan = {
    format: 'opus-plan',
    version: 1,
    schedule: { wake: '05:00', lightsOut: '21:30', workdays: ['mon', 'tue', 'wed', 'thu', 'fri'] },
    routine: [{ id: 'workout', title: 'Train', part: 'evening', kind: 'workout' }],
    training: training || {
      schedule: { wed: 'lower-a' },
      exercises: {
        squat: { name: 'Back squat', type: 'compound', load: 'barbell-lower' },
        'leg-press': { name: 'Leg press', type: 'compound', load: 'machine' },
        'leg-curl': { name: 'Seated leg curl', type: 'isolation', load: 'machine' }
      },
      workouts: {
        'lower-a': {
          name: 'Lower A',
          focus: 'Quads',
          blocks: [{ ex: 'squat', sets: 4, reps: [6, 8], start: 185 }]
        }
      }
    }
  };
  const { Opus } = loadOpus(['js/core.js', 'js/training.js', 'js/tabs/train.js'], { plan, data: data || { workouts: [] } });
  return { Opus, T: Opus.train._, Tr: Opus.training, Plan: Opus.plan, Store: Opus.store };
}

test('floorFor falls back to 20-min 10-ft home pad bodyweight default when plan has no floor data', () => {
  const { T, Plan } = makeEnv();
  const f = T.floorFor('lower-a');
  assert.equal(f.source, 'default');
  assert.equal(f.minutes, 20);
  assert.equal(f.blocks.length, 5);
  assert.match(f.name, /Floor/);
  assert.equal(Plan.exercise(f.blocks[0].ex).load, 'bodyweight');
  assert.equal(Plan.exercise(f.blocks[0].ex).name, 'Split squat');
});

test('floorFor prefers plan workout floor field or training.workouts["floor-<id>"] or training.floor', () => {
  const env1 = makeEnv({
    exercises: { 'leg-press': { name: 'Leg press', type: 'compound', load: 'machine' } },
    workouts: {
      'lower-a': {
        name: 'Lower A',
        blocks: [{ ex: 'leg-press', sets: 4, reps: [6, 8] }],
        floor: { name: 'Lower floor', minutes: 20, blocks: [{ ex: 'leg-press', sets: 2, reps: [10, 10] }] }
      }
    }
  });
  const f1 = env1.T.floorFor('lower-a');
  assert.equal(f1.source, 'plan');
  assert.equal(f1.name, 'Lower floor');
  assert.equal(f1.blocks.length, 1);
  assert.equal(f1.blocks[0].ex, 'leg-press');

  const env2 = makeEnv({
    exercises: { 'leg-curl': { name: 'Leg curl', type: 'isolation', load: 'machine' } },
    workouts: {
      'lower-a': { name: 'Lower A', blocks: [{ ex: 'leg-curl', sets: 4, reps: [10, 12] }] },
      'floor-lower-a': { name: 'Quick Lower', blocks: [{ ex: 'leg-curl', sets: 2, reps: [12, 12] }] }
    }
  });
  const f2 = env2.T.floorFor('lower-a');
  assert.equal(f2.source, 'plan');
  assert.equal(f2.name, 'Quick Lower');

  const env3 = makeEnv({
    exercises: { 'leg-press': { name: 'Leg press', type: 'compound', load: 'machine' } },
    floor: {
      lower: { name: 'Plan Lower Floor', blocks: [{ ex: 'leg-press', sets: 2, reps: [10, 10] }] }
    },
    workouts: {
      'lower-a': { name: 'Lower A', blocks: [{ ex: 'leg-press', sets: 4, reps: [8, 10] }] }
    }
  });
  const f3 = env3.T.floorFor('lower-a');
  assert.equal(f3.source, 'plan');
  assert.equal(f3.name, 'Plan Lower Floor');
});

test('floor session counts as a real workout (not custom "free") and does not trigger barbell weight reset', () => {
  const { T, Tr, Store } = makeEnv(null, {
    workouts: [
      { id: 'w1', workout: 'lower-a', date: '2026-12-20', finished: '2026-12-20T18:00:00Z', sets: [{ ex: 'squat', weight: 225, reps: 4 }] },
      { id: 'w2', workout: 'lower-a', date: '2026-12-24', finished: '2026-12-24T18:00:00Z', floor: true, sets: [{ ex: 'squat', weight: 135, reps: 3 }] }
    ]
  });
  const s = T.newFloorSession('lower-a', '2026-12-30');
  assert.equal(s.workout, 'lower-a');
  assert.equal(s.floor, true);
  assert.equal(Tr.isCustom(s), false);
  // Progression ignores the lighter floor session so it sees only w1 (1 short session = repeat, NOT reset)
  const sg = Tr.suggest({ ex: 'squat', sets: 4, reps: [6, 8], start: 185 });
  assert.equal(sg.kind, 'repeat');
  assert.equal(sg.weight, 225);
  assert.ok(Array.isArray(Store.data.workouts));
});
