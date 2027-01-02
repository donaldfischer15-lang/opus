/* Offline Bible reader. Each book is data/bible/bsb/<slug>.json: { "1": ["verse 1", "verse 2", ...], ... }.
   To add a book, save its file in that folder, add its name to BUNDLED below,
   and add the file to SHELL in sw.js so it is available offline. */
(function (root) {
  'use strict';
  const BUNDLED = ['Mark', 'Proverbs'];
  const ALIASES = {
    'Mark': ['Gospel of Mark', 'The Gospel of Mark'],
    'Proverbs': ['Book of Proverbs', 'The Book of Proverbs', 'The Proverbs']
  };
  const slug = s => String(s || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const file = name => 'data/bible/bsb/' + slug(name) + '.json';
  const Opus = root.Opus = root.Opus || {};

  const names = [];
  BUNDLED.forEach(name => {
    const aliases = [name, ...(ALIASES[name] || ['Book of ' + name, 'The Book of ' + name, 'Gospel of ' + name, 'The Gospel of ' + name])];
    aliases.forEach(a => names.push({ alias: a, name }));
  });
  names.sort((a, b) => b.alias.length - a.alias.length);
  const rx = s => s.replace(/[.*+?^$|]/g, '\\$&').replace(/\(/g, '\\(').replace(/\)/g, '\\)').replace(/\s+/g, '[\\s-]+');

  function bookName(value) {
    if (value && typeof value === 'object') return bookName(value.id) || bookName(value.title);
    const n = slug(value);
    if (!n) return null;
    const hit = names.find(x => slug(x.alias) === n);
    return hit ? hit.name : null;
  }

  // One part: 2 | 1-2 | 1:4 | 1:1-20 | 1:40-2:5. "Mark 1:3, 5, 7-9" continues in the same chapter.
  const PART = /^(\d+)(?:\s*:\s*(\d+))?(?:\s*-\s*(\d+)(?:\s*:\s*(\d+))?)?$/;

  function parsePart(text, previous) {
    const m = PART.exec(text);
    if (!m) return null;
    let c1, v1, c2, v2;
    if (previous && previous.endVerse != null && text.indexOf(':') < 0) {
      c1 = c2 = previous.endChapter;
      v1 = Number(m[1]);
      v2 = m[3] != null ? Number(m[3]) : v1;
    } else {
      c1 = Number(m[1]);
      if (m[2] != null) {
        v1 = Number(m[2]);
        if (m[3] == null) { c2 = c1; v2 = v1; }
        else if (m[4] != null) { c2 = Number(m[3]); v2 = Number(m[4]); }
        else { c2 = c1; v2 = Number(m[3]); }
      } else {
        v1 = null; v2 = null;
        if (m[4] != null) return null;
        c2 = m[3] != null ? Number(m[3]) : c1;
      }
    }
    const nums = [c1, c2, v1, v2].filter(n => n != null);
    if (nums.some(n => !Number.isSafeInteger(n) || n < 1)) return null;
    if (c2 < c1) return null;
    if (c1 === c2 && v1 != null && v2 < v1) return null;
    return { startChapter: c1, startVerse: v1, endChapter: c2, endVerse: v2 };
  }

  function parse(input) {
    let ref;
    const obj = input && typeof input === 'object' ? input : null;
    ref = obj ? obj.ref : input;
    if (typeof ref !== 'string') return null;
    const hint = obj ? (bookName(obj.book) || bookName(obj.rawBook)) : null;

    let s = ref.trim().replace(/[–—−‐‑]/g, '-').replace(/\s+/g, ' ');
    s = s.replace(/^(?:start here:\s*)?(?:please\s+)?(?:read|reading)\s+/i, '');
    while (/\s*\([^()]*\)\s*$/.test(s)) s = s.replace(/\s*\([^()]*\)\s*$/, '');
    s = s.replace(/\.$/, '').trim();

    let book = null, rest = '';
    for (const x of names) {
      const m = new RegExp('^' + rx(x.alias) + '(?=\\s|\\d|$)\\s*(.*)$', 'i').exec(s);
      if (m) { book = x.name; rest = m[1]; break; }
    }
    if (!book && hint && /^(?:(?:chapters?|ch\.?)\s*)?\d/i.test(s)) {
      book = hint; rest = s;
    }
    if (!book) return null;

    // A different resolved book keeps its existing behavior.
    if (obj) {
      if (obj.book && bookName(obj.book) !== book) return null;
      if (!obj.book && obj.rawBook && hint && hint !== book) return null;
    }

    rest = rest.replace(/^(?:chapters?|ch\.?)\s*/i, '').trim();
    if (!rest) return null;
    const parts = rest.split(/\s*(?:,|;)\s*(?:and\s+)?|\s+and\s+|\s*&\s*/i);
    const segments = [];
    for (const part of parts) {
      const prev = segments[segments.length - 1];
      const seg = parsePart(part.trim(), prev);
      if (!seg) return null;
      if (prev) {
        const prevEnd = prev.endVerse == null ? Infinity : prev.endVerse;
        const start = seg.startVerse == null ? 0 : seg.startVerse;
        if (seg.startChapter < prev.endChapter || (seg.startChapter === prev.endChapter && start <= prevEnd)) return null;
      }
      segments.push(seg);
    }
    const first = segments[0], last = segments[segments.length - 1];
    return {
      book, startChapter: first.startChapter, startVerse: first.startVerse,
      endChapter: last.endChapter, endVerse: last.endVerse, segments
    };
  }

  function label(p) {
    return p.book + ' ' + p.segments.map(s => {
      let a = String(s.startChapter) + (s.startVerse != null ? ':' + s.startVerse : '');
      if (s.startChapter === s.endChapter) {
        if (s.endVerse != null && s.endVerse !== s.startVerse) a += '–' + s.endVerse;
      } else {
        a += '–' + s.endChapter + (s.endVerse != null ? ':' + s.endVerse : '');
      }
      return a;
    }).join(', ');
  }

  function chapterPassage(book, chapter) {
    const s = { startChapter: chapter, startVerse: null, endChapter: chapter, endVerse: null };
    return Object.assign({ book }, s, { segments: [s] });
  }

  function select(data, p) {
    if (!data || typeof data !== 'object' || !p) throw new Error('Invalid Bible passage');
    const out = [];
    p.segments.forEach(s => {
      for (let c = s.startChapter; c <= s.endChapter; c++) {
        const verses = Object.prototype.hasOwnProperty.call(data, String(c)) ? data[String(c)] : null;
        if (!Array.isArray(verses)) throw new Error('This passage is not available.');
        const from = c === s.startChapter && s.startVerse != null ? s.startVerse : 1;
        const to = c === s.endChapter && s.endVerse != null ? s.endVerse : verses.length;
        if (from > verses.length || to > verses.length) throw new Error('This passage is not available.');
        const list = [];
        for (let v = from; v <= to; v++) {
          // BSB omits a few verses found only in later manuscripts; empty places keep the numbering right.
          if (verses[v - 1]) list.push({ number: v, text: verses[v - 1] });
        }
        out.push({ chapter: c, verses: list });
      }
    });
    return out;
  }

  function render(data, p) {
    const esc = Opus.util.esc;
    const chapters = select(data, p);
    return chapters.map(ch =>
      '<section class="bible-chapter" data-chapter="' + ch.chapter + '">' +
      (chapters.length > 1 ? '<h3>' + esc(p.book + ' ' + ch.chapter) + '</h3>' : '') +
      '<p>' + ch.verses.map(v => '<span class="bible-verse" data-verse="' + v.number + '"><sup>' + v.number + '</sup>&nbsp;' + esc(v.text) + '</span>').join(' ') + '</p>' +
      '</section>'
    ).join('') + '<p class="bible-credit">Berean Standard Bible (BSB), bereanbible.com. Public domain.</p>';
  }

  const cache = new Map();
  function load(book) {
    const name = bookName(book);
    if (!name) return Promise.reject(new Error('This book is not available in Opus.'));
    if (!cache.has(name)) {
      const promise = Promise.resolve().then(() => fetch(file(name))).then(r => {
        if (!r || !r.ok) throw new Error('Could not load this book.');
        return r.json();
      }).then(data => {
        if (!data || typeof data !== 'object' || !Array.isArray(data['1'])) throw new Error('Could not load this book.');
        return data;
      });
      cache.set(name, promise);
      promise.catch(() => cache.delete(name));
    }
    return cache.get(name);
  }

  function open(input, onUnavailable) {
    const initial = parse(input);
    if (!initial) return null;
    const ui = Opus.ui;
    let current = initial, data = null, apiRef = null, closed = false, started = null;

    function show(api) {
      const html = render(data, current);
      api.setTitle(label(current));
      api.body.innerHTML = html;
      api.body.scrollTop = 0;
      const last = Math.max(...Object.keys(data).map(Number).filter(Number.isFinite));
      api.foot.querySelector('[data-bible-prev]').disabled = current.startChapter <= 1;
      api.foot.querySelector('[data-bible-next]').disabled = current.endChapter >= last;
    }

    function move(dir) {
      if (!data || !apiRef) return;
      const c = dir < 0 ? current.startChapter - 1 : current.endChapter + 1;
      if (!Object.prototype.hasOwnProperty.call(data, String(c))) return;
      current = chapterPassage(current.book, c);
      show(apiRef);
    }

    function fail() {
      if (closed || !apiRef) return;
      if (onUnavailable) { closed = true; apiRef.close(true); onUnavailable(); return; }
      apiRef.body.innerHTML = '<p class="note">Could not open this passage. Close this and try again.</p>';
    }

    const api = ui.sheet({
      title: label(initial), full: true, foot: true,
      onClose() { closed = true; },
      render(a) {
        a.el.classList.add('bible-sheet');
        apiRef = a;
        a.foot.innerHTML = '<div class="bible-nav"><button type="button" class="btn quiet" data-bible-prev disabled>‹ Previous chapter</button><button type="button" class="btn quiet" data-bible-next disabled>Next chapter ›</button></div>';
        a.foot.querySelector('[data-bible-prev]').onclick = () => move(-1);
        a.foot.querySelector('[data-bible-next]').onclick = () => move(1);
        if (data) { show(a); return; }
        a.body.innerHTML = '<p class="note">Loading…</p>';
        if (!started) {
          started = load(initial.book).then(d => {
            if (closed) return;
            data = d;
            try { show(a); } catch (e) { data = null; fail(); }
          }).catch(fail);
        }
      }
    });
    const before = api.close;
    api.close = function (silent) { closed = true; return before.call(api, silent); };
    api.ready = started;
    return api;
  }

  Opus.bible = { books: BUNDLED.slice(), files: BUNDLED.map(file), parse, label, render, select, load, open, bookName, chapterPassage };
})(window);
