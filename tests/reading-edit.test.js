'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadOpus, plain } = require('./harness');

function env() {
  return loadOpus(['js/core.js', 'js/skills.js', 'js/ui.js', 'js/tabs/pursuits.js', 'js/sync.js']);
}
function fixture(Opus) {
  const R = Opus.pursuits._.recordReadingSession;
  const a = R(null, { id: 'enchiridion', title: 'Enchiridion', totalPages: 60, page: 10, chapter: 'Sec. 1', date: '2026-12-30', at: '2026-12-30T15:00:00.000Z' }).rec;
  const b = R(a, { id: 'enchiridion', page: 30, chapter: 'Sec. 2', date: '2026-12-31', at: '2026-12-31T15:00:00.000Z' }).rec;
  const c = R(b, { id: 'enchiridion', page: 60, chapter: 'End', done: true, date: '2027-01-01', at: '2027-01-01T15:00:00.000Z' }).rec;
  return { a, b, c };
}
const xp = (Opus, rec, doc) => Opus.skills.computePendingActionXp({ reading: [rec] }, doc || null).reading || 0;

test('Reading edit: changes pages and date, recomputes progress, average and pending XP', () => {
  const { Opus } = env(), P = Opus.pursuits._;
  const { b } = fixture(Opus);
  const before = plain(b);
  const e = P.correctReadingSession(b, 1, { fromPage: '10', toPage: '15', date: '2026-12-29' });
  assert.deepEqual(plain(b), before, 'does not mutate the original record');
  assert.deepEqual(plain(e.sessions.map(s => s.date)), ['2026-12-29', '2026-12-30']);
  assert.equal(e.sessions[0].pages, 5);
  assert.equal(e.sessions[0].at, b.sessions[1].at);
  assert.ok(e.sessions[0].editedAt);
  assert.equal(e.page, 10);
  assert.equal(e.avgPages, 8);
  assert.equal(xp(Opus, b), 25);
  assert.equal(xp(Opus, e), 15);

  const last = P.correctReadingSession(b, 1, { fromPage: 10, toPage: 38, date: '2026-12-31' });
  assert.equal(last.page, 38);
  assert.equal(P.discussionQuestions({}, b.sessions[1].pages, b.done).tier, 'medium');
  assert.equal(P.discussionQuestions({}, last.sessions[1].pages, last.done).tier, 'deep');
  const small = P.correctReadingSession(last, 1, { fromPage: 10, toPage: 13, date: '2026-12-31' });
  assert.equal(P.discussionQuestions({}, small.sessions[1].pages, small.done).tier, 'small');
});

test('Reading delete: falls back to previous session and resets a book when its only session is removed', () => {
  const { Opus } = env(), P = Opus.pursuits._;
  const { a, b } = fixture(Opus);
  assert.equal(xp(Opus, b), 25);
  const d = P.correctReadingSession(b, 1, null);
  assert.equal(d.page, 10);
  assert.equal(d.chapter, 'Sec. 1');
  assert.equal(d.date, '2026-12-30');
  assert.equal(d.avgPages, 10);
  assert.equal(xp(Opus, d), 10);

  const first = P.correctReadingSession(b, 0, null);
  assert.equal(first.page, 30);
  assert.equal(xp(Opus, first), 15);
  const none = P.correctReadingSession(first, 0, null);
  assert.equal(none.page, 0, 'remembers the original starting page after deleting in any order');

  const empty = P.correctReadingSession(a, 0, null);
  assert.equal(empty.id, 'enchiridion');
  assert.equal(empty.page, 0);
  assert.equal(empty.done, false);
  assert.deepEqual(plain(empty.sessions), []);
  assert.equal(empty.avgPages, null);
  assert.equal(empty.chapter, undefined);
  assert.equal(empty.date, undefined);
  assert.equal(xp(Opus, empty), 0);
});

