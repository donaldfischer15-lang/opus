'use strict';
// Opus 1.59.0 Growth tab redesign: dual-session Cassius card, Done/Undo ownership,
// Skills XP invariance, rest/Week 7, no stale lesson, freeze/return, Pursuits hints,
// phone-only Listen, Today preview, spoken/Talk/Sunday, discovery, Get to know, fiction rule.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { loadOpus, plain } = require('./harness.js');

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
  const loaded = loadOpus([
    'js/core.js',
    'js/skills.js',
    'js/memory.js',
    'js/listen.js',
    'js/tabs/pursuits.js',
    'js/tabs/growth.js'
  ], s);
  return loaded;
}

function baseReading() {
  return [
    { id: 'enchiridion', title: 'The Enchiridion', author: 'Epictetus', status: 'reading', pages: 60, shelf: 'foundation' },
    { id: 'gospel-of-mark', title: 'Gospel of Mark', author: 'Mark', status: 'reading', pages: 80, shelf: 'foundation' },
    { id: 'meditations', title: 'Meditations', author: 'Marcus Aurelius', status: 'next', pages: 250, shelf: 'foundation' },
    { id: 'red-rising', title: 'Red Rising', author: 'Pierce Brown', status: 'reading', pages: 382, shelf: 'fire' }
  ];
}

function mondayGrowth(dateKey) {
  const dk = dateKey || '2027-01-04';
  return {
    format: 'opus-growth',
    version: 2,
    updated: dk + 'T05:00:00Z',
    energy: { text: 'Some things are in our control and others not.', from: 'Epictetus, Enchiridion 1', date: dk },
    lesson: { date: '2026-11-30', title: 'Old November Lesson', body: 'Stale body', question: 'Old stale question?' },
    reading: baseReading(),
    notes: [],
    course: {
      state: {
        seq: 1,
        messagesDate: dk === '2027-01-03' ? '2027-01-02' : '2027-01-03',
        term: { name: 'Q1 2027', start: '2027-01-01', question: 'What can I control?' },
        learningStyle: { start: '2027-01-01', end: '2027-01-21', reviewDate: '2027-01-22' },
        q1Weeks: [
          { week: 1, dates: '2027-01-01 to 2027-01-07', question: 'What is up to me?', reading: 'Mark 1; Enchiridion 1' },
          { week: 2, dates: '2027-01-08 to 2027-01-14', question: 'What do I owe others?', reading: 'Mark 2; Enchiridion 2' },
          { week: 7, dates: '2027-02-12 to 2027-02-18', question: 'Rest and catch-up', reading: 'Mark 1–6' }
        ],
        today: {
          date: dk,
          week: 1,
          kind: 'ask',
          notice: null,
          morning: {
            id: dk + ':morning',
            slot: 'morning',
            passage: { book: 'gospel-of-mark', ref: 'Mark 1' },
            idea: 'Jesus acts before explaining who he is.',
            ask: 'Notice how Mark leads with action.',
            answerMode: 'either',
            recall: 'Which things are up to us?',
            listen: 'Which things are up to us? Jesus acts before explaining who he is. Notice how Mark leads with action.',
            full: null,
            method: 'paper'
          },
          evening: {
            id: dk + ':evening',
            slot: 'evening',
            passage: { book: 'enchiridion', ref: 'Enchiridion 1' },
            idea: 'Separate what is up to us from what is not.',
            ask: 'Meditate, then read 5–10 pages of Enchiridion 1.',
            answerMode: 'done',
            recall: null,
            listen: null,
            full: 'Explain whether that distinction helps when something hurts.',
            method: 'say-it-back'
          }
        }
      }
    }
  };
}

