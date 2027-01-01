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
    const rec = {
      id: p.id,
      title: input.title || p.title || undefined,
      author: input.author || p.author || undefined,
      page: nextPage,
      totalPages: input.totalPages || p.totalPages || undefined,
      chapter: input.chapter != null ? (String(input.chapter).trim() || undefined) : p.chapter,
      done: input.done != null ? !!input.done : !!p.done,
      date: input.date || today(),
      sessions: capped,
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
    const detail = rec.done
      ? bk.title + ' · finished'
      : deltaPages > 0
        ? bk.title + ' · +' + deltaPages + ' pages (p. ' + rec.page + ')'
        : bk.title + (rec.chapter ? ' · ' + rec.chapter : ' · p. ' + rec.page);
    if (ui.complete) ui.complete({ kind: 'reading', label: rec.done ? 'Book finished' : 'Reading logged', detail, chime: !!rec.done });
    else ui.toast('Saved');
    return { rec, deltaPages };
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
    const g = G();
    const guide = guideFor(bk, g);
    ui.sheet({
      title: bk.title,
      kicker: [bk.author, bk.q1 ? 'Q1 with Cassius' : bk.source === 'mine' ? 'Your list' : bk.shelf].filter(Boolean).join(' · '),
      render(api) {
        const b = api.body;
        const rec = readingRec(bk.id);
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
          Store.data.kept = arr(Store.data.kept).concat([{ id: 'line:' + Date.now().toString(36), date: today(), text: t, from: bk.title + (bk.author ? ', ' + bk.author : '') + (curPage ? ', p. ' + curPage : '') }]);
          Store.save(); ta.value = '';
          if (ui.complete) ui.complete({ kind: 'reading', label: 'Kept in Commonplace', detail: bk.title });
          else ui.toast('Kept in Commonplace');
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
          if (ui.complete) ui.complete({ kind: 'reading', label: 'Book added', detail: title });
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
          if (ui.complete) ui.complete({ kind: 'hobby', label: hb.name + ' logged', detail: mins + ' min' + (note ? ' · ' + note.slice(0, 48) : '') });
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
          if (ui.complete) ui.complete({ kind: 'hobby', label: 'Hobby added', detail: name });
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
    const shown = books.filter(bk => {
      if (bookFilter === 'all') return true;
      if (bookFilter === 'mine') return bk.source === 'mine';
      if (bookFilter === 'cassius') return bk.source !== 'mine';
      // active: currently reading, Q1 texts, custom books, or anything with logged pages not finished
      const rec = readingRec(bk.id);
      return !isDone(bk) && (bk.status === 'reading' || bk.q1 || bk.source === 'mine' || (rec && rec.page > 0));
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
        const row = h('<div class="row tap pr-book"><span class="tx"><span class="tag">' + U.esc(tag) + '</span><b>' + U.esc(bk.title) + '</b><small>' + U.esc(sub) + '</small>' +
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
    _: { mergeBooks, paceTier, discussionQuestions, recordReadingSession, defaultHobbies, averageSessionPages }
  };
  Opus.tab({ id: 'pursuits', title: 'Pursuits', icon: 'pursuits', render });
})();
