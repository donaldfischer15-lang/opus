/* Growth tab: Cassius's room. Only the parts in use show, top to bottom: the Lamp, the sitting (with Back again),
   his notes, the Course, Talk, the Scroll (your words), The Ledger, and the Library.
   Everything but conversation happens here: answering, the unit's piece and teach-back, replies to his notes, pages, kept lines.
   Cassius writes growth.json. The phone only reads it; what you do here goes in the logs (writing, kept, reading).
   The Season, Map, Glimpses, Lexicon, Made, Portrait and creed stay in the file but aren't shown.
   Nothing here counts streaks or scores: only what you write or log shows, and a blank stays blank. */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Plan = Opus.plan, Store = Opus.store, ui = Opus.ui, h = ui.h;

  const G = () => Store.data.growth || ((Plan.p && Plan.p.name === 'Example plan') || window.OPUS_PREVIEW ? window.OPUS_EXAMPLE_GROWTH : null) || null;
  const today = () => U.key();
  const arr = x => (Array.isArray(x) ? x : []);
  const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const words = t => (String(t || '').trim() ? String(t).trim().split(/\s+/).length : 0);
  const ago = k => { const n = U.daysBetween(U.parseKey(k), new Date()); return n === 0 ? 'today' : n === 1 ? 'yesterday' : n === -1 ? 'tomorrow' : n > 1 && n < 7 ? U.DAY_NAMES[U.parseKey(k).getDay()] : U.fmtDateShort(k); };
  const longDay = k => U.DAY_NAMES[U.parseKey(k).getDay()] + ', ' + U.fmtDateShort(k);
  const set = (el, sel, text) => { const x = sel ? el.querySelector(sel) : el; if (x) x.textContent = text; return x; };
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
  const readMins = l => (l && l.minutes) || Math.max(1, Math.round(words(l && l.body) / 200));
  const firstPara = t => (String(t || '').trim().split(/\n\s*\n/)[0] || '').replace(/[*>#]/g, '').replace(/^\s*-\s+/gm, '').trim();

  /* ---------- what the rest of Opus asks of Growth (the Today tab's writing sheet) ---------- */
  function todayPrompt() { const g = G(); return g && g.prompt && g.prompt.text && g.prompt.date === today() ? g.prompt.text : null; }
  function promptUnit() { const g = G(); return g && g.prompt && typeof g.prompt.unit === 'string' && g.prompt.unit ? g.prompt.unit : null; }
  function currentUnit() { const c = G() && G().course; return c && typeof c.current === 'string' && c.current ? c.current : null; }
  function prompts() {
    const g = G(); if (!g) return [];
    const list = arr(g.prompts).map(p => (typeof p === 'string' ? p : p && p.text)).filter(Boolean);
    const t = todayPrompt();
    return t ? [t].concat(list.filter(x => x !== t)) : list;
  }
  /* Pure prompt conflict resolver: plan.json mind.writing.prompts wins unless empty or growth prompt explicitly matches course.current */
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

  /* ---------- P3: course.state, reply-owed gate, readOnly clearing, restart guard ---------- */
  const STAGES = ['cold', 'reading', 'piece', 'teachback', 'verdict'];
  const STAGE_LABEL = { cold: 'Cold answer', reading: 'Reading', piece: 'Piece', teachback: 'Teach-back', verdict: 'Verdict' };
  function courseState(g) {
    const raw = g && g.course && g.course.state;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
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
    const ref = nowMs != null ? nowMs : Date.now();
    return Math.max(0, (ref - ts) / 36e5);
  }
  function effectivePendingTurn(g, nowMs) {
    const l = g && g.lesson;
    if (readOnly(l)) return null; // Friday Thought / Quiet day never hold an open turn
    const st = courseState(g);
    if (!st || !st.pendingTurn) return null;
    if (noteFor('writing:' + st.pendingTurn)) return null;
    return st.pendingTurn;
  }
  function replyOwed(o) {
    o = o || {};
    const l = o.lesson || null;
    if (readOnly(l)) return { owed: false, late: false, pendingTurn: null, reason: 'readonly' };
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
  /* Blank-start guard: never show a pre-restart sitting when mind.restart is active */
  function restartPending(mind, lessonDate) {
    const m = mind || {};
    if (typeof m.paused === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.paused)) return false;
    const rs = typeof m.restart === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.restart) ? m.restart : null;
    if (!rs) return false;
    const ld = typeof lessonDate === 'string' ? lessonDate : '';
    return !ld || ld < rs;
  }

  /* ---------- the logs this page reads and writes ---------- */
  const writing = () => arr(Store.data.writing).filter(w => w && w.date && w.text);
  const kept = () => arr(Store.data.kept).filter(k => k && k.text);
  const pageOf = id => arr(Store.data.reading).find(r => r.id === id) || null;

  /* the kind of writing a sitting asks for decides where the answer is filed in the logs */
  const FORM_KIND = { 'teach-back': 'teachback', teachback: 'teachback', workshop: 'workshop', walk: 'walk', seal: 'seal' };
  const kindFor = l => FORM_KIND[String((l && l.form) || '').toLowerCase()] || 'lesson';
  const KIND_NAME = { lesson: 'Answer', recall: 'Explained again', teachback: 'Teach-back', workshop: 'Workshop', walk: 'From the Walk', seal: 'Sealed question', piece: 'The unit’s piece', reply: 'Reply to Cassius', '': 'Writing' };
  // a Thought (Friday) and a Quiet day are there to read; they never ask anything of you
  const readOnly = l => /^(thought|quiet)/i.test(String((l && l.form) || ''));
  const asks = l => !!(l && l.question && !readOnly(l));
  /* Prefer stable writing id or lessonId when present; fall back to legacy (kind + prompt) matching */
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

  /* ---------- notes from Cassius: each can be "on" something ("writing:ID", "lesson:DATE", "glimpse:ID", "book:ID", "seal:DATE" ...) ---------- */
  const notes = () => arr((G() || {}).notes).filter(n => n && n.text && isDate(n.date));
  const noteFor = on => notes().filter(n => n.on === on).sort((a, b) => b.date.localeCompare(a.date))[0] || null;
  /* Prefer note.on === "writing:<id>" when writing has an id; fall back to legacy "<kind|writing>:<date>" and "writing" */
  const noteOnWriting = w => {
    if (!w) return null;
    if (w.id) { const byId = noteFor('writing:' + w.id); if (byId) return byId; }
    return noteFor((w.kind || 'writing') + ':' + w.date) || (!w.kind ? noteFor('writing') : null);
  };
  const noteKey = n => n.date + '|' + (n.on || '') + '|' + String(n.text || '').slice(0, 40);
  // a note stays marked new for the whole visit, so a sync or a save that redraws the page doesn't take the dot away before you've read it
  let unread = new Set();
  const clearUnread = () => { unread = new Set(); };
  window.addEventListener('hashchange', () => { if (!/growth/.test(location.hash)) clearUnread(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearUnread(); });
  const dot = n => (unread.has(noteKey(n)) ? '<i class="g-unread" aria-label="New"></i>' : '');
  function noteBox(n, label) {
    const el = h('<div class="g-take g-noteon"><div class="tag">' + dot(n) + U.esc(label) + '</div><div></div></div>');
    el.children[1].textContent = n.text; el.appendChild(replyBox(noteRef(n), n.text)); return el;
  }

  /* ---------- replies: a box under each of his notes. A reply goes in logs writing as kind "reply", on that note ---------- */
  const noteRef = n => 'note:' + (n.id ? n.id : n.date + (n.on ? ':' + n.on : ''));
  const replyTo = ref => writing().filter(w => w.kind === 'reply' && w.on === ref).sort((a, b) => b.date.localeCompare(a.date))[0] || null;
  const sentences = t => Math.max(1, (String(t).match(/[.!?…]+(\s|$)/g) || []).length);
  function replyBox(ref, about) {
    const box = h('<div class="g-reply"></div>');
    ['click', 'pointerdown'].forEach(e => box.addEventListener(e, ev => ev.stopPropagation()));
    const draw = editing => {
      const r = replyTo(ref); box.innerHTML = '';
      if (!editing) {
        if (r) {
          const m = h('<button class="g-rmine" type="button"><span class="tag"></span><span class="g-prose"></span></button>');
          set(m, '.tag', 'You wrote back · ' + ago(r.date)); m.querySelector('.g-prose').innerHTML = prose(r.text);
          m.onclick = () => draw(true); box.appendChild(m);
        } else { const b = h('<button class="g-ropen" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7 4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 6 6v1"/></svg>Write back</button>'); b.onclick = () => draw(true); box.appendChild(b); }
        return;
      }
      const ta = h('<textarea class="input g-rta" rows="3" placeholder="Write back. He reads it next time he writes."></textarea>');
      ta.value = r ? r.text : '';
      const row = h('<div class="g-rrow"><span class="small num"></span><button class="link" type="button">Cancel</button><button class="btn sm" type="button">Save</button></div>');
      const cnt = row.querySelector('.small'), upd = () => { cnt.textContent = words(ta.value) ? words(ta.value) + ' words' : ''; };
      ta.addEventListener('input', () => { upd(); ta.style.height = 'auto'; ta.style.height = Math.min(320, ta.scrollHeight + 2) + 'px'; }); upd();
      row.children[1].onclick = () => draw(false);
      row.children[2].onclick = () => {
        const t = ta.value.trim(); if (!t) { ta.focus(); return; }
        saveWriting({ id: r && r.id ? r.id : undefined, date: r ? r.date : today(), kind: 'reply', on: ref, prompt: String(about || '').replace(/\s+/g, ' ').trim().slice(0, 160), text: t, words: words(t), sentences: sentences(t) });
        ui.buzz(10); ui.toast('Saved. Cassius reads it when he next writes.'); draw(false);
      };
      box.appendChild(ta); box.appendChild(row); setTimeout(() => ta.focus(), 60);
    };
    draw(false);
    return box;
  }
  /* one piece of writing per day, kind and the thing it's on: saving again that day replaces it, preserving its stable id */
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
  function take(label, text, cls) {
    const el = h('<div class="g-take' + (cls ? ' ' + cls : '') + '"><div class="tag"></div><div></div></div>');
    set(el, '.tag', label); el.lastChild.textContent = text; return el;
  }

  /* ---------- sheets ---------- */
  function writeAnswer(after, o) {
    Opus.today.writeSheet(after, Object.assign({ free: true, placeholder: 'Plain sentences. Say it the way you’d say it to a friend.' }, o));
  }

  /* "Your task": the first thing on a sitting, so what's asked of him is never buried in the letter.
     growth.json lesson.task is Cassius's own plain line of what to do; without it Opus says it from the form */
  function taskHow(l) {
    if (typeof l.task === 'string' && l.task.trim()) return l.task.trim();
    if (!asks(l)) return /^quiet/i.test(l.form || '') ? 'Nothing to write today. Read it, then let it sit.' : 'Just read it. Nothing to write today.';
    return (/cold/i.test(l.form || '') ? 'Answer from your own head first. Don’t look anything up. ' : '') +
      'Tap Answer in writing below, or talk it through with Cassius. A few plain sentences is enough.';
  }
  function taskBox(l, ans) {
    const ask = asks(l);
    const el = h('<div class="g-task' + (ans ? ' done' : '') + '"><div class="gt-head"><span class="tag">Your task</span><span class="small num"></span></div>' +
      (ask ? '<div class="gt-q"></div>' : '') + '<p class="gt-how"></p>' + (ans ? '<div class="gt-done small"></div>' : '') + '</div>');
    set(el, '.gt-head .small', 'About ' + readMins(l) + ' min');
    if (ask) set(el, '.gt-q', l.question);
    set(el, '.gt-how', taskHow(l));
    if (ans) set(el, '.gt-done', 'Done. You answered ' + ago(ans.date) + ' (' + ans.words + ' words). Your answer is at the bottom.');
    return el;
  }
  /* what Listen reads for a sitting: the title, the letter, what to take with you, and the question */
  const listenTo = l => ({ who: 'Cassius', title: l.title || 'The sitting', pieces: [l.title, l.body, l.takeaway ? 'Take with you. ' + l.takeaway : null, asks(l) ? 'Cassius asks. ' + l.question : null] });
  function lessonSheet(l, after) {
    const kind = kindFor(l), ans = answerForLesson(l);
    ui.sheet({
      title: l.title || 'The sitting', kicker: [l.form || 'The sitting', ago(l.date) === 'today' ? null : ago(l.date), readMins(l) + ' min'].filter(Boolean).join(' · '), foot: true,
      render(api) {
        const b = api.body;
        b.appendChild(taskBox(l, ans));
        b.appendChild(h('<div class="g-prose">' + (l.body ? '<div class="g-lh">Cassius’s letter</div>' : '') + (prose(l.body) || '<p class="note">Cassius left a title and nothing more today. Some days that is the lesson.</p>') + '</div>'));
        if (l.takeaway) b.appendChild(take('Take with you', l.takeaway));
        if (ans) b.appendChild(h('<div class="g-mine g-prose"><div class="g-lh">Your answer</div>' + prose(ans.text) + '</div>'));
        const n = noteFor('lesson:' + l.date) || (ans && noteOnWriting(ans)); if (n) b.appendChild(noteBox(n, ans ? 'Cassius on your answer' : 'Cassius on this'));
        if (l.why) { const w = h('<details class="g-why2"><summary>Why this, today?</summary><p></p></details>'); set(w, 'p', l.why); b.appendChild(w); }
        const btns = h('<div class="btns">' + (asks(l) ? '<button class="btn" type="button">' + (ans ? 'Read or edit your answer' : 'Answer in writing') + '</button>' : '') + '</div>');
        // keep hold of the answer button itself: Listen and Talk go in front of it, so its place in the row moves
        const wb = btns.firstElementChild;
        const tl = talkLink('btn quiet', 'Talk it through');
        if (tl) btns.insertBefore(tl, btns.firstChild);
        if (Opus.voice && l.body) btns.insertBefore(Opus.voice.button(l, 'btn quiet', 'Listen'), btns.firstChild);
        if (wb) wb.onclick = () => { api.close(true); writeAnswer(after, { prompt: l.question, kind, lessonId: l.id || undefined, title: KIND_NAME[kind], kicker: l.title || 'The sitting', tag: 'Cassius asks', reference: { title: l.title || 'The sitting', form: l.form || 'Cassius’s letter', body: l.body || '', takeaway: l.takeaway || '' } }); };
        if (wb || tl || (Opus.voice && l.body)) api.foot.appendChild(btns);
      }
    });
  }
  /* Talk opens the Grok Bot Cassius chat only when growth.json "talk.url" is a valid allowlisted HTTPS URL.
     If missing, still pointing at claude.ai, or invalid, hide the Talk card and buttons instead of sending him somewhere wrong. */
  const TALK_HOSTS = ['grok.com', 'www.grok.com', 'x.com', 'www.x.com'];
  function validateTalkUrl(raw) {
    if (typeof raw !== 'string' || !raw || raw !== raw.trim()) return null;
    if (/[\u0000-\u001f\u007f\\]/.test(raw)) return null;
    let parsed;
    try { parsed = new URL(raw); } catch (e) { return null; }
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    if (parsed.port && parsed.port !== '443') return null;
    if (!TALK_HOSTS.includes(parsed.hostname.toLowerCase())) return null;
    return parsed.href;
  }
  const talkUrl = () => validateTalkUrl(((G() || {}).talk || {}).url);
  // plain same-window links: a home-screen web app drops target=_blank and script-opened windows, so the tap just goes there
  const talkLink = (cls, label) => { const u = talkUrl(); if (!u) return null; const a = document.createElement('a'); a.className = cls; a.href = u; a.textContent = label; return a; };

  function writingSheet(w) {
    ui.sheet({ title: U.fmtDateShort(w.date), kicker: KIND_NAME[w.kind || ''] || 'Writing', render(api) {
      const c = h('<div class="card pad"><div class="tag"></div><div class="serif-h" style="font-size:20px;margin-top:6px"></div></div>');
      set(c, '.tag', w.kind ? 'Cassius asked' : 'Prompt'); set(c, '.serif-h', w.prompt || 'Free writing');
      api.body.appendChild(c);
      api.body.appendChild(h('<div class="g-prose g-mine">' + prose(w.text) + '</div>'));
      const n = noteOnWriting(w); if (n) api.body.appendChild(noteBox(n, 'Cassius on this'));
    } });
  }
  function allWriting() {
    const list = writing().slice().sort((a, b) => b.date.localeCompare(a.date) || (a.kind ? 1 : -1));
    ui.sheet({ title: 'Your writing', kicker: list.length + ' pieces · ' + U.sum(list.map(w => w.words)).toLocaleString() + ' words', render(api) {
      if (!list.length) { api.body.appendChild(h('<p class="empty">What you write lands here, newest first.</p>')); return; }
      const card = h('<div class="card"></div>');
      list.forEach(w => {
        const r = h('<div class="row tap"><span class="tx"><b></b><small></small></span>' + ui.icon('chev', 'chev ico') + '</div>');
        set(r, 'b', w.prompt || 'Free writing'); set(r, 'small', U.fmtDateShort(w.date) + (w.kind ? ' · ' + (KIND_NAME[w.kind] || w.kind).toLowerCase() : '') + ' · ' + w.words + ' words');
        r.onclick = () => writingSheet(w); card.appendChild(r);
      });
      api.body.appendChild(card);
    } });
  }

  /* ---------- the Lamp: one real line, worded exactly, its speaker named. Tap for why; press and hold to keep it ---------- */
  const LAMP = '<svg class="g-lampic" viewBox="0 0 48 32" aria-hidden="true"><path class="fl" d="M38 3c2.6 3 3.4 5.6 1.4 8.2-1.4 1.8-4.2 1.6-5-.6-.7-2 .9-3.5 1.8-4.6.8-1 1.4-2 1.8-3z"/>' +
    '<path d="M6 17c4-4 13-5 21-3 5 1.3 8.4 1 10.6-1.6.6-.7 1.6-.2 1.4.7-1 4.6-5 8-11 9.4C21 24 12 23.4 6 17z"/><path d="M14 23.6 12.5 28h15l-1.6-4.4M10 28h20"/><path d="M6 17c-2.6-.4-4 1-3.6 3 .4 1.8 2.6 2.4 4.6 1.4"/></svg>';
  function keepLamp(e) {
    const list = kept(), at = list.findIndex(k => k.text === e.text && k.date === today());
    if (at >= 0) { Store.data.kept = list.filter((_, i) => i !== at); ui.toast('Taken out of your Commonplace'); }
    else { Store.data.kept = list.filter(k => !(k.date === today() && (!k.id || /^lamp:/.test(k.id)))).concat([{ id: 'lamp:' + today(), date: today(), text: e.text, from: e.from || null, at: new Date().toISOString() }]); ui.toast('Kept in your Commonplace.'); }
    Store.save(); ui.buzz(14);
  }
  function lamp(g) {
    const e = g && g.energy, has = e && e.text, isToday = has && e.date === today();
    const el = h('<div class="g-lamp' + (has ? '' : ' none') + '">' + LAMP + (has ? '<blockquote class="g-words"></blockquote><div class="g-from"></div><div class="g-lwhy" hidden></div><div class="g-acts"></div>' :
      '<div class="g-words wait">The Lamp is lit before dawn.</div><div class="g-from">One true line a day, from someone who said it.</div>') + '</div>');
    if (!has) return el;
    set(el, '.g-words', e.text);
    set(el, '.g-from', '— ' + (e.from || 'Cassius') + (isToday ? '' : '   ·   from ' + ago(e.date)));
    // "Lamps you keep come back": if you kept this line before, the tap says so
    const before = kept().filter(k => k.text === e.text && k.date < e.date).sort((a, b) => a.date.localeCompare(b.date))[0];
    const why = el.querySelector('.g-lwhy');
    why.innerHTML = (e.why ? '<div class="tag">Why today</div><p class="w"></p>' : '') + (before ? '<p class="g-back"></p>' : '') + (!e.why && !before ? '<p class="small">Cassius didn’t say why. Ask him.</p>' : '');
    if (e.why) set(why, '.w', e.why);
    if (before) set(why, '.g-back', 'You kept this on ' + U.fmtDateShort(before.date) + '. He brought it back.');
    const acts = el.querySelector('.g-acts');
    const isKept = () => kept().some(k => k.text === e.text && k.date === today());
    const kb = h('<button class="g-act" type="button"><svg viewBox="0 0 24 24" aria-hidden="true">' + ui.I.laurel + '</svg><span></span></button>');
    const draw = () => { kb.classList.toggle('on', isKept()); set(kb, 'span', isKept() ? 'Kept' : 'Keep'); el.classList.toggle('kept', isKept()); };
    kb.onclick = () => { keepLamp(e); draw(); };
    acts.appendChild(kb); draw();
    const wasHeld = hold(el, () => { keepLamp(e); draw(); }, 600);
    el.addEventListener('click', ev => { if (wasHeld() || ev.target.closest('button')) return; why.hidden = !why.hidden; el.classList.toggle('open', !why.hidden); });
    return el;
  }
  function commonplace() {
    const list = kept().slice().sort((a, b) => b.date.localeCompare(a.date));
    ui.sheet({ title: 'Commonplace', kicker: list.length + (list.length === 1 ? ' line kept' : ' lines kept'), render(api) {
      api.body.appendChild(h('<p class="note" style="margin-bottom:8px">The lines that landed: Lamps you kept, and lines you copied from your books.</p>'));
      if (!list.length) { api.body.appendChild(h('<p class="empty">Press and hold the Lamp to keep a line.</p>')); return; }
      list.forEach(k => { const r = h('<div class="g-kept"><div class="q"></div><div class="small"></div></div>'); set(r, '.q', k.text); set(r, '.small', (k.from ? k.from + ' · ' : '') + U.fmtDateShort(k.date)); api.body.appendChild(r); });
    } });
  }


  /* ---------- 1.55.0 navigation: remembered folds and scroll position (this phone only, settings.growthNav) ---------- */
  const FOLD_KEYS = ['library', 'ledger', 'scroll', 'course'];
  const navState = () => { const st = Store.data.settings; const n = st.growthNav && typeof st.growthNav === 'object' ? st.growthNav : (st.growthNav = {}); if (!n.folds || typeof n.folds !== 'object') n.folds = {}; return n; };
  /* a fold is open only if he opened it before; every Growth fold starts closed */
  function foldIsOpen(key, saved) {
    const f = saved && typeof saved === 'object' ? saved : {};
    return FOLD_KEYS.includes(key) && f[key] === true;
  }
  function setFold(key, open) { if (!FOLD_KEYS.includes(key)) return; navState().folds[key] = !!open; Store.save(); }
  function foldDetails(key, summaryHtml, cls) {
    const d = h('<details class="fold ' + (cls || '') + '"><summary class="small">' + summaryHtml + '</summary></details>');
    d.open = foldIsOpen(key, navState().folds);
    d.addEventListener('toggle', () => { if (d.isConnected) setFold(key, d.open); });
    return d;
  }
  /* scroll position: kept while he moves between tabs, and across redraws */
  function scrollToKeep(tab, y) { return tab === 'growth' && Number.isFinite(y) && y > 0 ? Math.round(y) : 0; }
  let scrollWatch = null;
  function watchScroll() {
    if (scrollWatch) return;
    let t = null;
    scrollWatch = () => {
      if (Opus.current && Opus.current() !== 'growth') return;
      clearTimeout(t);
      t = setTimeout(() => { if (Opus.current && Opus.current() === 'growth' && !(Opus.ui.topSheet && Opus.ui.topSheet())) { navState().scrollY = scrollToKeep('growth', window.scrollY); Store.save(); } }, 200);
    };
    window.addEventListener('scroll', scrollWatch, { passive: true });
  }
  function restoreScroll() {
    const y = scrollToKeep('growth', navState().scrollY);
    window.scrollTo(0, y);
    if (y) requestAnimationFrame(() => { if (Opus.current && Opus.current() === 'growth' && Math.abs(window.scrollY - y) > 2) window.scrollTo(0, y); });
  }

  /* ---------- sections ---------- */
  function sec(num, title, right) {
    const s = h('<div class="sec"><div class="sh"><span class="r">' + num + '</span><span class="t"></span>' + (right || '') + '</div></div>');
    set(s, '.sh .t', title); return s;
  }

  /* The sitting: task-first card, reply-owed gate, then Back again, and the Seal while it waits on you */
  function sitting(g, num) {
    const l = g && g.lesson, past = arr(g && g.lessons).length;
    const s = sec(num, 'The sitting', past ? '<button class="c" type="button">Earlier</button>' : '');
    const pb = s.querySelector('button.c'); if (pb) pb.onclick = pastLessons;
    if (!l || !l.title) {
      s.appendChild(h('<div class="card pad g-class empty-c"><div class="serif-h">Nothing waiting yet.</div><p class="g-first">Today’s page is set before 5:00 AM, with the sitting around 4:30 PM.</p></div>'));
      const sl = sealCard(g); if (sl) s.appendChild(sl);
      return s;
    }
    const kind = kindFor(l), ask = asks(l), ans = ask ? answerForLesson(l) : null, old = l.date !== today();
    const u = unitById(g, l.unit);
    const n = noteFor('lesson:' + l.date) || (ans && noteOnWriting(ans));
    const st = courseState(g);
    const pend = effectivePendingTurn(g);
    const owe = replyOwed({ lesson: l, answer: ans, note: n, state: st, hasNoteForPending: !pend });
    const c = h('<div class="card pad g-class tap' + (ans ? ' answered' : '') + (readOnly(l) ? ' g-read' : '') + (owe.owed ? ' g-owed' : '') + '">' +
      '<div class="g-meta"><span class="tag"></span><span class="small num"></span></div><div class="serif-h g-stitle"></div>' +
      '<div class="g-cfoot"><span class="g-state small"></span><span class="g-cbtns">' + (l.why ? '<button class="link g-whyb" type="button">Why this, today?</button>' : '') + '</span></div>' +
      (l.why ? '<p class="g-whyt" hidden></p>' : '') + '</div>');
    set(c, '.g-meta .tag', l.form || 'The sitting');
    set(c, '.g-meta .small', [u ? u.subject.name + ' ' + U.roman(u.n) : null, readMins(l) + ' min', old ? ago(l.date) : null].filter(Boolean).join(' · '));
    set(c, '.serif-h', l.title);
    const foot = c.querySelector('.g-cfoot');
    // Reply-owed gate: when his answer awaits a reply, keep the card focused on his answer + status instead of a new ask
    if (ans && owe.owed) {
      const box = h('<div class="g-owed-box"><div class="tag">' + (owe.late ? 'Reply owed' : 'Waiting for Cassius') + '</div><p class="g-owed-msg"></p><div class="g-mine g-prose">' + prose(ans.text) + '</div></div>');
      set(box, '.g-owed-msg', owe.label);
      c.insertBefore(box, foot);
    } else {
      // Task first directly on the sitting card (no duplicated question below the body)
      c.insertBefore(taskBox(l, ans), foot);
      if (firstPara(l.body)) {
        const fp = h('<p class="g-first"></p>');
        fp.textContent = firstPara(l.body);
        c.insertBefore(fp, foot);
      }
      if (owe.owed) {
        const notice = h('<div class="g-owed-box g-owed-only"><div class="tag">' + (owe.late ? 'Reply owed' : 'Waiting for Cassius') + '</div><p class="g-owed-msg"></p></div>');
        set(notice, '.g-owed-msg', owe.label);
        c.insertBefore(notice, foot);
      }
    }
    set(c, '.g-state', ans ? 'Answered · ' + ago(ans.date) : owe.owed ? '' : ask ? 'Tap to sit down' : /^quiet/i.test(l.form || '') ? 'Nothing asked of you today' : 'Tap to read');
    if (l.why) {
      const wb = c.querySelector('.g-whyb'), wt = c.querySelector('.g-whyt'); wt.textContent = l.why;
      wb.onclick = ev => { ev.stopPropagation(); wt.hidden = !wt.hidden; wb.textContent = wt.hidden ? 'Why this, today?' : 'Hide the why'; };
    }
    if (Opus.voice && l.body) c.querySelector('.g-cbtns').prepend(Opus.voice.button(l, 'link g-listen', 'Listen'));
    // 1.55.0: the answer button sits on the card itself, so today's action is one tap from the page
    if (ask && !(ans && owe.owed)) {
      const ab = h('<button class="btn sm g-answer" type="button">' + (ans ? 'Read or edit your answer' : 'Answer in writing') + '</button>');
      ab.onclick = ev => { ev.stopPropagation(); writeAnswer(() => Opus.refresh(), { prompt: l.question, kind, lessonId: l.id || undefined, title: KIND_NAME[kind], kicker: l.title || 'The sitting', tag: 'Cassius asks', reference: { title: l.title || 'The sitting', form: l.form || 'Cassius’s letter', body: l.body || '', takeaway: l.takeaway || '' } }); };
      // sits right under the title so it is on the first screen, above the task and the letter
      const row = h('<div class="g-answerrow"></div>');
      row.appendChild(ab);
      c.insertBefore(row, c.querySelector('.g-task') || foot);
    }
    if (ans && n) c.insertBefore(h('<div class="g-mine g-prose"><div class="g-lh">Your answer</div>' + prose(ans.text) + '</div>'), foot);
    if (n) c.appendChild(noteBox(n, (ans ? 'Cassius on your answer' : 'Cassius on this') + ' · ' + ago(n.date)));
    c.onclick = () => lessonSheet(l, () => Opus.refresh());
    s.appendChild(c);
    // a question from an earlier sitting, back for you to explain again from memory
    const r = g.recall;
    if (r && r.question) {
      const ra = answerTo('recall', r.question), src = lessonByRef(g, r.from);
      if (!ra || ra.date === today()) {
        const rc = h('<div class="card pad g-back2"><div class="g-meta"><span class="tag">Back again</span><span class="small"></span></div><div class="g-rq"></div><div class="g-row"><span class="small"></span><button class="btn sm" type="button"></button></div></div>');
        set(rc, '.g-meta .small', src ? (src.title || 'An earlier sitting') + ' · ' + U.fmtDateShort(src.date) : '');
        set(rc, '.g-rq', r.question);
        set(rc, '.g-row .small', ra ? 'Explained · ' + ra.words + ' words' : 'From memory. No looking back.');
        set(rc, '.btn', ra ? 'Check it' : 'Explain');
        rc.querySelector('.btn').onclick = () => ra ? recallSheet(r, ra, src) : writeAnswer(() => Opus.refresh(), { prompt: r.question, kind: 'recall', title: 'Explain it again', kicker: 'From memory', tag: 'Explain it from start to finish', placeholder: 'Don’t look it up. Explain it as if to someone who wasn’t there.', saved: 'Saved. Now check it against what you learned.' });
        s.appendChild(rc);
      }
    }
    const sl = sealCard(g); if (sl) s.appendChild(sl);
    return s;
  }
  function lessonByRef(g, ref) {
    const m = /^lesson:(\d{4}-\d{2}-\d{2})$/.exec(String(ref || '')); if (!m) return null;
    return arr(g && g.lessons).concat(g && g.lesson ? [g.lesson] : []).find(l => l && l.date === m[1]) || null;
  }
  function recallSheet(r, ra, src) {
    ui.sheet({ title: 'Explained again', kicker: src ? src.title || 'From memory' : 'From memory', render(api) {
      const b = api.body;
      set(b.appendChild(h('<div class="serif-h" style="font-size:21px"></div>')), null, r.question);
      b.appendChild(h('<div class="g-mine g-prose">' + prose(ra.text) + '</div>'));
      if (src && src.takeaway) b.appendChild(take('What the sitting said', src.takeaway));
      const n = noteOnWriting(ra); if (n) b.appendChild(noteBox(n, 'Cassius on your explanation'));
      const btns = h('<div class="btns" style="margin-top:14px">' + (src ? '<button class="btn quiet" type="button">Read the sitting</button>' : '') + '<button class="btn ghost" type="button">Edit</button></div>');
      const bs = btns.querySelectorAll('.btn');
      if (src) bs[0].onclick = () => lessonSheet(src, () => Opus.refresh());
      bs[bs.length - 1].onclick = () => { api.close(true); writeAnswer(() => Opus.refresh(), { prompt: r.question, kind: 'recall', title: 'Explain it again', kicker: 'From memory' }); };
      b.appendChild(btns);
    } });
  }
  function pastLessons() {
    const g = G(), list = arr(g && g.lessons).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    ui.sheet({ title: 'Earlier sittings', kicker: list.length + ' before today', render(api) {
      const card = h('<div class="card"></div>');
      list.forEach(l => {
        const r = h('<div class="row tap"><span class="tx"><b></b><span class="g-tk"></span><small></small></span>' + ui.icon('chev', 'chev ico') + '</div>');
        set(r, 'b', l.title || 'A sitting');
        if (l.takeaway) set(r, '.g-tk', l.takeaway); else r.querySelector('.g-tk').remove();
        set(r, 'small', [U.fmtDateShort(l.date), l.form || l.subject].filter(Boolean).join(' · ') + (answerForLesson(l) ? ' · answered' : ''));
        r.onclick = () => lessonSheet(l); card.appendChild(r);
      });
      api.body.appendChild(card);
    } });
  }

  /* the Seal: a question with Cassius's own answer locked inside. It opens on its date or once you've answered */
  const SEAL = '<svg class="g-wax" viewBox="0 0 64 64" aria-hidden="true"><path class="wx" d="M32 4c5 0 7 3 11 4s8 0 10 4-1 7 1 11 5 6 4 11-5 6-6 10 1 8-3 11-8 1-12 3-6 5-11 5-7-3-11-4-8 0-10-4 1-7-1-11-5-6-4-11 5-6 6-10-1-8 3-11 8-1 12-3 6-5 11-5z"/><circle cx="32" cy="32" r="15"/><path d="M38 25.5a9 9 0 1 0 0 13"/><path class="ck" d="M30 4.6 33 22l-6 9 7 9-3 19.4"/></svg>';
  function sealCard(g) {
    const sl = g && g.seal; if (!sl || !sl.question) return null;
    const mine = answerTo('seal', sl.question), open = !!mine || (isDate(sl.opens) && sl.opens <= today());
    // the Seal shows only while it's live: waiting on your answer, or for a week after it breaks
    const broke = mine ? mine.date : isDate(sl.opens) ? sl.opens : null;
    if (open && (!broke || U.daysBetween(U.parseKey(broke), new Date()) > 7)) return null;
    const s = h('<div class="g-sealwrap"></div>');
    const c = h('<div class="card pad g-seal' + (open ? ' open' : '') + '">' + SEAL + '<div class="tag"></div><div class="serif-h"></div><div class="g-sealb"></div></div>');
    set(c, '.tag', 'Cassius sealed his answer ' + ago(sl.date));
    set(c, '.serif-h', sl.question);
    const body = c.querySelector('.g-sealb');
    if (!open) {
      set(body.appendChild(h('<p class="small"></p>')), null, 'It opens ' + (isDate(sl.opens) ? longDay(sl.opens) : 'when you answer') + ', or as soon as you answer, whichever comes first. His answer can’t change once you’ve written yours.');
      const b = h('<button class="btn" type="button">Answer before it opens</button>');
      b.onclick = () => writeAnswer(() => Opus.refresh(), { prompt: sl.question, kind: 'seal', title: 'Before the seal breaks', kicker: 'The Seal', tag: 'Cassius sealed his answer', saved: 'Saved. The seal is broken.', reference: sl.body ? { title: sl.title || 'The Seal', form: 'Context', body: sl.body } : null });
      body.appendChild(b);
    } else {
      if (mine) { const m = h('<div class="g-mine"><div class="tag"></div><div class="g-prose"></div></div>'); set(m, '.tag', 'You wrote · ' + ago(mine.date)); m.querySelector('.g-prose').innerHTML = prose(mine.text); body.appendChild(m); }
      const his = h('<div class="g-take"><div class="tag"></div><div class="g-prose"></div></div>'); set(his, '.tag', 'His answer, sealed ' + U.fmtDateShort(sl.date)); his.querySelector('.g-prose').innerHTML = prose(sl.answer || 'He left it blank. Ask him why.'); body.appendChild(his);
      const n = noteFor('seal:' + sl.date); if (n) body.appendChild(noteBox(n, 'Cassius, after'));
      if (!mine) { const b = h('<button class="btn ghost" type="button" style="margin-top:12px">Write yours anyway</button>'); b.onclick = () => writeAnswer(() => Opus.refresh(), { prompt: sl.question, kind: 'seal', title: 'Your answer', kicker: 'The Seal', reference: sl.body ? { title: sl.title || 'The Seal', form: 'Context', body: sl.body } : null }); body.appendChild(b); }
    }
    s.appendChild(c);
    return s;
  }

  /* From Cassius: notes that aren't about one thing on the page. A letter shows as folded paper; a piece of his story is marked */
  const isGtkNote = n => !!(n && (n.kind === 'get-to-know' || n.kind === 'gtk' || /^get[-_]to[-_]know/i.test(n.on || '')));
  const elsewhere = n => isGtkNote(n) || /^(writing|lesson|recall|teachback|workshop|walk|seal|glimpse|book|made|unit|piece|reply|changelog):/.test(n.on || '') || n.on === 'writing';
  function fromCassius(g, num) {
    const all = notes().filter(n => !elsewhere(n)).sort((a, b) => b.date.localeCompare(a.date));
    const list = all.filter(n => U.daysBetween(U.parseKey(n.date), new Date()) <= 14 || unread.has(noteKey(n)));
    if (!list.length) return null;
    const s = sec(num(), 'From Cassius', all.length > 3 ? '<button class="c" type="button">All</button>' : '');
    const more = s.querySelector('button.c'); if (more) more.onclick = () => allNotes(all);
    list.slice(0, 3).forEach(n => s.appendChild(noteCard(n)));
    return s;
  }
  function noteCard(n) {
    if (n.kind === 'letter') {
      const c = h('<button class="g-letter" type="button"><span class="g-fold" aria-hidden="true"></span><span class="tag"></span><span class="serif-h"></span><span class="small">Tap to unfold</span></button>');
      c.querySelector('.tag').innerHTML = dot(n) + 'A letter · ' + U.esc(ago(n.date));
      set(c, '.serif-h', n.title || (((Plan.p && Plan.p.profile && Plan.p.profile.firstName) || (Plan.p && Plan.p.profile && Plan.p.profile.name) || '').split(' ')[0] || 'A letter') + (n.title ? '' : '.'));
      c.onclick = () => ui.sheet({ title: n.title || 'A letter', kicker: 'From Cassius · ' + U.fmtDateShort(n.date), render(api) { api.body.appendChild(h('<div class="g-prose g-paper">' + prose(n.text) + '</div>')); api.body.appendChild(replyBox(noteRef(n), n.title || n.text)); } });
      if (replyTo(noteRef(n))) c.querySelector('.small').textContent = 'Tap to unfold · you wrote back';
      return c;
    }
    const c = h('<div class="card pad g-note2' + (n.kind === 'story' ? ' story' : '') + '"><div class="tag"></div><div class="g-ntext g-prose"></div></div>');
    c.querySelector('.tag').innerHTML = dot(n) + (n.kind === 'story' ? 'From his life' : 'A note') + ' · ' + U.esc(ago(n.date));
    c.querySelector('.g-ntext').innerHTML = prose(n.text);
    c.appendChild(replyBox(noteRef(n), n.text));
    return c;
  }
  function allNotes(list) {
    ui.sheet({ title: 'From Cassius', kicker: list.length + ' notes and letters', render(api) { list.forEach(n => { const c = noteCard(n); c.style.marginBottom = '10px'; api.body.appendChild(c); }); } });
  }

  /* ---------- Get-to-Know: one pending skippable question from course.state.getToKnow or notes ---------- */
  const gtkSlug = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'q';
  function pendingGetToKnow(g) {
    if (!g || typeof g !== 'object') return null;
    const skipped = new Set(arr(Store.data.settings && Store.data.settings.gtkSkipped));
    const answered = ref => writing().some(w => w.kind === 'reply' && w.on === ref);
    const done = q => !q || skipped.has(q.ref) || answered(q.ref);

    // 1. course.state.getToKnow (object or plain string)
    const raw = g.course && g.course.state && g.course.state.getToKnow;
    if (typeof raw === 'string' && raw.trim()) {
      const text = raw.trim();
      const cand = { ref: 'gtk:' + gtkSlug(text), question: text, date: g.course.state.askedAt ? String(g.course.state.askedAt).slice(0, 10) : today(), source: 'course.state' };
      if (!done(cand)) return cand;
    } else if (raw && typeof raw === 'object' && !Array.isArray(raw) && raw.skipped !== true) {
      const text = String(raw.question || raw.text || '').trim();
      if (text) {
        const ref = 'gtk:' + (raw.id ? String(raw.id).trim() : gtkSlug(text));
        const cand = { ref, question: text, date: isDate(raw.date) ? raw.date : today(), source: 'course.state' };
        if (!done(cand)) return cand;
      }
    }

    // 2. notes with kind "get-to-know"/"gtk", on "get-to-know", or an inline getToKnow field (newest first)
    const list = arr(g.notes).filter(n => n && isDate(n.date) && (isGtkNote(n) || (typeof n.getToKnow === 'string' && n.getToKnow.trim()))).sort((a, b) => b.date.localeCompare(a.date));
    for (const n of list) {
      const text = String(n.getToKnow || n.question || n.text || '').trim();
      if (!text) continue;
      const cand = { ref: noteRef(n), question: text, date: n.date, source: 'notes' };
      if (!done(cand)) return cand;
    }
    return null;
  }

  function gtkDrafts() {
    const st = Store.data.settings = Store.data.settings || {};
    return (st.gtkDrafts = st.gtkDrafts || {});
  }
  function getToKnowCard(g, num) {
    const q = pendingGetToKnow(g);
    if (!q) return null;
    const s = sec(num(), 'Get to know');
    const c = h('<div class="card pad g-gtk"><div class="tag">Optional · skip anytime</div><div class="g-gtk-q"></div><textarea class="input g-gtk-ta" rows="3" placeholder="A quick line in your own words."></textarea><div class="g-gtk-row"><button class="btn quiet sm g-gtk-mic mic-btn" type="button">Dictate</button><span class="small g-gtk-draft" aria-live="polite"></span><button class="link" type="button" data-skip>Skip</button><button class="btn sm" type="button" data-save>Save</button></div></div>');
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
      saveWriting({ date: today(), kind: 'reply', on: q.ref, prompt: q.question.slice(0, 160), text: t, words: words(t), sentences: sentences(t) });
      if (ta) ta.blur();
      ui.buzz(10); ui.toast('Saved for Cassius.');
      Opus.refresh();
    };
    s.appendChild(c);
    return s;
  }

  /* ---------- the Course: five subjects, each a row of tiles laid like a mosaic. Gold is solid, cracked is thin, the lit one is now ---------- */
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
  function unitById(g, id) { const c = id && courseOf(g); return c ? c.all.find(u => u.id === id) || null : null; }
  const ST_NAME = { solid: 'Solid', thin: 'Thin', current: 'Now', ahead: 'Ahead' };
  const ST_SAY = { solid: 'You can explain it start to finish.', thin: 'Some of it holds. It comes back around.', current: 'The unit you’re on.', ahead: 'Not yet. It opens when you get there.' };
  const PIECES = [
    { kind: 'piece', name: 'The piece', verb: 'Write the piece', ask: u => u.piece || 'Write what “' + u.title + '” comes to, in your own words.' },
    { kind: 'teachback', name: 'Teach-back', verb: 'Teach it back', ask: u => u.teachback || 'Teach “' + u.title + '” to someone who wasn’t there, start to finish.' }
  ];
  const pieceOf = (u, kind) => writing().filter(w => w.unit === u.id && w.kind === kind).sort((a, b) => b.date.localeCompare(a.date))[0] || null;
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
  function writeUnit(u, p, after) {
    const mine = pieceOf(u, p.kind);
    Opus.today.writeSheet(after || (() => Opus.refresh()), { free: true, prompt: p.ask(u), kind: p.kind, unit: u.id, date: mine ? mine.date : null, reference: (u.summary || u.note || u.read) ? { title: u.title, form: (u.subject && u.subject.name) || 'Course unit', body: [u.summary, u.note, u.read ? 'Reading: ' + u.read : ''].filter(Boolean).join('\n\n') } : null,
      title: p.name, kicker: u.subject.name + ' ' + U.roman(u.n), tag: p.kind === 'teachback' ? 'Teach it back' : 'The piece',
      placeholder: p.kind === 'teachback' ? 'Explain it as if to someone who wasn’t there. Start at the beginning.' : 'Plain sentences. Say what you think, then why.',
      saved: 'Saved with ' + u.subject.name + ' ' + U.roman(u.n) + '.' });
  }
  const pieceBtn = (u, p) => {
    const mine = pieceOf(u, p.kind);
    const b = h('<button class="g-pbtn' + (mine ? ' done' : '') + '" type="button"><i aria-hidden="true"></i><span class="tx"><b></b><small></small></span></button>');
    set(b, 'b', mine ? p.name : p.verb); set(b, 'small', mine ? mine.words + ' words · ' + ago(mine.date) : p.kind === 'teachback' ? 'From memory' : 'In your own words');
    b.onclick = ev => { ev.stopPropagation(); writeUnit(u, p); };
    return b;
  };
  function tile(u, big) {
    const t = h('<button class="g-tile ' + u.st + (big ? ' big' : '') + '" type="button"><span>' + U.roman(u.n) + '</span></button>');
    t.setAttribute('aria-label', u.subject.name + ' ' + u.n + ': ' + u.title + ', ' + ST_NAME[u.st].toLowerCase());
    t.onclick = () => unitSheet(u);
    return t;
  }
  // until Cassius lays the course out, the page still shows its shape: the five subjects, units to come
  const SUBJECTS = [['logic', 'Logic'], ['ethics', 'Ethics'], ['people', 'People'], ['world', 'The world'], ['why', 'The why']];
  function courseCard(g, num) {
    const c = courseOf(g) || { subjects: SUBJECTS.map(([id, name]) => ({ id, name, units: [] })), all: [], cur: null, empty: true };
    const solid = c.all.filter(u => u.st === 'solid').length;
    const s = sec(num(), 'The Course', '<span class="c"></span>'); set(s, '.sh .c', c.empty ? '' : solid ? solid + ' of ' + c.all.length + ' solid' : c.all.length + ' units');
    if (c.empty) s.appendChild(h('<div class="card pad g-unow g-wait"><div class="tag">Being laid out</div><p class="small">Cassius is setting the units for each subject. They appear here as tiles as he does, with the one you’re on lit.</p></div>'));
    const u = c.cur;
    const st = courseState(g);
    const activeStage = (u) => {
      if (st && st.stage) return st.stage;
      if (u && (u.st === 'solid' || u.st === 'thin')) return 'verdict';
      if (u && pieceOf(u, 'teachback')) return 'teachback';
      if (u && pieceOf(u, 'piece')) return 'piece';
      if (u && arr(g && g.lessons).concat(g && g.lesson ? [g.lesson] : []).some(l => l && l.unit === u.id)) return 'reading';
      return 'cold';
    };
    if (u) {
      const curStage = activeStage(u), si = STAGES.indexOf(curStage);
      const PIP_SHORT = { cold: 'Cold', reading: 'Read', piece: 'Piece', teachback: 'Teach', verdict: 'Verdict' };
      const pips = '<div class="g-stages" role="list" aria-label="Unit stages">' + STAGES.map((k, i) =>
        '<span class="g-stpip' + (i < si ? ' done' : i === si ? ' now' : '') + '" role="listitem" title="' + U.esc(STAGE_LABEL[k]) + '" aria-label="' + U.esc(STAGE_LABEL[k]) + '"><i></i><b>' + U.esc(PIP_SHORT[k]) + '</b></span>'
      ).join('') + '</div>';
      const now = h('<div class="card pad g-unow tap"><div class="g-meta"><span class="tag"></span><span class="small"></span></div><div class="serif-h"></div>' + pips + '<p class="g-uq"></p><div class="g-pbtns"></div></div>');
      set(now, '.tag', 'Where we are · ' + u.subject.name + ' ' + U.roman(u.n));
      set(now, '.g-meta .small', STAGE_LABEL[curStage] || (isDate(u.date) ? 'since ' + U.fmtDateShort(u.date) : ''));
      set(now, '.serif-h', u.title);
      if (u.subject.question) set(now, '.g-uq', u.subject.question); else now.querySelector('.g-uq').remove();
      PIECES.forEach(p => now.querySelector('.g-pbtns').appendChild(pieceBtn(u, p)));
      now.onclick = () => unitSheet(u);
      s.appendChild(now);
    }
    const m = h('<div class="card pad g-course"></div>');
    c.subjects.forEach(sb => {
      const row = h('<div class="g-subj' + (u && u.subject.id === sb.id ? ' now' : '') + '"><button class="g-sname" type="button"><span class="t"></span><span class="small"></span></button><div class="g-tiles" role="list"></div></div>');
      set(row, '.t', sb.name);
      const so = sb.units.filter(x => x.st === 'solid').length;
      set(row, '.small', sb.units.length ? so + '/' + sb.units.length : '');
      if (c.empty) row.querySelector('.g-sname').disabled = true; else row.querySelector('.g-sname').onclick = () => subjectSheet(sb);
      sb.units.forEach(x => { const t = tile(x); t.setAttribute('role', 'listitem'); row.querySelector('.g-tiles').appendChild(t); });
      if (!sb.units.length) row.querySelector('.g-tiles').appendChild(h('<span class="small g-tnone">Units to come</span>'));
      m.appendChild(row);
    });
    m.appendChild(h('<div class="g-legend" aria-hidden="true"><span><i class="g-tile solid"></i>Solid</span><span><i class="g-tile thin"></i>Thin</span><span><i class="g-tile current"></i>Now</span><span><i class="g-tile ahead"></i>Ahead</span></div>'));
    const fold = foldDetails('course', c.empty ? 'Units to come' : U.esc(c.all.length + ' units'), 'g-lib-fold g-course-fold');
    fold.appendChild(m);
    s.appendChild(fold);
    return s;
  }
  function subjectSheet(sb) {
    ui.sheet({ title: sb.name, kicker: sb.units.length + (sb.units.length === 1 ? ' unit' : ' units'), render(api) {
      const b = api.body;
      if (sb.question) set(b.appendChild(h('<div class="serif-h g-squest"></div>')), null, sb.question);
      const card = h('<div class="card"></div>');
      sb.units.forEach(u => {
        const r = h('<div class="row tap g-urow"><span class="g-tile ' + u.st + '"><span>' + U.roman(u.n) + '</span></span><span class="tx"><b></b><small></small></span>' + ui.icon('chev', 'chev ico') + '</div>');
        set(r, 'b', u.title); set(r, 'small', ST_NAME[u.st] + (isDate(u.date) ? ' · ' + U.fmtDateShort(u.date) : ''));
        r.onclick = () => unitSheet(u); card.appendChild(r);
      });
      if (!sb.units.length) card.appendChild(h('<p class="empty" style="padding:16px">Cassius hasn’t laid out these units yet.</p>'));
      b.appendChild(card);
    } });
  }
  /* a unit, whole: Cassius's mark, what it covered, and everything you wrote for it */
  function unitSheet(u) {
    const g = G();
    ui.sheet({ title: u.title, kicker: u.subject.name + ' ' + U.roman(u.n) + ' · ' + ST_NAME[u.st], render(api) {
      const b = api.body;
      const mk = h('<div class="card pad g-mark ' + u.st + '"><div class="g-mrow"><span class="g-tile ' + u.st + ' big"><span>' + U.roman(u.n) + '</span></span><span class="tx"><span class="tag"></span><span class="g-msay"></span></span></div></div>');
      set(mk, '.tag', 'Cassius’s mark · ' + ST_NAME[u.st] + (isDate(u.date) && u.st !== 'ahead' ? ' · ' + U.fmtDateShort(u.date) : ''));
      set(mk, '.g-msay', u.mark || ST_SAY[u.st]);
      b.appendChild(mk);
      const un = noteFor('unit:' + u.id); if (un) b.appendChild(noteBox(un, 'Cassius on this unit'));
      // what it covered: his summary, then the sittings that belonged to it
      const sits = arr(g && g.lessons).concat(g && g.lesson ? [g.lesson] : []).filter(l => l && l.unit === u.id && l.title).sort((a, z) => String(a.date).localeCompare(String(z.date)));
      if (u.covered || sits.length) {
        b.appendChild(h('<div class="sh" style="margin-top:16px"><span class="t">What it covered</span></div>'));
        if (u.covered) b.appendChild(h('<div class="g-prose g-cov">' + prose(u.covered) + '</div>'));
        if (sits.length) {
          const card = h('<div class="card" style="margin-top:8px"></div>');
          sits.forEach(l => { const r = h('<div class="row tap"><span class="tx"><b></b><small></small></span>' + ui.icon('chev', 'chev ico') + '</div>'); set(r, 'b', l.title); set(r, 'small', [U.fmtDateShort(l.date), l.form].filter(Boolean).join(' · ') + (asks(l) && answerForLesson(l) ? ' · answered' : '')); r.onclick = () => lessonSheet(l, () => Opus.refresh()); card.appendChild(r); });
          b.appendChild(card);
        }
      } else if (u.st !== 'ahead') b.appendChild(h('<p class="note" style="margin-top:12px">Cassius hasn’t written up what this unit covered yet.</p>'));
      // your writing for it
      const proof = proofOf(u.proof);
      const mine = writing().filter(w => w.unit === u.id && w.kind !== 'reply').concat(proof && proof.unit !== u.id ? [proof] : []).sort((a, z) => z.date.localeCompare(a.date));
      if (u.st !== 'ahead' || mine.length) {
        b.appendChild(h('<div class="sh" style="margin-top:18px"><span class="t">Your writing for it</span></div>'));
        if (u.st !== 'ahead') { const pb = h('<div class="g-pbtns" style="margin-top:6px"></div>'); PIECES.forEach(p => { const x = pieceBtn(u, p); x.onclick = () => { api.close(true); writeUnit(u, p, () => { Opus.refresh(); unitSheet(Object.assign(u, {})); }); }; pb.appendChild(x); }); b.appendChild(pb); }
        mine.forEach(w => {
          const c = h('<div class="g-uw"><div class="g-meta"><span class="tag"></span><span class="small"></span></div><div class="g-mine g-prose"></div></div>');
          set(c, '.tag', (KIND_NAME[w.kind || ''] || 'Writing') + (proof && w === proof ? ' · his proof' : ''));
          set(c, '.small', U.fmtDateShort(w.date) + ' · ' + w.words + ' words');
          c.querySelector('.g-prose').innerHTML = prose(w.text);
          b.appendChild(c);
          const n = noteOnWriting(w); if (n) b.appendChild(noteBox(n, 'Cassius on this'));
        });
      }
      const tl = talkLink('btn quiet', 'Talk it through');
      if (tl) {
        const tb = h('<div class="btns" style="margin-top:18px"></div>');
        tb.appendChild(tl); b.appendChild(tb);
      }
    } });
  }

  /* ---------- Talk: opens the Grok Bot Cassius chat when configured with a valid URL. Otherwise hidden. ---------- */
  function talkCard(g, num) {
    const u = talkUrl();
    if (!u) return null;
    const s = sec(num(), 'Talk');
    const a = h('<a class="card g-talk"><img src="icons/cassius.svg" alt=""><span class="tx"><b>Talk with Cassius</b><small>Opens your chat with him. Questions, pushback, anything that needs a back and forth.</small></span><svg class="g-out" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></a>');
    a.href = u; s.appendChild(a);
    return s;
  }

  /* ---------- The Ledger: Cassius's teaching log, kept honestly, and his monthly letters ---------- */
  const changelog = g => arr(g && g.changelog).filter(x => x && isDate(x.date) && (x.text || x.tried || x.happened || x.changing)).sort((a, b) => b.date.localeCompare(a.date));
  const clRef = x => 'changelog:' + x.date + ':' + (x.kind === 'letter' ? 'letter' : 'entry');
  function changeCard(x) {
    if (x.kind === 'letter') {
      const c = h('<button class="g-letter" type="button"><span class="g-fold" aria-hidden="true"></span><span class="tag"></span><span class="serif-h"></span><span class="small"></span></button>');
      set(c, '.tag', 'His letter · ' + U.MONTHS[U.parseKey(x.date).getMonth()]); set(c, '.serif-h', x.title || 'How the month went');
      set(c, '.small', replyTo(clRef(x)) ? 'Tap to unfold · you wrote back' : 'Tap to unfold');
      c.onclick = () => ui.sheet({ title: x.title || 'A letter', kicker: 'From Cassius · ' + U.fmtDateShort(x.date), render(api) { api.body.appendChild(h('<div class="g-prose g-paper">' + prose(x.text || '') + '</div>')); api.body.appendChild(replyBox(clRef(x), x.title || x.text)); } });
      return c;
    }
    const c = h('<div class="card pad g-log"><div class="g-meta"><span class="tag"></span></div></div>');
    set(c, '.tag', 'Teaching log · ' + ago(x.date));
    if (x.title) set(c.appendChild(h('<div class="serif-h"></div>')), null, x.title);
    [['tried', 'I tried'], ['happened', 'What happened'], ['changing', 'What I’m changing']].forEach(([k, lab]) => {
      if (!x[k]) return; const r = h('<div class="g-lrow"><span class="tag"></span><div class="g-prose"></div></div>'); set(r, '.tag', lab); r.querySelector('.g-prose').innerHTML = prose(x[k]); c.appendChild(r);
    });
    if (x.text) c.appendChild(h('<div class="g-prose g-ltext">' + prose(x.text) + '</div>'));
    c.appendChild(replyBox(clRef(x), x.title || x.changing || x.text));
    return c;
  }
  function changedCard(g, num) {
    const list = changelog(g);
    if (!list.length) { const e = sec(num(), 'The Ledger'); e.appendChild(h('<div class="card pad g-wait"><p class="small">Cassius’s teaching log and his monthly letters land here: what he tried with you, what happened, and what he’s changing. Nothing written yet.</p></div>')); return e; }
    const s = sec(num(), 'The Ledger', list.length > 3 ? '<button class="c" type="button">All</button>' : '');
    const more = s.querySelector('button.c'); if (more) more.onclick = () => ui.sheet({ title: 'The Ledger', kicker: 'Cassius’s teaching log · ' + list.length, render(api) { list.forEach(x => { const c = changeCard(x); c.style.marginBottom = '10px'; api.body.appendChild(c); }); } });
    const fold = foldDetails('ledger', U.esc((list[0].title || (list[0].kind === 'letter' ? 'His letter' : 'Teaching log')) + ' · ' + ago(list[0].date)), 'g-lib-fold g-ledger-fold');
    list.slice(0, 3).forEach(x => fold.appendChild(changeCard(x)));
    s.appendChild(fold);
    return s;
  }

  /* ---------- the Scroll: warm roller-free parchment with Cold → Piece → Teach-back ---------- */
  function coldPieceTeach(g) {
    const cu = (courseOf(g) || {}).cur;
    const ws = writing().slice().sort((a, b) => a.date.localeCompare(b.date));
    const cold = cu
      ? (ws.find(w => w.unit === cu.id && (w.kind === 'lesson' || !w.kind)) || null)
      : (ws.find(w => w.kind === 'lesson' || !w.kind) || null);
    const piece = cu ? pieceOf(cu, 'piece') : (ws.filter(w => w.kind === 'piece').pop() || null);
    const teach = cu ? pieceOf(cu, 'teachback') : (ws.filter(w => w.kind === 'teachback').pop() || null);
    return { unit: cu, cold, piece, teach };
  }
  function scrollCard(g, num) {
    const ws = writing();
    const byDay = {}; ws.forEach(w => { byDay[w.date] = (byDay[w.date] || 0) + (w.words || words(w.text)); });
    const days = Object.keys(byDay).sort();
    const gilded = arr(g && g.gilded).filter(x => x && x.text && isDate(x.date));
    const s = sec(num(), 'The Scroll', ws.length ? '<button class="c" type="button">All writing</button>' : '');
    const ab = s.querySelector('button.c'); if (ab) ab.onclick = allWriting;
    const cmp = coldPieceTeach(g);
    const pane = (label, w, hint) => {
      const el = h('<button class="g-cpane' + (w ? ' has' : '') + '" type="button"><span class="tag">' + U.esc(label) + '</span><span class="g-ctext"></span><span class="small"></span></button>');
      if (w) {
        set(el, '.g-ctext', String(w.text || '').replace(/\s+/g, ' ').trim());
        set(el, '.small', U.fmtDateShort(w.date));
        el.onclick = () => writingSheet(w);
      } else {
        set(el, '.g-ctext', hint);
        el.disabled = true;
      }
      return el;
    };
    const c = h('<div class="card pad g-scrollc"><div class="g-parch"><div class="g-cmp"></div><div class="g-scroll" data-noswipe><div class="g-paper2"></div></div></div><div class="btns g-sbtns"></div></div>');
    const cmpBox = c.querySelector('.g-cmp');
    cmpBox.appendChild(pane('Cold answer', cmp.cold, 'Before you study it.'));
    cmpBox.appendChild(pane('The piece', cmp.piece, 'Your own words at the end.'));
    cmpBox.appendChild(pane('Teach-back', cmp.teach, 'Explained from memory.'));
    const paper = c.querySelector('.g-paper2');
    if (!days.length) paper.appendChild(h('<span class="g-blank">Your first words will be the first ink here.</span>'));
    days.forEach(d => {
      const n = byDay[d], age = U.daysBetween(U.parseKey(d), new Date());
      const col = h('<button class="g-col" type="button"><span class="ink"></span></button>');
      col.style.setProperty('--w', Math.round(U.clamp(n / 6, 10, 64)) + 'px');
      col.style.setProperty('--dry', U.clamp(age / 10, 0, 1).toFixed(2));
      col.style.setProperty('--fill', U.clamp(0.3 + n / 300, 0.3, 1).toFixed(2));
      if (age === 0) col.classList.add('wet');
      if (gilded.some(x => x.date === d)) col.appendChild(h('<i class="gold" aria-hidden="true"></i>'));
      col.setAttribute('aria-label', longDay(d) + ': ' + n + ' words');
      col.onclick = () => daySheet(d, g);
      paper.appendChild(col);
    });
    const bt = c.querySelector('.g-sbtns');
    const wb = h('<button class="btn quiet" type="button">Write</button>'); wb.onclick = () => Opus.today.writeSheet(() => Opus.refresh()); bt.appendChild(wb);
    const sc = c.querySelector('.g-scroll');
    requestAnimationFrame(() => { sc.scrollLeft = sc.scrollWidth; });
    const fold = foldDetails('scroll', ws.length ? ws.length + (ws.length === 1 ? ' piece' : ' pieces') + ' · ' + U.sum(ws.map(w => w.words || 0)).toLocaleString() + ' words' : 'Your writing', 'g-lib-fold g-scroll-fold');
    fold.appendChild(c);
    s.appendChild(fold);
    return s;
  }
  function daySheet(d, g) {
    const ws = writing().filter(w => w.date === d), gl = arr(g && g.gilded).filter(x => x.date === d);
    ui.sheet({ title: longDay(d), kicker: ws.length + (ws.length === 1 ? ' piece' : ' pieces'), render(api) {
      const b = api.body;
      gl.forEach(x => b.appendChild(take('Gilded · the sentence Cassius quoted back', x.text, 'g-gild')));
      const card = h('<div class="card m-mt10"></div>');
      ws.forEach(w => { const r = h('<div class="row tap"><span class="tx"><b></b><small></small></span>' + ui.icon('chev', 'chev ico') + '</div>'); set(r, 'b', w.prompt || 'Free writing'); set(r, 'small', (KIND_NAME[w.kind || ''] || 'Writing') + ' · ' + U.fmtDateShort(w.date)); r.onclick = () => writingSheet(w); card.appendChild(r); });
      b.appendChild(card);
    } });
  }

  /* ---------- the Library: the foundation book and the novel, four shelves, honest verdicts ---------- */
  const SHELF = { foundation: 'Foundation', workbench: 'Workbench', tribunal: 'The Tribunal shelf', fire: 'The fire' };
  const SHELF_NOTE = { foundation: 'Read slowly, with Cassius', workbench: 'Tools. Take what works', tribunal: 'Claims to put on trial', fire: 'For the love of it' };
  function bookSheet(bk) {
    const pg = pageOf(bk.id);
    ui.sheet({ title: bk.title, kicker: [bk.author, SHELF[bk.shelf]].filter(Boolean).join(' · ') || 'Reading', render(api) {
      const b = api.body;
      if (bk.verdict) { const v = take('Cassius’s verdict', bk.verdict); v.style.marginTop = '0'; b.appendChild(v); }
      if (bk.why) set(b.appendChild(h('<p class="note" style="margin:10px 0 4px"></p>')), null, bk.why);
      const n = noteFor('book:' + bk.id); if (n) b.appendChild(noteBox(n, 'Cassius on this book'));
      const f = h('<div class="field" style="margin-top:14px"><label>Page you’re on</label></div>'); b.appendChild(f);
      const st = ui.stepper({ label: 'Page', value: pg ? pg.page : null, placeholder: '0', unit: bk.pages ? 'of ' + bk.pages : 'pages', step: (v, dir) => Math.max(0, (v || 0) + dir * 10) });
      f.appendChild(st.el);
      const btns = h('<div class="btns" style="margin-top:12px"><button class="btn quiet" type="button">' + (pg && pg.done ? 'Not finished' : 'Finished it') + '</button><button class="btn" type="button">Save page</button></div>');
      const [fin, sv] = btns.children;
      const put = (page, done) => {
        const nowAt = new Date().toISOString();
        const rec = { id: bk.id, page: page == null ? null : Math.round(page), date: today(), at: nowAt };
        // Keep the reading history recorded in Pursuits.
        const latest = pageOf(bk.id);
        if (latest) {
          for (const k of ['sessions', 'avgPages', 'title', 'author', 'totalPages', 'startPage'])
            if (latest[k] !== undefined) rec[k] = latest[k];
          if (latest.startPage !== undefined && !arr(latest.sessions).filter(Boolean).length)
            rec.startPage = rec.page == null ? 0 : rec.page;
        }
        if (done) {
          rec.done = true;
          rec.doneDate = (pg && pg.done) ? (pg.doneDate || pg.date || today()) : today();
          if (pg && pg.done) { if (pg.doneAt) rec.doneAt = pg.doneAt; }
          else rec.doneAt = nowAt;
        }
        Store.data.reading = arr(Store.data.reading).filter(r => r.id !== bk.id).concat([rec]); Store.save(); api.close(); Opus.refresh();
      };
      sv.onclick = () => { const v = st.get(); put(bk.pages && v > bk.pages ? bk.pages : v, false); ui.toast('Page saved'); };
      fin.onclick = () => { if (pg && pg.done) { put(st.get(), false); return; } put(bk.pages || st.get(), true); ui.toast('Finished. Tell Cassius what stayed with you.'); };
      b.appendChild(btns);
      // a line that struck you goes in the Commonplace
      const f2 = h('<div class="field" style="margin-top:22px"><label>A line that struck you</label></div>'); b.appendChild(f2);
      const ta = h('<textarea class="input" style="min-height:84px;font-family:var(--serif);font-size:18px" placeholder="Copy it exactly."></textarea>'); f2.appendChild(ta);
      const kb = h('<button class="btn ghost" type="button" style="margin-top:8px">Keep it in your Commonplace</button>');
      kb.onclick = () => { const t = ta.value.trim(); if (!t) { ta.focus(); return; } const p = st.get(); Store.data.kept = kept().concat([{ id: 'line:' + Date.now().toString(36), date: today(), text: t, from: bk.title + (bk.author ? ', ' + bk.author : '') + (p ? ', p. ' + p : ''), at: new Date().toISOString() }]); Store.save(); ta.value = ''; ui.buzz(10); ui.toast('Kept.'); };
      f2.appendChild(kb);
    } });
  }
  function libraryCard(g, num) {
    const books = arr(g && g.reading).filter(b => b && b.title);
    if (!books.length) return null;
    const isDone = b => b.status === 'done' || !!(pageOf(b.id) || {}).done;
    const now = books.filter(b => b.status === 'reading' && !isDone(b));
    // always one book with Cassius beside the novel: if none is open yet, the season's book (or the next one) waits here
    if (!now.some(b => b.shelf !== 'fire')) { const sb = (g.season && books.find(b => b.id === g.season.book && !isDone(b))) || books.find(b => b.status === 'next' && b.shelf !== 'fire'); if (sb) now.push(sb); }
    now.sort((a, b) => (a.shelf === 'fire') - (b.shelf === 'fire'));
    const s = sec(num(), 'The Library', '<button class="c" type="button">Shelves</button>');
    s.querySelector('button.c').onclick = () => shelvesSheet(books, isDone);
    const active = now.length ? now : books.filter(b => b.status === 'next').slice(0, 2);
    const kpCount = kept().length;
    const sumTxt = active.length + ' reading' + (kpCount ? ' · Commonplace (' + kpCount + ')' : ' · Commonplace');
    const fold = foldDetails('library', U.esc(sumTxt), 'g-lib-fold');
    fold.appendChild(h('<div class="card"></div>'));
    const c = fold.querySelector('.card');
    (now.length ? now : books.filter(b => b.status === 'next').slice(0, 2)).forEach(b => {
      const sbk = g.season && g.season.book === b.id;
      const pg = pageOf(b.id), page = pg && pg.page != null ? pg.page : null, pct = page != null && b.pages ? U.clamp(page / b.pages, 0, 1) : null;
      const r = h('<div class="row tap g-book"><span class="g-spine" aria-hidden="true"></span><span class="tx"><span class="tag"></span><b></b><small></small>' +
        (pct != null ? '<span class="g-prog"><span class="bar"><i style="width:' + (pct * 100).toFixed(1) + '%"></i></span><span class="small num">' + Math.round(pct * 100) + '%</span></span>' : '') + '</span>' + ui.icon('chev', 'chev ico') + '</div>');
      r.querySelector('.g-spine').dataset.shelf = b.shelf || '';
      set(r, '.tag', b.shelf === 'fire' ? 'For the love of it' : b.status === 'reading' ? 'With Cassius' : sbk && g.season.start > today() ? 'With Cassius from ' + U.fmtDateShort(g.season.start) : 'Next');
      set(r, 'b', b.title);
      set(r, 'small', [b.author, page != null ? 'page ' + page + (b.pages ? ' of ' + b.pages : '') : sbk && g.season.bookPart ? g.season.bookPart : b.status === 'reading' ? 'tap to log your page' : null].filter(Boolean).join(' · '));
      r.onclick = () => bookSheet(b); c.appendChild(r);
    });
    const kp = kept().length;
    const cp = h('<div class="row tap"><span class="g-spine cp" aria-hidden="true"></span><span class="tx"><b>Commonplace</b><small></small></span>' + ui.icon('chev', 'chev ico') + '</div>');
    set(cp, 'small', kp ? kp + (kp === 1 ? ' line that landed' : ' lines that landed') : 'Lines that strike you, kept');
    cp.onclick = commonplace; c.appendChild(cp);
    s.appendChild(fold);
    return s;
  }
  function shelvesSheet(books, isDone) {
    ui.sheet({ title: 'Your shelves', kicker: books.length + ' books, judged honestly', render(api) {
      ['foundation', 'workbench', 'tribunal', 'fire', ''].forEach(k => {
        const list = books.filter(b => (b.shelf || '') === k); if (!list.length) return;
        const sh = h('<div class="sh" style="margin-top:14px"><span class="t"></span><span class="c"></span></div>'); set(sh, '.t', SHELF[k] || 'Other'); set(sh, '.c', SHELF_NOTE[k] || ''); api.body.appendChild(sh);
        const c = h('<div class="card"></div>');
        list.forEach(b => { const r = h('<div class="row tap' + (isDone(b) ? ' g-done' : '') + '"><span class="tx"><b></b><small></small></span><span class="tm small"></span></div>'); set(r, 'b', b.title); set(r, 'small', b.verdict || b.author || ''); set(r, '.tm', isDone(b) ? 'read' : b.status === 'reading' ? 'now' : b.status === 'next' ? 'next' : ''); r.onclick = () => bookSheet(b); c.appendChild(r); });
        api.body.appendChild(c);
      });
    } });
  }


  /* ---------- 1.55.0: sticky jump row. Lists only the sections on the page, by their existing names ---------- */
  function jumpRow(v, g) {
    const items = [];
    [...v.children].forEach(el => {
      if (el.classList.contains('g-lamp')) items.push({ el, name: 'The Lamp', fresh: false });
      else if (el.classList.contains('sec')) {
        const t = el.querySelector(':scope > .sh .t');
        if (!t) return;
        const name = t.textContent;
        let fresh = false;
        if (name === 'The sitting') {
          const l = g && g.lesson;
          fresh = !!(l && l.title && asks(l) && !answerForLesson(l));
        } else if (name === 'From Cassius') fresh = !!el.querySelector('.g-unread');
        items.push({ el, name, fresh });
      }
    });
    if (items.length < 2) return null;
    const nav = h('<nav class="g-jump" data-noswipe aria-label="Growth sections"><div class="g-jump-in"></div></nav>');
    const box = nav.firstElementChild;
    items.forEach(it => {
      const b = h('<button class="g-jumpb" type="button"><span></span>' + (it.fresh ? '<i class="g-jumpdot" aria-label="New"></i>' : '') + '</button>');
      b.querySelector('span').textContent = it.name;
      b.onclick = () => {
        const top = it.el.getBoundingClientRect().top + window.scrollY - nav.offsetHeight - 6;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      };
      it.btn = b;
      box.appendChild(b);
    });
    const mark = () => {
      if (!nav.isConnected) { window.removeEventListener('scroll', mark); return; }
      const line = nav.getBoundingClientRect().bottom + 12;
      let cur = items[0];
      items.forEach(it => { if (it.el.getBoundingClientRect().top <= line) cur = it; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = items[items.length - 1];
      items.forEach(it => { const on = it === cur; it.btn.classList.toggle('on', on); if (on) it.btn.setAttribute('aria-current', 'true'); else it.btn.removeAttribute('aria-current'); });
      const bb = cur.btn, bl = bb.offsetLeft, br = bl + bb.offsetWidth;
      if (bl < box.scrollLeft) box.scrollLeft = bl - 8; else if (br > box.scrollLeft + box.clientWidth) box.scrollLeft = br - box.clientWidth + 8;
    };
    window.addEventListener('scroll', mark, { passive: true });
    setTimeout(mark, 0);
    return nav;
  }

  /* ---------- Cassius himself: his portrait in the corner, and the pieces of his story he's told you ---------- */
  function cassiusSheet() {
    const told = notes().filter(n => n.kind === 'story').sort((a, b) => a.date.localeCompare(b.date));
    ui.sheet({ title: 'Cassius', kicker: 'Your teacher', render(api) {
      const b = api.body;
      b.appendChild(h('<img class="g-medal-big" src="icons/cassius.svg" alt="Cassius, drawn as a profile on an old coin">'));
      b.appendChild(h('<p class="lede" style="margin:6px 0 16px">An old man with a Roman name and a Greek education. He tells his story slowly.</p>'));
      if (!told.length) { b.appendChild(h('<p class="empty">He hasn’t told you anything about himself yet. When he does, it collects here.</p>')); return; }
      b.appendChild(h('<div class="sh"><span class="t">What he’s told you</span></div>'));
      told.forEach(n => { const c = h('<div class="g-take"><div class="tag"></div><div class="g-prose"></div></div>'); set(c, '.tag', U.fmtDateShort(n.date)); c.querySelector('.g-prose').innerHTML = prose(n.text); b.appendChild(c); });
    } });
  }

  /* ---------- Growth pause & restart guard (folded from v3.js) ---------- */
  let peek = false;
  const day3 = d => U.DAY_NAMES[d.getDay()].slice(0, 3) + ' ' + U.fmtDateShort(d);
  function growthPaused() { return Plan.growthPaused ? Plan.growthPaused() : null; }
  function restartGrowth() {
    const m = Plan.p.mind = Plan.p.mind || {};
    const was = m.paused; delete m.paused; m.restart = U.key(); Store.save(); ui.buzz(12);
    ui.toast('Growth is back on, from the beginning', { label: 'Undo', run: () => { m.paused = was; delete m.restart; Store.save(); Opus.refresh(); } });
    Opus.refresh();
  }
  function pauseCard() {
    const p = growthPaused();
    const el = h('<div class="card pad v3-pause"><div class="tag">Paused since ' + U.esc(day3(U.parseKey(p))) + '</div><div class="v3-h">Growth is resting.</div><p class="v3-p">No lessons and no nightly writing reminder until you’re ready. When you start again, Cassius goes back to the beginning.</p><button class="btn block" type="button">Start again from the beginning</button><button class="link v3-peek" type="button">Look around anyway</button></div>');
    el.querySelector('.btn').onclick = restartGrowth;
    el.querySelector('.v3-peek').onclick = () => { peek = true; Opus.refresh(); };
    return el;
  }

  function render(v) {
    if (growthPaused() && !peek) {
      v.appendChild(ui.tabHeader({ eyebrow: 'Paused', title: 'Growth' }));
      v.appendChild(pauseCard());
      return;
    }
    const m = (Plan.p && Plan.p.mind) || {}, rs = typeof m.restart === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.restart) ? m.restart : null;
    const ld = (Store.data.growth && Store.data.growth.lesson && Store.data.growth.lesson.date) || '';
    if (restartPending(m, ld) && !peek) {
      v.appendChild(ui.tabHeader({ eyebrow: 'Restarting', title: 'Growth' }));
      const card = h('<div class="card pad v3-pause"><div class="tag">Starting from the beginning · ' + U.esc(day3(U.parseKey(rs))) + '</div><div class="v3-h">Cassius is preparing your first sitting.</div><p class="v3-p">Your earlier writing stays saved in history. Nothing from before the pause is owed.</p><button class="link v3-peek" type="button">Look at earlier work</button></div>');
      card.querySelector('.v3-peek').onclick = () => { peek = true; Opus.refresh(); };
      v.appendChild(card);
      return;
    }
    peek = false;
    const g = G(), d = new Date();
    if (Store.data.growth && Store.data.growth.updated && Store.data.settings.growthSeen !== Store.data.growth.updated) { Store.data.settings.growthSeen = Store.data.growth.updated; Store.save(); setTimeout(() => Opus.renderBar(), 0); }
    // notes you haven't seen yet carry a gold dot this time; after that they're read
    const seen = new Set(arr(Store.data.settings.notesSeen)), all = notes();
    const fresh = Store.data.growth ? all.map(noteKey).filter(k => !seen.has(k)) : [];
    fresh.forEach(k => unread.add(k));
    if (fresh.length) { Store.data.settings.notesSeen = all.map(noteKey).slice(-80); Store.save(); }
    let n = 0; const num = () => U.roman(++n);
    const cu = (courseOf(g) || {}).cur, where = cu ? cu.subject.name + ' ' + U.roman(cu.n) : 'with Cassius';
    const medal = h('<button class="g-medal" type="button" aria-label="Cassius"><img src="icons/cassius.svg" alt=""></button>');
    medal.onclick = cassiusSheet;
    const top = ui.tabHeader({ eyebrow: U.DAY_NAMES[d.getDay()] + ' · ' + where, title: 'Growth', actions: [medal] });
    v.appendChild(top);
    // 1.55.0: The sitting comes first, above The Lamp
    v.appendChild(sitting(g, num()));
    v.appendChild(lamp(g));
    // the parts in use, in order. The Season, Seal (but while it's live), Map, Glimpses, Portrait, creed and Made are kept in the file, not shown
    [fromCassius(g, num), getToKnowCard(g, num), courseCard(g, num), talkCard(g, num, v), scrollCard(g, num), changedCard(g, num), libraryCard(g, num)].forEach(x => { if (x) v.appendChild(x); });
    const jump = jumpRow(v, g);
    if (jump) v.insertBefore(jump, v.querySelector(':scope > .sec') || null);
    watchScroll();

    const foot = h('<div class="g-foot"><div class="rule"></div><p class="small"></p></div>');
    const up = g && g.updated ? new Date(g.updated) : null;
    set(foot, 'p', !Store.data.growth && g ? 'This is an example page. Cassius fills in yours.' :
      up && !isNaN(up) ? 'Cassius last wrote here ' + (U.key(up) === U.key() ? 'today' : ago(U.key(up))) + ', ' + U.fmtTimeAP(U.pad(up.getHours()) + ':' + U.pad(up.getMinutes())) + '.' :
      'Cassius hasn’t written here yet.');
    v.appendChild(foot);
  }

  /* first open of 1.46 while still away: Growth was paused on Nov 30 at your word, so say so in the plan (Cassius reads it) */
  if (Opus.onBoot) Opus.onBoot(() => {
    try {
      const s = Store.data.settings;
      if (s.pause146) return; s.pause146 = true;
      const m = Plan.p.mind = Plan.p.mind || {}, la = Plan.lastActive ? Plan.lastActive() : null;
      const set = !m.paused && !m.restart && la && la <= '2026-12-01' && (Plan.p.name || '') !== 'Example plan';
      if (set) m.paused = '2026-11-30';
      Store.save();
      if (set) setTimeout(() => Opus.refresh(), 0);
    } catch (e) { console.warn('opus: pause146', e); }
  });

  Opus.growth = {
    prompts, todayPrompt, promptUnit, currentUnit, resolvePrompts, restartPending, prose, growthPaused, restartGrowth,
    // exposed for tests
    _: { foldIsOpen, scrollToKeep, FOLD_KEYS, answerTo, answerForLesson, noteOnWriting, noteFor, proofOf, saveWriting, resolvePrompts, courseState, readOnly, effectivePendingTurn, replyOwed, restartPending, coldPieceTeach, validateTalkUrl, talkUrl, talkLink, talkCard, pendingGetToKnow, getToKnowCard }
  };
  Opus.tab({ id: 'growth', title: 'Growth', icon: 'laurel', render,
    badge: () => !!(Store.data.growth && Store.data.growth.updated && Store.data.settings.growthSeen !== Store.data.growth.updated) });
})();
