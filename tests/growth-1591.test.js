'use strict';
// Opus 1.59.1 Growth: reading comes first, and no surprise second card after Done.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadOpus } = require('./harness.js');

function withClock(ctx, y, m, d, hh, mm, fn) {
  const RealDate = vm.runInContext('Date', ctx);
  const fixedMs = new RealDate(y, m - 1, d, hh, mm, 0, 0).getTime();
  class FakeDate extends RealDate {
    constructor(...args) {
      if (args.length === 0) super(fixedMs);
      else super(...args);
    }
    static now() { return fixedMs; }
  }
  ctx.Date = FakeDate;
  try { return fn(); }
  finally { ctx.Date = RealDate; }
}

function makeEnv(seed) {
  const s = Object.assign({ plan: { name: 'Donald plan', mind: {} }, data: {} }, seed || {});
  return loadOpus(['js/core.js', 'js/skills.js', 'js/memory.js', 'js/listen.js', 'js/tabs/pursuits.js', 'js/tabs/growth.js'], s);
}

// Live shape: Cassius's first card is dated Monday Jan 4, so Sat Jan 2 has no entry for today.
function liveGrowth() {
  return {
    format: 'opus-growth', version: 2, updated: '2027-01-02T01:29:27Z',
    reading: [
      { id: 'enchiridion', title: 'Enchiridion', author: 'Epictetus', status: 'next', shelf: 'foundation' },
      { id: 'meditations', title: 'Meditations', author: 'Marcus Aurelius', status: 'next', shelf: 'foundation' }
    ],
    notes: [],
    course: {
      state: {
        seq: 3,
        messagesDate: '2027-01-01',
        term: { name: 'Q1 2027', start: '2027-01-01', mainTexts: ['Gospel of Mark', 'Proverbs', 'Epictetus, Enchiridion'] },
        learningStyle: { start: '2027-01-01', end: '2027-01-21' },
        q1Weeks: [
          { week: 1, dates: '2027-01-01 to 2027-01-07', question: 'Who is Jesus in Mark, and what does he do first?', reading: "Mark 1–2; Epictetus, Enchiridion 1 (what's up to us)" }
        ],
        today: {
          date: '2027-01-04', week: 1, kind: 'ask', notice: null,
          morning: {
            slot: 'morning', passage: { book: 'gospel-of-mark', ref: 'Mark 1' },
            idea: 'Mark opens with Jesus beginning his public work.',
            ask: 'Think today about what Jesus does first in Mark, and what that shows about who he is.',
            answerMode: 'voice', recall: null, listen: 'Good morning.', full: null, method: 'listen'
          },
          evening: {
            slot: 'evening', passage: { book: 'enchiridion', ref: 'Enchiridion 1' },
            idea: 'Epictetus separates what is up to us from what is not.',
            ask: 'Meditate, then read 5–10 pages, starting with Enchiridion 1.',
            answerMode: 'done', recall: null, listen: null, full: 'Explain the line.', method: 'say-it-back'
          }
        }
      }
    }
  };
}

test('1.59.1 fallback with nothing read is one reading-first card at 9am and at 7pm', () => {
  for (const hour of [9, 19]) {
    const g = liveGrowth();
    const { Opus, ctx } = makeEnv({ data: { growth: g, reading: [{ id: 'enchiridion', page: 0, startPage: 0, sessions: [] }] } });
    withClock(ctx, 2027, 1, 2, hour, 0, () => {
      const st = Opus.growth._.selectGrowthState(g, new ctx.Date());
      assert.equal(st.mode, 'fallback');
      assert.equal(st.current.readingFirstCard, true, 'hour ' + hour);
      assert.equal(st.current.startLine, 'Start here: read Mark 1 (about 10 min)');
      assert.equal(st.current.afterRead, 'Who is Jesus in Mark, and what does he do first?');
      assert.equal(st.other, null, 'single card');
      assert.ok(st.current.passages.length >= 1);
      assert.equal(st.current.passages[0].book && st.current.passages[0].book.id, 'gospel-of-mark', 'passage opens Mark in Pursuits');
      assert.doesNotMatch(String(st.current.ask || ''), /Talk through/);
      assert.equal(st.current.slot, 'evening', 'Done ticks the reading check');
      assert.match(Opus.growth.todayPreview(new ctx.Date()).text, /^Start here: read Mark 1/);
    });
  }
});

test('1.59.1 fallback after reading shows the morning talk-through, and evening stays reading', () => {
  // (a) Pursuits progress on Mark
  const g1 = liveGrowth();
  const env1 = makeEnv({ data: { growth: g1, reading: [{ id: 'gospel-of-mark', page: 4, startPage: 0, sessions: [{ date: '2027-01-01', pages: 4, fromPage: 0, toPage: 4 }] }] } });
  withClock(env1.ctx, 2027, 1, 2, 9, 0, () => {
    const st = env1.Opus.growth._.selectGrowthState(g1, new env1.ctx.Date());
    assert.equal(st.mode, 'fallback');
    assert.equal(st.current.slot, 'morning');
    assert.notEqual(st.current.readingFirstCard, true);
    assert.match(st.current.ask, /Talk through this week/);
  });

  // (b) a finished reading session earlier this week (Friday Jan 1)
  const g2 = liveGrowth();
  const env2 = makeEnv({ data: { growth: g2, checks: { '2027-01-01': ['reading'] } } });
  withClock(env2.ctx, 2027, 1, 2, 10, 0, () => {
    const st = env2.Opus.growth._.selectGrowthState(g2, new env2.ctx.Date());
    assert.equal(st.current.slot, 'morning');
    assert.match(st.current.ask, /Talk through this week/);
  });
  withClock(env2.ctx, 2027, 1, 2, 19, 0, () => {
    const st = env2.Opus.growth._.selectGrowthState(g2, new env2.ctx.Date());
    assert.equal(st.current.slot, 'evening');
    assert.doesNotMatch(String(st.current.ask || ''), /Talk through/);
  });
});