// 1. Slot selection by time
test('1. Slot selection: 05:30 / 11:59 morning, 12:00 evening, Mon-Thu coercions, only-one-slot, Sunday', () => {
  const { Opus, ctx } = makeEnv({ data: { growth: mondayGrowth('2027-01-04') } });
  const G = Opus.growth._;

  withClock(ctx, 2027, 1, 4, 5, 30, () => {
    const st = G.selectGrowthState(Opus.store.data.growth, new ctx.Date());
    assert.equal(st.mode, 'normal');
    assert.equal(st.current.slot, 'morning');
    assert.equal(st.other.slot, 'evening');
    // Mon-Thu morning coerces either -> voice and suppresses paper -> null
    assert.equal(st.current.answerMode, 'voice');
    assert.equal(st.current.method, null);
    assert.equal(st.current.recall, 'Which things are up to us?');
  });

  withClock(ctx, 2027, 1, 4, 11, 59, () => {
    const st = G.selectGrowthState(Opus.store.data.growth, new ctx.Date());
    assert.equal(st.current.slot, 'morning');
  });

  withClock(ctx, 2027, 1, 4, 12, 0, () => {
    const st = G.selectGrowthState(Opus.store.data.growth, new ctx.Date());
    assert.equal(st.current.slot, 'evening');
    assert.equal(st.other.slot, 'morning');
    assert.equal(st.other.done, false);
  });

  // Only morning present at 14:00
  const onlyM = mondayGrowth('2027-01-04');
  onlyM.course.state.today.evening = null;
  withClock(ctx, 2027, 1, 4, 14, 0, () => {
    const st = G.selectGrowthState(onlyM, new ctx.Date());
    assert.equal(st.current.slot, 'morning');
    assert.equal(st.other, null);
  });

  // Only evening present at 06:00
  const onlyE = mondayGrowth('2027-01-04');
  onlyE.course.state.today.morning = null;
  withClock(ctx, 2027, 1, 4, 6, 0, () => {
    const st = G.selectGrowthState(onlyE, new ctx.Date());
    assert.equal(st.current.slot, 'evening');
    assert.equal(st.other, null);
  });

  // Sunday morning keeps either + Sunday 3-5 min label
  const sun = mondayGrowth('2027-01-03');
  sun.course.state.today.morning.method = 'back-and-forth';
  withClock(ctx, 2027, 1, 3, 8, 0, () => {
    const st = G.selectGrowthState(sun, new ctx.Date());
    assert.equal(st.current.slot, 'morning');
    assert.equal(st.current.isSundayMorning, true);
    assert.equal(st.current.label, 'Sunday');
    assert.equal(st.current.timeLabel, '3–5 min');
    assert.equal(st.current.answerMode, 'either');
    assert.equal(st.current.method, 'back-and-forth');
  });
});

// 2 & 3. Morning completed keeps the morning card (1.59.1: no surprise second card); Evening Done keeps full claim usable
test('2-3. Morning Done keeps the morning card with tonight folded; Evening Done checks reading + Mind and retains full claim', () => {
  const { Opus, ctx } = makeEnv({ data: { growth: mondayGrowth('2027-01-04') } });
  const G = Opus.growth._;

  withClock(ctx, 2027, 1, 4, 6, 0, () => {
    const res = G.completeSlot('morning', new ctx.Date());
    assert.equal(res.ok, true);
    assert.ok(Opus.store.data.checks['2027-01-04'].includes('morning-cassius'));
    assert.ok(Opus.store.data.checks['2027-01-04'].includes('msb-mind'));
    const st = G.selectGrowthState(Opus.store.data.growth, new ctx.Date());
    // 1.59.1: no auto-flip. The finished morning card stays; tonight stays folded under it until noon.
    assert.equal(st.current.slot, 'morning');
    assert.equal(st.current.done, true);
    assert.equal(st.other.slot, 'evening');
    assert.equal(st.other.done, false);

    const res2 = G.completeSlot('evening', new ctx.Date());
    assert.equal(res2.ok, true);
    assert.ok(Opus.store.data.checks['2027-01-04'].includes('reading'));
    const st2 = G.selectGrowthState(Opus.store.data.growth, new ctx.Date());
    assert.equal(st2.mode, 'done');
    assert.equal(st2.current.slot, 'evening');
    assert.equal(st2.current.full, 'Explain whether that distinction helps when something hurts.');
  });
});

