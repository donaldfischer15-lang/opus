const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus } = require('./harness');

function makeCoreEnv() {
  return loadOpus(['js/core.js', 'js/ui.js', 'js/tabs/pursuits.js']);
}

test('Cooper: walk-cooper is hidden from daily homeDue while other items stay visible', () => {
  const { Opus, win, storage } = makeCoreEnv();
  Opus.store.data.plan = {
    home: {
      items: [
        { id: 'walk-cooper', title: 'Walk Cooper', every: 'daily', time: '17:20' },
        { id: 'litter', title: 'Scoop litter', every: 'daily', time: '19:00' },
        { id: 'hidden-one', title: 'Hidden task', every: 'daily', hidden: true }
      ]
    }
  };
  const due = Opus.plan.homeDue(new Date(2026, 11, 31));
  assert.equal(Opus.plan.isHiddenHomeItem({ id: 'walk-cooper' }), true);
  assert.deepEqual(Array.from(due.map(x => x.id)), ['litter']);
});

test('Tabs migration: saved home tab migrates to pursuits in Home slot', () => {
  const { Opus, win, storage } = makeCoreEnv();
  assert.deepEqual(Array.from(Opus.store.data.settings.tabs), ['today', 'food', 'train', 'money', 'pursuits', 'growth']);
  storage.setItem('opus.v1', JSON.stringify({
    settings: { tabs: ['today', 'food', 'train', 'money', 'home', 'growth'] }
  }));
  Opus.store.load();
  assert.deepEqual(Array.from(Opus.store.data.settings.tabs), ['today', 'food', 'train', 'money', 'pursuits', 'growth']);
});

test('Pursuits reading: mergeBooks combines Q1 texts, Cassius reading, and custom books', () => {
  const { Opus } = makeCoreEnv();
  const { mergeBooks } = Opus.pursuits._;
  const g = {
    course: { state: { term: { mainTexts: ['Gospel of Mark', 'Proverbs', 'Enchiridion'] } } },
    reading: [
      { id: 'enchiridion', title: 'Enchiridion', author: 'Epictetus', shelf: 'foundation', status: 'reading' },
      { id: 'meditations', title: 'Meditations', author: 'Marcus Aurelius', shelf: 'foundation', status: 'next' }
    ]
  };
  const mine = [{ id: 'book-sagan', title: 'Cosmos', author: 'Carl Sagan', pages: 384 }];
  const merged = mergeBooks(g, mine);
  const ids = merged.map(b => b.id);
  assert.ok(ids.includes('gospel-of-mark'));
  assert.ok(ids.includes('proverbs'));
  assert.ok(ids.includes('enchiridion'));
  assert.ok(ids.includes('book-sagan'));
  assert.equal(merged.find(b => b.id === 'enchiridion').q1, true);
  assert.equal(merged.find(b => b.id === 'book-sagan').source, 'mine');
});

test('Pursuits reading: recordReadingSession tracks sessions, delta, chapter, and rolling avgPages', () => {
  const { Opus } = makeCoreEnv();
  const { recordReadingSession } = Opus.pursuits._;
  const r1 = recordReadingSession(null, { id: 'enchiridion', title: 'Enchiridion', delta: 10, chapter: 'Sec. 1-5', date: '2026-12-30' });
  assert.equal(r1.rec.page, 10);
  assert.equal(r1.deltaPages, 10);
  assert.equal(r1.rec.sessions.length, 1);
  assert.equal(r1.rec.avgPages, 10);

  const r2 = recordReadingSession(r1.rec, { id: 'enchiridion', page: 30, chapter: 'Sec. 6-15', date: '2026-12-31' });
  assert.equal(r2.rec.page, 30);
  assert.equal(r2.deltaPages, 20);
  assert.equal(r2.rec.sessions.length, 2);
  assert.equal(r2.rec.avgPages, 15);
});

