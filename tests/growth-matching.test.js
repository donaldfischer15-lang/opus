'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus, plain } = require('./harness');

function makeGrowth(data) {
  const { Opus } = loadOpus(['js/core.js', 'js/tabs/growth.js'], { data });
  return { G: Opus.growth._, Store: Opus.store };
}

test('resolvePrompts: plan wins over untagged/stale growth prompts; falls back when empty or unit matches', () => {
  const { G } = makeGrowth({});
  const planP = ['Logic prompt 1', 'Logic prompt 2'];
  const growthP = ['Old general 1', 'Old general 2'];

  // plan wins when growth prompt has no matching unit
  let r = G.resolvePrompts({
    planPrompts: planP,
    growthPrompts: growthP,
    growthTodayPrompt: 'Old today',
    growthUnit: null,
    courseCurrent: 'logic-1',
    dayNum: 1
  });
  assert.equal(r.source, 'plan');
  assert.deepEqual(plain(r.prompts), planP);
  assert.equal(r.index, 1);

  // falls back to growth when plan prompts empty
  r = G.resolvePrompts({
    planPrompts: [],
    growthPrompts: growthP,
    growthTodayPrompt: 'Growth today',
    growthUnit: null,
    courseCurrent: 'logic-1',
    dayNum: 1
  });
  assert.equal(r.source, 'growth');
  assert.equal(r.prompts[0], 'Growth today');
  assert.equal(r.index, 0);

  // growth wins when explicit prompt unit matches course.current
  r = G.resolvePrompts({
    planPrompts: planP,
    growthPrompts: growthP,
    growthTodayPrompt: 'Logic 1 live prompt',
    growthUnit: 'logic-1',
    courseCurrent: 'logic-1',
    dayNum: 0
  });
  assert.equal(r.source, 'growth');
  assert.equal(r.prompts[0], 'Logic 1 live prompt');

  // explicit prompt always wins
  r = G.resolvePrompts({ explicitPrompt: 'Answer this exact question', planPrompts: planP, growthPrompts: growthP });
  assert.deepEqual(plain(r.prompts), ['Answer this exact question']);
  assert.equal(r.index, 0);
});

test('answerTo prefers id, then lessonId, then legacy kind+prompt fallback', () => {
  const { G } = makeGrowth({
    writing: [
      { id: 'w-old', date: '2026-11-24', kind: 'lesson', prompt: 'What is a claim?', text: 'Legacy answer', words: 2 },
      { id: 'w-new', date: '2026-12-01', kind: 'lesson', lessonId: 'L-10', prompt: 'Reworded prompt', text: 'Linked answer', words: 2 },
      { id: 'w-seal', date: '2026-12-02', kind: 'seal', prompt: 'What is a claim?', text: 'Seal answer', words: 2 }
    ]
  });

  assert.equal(G.answerTo('lesson', 'anything', { id: 'w-old' }).id, 'w-old');
  assert.equal(G.answerTo('lesson', 'completely different text', { lessonId: 'L-10' }).id, 'w-new');
  assert.equal(G.answerTo('lesson', 'What is a claim?').id, 'w-old');
  assert.equal(G.answerTo('seal', 'What is a claim?').id, 'w-seal');
  assert.equal(G.answerTo('recall', 'What is a claim?'), null);
});

test('noteOnWriting prefers writing:<id> over legacy kind:date fallback', () => {
  const { G } = makeGrowth({
    growth: {
      notes: [
        { date: '2026-11-25', on: 'lesson:2026-11-24', text: 'Legacy date note' },
        { date: '2026-12-02', on: 'writing:w-42', text: 'ID-linked note' },
        { date: '2026-11-26', on: 'writing', text: 'Untagged legacy note' }
      ]
    }
  });

  assert.equal(G.noteOnWriting({ id: 'w-42', kind: 'lesson', date: '2026-11-24' }).text, 'ID-linked note');
  assert.equal(G.noteOnWriting({ id: 'w-99', kind: 'lesson', date: '2026-11-24' }).text, 'Legacy date note');
  assert.equal(G.noteOnWriting({ kind: 'lesson', date: '2026-11-24' }).text, 'Legacy date note');
  assert.equal(G.noteOnWriting({ date: '2026-11-20' }).text, 'Untagged legacy note');
});

test('proofOf supports writing:<id> and legacy writing:DATE:kind:unit references', () => {
  const { G } = makeGrowth({
    writing: [
      { id: 'abc123', date: '2026-11-24', kind: 'piece', unit: 'logic-1', text: 'Unit piece', words: 2 }
    ]
  });

  assert.equal(G.proofOf('writing:abc123').text, 'Unit piece');
  assert.equal(G.proofOf('writing:2026-11-24:piece:logic-1').id, 'abc123');
  assert.equal(G.proofOf('writing:2026-11-24:teachback:logic-1'), null);
});

test('saveWriting generates an id on create and preserves it when editing in place', () => {
  const { G, Store } = makeGrowth({ writing: [] });
  const first = G.saveWriting({ date: '2026-12-28', kind: 'reply', on: 'note:n1', text: 'First draft', words: 2 });
  assert.ok(first.id && typeof first.id === 'string');

  const edited = G.saveWriting({ date: '2026-12-28', kind: 'reply', on: 'note:n1', text: 'Edited draft', words: 2 });
  assert.equal(edited.id, first.id);
  assert.equal(Store.data.writing.length, 1);
  assert.equal(Store.data.writing[0].text, 'Edited draft');
});