// 4. Done syncing, Undo ownership transfer, manual overrides, double-tap, written undo, reload
test('4. Done syncing & Undo: ownership, transfer, manual Mind, double-tap, written Undo, Today override', () => {
  const { Opus, ctx } = makeEnv({ data: { growth: mondayGrowth('2027-01-04') } });
  const G = Opus.growth._;

  // Case A: Mind already checked manually stays checked after Growth Undo
  withClock(ctx, 2027, 1, 4, 6, 0, () => {
    Opus.plan.setChecked(new ctx.Date(), 'msb-mind', true);
    G.completeSlot('morning', new ctx.Date());
    assert.ok(Opus.store.data.checks['2027-01-04'].includes('morning-cassius'));
    assert.ok(Opus.store.data.checks['2027-01-04'].includes('msb-mind'));
    G.undoSlot('morning', new ctx.Date());
    assert.equal(Opus.store.data.checks['2027-01-04'].includes('morning-cassius'), false);
    assert.equal(Opus.store.data.checks['2027-01-04'].includes('msb-mind'), true);
  });

  // Case B: Morning + evening both Done -> undo morning transfers Mind to evening; undo evening removes Mind
  const envB = makeEnv({ data: { growth: mondayGrowth('2027-01-04') } });
  withClock(envB.ctx, 2027, 1, 4, 7, 0, () => {
    const Gb = envB.Opus.growth._;
    Gb.completeSlot('morning', new envB.ctx.Date());
    // Double tap guard must not overwrite active record
    const recBefore = plain(Gb.getDoneRec('2027-01-04', 'morning'));
    const dup = Gb.completeSlot('morning', new envB.ctx.Date());
    assert.equal(dup.ok, false);
    assert.deepEqual(plain(Gb.getDoneRec('2027-01-04', 'morning')), recBefore);

    Gb.completeSlot('evening', new envB.ctx.Date());
    Gb.undoSlot('morning', new envB.ctx.Date());
    assert.equal(envB.Opus.store.data.checks['2027-01-04'].includes('morning-cassius'), false);
    assert.equal(envB.Opus.store.data.checks['2027-01-04'].includes('reading'), true);
    assert.equal(envB.Opus.store.data.checks['2027-01-04'].includes('msb-mind'), true);

    Gb.undoSlot('evening', new envB.ctx.Date());
    assert.equal(envB.Opus.store.data.checks['2027-01-04'].includes('reading'), false);
    assert.equal(envB.Opus.store.data.checks['2027-01-04'].includes('msb-mind'), false);
  });

  // Case C: Manual uncheck + recheck of Mind breaks Growth Undo ownership
  const envC = makeEnv({ data: { growth: mondayGrowth('2027-01-04') } });
  withClock(envC.ctx, 2027, 1, 4, 7, 0, () => {
    const Gc = envC.Opus.growth._;
    Gc.completeSlot('morning', new envC.ctx.Date());
    envC.Opus.plan.setChecked(new envC.ctx.Date(), 'msb-mind', false);
    envC.Opus.plan.setChecked(new envC.ctx.Date(), 'msb-mind', true);
    Gc.undoSlot('morning', new envC.ctx.Date());
    assert.equal(envC.Opus.store.data.checks['2027-01-04'].includes('morning-cassius'), false);
    assert.equal(envC.Opus.store.data.checks['2027-01-04'].includes('msb-mind'), true);
  });

  // Case D: Reload preserves Undo; Undo written completion keeps writing; manual uncheck leaves tombstone
  const envD = makeEnv({ data: { growth: mondayGrowth('2027-01-04') } });
  withClock(envD.ctx, 2027, 1, 4, 19, 0, () => {
    const Gd = envD.Opus.growth._;
    Gd.saveWriting({ date: '2027-01-04', kind: 'lesson', on: '2027-01-04:evening', text: 'My written answer', words: 3, sentences: 1 });
    Gd.completeSlot('evening', new envD.ctx.Date(), { fromAnswer: true });
    // Simulate reload
    envD.Opus.store.save(true);
    envD.Opus.store.load();
    assert.equal(Gd.isSlotComplete('2027-01-04', 'evening'), true);
    assert.equal(Gd.undoSlot('evening', new envD.ctx.Date()).ok, true);
    assert.equal(Gd.isSlotComplete('2027-01-04', 'evening'), false);
    assert.equal(envD.Opus.store.data.writing.length, 1);

    // Manual check on Today completes slot; manual uncheck leaves manualOverride tombstone
    envD.Opus.plan.setChecked(new envD.ctx.Date(), 'reading', true);
    assert.equal(Gd.isSlotComplete('2027-01-04', 'evening'), true);
    envD.Opus.plan.setChecked(new envD.ctx.Date(), 'reading', false);
    assert.equal(Gd.isSlotComplete('2027-01-04', 'evening'), false);
    assert.equal(Gd.getDoneRec('2027-01-04', 'evening').manualOverride, true);
    // Re-rendering selectGrowthState never restores unchecked item
    Gd.selectGrowthState(envD.Opus.store.data.growth, new envD.ctx.Date());
    assert.equal(envD.Opus.store.data.checks['2027-01-04'].includes('reading'), false);

    // Recall & full-evening answers alone never complete a slot
    Gd.saveWriting({ date: '2027-01-04', kind: 'recall', on: '2027-01-04:morning:recall', text: 'Recall', words: 1, sentences: 1 });
    Gd.saveWriting({ date: '2027-01-04', kind: 'lesson', on: '2027-01-04:evening:full', text: 'Full claim', words: 2, sentences: 1 });
    assert.equal(Gd.isSlotComplete('2027-01-04', 'morning'), false);
    assert.equal(Gd.isSlotComplete('2027-01-04', 'evening'), false);
  });

  // Case E: Weekend morning Done still sets Mind
  const envE = makeEnv({ data: { growth: mondayGrowth('2027-01-03') } });
  withClock(envE.ctx, 2027, 1, 3, 9, 0, () => {
    envE.Opus.growth._.completeSlot('morning', new envE.ctx.Date());
    assert.ok(envE.Opus.store.data.checks['2027-01-03'].includes('morning-cassius'));
    assert.ok(envE.Opus.store.data.checks['2027-01-03'].includes('msb-mind'));
  });
});

