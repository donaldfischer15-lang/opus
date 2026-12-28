'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus, plain } = require('./harness');

function makeGrowth(data) {
  const { Opus } = loadOpus(['js/core.js', 'js/tabs/growth.js'], { data });
  return { G: Opus.growth._, Store: Opus.store };
}

test('courseState parses valid state and safely handles missing or malformed values', () => {
  const { G } = makeGrowth({});
  assert.equal(G.courseState(null), null);
  assert.equal(G.courseState({ course: {} }), null);
  assert.equal(G.courseState({ course: { state: 'bad' } }), null);

  const st = G.courseState({
    course: {
      state: {
        stage: 'TeachBack',
        lastAnswerId: 'w-10',
        pendingTurn: 'w-10',
        replyBy: 'grok',
        askedAt: '2026-12-27T16:30:00Z',
        messagesToday: 1,
        seq: 7
      }
    }
  });
  assert.deepEqual(plain(st), {
    stage: 'teachback',
    lastAnswerId: 'w-10',
    pendingTurn: 'w-10',
    replyBy: 'grok',
    askedAt: '2026-12-27T16:30:00Z',
    messagesToday: 1,
    seq: 7
  });
});

test('replyOwed gate: fresh answer (<24h), late answer (>=24h), and replied answer', () => {
  const { G } = makeGrowth({});
  const nowMs = Date.parse('2026-12-28T18:00:00Z');
  const lesson = { date: '2026-12-27', form: 'Cold answer', question: 'What is valid?' };

  // fresh answer (<24h)
  let r = G.replyOwed({
    lesson,
    answer: { id: 'w-1', date: '2026-12-28', at: '2026-12-28T10:00:00Z', text: 'Answer' },
    note: null,
    state: null,
    nowMs
  });
  assert.equal(r.owed, true);
  assert.equal(r.late, false);
  assert.equal(r.label, 'Saved. I’ll answer here.');

  // late answer (>=24h)
  r = G.replyOwed({
    lesson,
    answer: { id: 'w-1', date: '2026-12-26', at: '2026-12-26T10:00:00Z', text: 'Answer' },
    note: null,
    state: null,
    nowMs
  });
  assert.equal(r.owed, true);
  assert.equal(r.late, true);
  assert.equal(r.label, 'I still owe you a reply.');

  // replied -> cleared
  r = G.replyOwed({
    lesson,
    answer: { id: 'w-1', date: '2026-12-26', at: '2026-12-26T10:00:00Z', text: 'Answer' },
    note: { date: '2026-12-27', on: 'writing:w-1', text: 'Reply' },
    state: { pendingTurn: 'w-1' },
    nowMs
  });
  assert.equal(r.owed, false);
  assert.equal(r.pendingTurn, null);
});

test('readOnly(l) clears pendingTurn on Friday Thought and Quiet day', () => {
  const { G } = makeGrowth({
    growth: {
      lesson: { date: '2026-12-25', form: 'Thought', title: 'Friday thought', body: 'Just sit with this.' },
      course: {
        current: 'logic-1',
        subjects: [],
        state: { stage: 'reading', pendingTurn: 'w-99', askedAt: '2026-12-20T12:00:00Z' }
      },
      notes: []
    }
  });
  assert.equal(G.readOnly({ form: 'Thought' }), true);
  assert.equal(G.readOnly({ form: 'Quiet day' }), true);
  assert.equal(G.readOnly({ form: 'Cold answer' }), false);
  assert.equal(G.effectivePendingTurn({
    lesson: { form: 'Thought', date: '2026-12-25' },
    course: { state: { pendingTurn: 'w-99' } }
  }), null);
  assert.equal(G.effectivePendingTurn({
    lesson: { form: 'Quiet day', date: '2026-12-26' },
    course: { state: { pendingTurn: 'w-99' } }
  }), null);
  assert.equal(G.replyOwed({
    lesson: { form: 'Thought', date: '2026-12-25' },
    answer: { id: 'w-99', date: '2026-12-20' },
    state: { pendingTurn: 'w-99' },
    nowMs: Date.parse('2026-12-28T18:00:00Z')
  }).owed, false);
});

test('restartPending guards stale pre-restart sitting without overriding mind.paused', () => {
  const { G } = makeGrowth({});
  // Paused takes precedence (pause card shows instead)
  assert.equal(G.restartPending({ paused: '2026-11-30', restart: '2026-12-28' }, '2026-11-30'), false);
  // Active restart hides older Nov 30 Debate sitting
  assert.equal(G.restartPending({ restart: '2026-12-28' }, '2026-11-30'), true);
  assert.equal(G.restartPending({ restart: '2026-12-28' }, ''), true);
  // Once fresh sitting lands on/after restart date, show it
  assert.equal(G.restartPending({ restart: '2026-12-28' }, '2026-12-28'), false);
  assert.equal(G.restartPending({ restart: '2026-12-28' }, '2026-12-29'), false);
  // No restart flag
  assert.equal(G.restartPending({}, '2026-11-30'), false);
});