test('1.59.1 Done on the reading-first fallback gives a done state, no talk-through card, and Undo restores it', () => {
  const g = liveGrowth();
  const { Opus, ctx } = makeEnv({ data: { growth: g } });
  const G = Opus.growth._;
  withClock(ctx, 2027, 1, 2, 9, 0, () => {
    assert.equal(G.completeSlot('evening', new ctx.Date()).ok, true);
    const checks = Opus.store.data.checks['2027-01-02'];
    assert.ok(checks.includes('reading'));
    assert.ok(checks.includes('msb-mind'));
    const st = G.selectGrowthState(g, new ctx.Date());
    assert.equal(st.current.readingFirstCard, true, 'same card stays');
    assert.equal(st.current.done, true);
    assert.equal(st.other, null);
    assert.equal(G.doneNextLine(st.current, st), 'Done for today');
    assert.equal(G.undoSlot('evening', new ctx.Date()).ok, true);
    const st2 = G.selectGrowthState(g, new ctx.Date());
    assert.equal(st2.current.readingFirstCard, true);
    assert.equal(st2.current.done, false);
    assert.ok(!Opus.store.data.checks['2027-01-02'].includes('reading'));
  });
});

test('1.59.1 Done on the morning card keeps it, with a next line; tonight stays folded until noon', () => {
  const g = liveGrowth();
  const { Opus, ctx } = makeEnv({ data: { growth: g } });
  const G = Opus.growth._;
  withClock(ctx, 2027, 1, 4, 5, 30, () => {
    assert.equal(G.completeSlot('morning', new ctx.Date()).ok, true);
    assert.ok(Opus.store.data.checks['2027-01-04'].includes('morning-cassius'));
    assert.ok(Opus.store.data.checks['2027-01-04'].includes('msb-mind'));
    const st = G.selectGrowthState(g, new ctx.Date());
    assert.equal(st.current.slot, 'morning');
    assert.equal(st.current.done, true);
    assert.equal(st.other.slot, 'evening');
    assert.equal(G.doneNextLine(st.current, st), 'Done. Next: tonight, Enchiridion 1');
    assert.equal(G.otherFoldLabel(st.other), 'Later tonight: Enchiridion 1');
    assert.equal(Opus.growth.todayPreview(new ctx.Date()).text, 'Meditate, then read 5–10 pages, starting with Enchiridion 1.');
  });
  withClock(ctx, 2027, 1, 4, 12, 0, () => {
    const st = G.selectGrowthState(g, new ctx.Date());
    assert.equal(st.current.slot, 'evening', 'from noon tonight is the card');
    assert.equal(G.otherFoldLabel(st.other), 'This morning, done');
  });
  withClock(ctx, 2027, 1, 4, 19, 0, () => {
    G.completeSlot('evening', new ctx.Date());
    const st = G.selectGrowthState(g, new ctx.Date());
    assert.equal(st.current.slot, 'evening');
    assert.equal(G.doneNextLine(st.current, st), 'Done for today');
  });
});

test('1.59.1 unread-passage guard: Cassius morning card puts Mark first and the ask under "After you read"', () => {
  const g = liveGrowth();
  const { Opus, ctx } = makeEnv({ data: { growth: g } });
  withClock(ctx, 2027, 1, 4, 5, 30, () => {
    const st = Opus.growth._.selectGrowthState(g, new ctx.Date());
    assert.equal(st.current.slot, 'morning');
    assert.equal(st.current.readingFirst, true);
    assert.equal(st.current.askAfterRead, true);
    assert.equal(st.other.readingFirst, true, 'tonight leads with the passage too');
    assert.equal(st.other.askAfterRead, false, 'a "read ..." ask is the reading step, not something for after');
  });

  // Once Mark has Pursuits progress, the guard lifts and the normal order returns
  const g2 = liveGrowth();
  const env2 = makeEnv({ data: { growth: g2, reading: [{ id: 'gospel-of-mark', page: 3, startPage: 0, sessions: [{ date: '2027-01-02', pages: 3, fromPage: 0, toPage: 3 }] }] } });
  withClock(env2.ctx, 2027, 1, 4, 5, 30, () => {
    const st = env2.Opus.growth._.selectGrowthState(g2, new env2.ctx.Date());
    assert.equal(st.current.readingFirst, false);
    assert.equal(st.current.askAfterRead, false);
  });
});

test('1.60.0 version is 1.60.0', () => {
  const { Opus } = makeEnv();
  assert.equal(Opus.VERSION, '1.60.0');
});