// 5. Skills XP invariance (two sessions count Mind once; undo recalculates)
test('5. Skills XP: two sessions count Mind once and undo recalculates from checks', () => {
  const { Opus, ctx } = makeEnv({ data: { growth: mondayGrowth('2027-01-04'), skills: { updated: '2027-01-01T00:00:00Z', skills: {} } } });
  const G = Opus.growth._;
  const ftXp = () => (Opus.skills.computePendingActionXp(Opus.store.data, Opus.store.data.skills) || {})['follow-through'] || 0;

  withClock(ctx, 2027, 1, 4, 8, 0, () => {
    assert.equal(ftXp(), 0);
    G.completeSlot('morning', new ctx.Date()); // morning-cassius (+2) + msb-mind (+2)
    assert.equal(ftXp(), 4);
    G.completeSlot('evening', new ctx.Date()); // reading (+2); msb-mind already checked so counted once
    assert.equal(ftXp(), 6);
    G.undoSlot('morning', new ctx.Date());     // reading (+2) + msb-mind (+2) transferred to evening
    assert.equal(ftXp(), 4);
    G.undoSlot('evening', new ctx.Date());     // both removed
    assert.equal(ftXp(), 0);
  });
});

// 6. Rest day & Week 7
test('6. Rest day renders blank rest card with no button and clears pendingTurn; Week 7 shows optional line', () => {
  const restG = mondayGrowth('2027-01-04');
  restG.course.state.pendingTurn = 'w-123';
  restG.course.state.today = { date: '2027-01-04', week: 1, kind: 'rest', notice: null, morning: null, evening: null };
  const { Opus, ctx } = makeEnv({ data: { growth: restG } });
  const G = Opus.growth._;

  withClock(ctx, 2027, 1, 4, 10, 0, () => {
    const st = G.selectGrowthState(restG, new ctx.Date());
    assert.equal(st.mode, 'rest');
    assert.ok(st.current);
    assert.equal(st.current.ask, null);
    assert.equal(G.effectivePendingTurn(restG), null);
    assert.equal(Opus.growth.todayPreview(new ctx.Date()).text, 'Rest day. Nothing asked today.');
  });

  // Week 7 fallback with missing today
  const w7G = mondayGrowth('2027-02-15');
  w7G.course.state.today = null;
  w7G.course.state.messagesDate = '2027-02-14';
  const env7 = makeEnv({ data: { growth: w7G } });
  withClock(env7.ctx, 2027, 2, 15, 10, 0, () => {
    const st7 = env7.Opus.growth._.selectGrowthState(w7G, new env7.ctx.Date());
    assert.equal(st7.mode, 'rest');
    assert.equal(st7.isWeek7Fallback, true);
    assert.equal(st7.current.idea, 'Rest week');
    assert.match(st7.current.ask, /Rest week/);
  });
});

// 7. No stale lesson & fallback
test('7. No stale lesson: yesterday, future, missing today never leak old lesson/listen/hints; midnight clears', () => {
  const stale = mondayGrowth('2027-01-03');
  const { Opus, ctx } = makeEnv({ data: { growth: stale } });
  const G = Opus.growth._;

  // Yesterday's entry at 05:30 AM does NOT freeze (quietDays is 0/1) and does NOT leak yesterday's ask/listen
  withClock(ctx, 2027, 1, 4, 5, 30, () => {
    const st = G.selectGrowthState(stale, new ctx.Date());
    assert.equal(st.mode, 'fallback');
    // 1.59.1: with nothing read yet, the fallback is the reading-first card (reading check), not a morning talk-through
    assert.equal(st.current.slot, 'evening');
    assert.equal(st.current.readingFirstCard, true);
    assert.equal(st.allowListen, false);
    assert.equal(st.allowHints, false);
    assert.equal(st.current.listen, null);
    assert.notEqual(st.current.idea, stale.lesson.title);
    assert.notEqual(st.current.ask, stale.course.state.today.morning.ask);
    assert.deepEqual(Array.from(Opus.growth.pursuitsHints(stale).orderIds), []);
  });

  // Afternoon fallback uses weekly evening floor
  withClock(ctx, 2027, 1, 4, 15, 0, () => {
    const st = G.selectGrowthState(stale, new ctx.Date());
    assert.equal(st.mode, 'fallback');
    assert.equal(st.current.slot, 'evening');
    // 1.59.1: the unread fallback leads with the reading itself
    assert.equal(st.current.readingFirstCard, true);
    assert.match(st.current.startLine, /^Start here: read Mark 1 \(about 10 min\)$/);
  });

  // Future entry is also treated as fallback
  const future = mondayGrowth('2027-01-05');
  withClock(ctx, 2027, 1, 4, 10, 0, () => {
    const st = G.selectGrowthState(future, new ctx.Date());
    assert.equal(st.mode, 'fallback');
    assert.equal(st.allowListen, false);
  });

  // Guard returns false once clock crosses midnight
  const todayG = mondayGrowth('2027-01-04');
  const envT = makeEnv({ data: { growth: todayG } });
  const guard = envT.Opus.growth._.expectedListenFor('morning', '2027-01-04', todayG.course.state.today.morning.listen);
  withClock(envT.ctx, 2027, 1, 4, 23, 59, () => assert.equal(guard(), true));
  withClock(envT.ctx, 2027, 1, 5, 0, 1, () => assert.equal(guard(), false));
});