test('legacy Nov 24 writing entry without id works across answerTo, noteOnWriting, and Cold→Piece→Teach-back', () => {
  const legacyCold = { date: '2026-11-24', kind: 'lesson', unit: 'logic-1', prompt: 'What makes a claim solid?', text: 'Reasons that actually support it.', words: 5 };
  const piece = { id: 'p-1', date: '2026-12-01', kind: 'piece', unit: 'logic-1', text: 'A solid claim follows from true premises.', words: 7 };
  const { G } = makeGrowth({
    writing: [legacyCold, piece],
    growth: {
      course: {
        current: 'logic-1',
        subjects: [{ id: 'logic', name: 'Logic', units: [{ n: 1, title: 'Arguments', state: 'current' }] }]
      },
      notes: [{ date: '2026-11-25', on: 'lesson:2026-11-24', text: 'Good start — name the gap.' }]
    }
  });
  assert.equal(G.answerTo('lesson', 'What makes a claim solid?', { minDate: '2026-11-24' }).date, '2026-11-24');
  assert.equal(G.noteOnWriting(legacyCold).text, 'Good start — name the gap.');
  const cpt = G.coldPieceTeach({
    course: {
      current: 'logic-1',
      subjects: [{ id: 'logic', name: 'Logic', units: [{ n: 1, title: 'Arguments', state: 'current' }] }]
    }
  });
  assert.equal(cpt.cold.date, '2026-11-24');
  assert.equal(cpt.piece.id, 'p-1');
  assert.equal(cpt.teach, null);
});

test('older legacy answer + newer sitting with same prompt is not owed and does not leak into another unit', () => {
  const legacyNov24 = { date: '2026-11-24', kind: 'lesson', prompt: 'What is a claim?', text: 'Old pre-pause answer', words: 4 };
  const { G } = makeGrowth({
    writing: [legacyNov24],
    growth: {
      lesson: { date: '2026-12-28', form: 'Cold answer', question: 'What is a claim?', unit: 'logic-1' },
      notes: []
    }
  });
  // Legacy fallback with minDate = lesson.date ignores pre-pause Nov 24 entry
  assert.equal(G.answerTo('lesson', 'What is a claim?', { minDate: '2026-12-28' }), null);
  assert.equal(G.answerForLesson({ date: '2026-12-28', form: 'Cold answer', question: 'What is a claim?', unit: 'logic-1' }), null);
  assert.equal(G.answerForLesson({ date: '2026-11-24', form: 'Cold answer', question: 'What is a claim?', unit: 'logic-1' }).date, '2026-11-24');
  assert.equal(G.replyOwed({
    lesson: { date: '2026-12-28', form: 'Cold answer', question: 'What is a claim?' },
    answer: G.answerForLesson({ date: '2026-12-28', form: 'Cold answer', question: 'What is a claim?' }),
    note: null,
    state: null,
    nowMs: Date.parse('2026-12-28T18:00:00Z')
  }).owed, false);
  // mind.restart also gates legacy entries even when lesson.date is earlier
  const { G: Gr } = makeGrowth({
    writing: [legacyNov24],
    growth: { lesson: { date: '2026-11-24', form: 'Cold answer', question: 'What is a claim?' }, notes: [] }
  });
  const restartPlan = loadRestartPlan();
  assert.equal(restartPlan.answerForLesson({ date: '2026-11-24', form: 'Cold answer', question: 'What is a claim?' }), null);
  assert.equal(Gr.answerForLesson({ date: '2026-11-24', form: 'Cold answer', question: 'What is a claim?' }).date, '2026-11-24');
  // coldPieceTeach does not fall back to another unit's or untagged cold answer when current unit is set
  const cpt = G.coldPieceTeach({
    course: {
      current: 'ethics-1',
      subjects: [{ id: 'ethics', name: 'Ethics', units: [{ n: 1, title: 'Character', state: 'current' }] }]
    }
  });
  assert.equal(cpt.cold, null);
  // courseState accepts 'study' as canonical alias of 'reading'
  assert.equal(G.courseState({ course: { state: { stage: 'study' } } }).stage, 'reading');
});

function loadRestartPlan() {
  const { Opus } = loadOpus(['js/core.js', 'js/tabs/growth.js'], {
    plan: { format: 'opus-plan', version: 1, mind: { restart: '2026-12-28' } },
    data: {
      writing: [{ date: '2026-11-24', kind: 'lesson', prompt: 'What is a claim?', text: 'Old pre-pause answer', words: 4 }]
    }
  });
  return Opus.growth._;
}
