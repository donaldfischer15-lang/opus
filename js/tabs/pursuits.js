/* Pursuits tab (Opus 1.57.0): Reading first (Cassius + owner's books, reading guides, progress & adaptive discussion),
   then Hobbies (extensible cards with what's next, tiny first step, and session logs). */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Store = Opus.store, ui = Opus.ui, h = ui.h;
  const arr = x => (Array.isArray(x) ? x : []);
  const today = () => U.key();
  const G = () => Store.data.growth || ((Opus.plan && Opus.plan.p && Opus.plan.p.name === 'Example plan') || window.OPUS_PREVIEW ? window.OPUS_EXAMPLE_GROWTH : null) || null;

  /* ---------- Reading guides & Q1 defaults ---------- */
  const BUILTIN_GUIDES = {
    'gospel-of-mark': {
      title: 'Gospel of Mark', author: 'New Testament', shelf: 'foundation', status: 'reading', pages: 48,
      watch: ['Notice how fast Mark moves ("immediately") and what Jesus actually does before he explains himself.', 'Watch who recognizes him vs. who misses him (disciples, crowds, outsiders).'],
      chunks: '2–3 chapters per week (Mark 1–2, 3–5, 6–8, 9–10, 11–13, 14–16)'
    },
    'proverbs': {
      title: 'Proverbs', author: 'Old Testament', shelf: 'foundation', status: 'reading', pages: 60,
      watch: ['Look for contrasts: wise vs. fool, hasty vs. steady, words that heal vs. words that cut.', 'Pick one proverb that hits your actual week — skip trying to memorize all of them.'],
      chunks: '1–2 chapters per week alongside Mark'
    },
    'enchiridion': {
      watch: ['Keep the one test in front of you: is this up to me, or not up to me?', 'Notice where Epictetus sounds harsh and ask what fear he is trying to disarm.'],
      chunks: '3–5 short sections at a time (~10 min)'
    },
    'meditations': {
      watch: ['Remember Marcus is writing reminders to himself, not a textbook for you.', 'Spot the moments where he catches his own temper, vanity, or laziness.'],
      chunks: '10–15 entries per sitting (~15 min)'
    },
    'on-writing-well': {
      watch: ['Watch Zinsser cut clutter in real examples — then test one sentence of your own the same way.', 'Look for his rules on plain words, unity, and one idea per sentence.'],
      chunks: '1 short chapter (~10–15 pages)'
    },
    'rulebook-for-arguments': {
      watch: ['Spot the conclusion first, then check whether the reasons actually carry it.', 'Notice the difference between a false premise and a true premise that still does not prove the claim.'],
      chunks: '1 chapter or 3–4 rules (~8–12 pages)'
    },
    'happiness-hypothesis': {
      watch: ['Haidt’s rider-and-elephant metaphor for why knowing better does not automatically make you act better.', 'Notice which claims come from solid experiments vs. loose stories.'],
      chunks: 'Half a chapter (~12–18 pages)'
    },
    'demon-haunted-world': {
      watch: ['Sagan’s baloney detection kit: what counts as real evidence vs. wishful thinking.', 'Notice how he stays curious without becoming cynical.'],
      chunks: '1 chapter (~15–20 pages)'
    }
  };

  function q1ExtraBooks(g) {
    const out = [];
    const term = g && g.course && g.course.state && g.course.state.term;
    const sc = g && g.course && g.course.state && g.course.state.scripture;
    const texts = arr(term && term.mainTexts).join(' ') + ' ' + String((sc && sc.title) || '');
    if (/mark/i.test(texts)) out.push(Object.assign({ id: 'gospel-of-mark', source: 'cassius', q1: true }, BUILTIN_GUIDES['gospel-of-mark']));
    if (/proverbs/i.test(texts)) out.push(Object.assign({ id: 'proverbs', source: 'cassius', q1: true }, BUILTIN_GUIDES['proverbs']));
    return out;
  }

  function mergeBooks(g, customBooks) {
    const byId = new Map();
    const q1 = q1ExtraBooks(g);
    q1.forEach(b => byId.set(b.id, b));
    const q1Names = arr(g && g.course && g.course.state && g.course.state.term && g.course.state.term.mainTexts).join(' ').toLowerCase();
    arr(g && g.reading).filter(b => b && b.id && b.title).forEach(b => {
      const isQ1 = q1Names && (q1Names.includes(String(b.title).toLowerCase()) || (b.id && q1Names.includes(b.id.replace(/-/g, ' '))));
      byId.set(b.id, Object.assign({ source: 'cassius', q1: !!isQ1 }, b));
    });
    arr(customBooks).filter(b => b && b.id && b.title).forEach(b => {
      byId.set(b.id, Object.assign({ source: 'mine', shelf: b.shelf || 'mine', status: b.status || 'reading' }, b));
    });
    return Array.from(byId.values());
  }

  function readingRec(id) {
    return arr(Store.data.reading).find(r => r && r.id === id) || null;
  }

  function averageSessionPages(rec) {
    const ss = arr(rec && rec.sessions).map(s => Number(s && s.pages) || 0).filter(n => n > 0);
    if (!ss.length) return null;
    const recent = ss.slice(-5);
    return Math.round(recent.reduce((a, b) => a + b, 0) / recent.length);
  }

  /* Pure helper: pace tier from pages read in this session (or rolling average) */
  function paceTier(pages, done) {
    if (done) return 'deep';
    const n = Number(pages) || 0;
    if (n >= 26) return 'deep';
    if (n >= 11) return 'medium';
    return 'small';
  }

  /* Pure helper: adaptive discussion questions sized to how much he read */
  function discussionQuestions(bk, pages, done) {
    const title = (bk && bk.title) || 'this book';
    const tier = paceTier(pages, done);
    const small = [
      'In this stretch of ' + title + ', what is the one line, move, or idea that actually stuck with you — and why?'
    ];
    const medium = [
      'What is the main point or tension in what you just read in ' + title + ', stated in two plain sentences?',
      'Where does it fit your real week right now — or where do you want to push back on it?'
    ];
    const deep = [
      'If you had two minutes to explain what ' + title + ' is really arguing so far to a friend, what would you say?',
      'What is the strongest claim in this section, and what is the weakest or hardest part to buy?',
      'What is one concrete thing you would do differently — or watch for — because of what you read?'
    ];
    const qs = tier === 'deep' ? deep : tier === 'medium' ? medium : small;
    return { tier, questions: qs };
  }

  /* Pure helper: record a reading session into a reading record, updating page, chapter, sessions & avgPages */
  function recordReadingSession(prev, input) {
    const p = prev ? Object.assign({}, prev) : { id: input.id };
    const prevPage = p.page != null ? Number(p.page) : 0;
    let nextPage = input.page != null ? Math.max(0, Math.round(Number(input.page))) : prevPage;
    if (input.delta != null) nextPage = Math.max(0, prevPage + Math.round(Number(input.delta)));
    if (input.totalPages && nextPage > input.totalPages) nextPage = input.totalPages;
    const deltaPages = input.delta != null ? Math.max(0, Math.round(Number(input.delta))) : Math.max(0, nextPage - prevPage);
    const sessions = arr(p.sessions).slice();
    if (deltaPages > 0 || (input.chapter && input.chapter !== p.chapter) || input.done) {
      sessions.push({
        date: input.date || today(),
        pages: deltaPages,
        fromPage: prevPage,
        toPage: nextPage,
        chapter: input.chapter || p.chapter || null,
        at: input.at || new Date().toISOString()
      });
    }
    const capped = sessions.slice(-40);
    let startPage = p.startPage;
    if (startPage != null) {
      if (sessions.length > 40) startPage = readingRange(sessions[sessions.length - 41]).to;
      else if (!arr(p.sessions).filter(Boolean).length && sessions.length) startPage = prevPage;
    }
    const nowAt = input.at || new Date().toISOString();
    const nextDone = input.done != null ? !!input.done : !!p.done;
    const rec = {
      id: p.id,
      title: input.title || p.title || undefined,
      author: input.author || p.author || undefined,
      page: nextPage,
      totalPages: input.totalPages || p.totalPages || undefined,
      chapter: input.chapter != null ? (String(input.chapter).trim() || undefined) : p.chapter,
      done: nextDone,
      doneDate: nextDone ? (p.done ? (p.doneDate || p.date || undefined) : (input.date || today())) : undefined,
      doneAt: nextDone ? (p.done ? (p.doneAt || undefined) : nowAt) : undefined,
      date: input.date || today(),
      at: nowAt,
      sessions: capped,
      startPage: startPage,
      avgPages: averageSessionPages({ sessions: capped })
    };
    Object.keys(rec).forEach(k => { if (rec[k] === undefined) delete rec[k]; });
    return { rec, deltaPages };
  }

  function saveReadingUpdate(bk, input) {
    const prev = readingRec(bk.id);
    const { rec, deltaPages } = recordReadingSession(prev, Object.assign({
      id: bk.id, title: bk.title, author: bk.author, totalPages: bk.pages || null
    }, input));
    Store.data.reading = arr(Store.data.reading).filter(r => r && r.id !== bk.id).concat([rec]);
    Store.save();
    const msg = rec.done
      ? 'Finished ' + bk.title
      : deltaPages > 0
        ? 'Saved · +' + deltaPages + ' pages (p. ' + rec.page + ')'
        : 'Saved · ' + (rec.chapter || 'p. ' + rec.page);
    ui.buzz(rec.done ? 14 : 10);
    if (rec.done) ui.chime();
    ui.toast(msg);
    return { rec, deltaPages };
  }

  /* ---------- Correcting reading progress ---------- */
  const hasNum = v => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));
  function readingRange(s, previousEnd) {
    s = s || {};
    const pages = Math.max(0, Number(s.pages) || 0);
    if (hasNum(s.toPage)) {
      const to = Number(s.toPage);
      return { from: hasNum(s.fromPage) ? Number(s.fromPage) : Math.max(0, to - pages), to };
    }
    const from = hasNum(s.fromPage) ? Number(s.fromPage) : (previousEnd || 0);
    return { from, to: from + pages };
  }
  function readingPageNumber(v, total) {
    if (!(typeof v === 'number' || (typeof v === 'string' && /^\d+$/.test(v.trim())))) return null;
    const n = Number(v);
    if (!Number.isSafeInteger(n) || n < 0) return null;
    if (total && n > total) return null;
    return n;
  }
  function validReadingDate(d) {
    if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
    const t = new Date(d + 'T00:00:00Z');
    return Number.isFinite(t.getTime()) && t.toISOString().slice(0, 10) === d;
  }
  function finishingSessionIndex(rec) {
    if (!rec || !rec.done) return -1;
    const ss = arr(rec.sessions);
    for (let i = ss.length - 1; i >= 0; i--) {
      if (!ss[i]) continue;
      if (rec.doneAt ? ss[i].at === rec.doneAt : (rec.doneDate && ss[i].date === rec.doneDate)) return i;
    }
    return -1;
  }
  function correctedReadingCopy(prev) {
    const rec = Object.assign({}, prev);
    const ss = arr(prev.sessions);
    // Older finished books can rely on the book's date and timestamp for their finish XP.
    if (prev.done && !prev.doneDate) {
      const last = ss.filter(Boolean).slice(-1)[0];
      const finDate = prev.date || (last && last.date);
      const finAt = prev.doneAt || prev.at || (last && last.at);
      if (finDate) {
        rec.doneDate = finDate;
        if (finAt) rec.doneAt = finAt;
      }
    }
    rec.startPage = hasNum(prev.startPage) ? Number(prev.startPage)
      : ss.length ? readingRange(ss[0]).from : (Number(prev.page) || 0);
    rec.at = new Date().toISOString();
    return rec;
  }
  function clearReadingDone(rec) {
    rec.done = false;
    delete rec.doneDate;
    delete rec.doneAt;
  }
  function correctReadingSession(prev, index, changes, opts) {
    opts = opts || {};
    if (!prev || !Array.isArray(prev.sessions) || !Number.isInteger(index) || !prev.sessions[index])
      throw new Error('This reading session has changed. Open it again.');
    const before = prev.sessions;
    const old = before[index];
    const total = Number(opts.totalPages || prev.totalPages) || 0;
    const oldRange = readingRange(old);
    const sessions = before.slice();
    const deleting = changes == null;
    let changedDate = false;
    if (deleting) sessions.splice(index, 1);
    else {
      if (!validReadingDate(changes.date)) throw new Error('Choose a valid date.');
      if (changes.date > today() && changes.date !== old.date) throw new Error('Choose today or an earlier date.');
      const sameRange = hasNum(changes.fromPage) && hasNum(changes.toPage) &&
        Number(changes.fromPage) === oldRange.from && Number(changes.toPage) === oldRange.to;
      const rangeTotal = sameRange ? 0 : total;
      const from = readingPageNumber(changes.fromPage, rangeTotal);
      const to = readingPageNumber(changes.toPage, rangeTotal);
      if (from == null || to == null)
        throw new Error(total ? 'Enter whole page numbers from 0 to ' + total + '.' : 'Enter whole page numbers, 0 or higher.');
      const wasZero = oldRange.from === oldRange.to;
      if (to < from || (to === from && !wasZero))
        throw new Error('The ending page must be after the starting page. To remove the session, use Delete.');
      if (sameRange && changes.date === old.date) return prev;
      const edited = Object.assign({}, old, { date: changes.date, editedAt: new Date().toISOString() });
      if (!sameRange) {
        edited.fromPage = from;
        edited.toPage = to;
        edited.pages = to - from;
      }
      sessions[index] = edited;
      changedDate = changes.date !== old.date;
    }

    const rec = correctedReadingCopy(prev);
    const finishAt = finishingSessionIndex(prev);
    const finishChanged = finishAt === index;

    if (changedDate) {
      sessions.sort((a, b) => String((a && a.date) || '').localeCompare(String((b && b.date) || '')));
    }
    const remaining = sessions.filter(Boolean);
    let last = null;
    for (let i = sessions.length - 1; i >= 0; i--) if (sessions[i]) { last = sessions[i]; break; }

    if (last) {
      rec.page = readingRange(last, rec.startPage).to;
      rec.date = last.date || rec.date || today();
    } else {
      rec.page = rec.startPage;
      delete rec.date;
    }
    delete rec.chapter;
    for (let i = remaining.length - 1; i >= 0; i--) {
      if (remaining[i].chapter) { rec.chapter = remaining[i].chapter; break; }
    }

    if (prev.done) {
      const lostFinish = deleting && (finishChanged || (finishAt < 0 && index === before.length - 1));
      const movedBack = Number(rec.page) < Number(prev.page || 0);
      const belowEnd = total && rec.page < total && Number(prev.page || 0) >= total;
      if (!last || rec.page === 0 || lostFinish || belowEnd || (finishChanged && movedBack)) clearReadingDone(rec);
      else if (!deleting && finishChanged && changedDate) rec.doneDate = changes.date;
    }
    rec.sessions = sessions;
    rec.avgPages = averageSessionPages(rec);
    if (total) rec.totalPages = total;
    return rec;
  }

  /* Direct correction: moves the bookmark without creating a reading session or awarding XP */
  function setReadingPage(prev, id, value, opts) {
    opts = opts || {};
    const total = Number(opts.totalPages || (prev && prev.totalPages)) || 0;
    const page = readingPageNumber(value, total);
    if (page == null)
      throw new Error(total ? 'Enter a whole page number from 0 to ' + total + '.' : 'Enter a whole page number, 0 or higher.');
    const p = prev || { id };
    const rec = prev ? correctedReadingCopy(p) : { id, at: new Date().toISOString() };
    if (opts.title) rec.title = opts.title;
    if (opts.author) rec.author = opts.author;
    if (total) rec.totalPages = total;
    rec.page = page;
    if (!arr(p.sessions).filter(Boolean).length) rec.startPage = page;
    rec.sessions = arr(p.sessions).slice();
    rec.avgPages = averageSessionPages(rec);
    if (p.done) {
      if (page === 0 || page < Number(p.page || 0) || (total && page < total && Number(p.page || 0) >= total)) clearReadingDone(rec);
    } else rec.done = false;
    if (page === 0) delete rec.chapter;
    return rec;
  }

  function saveReadingCorrection(bk, rec) {
    const list = arr(Store.data.reading);
    const exists = list.some(r => r && r.id === bk.id);
    Store.data.reading = exists ? list.map(r => r && r.id === bk.id ? rec : r) : list.concat([rec]);
    Store.save(true);
  }

  function readingSessionLabel(s) {
    if (!s) return 'Reading session';
    const rg = readingRange(s);
    const pageText = rg.from === rg.to ? 'Page ' + rg.to : 'Pages ' + rg.from + '–' + rg.to;
    return pageText;
  }
  function readingDateLabel(d) {
    return validReadingDate(d) ? U.fmtDateShort(d) + ', ' + d.slice(0, 4) : 'No date';
  }

  function guideFor(bk, g) {
    const bi = BUILTIN_GUIDES[bk.id] || {};
    const watch = arr(bk.watch).length ? arr(bk.watch) : arr(bi.watch).length ? bi.watch : [
      bk.why || bk.verdict || 'Notice the main claim and one idea you can actually test or remember tomorrow.',
      'Mark any sentence that makes you pause — you can save it straight to Commonplace below.'
    ];
    let chunks = bk.chunks || bi.chunks || (bk.pages ? '10–20 pages per sitting (~15–20 min)' : '10–15 pages or 1 short section (~15 min)');
    const weeks = arr(g && g.course && g.course.state && g.course.state.q1Weeks);
    const relWeeks = weeks.filter(w => w && w.reading && new RegExp(bk.id === 'gospel-of-mark' ? 'Mark' : bk.title.split(':')[0].slice(0, 12), 'i').test(w.reading));
    if (relWeeks.length && !bi.chunks) chunks = relWeeks.slice(0, 2).map(w => 'Wk ' + w.week + ': ' + w.reading).join(' · ');
    return { watch, chunks };
  }

  function bookGuideSheet(bk) {
    let panel = null;
    let showAllSessions = false;
    const g = G();
    const guide = guideFor(bk, g);
    const initialReading = JSON.stringify(readingRec(bk.id));
    ui.sheet({
      title: bk.title,
      onClose() {
        if (JSON.stringify(readingRec(bk.id)) !== initialReading) setTimeout(() => Opus.refresh(), 0);
      },
      kicker: [bk.author, bk.q1 ? 'Q1 with Cassius' : bk.source === 'mine' ? 'Your list' : bk.shelf].filter(Boolean).join(' · '),
      render(api) {
        const b = api.body;
        const gNow = G();
        const hints = Opus.growth && Opus.growth.pursuitsHints ? Opus.growth.pursuitsHints(gNow) : { byBookId: {}, orderIds: [] };
        const bkHints = (hints && hints.byBookId && hints.byBookId[bk.id]) || [];
        if (bkHints.length) {
          const hb = h('<div class="pr-chint" role="note"></div>');
          bkHints.forEach(line => { const p = h('<p></p>'); p.textContent = line; hb.appendChild(p); });
          b.appendChild(hb);
        }
        const rec = readingRec(bk.id);
        const bibleBook = Opus.bible && Opus.bible.bookName(bk);
        if (bibleBook) {
          let ref = bibleBook + ' 1';
          const st = gNow && gNow.course && gNow.course.state;
          const candidates = [];
          const day = st && st.today && st.today.date === today() ? st.today : null;
          if (day) ['morning', 'evening'].forEach(k => {
            const ps = day[k] && day[k].passage;
            (Array.isArray(ps) ? ps : ps ? [ps] : []).forEach(x => { if (x && typeof x.ref === 'string') candidates.push(x); });
          });
          if (rec && rec.chapter != null && String(rec.chapter).trim()) candidates.push({ book: bk, ref: String(rec.chapter).trim() });
          if (st && Opus.growth && Opus.growth._ && Opus.growth._.currentWeekInfo) {
            const wi = Opus.growth._.currentWeekInfo(gNow, new Date());
            if (wi && wi.entry && typeof wi.entry.reading === 'string') wi.entry.reading.split(';').forEach(x => candidates.push(x.trim()));
          }
          for (const c of candidates) {
            const parsed = Opus.bible.parse(c);
            if (parsed && parsed.book === bibleBook) { ref = Opus.bible.label(parsed); break; }
          }
          const rb = h('<button type="button" class="g2-pass tap"><span class="tx"><b></b></span><span class="g2-pchev" aria-hidden="true">›</span></button>');
          rb.querySelector('b').textContent = 'Read ' + ref;
          rb.onclick = () => Opus.bible.open(ref);
          b.appendChild(rb);
        }
        const curPage = rec && rec.page != null ? rec.page : 0;
        const curChap = (rec && rec.chapter) || '';
        const avg = averageSessionPages(rec);

        // 1. Where you are (progress + quick +pages)
        const loc = h('<div class="card pad pr-loc"><div class="g-meta"><span class="tag">Where you are</span><span class="small num"></span></div></div>');
        const pct = bk.pages && curPage ? Math.min(100, Math.round((curPage / bk.pages) * 100)) : null;
        loc.querySelector('.small').textContent = [curChap || null, curPage ? 'p. ' + curPage + (bk.pages ? ' / ' + bk.pages : '') : 'Not started', pct != null ? pct + '%' : null].filter(Boolean).join(' · ');
        const qrow = h('<div class="pr-quick"><span class="small">Quick add:</span><button class="chip" type="button" data-d="5">+5p</button><button class="chip" type="button" data-d="10">+10p</button><button class="chip" type="button" data-d="25">+25p</button></div>');
        qrow.querySelectorAll('button').forEach(btn => {
          btn.onclick = () => {
            saveReadingUpdate(bk, { delta: Number(btn.dataset.d), chapter: chapIn.value.trim() || curChap });
            api.rerender();
            Opus.refresh();
          };
        });
        loc.appendChild(qrow);

        const fields = h('<div class="grid2" style="margin-top:10px"><div class="field"><label>Page</label><input class="input num" type="number" inputmode="numeric" min="0" data-pg placeholder="0"></div><div class="field"><label>Chapter / section</label><input class="input" data-ch placeholder="e.g. Ch. 3 or Mark 1–2"></div></div>');
        const pgIn = fields.querySelector('[data-pg]');
        const chapIn = fields.querySelector('[data-ch]');
        pgIn.value = curPage || '';
        chapIn.value = curChap;
        loc.appendChild(fields);

        const actRow = h('<div class="btns" style="margin-top:10px"><button class="btn quiet" type="button" data-fin>' + (rec && rec.done ? 'Mark reading' : 'Finished') + '</button><button class="btn" type="button" data-sv>Log progress</button></div>');
        actRow.querySelector('[data-sv]').onclick = () => {
          const val = pgIn.value === '' ? curPage : Math.max(0, Math.round(Number(pgIn.value) || 0));
          saveReadingUpdate(bk, { page: val, chapter: chapIn.value.trim(), done: false });
          api.rerender();
          Opus.refresh();
        };
        actRow.querySelector('[data-fin]').onclick = () => {
          const val = pgIn.value === '' ? (bk.pages || curPage) : Math.max(0, Math.round(Number(pgIn.value) || 0));
          saveReadingUpdate(bk, { page: val, chapter: chapIn.value.trim(), done: !(rec && rec.done) });
          api.rerender();
          Opus.refresh();
        };
        loc.appendChild(actRow);
        if (avg) loc.appendChild(h('<p class="small" style="margin-top:8px">Recent pace: ~' + avg + ' pages per session (' + arr(rec.sessions).length + ' logged). Saved so Cassius & Jarvis can read it.</p>'));
        else loc.appendChild(h('<p class="small" style="margin-top:8px">Progress saves to your synced logs so Cassius & Jarvis can tailor lessons and reminders.</p>'));
        b.appendChild(loc);

        // Reading history and corrections
        function redrawReading(selector) {
          panel = null;
          api.rerender();
          Opus.refresh();
          const target = selector && b.querySelector(selector);
          if (target) target.scrollIntoView({ block: 'nearest' });
        }
        function openPanel(next) {
          const top = api.body.scrollTop;
          panel = next;
          api.rerender();
          api.body.scrollTop = top;
          const active = b.querySelector('.pr-correct');
          if (active) active.scrollIntoView({ block: 'nearest' });
        }
        function correctionForm(fieldsHtml, saveLabel, onSave) {
          const form = h('<form class="pr-correct" novalidate>' + fieldsHtml + '<p class="pr-error" role="alert" hidden></p><div class="btns"><button class="btn quiet" type="button" data-cancel>Cancel</button><button class="btn" type="submit">' + saveLabel + '</button></div></form>');
          form.querySelector('[data-cancel]').onclick = () => redrawReading();
          form.onsubmit = ev => {
            ev.preventDefault();
            const err = form.querySelector('.pr-error');
            try { onSave(form); }
            catch (e) { err.textContent = e.message || 'Could not save. Try again.'; err.hidden = false; }
          };
          return form;
        }
        function locateSession(index, snapshot) {
          const current = readingRec(bk.id);
          const ss = arr(current && current.sessions);
          if (ss[index] && JSON.stringify(ss[index]) === snapshot) return index;
          const matches = [];
          ss.forEach((s, i) => { if (s && JSON.stringify(s) === snapshot) matches.push(i); });
          if (matches.length === 1) return matches[0];
          throw new Error('This reading session has changed since you opened it. Cancel and open it again.');
        }

        const setRow = h('<div class="pr-setrow"><button class="btn quiet sm" type="button" data-set-page>Set page</button></div>');
        setRow.querySelector('button').onclick = () => openPanel({ type: 'set' });
        if (panel && panel.type === 'set') {
          const total = Number(bk.pages || (rec && rec.totalPages)) || 0;
          const form = correctionForm(
            '<label class="field"><span>Current page</span><input class="input num" type="number" inputmode="numeric" min="0" step="1"' + (total ? ' max="' + total + '"' : '') + ' data-current-page></label>' +
            '<p class="small">Sets where you are without adding a reading session or XP. Use 0 to start over.</p>',
            'Save page',
            f => {
              const current = readingRec(bk.id);
              const next = setReadingPage(current, bk.id, f.querySelector('[data-current-page]').value, { totalPages: bk.pages, title: bk.title, author: bk.author });
              saveReadingCorrection(bk, next);
              redrawReading('.pr-loc');
              ui.toast('Current page set to ' + next.page);
            });
          form.querySelector('[data-current-page]').value = String(curPage || 0);
          setRow.innerHTML = '';
          setRow.appendChild(form);
        }
        loc.appendChild(setRow);

        const history = arr(rec && rec.sessions);
        if (history.some(Boolean)) {
          const hist = h('<div class="card pad pr-history" style="margin-top:12px"><div class="g-meta"><span class="tag">Reading sessions</span><span class="small num">' + history.filter(Boolean).length + '</span></div></div>');
          const indices = history.map((s, i) => i).filter(i => !!history[i]).reverse();
          const shownIndices = showAllSessions ? indices : indices.slice(0, 5);
          if (panel && panel.type === 'edit' && !shownIndices.includes(panel.index) && indices.includes(panel.index)) shownIndices.push(panel.index);
          shownIndices.forEach(index => {
            const s = history[index];
            const snapshot = JSON.stringify(s);
            const count = Math.max(0, Number(s.pages) || 0);
            const row = h('<div class="pr-session"><div class="pr-session-info"><b class="num"></b><small></small></div><div class="pr-session-actions"><button class="btn quiet sm" type="button" data-edit-session>Edit</button><button class="btn danger sm" type="button" data-delete-session>Delete</button></div></div>');
            row.querySelector('b').textContent = readingSessionLabel(s);
            row.querySelector('small').textContent = [readingDateLabel(s.date), count + (count === 1 ? ' page' : ' pages'), s.chapter || null].filter(Boolean).join(' · ');
            const editBtn = row.querySelector('[data-edit-session]');
            const delBtn = row.querySelector('[data-delete-session]');
            editBtn.setAttribute('aria-label', 'Edit ' + readingSessionLabel(s) + ', ' + readingDateLabel(s.date));
            delBtn.setAttribute('aria-label', 'Delete ' + readingSessionLabel(s) + ', ' + readingDateLabel(s.date));
            editBtn.onclick = () => openPanel({ type: 'edit', index, snapshot });
            delBtn.onclick = async () => {
              if (delBtn.disabled) return;
              delBtn.disabled = true;
              try {
                const ok = await ui.ask({
                  title: 'Delete session?',
                  kicker: bk.title,
                  text: readingSessionLabel(s) + ' · ' + readingDateLabel(s.date) + '. Your book progress and pending Reading XP will be recalculated.',
                  yes: 'Delete session', danger: true
                });
                if (!ok) return;
                const current = readingRec(bk.id);
                const atIndex = locateSession(index, snapshot);
                const next = correctReadingSession(current, atIndex, null, { totalPages: bk.pages });
                saveReadingCorrection(bk, next);
                redrawReading(arr(next.sessions).some(Boolean) ? '.pr-history' : '.pr-loc');
                ui.toast('Reading session deleted');
              } catch (e) { ui.toast(e.message || 'Could not delete this session.'); }
              finally { delBtn.disabled = false; }
            };
            hist.appendChild(row);
            if (panel && panel.type === 'edit' && panel.index === index) {
              const editState = panel;
              const original = (() => { try { return JSON.parse(editState.snapshot); } catch (e) { return s; } })();
              const rg = readingRange(original);
              const total = Number(bk.pages || (rec && rec.totalPages)) || 0;
              const max = total ? ' max="' + total + '"' : '';
              const form = correctionForm(
                '<div class="pr-editgrid"><label class="field"><span>From page</span><input class="input num" type="number" inputmode="numeric" min="0" step="1"' + max + ' data-edit-from></label>' +
                '<label class="field"><span>To page</span><input class="input num" type="number" inputmode="numeric" min="0" step="1"' + max + ' data-edit-to></label></div>' +
                '<label class="field"><span>Date</span><input class="input" type="date" max="' + today() + '" data-edit-date></label>' +
                '<p class="small">Your current page follows your latest session. Other sessions keep their page ranges; use Set page to adjust your position directly.</p>',
                'Save changes',
                f => {
                  const atIndex = locateSession(editState.index, editState.snapshot);
                  const current = readingRec(bk.id);
                  const next = correctReadingSession(current, atIndex, {
                    fromPage: f.querySelector('[data-edit-from]').value,
                    toPage: f.querySelector('[data-edit-to]').value,
                    date: f.querySelector('[data-edit-date]').value
                  }, { totalPages: bk.pages });
                  if (next !== current) saveReadingCorrection(bk, next);
                  redrawReading('.pr-history');
                  ui.toast(next === current ? 'No changes' : 'Reading session updated');
                });
              form.querySelector('[data-edit-from]').value = String(rg.from);
              form.querySelector('[data-edit-to]').value = String(rg.to);
              form.querySelector('[data-edit-date]').value = original.date || '';
              hist.appendChild(form);
            }
          });
          if (indices.length > 5) {
            const more = h('<button class="btn quiet sm pr-more" type="button"></button>');
            more.textContent = showAllSessions ? 'Show fewer' : 'Show all ' + indices.length + ' sessions';
            more.onclick = () => { showAllSessions = !showAllSessions; const top = api.body.scrollTop; api.rerender(); api.body.scrollTop = top; };
            hist.appendChild(more);
          }
          b.appendChild(hist);
        }

        // 2. Reading guide
        const gd = h('<div class="card pad pr-guide" style="margin-top:12px"><div class="tag">Reading guide</div><div class="pr-sub">What to watch for</div><ul class="pr-list"></ul><div class="pr-sub">Suggested chunks</div><p class="small"></p></div>');
        guide.watch.forEach(w => { const li = h('<li></li>'); li.textContent = w; gd.querySelector('ul').appendChild(li); });
        gd.querySelector('p').textContent = guide.chunks;
        b.appendChild(gd);

        // 3. Adaptive discussion questions (sized to session / pace)
        const lastSess = arr(rec && rec.sessions).slice(-1)[0];
        const basisPages = (lastSess && lastSess.pages) || avg || 10;
        const dq = discussionQuestions(bk, basisPages, !!(rec && rec.done));
        const tierLabel = dq.tier === 'deep' ? 'Deep session · 3 questions' : dq.tier === 'medium' ? 'Medium session · 2 questions' : 'Quick chunk · 1 question';
        const disc = h('<div class="card pad pr-disc" style="margin-top:12px"><div class="g-meta"><span class="tag">Discussion for Cassius</span><span class="small">' + U.esc(tierLabel) + '</span></div></div>');
        dq.questions.forEach((qText, idx) => {
          const item = h('<div class="pr-q"><p class="pr-qt"></p><button class="btn quiet sm" type="button">Answer for Cassius</button></div>');
          item.querySelector('.pr-qt').textContent = (dq.questions.length > 1 ? (idx + 1) + '. ' : '') + qText;
          item.querySelector('button').onclick = () => {
            const refBody = 'Where you are: ' + [curChap || null, curPage ? 'page ' + curPage : null].filter(Boolean).join(', ') +
              '\n\nWhat to watch for:\n- ' + guide.watch.join('\n- ');
            Opus.today.writeSheet(() => { api.rerender(); Opus.refresh(); }, {
              free: true,
              prompt: qText,
              kind: 'reading',
              on: 'book:' + bk.id,
              title: bk.title,
              kicker: 'Reading discussion · Cassius reads this',
              tag: 'Discussion question',
              reference: { title: bk.title + (curChap ? ' · ' + curChap : ''), form: 'Reading guide', body: refBody },
              saved: 'Saved for Cassius.'
            });
          };
          disc.appendChild(item);
        });
        b.appendChild(disc);

        // 4. Keep a line in Commonplace
        const f2 = h('<div class="field" style="margin-top:16px"><label>A line that struck you</label><textarea class="input" rows="2" placeholder="Copy it to your Commonplace."></textarea><button class="btn ghost sm" type="button" style="margin-top:8px">Keep in Commonplace</button></div>');
        f2.querySelector('button').onclick = () => {
          const ta = f2.querySelector('textarea'), t = ta.value.trim();
          if (!t) { ta.focus(); return; }
          Store.data.kept = arr(Store.data.kept).concat([{ id: 'line:' + Date.now().toString(36), date: today(), text: t, from: bk.title + (bk.author ? ', ' + bk.author : '') + (curPage ? ', p. ' + curPage : ''), at: new Date().toISOString() }]);
          Store.save(); ta.value = '';
          ui.buzz(10); ui.toast('Kept in Commonplace');
        };
        b.appendChild(f2);
      }
    });
  }

  function addBookSheet(after) {
    ui.sheet({
      title: 'Add a book', kicker: 'Pursuits · Reading',
      render(api) {
        const b = api.body;
        b.appendChild(h('<div class="field"><label>Title</label><input class="input" id="pb-title" placeholder="e.g. The Demon-Haunted World"></div>'));
        b.appendChild(h('<div class="grid2"><div class="field"><label>Author</label><input class="input" id="pb-author" placeholder="e.g. Carl Sagan"></div><div class="field"><label>Total pages (optional)</label><input class="input num" id="pb-pages" type="number" inputmode="numeric" placeholder="320"></div></div>'));
        b.appendChild(h('<div class="field"><label>What to watch for (optional)</label><textarea class="input" id="pb-watch" rows="2" placeholder="Why you picked it up or what you want out of it."></textarea></div>'));
        const sv = h('<button class="btn block" type="button">Add to my list</button>');
        sv.onclick = () => {
          const title = b.querySelector('#pb-title').value.trim();
          if (!title) { ui.toast('Give the book a title'); return; }
          const author = b.querySelector('#pb-author').value.trim();
          const pages = Number(b.querySelector('#pb-pages').value) || null;
          const watch = b.querySelector('#pb-watch').value.trim();
          const id = 'book-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) + '-' + Date.now().toString(36).slice(-3);
          Store.data.readingBooks = arr(Store.data.readingBooks).concat([{
            id, title, author: author || null, pages, status: 'reading', shelf: 'mine',
            watch: watch ? [watch] : undefined, added: today(), at: new Date().toISOString()
          }]);
          Store.save(); api.close();
          ui.buzz(10); ui.toast('Added ' + title);
          after && after();
        };
        b.appendChild(sv);
      }
    });
  }

  /* ---------- Hobbies (extensible cards) ---------- */
  function defaultHobbies() {
    return [
      {
        id: 'recurve-bow', name: 'Recurve bow', status: 'active',
        next: 'Stance, relaxed bow-hand grip, and a repeatable anchor point (slow form work).',
        firstStep: '5 min dry-form stance & relaxed grip check (never dry-fire).',
        sessions: []
      },
      {
        id: 'cooking', name: 'Cooking', status: 'active',
        next: 'Build a small rotation of money-conscious, great-tasting meals around eggs, beef, chicken and potatoes.',
        firstStep: 'Try one upgrade this week: spinach in morning eggs or onions in taco beef.',
        sessions: []
      },
      {
        id: 'training-cooper', name: 'Training Cooper', status: 'active',
        next: 'Short, upbeat 5-minute sessions with Cooper (7 yrs old) on one cue at a time — focus, loose-leash, or stay.',
        firstStep: '5 minutes with high-value treats on "look at me" and a crisp sit-stay.',
        sessions: []
      },
      {
        id: 'painting', name: 'Painting', status: 'maybe',
        next: 'Landscape painting — holding off for now until you want a starter pad.',
        firstStep: 'Save 2 landscape photos you would actually enjoy painting.',
        sessions: []
      },
      {
        id: 'boxing', name: 'Boxing', status: 'later',
        next: 'Later, once debt is down. Shadowboxing at home is free if the itch hits.',
        firstStep: 'One 3-minute basic footwork and jab round at home.',
        sessions: []
      }
    ];
  }

  const STATUS_LABEL = { active: 'Active', maybe: 'Maybe', later: 'Later' };

  function hobbiesList() {
    const saved = arr(Store.data.pursuits);
    const deleted = (Store.data.deleted && Store.data.deleted.pursuits) || {};
    const byId = new Map();
    defaultHobbies().forEach(x => { if (!deleted[x.id]) byId.set(x.id, x); });
    saved.forEach(x => { if (x && x.id && !deleted[x.id]) byId.set(x.id, x); });
    return Array.from(byId.values());
  }

  function saveHobby(hb) {
    const copy = Object.assign({}, hb, { at: new Date().toISOString() });
    Store.data.pursuits = arr(Store.data.pursuits).filter(x => x && x.id !== copy.id).concat([copy]);
    Store.save();
    return copy;
  }

  function logHobbySessionSheet(hb, after) {
    ui.sheet({
      title: 'Log session', kicker: hb.name,
      render(api) {
        const b = api.body;
        b.appendChild(h('<div class="field"><label>What did you work on?</label><textarea class="input" id="hs-note" rows="3" placeholder="e.g. 15 min grip and anchor work, felt steadier."></textarea></div>'));
        b.appendChild(h('<div class="grid2"><div class="field"><label>Minutes</label><input class="input num" id="hs-min" type="number" inputmode="numeric" value="15" min="1"></div><div class="field"><label>Date</label><input class="input" id="hs-dt" type="date" value="' + today() + '"></div></div>'));
        const sv = h('<button class="btn block" type="button">Save session</button>');
        sv.onclick = () => {
          const note = b.querySelector('#hs-note').value.trim();
          const mins = Math.max(1, Math.round(Number(b.querySelector('#hs-min').value) || 10));
          const dt = b.querySelector('#hs-dt').value || today();
          const sessions = arr(hb.sessions).concat([{ id: U.uid(), date: dt, minutes: mins, note: note || 'Practice session', at: new Date().toISOString() }]).slice(-60);
          saveHobby(Object.assign({}, hb, { sessions }));
          api.close();
          ui.buzz(10); ui.toast('Logged ' + mins + ' min · ' + hb.name);
          after && after();
        };
        b.appendChild(sv);
      }
    });
  }

  function hobbyDetailSheet(hb, after) {
    ui.sheet({
      title: hb.name, kicker: STATUS_LABEL[hb.status] || 'Hobby',
      render(api) {
        const b = api.body;
        const cur = hobbiesList().find(x => x.id === hb.id) || hb;
        b.appendChild(h('<div class="field"><label>Status</label><div class="chips" id="hb-st">' + ['active', 'maybe', 'later'].map(k => '<button class="chip' + (cur.status === k ? ' on' : '') + '" data-k="' + k + '" type="button">' + STATUS_LABEL[k] + '</button>').join('') + '</div></div>'));
        let st = cur.status || 'active';
        b.querySelectorAll('#hb-st .chip').forEach(c => { c.onclick = () => { st = c.dataset.k; b.querySelectorAll('#hb-st .chip').forEach(x => x.classList.toggle('on', x.dataset.k === st)); }; });
        b.appendChild(h('<div class="field"><label>What’s next</label><textarea class="input" id="hb-next" rows="2"></textarea></div>'));
        b.appendChild(h('<div class="field"><label>Tiny first step</label><input class="input" id="hb-step"></div>'));
        b.querySelector('#hb-next').value = cur.next || '';
        b.querySelector('#hb-step').value = cur.firstStep || '';

        const btns = h('<div class="btns"><button class="btn quiet" type="button" data-log>Log session</button><button class="btn" type="button" data-sv>Save changes</button></div>');
        btns.querySelector('[data-log]').onclick = () => logHobbySessionSheet(cur, () => { api.rerender(); after && after(); });
        btns.querySelector('[data-sv]').onclick = () => {
          saveHobby(Object.assign({}, cur, { status: st, next: b.querySelector('#hb-next').value.trim(), firstStep: b.querySelector('#hb-step').value.trim() }));
          ui.toast('Saved');
          api.close(); after && after();
        };
        b.appendChild(btns);

        const sess = arr(cur.sessions).slice().reverse();
        b.appendChild(h('<div class="sh" style="margin-top:18px"><span class="t">Session log</span><span class="c num">' + sess.length + '</span></div>'));
        if (!sess.length) b.appendChild(h('<p class="empty">No sessions logged yet. Start with the tiny first step.</p>'));
        else {
          const card = h('<div class="card"></div>');
          sess.forEach(s => {
            card.appendChild(h('<div class="row"><span class="tx"><b>' + U.esc(s.note || 'Session') + '</b><small>' + U.esc(U.fmtDateShort(s.date)) + '</small></span><span class="tm num">' + (s.minutes ? s.minutes + ' min' : '') + '</span></div>'));
          });
          b.appendChild(card);
        }
      }
    });
  }

  function addHobbySheet(after) {
    ui.sheet({
      title: 'Add a hobby', kicker: 'Pursuits',
      render(api) {
        const b = api.body;
        b.appendChild(h('<div class="field"><label>Name</label><input class="input" id="ah-name" placeholder="e.g. Guitar, woodworking, chess"></div>'));
        b.appendChild(h('<div class="field"><label>What’s next</label><textarea class="input" id="ah-next" rows="2" placeholder="The next skill or milestone."></textarea></div>'));
        b.appendChild(h('<div class="field"><label>Tiny first step</label><input class="input" id="ah-step" placeholder="Something you can do in 5 minutes."></div>'));
        const sv = h('<button class="btn block" type="button">Add hobby</button>');
        sv.onclick = () => {
          const name = b.querySelector('#ah-name').value.trim();
          if (!name) { ui.toast('Give it a name'); return; }
          const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || U.uid();
          saveHobby({ id, name, status: 'active', next: b.querySelector('#ah-next').value.trim(), firstStep: b.querySelector('#ah-step').value.trim(), sessions: [] });
          api.close();
          ui.buzz(10); ui.toast('Added ' + name);
          after && after();
        };
        b.appendChild(sv);
      }
    });
  }

  /* ---------- Tab render ---------- */
  let bookFilter = 'active';
  function render(v) {
    const d = new Date(), g = G();
    v.appendChild(ui.tabHeader({ eyebrow: U.DAY_NAMES[d.getDay()], title: 'Pursuits' }));

    // I. Reading (first)
    const books = mergeBooks(g, Store.data.readingBooks);
    const readSec = h('<div class="sec"><div class="sh"><span class="r">I</span><span class="t">Reading</span><button class="c" type="button">+ Add book</button></div></div>');
    readSec.querySelector('button.c').onclick = () => addBookSheet(() => Opus.refresh());

    const pills = h('<div class="chips pr-filters" data-noswipe>' +
      [['active', 'Active'], ['cassius', 'Cassius'], ['mine', 'My list'], ['all', 'All']].map(([k, lab]) =>
        '<button class="chip' + (bookFilter === k ? ' on' : '') + '" data-f="' + k + '" type="button">' + lab + '</button>'
      ).join('') + '</div>');
    pills.querySelectorAll('.chip').forEach(c => {
      c.onclick = () => { bookFilter = c.dataset.f; Opus.refresh(); };
    });
    readSec.appendChild(pills);

    const isDone = bk => bk.status === 'done' || !!(readingRec(bk.id) || {}).done;
    const hints = Opus.growth && Opus.growth.pursuitsHints ? Opus.growth.pursuitsHints(g) : { byBookId: {}, orderIds: [] };
    const hintOrder = Array.isArray(hints && hints.orderIds) ? hints.orderIds : [];
    const hintMap = (hints && hints.byBookId) || {};
    const assignedSet = new Set(hintOrder);
    const filtered = books.filter(bk => {
      if (bookFilter === 'all') return true;
      if (bookFilter === 'mine') return bk.source === 'mine';
      if (bookFilter === 'cassius') return bk.source !== 'mine';
      // active: assigned today (even if next or finished), currently reading, Q1 texts, custom books, or logged pages not finished
      if (assignedSet.has(bk.id)) return true;
      const rec = readingRec(bk.id);
      return !isDone(bk) && (bk.status === 'reading' || bk.q1 || bk.source === 'mine' || (rec && rec.page > 0));
    });
    const shown = filtered.slice().sort((a, b) => {
      const ia = hintOrder.indexOf(a.id), ib = hintOrder.indexOf(b.id);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return 0;
    });

    const listCard = h('<div class="card"></div>');
    if (!shown.length) {
      listCard.appendChild(h('<p class="empty">' + (bookFilter === 'mine' ? 'Your personal reading list is ready — add your Carl Sagan book or anything else with + Add book.' : 'No books in this view yet. Tap + Add book or switch to All.') + '</p>'));
    } else {
      shown.forEach(bk => {
        const rec = readingRec(bk.id);
        const pg = rec && rec.page != null ? rec.page : null;
        const pct = pg != null && bk.pages ? Math.min(100, Math.round((pg / bk.pages) * 100)) : null;
        const tag = bk.q1 ? 'Q1 · With Cassius' : bk.source === 'mine' ? 'Your list' : bk.shelf === 'fire' ? 'Fiction' : (bk.shelf || 'Reading');
        const sub = [bk.author, rec && rec.chapter ? rec.chapter : null, pg != null ? 'p. ' + pg + (bk.pages ? ' / ' + bk.pages : '') : 'Tap to log where you are'].filter(Boolean).join(' · ');
        const bkHints = hintMap[bk.id] || [];
        const hintHtml = bkHints.length ? bkHints.map(line => '<span class="pr-rhint">' + U.esc(line) + '</span>').join('') : '';
        const row = h('<div class="row tap pr-book"><span class="tx"><span class="tag">' + U.esc(tag) + '</span><b>' + U.esc(bk.title) + '</b>' + hintHtml + '<small>' + U.esc(sub) + '</small>' +
          (pct != null ? '<span class="g-prog"><span class="bar"><i style="width:' + pct + '%"></i></span><span class="small num">' + pct + '%</span></span>' : '') +
          '</span><button class="btn quiet sm pr-plus" type="button" aria-label="Add 10 pages">+10p</button></div>');
        row.querySelector('.pr-plus').onclick = ev => {
          ev.stopPropagation();
          saveReadingUpdate(bk, { delta: 10 });
          Opus.refresh();
        };
        row.onclick = () => bookGuideSheet(bk);
        listCard.appendChild(row);
      });
    }
    readSec.appendChild(listCard);
    v.appendChild(readSec);

    // II. Hobbies
    const hobSec = h('<div class="sec"><div class="sh"><span class="r">II</span><span class="t">Hobbies</span><button class="c" type="button">+ Add hobby</button></div></div>');
    hobSec.querySelector('button.c').onclick = () => addHobbySheet(() => Opus.refresh());
    hobbiesList().forEach(hb => {
      const sess = arr(hb.sessions);
      const last = sess.length ? sess[sess.length - 1] : null;
      const card = h('<div class="card pad tap pr-hobby">' +
        '<div class="g-meta"><span class="tag pr-st ' + U.esc(hb.status || 'active') + '">' + U.esc(STATUS_LABEL[hb.status] || 'Active') + '</span><span class="small num">' + (sess.length ? sess.length + (sess.length === 1 ? ' session' : ' sessions') + (last ? ' · ' + U.fmtDateShort(last.date) : '') : 'No sessions yet') + '</span></div>' +
        '<div class="serif-h" style="font-size:21px;margin-top:4px">' + U.esc(hb.name) + '</div>' +
        (hb.next ? '<p class="pr-line"><b>Next:</b> ' + U.esc(hb.next) + '</p>' : '') +
        (hb.firstStep ? '<p class="pr-line pr-step"><b>Tiny step:</b> ' + U.esc(hb.firstStep) + '</p>' : '') +
        '<div class="pr-hbtns"><button class="btn sm" type="button" data-log>Log session</button><button class="btn quiet sm" type="button" data-open>Details & log</button></div>' +
        '</div>');
      card.querySelector('[data-log]').onclick = ev => { ev.stopPropagation(); logHobbySessionSheet(hb, () => Opus.refresh()); };
      card.querySelector('[data-open]').onclick = ev => { ev.stopPropagation(); hobbyDetailSheet(hb, () => Opus.refresh()); };
      card.onclick = () => hobbyDetailSheet(hb, () => Opus.refresh());
      hobSec.appendChild(card);
    });
    v.appendChild(hobSec);
  }

  Opus.pursuits = {
    bookGuideSheet,
    mergeBooks,
    getBooks: () => mergeBooks(G(), Store.data.readingBooks),
    _: { mergeBooks, paceTier, discussionQuestions, recordReadingSession, defaultHobbies, averageSessionPages, correctReadingSession, setReadingPage }
  };
  Opus.tab({ id: 'pursuits', title: 'Pursuits', icon: 'pursuits', render });
})();