// 8. Freeze / return & Jan 1–3 grace (S1: freeze only after 3 fully quiet days before today)
test('8. Freeze: last activity Jan 1 -> Jan 4 normal, Jan 5 frozen; workouts do not reset; chat prevents freeze', () => {
  // S1 exact boundary: last Growth activity Jan 1 -> Jan 4 is normal (only Jan 2, 3 quiet), Jan 5 is frozen (Jan 2, 3, 4 quiet)
  const gJan1 = mondayGrowth('2027-01-04');
  gJan1.course.state.messagesDate = '2027-01-01';
  gJan1.course.state.today.morning.id = 'wrong-custom-id';
  const envJan1 = makeEnv({ data: { growth: gJan1 } });
  withClock(envJan1.ctx, 2027, 1, 4, 5, 30, () => {
    const G = envJan1.Opus.growth._;
    assert.equal(G.quietDaysBeforeToday(gJan1, new envJan1.ctx.Date()), 2);
    assert.equal(G.computeQuietDays(gJan1, new envJan1.ctx.Date()), 2);
    const st = G.selectGrowthState(gJan1, new envJan1.ctx.Date());
    assert.equal(st.mode, 'normal');
    assert.equal(st.current.slot, 'morning');
    // Slot id is always derived as date:slot rather than trusting raw.id
    assert.equal(st.current.id, '2027-01-04:morning');
  });

  const gJan5 = mondayGrowth('2027-01-05');
  gJan5.course.state.messagesDate = '2027-01-01';
  const envJan5 = makeEnv({ data: { growth: gJan5 } });
  withClock(envJan5.ctx, 2027, 1, 5, 5, 30, () => {
    const G = envJan5.Opus.growth._;
    assert.equal(G.quietDaysBeforeToday(gJan5, new envJan5.ctx.Date()), 3);
    assert.equal(G.computeQuietDays(gJan5, new envJan5.ctx.Date()), 3);
    const st = G.selectGrowthState(gJan5, new envJan5.ctx.Date());
    assert.equal(st.mode, 'return');
  });

  // Jan 1-3 initial days with no activity are NOT frozen
  const g1 = mondayGrowth('2027-01-03');
  g1.course.state.messagesDate = null;
  const env1 = makeEnv({ data: { growth: g1, workouts: [{ date: '2027-01-02' }] } });
  withClock(env1.ctx, 2027, 1, 3, 10, 0, () => {
    assert.ok(env1.Opus.growth._.computeQuietDays(g1, new env1.ctx.Date()) < 3);
    assert.notEqual(env1.Opus.growth._.selectGrowthState(g1, new env1.ctx.Date()).mode, 'return');
  });

  // Jan 6 with only workout logged (no Growth activity since Jan 2 -> Jan 3, 4, 5 quiet = 3) -> frozen/return
  const g6 = mondayGrowth('2027-01-06');
  g6.course.state.messagesDate = null;
  const env6 = makeEnv({ data: {
    growth: g6,
    workouts: [{ date: '2027-01-05', workout: 'lower-a' }],
    writing: [{ date: '2027-01-02', kind: 'lesson', text: 'Earlier note', words: 2, sentences: 1 }]
  } });
  withClock(env6.ctx, 2027, 1, 6, 10, 0, () => {
    const G6 = env6.Opus.growth._;
    assert.equal(G6.computeQuietDays(g6, new env6.ctx.Date()), 3);
    const st = G6.selectGrowthState(g6, new env6.ctx.Date());
    assert.equal(st.mode, 'return');
    assert.equal(st.discovery, false);
    assert.equal(st.allowHints, false);
    assert.equal(G6.canShowGetToKnow(g6, st), false);
    // Done on return card ends the freeze
    G6.completeSlot(st.current.slot, new env6.ctx.Date());
    const stAfter = G6.selectGrowthState(g6, new env6.ctx.Date());
    assert.notEqual(stAfter.mode, 'return');
  });

  // messagesDate yesterday (Jan 5) -> 0 fully quiet days before Jan 6 -> normal
  const gMsg = mondayGrowth('2027-01-06');
  gMsg.course.state.messagesDate = '2027-01-05';
  const envMsg = makeEnv({ data: { growth: gMsg } });
  withClock(envMsg.ctx, 2027, 1, 6, 10, 0, () => {
    assert.equal(envMsg.Opus.growth._.computeQuietDays(gMsg, new envMsg.ctx.Date()), 0);
    assert.equal(envMsg.Opus.growth._.selectGrowthState(gMsg, new envMsg.ctx.Date()).mode, 'normal');
  });
});