test('Pursuits reading: adaptive discussionQuestions size depth to session pace or completion', () => {
  const { Opus } = makeCoreEnv();
  const { discussionQuestions } = Opus.pursuits._;
  const bk = { id: 'meditations', title: 'Meditations' };
  const s = discussionQuestions(bk, 8, false);
  const m = discussionQuestions(bk, 18, false);
  const d = discussionQuestions(bk, 32, false);
  const fin = discussionQuestions(bk, 5, true);
  assert.equal(s.tier, 'small');
  assert.equal(s.questions.length, 1);
  assert.equal(m.tier, 'medium');
  assert.equal(m.questions.length, 2);
  assert.equal(d.tier, 'deep');
  assert.equal(d.questions.length, 3);
  assert.equal(fin.tier, 'deep');
  assert.equal(fin.questions.length, 3);
});

test('Pursuits hobbies: defaults include recurve bow, cooking, training Cooper, painting, and boxing', () => {
  const { Opus } = makeCoreEnv();
  const { defaultHobbies } = Opus.pursuits._;
  const hs = defaultHobbies();
  assert.deepEqual(Array.from(hs.map(x => x.id)), ['recurve-bow', 'cooking', 'training-cooper', 'painting', 'boxing']);
  assert.equal(hs[0].status, 'active');
  assert.equal(hs[1].status, 'active');
  assert.equal(hs[2].status, 'active');
  assert.equal(hs[3].status, 'maybe');
  assert.equal(hs[4].status, 'later');
  for (const h of hs) {
    assert.ok(h.next && h.next.length > 5);
    assert.ok(h.firstStep && h.firstStep.length > 5);
  }
});

test('Dictate helper: inserts at cursor, toggles off cleanly, and handles unsupported gracefully', () => {
  const { Opus, ctx } = makeCoreEnv();
  const { ui } = Opus;
  const ta = { value: 'Hello', selectionStart: 5, selectionEnd: 5, focus() {}, setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; } };
  ui.insertTextAtCursor(ta, 'world');
  assert.equal(ta.value, 'Hello world');

  // Unsupported SpeechRecognition marks unsupported, does not throw, and does not stick in dictating state
  const added = [];
  const btn = { hidden: true, textContent: 'Dictate', classList: { add(c) { added.push(c); }, remove() {} }, setAttribute() {} };
  ui.dictate(btn, ta);
  assert.equal(btn.hidden, false);
  assert.ok(added.includes('unsupported'));
  btn.onclick();
  assert.equal(ui.dictating(), false);

  // Mock SpeechRecognition: start, receive final result, toggle off
  let inst = null;
  class FakeSR {
    constructor() { inst = this; this.stopped = false; }
    start() { this.started = true; }
    stop() { this.stopped = true; if (this.onend) this.onend(); }
    abort() { this.stopped = true; if (this.onend) this.onend(); }
  }
  ctx.window.SpeechRecognition = FakeSR;
  let inputs = 0;
  const btn2 = { hidden: true, textContent: 'Dictate', classList: { add() {}, remove() {} }, setAttribute() {} };
  ui.dictate(btn2, ta, { onInput: () => { inputs++; } });
  btn2.onclick();
  assert.equal(ui.dictating(), true);
  assert.equal(btn2.textContent, 'Stop');
  inst.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: 'again' } }] });
  assert.equal(ta.value, 'Hello world again');
  assert.equal(inputs, 1);
  // Second tap toggles off cleanly
  btn2.onclick();
  assert.equal(ui.dictating(), false);
  assert.equal(btn2.textContent, 'Dictate');
});

test('Completion feedback: ui.complete records entry, fires onComplete hook, and lists completionsToday', () => {
  const { Opus, win, storage } = makeCoreEnv();
  const seen = [];
  const off = Opus.ui.onComplete(e => seen.push(e));
  const rec = Opus.ui.complete({ kind: 'reading', label: 'Reading logged', detail: 'Meditations · +10p' });
  assert.equal(rec.kind, 'reading');
  assert.equal(seen.length, 1);
  assert.equal(Opus.ui.completionsToday().length, 1);
  assert.equal(Opus.ui.completionsToday()[0].label, 'Reading logged');
  off();
});