test('Reading completion: editing or deleting the finishing session removes finished state and bonus XP', () => {
  const { Opus } = env(), P = Opus.pursuits._;
  const { c } = fixture(Opus);
  // Day 1: 10; day 2: 15; day 3: 15 + 25 finish bonus.
  assert.equal(xp(Opus, c), 65);

  const earlier = P.correctReadingSession(c, 0, null);
  assert.equal(earlier.done, true);
  assert.equal(earlier.page, 60);
  assert.equal(earlier.doneAt, c.doneAt);
  assert.equal(xp(Opus, earlier), 55);

  const moved = P.correctReadingSession(c, 2, { fromPage: 30, toPage: 60, date: '2026-12-31' });
  assert.equal(moved.done, true);
  assert.equal(moved.doneDate, '2026-12-31');
  assert.equal(moved.doneAt, c.doneAt);

  const reduced = P.correctReadingSession(c, 2, { fromPage: 30, toPage: 50, date: '2027-01-01' });
  assert.equal(reduced.done, false);
  assert.equal(reduced.page, 50);
  assert.equal(reduced.doneDate, undefined);
  assert.equal(reduced.doneAt, undefined);
  assert.equal(xp(Opus, reduced), 40);

  const removed = P.correctReadingSession(c, 2, null);
  assert.equal(removed.done, false);
  assert.equal(removed.page, 30);
  assert.equal(removed.chapter, 'Sec. 2');
  assert.equal(xp(Opus, removed), 25);
  assert.equal(P.discussionQuestions({}, removed.sessions[1].pages, removed.done).tier, 'medium');

  const beforeEnd = P.recordReadingSession(null, { id: 'no-total', page: 8, done: true, date: '2026-12-31', at: '2026-12-31T12:00:00Z' }).rec;
  assert.equal(P.correctReadingSession(beforeEnd, 0, null).done, false);
});

test('Reading corrections do not revive XP already included in a weekly review', () => {
  const { Opus } = env(), P = Opus.pursuits._;
  const doc = { format: 'opus-skills', updated: '2027-01-01T18:00:00Z', skills: {} };
  const { a, c } = fixture(Opus);
  const e = P.correctReadingSession(a, 0, { fromPage: 0, toPage: 8, date: '2027-01-01' });
  assert.equal(xp(Opus, e, doc), 0);
  const legacy = { id: 'legacy', page: 20, done: true, date: '2026-12-31', at: '2026-12-31T12:00:00Z',
    sessions: [{ date: '2026-12-30', pages: 5, fromPage: 0, toPage: 5 }, { date: '2026-12-31', pages: 15, fromPage: 5, toPage: 20 }] };
  const kept = P.correctReadingSession(legacy, 0, null);
  assert.equal(kept.done, true);
  assert.equal(xp(Opus, kept, doc), 0);
  assert.equal(xp(Opus, P.setReadingPage(legacy, 'legacy', 20), doc), 0);
  assert.equal(xp(Opus, P.setReadingPage(c, c.id, 0)), 65 - 25);
});

test('Set page: allows zero, preserves sessions, adds no XP and supports a new book', () => {
  const { Opus } = env(), P = Opus.pursuits._;
  const { c } = fixture(Opus);
  const zero = P.setReadingPage(c, c.id, '0');
  assert.equal(zero.page, 0);
  assert.equal(zero.done, false);
  assert.equal(zero.chapter, undefined);
  assert.deepEqual(plain(zero.sessions), plain(c.sessions));

  const fresh = P.setReadingPage(null, 'new-book', 0);
  assert.equal(fresh.page, 0);
  assert.equal(xp(Opus, fresh), 0);

  const manual = P.setReadingPage(null, 'new-book', '25', { title: 'New book', totalPages: 100 });
  assert.equal(xp(Opus, manual), 0);
  const logged = P.recordReadingSession(manual, { id: 'new-book', delta: 5, date: '2027-01-01' }).rec;
  assert.equal(logged.page, 30);
  assert.equal(logged.startPage, 25);
  assert.equal(P.correctReadingSession(logged, 0, null).page, 25);
});