// 9. Pursuits hint mapping & ordering
test('9. Pursuits hint mapping: aliases, custom books, null book ref, unmatched explicit id, ordering, read-only', () => {
  const g = mondayGrowth('2027-01-04');
  g.course.state.today.morning.passage = { book: 'mark', ref: 'Mark 1' };
  g.course.state.today.evening.passage = [
    { book: 'enchiridion', ref: 'Enchiridion 1' },
    { book: null, ref: 'Romans 8:1–11' },
    { book: 'nonexistent-id', ref: 'Enchiridion 9' }
  ];
  const { Opus, ctx } = makeEnv({
    data: {
      growth: g,
      readingBooks: [{ id: 'my-custom-book', title: 'Shop Craft', pages: 120 }]
    }
  });
  const G = Opus.growth._;
  const books = Opus.pursuits.mergeBooks(g, Opus.store.data.readingBooks);

  assert.equal(G.resolvePassageBook({ book: 'mark', ref: 'Mark 1' }, books).id, 'gospel-of-mark');
  assert.equal(G.resolvePassageBook({ book: 'gospel-of-mark', ref: 'Mark 1' }, books).id, 'gospel-of-mark');
  assert.equal(G.resolvePassageBook({ book: 'my-custom-book', ref: 'Ch 1' }, books).id, 'my-custom-book');
  assert.equal(G.resolvePassageBook({ book: null, ref: 'Enchiridion 1' }, books).id, 'enchiridion');
  assert.equal(G.resolvePassageBook({ book: null, ref: 'Romans 8:1–11' }, books), null);
  // Explicit unknown book id never overrides with ref
  assert.equal(G.resolvePassageBook({ book: 'nonexistent-id', ref: 'Enchiridion 9' }, books), null);

  // Ambiguous titles do not resolve
  const ambig = books.concat([
    { id: 'dup-1', title: 'Alpha Guide' },
    { id: 'dup-2', title: 'Alpha Guide' }
  ]);
  assert.equal(G.resolvePassageBook({ book: null, ref: 'Alpha Guide 1' }, ambig), null);

  const beforeSnap = JSON.stringify(Opus.store.data);
  withClock(ctx, 2027, 1, 4, 8, 0, () => {
    const hints = Opus.growth.pursuitsHints(g);
    assert.deepEqual(Array.from(hints.orderIds), ['gospel-of-mark', 'enchiridion']);
    assert.deepEqual(Array.from(hints.byBookId['gospel-of-mark']), ['Cassius: Mark 1 this morning']);
    assert.deepEqual(Array.from(hints.byBookId.enchiridion), ['Cassius: Enchiridion 1 tonight']);
  });
  // Evening becomes current at noon -> enchiridion first
  withClock(ctx, 2027, 1, 4, 15, 0, () => {
    const hints = Opus.growth.pursuitsHints(g);
    assert.deepEqual(Array.from(hints.orderIds), ['enchiridion', 'gospel-of-mark']);
  });
  assert.equal(JSON.stringify(Opus.store.data), beforeSnap);
});

// 10. Pursuits regression (sanity check alongside reading-edit.test.js)
test('10. Pursuits mergeBooks and session helpers stay intact', () => {
  const { Opus } = makeEnv({ data: { growth: mondayGrowth('2027-01-04'), readingBooks: [{ id: 'custom-1', title: 'Own Book', pages: 100 }] } });
  const merged = Opus.pursuits.mergeBooks(Opus.store.data.growth, Opus.store.data.readingBooks);
  assert.ok(merged.some(b => b.id === 'enchiridion'));
  assert.ok(merged.some(b => b.id === 'custom-1'));
  let rec = Opus.pursuits._.recordReadingSession(null, { id: 'custom-1', page: 20, totalPages: 100, date: '2027-01-04' }).rec;
  assert.equal(rec.page, 20);
  rec = Opus.pursuits._.correctReadingSession(rec, 0, { fromPage: 0, toPage: 25, date: '2027-01-04' }, { totalPages: 100 });
  assert.equal(rec.page, 25);
});

