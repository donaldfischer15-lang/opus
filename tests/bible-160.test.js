'use strict';
// Opus 1.60.0: offline Berean Standard Bible reader for Mark and Proverbs.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadOpus, plain } = require('./harness.js');

const ROOT = path.resolve(__dirname, '..');
const book = name => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/bible/bsb', name + '.json'), 'utf8'));

function env(growth) {
  const e = loadOpus(['js/core.js', 'js/skills.js', 'js/memory.js', 'js/listen.js', 'js/bible.js', 'js/tabs/pursuits.js', 'js/tabs/growth.js'],
    { plan: { name: 'Donald plan', mind: {} }, data: growth ? { growth } : {} });
  e.fetches = [];
  e.ctx.fetch = async url => {
    e.fetches.push(url);
    const f = path.join(ROOT, url);
    if (!fs.existsSync(f)) return { ok: false, status: 404 };
    return { ok: true, json: async () => JSON.parse(fs.readFileSync(f, 'utf8')) };
  };
  e.sheets = [];
  e.Opus.ui.sheet = opts => {
    const buttons = { '[data-bible-prev]': {}, '[data-bible-next]': {} };
    const classes = new Set();
    const api = {
      opts, title: opts.title, closed: false,
      el: { classList: { add: c => classes.add(c) }, classes },
      body: { innerHTML: '', scrollTop: 0 },
      foot: { innerHTML: '', querySelector: s => buttons[s] || null },
      setTitle(t) { api.title = t; },
      close() { api.closed = true; }
    };
    opts.render(api);
    e.sheets.push(api);
    return api;
  };
  return e;
}

const verses = html => [...html.matchAll(/data-verse="(\d+)"><sup>\d+<\/sup>/g)].map(m => Number(m[1]));

test('Bible parser: single chapter, reading prefixes and aliases', () => {
  const { Opus } = env();
  for (const ref of ['Mark 1', 'Read Mark 1', 'read mark 1', 'Start here: read Mark 1 (about 10 min)', 'Gospel of Mark 1', "Mark chapter 1"]) {
    const p = Opus.bible.parse(ref);
    assert.ok(p, ref);
    assert.equal(p.book, 'Mark', ref);
    assert.equal(p.startChapter, 1, ref);
    assert.equal(p.endChapter, 1, ref);
    assert.equal(p.startVerse, null, ref);
  }
});

test('Bible parser: chapter ranges, verse ranges and cross-chapter ranges', () => {
  const { Opus } = env();
  for (const ref of ['Mark 1-2', 'Mark 1–2', 'Mark 1 — 2']) {
    const p = Opus.bible.parse(ref);
    assert.deepEqual([p.book, p.startChapter, p.startVerse, p.endChapter, p.endVerse], ['Mark', 1, null, 2, null], ref);
  }
  const v = Opus.bible.parse('Mark 1:1-20');
  assert.deepEqual([v.book, v.startChapter, v.startVerse, v.endChapter, v.endVerse], ['Mark', 1, 1, 1, 20]);
  assert.equal(Opus.bible.label(Opus.bible.parse('Mark 3:5')), 'Mark 3:5');
  assert.equal(Opus.bible.label(Opus.bible.parse('Mark 1:40–2:5')), 'Mark 1:40–2:5');
  assert.equal(Opus.bible.label(Opus.bible.parse('Mark 1:1-3, 5, 7-8')), 'Mark 1:1–3, 1:5, 1:7–8');
});

test('Bible parser: Proverbs and references tied to a Pursuits book', () => {
  const { Opus } = env();
  assert.equal(Opus.bible.parse('Proverbs 2').book, 'Proverbs');
  assert.equal(Opus.bible.parse('Read Proverbs 3:5-6').startVerse, 5);
  assert.equal(Opus.bible.label(Opus.bible.parse('Proverbs 18 and 25')), 'Proverbs 18, 25');
  assert.equal(Opus.bible.label(Opus.bible.parse({ book: { id: 'gospel-of-mark', title: 'Gospel of Mark' }, ref: 'Chapter 2' })), 'Mark 2');
  assert.equal(Opus.bible.label(Opus.bible.parse({ book: null, rawBook: 'proverbs', ref: 'Proverbs 4' })), 'Proverbs 4');
});