test('Reading corrections reject invalid pages, dates and missing sessions', () => {
  const { Opus } = env(), P = Opus.pursuits._;
  const { a } = fixture(Opus);
  for (const v of ['', ' ', -1, 2.5, 'abc', null, 61]) {
    assert.throws(() => P.setReadingPage(a, a.id, v));
    assert.throws(() => P.correctReadingSession(a, 0, { fromPage: 0, toPage: v, date: '2026-12-30' }));
  }
  assert.throws(() => P.correctReadingSession(a, 0, { fromPage: 8, toPage: 3, date: '2026-12-30' }));
  for (const d of ['', '2026-02-30', '2026-13-01', 'yesterday', '2999-01-01'])
    assert.throws(() => P.correctReadingSession(a, 0, { fromPage: 0, toPage: 5, date: d }));
  assert.throws(() => P.correctReadingSession(a, 4, null));

  const zero = P.recordReadingSession(a, { id: a.id, page: 10, chapter: 'New chapter', date: '2026-12-31' }).rec;
  const dateOnly = P.correctReadingSession(zero, 1, { fromPage: 10, toPage: 10, date: '2027-01-01' });
  assert.equal(dateOnly.sessions[1].pages, 0);
  assert.equal(dateOnly.sessions[1].date, '2027-01-01');
});

test('Reading corrections persist and sync without restoring deleted sessions', () => {
  const { Opus } = env(), P = Opus.pursuits._, S = Opus.sync._;
  const { a } = fixture(Opus);
  Opus.store.data.reading = [a];
  const remote = S.logsOf(Opus.store.data);
  Opus.store.data.reading = [P.correctReadingSession(a, 0, null)];
  Opus.store.save(true);
  Opus.store.load();
  assert.equal(Opus.store.data.reading[0].page, 0);
  const local = S.logsOf(Opus.store.data);
  const merged = S.mergeLogs(remote, local, remote);
  assert.deepEqual(plain(merged.reading[0].sessions), []);
  assert.equal(merged.reading[0].page, 0);
  assert.equal(S.droppedFrom(remote, merged), 0);
});

test('Reading corrections retain the starting point when old sessions are trimmed', () => {
  const { Opus } = env(), P = Opus.pursuits._;
  let rec = P.setReadingPage(null, 'long', 0);
  for (let i = 0; i < 42; i++) rec = P.recordReadingSession(rec, { id: 'long', delta: 1, date: '2026-12-31' }).rec;
  assert.equal(rec.sessions.length, 40);
  assert.equal(rec.startPage, 2);
  while (rec.sessions.length) rec = P.correctReadingSession(rec, 0, null);
  assert.equal(rec.page, 2);
});

test('Growth book view preserves reading sessions when saving or changing completion', () => {
  const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
  const { Opus } = env(), { c } = fixture(Opus);
  Opus.store.data.reading = [c];
  const src = fs.readFileSync(path.join(__dirname, '..', 'js/tabs/growth.js'), 'utf8');
  const start = src.indexOf('const put = (page, done) => {');
  const end = src.indexOf('sv.onclick = () => { const v = st.get();', start);
  assert.ok(start >= 0 && end > start);
  const context = {
    Store: Opus.store, bk: { id: 'enchiridion' }, pg: c,
    arr: x => Array.isArray(x) ? x : [], today: () => '2027-01-01',
    api: { close() {} }, Opus, 
    pageOf: id => Opus.store.data.reading.find(r => r.id === id) || null
  };
  vm.createContext(context);
  vm.runInContext(src.slice(start, end) + '\nthis.put = put;', context);
  context.put(12, false);
  let rec = Opus.store.data.reading[0];
  assert.equal(rec.page, 12);
  assert.equal(!!rec.done, false);
  assert.deepEqual(plain(rec.sessions), plain(c.sessions));
  context.pg = rec;
  context.put(60, true);
  rec = Opus.store.data.reading[0];
  assert.equal(rec.done, true);
  assert.deepEqual(plain(rec.sessions), plain(c.sessions));
});
