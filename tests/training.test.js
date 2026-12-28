'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus, plain } = require('./harness');

function makeTraining(workouts, extraTraining) {
  const plan = {
    training: Object.assign({
      bar: 45,
      plates: [45, 35, 25, 10, 5, 2.5],
      dumbbells: [10, 15, 20, 25, 30, 35, 40, 45, 50],
      increments: { 'barbell-upper': 5, 'barbell-lower': 10, machine: 10, cable: 5 },
      exercises: {
        bench: { name: 'Bench press', load: 'barbell-upper' },
        squat: { name: 'Back squat', load: 'barbell-lower' },
        curl: { name: 'DB curl', load: 'dumbbell' },
        pullup: { name: 'Pull-up', load: 'bodyweight' },
        press: { name: 'Leg press', load: 'machine', base: 118 }
      }
    }, extraTraining || {})
  };
  const { Opus } = loadOpus(['js/core.js', 'js/training.js'], {
    plan,
    data: { workouts: workouts || [] }
  });
  return Opus.training;
}

test('step respects barbell, dumbbell ladder, and bodyweight loading rules', () => {
  const T = makeTraining([]);
  assert.equal(T.step('bench', 185, 1), 190);
  assert.equal(T.step('squat', 225, 1), 235);
  assert.equal(T.step('squat', 225, -1), 215);
  assert.equal(T.step('curl', 25, 1), 30);
  assert.equal(T.step('curl', 50, 1), 55); // past max dumbbell
  assert.equal(T.step('pullup', 0, 1), 0);
  assert.equal(T.roundTo('curl', 27), 25);
  assert.equal(T.roundTo('bench', 162), 160);
});

test('suggest: start, first, up, hold, repeat, and two-session reset', () => {
  const block = { ex: 'bench', sets: 3, reps: [6, 8], start: 135 };

  // start from plan
  let s = makeTraining([]).suggest(block);
  assert.equal(s.kind, 'start');
  assert.equal(s.weight, 135);
  assert.equal(s.reps, 6);

  // first with no start
  s = makeTraining([]).suggest({ ex: 'bench', sets: 3, reps: [6, 8] });
  assert.equal(s.kind, 'first');
  assert.equal(s.weight, null);

  // hit top reps across all sets -> move up
  s = makeTraining([{
    id: 'w1', workout: 'upper-a', date: '2026-12-01', finished: '2026-12-01T18:00:00Z',
    sets: [{ ex: 'bench', weight: 185, reps: 8 }, { ex: 'bench', weight: 185, reps: 8 }, { ex: 'bench', weight: 185, reps: 8 }]
  }]).suggest(block);
  assert.equal(s.kind, 'up');
  assert.equal(s.weight, 190);
  assert.equal(s.reps, 6);

  // within range -> hold and aim +1 rep
  s = makeTraining([{
    id: 'w1', workout: 'upper-a', date: '2026-12-01', finished: '2026-12-01T18:00:00Z',
    sets: [{ ex: 'bench', weight: 185, reps: 7 }, { ex: 'bench', weight: 185, reps: 6 }, { ex: 'bench', weight: 185, reps: 6 }]
  }]).suggest(block);
  assert.equal(s.kind, 'hold');
  assert.equal(s.weight, 185);
  assert.equal(s.reps, 7);

  // one short session -> repeat
  s = makeTraining([{
    id: 'w1', workout: 'upper-a', date: '2026-12-01', finished: '2026-12-01T18:00:00Z',
    sets: [{ ex: 'bench', weight: 185, reps: 5 }, { ex: 'bench', weight: 185, reps: 5 }, { ex: 'bench', weight: 185, reps: 5 }]
  }]).suggest(block);
  assert.equal(s.kind, 'repeat');
  assert.equal(s.weight, 185);

  // two consecutive short sessions -> 10% reset rounded to 5
  s = makeTraining([
    {
      id: 'w1', workout: 'upper-a', date: '2026-12-01', finished: '2026-12-01T18:00:00Z',
      sets: [{ ex: 'bench', weight: 200, reps: 4 }, { ex: 'bench', weight: 200, reps: 4 }, { ex: 'bench', weight: 200, reps: 4 }]
    },
    {
      id: 'w2', workout: 'upper-a', date: '2026-12-05', finished: '2026-12-05T18:00:00Z',
      sets: [{ ex: 'bench', weight: 200, reps: 5 }, { ex: 'bench', weight: 200, reps: 4 }, { ex: 'bench', weight: 200, reps: 4 }]
    }
  ]).suggest(block);
  assert.equal(s.kind, 'reset');
  assert.equal(s.weight, 180);
  assert.equal(s.reps, 6);
});

test('suggest ignores custom (workout === "free") sessions and handles bodyweight', () => {
  const T = makeTraining([
    {
      id: 'w1', workout: 'upper-a', date: '2026-12-01', finished: '2026-12-01T18:00:00Z',
      sets: [{ ex: 'bench', weight: 185, reps: 7 }, { ex: 'bench', weight: 185, reps: 7 }, { ex: 'bench', weight: 185, reps: 7 }]
    },
    {
      id: 'w2', workout: 'free', date: '2026-12-03', finished: '2026-12-03T18:00:00Z',
      sets: [{ ex: 'bench', weight: 225, reps: 8 }, { ex: 'bench', weight: 225, reps: 8 }, { ex: 'bench', weight: 225, reps: 8 }]
    },
    {
      id: 'w3', workout: 'upper-a', date: '2026-12-04', finished: '2026-12-04T18:00:00Z',
      sets: [{ ex: 'pullup', weight: null, reps: 6 }, { ex: 'pullup', weight: null, reps: 7 }]
    }
  ]);
  const b = T.suggest({ ex: 'bench', sets: 3, reps: [6, 8] });
  assert.equal(b.weight, 185);
  assert.equal(b.reps, 8);

  const p = T.suggest({ ex: 'pullup', sets: 3, reps: [6, 10] });
  assert.equal(p.kind, 'reps');
  assert.equal(p.reps, 7);
});

test('plates computes per-side plates, under-bar state, leftover, and custom machine base', () => {
  const T = makeTraining([]);
  assert.deepEqual(plain(T.plates(135)), { bar: 45, perSide: [45], leftover: 0, total: 135, loaded: 135 });
  assert.deepEqual(plain(T.plates(225)), { bar: 45, perSide: [45, 45], leftover: 0, total: 225, loaded: 225 });
  assert.deepEqual(plain(T.plates(190)), { bar: 45, perSide: [45, 25, 2.5], leftover: 0, total: 190, loaded: 190 });
  assert.equal(T.plates(35).under, true);
  assert.deepEqual(plain(T.plates(35).perSide), []);
  const odd = T.plates(137);
  assert.equal(odd.leftover, 2);
  assert.equal(odd.loaded, 135);
  assert.equal(T.plateBase('press'), 118);
  assert.equal(T.hasPlates('press'), true);
  assert.equal(T.hasPlates('curl'), false);
});