test('Bible parser: unknown books, other readings and malformed references return null', () => {
  const { Opus } = env();
  for (const ref of [null, undefined, '', 'Romans 8:1–11', 'Matthew 5', 'Enchiridion 1', 'Mark', 'Mark Twain 1',
    'Mark page 3', 'Mark 0', 'Mark 3-1', 'Mark 1:20-2', 'Mark 1:0', 'Mark 1 and something', 'one spoken summary of Mark as a whole']) {
    assert.equal(Opus.bible.parse(ref), null, String(ref));
  }
  assert.equal(Opus.bible.parse({ book: { id: 'enchiridion', title: 'Enchiridion' }, ref: 'Mark 1' }), null);
});

test('Bible data: complete Mark and Proverbs, with omitted BSB verses preserving numbering', () => {
  const mark = book('mark'), prov = book('proverbs');
  assert.equal(Object.keys(mark).length, 16);
  assert.equal(Object.keys(prov).length, 31);
  assert.equal(Object.values(mark).flat().length, 678);
  assert.equal(Object.values(prov).flat().length, 915);
  assert.equal(mark['1'][0], 'This is the beginning of the gospel of Jesus Christ, the Son of God.');
  assert.equal(prov['1'][0], 'These are the proverbs of Solomon son of David, king of Israel,');
  const empty = [];
  for (const [c, vs] of Object.entries(mark)) vs.forEach((t, i) => { if (!t) empty.push('Mark ' + c + ':' + (i + 1)); });
  assert.deepEqual(empty, ['Mark 7:16', 'Mark 9:44', 'Mark 9:46', 'Mark 11:26', 'Mark 15:28']);
});

test('Bible reader renders exact verses, numbers, ranges and attribution', () => {
  const { Opus } = env();
  const B = Opus.bible, mark = book('mark'), prov = book('proverbs');
  const one = B.render(mark, B.parse('Mark 1'));
  assert.deepEqual(verses(one), Array.from({ length: 45 }, (_, i) => i + 1));
  assert.ok(one.includes(Opus.util.esc(mark['1'][0])));
  assert.ok(one.includes(Opus.util.esc(mark['1'][1])));
  assert.match(one, /Berean Standard Bible \(BSB\), bereanbible\.com\. Public domain\./);

  const range = B.render(mark, B.parse('Mark 1:3-5'));
  assert.deepEqual(verses(range), [3, 4, 5]);
  assert.ok(!range.includes(Opus.util.esc(mark['1'][0])));

  const chapters = B.render(mark, B.parse('Mark 1-2'));
  assert.deepEqual([...chapters.matchAll(/data-chapter="(\d+)"/g)].map(m => m[1]), ['1', '2']);
  assert.match(chapters, /<h3>Mark 2<\/h3>/);
  assert.equal(verses(chapters).length, 45 + 28);

  const cross = B.select(mark, B.parse('Mark 1:44-2:2'));
  assert.deepEqual(plain(cross.map(c => c.verses.map(v => v.number))), [[44, 45], [1, 2]]);

  const p = B.render(prov, B.parse('Proverbs 1'));
  assert.ok(p.includes(prov['1'][0]));
  assert.equal(verses(p).length, 33);

  const gap = B.render(mark, B.parse('Mark 7:15-17'));
  assert.deepEqual(verses(gap), [15, 17]);

  const escaped = B.render({ '1': ['<script>alert("x")<\/script> & more'] }, B.parse('Mark 1'));
  assert.ok(!escaped.includes('<script>'));
  assert.ok(escaped.includes('&lt;script&gt;'));
  assert.throws(() => B.render(mark, B.parse('Mark 17')));
  assert.throws(() => B.render(mark, B.parse('Mark 1:99')));
});