// 11. Listen: strict voice ranking, voiceURI, no Opus.voice, long script, guard stop
test('11. Listen: strict voice ranking (Premium > Enhanced > English), long script, no network, guard stop', () => {
  const { Opus, ctx } = makeEnv({ data: { growth: mondayGrowth('2027-01-04') } });
  const makeDummy = () => ({
    style: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {},
    getAttribute: () => null,
    appendChild() {},
    remove() {},
    addEventListener() {},
    querySelector: () => makeDummy(),
    querySelectorAll: () => [],
    textContent: '',
    innerHTML: ''
  });
  Opus.ui.h = () => makeDummy();
  ctx.setInterval = () => 1;
  ctx.clearInterval = () => {};
  const spoken = [];
  const Utter = function (text) { this.text = text; this.lang = ''; this.rate = 1; };
  ctx.SpeechSynthesisUtterance = Utter;
  ctx.window.SpeechSynthesisUtterance = Utter;
  Opus.ui.wake = () => {};
  ctx.window.speechSynthesis = {
    getVoices: () => [
      { name: 'Samantha', voiceURI: 'com.apple.voice.compact.en-US.Samantha', lang: 'en-US', default: true, localService: true },
      { name: 'Neural English', voiceURI: 'com.apple.voice.neural.en-US.X', lang: 'en-US', localService: false },
      { name: 'Ava', voiceURI: 'com.apple.voice.enhanced.en-US.Ava', lang: 'en-US', localService: true },
      { name: 'Zoe', voiceURI: 'com.apple.voice.premium.en-GB.Zoe', lang: 'en-GB', localService: true }
    ],
    speak: u => { spoken.push(u.text); },
    cancel: () => {},
    pause: () => {},
    resume: () => {},
    addEventListener: () => {}
  };
  ctx.speechSynthesis = ctx.window.speechSynthesis;

  const picked = Opus.listen.pickVoice(ctx.window.speechSynthesis.getVoices(), true);
  assert.equal(picked.name, 'Zoe'); // Premium in voiceURI beats Enhanced and Neural

  // Long script > 2000 chars plays in full without truncation
  const longText = ('Short clear sentence about Mark chapter one. ').repeat(60).trim();
  assert.ok(longText.length > 2000);
  let valid = true;
  const started = Opus.listen.play({
    tag: 'growth:2027-01-04:morning',
    pieces: [longText],
    strictVoice: true,
    guard: () => valid
  });
  assert.equal(started, true);
  assert.ok(spoken.length >= 1);
  // Queue preserves full script without truncating at 2000 chars
  assert.ok(Opus.listen.state().parts.map(p => p.t).join(' ').length >= 2000);
  // Invalidating guard stops playback
  valid = false;
  Opus.listen.checkGuard();
  assert.equal(Opus.listen.state(), null);
  assert.equal(Opus.voice, undefined);
});

// 12. Today preview
test('12. Today preview reflects slot, rest, return, done, and fallback', () => {
  const g = mondayGrowth('2027-01-04');
  const { Opus, ctx } = makeEnv({ data: { growth: g } });
  withClock(ctx, 2027, 1, 4, 7, 0, () => {
    assert.equal(Opus.growth.todayPreview(new ctx.Date()).text, 'Notice how Mark leads with action.');
    Opus.growth._.completeSlot('morning', new ctx.Date());
    assert.equal(Opus.growth.todayPreview(new ctx.Date()).text, 'Meditate, then read 5–10 pages of Enchiridion 1.');
    Opus.growth._.completeSlot('evening', new ctx.Date());
    assert.match(Opus.growth.todayPreview(new ctx.Date()).text, /^Done · /);
    assert.match(Opus.growth.eveningDetail(new ctx.Date()), /Floor: 5–10 pages/);
  });
});

// 13. Talk hidden & Sunday
test('13. Talk stays hidden in every state; Sunday evening stays normal', () => {
  const sun = mondayGrowth('2027-01-03');
  const { Opus, ctx } = makeEnv({ data: { growth: sun } });
  assert.equal(Opus.growth._.talkCard(), null);
  assert.equal(Opus.growth._.talkLink(), null);
  withClock(ctx, 2027, 1, 3, 18, 0, () => {
    const st = Opus.growth._.selectGrowthState(sun, new ctx.Date());
    assert.equal(st.current.slot, 'evening');
    assert.equal(st.current.isSundayMorning, false);
  });
});

// 14. Week resolution
test('14. Mid-week unit resolves current week and preserves 13-week list metadata', () => {
  const g = mondayGrowth('2027-01-06'); // Wednesday of Week 1
  const { Opus, ctx } = makeEnv({ data: { growth: g } });
  withClock(ctx, 2027, 1, 6, 9, 0, () => {
    const wi = Opus.growth._.currentWeekInfo(g, new ctx.Date());
    assert.equal(wi.weekNum, 1);
    assert.equal(wi.qShort, 'Q1');
    assert.ok(wi.weeks.length >= 2);
  });
});

// 15. Learning-style discovery & hidden Memory tags
test('15. Discovery window shows method/feel, hides after end, and hides Growth done/feel from Memory', () => {
  const g = mondayGrowth('2027-01-04');
  const { Opus, ctx } = makeEnv({ data: { growth: g } });
  const G = Opus.growth._;

  withClock(ctx, 2027, 1, 4, 8, 0, () => {
    assert.equal(G.selectGrowthState(g, new ctx.Date()).discovery, true);
    G.saveFeel('2027-01-04', 'morning', 'liked', 'listen');
    G.completeSlot('morning', new ctx.Date());
    assert.equal(G.savedFeelFor('2027-01-04', 'morning'), 'liked');
    // Neither Growth feel nor Growth done appears in Memory search
    Opus.store.data.remember.push({ id: 'n1', tag: 'Note', text: 'Real Growth memory' });
    const hits = Opus.memory.search('Growth');
    assert.equal(hits.filter(x => x.kind === 'kept').length, 1);
    assert.equal(hits.find(x => x.kind === 'kept').entry.id, 'n1');
  });

  // After Jan 21 discovery is false
  const g22 = mondayGrowth('2027-01-22');
  g22.course.state.messagesDate = '2027-01-21';
  withClock(ctx, 2027, 1, 22, 8, 0, () => {
    assert.equal(G.selectGrowthState(g22, new ctx.Date()).discovery, false);
  });
});

