'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness');

function makeCook(food) {
  const plan = { format: 'opus-plan', version: 1, food: food || {} };
  const { Opus } = loadOpus(['js/core.js', 'js/cook.js'], { plan, data: { prep: {} } });
  return { C: Opus.cook, _: Opus.cook._ };
}

test('parseTimerSec extracts cooking durations while ignoring temperatures and storage limits', () => {
  const { _ } = makeCook();
  assert.equal(_.parseTimerSec('Roast potatoes 25 min at 425°F'), 25 * 60);
  assert.equal(_.parseTimerSec('Simmer 10–12 minutes until tender'), 10 * 60);
  assert.equal(_.parseTimerSec('Sear 45 sec per side'), 45);
  assert.equal(_.parseTimerSec('0:10–0:25 Cook rice and brown beef'), 15 * 60);
  assert.equal(_.parseTimerSec('Slow cook 4 hours on low'), 4 * 3600);
  assert.equal(_.parseTimerSec('Bake at 425°F until golden'), null);
  assert.equal(_.parseTimerSec('Chill in fridge within 2 hrs'), null);
  assert.equal(_.parseTimerSec('Fridge limit 3–4 days'), null);
});

test('hasMealSteps and hasPrepSteps hide Cook mode cleanly when food data has no steps', () => {
  const empty = makeCook({ rotation: { start: '2026-12-27', weeks: [{ name: 'W1', lunch: 'm1' }] }, meals: { m1: { name: 'Turkey roll' } } });
  assert.equal(empty.C.hasMealSteps({ name: 'Turkey roll' }), false);
  assert.equal(empty.C.hasPrepSteps(new Date('2026-12-30')), false);
  assert.equal(empty.C.openMeal({ name: 'Turkey roll' }), null);
  assert.equal(empty.C.openPrep(new Date('2026-12-30')), null);

  const filled = makeCook({
    rotation: { start: '2026-12-27', weeks: [{ name: 'W1', lunch: 'm1' }] },
    meals: {
      m1: {
        name: 'Chicken bowl',
        prep: ['Cube potatoes and roast 25 min.', 'Mix yogurt sauce.'],
        ingredients: [{ item: 'Potatoes', qty: '3 lb' }]
      }
    }
  });
  assert.equal(filled.C.hasMealSteps({ name: 'Chicken bowl', prep: ['Step 1'] }), true);
  assert.equal(filled.C.hasPrepSteps(new Date('2026-12-30')), true);
  const steps = filled._.stepsForPrep(new Date('2026-12-30'));
  assert.equal(steps.length, 2);
  assert.equal(steps[0].timerSec, 25 * 60);
  assert.equal(steps[1].timerSec, null);
});

test('stepsForMeal supports structured step objects with explicit timer minutes', () => {
  const { _ } = makeCook();
  const meal = {
    name: 'Beef skillet',
    steps: [
      { text: 'Brown beef', timer: 8, amount: '2 lb' },
      { text: 'Rest before serving', timerSec: 300 }
    ]
  };
  const steps = _.stepsForMeal(meal);
  assert.equal(steps.length, 2);
  assert.equal(steps[0].timerSec, 480);
  assert.equal(steps[0].amount, '2 lb');
  assert.equal(steps[1].timerSec, 300);
});