test('Bible reader sheet loads each book once and moves between chapters', async () => {
  const e = env();
  const api = e.Opus.bible.open('Mark 1-2');
  await api.ready;
  assert.equal(api.title, 'Mark 1–2');
  const prev = api.foot.querySelector('[data-bible-prev]'), next = api.foot.querySelector('[data-bible-next]');
  assert.equal(prev.disabled, true);
  assert.equal(next.disabled, false);
  next.onclick();
  assert.equal(api.title, 'Mark 3');
  assert.equal(prev.disabled, false);
  prev.onclick();
  assert.equal(api.title, 'Mark 2');
  prev.onclick();
  assert.equal(api.title, 'Mark 1');
  assert.equal(prev.disabled, true);

  const last = e.Opus.bible.open('Mark 16');
  await last.ready;
  assert.equal(last.foot.querySelector('[data-bible-next]').disabled, true);
  assert.deepEqual(e.fetches, ['data/bible/bsb/mark.json']);
  assert.equal(e.Opus.bible.open('Romans 8'), null);
  assert.equal(e.sheets.length, 2);
});

test('Bible reader reports load failures and retries on the next open', async () => {
  const e = env();
  const good = e.ctx.fetch;
  e.ctx.fetch = async () => ({ ok: false, status: 404 });
  const api = e.Opus.bible.open('Proverbs 1');
  await api.ready;
  assert.match(api.body.innerHTML, /Could not open this passage/);
  e.ctx.fetch = good;
  const again = e.Opus.bible.open('Proverbs 1');
  await again.ready;
  assert.match(again.body.innerHTML, /data-verse="1"/);
});

test('Growth opens bundled Bible passages and keeps other books on their existing path', async () => {
  const e = env();
  const G = e.Opus.growth._;
  const before = JSON.stringify(e.Opus.store.data);
  const went = [], guides = [];
  e.Opus.go = t => went.push(t);
  e.Opus.pursuits.bookGuideSheet = b => guides.push(b.id);

  G.openPassage({ book: null, ref: 'Proverbs 2' });
  await e.sheets[0].ready;
  assert.equal(e.sheets[0].title, 'Proverbs 2');
  assert.deepEqual(went, []);
  assert.equal(JSON.stringify(e.Opus.store.data), before, 'reading does not mark anything done');

  const ench = { id: 'enchiridion', title: 'Enchiridion' };
  G.openPassage({ book: ench, ref: 'Enchiridion 1' });
  assert.deepEqual(went, ['pursuits']);
  assert.deepEqual(guides, ['enchiridion']);
  G.openPassage({ book: null, ref: 'Romans 8' });
  assert.equal(e.sheets.length, 1);
  assert.deepEqual(guides, ['enchiridion']);

  const mark = { id: 'gospel-of-mark', title: 'Gospel of Mark' };
  G.openPassage({ book: mark, ref: 'Mark 99' });
  await e.sheets[1].ready;
  assert.equal(e.sheets[1].closed, true);
  assert.deepEqual(guides, ['enchiridion', 'gospel-of-mark']);
});

test('Service worker caches the Bible reader and every bundled book for 1.60.0', () => {
  const e = env();
  const listeners = {};
  const self = {
    addEventListener: (name, fn) => { listeners[name] = fn; },
    skipWaiting() {}, clients: { claim() {} }, location: { origin: 'http://localhost' }
  };
  const ctx = vm.createContext({ self, Request: class { constructor(u) { this.url = u; } }, URL, console });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), ctx);
  let cacheName, added = [];
  ctx.caches = { open: async name => { cacheName = name; return { addAll: async reqs => { added = reqs.map(r => r.url); } }; } };
  let done;
  listeners.install({ waitUntil: p => { done = p; } });
  return done.then(() => {
    assert.equal(cacheName, 'opus-1.60.0');
    assert.equal(e.Opus.VERSION, '1.60.0');
    for (const f of ['js/bible.js', ...e.Opus.bible.files]) {
      assert.ok(added.includes(f), f);
      assert.ok(fs.existsSync(path.join(ROOT, f)), f);
    }
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    assert.ok(html.indexOf('js/bible.js') > 0 && html.indexOf('js/bible.js') < html.indexOf('js/tabs/pursuits.js'));
  });
});