// 16. Get to know gating (S2: based on quiet days before today; Done today must never reveal it)
test('16. Get to know hidden when skipped, replied, paused, restart, return, or missed day (even after Done today)', () => {
  const g = mondayGrowth('2027-01-04');
  g.course.state.messagesDate = '2027-01-01'; // Jan 2 and Jan 3 were quiet -> quietBefore === 2
  g.course.state.getToKnow = { id: 'gtk-1', question: 'What book changed how you think?', date: '2027-01-01' };
  const { Opus, ctx } = makeEnv({ data: { growth: g } });
  const G = Opus.growth._;

  withClock(ctx, 2027, 1, 4, 8, 0, () => {
    // Hidden before Done because Jan 2 and Jan 3 were quiet
    const stBefore = G.selectGrowthState(g, new ctx.Date());
    assert.equal(stBefore.quietBefore, 2);
    assert.equal(G.canShowGetToKnow(g, stBefore), false);

    // Done today sets quietDays to 0, but quietBefore stays 2 -> Get to know MUST stay hidden
    G.completeSlot('morning', new ctx.Date());
    const stAfterDone = G.selectGrowthState(g, new ctx.Date());
    assert.equal(stAfterDone.quietDays, 0);
    assert.equal(stAfterDone.quietBefore, 2);
    assert.equal(G.canShowGetToKnow(g, stAfterDone), false);
    G.undoSlot('morning', new ctx.Date());

    // Activity yesterday (Jan 3 -> 0 quiet days before Jan 4) makes Get to know eligible
    g.course.state.messagesDate = '2027-01-03';
    const st = G.selectGrowthState(g, new ctx.Date());
    assert.equal(st.quietBefore, 0);
    assert.ok(G.pendingGetToKnow(g));
    assert.equal(G.canShowGetToKnow(g, st), true);

    // Skipped hides it
    g.course.state.getToKnow.skipped = true;
    assert.equal(G.pendingGetToKnow(g), null);
    g.course.state.getToKnow.skipped = false;

    // Replied hides it
    Opus.store.data.writing = [{ date: '2027-01-04', kind: 'reply', on: 'gtk:gtk-1', text: 'A reply', words: 2, sentences: 1 }];
    assert.equal(G.pendingGetToKnow(g), null);
    Opus.store.data.writing = [];

    // Paused hides it
    Opus.plan.p.mind.paused = '2027-01-04';
    assert.equal(G.canShowGetToKnow(g, G.selectGrowthState(g, new ctx.Date())), false);
    delete Opus.plan.p.mind.paused;

    // Return hides it
    g.course.state.today.kind = 'return';
    assert.equal(G.canShowGetToKnow(g, G.selectGrowthState(g, new ctx.Date())), false);
  });
});

// 17. Fiction rule (hard guard)
test('17. Fiction rule coerces answerMode to done and strips recall and full', () => {
  const g = mondayGrowth('2027-01-04');
  g.course.state.today.evening = {
    id: '2027-01-04:evening',
    slot: 'evening',
    passage: { book: 'red-rising', ref: 'Red Rising ch 3' },
    idea: 'Follow Darrow into the mine.',
    ask: 'Read 10 pages of Red Rising.',
    answerMode: 'either',
    recall: 'Should be stripped',
    listen: null,
    full: 'Should also be stripped',
    method: null
  };
  const { Opus, ctx } = makeEnv({ data: { growth: g } });
  withClock(ctx, 2027, 1, 4, 19, 0, () => {
    const st = Opus.growth._.selectGrowthState(g, new ctx.Date());
    assert.equal(st.current.hasFiction, true);
    assert.equal(st.current.answerMode, 'done');
    assert.equal(st.current.recall, null);
    assert.equal(st.current.full, null);
  });
});

// 18. Data preservation & restartPending clearing with today.date
test('18. restartPending clears when course.state.today.date >= mind.restart even if lesson.date is old', () => {
  const g = mondayGrowth('2027-01-04');
  const { Opus, ctx } = makeEnv({ plan: { name: 'Donald', mind: { restart: '2027-01-04' } }, data: { growth: g } });
  const G = Opus.growth._;
  withClock(ctx, 2027, 1, 4, 8, 0, () => {
    const latest = G.latestGrowthContentDate(g, '2027-01-04');
    assert.equal(latest, '2027-01-04');
    assert.equal(G.restartPending(Opus.plan.p.mind, latest), false);
    assert.equal(G.selectGrowthState(g, new ctx.Date()).mode, 'normal');
  });
  withClock(ctx, 2027, 1, 5, 8, 0, () => {
    const stale = mondayGrowth('2027-01-03');
    const latest = G.latestGrowthContentDate(stale, '2027-01-05');
    assert.equal(G.restartPending({ restart: '2027-01-04' }, latest), true);
  });
});
