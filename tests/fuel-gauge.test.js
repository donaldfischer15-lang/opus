'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness');

test('fuelGaugeData hides cleanly when no meal macros or targets exist', () => {
  const { Opus } = loadOpus(['js/core.js', 'js/training.js', 'js/tabs/today.js'], {
    plan: { format: 'opus-plan', version: 1, schedule: { workdays: ['mon'] }, routine: [], food: {} },
    data: { checks: {}, eaten: [] }
  });
  assert.equal(Opus.today._.fuelGaugeData(Opus.util.parseKey('2026-12-30')), null);
});

test('fuelGaugeData tracks eaten vs target protein and calories including extras', () => {
  const plan = {
    format: 'opus-plan',
    version: 1,
    schedule: { workdays: ['mon', 'tue', 'wed', 'thu', 'fri'] },
    routine: [
      { id: 'bfast', title: 'Breakfast', part: 'morning', meal: 'breakfast' },
      { id: 'dinner', title: 'Dinner', part: 'evening', meal: 'dinner' }
    ],
    food: {
      targets: { kcal: 2200, protein: 175 },
      rotation: { start: '2026-12-27', weeks: [{ name: 'W1', breakfast: 'eggs', dinner: 'beef' }] },
      meals: {
        eggs: { name: 'Eggs', macros: { kcal: 500, protein: 35, carbs: 30, fat: 25, estimate: true } },
        beef: { name: 'Beef bowl', macros: { kcal: 780, protein: 55, carbs: 60, fat: 30, estimate: true } }
      }
    }
  };
  const data = {
    checks: { '2026-12-30': ['bfast'] },
    eaten: [{ id: 'x1', date: '2026-12-30', extra: true, name: 'Shake', macros: { kcal: 160, protein: 30, carbs: 4, fat: 2, estimate: false } }]
  };
  const { Opus } = loadOpus(['js/core.js', 'js/training.js', 'js/tabs/today.js'], { plan, data });
  const fg = Opus.today._.fuelGaugeData(Opus.util.parseKey('2026-12-30'));
  assert.ok(fg);
  assert.equal(fg.protein, 65);
  assert.equal(fg.proteinGoal, 175);
  assert.equal(fg.proteinLeft, 110);
  assert.equal(fg.kcal, 660);
  assert.equal(fg.kcalGoal, 2200);
});
