'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness');

function makeGrowth(growth, data) {
  const seed = { data: Object.assign({ growth, writing: [], settings: {} }, data || {}) };
  const { Opus } = loadOpus(['js/core.js', 'js/tabs/growth.js'], seed);
  return { G: Opus.growth._, Store: Opus.store };
}

test('pendingGetToKnow stays hidden and does not increment section numeral when missing', () => {
  for (const g of [null, {}, { course: { state: { stage: 'reading' } }, notes: [{ date: '2026-12-30', text: 'Regular note' }] }]) {
    const { G } = makeGrowth(g);
    let calls = 0;
    assert.equal(G.pendingGetToKnow(g), null);
    assert.equal(G.getToKnowCard(g, () => { calls++; return 'II'; }), null);
    assert.equal(calls, 0);
  }
});

test('pendingGetToKnow reads from course.state.getToKnow and hides once answered or skipped', () => {
  const g = {
    course: {
      state: {
        stage: 'reading',
        getToKnow: { id: 'gtk-1', question: 'What tends to knock your week off track?', date: '2026-12-30' }
      }
    }
  };
  const env1 = makeGrowth(g);
  const q = env1.G.pendingGetToKnow(g);
  assert.ok(q);
  assert.equal(q.source, 'course.state');
  assert.equal(q.ref, 'gtk:gtk-1');
  assert.equal(q.question, 'What tends to knock your week off track?');

  let calls = 0;
  const card = env1.G.getToKnowCard(g, () => { calls++; return 'II'; });
  assert.ok(card);
  assert.equal(calls, 1);

  // Answered via existing Growth writing log -> hidden
  const env2 = makeGrowth(g, {
    writing: [{ id: 'w1', date: '2026-12-30', kind: 'reply', on: 'gtk:gtk-1', prompt: q.question, text: 'Long overtime days.', words: 3, sentences: 1 }]
  });
  assert.equal(env2.G.pendingGetToKnow(g), null);

  // Skipped via settings.gtkSkipped -> hidden
  const env3 = makeGrowth(g, { settings: { gtkSkipped: ['gtk:gtk-1'] } });
  assert.equal(env3.G.pendingGetToKnow(g), null);
});

test('pendingGetToKnow supports notes with kind get-to-know or getToKnow field and shows at most one', () => {
  const g = {
    notes: [
      { id: 'n1', date: '2026-12-20', kind: 'get-to-know', text: 'Who do you respect most?' },
      { id: 'n2', date: '2026-12-29', kind: 'note', text: 'Good work this week.', getToKnow: 'What are you drawn to right now?' }
    ]
  };
  const { G } = makeGrowth(g);
  const q = G.pendingGetToKnow(g);
  assert.ok(q);
  assert.equal(q.source, 'notes');
  assert.equal(q.ref, 'note:n2');
  assert.equal(q.question, 'What are you drawn to right now?');
});
