'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadOpus } = require('./harness');

const food = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures-food-1560.json'), 'utf8'));
const plan = {
  format: 'opus-plan', version: 1, name: 'Test',
  schedule: { wake: '05:00', lightsOut: '21:30', workdays: ['mon', 'tue', 'wed', 'thu', 'fri'] },
  routine: [
    { id: 'breakfast', title: 'Breakfast', part: 'morning', meal: 'breakfast' },
    { id: 'lunch', title: 'Lunch', part: 'workday', meal: 'lunch', days: ['mon', 'tue', 'wed', 'thu', 'fri'] },
    { id: 'lunch-weekend', title: 'Lunch', part: 'workday', meal: 'lunch', days: ['sat', 'sun'] },
    { id: 'snack', title: 'After work', part: 'evening', meal: 'snack' },
    { id: 'dinner', title: 'Dinner', part: 'evening', meal: 'dinner' }
  ],
  training: { schedule: { sat: 'lower-a', sun: 'upper-a', tue: 'lower-b', thu: 'upper-b' }, workouts: { 'lower-a': { name: 'Lower A', blocks: [] }, 'upper-a': { name: 'Upper A', blocks: [] }, 'lower-b': { name: 'Lower B', blocks: [] }, 'upper-b': { name: 'Upper B', blocks: [] } } },
  food,
  mind: { dailyCheck: { start: '2027-01-01', title: 'Mind · Spirit · Body', items: [
    { id: 'msb-mind', label: 'Mind', detail: 'Growth sitting or 10 pages of reading' },
    { id: 'msb-spirit', label: 'Spirit', detail: 'A few verses from Mark or Proverbs, plus a short prayer' },
    { id: 'msb-body', label: 'Body', body: true, trainingDetail: "Today's workout", restDetail: 'A 20-min walk, easy bike or stretching' }
  ] } }
};

function load(data) {
  return loadOpus(['js/core.js', 'js/cook.js', 'js/tabs/today.js', 'js/tabs/food.js'], { plan, data: Object.assign({ checks: {}, workouts: [], eaten: [], writing: [], settings: {} }, data || {}) }).Opus;
}

test('dinner follows the weekday rotation', () => {
  const O = load();
  const want = { '2027-01-01': 'simple-dinner-turkey-pasta', '2027-01-02': 'simple-dinner-beef-potato', '2027-01-03': 'simple-dinner-chicken-rice', '2027-01-04': 'simple-dinner-chicken-rice', '2027-01-05': 'simple-dinner-beef-potato', '2027-01-06': 'simple-dinner-turkey-pasta', '2027-01-07': 'simple-dinner-chicken-rice', '2027-01-12': 'simple-dinner-beef-potato' };
  for (const [k, id] of Object.entries(want)) assert.equal(O.plan.mealFor(O.util.parseKey(k), 'dinner').id, id, k);
  const fri = O.plan.itemsFor(O.util.parseKey('2027-01-01')).find(it => it.id === 'dinner');
  assert.equal(fri.meal.id, 'simple-dinner-turkey-pasta');
  assert.match(fri.title, /turkey pasta/i);
});

test('routine shows snack every day and lunch on weekends', () => {
  const O = load();
  const sat = O.plan.itemsFor(O.util.parseKey('2027-01-02')).filter(it => it.kind === 'meal').map(it => it.id);
  assert.deepEqual(JSON.parse(JSON.stringify(sat.sort())), ['breakfast', 'dinner', 'lunch-weekend', 'snack']);
  const mon = O.plan.itemsFor(O.util.parseKey('2027-01-04')).filter(it => it.kind === 'meal').map(it => it.id);
  assert.deepEqual(JSON.parse(JSON.stringify(mon.sort())), ['breakfast', 'dinner', 'lunch', 'snack']);
});

test('rotation rows label weekday dinners and groceries count each dinner once', () => {
  const O = load();
  const d = O.util.parseKey('2027-01-04');
  const rows = O.plan.rotationRows(d).map(r => [r.slotKey, r.id, r.daysLabel || '']);
  assert.deepEqual(JSON.parse(JSON.stringify(rows)), [
    ['breakfast', 'simple-breakfast-eggs', ''],
    ['lunch', 'simple-lunch-turkey', ''],
    ['snack', 'simple-snack-yogurt', ''],
    ['dinner', 'simple-dinner-chicken-rice', 'Sun, Mon & Thu'],
    ['dinner', 'simple-dinner-beef-potato', 'Tue & Sat'],
    ['dinner', 'simple-dinner-turkey-pasta', 'Wed & Fri']
  ]);
  const items = O.plan.groceryList(d).flatMap(g => g.items.map(i => i.item));
  assert.equal(items.length, 26);
  assert.equal(new Set(items).size, items.length);
  const v = O.plan.validate(plan);
  assert.equal(v.ok, true, JSON.stringify(v));
});

test('no beans, lentils, chickpeas, fish or bell peppers in the plan', () => {
  const txt = JSON.stringify(food.meals) + JSON.stringify(food.rotation);
  assert.doesNotMatch(txt, /\b(beans|lentils?|chickpeas?|tuna|fish|salmon)\b/i);
  assert.doesNotMatch(txt, /bell pepper|peppers and onions|sliced onion or pepper/i);
});

test('upgrade card follows the weekly schedule from Jan 1', () => {
  const O = load();
  const up = food.upgrades;
  assert.equal(up.steps.length, 3);
  assert.match(up.steps[1].title, /Onions/);
  assert.doesNotMatch(JSON.stringify(up.steps), /bell pepper|peppers and/i);
  assert.match(up.optional.detail, /night before/);
  assert.equal(typeof O.food.upgradeCard, 'function');
});

test('daily check: hidden before Jan 1, body text by training day, week count of full days', () => {
  const O = load({ checks: {
    '2027-01-01': ['msb-mind', 'msb-spirit', 'msb-body'],
    '2027-01-02': ['msb-mind', 'msb-spirit'],
    '2027-01-03': ['msb-mind', 'msb-spirit', 'msb-body']
  } });
  const dc = O.today.dailyCheckData;
  assert.equal(dc(O.util.parseKey('2026-12-31')), null);
  const fri = dc(O.util.parseKey('2027-01-01'));
  assert.equal(fri.items.length, 3);
  assert.equal(fri.items[2].detail, 'A 20-min walk, easy bike or stretching');
  assert.equal(fri.full, 1);
  assert.equal(fri.counted, 2); // Fri and Sat of the week starting Sun Dec 27, from the Jan 1 start
  const sat = dc(O.util.parseKey('2027-01-02'));
  assert.equal(sat.items[2].detail, "Today's workout");
  assert.equal(sat.items[0].done, true);
  assert.equal(sat.items[2].done, false);
  const mon = dc(O.util.parseKey('2027-01-04'));
  assert.equal(mon.full, 1); // Sun Jan 3
  assert.equal(mon.counted, 7);
});
