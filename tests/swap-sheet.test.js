'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus, plain } = require('./harness');

function makeTrain(exercises) {
  const plan = {
    format: 'opus-plan',
    version: 1,
    training: {
      exercises: exercises || {
        squat: { name: 'Back squat', type: 'compound', load: 'barbell-lower', swaps: ['leg-press', 'bulgarian-split-squat'] },
        'leg-press': { name: 'Leg press', type: 'compound', load: 'machine' },
        incline: { name: 'Incline dumbbell press', type: 'compound', load: 'dumbbell', cue: 'Elbows tucked. Swap: Machine chest press / Feet-elevated push-up' },
        row: { name: 'Chest-supported row', type: 'accessory', load: 'machine', cue: 'Pause at chest. Swap 1: Seated cable row; Swap 2: One-arm backpack row' },
        fly: { name: 'Cable fly', type: 'isolation', load: 'cable' }
      },
      workouts: {
        a: {
          name: 'Day A',
          blocks: [
            { ex: 'squat', sets: 3, reps: [6, 8] },
            { ex: 'incline', sets: 3, reps: [6, 8] },
            { ex: 'row', sets: 3, reps: [8, 10] },
            { ex: 'fly', sets: 3, reps: [12, 15] }
          ]
        }
      }
    }
  };
  const { Opus } = loadOpus(['js/core.js', 'js/training.js', 'js/library.js', 'js/tabs/train.js'], { plan, data: { workouts: [] } });
  return { Opus, T: Opus.train._, Plan: Opus.plan };
}

test('parseSwapCue extracts up to 2 alternatives from common cue formats', () => {
  const { T } = makeTrain();
  assert.deepEqual(plain(T.parseSwapCue('Chest up. Swap: Leg press / Bulgarian split squat')), ['Leg press', 'Bulgarian split squat']);
  assert.deepEqual(plain(T.parseSwapCue('Swaps: Machine chest press, Feet-elevated push-up, Extra')), ['Machine chest press', 'Feet-elevated push-up']);
  assert.deepEqual(plain(T.parseSwapCue('Swap 1: Seated cable row; Swap 2: One-arm backpack row')), ['Seated cable row', 'One-arm backpack row']);
  assert.deepEqual(plain(T.parseSwapCue('Alt: Reverse lunges or Bodyweight split squat')), ['Reverse lunges', 'Bodyweight split squat']);
  assert.deepEqual(plain(T.parseSwapCue('Keep shoulder blades pinned.')), []);
  assert.deepEqual(plain(T.parseSwapCue('')), []);
});

test('swapOptions prefers structured swaps field, falls back to cue, then returns muscle for picker fallback', () => {
  const { T } = makeTrain();

  // Structured swaps field
  const s1 = T.swapOptions({ ex: 'squat', sets: 3, reps: [6, 8] });
  assert.equal(s1.source, 'field');
  assert.equal(s1.swaps.length, 2);
  assert.equal(s1.swaps[0].id, 'leg-press');
  assert.equal(s1.swaps[0].inPlan, true);
  assert.equal(s1.swaps[1].name, 'Bulgarian split squat');

  // Block-level swaps override exercise-level swaps
  const sBlock = T.swapOptions({ ex: 'squat', sets: 3, reps: [6, 8], swaps: ['leg-extension'] });
  assert.equal(sBlock.source, 'field');
  assert.equal(sBlock.swaps.length, 1);
  assert.equal(sBlock.swaps[0].id, 'leg-extension');

  // Cue-parsed swaps
  const s2 = T.swapOptions({ ex: 'incline', sets: 3, reps: [6, 8] });
  assert.equal(s2.source, 'cue');
  assert.equal(s2.swaps.length, 2);
  assert.equal(s2.swaps[0].name, 'Machine chest press');
  assert.equal(s2.swaps[1].name, 'Feet-elevated push-up');

  // Numbered Swap 1 / Swap 2 cue
  const s3 = T.swapOptions({ ex: 'row', sets: 3, reps: [8, 10] });
  assert.equal(s3.source, 'cue');
  assert.equal(s3.swaps.length, 2);
  assert.equal(s3.swaps[0].name, 'Seated cable row');
  assert.equal(s3.swaps[1].name, 'One-arm backpack row');

  // No pre-mapped swaps -> returns muscle for filtered picker fallback
  const s4 = T.swapOptions({ ex: 'fly', sets: 3, reps: [12, 15] });
  assert.equal(s4.source, 'none');
  assert.equal(s4.swaps.length, 0);
  assert.equal(s4.muscle, 'chest');
});

test('applySwap replaces block exercise, moves logged sets and extras, clears stale cue/swaps', () => {
  const { T } = makeTrain();
  const s = T.newSession('a', '2026-12-30');
  const blk = s.blocks[0];
  blk.cue = 'Old cue';
  blk.swaps = ['leg-press'];
  s.logged.push({ ex: 'squat', set: 0, weight: 185, reps: 6 });
  s.extra.squat = 1;
  s.draft.squat = { 1: { w: 185, r: 6 } };

  // Cannot swap into an exercise already in the session
  const blocked = T.applySwap(s, blk, 'incline');
  assert.equal(blocked.ok, false);
  assert.equal(blk.ex, 'squat');

  const ok = T.applySwap(s, blk, 'leg-press');
  assert.equal(ok.ok, true);
  assert.equal(blk.ex, 'leg-press');
  assert.equal(blk.start, null);
  assert.equal(blk.cue, undefined);
  assert.equal(blk.swaps, undefined);
  assert.equal(s.logged[0].ex, 'leg-press');
  assert.equal(s.extra['leg-press'], 1);
  assert.equal(s.extra.squat, undefined);
  assert.equal(s.draft.squat, undefined);
});
