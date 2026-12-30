'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness');

test('weekGlanceData computes 7-day completion ratios and training indicators without mutating state', () => {
  const plan = {
    format: 'opus-plan',
    version: 1,
    schedule: { wake: '05:00', lightsOut: '21:30', workdays: ['mon', 'tue', 'wed', 'thu', 'fri'] },
    routine: [
      { id: 'a', title: 'Task A', part: 'morning' },
      { id: 'b', title: 'Task B', part: 'evening' }
    ],
    training: {
      schedule: { tue: 'lower-b', thu: 'upper-b' },
      workouts: {
        'lower-b': { name: 'Lower B', blocks: [] },
        'upper-b': { name: 'Upper B', blocks: [] }
      }
    }
  };
  const data = {
    checks: {
      '2026-12-28': ['a', 'b'], // Mon 2/2
      '2026-12-29': ['a']       // Tue 1/2
    },
    workouts: [
      { id: 'w1', workout: 'lower-b', date: '2026-12-29', sets: [] }, // Tue trained
      { id: 'w2', workout: 'free', date: '2026-12-31', sets: [] }     // Thu custom does not mark planned Upper B trained
    ]
  };
  const { Opus } = loadOpus(['js/core.js', 'js/training.js', 'js/tabs/today.js'], { plan, data });
  const wed = Opus.util.parseKey('2026-12-30');
  const days = Opus.today._.weekGlanceData(wed);
  assert.equal(days.length, 7);
  assert.equal(days[0].key, '2026-12-27'); // Sun
  assert.equal(days[1].pct, 1);            // Mon 2/2
  assert.equal(days[2].pct, 0.5);          // Tue 1/2
  assert.equal(days[2].workout, 'Lower B');
  assert.equal(days[2].trained, true);
  assert.equal(days[3].isToday, true);     // Wed
  assert.equal(days[4].future, true);      // Thu
  assert.equal(days[4].workout, 'Upper B');
  assert.equal(days[4].trained, false);
});
