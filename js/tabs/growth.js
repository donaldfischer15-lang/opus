/* Growth tab (Opus 1.59.0): one clear card from Cassius — core idea and one thing to do, for morning or evening.
   Uses course.state.today (with weekly q1Weeks fallback when missing/stale), shared Today checks (morning-cassius / reading + msb-mind)
   with ownership-safe Undo, phone-built-in Listen only (never Opus.voice / ElevenLabs), Pursuits passage linking,
   folded This week and Past, small The Lamp, optional Get to know last, and zero clutter. All existing logs and legacy growth data stay intact. */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Plan = Opus.plan, Store = Opus.store, ui = Opus.ui, h = ui.h;

  const G = () => Store.data.growth || ((Plan.p && Plan.p.name === 'Example plan') || window.OPUS_PREVIEW ? window.OPUS_EXAMPLE_GROWTH : null) || null;
  const todayKey = (d) => U.key(d || new Date());
  const arr = x => (Array.isArray(x) ? x : []);
  const isObj = x => x != null && typeof x === 'object' && !Array.isArray(x);
  const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const words = t => (String(t || '').trim() ? String(t).trim().split(/\s+/).length : 0);
  const sentences = t => Math.max(1, (String(t).match(/[.!?…]+(\s|$)/g) || []).length);
  const ago = k => { const n = U.daysBetween(U.parseKey(k), new Date()); return n === 0 ? 'today' : n === 1 ? 'yesterday' : n === -1 ? 'tomorrow' : n > 1 && n < 7 ? U.DAY_NAMES[U.parseKey(k).getDay()] : U.fmtDateShort(k); };
  const longDay = k => U.DAY_NAMES[U.parseKey(k).getDay()] + ', ' + U.fmtDateShort(k);
  const set = (el, sel, text) => { const x = sel ? el.querySelector(sel) : el; if (x) x.textContent = text; return x; };
  const day3 = d => U.DAY_NAMES[d.getDay()].slice(0, 3) + ' ' + U.fmtDateShort(d);

  const DONE_TAG = 'Growth done';
  const FEEL_TAG = 'Growth feel';
  const SLOT_CHECK = { morning: 'morning-cassius', evening: 'reading' };
  const MIND_CHECK = 'msb-mind';
  const LEGACY_EVENING_CHECK = 'growth-lesson';
  const SPOKEN_HINT = 'Answer aloud, or tell Cassius in chat.';
  const FULL_HEADER = 'Optional full: read 20–25 min, then talk with Cassius 10–15 min.';
  const SAVED_WRITING_MSG = 'Saved for Cassius. His reply appears under this card. You can also bring the same answer to your chat with Cassius for a correction right away.';
  const SUNDAY_REPLY_HINT = 'Cassius replies with 1 strength, 1 clarity fix, and 1 logic gap.';
  const FICTION_IDS = ['red-rising', 'shadow-of-what-was-lost', 'empire-of-silence', 'iron-gold'];
  const METHOD_LABEL = { listen: 'Listen', 'say-it-back': 'Say it back', paper: 'Paper', 'back-and-forth': 'Back and forth' };
  const BOOK_ALIASES = {
    'mark': 'gospel-of-mark',
    'the-gospel-of-mark': 'gospel-of-mark',
    'zinsser': 'on-writing-well',
    'weston': 'rulebook-for-arguments',
    'the-enchiridion': 'enchiridion'
  };
  const GROWTH_WRITING_KINDS = new Set(['lesson', 'recall', 'piece', 'teachback', 'reading', 'reply', 'workshop', 'walk', 'seal']);
  const KIND_NAME = { lesson: 'Answer', recall: 'Explained again', teachback: 'Teach-back', workshop: 'Workshop', walk: 'From the Walk', seal: 'Sealed question', piece: 'The unit’s piece', reply: 'Reply to Cassius', '': 'Writing' };
  const STAGES = ['cold', 'reading', 'piece', 'teachback', 'verdict'];
  const FOLD_KEYS = ['week', 'past'];

  /* press and hold: fn runs after ms. Returns a check that says whether the last press was a hold, so its click can be ignored */
  const hold = (el, fn, ms) => {
    let t = null, held = false;
    el.addEventListener('pointerdown', () => { held = false; clearTimeout(t); t = setTimeout(() => { held = true; fn(); }, ms || 550); });
    ['pointerup', 'pointerleave', 'pointercancel', 'scroll'].forEach(e => el.addEventListener(e, () => clearTimeout(t)));
    el.addEventListener('contextmenu', e => e.preventDefault());
    return () => { const was = held; held = false; return was; };
  };

  /* Cassius may write a little markdown: paragraphs, "- " lists, "> " quotes, "### " headings, **bold**, *italic* */
  function prose(text) {
    const inline = s => U.esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
    return String(text || '').trim().split(/\n\s*\n/).map(block => {
      const lines = block.split('\n');
      if (lines.every(l => /^\s*[-•]\s+/.test(l))) return '<ul>' + lines.map(l => '<li>' + inline(l.replace(/^\s*[-•]\s+/, '')) + '</li>').join('') + '</ul>';
      if (lines.every(l => /^\s*>\s?/.test(l))) return '<blockquote>' + inline(lines.map(l => l.replace(/^\s*>\s?/, '')).join(' ')) + '</blockquote>';
      if (/^#{1,3}\s/.test(lines[0]) && lines.length === 1) return '<h4>' + inline(lines[0].replace(/^#+\s/, '')) + '</h4>';
      return '<p>' + lines.map(inline).join('<br>') + '</p>';
    }).join('');
  }

  /* ---------- normalization & book resolver (§3.2) ---------- */
  function normToken(s) {
    return String(s || '')
      .trim()
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/'/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  const stripLeadingThe = s => String(s || '').replace(/^the-/, '');

  function mergedBooks(g) {
    if (Opus.pursuits && Opus.pursuits.mergeBooks) return Opus.pursuits.mergeBooks(g, Store.data.readingBooks);
    const out = [];
    const byId = new Map();
    arr(g && g.reading).filter(b => b && b.id && b.title).forEach(b => byId.set(b.id, Object.assign({ source: 'cassius' }, b)));
    arr(Store.data.readingBooks).filter(b => b && b.id && b.title).forEach(b => byId.set(b.id, Object.assign({ source: 'mine' }, b)));
    byId.forEach(v => out.push(v));
    return out;
  }

  function resolvePassageBook(passage, books, opts) {
    opts = opts || {};
    const list = Array.isArray(books) ? books : [];
    if (!passage || !list.length) return null;
    const rawBook = passage.book != null ? String(passage.book).trim() : '';
    const rawRef = passage.ref != null ? String(passage.ref).trim() : '';

    if (rawBook) {
      // 1. Exact id match
      const exact = list.find(b => b && b.id === rawBook);
      if (exact) return exact;
      // 2. Normalized id + alias (only to an id that exists in list)
      const nb = normToken(rawBook);
      if (nb) {
        const byNormId = list.filter(b => b && normToken(b.id) === nb);
        if (byNormId.length === 1) return byNormId[0];
        if (byNormId.length > 1) return null;
        const aliased = BOOK_ALIASES[nb];
        if (aliased) {
          const hit = list.find(b => b && b.id === aliased);
          if (hit) return hit;
        }
        // 3. Normalized title match (allowing one leading "the-" to differ), unique only
        const nbCore = stripLeadingThe(nb);
        const byTitle = list.filter(b => b && stripLeadingThe(normToken(b.title)) === nbCore);
        if (byTitle.length === 1) return byTitle[0];
      }
      // Explicit non-empty book did not match: never override using ref
      return null;
    }

    // 4. Only if passage.book is null or missing, infer from start of ref
    if (!rawRef) return null;
    const candidates = [rawRef];
    if (opts.allowAuthorPrefix && /,/.test(rawRef)) {
      const afterComma = rawRef.replace(/^[^,]+,\s*/, '').trim();
      if (afterComma) candidates.push(afterComma);
    }
    const validTail = tail => {
      if (!tail) return true;
      return /^(?:\d+|chapter|ch|book|section|part|pages?|pp?)(?=$|-)/i.test(tail);
    };
    const matchStart = str => {
      const nref = normToken(str);
      if (!nref) return null;
      const entries = [];
      list.forEach(b => {
        if (!b) return;
        const keys = new Set();
        const bid = normToken(b.id);
        const btitle = normToken(b.title);
        if (bid) keys.add(bid);
        if (btitle) { keys.add(btitle); keys.add(stripLeadingThe(btitle)); }
        keys.forEach(k => { if (k) entries.push({ key: k, book: b }); });
      });
      Object.keys(BOOK_ALIASES).forEach(alias => {
        const target = list.find(b => b && b.id === BOOK_ALIASES[alias]);
        if (target) entries.push({ key: alias, book: target });
      });
      let bestLen = -1;
      let bestBooks = new Map();
      entries.forEach(({ key, book }) => {
        if (nref === key || nref.startsWith(key + '-')) {
          const tail = nref === key ? '' : nref.slice(key.length + 1);
          if (!validTail(tail)) return;
          if (key.length > bestLen) {
            bestLen = key.length;
            bestBooks = new Map([[book.id, book]]);
          } else if (key.length === bestLen) {
            bestBooks.set(book.id, book);
          }
        }
      });
      return bestBooks.size === 1 ? Array.from(bestBooks.values())[0] : null;
    };
    for (const c of candidates) {
      const hit = matchStart(c);
      if (hit) return hit;
    }
    return null;
  }

  function normalizePassages(raw, books, opts) {
    if (!raw) return [];
    const list = Array.isArray(raw) ? raw : [raw];
    return list
      .filter(p => p && typeof p === 'object' && typeof p.ref === 'string' && p.ref.trim())
      .map(p => {
        const ref = p.ref.trim();
        const bookKey = p.book != null && String(p.book).trim() ? String(p.book).trim() : null;
        const book = resolvePassageBook({ book: bookKey, ref }, books, opts);
        return { rawBook: bookKey, ref, book };
      });
  }

  function isFictionBook(book, rawBook, ref) {
    if (book) {
      if (book.shelf === 'fire' || book.fiction === true) return true;
      const bi = normToken(book.id), bt = normToken(book.title);
      if (FICTION_IDS.some(f => bi.includes(f) || bt.includes(f))) return true;
    }
    const rb = normToken(rawBook), rr = normToken(ref);
    return FICTION_IDS.some(f => (rb && rb.includes(f)) || (rr && rr.includes(f)));
  }

  /* ---------- logs & matching helpers ---------- */
  const writing = () => arr(Store.data.writing).filter(w => w && w.date && w.text);
  const kept = () => arr(Store.data.kept).filter(k => k && k.text);
  const rememberList = () => (Store.data.remember = Array.isArray(Store.data.remember) ? Store.data.remember : []);
  const notes = () => arr((G() || {}).notes).filter(n => n && n.text && isDate(n.date));
  const noteFor = on => notes().filter(n => n.on === on).sort((a, b) => b.date.localeCompare(a.date))[0] || null;
  const noteOnWriting = w => {
    if (!w) return null;
    if (w.id) { const byId = noteFor('writing:' + w.id); if (byId) return byId; }
    return noteFor((w.kind || 'writing') + ':' + w.date) || (!w.kind ? noteFor('writing') : null);
  };
  const noteRef = n => 'note:' + (n.id ? n.id : n.date + (n.on ? ':' + n.on : ''));
  const noteKey = n => n.date + '|' + (n.on || '') + '|' + String(n.text || '').slice(0, 40);

  function saveWriting(entry) {
    const ref = w => w.on || w.unit || '';
    const list = arr(Store.data.writing);
    const same = w => w.date === entry.date && (w.kind || '') === (entry.kind || '') && ref(w) === ref(entry);
    const prev = list.find(same);
    const nowIso = new Date().toISOString();
    const saved = Object.assign({}, entry, { id: entry.id || (prev && prev.id) || U.uid() });
    if (prev) {
      if (prev.at) saved.at = prev.at;
      else delete saved.at;
      saved.editedAt = nowIso;
    } else {
      saved.at = entry.at || nowIso;
    }
    Store.data.writing = list.filter(w => !same(w)).concat([saved]);
    Store.save();
    return saved;
  }

  /* Legacy helpers kept exported for existing tests */
  const FORM_KIND = { 'teach-back': 'teachback', teachback: 'teachback', workshop: 'workshop', walk: 'walk', seal: 'seal' };
  const kindFor = l => FORM_KIND[String((l && l.form) || '').toLowerCase()] || 'lesson';
  const readOnly = l => /^(thought|quiet)/i.test(String((l && l.form) || ''));

  function answerTo(kind, q, opts) {
    const list = writing();
    if (opts && opts.id) {
      const byId = list.find(w => w.id === opts.id);
      if (byId) return byId;
    }
    if (opts && opts.lessonId) {
      const byLesson = list.filter(w => (w.kind || '') === kind && w.lessonId === opts.lessonId).sort((a, b) => b.date.localeCompare(a.date))[0];
      if (byLesson) return byLesson;
    }
    const minD = opts && typeof opts.minDate === 'string' && isDate(opts.minDate) ? opts.minDate : '';
    return q ? list.filter(w => (w.kind || '') === kind && w.prompt === q && (!minD || w.date >= minD)).sort((a, b) => b.date.localeCompare(a.date))[0] || null : null;
  }
  function answerForLesson(l) {
    if (!l) return null;
    const mMind = (Plan.p && Plan.p.mind) || {}, rsD = typeof mMind.restart === 'string' && isDate(mMind.restart) ? mMind.restart : '';
    const minDate = [isDate(l.date) ? l.date : '', rsD].filter(Boolean).sort().pop() || '';
    const opts = Object.assign(l.id ? { lessonId: l.id } : {}, minDate ? { minDate } : {});
    return answerTo(kindFor(l), l.question, opts);
  }
  const proofOf = ref => {
    const s = String(ref || '');
    const idm = /^writing:([a-z0-9_-]+)$/i.exec(s);
    if (idm && !/^\d{4}-\d{2}-\d{2}$/.test(idm[1])) {
      const byId = writing().find(x => x.id === idm[1]);
      if (byId) return byId;
    }
    const m = /^writing:(\d{4}-\d{2}-\d{2})(?::(\w+))?(?::([\w-]+))?$/.exec(s);
    return m ? writing().find(x => x.date === m[1] && (!m[2] || (x.kind || '') === m[2]) && (!m[3] || x.unit === m[3])) || null : null;
  };
  function courseOf(g) {
    const c = g && g.course; if (!c || !Array.isArray(c.subjects)) return null;
    const subjects = c.subjects.filter(x => x && x.id && x.name).map(sb => {
      const o = Object.assign({}, sb);
      o.units = arr(sb.units).filter(u => u && u.title).map((u, i) => Object.assign({}, u, { n: Number(u.n) || i + 1, id: sb.id + '-' + (Number(u.n) || i + 1), subject: o }));
      return o;
    });
    if (!subjects.length) return null;
    const all = subjects.flatMap(x => x.units);
    const cur = all.find(u => u.id === c.current) || all.find(u => u.state === 'current') || null;
    all.forEach(u => { u.st = u.state === 'solid' || u.state === 'thin' ? u.state : cur && u.id === cur.id ? 'current' : 'ahead'; });
    return { subjects, all, cur };
  }
  const pieceOf = (u, kind) => writing().filter(w => w.unit === u.id && w.kind === kind).sort((a, b) => b.date.localeCompare(a.date))[0] || null;
  function coldPieceTeach(g) {
    const cu = (courseOf(g) || {}).cur;
    const ws = writing().slice().sort((a, b) => a.date.localeCompare(b.date));
    const cold = cu ? (ws.find(w => w.unit === cu.id && (w.kind === 'lesson' || !w.kind)) || null) : (ws.find(w => w.kind === 'lesson' || !w.kind) || null);
    const piece = cu ? pieceOf(cu, 'piece') : (ws.filter(w => w.kind === 'piece').pop() || null);
    const teach = cu ? pieceOf(cu, 'teachback') : (ws.filter(w => w.kind === 'teachback').pop() || null);
    return { unit: cu, cold, piece, teach };
  }

  /* Talk stays hidden in 1.59.0; validator retained for existing tests */
  const TALK_HOSTS = ['grok.com', 'www.grok.com', 'x.com', 'www.x.com'];
  function validateTalkUrl(raw) {
    if (typeof raw !== 'string' || !raw || raw !== raw.trim()) return null;
    if (/[\u0000-\u001f\u007f\\]/.test(raw)) return null;
    let parsed;
    try { parsed = new URL(raw); } catch (e) { return null; }
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
    if (parsed.port && parsed.port !== '443') return null;
    if (!TALK_HOSTS.includes(parsed.hostname.toLowerCase())) return null;
    return parsed.href;
  }
  const talkUrl = () => validateTalkUrl(((G() || {}).talk || {}).url);
  const talkLink = () => null;
  const talkCard = () => null;

  /* ---------- course.state helpers ---------- */
  function courseState(g) {
    const raw = g && g.course && g.course.state;
    if (!isObj(raw)) return null;
    const rawStage = typeof raw.stage === 'string' ? raw.stage.toLowerCase() : '';
    const normStage = rawStage === 'study' ? 'reading' : rawStage;
    const st = STAGES.includes(normStage) ? normStage : null;
    return {
      stage: st,
      lastAnswerId: typeof raw.lastAnswerId === 'string' && raw.lastAnswerId ? raw.lastAnswerId : null,
      pendingTurn: typeof raw.pendingTurn === 'string' && raw.pendingTurn ? raw.pendingTurn : null,
      replyBy: raw.replyBy === 'grok' || raw.replyBy === 'antigravity' ? raw.replyBy : null,
      askedAt: typeof raw.askedAt === 'string' && raw.askedAt ? raw.askedAt : null,
      messagesToday: Number.isFinite(Number(raw.messagesToday)) ? Number(raw.messagesToday) : 0,
      seq: Number.isFinite(Number(raw.seq)) ? Number(raw.seq) : null
    };
  }
  function elapsedHoursSince(stamp, nowMs) {
    if (!stamp) return 0;
    const s = String(stamp);
    const ts = /^\d{4}-\d{2}-\d{2}$/.test(s) ? U.parseKey(s).getTime() + 12 * 36e5 : Date.parse(s);
    if (!Number.isFinite(ts)) return 0;
    return Math.max(0, ((nowMs != null ? nowMs : Date.now()) - ts) / 36e5);
  }
  function effectivePendingTurn(g) {
    const l = g && g.lesson;
    const td = g && g.course && g.course.state && g.course.state.today;
    if (readOnly(l) || (isObj(td) && td.kind === 'rest' && td.date === todayKey())) return null;
    const st = courseState(g);
    if (!st || !st.pendingTurn) return null;
    if (noteFor('writing:' + st.pendingTurn)) return null;
    return st.pendingTurn;
  }
  function replyOwed(o) {
    o = o || {};
    if (readOnly(o.lesson)) return { owed: false, late: false, pendingTurn: null, reason: 'readonly' };
    const ans = o.answer || null, note = o.note || null, st = o.state || null;
    if (note) return { owed: false, late: false, pendingTurn: null, reason: 'replied' };
    const pendingTurn = st && st.pendingTurn && (!o.hasNoteForPending) ? st.pendingTurn : null;
    if (ans) {
      const since = ans.at || ans.date || (st && st.askedAt) || null;
      const late = elapsedHoursSince(since, o.nowMs) >= 24;
      return { owed: true, late, since, pendingTurn: pendingTurn || ans.id || null, label: late ? 'I still owe you a reply.' : 'Saved. I’ll answer here.' };
    }
    if (pendingTurn) {
      const since = (st && st.askedAt) || null;
      const late = elapsedHoursSince(since, o.nowMs) >= 24;
      return { owed: true, late, since, pendingTurn, label: late ? 'I still owe you a reply.' : 'Saved. I’ll answer here.' };
    }
    return { owed: false, late: false, pendingTurn: null, reason: 'none' };
  }
  function restartPending(mind, latestDate) {
    const m = mind || {};
    if (isDate(m.paused)) return false;
    const rs = isDate(m.restart) ? m.restart : null;
    if (!rs) return false;
    const ld = isDate(latestDate) ? latestDate : '';
    return !ld || ld < rs;
  }
  function latestGrowthContentDate(g, nowKey) {
    const cands = [];
    const td = g && g.course && g.course.state && g.course.state.today;
    const ld = g && g.lesson && g.lesson.date;
    if (isObj(td) && isDate(td.date) && td.date <= nowKey) cands.push(td.date);
    if (isDate(ld) && ld <= nowKey) cands.push(ld);
    return cands.sort().pop() || '';
  }

  /* ---------- Done storage, undo records, ownership & manual overrides (§4.1) ---------- */
  const doneRecId = (date, slot) => 'gdone-' + date + '-' + slot;
  const checkVal = (date, item) => (Array.isArray((Store.data.checks || {})[date]) && Store.data.checks[date].includes(item));
  const checkAtOf = (date, item) => {
    const ca = Store.data.checkAt && Store.data.checkAt[date];
    return ca && typeof ca[item] === 'string' && ca[item] ? ca[item] : null;
  };
  const getDoneRec = (date, slot) => rememberList().find(r => r && r.tag === DONE_TAG && r.id === doneRecId(date, slot)) || null;
  const findSlotWriting = (slotId, suffix) => {
    const targetOn = suffix ? slotId + ':' + suffix : slotId;
    return writing().filter(w => w.on === targetOn && (suffix === 'recall' ? w.kind === 'recall' : w.kind !== 'reply')).sort((a, b) => b.date.localeCompare(a.date))[0] || null;
  };
  const mainAnswerFor = slotId => writing().find(w => w.on === slotId && w.kind !== 'reply' && w.kind !== 'recall') || null;
  const fullAnswerFor = slotId => findSlotWriting(slotId, 'full');
  const recallAnswerFor = slotId => findSlotWriting(slotId, 'recall');

  function ownsCurrentCheck(rec, item) {
    if (!rec || !rec.active || !isObj(rec.owned) || !(item in rec.owned)) return false;
    if (!checkVal(rec.date, item)) return false;
    const expected = rec.owned[item];
    const cur = checkAtOf(rec.date, item);
    if (expected == null) return true; // no timestamp recorded at claim time
    return cur === expected;
  }

  function isSlotComplete(date, slot) {
    const item = SLOT_CHECK[slot];
    const checked = checkVal(date, item) || (slot === 'evening' && checkVal(date, LEGACY_EVENING_CHECK));
    if (checked) return true;
    const rec = getDoneRec(date, slot);
    if (rec && (rec.undone || rec.manualOverride)) return false;
    return !!mainAnswerFor(date + ':' + slot);
  }

  function completeSlot(slot, d, opts) {
    opts = opts || {};
    const date = U.key(d || new Date());
    if (date !== todayKey()) return { ok: false, reason: 'stale-day' };
    if (slot !== 'morning' && slot !== 'evening') return { ok: false, reason: 'bad-slot' };
    if (!opts.fromAnswer && isSlotComplete(date, slot)) return { ok: false, reason: 'already-done' };
    const existingRec = getDoneRec(date, slot);
    // Double-tap guard: never overwrite an already active completion record
    if (existingRec && existingRec.active && !existingRec.undone && isSlotComplete(date, slot)) {
      return { ok: false, reason: 'already-active' };
    }
    const slotItem = SLOT_CHECK[slot];
    const owned = {};
    let supportsMind = false;
    const nowDate = d || new Date();

    if (!checkVal(date, slotItem)) {
      Plan.setChecked(nowDate, slotItem, true, { source: 'growth' });
      owned[slotItem] = checkAtOf(date, slotItem);
    }
    const otherSlot = slot === 'morning' ? 'evening' : 'morning';
    const otherRec = getDoneRec(date, otherSlot);
    if (!checkVal(date, MIND_CHECK)) {
      Plan.setChecked(nowDate, MIND_CHECK, true, { source: 'growth' });
      owned[MIND_CHECK] = checkAtOf(date, MIND_CHECK);
      supportsMind = true;
    } else if (otherRec && otherRec.active && ownsCurrentCheck(otherRec, MIND_CHECK)) {
      // Second session completed while the first session's automatic Mind check is still intact
      supportsMind = true;
    }

    const slotId = date + ':' + slot;
    const recObj = {
      id: doneRecId(date, slot),
      tag: DONE_TAG,
      text: 'Growth completion record',
      date,
      slotId,
      active: true,
      owned,
      supportsMind,
      undone: false,
      manualOverride: false,
      at: new Date().toISOString()
    };
    const rem = rememberList().filter(r => !(r && r.id === recObj.id));
    rem.push(recObj);
    Store.data.remember = rem;
    Store.save();
    return { ok: true, rec: recObj };
  }

  function releaseMind(date, ownerRec, d) {
    if (!ownerRec || !isObj(ownerRec.owned) || !(MIND_CHECK in ownerRec.owned)) return;
    const stillOwned = ownsCurrentCheck(ownerRec, MIND_CHECK);
    const stamped = ownerRec.owned[MIND_CHECK];
    delete ownerRec.owned[MIND_CHECK];
    ownerRec.supportsMind = false;
    if (!stillOwned) return;
    const otherSlot = ownerRec.slotId && ownerRec.slotId.endsWith(':morning') ? 'evening' : 'morning';
    const otherRec = getDoneRec(date, otherSlot);
    if (otherRec && otherRec.active && otherRec.supportsMind && isSlotComplete(date, otherSlot)) {
      otherRec.owned = isObj(otherRec.owned) ? otherRec.owned : {};
      otherRec.owned[MIND_CHECK] = stamped;
      return;
    }
    Plan.setChecked(d || U.parseKey(date), MIND_CHECK, false, { source: 'growth' });
  }

  function undoSlot(slot, d) {
    const date = U.key(d || new Date());
    const rec = getDoneRec(date, slot);
    if (!rec || !rec.active) return { ok: false, reason: 'no-record' };
    const slotItem = SLOT_CHECK[slot];
    const targetDate = U.parseKey(date);
    if (ownsCurrentCheck(rec, slotItem)) {
      Plan.setChecked(targetDate, slotItem, false, { source: 'growth' });
    }
    if (MIND_CHECK in (rec.owned || {})) {
      releaseMind(date, rec, targetDate);
    }
    rec.active = false;
    rec.undone = true;
    rec.owned = {};
    rec.supportsMind = false;
    rec.at = new Date().toISOString();
    Store.save();
    return { ok: true };
  }

  function handleExternalCheckChange(date, id, on, meta) {
    if (meta && meta.internal) return;
    if (id !== SLOT_CHECK.morning && id !== SLOT_CHECK.evening && id !== MIND_CHECK) return;
    const d = U.parseKey(date);
    if (id === MIND_CHECK) {
      ['morning', 'evening'].forEach(slot => {
        const rec = getDoneRec(date, slot);
        if (!rec) return;
        if (isObj(rec.owned)) delete rec.owned[MIND_CHECK];
        rec.supportsMind = false;
      });
      return;
    }
    const slot = id === SLOT_CHECK.morning ? 'morning' : 'evening';
    let rec = getDoneRec(date, slot);
    if (!on) {
      if (!rec) {
        rec = { id: doneRecId(date, slot), tag: DONE_TAG, text: 'Growth completion record', date, slotId: date + ':' + slot, active: false, owned: {}, supportsMind: false, undone: true, manualOverride: true, at: new Date().toISOString() };
        rememberList().push(rec);
      } else {
        if (isObj(rec.owned)) delete rec.owned[id];
        if (MIND_CHECK in (rec.owned || {})) releaseMind(date, rec, d);
        rec.active = false;
        rec.undone = true;
        rec.manualOverride = true;
        rec.supportsMind = false;
        rec.at = new Date().toISOString();
      }
    } else if (rec) {
      if (isObj(rec.owned)) delete rec.owned[id];
      rec.manualOverride = false;
      rec.undone = false;
      // External check owns this slot now; Growth Undo must not remove it
      if (!Object.keys(rec.owned || {}).length) rec.active = false;
    }
  }
  if (Plan && Plan.onCheckChange) Plan.onCheckChange(handleExternalCheckChange);

  /* ---------- feel storage for Jan 1–21 learning-style discovery (§6.2) ---------- */
  const feelRecId = (date, slot) => 'gfeel-' + date + '-' + slot;
  function savedFeelFor(date, slot) {
    const slotId = date + ':' + slot;
    const w = mainAnswerFor(slotId) || fullAnswerFor(slotId);
    if (w && w.feel) return w.feel;
    const r = rememberList().find(x => x && x.tag === FEEL_TAG && x.id === feelRecId(date, slot));
    return r ? r.feel : null;
  }
  function saveFeel(date, slot, feel, method) {
    if (!['liked', 'fine', 'drained'].includes(feel)) return;
    const slotId = date + ':' + slot;
    const w = mainAnswerFor(slotId) || fullAnswerFor(slotId);
    if (w) {
      w.feel = feel;
      Store.save();
      return;
    }
    const id = feelRecId(date, slot);
    const obj = { id, tag: FEEL_TAG, text: 'Growth feel: ' + feel, date, slot, feel, method: method || null, at: new Date().toISOString() };
    Store.data.remember = rememberList().filter(x => !(x && x.id === id)).concat([obj]);
    Store.save();
  }

  /* ---------- quiet days & week resolution (§2.3, §2.4) ---------- */
  function isDiscoveryActive(g, dateKey, frozen) {
    if (frozen) return false;
    const ls = g && g.course && g.course.state && g.course.state.learningStyle;
    if (!isObj(ls) || !isDate(ls.start) || !isDate(ls.end)) return false;
    return dateKey >= ls.start && dateKey <= ls.end;
  }

  function hasGrowthActivityOn(dateKey, g) {
    const st = g && g.course && g.course.state;
    if (writing().some(w => w.date === dateKey && (GROWTH_WRITING_KINDS.has(String(w.kind || '').toLowerCase()) || !!w.unit))) return true;
    const ck = (Store.data.checks || {})[dateKey];
    if (Array.isArray(ck) && ck.some(id => id === SLOT_CHECK.morning || id === SLOT_CHECK.evening || id === LEGACY_EVENING_CHECK || id === MIND_CHECK)) return true;
    const books = mergedBooks(g);
    const mainIds = new Set(books.filter(b => b.q1 || b.source === 'cassius').filter(b => !isFictionBook(b, b.id, b.title)).map(b => b.id));
    if (arr(Store.data.reading).some(r => r && mainIds.has(r.id) && arr(r.sessions).some(s => s && s.date === dateKey))) return true;
    if (st && st.messagesDate === dateKey) return true;
    if (st && isObj(st.today) && st.today.date === dateKey && st.today.engaged === true) return true;
    return false;
  }

  function lastGrowthActivityDate(g, nowKey, opts) {
    const beforeOnly = !!(opts && opts.beforeOnly);
    const st = g && g.course && g.course.state;
    const dates = [];
    const push = d => { if (isDate(d) && (beforeOnly ? d < nowKey : d <= nowKey)) dates.push(d); };
    writing().forEach(w => {
      if (GROWTH_WRITING_KINDS.has(String(w.kind || '').toLowerCase()) || !!w.unit) push(w.date);
    });
    const checks = Store.data.checks || {};
    Object.keys(checks).forEach(dt => {
      const list = Array.isArray(checks[dt]) ? checks[dt] : [];
      if (list.some(id => id === SLOT_CHECK.morning || id === SLOT_CHECK.evening || id === LEGACY_EVENING_CHECK || id === MIND_CHECK)) push(dt);
    });
    const books = mergedBooks(g);
    const mainIds = new Set(books.filter(b => b.q1 || b.source === 'cassius').filter(b => !isFictionBook(b, b.id, b.title)).map(b => b.id));
    arr(Store.data.reading).forEach(r => {
      if (!r || !mainIds.has(r.id)) return;
      arr(r.sessions).forEach(s => { if (s && s.date) push(s.date); });
    });
    if (st && isDate(st.messagesDate)) push(st.messagesDate);
    if (st && isObj(st.today) && st.today.engaged === true) push(st.today.date);
    return dates.sort().pop() || null;
  }

  /* Fully quiet days strictly before today: last activity Jan 1 -> Jan 4 has 2 (Jan 2, 3), Jan 5 has 3 (Jan 2, 3, 4). */
  function quietDaysBeforeToday(g, nowDate) {
    const now = nowDate || new Date();
    const nowKey = U.key(now);
    const mind = (Plan.p && Plan.p.mind) || {};
    if (isDate(mind.restart) && mind.restart === nowKey) return 0;
    const last = lastGrowthActivityDate(g, nowKey, { beforeOnly: true });
    if (last) return Math.max(0, U.daysBetween(U.parseKey(last), now) - 1);
    const termStart = (g && g.course && g.course.state && g.course.state.term && isDate(g.course.state.term.start))
      ? g.course.state.term.start
      : '2027-01-01';
    if (nowKey <= termStart) return 0;
    return Math.max(0, U.daysBetween(U.parseKey(termStart), now));
  }

  function computeQuietDays(g, nowDate) {
    const now = nowDate || new Date();
    const nowKey = U.key(now);
    if (hasGrowthActivityOn(nowKey, g)) return 0;
    return quietDaysBeforeToday(g, now);
  }

  function parseWeekRange(w) {
    if (!isObj(w)) return null;
    if (isDate(w.start) && isDate(w.end)) return [w.start, w.end];
    if (typeof w.dates === 'string') {
      const m = /^(\d{4}-\d{2}-\d{2})\s+to\s+(\d{4}-\d{2}-\d{2})$/i.exec(w.dates.trim());
      if (m) return [m[1], m[2]];
    }
    return null;
  }
  function currentWeekInfo(g, nowDate) {
    const now = nowDate || new Date();
    const nowKey = U.key(now);
    const st = g && g.course && g.course.state;
    const weeks = arr(st && st.q1Weeks).filter(isObj);
    const td = st && isObj(st.today) && tdValid(st.today, nowKey) ? st.today : null;
    let weekNum = td && Number.isFinite(Number(td.week)) ? Number(td.week) : null;
    if (weekNum == null) {
      const matched = weeks.find(w => { const rg = parseWeekRange(w); return rg && nowKey >= rg[0] && nowKey <= rg[1]; });
      if (matched && Number.isFinite(Number(matched.week))) weekNum = Number(matched.week);
    }
    if (weekNum == null) {
      const start = (st && st.term && isDate(st.term.start)) ? st.term.start : '2027-01-01';
      weekNum = Math.min(13, Math.max(1, Math.floor(U.daysBetween(U.parseKey(start), now) / 7) + 1));
    }
    const entry = weeks.find(w => Number(w.week) === weekNum) || null;
    const termName = (st && st.term && typeof st.term.name === 'string' && st.term.name.trim()) ? st.term.name.trim() : 'Q1 2027';
    const qShort = (/^(Q\d)/i.exec(termName) || ['', 'Q1'])[1].toUpperCase();
    return { weekNum, entry, weeks, termName, qShort };
  }
  const tdValid = (td, nowKey) => isObj(td) && isDate(td.date) && td.date === nowKey;

  /* ---------- sanitize a slot object (§3.1, §6.1, §6.2, §6.4) ---------- */
  function buildSlot(raw, slotName, nowDate, dateKey, books, opts) {
    opts = opts || {};
    if (!isObj(raw)) return null;
    const dow = U.dayKey(nowDate);
    const isMonThuMorning = slotName === 'morning' && ['mon', 'tue', 'wed', 'thu'].includes(dow);
    const isSundayMorning = slotName === 'morning' && dow === 'sun';
    const passages = normalizePassages(raw.passage, books, { allowAuthorPrefix: !!opts.allowAuthorPrefix });
    const hasFiction = passages.some(p => isFictionBook(p.book, p.rawBook, p.ref));
    let answerMode = ['voice', 'either', 'done'].includes(raw.answerMode) ? raw.answerMode : (slotName === 'morning' ? 'voice' : 'done');
    if (isMonThuMorning && answerMode === 'either') answerMode = 'voice';
    if (hasFiction) answerMode = 'done';

    let method = typeof raw.method === 'string' && METHOD_LABEL[raw.method] ? raw.method : null;
    if (isMonThuMorning && (method === 'paper' || method === 'back-and-forth')) method = null;

    const idea = typeof raw.idea === 'string' && raw.idea.trim() ? raw.idea.trim() : null;
    const ask = typeof raw.ask === 'string' && raw.ask.trim() ? raw.ask.trim() : null;
    const recall = (!hasFiction && typeof raw.recall === 'string' && raw.recall.trim()) ? raw.recall.trim() : null;
    const listen = (typeof raw.listen === 'string' && raw.listen.trim()) ? raw.listen.trim() : null;
    const full = (!hasFiction && slotName === 'evening' && typeof raw.full === 'string' && raw.full.trim()) ? raw.full.trim() : null;
    const id = dateKey + ':' + slotName;
    const label = opts.label || (isSundayMorning ? 'Sunday' : slotName === 'morning' ? 'This morning' : 'Tonight');
    const timeLabel = opts.timeLabel || (isSundayMorning ? '3–5 min' : slotName === 'morning' ? (['fri', 'sat', 'sun'].includes(dow) ? '15–20 min' : '5–10 min') : '~10 min');

    return {
      id, slot: slotName, date: dateKey,
      label, timeLabel,
      passages, hasFiction, isMonThuMorning, isSundayMorning,
      idea, ask, recall, listen, full, answerMode, method,
      done: isSlotComplete(dateKey, slotName),
      isFallback: !!opts.isFallback
    };
  }

  /* ---------- 1.59.1: reading comes first ----------
     A card never asks Donald to discuss or answer something about a passage he has not read yet.
     "Read" = Pursuits progress on that book (a logged session, a page past the start, or marked finished),
     or a finished reading (evening) session earlier in the same week. */
  function bookHasReadingProgress(bookId) {
    if (!bookId) return false;
    const rec = arr(Store.data.reading).find(r => r && r.id === bookId);
    if (!rec) return false;
    if (rec.done === true) return true;
    if (Number(rec.page) > (Number(rec.startPage) || 0)) return true;
    return arr(rec.sessions).some(x => x && ((Number(x.pages) || 0) > 0 || (Number(x.toPage) || 0) > (Number(x.fromPage) || 0)));
  }
  function weekRangeFor(weekInfo, dateKey) {
    const rg = weekInfo && weekInfo.entry ? parseWeekRange(weekInfo.entry) : null;
    if (rg) return rg;
    const d = U.parseKey(dateKey);
    const back = (d.getDay() + 6) % 7; // Monday of this week
    const mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back);
    const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
    return [U.key(mon), U.key(sun)];
  }
  function eveningDoneBetween(fromKey, toKey) {
    if (!fromKey || !toKey || fromKey > toKey) return false;
    const dates = new Set(Object.keys(Store.data.checks || {}));
    rememberList().forEach(r => { if (r && r.tag === DONE_TAG && isDate(r.date)) dates.add(r.date); });
    for (const d of dates) {
      if (d >= fromKey && d <= toKey && isSlotComplete(d, 'evening')) return true;
    }
    return false;
  }
  function weekPassagesRead(weekInfo, dateKey) {
    const rg = weekRangeFor(weekInfo, dateKey);
    return eveningDoneBetween(rg[0], dateKey < rg[1] ? dateKey : rg[1]);
  }
  function slotPassagesRead(slotObj, weekInfo, dateKey) {
    if (!slotObj) return true;
    const withBook = arr(slotObj.passages).filter(p => p && p.book);
    if (withBook.length && withBook.every(p => bookHasReadingProgress(p.book.id))) return true;
    if (slotObj.slot === 'evening') return isSlotComplete(dateKey, 'evening');
    // A morning ask about the passage is fine once this week's reading was done on an earlier day or earlier today
    return weekPassagesRead(weekInfo, dateKey);
  }
  // Does the ask send him to the reading itself ("Meditate, then read 5–10 pages") rather than ask him about it?
  const isReadingAsk = ask => /\bread(s|ing)?\b/i.test(String(ask || '')) && !/\b(after|once|when) (you('|’)ve |you have )?read/i.test(String(ask || ''));
  function applyReadingGuard(slotObj, weekInfo, dateKey) {
    if (!slotObj || !arr(slotObj.passages).length || slotObj.readingFirstCard) return slotObj;
    slotObj.passagesRead = slotPassagesRead(slotObj, weekInfo, dateKey);
    slotObj.readingFirst = !slotObj.passagesRead;
    slotObj.askAfterRead = slotObj.readingFirst && !!slotObj.ask && !isReadingAsk(slotObj.ask);
    return slotObj;
  }
  function cleanRef(ref) {
    return String(ref || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  }
  function startRef(ref) {
    // "Mark 1–2" -> "Mark 1": the first sitting starts at the first chapter named
    return cleanRef(ref).replace(/(\d+)\s*[–-]\s*\d+/, '$1');
  }
  function weekPassageList(weekInfo, books) {
    const w = weekInfo && weekInfo.entry;
    const rawRefs = (w && typeof w.reading === 'string') ? w.reading.split(';').map(x => x.trim()).filter(Boolean) : [];
    return normalizePassages(rawRefs.map(r => ({ book: null, ref: r })), books, { allowAuthorPrefix: true });
  }
  function dayBefore(dateKey) {
    const d = U.parseKey(dateKey);
    return U.key(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
  }
  // Reading done before today: Pursuits progress, or a finished reading session on an earlier day this week.
  // Today's own Done on the reading card does not count, so tapping Done never swaps in the talk-through card.
  function weekReadBeforeToday(weekInfo, dateKey, books) {
    const rg = weekRangeFor(weekInfo, dateKey);
    if (eveningDoneBetween(rg[0], dayBefore(dateKey))) return true;
    const ps = weekPassageList(weekInfo, books).filter(p => p.book);
    return ps.length > 0 && ps.some(p => bookHasReadingProgress(p.book.id));
  }

  function buildReadingFirstFallback(weekInfo, nowDate, dateKey, books) {
    const w = weekInfo.entry;
    const ps = weekPassageList(weekInfo, books);
    const first = ps[0] || null;
    const start = first ? startRef(first.ref) : '';
    const slot = buildSlot({
      id: dateKey + ':evening',
      slot: 'evening',
      passage: ps.length ? ps.map(p => ({ book: p.rawBook, ref: p.ref })) : null,
      idea: null,
      ask: null,
      answerMode: 'done',
      recall: null, listen: null, full: null, method: null
    }, 'evening', nowDate, dateKey, books, { isFallback: true, allowAuthorPrefix: true, label: 'Start here', timeLabel: 'about 10 min' });
    slot.readingFirstCard = true;
    slot.startLine = start ? 'Start here: read ' + start + ' (about 10 min)' : 'Start here: read 5–10 pages (about 10 min)';
    slot.afterRead = w && typeof w.question === 'string' && w.question.trim() ? w.question.trim() : null;
    slot.passagesRead = false;
    slot.readingFirst = true;
    slot.askAfterRead = false;
    return slot;
  }

  function buildFallbackSlot(slotName, weekInfo, nowDate, dateKey, books) {

    const w = weekInfo.entry;
    const isWeek7 = weekInfo.weekNum === 7;
    if (slotName === 'morning') {
      return buildSlot({
        id: dateKey + ':morning',
        slot: 'morning',
        passage: null,
        idea: w && w.question ? w.question : null,
        ask: w ? 'Talk through this week’s question with Cassius.' : 'Talk through an idea with Cassius.',
        answerMode: 'voice',
        recall: null, listen: null, full: null, method: null
      }, 'morning', nowDate, dateKey, books, { isFallback: true, label: 'This week · Morning', timeLabel: U.dayKey(nowDate) === 'sun' ? '3–5 min' : '5–10 min' });
    }
    const rawRefs = (w && typeof w.reading === 'string') ? w.reading.split(';').map(x => x.trim()).filter(Boolean) : [];
    const passageArr = isWeek7 ? [] : rawRefs.map(r => ({ book: null, ref: r }));
    return buildSlot({
      id: dateKey + ':evening',
      slot: 'evening',
      passage: passageArr.length ? passageArr : null,
      idea: isWeek7 ? 'Rest week' : (w && w.question ? w.question : null),
      ask: isWeek7 ? 'Rest week. Re-read a favorite, or share one spoken summary of Mark when you feel like it.' : 'Floor: meditate, then read 5–10 pages.',
      answerMode: 'done',
      recall: null, listen: null, full: null, method: null
    }, 'evening', nowDate, dateKey, books, { isFallback: true, allowAuthorPrefix: true, label: isWeek7 ? 'Week 7 · Rest' : 'This week', timeLabel: isWeek7 ? '' : '~10 min' });
  }

  /* ---------- canonical shared state selector (§2.1, §2.2, §2.3, §2.4) ---------- */
  function selectGrowthState(g, nowDate) {
    const st = selectGrowthStateCore(g, nowDate);
    return guardGrowthState(st);
  }
  function guardGrowthState(st) {
    if (!st) return st;
    [st.current, st.other].forEach(sl => { if (sl && !sl.isFallback) applyReadingGuard(sl, st.weekInfo, st.dateKey); });
    return st;
  }
  function selectGrowthStateCore(g, nowDate) {
    const now = nowDate || new Date();
    const dateKey = U.key(now);
    const isPm = now.getHours() >= 12;
    const mind = (Plan.p && Plan.p.mind) || {};
    const books = mergedBooks(g);
    const weekInfo = currentWeekInfo(g, now);
    const tdRaw = g && g.course && g.course.state && g.course.state.today;
    const hasToday = tdValid(tdRaw, dateKey);
    const tdKind = hasToday ? (['ask', 'rest', 'return'].includes(tdRaw.kind) ? tdRaw.kind : 'ask') : null;

    if (Plan.growthPaused && Plan.growthPaused()) {
      return { mode: 'paused', dateKey, isPm, weekInfo, current: null, other: null, allowListen: false, allowHints: false, discovery: false, quietDays: 0, quietBefore: 0, books };
    }
    const latestDate = latestGrowthContentDate(g, dateKey);
    if (restartPending(mind, latestDate)) {
      return { mode: 'restart', dateKey, isPm, weekInfo, current: null, other: null, allowListen: false, allowHints: false, discovery: false, quietDays: 0, quietBefore: 0, books };
    }

    const quietBefore = quietDaysBeforeToday(g, now);
    const engagedToday = hasGrowthActivityOn(dateKey, g);
    const quietDays = engagedToday ? 0 : quietBefore;
    const isReturnToday = hasToday && tdKind === 'return';
    const isFrozen = (quietBefore >= 3 && !engagedToday) || (isReturnToday && !engagedToday);
    const returnNotice = (hasToday && typeof tdRaw.notice === 'string' && tdRaw.notice.trim()) ? tdRaw.notice.trim() : null;

    // Pick slots from today entry if valid
    const mRaw = hasToday ? buildSlot(tdRaw.morning, 'morning', now, dateKey, books) : null;
    const eRaw = hasToday ? buildSlot(tdRaw.evening, 'evening', now, dateKey, books) : null;

    // 1.59.1: the card follows the time of day only. Finishing the morning never swaps tonight's card into its place;
    // the finished card stays, says what's next, and tonight stays folded under it until noon.
    const pickActive = (m, e) => {
      if (m && e) {
        // Before noon tonight's card only comes up once tonight's reading is itself done (so its done state and full evening stay in view).
        if (!isPm && !e.done) return { current: m, other: e };
        return { current: e, other: m };
      }
      return { current: m || e || null, other: null };
    };

    // Frozen / Return (3+ full quiet days before today, or today.kind === 'return' before engaging today)
    if (isFrozen) {
      let current = null, other = null;
      if (mRaw || eRaw) {
        ({ current, other } = pickActive(mRaw, eRaw));
      } else {
        const w = weekInfo.entry;
        const rawRefs = (w && typeof w.reading === 'string') ? w.reading.split(';').map(x => x.trim()).filter(Boolean) : [];
        const talkOk = !isPm && weekInfo.weekNum !== 7 && weekReadBeforeToday(weekInfo, dateKey, books);
        const targetSlot = talkOk ? 'morning' : 'evening';
        current = buildSlot({
          id: dateKey + ':' + targetSlot,
          slot: targetSlot,
          passage: rawRefs.length ? rawRefs.map(r => ({ book: null, ref: r })) : null,
          idea: talkOk && w && w.question ? w.question : null,
          ask: talkOk ? 'Talk through this week’s question with Cassius.' : 'Meditate, then read 5–10 pages.',
          answerMode: talkOk ? 'voice' : 'done',
          listen: null, recall: null, full: null, method: null
        }, targetSlot, now, dateKey, books, { isFallback: true, allowAuthorPrefix: true, label: talkOk ? 'This morning' : 'Tonight', timeLabel: '' });
        if (!talkOk && weekInfo.weekNum !== 7) {
          current = buildReadingFirstFallback(weekInfo, now, dateKey, books);
        }
      }
      return {
        mode: 'return', dateKey, isPm, weekInfo, current, other,
        notice: returnNotice || 'Pick up from where you left off. Nothing missed needs to be made up.',
        leadLine: 'Starting from today.',
        allowListen: !!(hasToday && current && !current.isFallback && current.listen),
        allowHints: false,
        discovery: false,
        quietDays,
        quietBefore,
        books
      };
    }

    // Rest day (explicit kind: 'rest')
    if (hasToday && tdKind === 'rest') {
      const picked = pickActive(mRaw, eRaw);
      const hasOptional = !!(picked.current && (picked.current.ask || picked.current.idea || picked.current.passages.length));
      const cur = picked.current || {
        id: dateKey + ':rest',
        slot: 'evening',
        date: dateKey,
        label: 'Rest day',
        timeLabel: '',
        passages: [],
        hasFiction: false,
        isMonThuMorning: false,
        isSundayMorning: false,
        idea: null,
        ask: null,
        recall: null,
        listen: null,
        full: null,
        answerMode: 'done',
        method: null,
        done: false,
        isFallback: false
      };
      const hasPassages = !!(cur.passages.length || (picked.other && picked.other.passages.length));
      return {
        mode: 'rest', dateKey, isPm, weekInfo,
        current: cur, other: picked.other,
        hasOptional,
        allowListen: !!cur.listen,
        allowHints: hasPassages,
        discovery: isDiscoveryActive(g, dateKey, false),
        quietDays,
        quietBefore,
        books,
        rawMorning: mRaw, rawEvening: eRaw
      };
    }

    // Missing / stale / future / both-null -> Fallback (§2.3)
    if (!hasToday || (!mRaw && !eRaw)) {
      if (weekInfo.weekNum === 7) {
        const w7 = buildFallbackSlot('evening', weekInfo, now, dateKey, books);
        return {
          mode: 'rest', dateKey, isPm, weekInfo,
          current: w7, other: null, hasOptional: true, isWeek7Fallback: true,
          leadLine: quietBefore >= 1 ? 'Starting from today.' : null,
          allowListen: false, allowHints: false, discovery: false, quietDays, quietBefore, books
        };
      }
      // 1.59.1: until this week's passages have been read, the fallback is one reading-first card at any hour.
      // Only after reading does the morning offer the week's question to talk through.
      const read = weekReadBeforeToday(weekInfo, dateKey, books);
      let picked;
      if (!read) {
        picked = { current: buildReadingFirstFallback(weekInfo, now, dateKey, books), other: null };
      } else if (!isPm) {
        picked = { current: buildFallbackSlot('morning', weekInfo, now, dateKey, books), other: null };
      } else {
        picked = { current: buildFallbackSlot('evening', weekInfo, now, dateKey, books), other: null };
      }
      return {
        mode: 'fallback', dateKey, isPm, weekInfo,
        current: picked.current, other: picked.other,
        weekRead: read,
        leadLine: quietBefore >= 1 ? 'Starting from today.' : null,
        allowListen: false, allowHints: false, discovery: false, quietDays, quietBefore, books
      };
    }

    // Normal or Return-after-engaged
    const picked = pickActive(mRaw, eRaw);
    const discovery = isDiscoveryActive(g, dateKey, false);
    const allDone = !!(picked.current && picked.current.done && (!picked.other || picked.other.done || picked.current.slot === 'evening'));
    return {
      mode: allDone ? 'done' : 'normal',
      dateKey, isPm, weekInfo,
      current: picked.current, other: picked.other,
      returnBanner: isReturnToday ? (returnNotice || 'Starting from today.') : null,
      allowListen: true, allowHints: true, discovery, quietDays, quietBefore, books,
      rawMorning: mRaw, rawEvening: eRaw
    };
  }

  /* ---------- Cross-tab exports: Pursuits hints (§3.2), Today preview (§4.3), prompts ---------- */
  function pursuitsHints(gOverride) {
    const g = gOverride !== undefined ? gOverride : G();
    const st = selectGrowthState(g, new Date());
    if (!st.allowHints) return { byBookId: {}, orderIds: [] };
    if (st.mode === 'fallback' || st.mode === 'paused' || st.mode === 'restart' || st.mode === 'return') {
      return { byBookId: {}, orderIds: [] };
    }
    const order = [];
    const byBookId = {};
    const seenLine = new Set();
    const slots = [];
    if (st.current && !st.current.isFallback) slots.push(st.current);
    if (st.other && !st.other.isFallback) slots.push(st.other);
    slots.forEach(sl => {
      const when = sl.slot === 'morning' ? 'this morning' : 'tonight';
      sl.passages.forEach(p => {
        if (!p.book || !p.ref) return;
        const id = p.book.id;
        if (!order.includes(id)) order.push(id);
        const line = 'Cassius: ' + p.ref + ' ' + when;
        const key = id + '|' + line;
        if (!seenLine.has(key)) {
          seenLine.add(key);
          (byBookId[id] = byBookId[id] || []).push(line);
        }
      });
    });
    return { byBookId, orderIds: order };
  }

  function todayPreview(nowDate) {
    const g = G();
    const st = selectGrowthState(g, nowDate || new Date());
    if (st.mode === 'paused') return null;
    if (st.mode === 'restart') return { text: 'Cassius is preparing today’s page.', mode: 'restart' };
    if (st.mode === 'rest') {
      const ask = st.current && st.current.ask;
      return { text: ask || 'Rest day. Nothing asked today.', mode: 'rest' };
    }
    if (st.mode === 'return') {
      const ask = (st.current && st.current.ask) || 'Pick up from today.';
      return { text: 'Starting from today: ' + ask, mode: 'return' };
    }
    // 1.59.1: the Growth card stays on a finished session, but Today's preview points at what's next
    let cur = st.current;
    if (cur && cur.done && st.other && !st.other.done && !(cur.slot === 'evening')) cur = st.other;
    if (cur && cur.readingFirstCard) {
      if (cur.done) return { text: 'Done for today', mode: 'done' };
      return { text: cur.startLine, mode: st.mode };
    }
    const ask = (cur && (cur.ask || cur.idea || cur.startLine)) || '';
    if (!ask) return null;
    if (cur.done) return { text: 'Done · ' + ask, mode: 'done' };
    return { text: ask, mode: st.mode };
  }

  function eveningDetail(nowDate) {
    const g = G();
    const st = selectGrowthState(g, nowDate || new Date());
    if (st.mode === 'paused' || st.mode === 'restart' || st.mode === 'return' || st.mode === 'rest') return '';
    const ev = (st.current && st.current.slot === 'evening') ? st.current : (st.other && st.other.slot === 'evening') ? st.other : null;
    if (!ev) return '';
    const refs = ev.passages.map(p => p.ref).filter(Boolean).join(', ');
    if (ev.full) return 'Floor: 5–10 pages' + (refs ? ' (' + refs + ')' : '') + '. Full: 20–25 min + 10–15 min with Cassius.';
    return refs ? 'Floor: 5–10 pages (' + refs + ').' : 'Floor: 5–10 pages.';
  }

  function todayPrompt() {
    const g = G();
    const now = new Date();
    const td = g && g.course && g.course.state && g.course.state.today;
    if (tdValid(td, U.key(now))) {
      const st = selectGrowthState(g, now);
      if (st.mode === 'paused' || st.mode === 'restart' || st.mode === 'return' || st.mode === 'rest') return null;
      const ev = (st.current && st.current.slot === 'evening') ? st.current : (st.other && st.other.slot === 'evening') ? st.other : null;
      if (ev && ev.full && !ev.hasFiction) return ev.full;
      const dow = U.dayKey(now);
      const mr = (st.current && st.current.slot === 'morning') ? st.current : (st.other && st.other.slot === 'morning') ? st.other : null;
      if (mr && ['fri', 'sat', 'sun'].includes(dow) && mr.answerMode === 'either' && !mr.hasFiction && mr.ask) return mr.ask;
      return null;
    }
    return g && g.prompt && g.prompt.text && g.prompt.date === todayKey() ? g.prompt.text : null;
  }
  function promptUnit() { const g = G(); return g && g.prompt && typeof g.prompt.unit === 'string' && g.prompt.unit ? g.prompt.unit : null; }
  function currentUnit() { const c = G() && G().course; return c && typeof c.current === 'string' && c.current ? c.current : null; }
  function prompts() {
    const g = G(); if (!g) return [];
    const list = arr(g.prompts).map(p => (typeof p === 'string' ? p : p && p.text)).filter(Boolean);
    const t = todayPrompt();
    return t ? [t].concat(list.filter(x => x !== t)) : list;
  }
  function resolvePrompts(o) {
    o = o || {};
    if (o.explicitPrompt) return { prompts: [o.explicitPrompt], index: 0 };
    const planP = arr(o.planPrompts).filter(Boolean);
    const growthP = arr(o.growthPrompts).filter(Boolean);
    const unitMatch = !!o.growthUnit && !!o.courseCurrent && o.growthUnit === o.courseCurrent;
    const useGrowth = growthP.length > 0 && (!planP.length || unitMatch);
    const list = useGrowth ? growthP : (planP.length ? planP : growthP);
    if (useGrowth && o.growthTodayPrompt) {
      return { prompts: [o.growthTodayPrompt].concat(list.filter(x => x !== o.growthTodayPrompt)), index: 0, source: 'growth' };
    }
    return { prompts: list, index: list.length && o.dayNum != null ? o.dayNum % list.length : 0, source: useGrowth ? 'growth' : 'plan' };
  }

  /* ---------- Listen guard helper (phone built-in voice ONLY, §4.4) ---------- */
  let listenBtnRef = null;
  function expectedListenFor(slotName, slotDate, scriptText) {
    return () => {
      const g = G();
      const st = selectGrowthState(g, new Date());
      if (st.dateKey !== slotDate) return false;
      if (st.mode === 'paused' || st.mode === 'restart' || st.mode === 'fallback') return false;
      const slots = [st.current, st.other].filter(Boolean);
      const match = slots.find(s => s.slot === slotName && !s.isFallback);
      if (!match || !match.listen || match.listen !== scriptText) return false;
      return true;
    };
  }
  function renderListenControls(slotObj) {
    if (!slotObj || slotObj.isFallback || !slotObj.listen) return null;
    if (!Opus.listen || !Opus.listen.isSupported || !Opus.listen.isSupported()) return null;
    const box = h('<div class="g2-listen" data-listen-slot="' + U.esc(slotObj.slot) + '"></div>');
    const tag = 'growth:' + slotObj.id;
    const draw = () => {
      const cur = Opus.listen.state && Opus.listen.state();
      const mine = cur && cur.tag === tag;
      box.innerHTML = '';
      if (!mine) {
        const b = h('<button class="btn quiet sm" type="button" data-a="play">▸ Listen</button>');
        b.onclick = ev => {
          ev.stopPropagation();
          Opus.listen.play({
            tag,
            who: 'Cassius',
            title: slotObj.label,
            pieces: [slotObj.listen],
            strictVoice: true,
            guard: expectedListenFor(slotObj.slot, slotObj.date, slotObj.listen),
            onState: () => draw()
          });
        };
        box.appendChild(b);
      } else {
        const tog = h('<button class="btn quiet sm" type="button" data-a="toggle">' + (cur.playing ? 'Pause' : 'Resume') + '</button>');
        tog.onclick = ev => { ev.stopPropagation(); Opus.listen.toggle(); };
        const stp = h('<button class="link sm" type="button" data-a="stop">Stop</button>');
        stp.onclick = ev => { ev.stopPropagation(); Opus.listen.stop(); };
        box.appendChild(tog);
        box.appendChild(stp);
      }
    };
    draw();
    listenBtnRef = draw;
    return box;
  }

  /* ---------- Get to know (§6.3) ---------- */
  const isGtkNote = n => !!(n && (n.kind === 'get-to-know' || n.kind === 'gtk' || /^get[-_]to[-_]know/i.test(n.on || '')));
  const gtkSlug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'q';
  function pendingGetToKnow(g) {
    if (!g || typeof g !== 'object') return null;
    const skipped = new Set(arr(Store.data.settings && Store.data.settings.gtkSkipped));
    const answered = ref => writing().some(w => w.kind === 'reply' && w.on === ref);
    const done = q => !q || skipped.has(q.ref) || answered(q.ref);

    const raw = g.course && g.course.state && g.course.state.getToKnow;
    if (typeof raw === 'string' && raw.trim()) {
      const text = raw.trim();
      const cand = { ref: 'gtk:' + gtkSlug(text), question: text, date: g.course.state.askedAt ? String(g.course.state.askedAt).slice(0, 10) : todayKey(), source: 'course.state' };
      if (!done(cand)) return cand;
    } else if (isObj(raw) && raw.skipped !== true && raw.done !== true) {
      const text = String(raw.question || raw.text || '').trim();
      if (text) {
        const ref = 'gtk:' + (raw.id ? String(raw.id).trim() : gtkSlug(text));
        const cand = { ref, question: text, date: isDate(raw.date) ? raw.date : todayKey(), source: 'course.state' };
        if (!done(cand)) return cand;
      }
    }
    const list = arr(g.notes).filter(n => n && isDate(n.date) && (isGtkNote(n) || (typeof n.getToKnow === 'string' && n.getToKnow.trim()))).sort((a, b) => b.date.localeCompare(a.date));
    for (const n of list) {
      if (n.skipped === true || n.done === true) continue;
      const text = String(n.getToKnow || n.question || n.text || '').trim();
      if (!text) continue;
      const cand = { ref: noteRef(n), question: text, date: n.date, source: 'notes' };
      if (!done(cand)) return cand;
    }
    return null;
  }
  function canShowGetToKnow(g, st) {
    if (!st) return false;
    if (st.mode === 'paused' || st.mode === 'restart' || st.mode === 'return' || st.returnBanner) return false;
    const qb = Number.isFinite(st.quietBefore) ? st.quietBefore : (Number.isFinite(st.quietDays) ? st.quietDays : 0);
    if (qb >= 1) return false;
    const td = g && g.course && g.course.state && g.course.state.today;
    if (isObj(td) && td.date === st.dateKey && td.kind === 'return') return false;
    const anyDoneToday = isSlotComplete(st.dateKey, 'morning') || isSlotComplete(st.dateKey, 'evening');
    if (isObj(td) && isDate(td.date) && td.date < st.dateKey && !anyDoneToday) return false;
    return true;
  }
  function gtkDrafts() {
    const st = Store.data.settings = Store.data.settings || {};
    return (st.gtkDrafts = st.gtkDrafts || {});
  }
  function getToKnowCard(g, num) {
    const q = pendingGetToKnow(g);
    if (!q) return null;
    const s = h('<div class="sec"><div class="sh"><span class="t">Get to know</span></div></div>');
    if (typeof num === 'function') num();
    const c = h('<div class="card pad g-gtk"><div class="tag">Optional · skip anytime</div><div class="g-gtk-q"></div><textarea class="input g-gtk-ta" rows="2" placeholder="A quick line in your own words."></textarea><div class="g-gtk-row"><button class="btn quiet sm g-gtk-mic mic-btn" type="button">Dictate</button><span class="small g-gtk-draft" aria-live="polite"></span><button class="link" type="button" data-skip>Skip</button><button class="btn sm" type="button" data-save>Save</button></div></div>');
    set(c, '.g-gtk-q', q.question);
    const ta = c.querySelector('textarea');
    const mic = c.querySelector('.g-gtk-mic');
    const draftNote = c.querySelector('.g-gtk-draft');
    const drafts = gtkDrafts();
    if (ta && typeof drafts[q.ref] === 'string' && drafts[q.ref]) {
      ta.value = drafts[q.ref];
      if (draftNote) draftNote.textContent = 'Draft saved';
    }
    let draftTimer = null;
    const persistDraft = () => {
      const v = ta ? ta.value : '';
      if (v) { drafts[q.ref] = v; if (draftNote) draftNote.textContent = 'Draft saved'; }
      else { delete drafts[q.ref]; if (draftNote) draftNote.textContent = ''; }
      clearTimeout(draftTimer);
      draftTimer = setTimeout(() => { try { Store.save(false); } catch (e) {} }, 250);
    };
    if (ta && ta.addEventListener) ta.addEventListener('input', persistDraft);
    if (mic && ui.dictate) ui.dictate(mic, ta, { onInput: persistDraft });
    const skipBtn = c.querySelector('[data-skip]');
    if (skipBtn) skipBtn.onclick = () => {
      if (ui.stopDictate) ui.stopDictate();
      delete drafts[q.ref];
      const st = Store.data.settings = Store.data.settings || {};
      const list = st.gtkSkipped = arr(st.gtkSkipped);
      if (!list.includes(q.ref)) list.push(q.ref);
      Store.save(); ui.buzz(6);
      ui.toast('Skipped', { label: 'Undo', run: () => { st.gtkSkipped = arr(st.gtkSkipped).filter(x => x !== q.ref); Store.save(); Opus.refresh(); } });
      if (ta) ta.blur();
      Opus.refresh();
    };
    const saveBtn = c.querySelector('[data-save]');
    if (saveBtn) saveBtn.onclick = () => {
      if (ui.stopDictate) ui.stopDictate();
      const t = ta.value.trim(); if (!t) { ta.focus(); return; }
      delete drafts[q.ref];
      saveWriting({ date: todayKey(), kind: 'reply', on: q.ref, prompt: q.question.slice(0, 160), text: t, words: words(t), sentences: sentences(t) });
      if (ta) ta.blur();
      ui.buzz(10); ui.toast('Saved for Cassius.');
      Opus.refresh();
    };
    s.appendChild(c);
    return s;
  }

  /* ---------- remembered folds ---------- */
  const navState = () => { const st = Store.data.settings; const n = isObj(st.growthNav) ? st.growthNav : (st.growthNav = {}); if (!isObj(n.folds)) n.folds = {}; return n; };
  function foldIsOpen(key, saved) { const f = isObj(saved) ? saved : {}; return FOLD_KEYS.includes(key) && f[key] === true; }
  function setFold(key, open) { if (!FOLD_KEYS.includes(key)) return; navState().folds[key] = !!open; Store.save(); }
  function foldDetails(key, summaryText, cls) {
    const d = h('<details class="fold g2-fold ' + (cls || '') + '"><summary></summary></details>');
    d.querySelector('summary').textContent = summaryText;
    d.open = foldIsOpen(key, navState().folds);
    d.addEventListener('toggle', () => { if (d.isConnected) setFold(key, d.open); });
    return d;
  }
  const scrollToKeep = (tab, y) => (tab === 'growth' && Number.isFinite(y) && y > 0 ? Math.round(y) : 0);

  /* ---------- UI helpers: feel picker, answer sheet, passage tap ---------- */
  function feelPicker(slotObj, onPick) {
    let cur = savedFeelFor(slotObj.date, slotObj.slot);
    const wrap = h('<div class="g2-feel" role="group" aria-label="How did that feel?"><span class="small">How did it feel?</span><div class="g2-feel-btns">' +
      [['liked', 'Liked'], ['fine', 'Fine'], ['drained', 'Drained']].map(([k, lbl]) =>
        '<button type="button" class="chip' + (cur === k ? ' on' : '') + '" data-f="' + k + '">' + lbl + '</button>'
      ).join('') + '</div></div>');
    const btns = wrap.querySelectorAll('button');
    btns.forEach(b => {
      b.onclick = ev => {
        ev.stopPropagation();
        cur = b.dataset.f;
        btns.forEach(x => x.classList.toggle('on', x.dataset.f === cur));
        if (onPick) onPick(cur);
        else { saveFeel(slotObj.date, slotObj.slot, cur, slotObj.method); ui.buzz(6); }
      };
    });
    return { el: wrap, get: () => cur };
  }

  function openPassage(p) {
    if (Opus.bible && p && Opus.bible.parse(p)) {
      Opus.bible.open(p, p.book ? () => openPassageGuide(p) : undefined);
      return;
    }
    openPassageGuide(p);
  }
  function openPassageGuide(p) {
    if (!p || !p.book) return;
    const bk = p.book;
    if (Opus.go) Opus.go('pursuits');
    if (Opus.pursuits && Opus.pursuits.bookGuideSheet) {
      Opus.pursuits.bookGuideSheet(bk);
    }
  }

  function openAnswerSheet(slotObj, mode, discovery) {
    const isFull = mode === 'full';
    const isRecall = mode === 'recall';
    const promptText = isFull ? slotObj.full : isRecall ? slotObj.recall : (slotObj.ask || slotObj.idea || 'Your answer');
    const kind = isRecall ? 'recall' : 'lesson';
    const onRef = isFull ? slotObj.id + ':full' : isRecall ? slotObj.id + ':recall' : slotObj.id;
    let pickedFeel = null;
    const fp = (discovery && !isRecall) ? feelPicker(slotObj, v => { pickedFeel = v; }) : null;
    Opus.today.writeSheet(() => Opus.refresh(), {
      free: true,
      kind,
      slot: slotObj.slot,
      on: onRef,
      prompt: promptText,
      title: isFull ? 'Full evening' : isRecall ? 'From memory' : slotObj.label,
      kicker: isFull ? 'Optional · claim' : isRecall ? 'Recall' : 'From Cassius',
      tag: isFull ? 'Explain in your own words' : isRecall ? 'From memory' : 'Cassius asks',
      placeholder: 'Plain sentences. You can also dictate.',
      saved: SAVED_WRITING_MSG,
      beforeFoot: fp ? fp.el : null,
      getFeel: () => pickedFeel || (fp ? fp.get() : null),
      onSave: (!isFull && !isRecall) ? () => { completeSlot(slotObj.slot, new Date(), { fromAnswer: true }); } : null
    });
  }

  /* ---------- 1.59.1 done state: one plain line saying what's next and when ---------- */
  function shortRef(slotObj) {
    const p = slotObj && arr(slotObj.passages)[0];
    return p ? cleanRef(p.ref) : '';
  }
  function doneNextLine(slotObj, st) {
    const other = st.other && st.other !== slotObj ? st.other : null;
    if (slotObj.slot === 'morning') {
      if (other && other.slot === 'evening' && !other.done) {
        const ref = shortRef(other);
        return 'Done. Next: tonight' + (ref ? ', ' + ref : '');
      }
      return 'Done for today';
    }
    return 'Done for today';
  }
  function otherFoldLabel(other) {
    const when = other.slot === 'morning' ? 'This morning' : 'Tonight';
    if (other.done) return when + ', done';
    const ref = shortRef(other);
    if (other.slot === 'evening') return ref ? 'Later tonight: ' + ref : 'Later tonight';
    return ref ? when + ': ' + ref : when;
  }

  /* ---------- render one session card (primary or unfolded secondary) ---------- */
  function buildSlotCard(slotObj, st, isPrimary) {
    const isRest = st.mode === 'rest';
    const isReturn = st.mode === 'return';
    const isDone = !!slotObj.done;
    const card = h('<div class="card pad g2-card' + (isDone && !isReturn ? ' is-done' : '') + (isPrimary ? '' : ' is-sub') + '"></div>');

    // Top meta row: FROM CASSIUS · SLOT · TIME + Listen (when script exists)
    const meta = h('<div class="g2-meta"><div class="g2-ml"><span class="tag">' + (isPrimary ? 'From Cassius' : '') + '</span><span class="g2-slot"></span></div></div>');
    const slotText = slotObj.readingFirstCard
      ? ''
      : isRest
      ? (st.isWeek7Fallback ? 'Week 7 · Rest' : 'Rest day')
      : isReturn
        ? (slotObj.label || 'Welcome back')
        : [slotObj.label, slotObj.timeLabel].filter(Boolean).join(' · ');
    if (isPrimary) meta.querySelector('.tag').textContent = isRest ? 'From Cassius · ' + slotText : 'From Cassius';
    set(meta, '.g2-slot', isPrimary ? (isRest ? '' : slotText) : slotText + (isDone ? ' · Done' : ''));
    if (st.allowListen && slotObj.listen && !slotObj.isFallback) {
      const lc = renderListenControls(slotObj);
      if (lc) meta.appendChild(lc);
    }
    card.appendChild(meta);

    // Return / fallback lead line
    if (isPrimary && isReturn) {
      const lead = h('<p class="g2-lead">Starting from today.</p>');
      card.appendChild(lead);
      if (st.notice) {
        const nt = h('<p class="g2-notice"></p>');
        nt.textContent = st.notice;
        card.appendChild(nt);
      }
    } else if (isPrimary && st.returnBanner) {
      const rb = h('<p class="g2-retline"></p>');
      rb.textContent = st.returnBanner;
      card.appendChild(rb);
    } else if (isPrimary && st.leadLine) {
      const ld = h('<p class="g2-lead"></p>');
      ld.textContent = st.leadLine;
      card.appendChild(ld);
    }

    // Done banner for primary Done card
    if (isDone && !isReturn) {
      const ma = mainAnswerFor(slotObj.id);
      const dTxt = isPrimary ? doneNextLine(slotObj, st) : (slotObj.slot === 'morning' ? 'This morning, done' : 'Tonight, done');
      const dLine = h('<div class="g2-doneline"><span class="g2-dcheck" aria-hidden="true">✓</span><b>' + U.esc(dTxt) + '</b></div>');
      card.appendChild(dLine);
      if (isPrimary && ma) {
        // keep the saved-answer note below
      }
      if (ma) {
        const rep = noteFor('writing:' + ma.id);
        if (!rep) {
          const late = elapsedHoursSince(ma.at || ma.date) >= 24;
          const stLine = h('<p class="small g2-repwait"></p>');
          stLine.textContent = late ? 'Cassius still owes you a reply.' : 'Saved for Cassius. His reply appears under this card.';
          card.appendChild(stLine);
        }
      }
    }

    // Beat 1: Recall (only if set, never completes session)
    if (slotObj.recall && !(isDone && !isReturn)) {
      const rc = h('<div class="g2-recall"><span class="tag">From memory</span><p></p></div>');
      set(rc, 'p', slotObj.recall);
      if (slotObj.answerMode !== 'voice' && !slotObj.isMonThuMorning) {
        const rb = h('<button class="link sm" type="button">' + (recallAnswerFor(slotObj.id) ? 'Edit recall' : 'Save recall') + '</button>');
        rb.onclick = () => openAnswerSheet(slotObj, 'recall', false);
        rc.appendChild(rb);
      }
      card.appendChild(rc);
    }

    const passagesEl = () => {
      if (!slotObj.passages.length) return null;
      const pl = h('<div class="g2-passages"></div>');
      slotObj.passages.forEach(p => {
        if (p.book || (Opus.bible && Opus.bible.parse(p))) {
          const sub = p.book ? '<small>' + U.esc(p.book.title) + '</small>' : '';
          const btn = h('<button type="button" class="g2-pass tap"><span class="tx"><b>' + U.esc(p.ref) + '</b>' + sub + '</span><span class="g2-pchev" aria-hidden="true">›</span></button>');
          btn.onclick = ev => { ev.stopPropagation(); openPassage(p); };
          pl.appendChild(btn);
        } else {
          const plain = h('<div class="g2-pass plain"><span class="tx"><b>' + U.esc(p.ref) + '</b></span></div>');
          pl.appendChild(plain);
        }
      });
      return pl;
    };
    const readingFirst = !!slotObj.readingFirst && slotObj.passages.length > 0;

    // 1.59.1 reading-first fallback: one line saying what to read, the passage to tap, then the question for after
    if (slotObj.readingFirstCard) {
      const sl = h('<p class="g2-idea serif-h g2-start"></p>');
      sl.textContent = slotObj.startLine;
      card.appendChild(sl);
      const pl = passagesEl();
      if (pl) card.appendChild(pl);
      if (slotObj.afterRead) {
        const ar = h('<p class="g2-ask g2-after"><span class="g2-after-k">After you read: </span></p>');
        ar.appendChild(document.createTextNode(slotObj.afterRead));
        card.appendChild(ar);
      }
    } else {
      // Unread passage: the reading comes first, then the core idea, then the ask under "After you read"
      if (readingFirst) {
        const pl = passagesEl();
        if (pl) card.appendChild(pl);
      }

      // Core idea (foundation first, max 2 sentences)
      if (slotObj.idea) {
        const ideaEl = h('<p class="g2-idea serif-h"></p>');
        ideaEl.textContent = slotObj.idea;
        card.appendChild(ideaEl);
      }

      // The one imperative ask
      if (slotObj.ask) {
        if (readingFirst && slotObj.askAfterRead) {
          const askEl = h('<p class="g2-ask g2-after"><span class="g2-after-k">After you read: </span></p>');
          askEl.appendChild(document.createTextNode(slotObj.ask));
          card.appendChild(askEl);
        } else {
          const askEl = h('<p class="g2-ask"></p>');
          askEl.textContent = slotObj.ask;
          card.appendChild(askEl);
        }
      } else if (isRest && !slotObj.idea && !slotObj.passages.length) {
        card.appendChild(h('<p class="g2-ask">Rest day. Nothing asked today.</p>'));
      }

      // Passages (matched → Pursuits bookGuideSheet; unmatched → plain text)
      if (!readingFirst) {
        const pl = passagesEl();
        if (pl) card.appendChild(pl);
      }
    }

    // Method caption (ONLY during learning-style discovery window, not frozen/return)
    if (st.discovery && slotObj.method && METHOD_LABEL[slotObj.method]) {
      const mEl = h('<p class="small g2-method">How to take it in: ' + U.esc(METHOD_LABEL[slotObj.method].toLowerCase()) + '</p>');
      card.appendChild(mEl);
    }

    // Sunday fixed reply hint
    if (slotObj.isSundayMorning && !isRest) {
      const sh = h('<p class="small g2-sunhint">' + U.esc(SUNDAY_REPLY_HINT) + '</p>');
      card.appendChild(sh);
    }

    // Spoken hint (shown once per session for voice / either / Sunday)
    if (!isDone && !isRest && (slotObj.answerMode === 'voice' || slotObj.answerMode === 'either' || slotObj.isSundayMorning)) {
      const sp = h('<p class="small g2-spoken">' + U.esc(SPOKEN_HINT) + '</p>');
      card.appendChild(sp);
    }

    // Primary Done / Undo / optional Write controls
    const hasActionableAsk = !isRest || !!slotObj.ask;
    const rec = getDoneRec(slotObj.date, slotObj.slot);
    if (hasActionableAsk) {
      const acts = h('<div class="g2-acts"></div>');
      if (!isDone) {
        const db = h('<button class="btn block g2-donebtn" type="button">Done</button>');
        db.onclick = ev => {
          ev.stopPropagation();
          const res = completeSlot(slotObj.slot, new Date());
          if (res.ok) { ui.buzz(12); Opus.refresh(); }
        };
        acts.appendChild(db);
        if (slotObj.answerMode === 'either' && !slotObj.isMonThuMorning) {
          const wb = h('<button class="btn quiet sm g2-optwrite" type="button">Write</button>');
          wb.onclick = ev => { ev.stopPropagation(); openAnswerSheet(slotObj, 'main', st.discovery); };
          acts.appendChild(wb);
        }
      } else {
        if (rec && rec.active) {
          const ub = h('<button class="btn quiet sm" type="button" data-undo>Undo</button>');
          ub.onclick = ev => {
            ev.stopPropagation();
            const res = undoSlot(slotObj.slot, new Date());
            if (res.ok) { ui.buzz(6); Opus.refresh(); }
          };
          acts.appendChild(ub);
        }
        if (mainAnswerFor(slotObj.id) && !slotObj.isMonThuMorning) {
          const eb = h('<button class="btn quiet sm" type="button">Edit</button>');
          eb.onclick = ev => { ev.stopPropagation(); openAnswerSheet(slotObj, 'main', st.discovery); };
          acts.appendChild(eb);
        }
      }
      if (acts.children.length) card.appendChild(acts);
    }

    // Optional feel tap on Done card (ONLY during learning-style discovery, not frozen/return)
    if (isDone && st.discovery && !slotObj.isFallback) {
      card.appendChild(feelPicker(slotObj).el);
    }

    // Optional full evening (stays visible & usable before AND after floor Done; never on fiction or Mon-Thu morning)
    if (slotObj.slot === 'evening' && slotObj.full && !slotObj.hasFiction && !isRest && !isReturn) {
      const fBox = h('<div class="g2-full"><div class="g2-full-h">' + U.esc(FULL_HEADER) + '</div><p class="g2-full-claim"></p><p class="small g2-spoken">' + U.esc(SPOKEN_HINT) + '</p><div class="g2-full-btns"><button class="btn quiet sm" type="button" data-dict>Voice / Dictate</button><button class="btn quiet sm" type="button" data-wr>Write</button></div></div>');
      set(fBox, '.g2-full-claim', slotObj.full);
      fBox.querySelector('[data-dict]').onclick = ev => {
        ev.stopPropagation();
        openAnswerSheet(slotObj, 'full', st.discovery);
      };
      fBox.querySelector('[data-wr]').onclick = ev => {
        ev.stopPropagation();
        openAnswerSheet(slotObj, 'full', st.discovery);
      };
      card.appendChild(fBox);
    }

    return card;
  }

  /* ---------- Latest reply card directly under primary card (no Write back, §4.5) ---------- */
  function replyCardForToday(st) {
    const ids = [];
    [st.current, st.other].forEach(sl => {
      if (!sl) return;
      const ma = mainAnswerFor(sl.id);
      const fa = fullAnswerFor(sl.id);
      if (ma) ids.push({ w: ma, n: noteFor('writing:' + ma.id) });
      if (fa) ids.push({ w: fa, n: noteFor('writing:' + fa.id) });
    });
    const matched = ids.filter(x => x.n).sort((a, b) => b.n.date.localeCompare(a.n.date))[0];
    if (!matched) return null;
    const c = h('<div class="card pad g2-reply"><div class="tag">Cassius replied · ' + U.esc(ago(matched.n.date)) + '</div><div class="g-prose g2-rtext">' + prose(matched.n.text) + '</div><details class="g2-rmine"><summary class="small">Your answer</summary><div class="g-prose">' + prose(matched.w.text) + '</div></details></div>');
    return c;
  }

  /* ---------- Folded "This week" (§1) ---------- */
  function thisWeekFold(g, st) {
    const wi = st.weekInfo;
    const qText = wi.entry && wi.entry.question ? wi.entry.question : 'Week ' + wi.weekNum;
    const fold = foldDetails('week', 'This week · ' + qText, 'g2-week-fold');
    const body = h('<div class="card pad g2-week-b"></div>');
    if (wi.entry && wi.entry.reading) {
      const refs = String(wi.entry.reading).split(';').map(x => x.trim()).filter(Boolean);
      if (refs.length) {
        body.appendChild(h('<div class="tag">Passages</div>'));
        const pl = h('<div class="g2-passages"></div>');
        refs.forEach(ref => {
          const bk = resolvePassageBook({ book: null, ref }, st.books, { allowAuthorPrefix: true });
          if (bk || (Opus.bible && Opus.bible.parse({ book: null, ref }))) {
            const sub = bk ? '<small>' + U.esc(bk.title) + '</small>' : '';
            const btn = h('<button type="button" class="g2-pass tap"><span class="tx"><b>' + U.esc(ref) + '</b>' + sub + '</span><span class="g2-pchev" aria-hidden="true">›</span></button>');
            btn.onclick = () => openPassage({ book: bk, ref });
            pl.appendChild(btn);
          } else {
            pl.appendChild(h('<div class="g2-pass plain"><span class="tx"><b>' + U.esc(ref) + '</b></span></div>'));
          }
        });
        body.appendChild(pl);
      }
    }
    const termQ = g && g.course && g.course.state && g.course.state.term && g.course.state.term.question;
    if (termQ) {
      const qBox = h('<div class="g2-wq"><span class="tag">' + U.esc(wi.qShort) + ' question</span><p class="serif-h"></p></div>');
      set(qBox, 'p', termQ);
      body.appendChild(qBox);
    }
    if (wi.weeks.length) {
      const wl = h('<div class="g2-wlist"><div class="tag">' + wi.weeks.length + ' weeks</div></div>');
      wi.weeks.forEach(w => {
        const isCur = Number(w.week) === wi.weekNum;
        const row = h('<div class="g2-wrow' + (isCur ? ' now' : '') + '"><span class="num g2-wn">Wk ' + U.esc(String(w.week)) + '</span><span class="tx"><b>' + U.esc(w.question || '') + '</b>' + (w.reading ? '<small>' + U.esc(w.reading) + '</small>' : '') + '</span></div>');
        wl.appendChild(row);
      });
      body.appendChild(wl);
    }
    body.appendChild(h('<p class="small g2-yrgoal">Year goal: by December 2027, learn on your own.</p>'));
    if (wi.weekNum === 13) {
      const wb = h('<button class="btn quiet sm" type="button" style="margin-top:8px">Write week-13 piece</button>');
      wb.onclick = () => Opus.today.writeSheet(() => Opus.refresh(), {
        free: true, kind: 'piece', unit: 'q1-week-13',
        prompt: 'What can I control?', title: 'Week 13 piece', kicker: 'Q1 wrap-up', saved: SAVED_WRITING_MSG
      });
      body.appendChild(wb);
    }
    fold.appendChild(body);
    return fold;
  }

  /* ---------- Small The Lamp (compact, Keep + hold-to-keep, never hidden when from is null) ---------- */
  const LAMP = '<svg class="g-lampic" viewBox="0 0 48 32" aria-hidden="true"><path class="fl" d="M38 3c2.6 3 3.4 5.6 1.4 8.2-1.4 1.8-4.2 1.6-5-.6-.7-2 .9-3.5 1.8-4.6.8-1 1.4-2 1.8-3z"/>' +
    '<path d="M6 17c4-4 13-5 21-3 5 1.3 8.4 1 10.6-1.6.6-.7 1.6-.2 1.4.7-1 4.6-5 8-11 9.4C21 24 12 23.4 6 17z"/><path d="M14 23.6 12.5 28h15l-1.6-4.4M10 28h20"/><path d="M6 17c-2.6-.4-4 1-3.6 3 .4 1.8 2.6 2.4 4.6 1.4"/></svg>';
  function keepLamp(e) {
    const list = kept(), at = list.findIndex(k => k.text === e.text && k.date === todayKey());
    if (at >= 0) { Store.data.kept = list.filter((_, i) => i !== at); ui.toast('Taken out of your Commonplace'); }
    else { Store.data.kept = list.filter(k => !(k.date === todayKey() && (!k.id || /^lamp:/.test(k.id)))).concat([{ id: 'lamp:' + todayKey(), date: todayKey(), text: e.text, from: e.from || null, at: new Date().toISOString() }]); ui.toast('Kept in your Commonplace.'); }
    Store.save(); ui.buzz(14);
  }
  function lamp(g) {
    const e = g && g.energy, has = e && e.text;
    const el = h('<div class="g-lamp g2-lamp' + (has ? '' : ' none') + '">' + LAMP + (has
      ? '<div class="g2-lbody"><blockquote class="g-words"></blockquote><div class="g2-lfoot"><span class="g-from"></span><button class="g-act g2-lkeep" type="button"><span></span></button></div><div class="g-lwhy" hidden></div></div>'
      : '<div class="g2-lbody"><div class="g-words wait">The Lamp is lit before dawn.</div><div class="g-from">One true line a day.</div></div>') + '</div>');
    if (!has) return el;
    set(el, '.g-words', e.text);
    const fromTxt = e.from ? '— ' + e.from : (e.date === todayKey() ? '— Cassius' : '— Cassius · ' + ago(e.date));
    set(el, '.g-from', fromTxt);
    const before = kept().filter(k => k.text === e.text && k.date < e.date).sort((a, b) => a.date.localeCompare(b.date))[0];
    const why = el.querySelector('.g-lwhy');
    why.innerHTML = (e.why ? '<div class="tag">Why today</div><p class="w"></p>' : '') + (before ? '<p class="g-back"></p>' : '') + (!e.why && !before ? '<p class="small">Tap again to close.</p>' : '');
    if (e.why) set(why, '.w', e.why);
    if (before) set(why, '.g-back', 'You kept this on ' + U.fmtDateShort(before.date) + '. He brought it back.');
    const kb = el.querySelector('.g2-lkeep');
    const isKept = () => kept().some(k => k.text === e.text && k.date === todayKey());
    const draw = () => { kb.classList.toggle('on', isKept()); set(kb, 'span', isKept() ? 'Kept' : 'Keep'); el.classList.toggle('kept', isKept()); };
    kb.onclick = ev => { ev.stopPropagation(); keepLamp(e); draw(); };
    draw();
    const wasHeld = hold(el, () => { keepLamp(e); draw(); }, 600);
    el.addEventListener('click', ev => { if (wasHeld() || ev.target.closest('button')) return; why.hidden = !why.hidden; });
    return el;
  }

  /* ---------- Sheets inside Past (keeps every stored record readable) ---------- */
  function writingSheet(w) {
    ui.sheet({ title: U.fmtDateShort(w.date), kicker: KIND_NAME[w.kind || ''] || 'Writing', render(api) {
      const c = h('<div class="card pad"><div class="tag"></div><div class="serif-h" style="font-size:20px;margin-top:6px"></div></div>');
      set(c, '.tag', w.kind ? 'Cassius asked' : 'Prompt'); set(c, '.serif-h', w.prompt || 'Free writing');
      api.body.appendChild(c);
      api.body.appendChild(h('<div class="g-prose g-mine">' + prose(w.text) + '</div>'));
      const n = noteOnWriting(w);
      if (n) {
        const nb = h('<div class="g-take g-noteon"><div class="tag">Cassius on this</div><div></div></div>');
        nb.children[1].textContent = n.text;
        api.body.appendChild(nb);
      }
    } });
  }
  function allWriting() {
    const list = writing().slice().sort((a, b) => b.date.localeCompare(a.date) || (a.kind ? 1 : -1));
    ui.sheet({ title: 'The Scroll', kicker: list.length + ' pieces · ' + U.sum(list.map(w => w.words || words(w.text))).toLocaleString() + ' words', render(api) {
      if (!list.length) { api.body.appendChild(h('<p class="empty">What you write lands here, newest first.</p>')); return; }
      const card = h('<div class="card"></div>');
      list.forEach(w => {
        const r = h('<div class="row tap"><span class="tx"><b></b><small></small></span>' + ui.icon('chev', 'chev ico') + '</div>');
        set(r, 'b', w.prompt || 'Free writing');
        set(r, 'small', U.fmtDateShort(w.date) + (w.kind ? ' · ' + (KIND_NAME[w.kind] || w.kind).toLowerCase() : '') + ' · ' + (w.words || words(w.text)) + ' words');
        r.onclick = () => writingSheet(w); card.appendChild(r);
      });
      api.body.appendChild(card);
    } });
  }
  function commonplace() {
    const list = kept().slice().sort((a, b) => b.date.localeCompare(a.date));
    ui.sheet({ title: 'Commonplace', kicker: list.length + (list.length === 1 ? ' line kept' : ' lines kept'), render(api) {
      api.body.appendChild(h('<p class="note" style="margin-bottom:8px">The lines that landed: Lamps you kept, and lines you copied from your books.</p>'));
      if (!list.length) { api.body.appendChild(h('<p class="empty">Press and hold the Lamp to keep a line.</p>')); return; }
      list.forEach(k => { const r = h('<div class="g-kept"><div class="q"></div><div class="small"></div></div>'); set(r, '.q', k.text); set(r, '.small', (k.from ? k.from + ' · ' : '') + U.fmtDateShort(k.date)); api.body.appendChild(r); });
    } });
  }
  function pastLessons(g) {
    const list = arr(g && g.lessons).concat(g && g.lesson && g.lesson.title ? [g.lesson] : []).filter(l => l && l.date).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    ui.sheet({ title: 'Earlier sittings', kicker: list.length + ' saved', render(api) {
      if (!list.length) { api.body.appendChild(h('<p class="empty">No earlier sittings yet.</p>')); return; }
      const card = h('<div class="card"></div>');
      list.forEach(l => {
        const r = h('<div class="row tap"><span class="tx"><b></b><small></small></span>' + ui.icon('chev', 'chev ico') + '</div>');
        set(r, 'b', l.title || 'A sitting');
        set(r, 'small', [U.fmtDateShort(l.date), l.form || l.subject].filter(Boolean).join(' · '));
        r.onclick = () => ui.sheet({ title: l.title || 'Earlier sitting', kicker: U.fmtDateShort(l.date), render(api2) {
          if (l.body) api2.body.appendChild(h('<div class="g-prose">' + prose(l.body) + '</div>'));
          const ans = answerForLesson(l);
          if (ans) api2.body.appendChild(h('<div class="g-mine g-prose"><div class="tag">Your answer</div>' + prose(ans.text) + '</div>'));
        } });
        card.appendChild(r);
      });
      api.body.appendChild(card);
    } });
  }
  function pastNotesSheet(g) {
    const ns = notes().sort((a, b) => b.date.localeCompare(a.date));
    const oldReplies = writing().filter(w => w.kind === 'reply').sort((a, b) => b.date.localeCompare(a.date));
    ui.sheet({ title: 'Past notes', kicker: ns.length + ' notes', render(api) {
      if (!ns.length && !oldReplies.length) { api.body.appendChild(h('<p class="empty">No notes saved yet.</p>')); return; }
      ns.forEach(n => {
        const c = h('<div class="card pad g2-pnote"><div class="tag">' + U.esc((n.kind === 'story' ? 'From his life' : n.kind === 'letter' ? 'A letter' : 'A note') + ' · ' + U.fmtDateShort(n.date)) + '</div><div class="g-prose">' + prose(n.text) + '</div></div>');
        api.body.appendChild(c);
      });
      if (oldReplies.length) {
        api.body.appendChild(h('<div class="sh" style="margin-top:14px"><span class="t">Earlier replies</span></div>'));
        const card = h('<div class="card"></div>');
        oldReplies.forEach(r => {
          const row = h('<div class="row tap"><span class="tx"><b></b><small></small></span>' + ui.icon('chev', 'chev ico') + '</div>');
          set(row, 'b', r.prompt || 'Reply');
          set(row, 'small', U.fmtDateShort(r.date) + ' · ' + (r.words || words(r.text)) + ' words');
          row.onclick = () => writingSheet(r);
          card.appendChild(row);
        });
        api.body.appendChild(card);
      }
    } });
  }
  function pastFold(g) {
    const wsCount = writing().length;
    const kpCount = kept().length;
    const sCount = arr(g && g.lessons).length + (g && g.lesson && g.lesson.title ? 1 : 0);
    const nCount = notes().length;
    const fold = foldDetails('past', 'Past · Earlier sittings & writing', 'g2-past-fold');
    const card = h('<div class="card"></div>');
    const items = [
      ['Earlier sittings', sCount ? sCount + ' saved' : 'History', () => pastLessons(g)],
      ['The Scroll', wsCount ? wsCount + (wsCount === 1 ? ' piece' : ' pieces') : 'Your writing', allWriting],
      ['Commonplace', kpCount ? kpCount + (kpCount === 1 ? ' line kept' : ' lines kept') : 'Kept lines', commonplace],
      ['Past notes', nCount ? nCount + (nCount === 1 ? ' note' : ' notes') : 'Notes & letters', () => pastNotesSheet(g)]
    ];
    items.forEach(([title, sub, fn]) => {
      const r = h('<div class="row tap"><span class="tx"><b>' + U.esc(title) + '</b><small>' + U.esc(sub) + '</small></span>' + ui.icon('chev', 'chev ico') + '</div>');
      r.onclick = fn;
      card.appendChild(r);
    });
    fold.appendChild(card);
    return fold;
  }

  /* ---------- Pause & restart guards (§2.2) ---------- */
  let peek = false;
  function growthPaused() { return Plan.growthPaused ? Plan.growthPaused() : null; }
  function restartGrowth() {
    const m = Plan.p.mind = Plan.p.mind || {};
    const was = m.paused; delete m.paused; m.restart = U.key(); Store.save(); ui.buzz(12);
    ui.toast('Growth is back on, from today', { label: 'Undo', run: () => { m.paused = was; delete m.restart; Store.save(); Opus.refresh(); } });
    Opus.refresh();
  }
  function pauseCard() {
    const p = growthPaused();
    const el = h('<div class="card pad v3-pause"><div class="tag">Paused since ' + U.esc(day3(U.parseKey(p))) + '</div><div class="v3-h">Growth is resting.</div><p class="v3-p">No lessons and no nightly writing reminder until you’re ready. When you start again, Cassius picks up from today.</p><button class="btn block" type="button">Start again from today</button><button class="link v3-peek" type="button">Look around anyway</button></div>');
    el.querySelector('.btn').onclick = restartGrowth;
    el.querySelector('.v3-peek').onclick = () => { peek = true; Opus.refresh(); };
    return el;
  }

  /* ---------- Main render (top to bottom per R3 v3 §1) ---------- */
  function render(v) {
    if (Opus.listen && Opus.listen.checkGuard) Opus.listen.checkGuard();
    const g = G(), now = new Date();
    const st = selectGrowthState(g, now);

    if (st.mode === 'paused' && !peek) {
      v.appendChild(ui.tabHeader({ eyebrow: 'Paused', title: 'Growth' }));
      v.appendChild(pauseCard());
      return;
    }
    if (st.mode === 'restart' && !peek) {
      const rs = (Plan.p && Plan.p.mind && isDate(Plan.p.mind.restart)) ? Plan.p.mind.restart : st.dateKey;
      v.appendChild(ui.tabHeader({ eyebrow: 'Restarting', title: 'Growth' }));
      const card = h('<div class="card pad v3-pause"><div class="tag">Starting from today · ' + U.esc(day3(U.parseKey(rs))) + '</div><div class="v3-h">Cassius is preparing today’s page.</div><p class="v3-p">Your earlier writing stays saved in history. Nothing from before the pause is owed.</p><button class="link v3-peek" type="button">Look at earlier work</button></div>');
      card.querySelector('.v3-peek').onclick = () => { peek = true; Opus.refresh(); };
      v.appendChild(card);
      return;
    }
    peek = false;

    if (Store.data.growth && Store.data.growth.updated && Store.data.settings.growthSeen !== Store.data.growth.updated) {
      Store.data.settings.growthSeen = Store.data.growth.updated; Store.save(); setTimeout(() => Opus.renderBar(), 0);
    }

    const eyebrow = st.mode === 'rest'
      ? U.DAY_NAMES[now.getDay()] + ' · Rest day'
      : U.DAY_NAMES[now.getDay()] + ' · ' + st.weekInfo.qShort + ' · Week ' + st.weekInfo.weekNum;
    v.appendChild(ui.tabHeader({ eyebrow, title: 'Growth' }));

    // 1. From Cassius primary card (with other slot folded inside)
    if (st.current) {
      const card = buildSlotCard(st.current, st, true);
      if (st.other) {
        const otherDet = h('<details class="g2-other"><summary>' + U.esc(otherFoldLabel(st.other)) + '</summary></details>');
        otherDet.appendChild(buildSlotCard(st.other, st, false));
        card.appendChild(otherDet);
      }
      v.appendChild(card);
    }

    // 2. Cassius replied (in full directly under card, no Write back)
    const rc = replyCardForToday(st);
    if (rc) v.appendChild(rc);

    // 3. Folded "This week"
    v.appendChild(thisWeekFold(g, st));

    // 4. Small The Lamp
    v.appendChild(lamp(g));

    // 5. Folded "Past"
    v.appendChild(pastFold(g));

    // 6. Get to know (last, only when pending & eligible)
    if (canShowGetToKnow(g, st)) {
      const gtk = getToKnowCard(g);
      if (gtk) v.appendChild(gtk);
    }

    // 7. One quiet link to Pursuits
    const plink = h('<button class="card row tap g2-pursuits" type="button"><span class="tx"><b>Books &amp; reading progress</b><small>Pursuits</small></span><span class="g2-pchev" aria-hidden="true">→</span></button>');
    plink.onclick = () => { if (Opus.go) Opus.go('pursuits'); };
    v.appendChild(plink);

    // 8. Footer timestamp
    const foot = h('<div class="g-foot"><div class="rule"></div><p class="small"></p></div>');
    const up = g && g.updated ? new Date(g.updated) : null;
    set(foot, 'p', !Store.data.growth && g ? 'This is an example page. Cassius fills in yours.' :
      up && !isNaN(up) ? 'Cassius last wrote here ' + (U.key(up) === U.key() ? 'today' : ago(U.key(up))) + ', ' + U.fmtTimeAP(U.pad(up.getHours()) + ':' + U.pad(up.getMinutes())) + '.' :
      'Cassius hasn’t written here yet.');
    v.appendChild(foot);
  }

  Opus.growth = {
    prompts, todayPrompt, promptUnit, currentUnit, resolvePrompts, restartPending, prose, growthPaused, restartGrowth,
    selectState: (nowDate) => selectGrowthState(G(), nowDate || new Date()),
    pursuitsHints,
    todayPreview,
    eveningDetail,
    _: {
      foldIsOpen, scrollToKeep, FOLD_KEYS, answerTo, answerForLesson, noteOnWriting, noteFor, proofOf, saveWriting,
      resolvePrompts, courseState, readOnly, effectivePendingTurn, replyOwed, restartPending, coldPieceTeach,
      validateTalkUrl, talkUrl, talkLink, talkCard, pendingGetToKnow, getToKnowCard, canShowGetToKnow,
      selectGrowthState, resolvePassageBook, normalizePassages, isFictionBook, computeQuietDays, quietDaysBeforeToday, lastGrowthActivityDate,
      completeSlot, undoSlot, isSlotComplete, getDoneRec, handleExternalCheckChange, saveFeel, savedFeelFor,
      latestGrowthContentDate, expectedListenFor, currentWeekInfo, doneNextLine, otherFoldLabel, openPassage
    }
  };
  Opus.tab({ id: 'growth', title: 'Growth', icon: 'laurel', render,
    badge: () => !!(Store.data.growth && Store.data.growth.updated && Store.data.settings.growthSeen !== Store.data.growth.updated) });
})();
