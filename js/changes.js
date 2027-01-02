/* What changed: when Grok, Cassius or an Opus update changes something, the tab it touches gets a dot and a short
   "What changed" card at the top, in plain words. The dot goes once you've looked; the card stays until "Got it".
   Kept on this phone only (Store.data.changes), never synced. */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util;
  const D = () => Opus.store.data;
  const arr = a => Array.isArray(a) ? a : [];
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const blank = v => v == null || v === '' || (Array.isArray(v) && !v.length);
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const trunc = (s, n) => { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
  const KEEP_DAYS = 30, CARD_DAYS = 7, LINES = 40, SHOW = 6;

  /* ---------- the words ---------- */
  const FIELD = {
    apr: 'rate', minMonthly: 'monthly minimum', minimum: 'minimum', balance: 'balance', amount: 'amount', every: 'how often',
    weightLb: 'weight', born: 'birthday', ageAsOf: 'age as of', takeHome: 'take-home pay', payday: 'payday', cushion: 'cushion before extra debt',
    plannedDebtPerWeek: 'planned debt payment a week', budgetPerWeek: 'weekly food budget', checkInDay: 'money check-in day', checkInTime: 'money check-in time',
    lightsOut: 'lights out', wake: 'wake time', monthDay: 'day of the month', dayOffMidday: 'day-off midday', dayOffEvening: 'day-off evening',
    restSeconds: 'rest', minutes: 'minutes', perWeek: 'per week', kcal: 'calories', protein: 'protein', carbs: 'carbs', fat: 'fat',
    cue: 'cue', sets: 'sets', reps: 'reps', load: 'load', step: 'step', start: 'start', target: 'target', unit: 'unit',
    limit: 'credit limit', highest: 'highest balance', termMonths: 'term in months', opened: 'opened', lastPayment: 'last payment', onTime: 'payment history', lender: 'lender', loans: 'loans', reported: 'reported', asOf: 'as of', netWorth: 'net worth', score: 'score', bureau: 'bureau', band: 'band', rating: 'rating', impact: 'impact',
    phone: 'phone', vet: 'vet', care: 'care', feeding: 'feeding', dose: 'dose', when: 'when', part: 'part of the day', low: 'low', high: 'high'
  };
  const human = k => FIELD[k] || String(k).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').toLowerCase();
  const MONEYISH = /^(amount|balance|minMonthly|minimum|cushion|plannedDebtPerWeek|takeHome|paycheck|low|high|cash|free|limit|highest|netWorth)$/;
  function fmt(v, key, inMoney) {
    if (blank(v)) return 'blank';
    if (typeof v === 'boolean') return v ? 'on' : 'off';
    if (typeof v === 'number') {
      if (key === 'apr') return v + '%';
      if (inMoney && MONEYISH.test(key)) return U.money(v, { cents: !Number.isInteger(v) });
      return v.toLocaleString('en-US');
    }
    if (typeof v === 'string') return /^\d{4}-\d{2}-\d{2}$/.test(v) ? U.fmtDateShort(v) : trunc(v, 48);
    if (Array.isArray(v)) return v.every(x => typeof x !== 'object') ? trunc(v.join(', '), 48) : v.length + (v.length === 1 ? ' item' : ' items');
    return nameOf(v) || 'details';
  }
  function nameOf(o, i, parentKey) {
    if (!isObj(o)) return null;
    const n = o.name || o.title || o.label || (o.text && trunc(o.text, 32));
    if (n) return String(n);
    if (parentKey === 'weeks' && i != null) return 'Week ' + (i + 1);
    if (o.id) return human(o.id);
    return i != null ? cap(human(parentKey || 'item').replace(/s$/, '')) + ' ' + (i + 1) : null;
  }
  const keyOf = o => isObj(o) ? (o.id || o.name || o.title || o.date || null) : null;
  const SKIP = new Set(['updated', 'rev', 'format', 'version', 'at', 'by', 'since']);

  /* deep difference between two plan sections, as plain lines */
  function diff(a, b, names, key, inMoney, out) {
    if (same(a, b) || out.length > LINES * 3) return;
    const ctx = names.slice(-2).join(' · ');
    const lead = ctx ? ctx + ' ' : '';
    if (Array.isArray(a) && Array.isArray(b) && (a.concat(b).some(isObj))) {
      const keyed = a.concat(b).every(x => keyOf(x) != null);
      if (keyed) {
        const ka = new Map(a.map(x => [keyOf(x), x])), kb = new Map(b.map(x => [keyOf(x), x]));
        b.forEach((x, i) => { const k = keyOf(x); if (!ka.has(k)) out.push((ctx ? ctx + ' · ' : '') + 'Added ' + (nameOf(x, i, key) || 'an item')); else diff(ka.get(k), x, names.concat([nameOf(x, i, key) || human(k)]), null, inMoney, out); });
        a.forEach((x, i) => { if (!kb.has(keyOf(x))) out.push((ctx ? ctx + ' · ' : '') + 'Removed ' + (nameOf(x, i, key) || 'an item')); });
      } else {
        const n = Math.max(a.length, b.length);
        for (let i = 0; i < n; i++) {
          if (i >= a.length) out.push((ctx ? ctx + ' · ' : '') + 'Added ' + (nameOf(b[i], i, key) || 'an item'));
          else if (i >= b.length) out.push((ctx ? ctx + ' · ' : '') + 'Removed ' + (nameOf(a[i], i, key) || 'an item'));
          else diff(a[i], b[i], names.concat([nameOf(b[i], i, key) || nameOf(a[i], i, key) || '']).filter(Boolean), null, inMoney, out);
        }
      }
      return;
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      const add = b.filter(x => !a.includes(x)), rem = a.filter(x => !b.includes(x));
      const label = cap(lead + human(key || 'list'));
      if (add.length && !rem.length) out.push(label + ': added ' + fmt(add, key));
      else if (rem.length && !add.length) out.push(label + ': removed ' + fmt(rem, key));
      else out.push(label + ': ' + fmt(a, key) + ' → ' + fmt(b, key));
      return;
    }
    if (isObj(a) && isObj(b)) {
      for (const k of Object.keys(Object.assign({}, a, b))) {
        if (SKIP.has(k)) continue;
        const va = a[k], vb = b[k];
        if (same(va, vb)) continue;
        const nested = (isObj(va) || isObj(vb) || (Array.isArray(va) && va.some(isObj)) || (Array.isArray(vb) && vb.some(isObj)));
        if (nested && !blank(va) && !blank(vb)) {
          const child = isObj(vb) ? (vb.name || vb.title) : null;
          diff(va, vb, Array.isArray(vb) ? names : names.concat([child ? String(child) : human(k)]), k, inMoney, out);
        } else if (isObj(vb) && blank(va)) out.push((ctx ? ctx + ' · ' : '') + 'Added ' + (nameOf(vb, null, k) || human(k)));
        else if (isObj(va) && blank(vb)) out.push((ctx ? ctx + ' · ' : '') + 'Removed ' + (nameOf(va, null, k) || human(k)));
        else leaf(names, k, va, vb, inMoney, out);
      }
      return;
    }
    leaf(names.slice(0, -1), key || names[names.length - 1] || 'value', a, b, inMoney, out);
  }
  function leaf(names, k, va, vb, inMoney, out) {
    const ctx = names.slice(-2).join(' · ');
    const label = cap((ctx ? ctx + ' ' : '') + human(k));
    if (blank(va)) out.push(label + ' set to ' + fmt(vb, k, inMoney));
    else if (blank(vb)) out.push(label + ' cleared');
    else if (typeof va === 'string' && typeof vb === 'string' && (va.length > 48 || vb.length > 48)) out.push(label + ' rewritten');
    else out.push(label + ': ' + fmt(va, k, inMoney) + ' → ' + fmt(vb, k, inMoney));
  }

  /* which tab a part of the plan belongs to */
  function tabOfPlan(top, sub) {
    if (top === 'health') return sub === 'reference' ? 'food' : 'today';
    if (top === 'mind') return 'growth';
    return { schedule: 'today', routine: 'today', review: 'today', profile: 'today', notes: 'today', name: 'today', food: 'food', training: 'train', money: 'money', home: 'home' }[top] || 'today';
  }
  const TOP = { schedule: 'Schedule', routine: 'Daily checklist', review: 'Weekly review', profile: 'Profile', notes: 'Plan notes', name: 'Plan name' };
  function planLines(before, after) {
    const by = {};
    const push = (tab, line) => { (by[tab] = by[tab] || []).push(line); };
    if (!isObj(before) || !isObj(after)) return by;
    for (const top of Object.keys(Object.assign({}, before, after))) {
      if (SKIP.has(top)) continue;
      const a = before[top], b = after[top];
      if (same(a, b)) continue;
      if (isObj(a) && isObj(b) && (top === 'health' || top === 'mind' || top === 'home')) {
        for (const sub of Object.keys(Object.assign({}, a, b))) {
          if (same(a[sub], b[sub])) continue;
          const out = []; diff(a[sub], b[sub], sub === 'pets' ? [] : [cap(human(sub))], sub, false, out);
          out.forEach(l => push(tabOfPlan(top, sub), l));
        }
        continue;
      }
      const out = [];
      diff(a, b, TOP[top] ? [TOP[top]] : [], top, top === 'money' || top === 'food', out);
      out.forEach(l => push(tabOfPlan(top), l));
    }
    return by;
  }

  /* entries Grok added to your logs (the ones that carry "by") */
  const LOGS = [
    ['money.cash', 'money', e => 'Free cash for ' + U.fmtDateShort(e.date) + ': ' + U.money(e.free != null ? e.free : e.cash, { cents: true }), e => e.date],
    ['money.weeks', 'money', e => 'Money week ending ' + U.fmtDateShort(e.weekEnding) + (e.paycheck != null ? ', paycheck ' + U.money(e.paycheck, { cents: true }) : ''), e => e.weekEnding],
    ['money.balances', 'money', e => 'Debt balances as of ' + U.fmtDateShort(e.date), e => e.date],
    ['weights', 'train', e => 'Weigh-in ' + U.fmtDateShort(e.date) + ': ' + e.lb + ' lb', e => e.date],
    ['workouts', 'train', e => 'Workout ' + (e.name || e.workout || '') + ' on ' + U.fmtDateShort(e.date), e => e.id],
    ['eaten', 'food', e => (e.name || 'Food') + ' on ' + U.fmtDateShort(e.date) + (e.skipped ? ' (skipped)' : ''), e => e.id],
    ['labs', 'food', e => 'Blood test from ' + U.fmtDateShort(e.date), e => e.date],
    ['pets', 'home', e => cap(String(e.care || 'care')) + ' for ' + (e.pet || 'a pet') + ' on ' + U.fmtDateShort(e.date), e => e.id],
    ['supps', 'today', e => 'Supplement ' + (e.supp || '') + ' on ' + U.fmtDateShort(e.date), e => e.id],
    ['receipts', 'money', e => (e.store || 'Store') + ' receipt from ' + U.fmtDateShort(e.date) + ': ' + arr(e.items).length + ' items, ' + U.money(e.total, { cents: true }), e => e.id]
  ];
  const getp = (o, p) => p.split('.').reduce((x, k) => x && x[k], o);
  function logLines(before, after) {
    const by = {};
    for (const [p, tab, say, key] of LOGS) {
      const old = new Map(arr(getp(before, p)).map(e => [key(e), e]));
      arr(getp(after, p)).forEach(e => {
        if (!e || !e.by) return;
        const o = old.get(key(e));
        if (o && same(o, e)) return;
        const who = cap(String(e.who || e.by));
        ((by[tab] = by[tab] || {})[who] = by[tab][who] || []).push(say(e) + (o ? ' (updated)' : ''));
      });
    }
    return by;
  }

  /* Cassius's page, said his way */
  function growthLines(a, b) {
    const out = [];
    if (!isObj(a) || !isObj(b)) return out;
    const t = (x, n) => trunc(x || '', n || 60);
    if (!same(a.energy, b.energy) && b.energy && b.energy.text) out.push('The Lamp is lit' + (b.energy.from ? ': ' + t(b.energy.from, 30) : ''));
    if (!same(a.lesson, b.lesson) && b.lesson && b.lesson.title) out.push((a.lesson && a.lesson.date === b.lesson.date ? 'Today’s sitting updated: ' : 'The sitting: ') + t(b.lesson.title));
    if (!same(a.course, b.course) && b.course) {
      const units = c => arr(c && c.subjects).flatMap(x => arr(x && x.units).map((u, i) => ({ s: x.name, n: Number(u && u.n) || i + 1, id: (x && x.id) + '-' + (Number(u && u.n) || i + 1), state: u && u.state, title: u && u.title })));
      const was = {}; units(a.course).forEach(u => { was[u.id] = u.state; });
      const moved = units(b.course).filter(u => u.state && was[u.id] !== u.state && (u.state === 'solid' || u.state === 'thin'));
      if (moved.length) moved.slice(0, 3).forEach(u => out.push(u.s + ' ' + U.roman(u.n) + ' is ' + u.state + (u.title ? ': ' + t(u.title, 30) : '')));
      else if (!a.course || (a.course.current !== b.course.current && b.course.current)) { const u = units(b.course).find(x => x.id === b.course.current); out.push(u ? 'New unit: ' + u.s + ' ' + U.roman(u.n) + (u.title ? ', ' + t(u.title, 30) : '') : 'The Course is laid out'); }
      else out.push('The Course was updated');
    }
    { const o = new Set(arr(a.changelog).map(x => x && x.date + (x.kind || ''))); arr(b.changelog).filter(x => x && !o.has(x.date + (x.kind || ''))).forEach(x => out.push(x.kind === 'letter' ? 'A letter in the Ledger' + (x.title ? ': ' + t(x.title, 30) : '') : 'A new entry in his teaching log')); }
    if (!same(a.seal, b.seal) && b.seal && b.seal.question) out.push(a.seal && a.seal.question === b.seal.question ? 'The Seal changed' : 'A new question under seal');
    if (!same(a.season, b.season) && b.season) {
      const wa = new Set(arr(a.season && a.season.weeks).filter(w => w && w.solid).map(w => w.n));
      const nw = arr(b.season.weeks).filter(w => w && w.solid && !wa.has(w.n));
      if (!a.season || a.season.n !== b.season.n) out.push('Season ' + U.roman(b.season.n || 1) + ': ' + t(b.season.question || '', 50));
      else if (nw.length) nw.forEach(w => out.push('Week ' + U.roman(w.n) + ' is solid' + (w.name ? ': ' + t(w.name, 30) : '')));
      else out.push('The season’s road was updated');
    }
    if (!same(a.map, b.map) && b.map) {
      const cnt = m => arr(m && m.regions).reduce((n, r) => n + arr(r.solid).length + arr(r.thin).length + arr(r.opened).length, 0);
      const d = cnt(b.map) - cnt(a.map);
      out.push(d > 0 ? 'The Map: ' + d + (d === 1 ? ' new mark' : ' new marks') : 'The Map was redrawn');
    }
    if (!same(a.portrait, b.portrait) && b.portrait && arr(b.portrait.lines).length) out.push(b.portrait.sketch ? 'A new sketch of the Portrait' : 'The Portrait was redrawn');
    const newOf = (k, keyf) => { const o = new Set(arr(a[k]).map(keyf)); return arr(b[k]).filter(x => x && !o.has(keyf(x))); };
    newOf('lexicon', x => x.word).forEach(x => out.push('A new word for your Lexicon: ' + t(x.word, 30)));
    newOf('gilded', x => x.date + x.text).forEach(() => out.push('A sentence of yours was gilded'));
    newOf('constellations', x => x.id || x.name).forEach(x => out.push('A constellation in your Glimpses: ' + t(x.name, 30)));
    newOf('made', x => x.id || x.title).forEach(x => out.push('On the Made shelf: ' + t(x.title, 40)));
    if (!same(a.creed && a.creed.plain, b.creed && b.creed.plain)) out.push('A creed line in your own words');
    if (!same(a.prompt, b.prompt) && b.prompt && b.prompt.text) out.push('New writing prompt: ' + t(b.prompt.text));
    if (!same(a.ledger, b.ledger) && b.ledger && b.ledger.virtue) out.push((a.ledger && a.ledger.week === b.ledger.week ? 'This week’s virtue updated: ' : 'This week’s virtue: ') + t(b.ledger.virtue, 30));
    if (!same(a.recall, b.recall) && b.recall && b.recall.question) out.push('New recall question: ' + t(b.recall.question));
    if (!same(a.creed && a.creed.lines, b.creed && b.creed.lines) || (a.creed && b.creed && a.creed.today !== b.creed.today)) {
      const la = arr(a.creed && a.creed.lines), lb = arr(b.creed && b.creed.lines);
      if (!same(la, lb)) out.push(lb.length > la.length ? 'Creed: added ' + (lb.length - la.length) + (lb.length - la.length === 1 ? ' line' : ' lines') : lb.length < la.length ? 'Creed: removed ' + (la.length - lb.length) + (la.length - lb.length === 1 ? ' line' : ' lines') : 'Creed reworded');
      else out.push(Number.isInteger(b.creed.today) ? 'Cassius picked today’s creed line' : 'Creed lines take turns again');
    }
    const keyN = n => n.date + '|' + (n.on || '') + '|' + n.text;
    const oldN = new Set(arr(a.notes).map(keyN));
    arr(b.notes).filter(n => n && n.text && !oldN.has(keyN(n))).forEach(n => {
      const m = /^(writing|lesson|recall):(\d{4}-\d{2}-\d{2})$/.exec(n.on || '');
      out.push(n.kind === 'letter' ? 'A letter from Cassius' + (n.title ? ': ' + t(n.title, 40) : '') : n.kind === 'story' ? 'Cassius told you something about his life' :
        m ? 'Note on your ' + (m[1] === 'writing' ? 'writing' : m[1] === 'lesson' ? 'answer' : 'explanation') + ' from ' + U.fmtDateShort(m[2]) : 'New note: ' + t(n.text, 70));
    });
    const oldL = new Map(arr(a.lessons).map(l => [l.date, l]));
    arr(b.lessons).forEach(l => { const o = oldL.get(l.date); if (o && !o.takeaway && l.takeaway) out.push('Takeaway added to ' + t(l.title || U.fmtDateShort(l.date), 40)); else if (o && !same(o, l) && !(a.lesson && a.lesson.date === l.date)) out.push('Past lesson updated: ' + t(l.title || '', 40)); });
    for (const k of ['reading', 'subjects', 'prompts']) {
      if (same(a[k], b[k])) continue;
      const lines = []; diff(arr(a[k]), arr(b[k]), [k === 'reading' ? 'Reading' : k === 'subjects' ? 'Subjects' : 'Prompts'], k, false, lines);
      out.push(...lines);
    }
    return out;
  }

  /* ---------- the record ---------- */
  function list() { const d = D(); if (!Array.isArray(d.changes)) d.changes = []; return d.changes; }
  function record(tab, by, lines) {
    lines = arr(lines).filter(Boolean);
    if (!lines.length || !tab) return;
    const now = new Date(), cut = now.getTime() - KEEP_DAYS * 864e5;
    const all = list().filter(c => new Date(c.at).getTime() > cut);
    // a second update from the same source to the same tab within the hour joins the first, if it's still unread
    const last = all.find(c => c.tab === tab && c.by === by && !c.done && now - new Date(c.at) < 36e5);
    if (last) { last.lines = last.lines.concat(lines.filter(l => !last.lines.includes(l))).slice(0, LINES); last.at = now.toISOString(); last.seen = false; }
    else all.unshift({ id: now.getTime().toString(36) + Math.random().toString(36).slice(2, 6), at: now.toISOString(), tab, by, lines: lines.slice(0, LINES), more: Math.max(0, lines.length - LINES), seen: false, done: false });
    D().changes = all.slice(0, 120);
  }
  function fromSync(o) {
    try {
      if (o.planBefore && o.planAfter) {
        const by = planLines(o.planBefore, o.planAfter);
        Object.keys(by).forEach(tab => record(tab, o.planBy || 'Grok', by[tab]));
      }
      if (o.logsBefore && o.logsAfter) {
        const by = logLines(o.logsBefore, o.logsAfter);
        Object.keys(by).forEach(tab => Object.keys(by[tab]).forEach(who => record(tab, who, by[tab][who])));
      }
      if (o.growthBefore && o.growthAfter) record('growth', 'Cassius', growthLines(o.growthBefore, o.growthAfter));
    } catch (e) { console.error('changes', e); }
  }

  /* what's new in an Opus update, shown once on the tabs it touches */
  const RELEASES = {
    '1.60.0': [['growth', 'Growth: read Mark and Proverbs right inside Opus.']],
    '1.59.1': [['growth', 'Growth: reading comes first, and no surprise second card.']],
    '1.59.0': [['growth', 'Growth now opens on what Cassius is asking you to do today. Tap Done to check it off on Today, or Listen to hear it in your phone\'s voice. Pursuits shows today\'s reading from Cassius.']],
    '1.58.1': [['pursuits', 'You can now edit or delete reading sessions from a book in Pursuits, or use Set page to correct where you are. Your progress and pending Reading XP update to match.']],
    '1.58.0': [['skills', 'New Skills tab: nine core skills framed like a classic dark-and-gold skills panel, each with its own emblem and a level guide from 1 to 99. Skills stay blank until your first review, hobbies wait on a Locked shelf below, and every review includes a Dispute button.'], ['today', 'Money moved into Today: tap the Money card to open your full budget, bills, and debts view. The old Money tab is gone, and the Done today pill was removed.']],
    '1.55.0': [['growth', 'Growth is easier to get around. The sitting comes first, above the Lamp, with Listen and Answer in writing right on its card. A row of section links stays at the top: tap one to jump there. The Ledger, the Scroll, the Course tiles and the Library fold down to one line, and Growth remembers which ones you opened and where you were when you come back from another tab.']],
    '1.48.0': [['train', 'Exercise library: Add an exercise and Swap now search about 370 lifts and their variations, each already set up. Type close grip, db row or calves and pick. Browse by muscle, and Swap shows other ways to do the same lift first. Your own exercises keep their history.']],
    '1.47.0': [['train', 'Custom workouts: start one of your own from Body, name it and pick the exercises. It saves as its own session and leaves your plan, its targets and the arch alone. Do one again from Recent sessions.']],
    '1.46.0': [['today', 'Holidays ask “Off today?”, and a day off has no meal plan or work alerts. Coming back after a week away opens on one welcome-back card.'], ['today', 'Done with the rest on each part of the day, the weigh-in typed right on Up next, Let the rest go on what’s still open, and Undo on every Done.'], ['today', 'The arch counts what’s yours: extras don’t count, writing in Growth and Grok’s money week tick themselves, and an item never ticked asks once whether it stays.'], ['today', 'Notifications are quiet by default: one morning alert, workouts, bills, plans and one-offs. Switch more on in Settings.'], ['today', 'Change your day (times, days, items) from Today, and your bills from Money. A bot saving an older plan can’t undo those changes.'], ['growth', 'Growth shows its pause, with one tap to start again from the beginning.']],
    '1.45.1': [['train', 'A session written for one date can take that day’s place, so a training day can carry extra work.']],
    '1.45.0': [['today', 'Days off: the button at the top left of Today marks any workday as off, today or weeks ahead. That day drops the workday plan.'], ['money', 'A day off comes off your next check: Money shows what the check should be, and why.'], ['train', 'Catch-up session: lifts that didn’t get logged in the last few days come back as one session on your next free day, leaving leg work out when squats are close. Not today skips it.']],
    '1.44.0': [['home', 'One-offs: anything you do once, laid out step by step. A recipe, a move, a trip. Each part shows on Today on its day with the next step and a tick, and drops away once it is done. Steps can carry a time, a timer and sub-steps, and a list to tick off. Add or edit one under Home.']],
    '1.43.0': [['today', 'Opus V2 is now Opus. Up next follows the clock, Not today takes something off the day, rows swipe, Still open and the Tomorrow card keep you ahead, and every lift, meal, bill and supplement has its own page. Your data, sync, reminders and Grok carry on as before.']],
    '1.42.0': [['growth', 'The sitting opens with Your task: the question, about how long it takes, and one plain line on what to do. Cassius’s letter follows, and your answer sits at the bottom once you’ve written it.']],
    '1.41.2': [['growth', 'Fixed: Answer in writing on the sitting did nothing when Listen was there. It opens the answer sheet again.']],
    '1.41.1': [['settings', 'Fixed: plan changes from Grok and Cassius failed to save since Monday night. They save again.']],
    '1.41.0': [['money', 'Tap a bill in Before payday to say it already came out, from one of your accounts or another way, like a card or Apple Cash. Opus stops holding it back right away, and Grok can mark one the same way.']],
    '1.40.2': [['money', 'Free cash lists your accounts as a small ledger: each balance on its own line with when it was read, money on its way in gold, and money that landed shown on the account it landed in. Before payday now lists what’s still held back even after its due day, until it comes out.']],
    '1.40.1': [['money', 'A transfer marked as landed now stays landed on every phone and every sync, and the free cash sheet says under Grok’s note when one landed after Grok wrote it.']],
    '1.40.0': [['money', 'A transfer between your accounts stops showing as on its way once it lands, and stays that way even if a later reading still lists it. Grok marks it landed when it sees it arrive, or tap It landed on Free cash yourself. Until the account is read again, its balance shows the money that landed. One still on its way after a day says since when.']],
    '1.39.0': [['food', 'Change a planned meal yourself: open it on Food and tap Edit this meal. Set how much of each food goes in (the sandwich meat is set per sandwich), swap a food for another, take one out or add one. Macros, vitamins and the week’s grocery amounts follow, and amounts written in the meal’s words change with them. It saves into the plan, so Grok sees it too.']],
    '1.38.2': [['growth', 'Listen reads with your own Cassius voice by default. You can still pick another by tapping the player.']],
    '1.38.1': [['food', 'A meal written as one line, like “251 g, from your saved entry”, now shows the food with its amount, and notes in that line no longer show up as a food to tick.']],
    '1.38.0': [['growth', 'Listen: Cassius reads the day’s sitting aloud in a real voice, with your own ElevenLabs account. Tap Listen on the sitting. The first time, paste your ElevenLabs key; it’s kept on your helper, not this phone. The player sits above the tabs: back or forward 15 seconds, speed, and it keeps playing with the screen locked. It remembers where you stopped. Tap its words to pick the voice and see this month’s characters.']],
    '1.37.2': [['growth', 'The Course and the Ledger now show even before Cassius fills them: the five subjects wait with units to come, and the Ledger says what will land there.']],
    '1.37.1': [['growth', 'Talk now opens your chat with Cassius in Claude Duet. If the Claude app doesn’t open, it opens on the web; sign in there once.']],
    '1.37.0': [['growth', 'Growth now shows only what’s in use: the Lamp, the sitting (Before class has a new name), the Course, Talk, the Scroll, the Ledger, and the Library. The Course lays out five subjects as rows of tiles: gold is solid, cracked is thin, the lit one is where you are. Tap a unit for Cassius’s mark, what it covered and what you wrote, and write its piece and teach-back right there. Every note from Cassius has a Write back box under it. Talk opens Claude Duet in one tap, and a small coin waits in the corner when the Talk card is off screen.']],
    '1.36.0': [['food', 'Today on Food is grouped by Breakfast, Lunch, Snack and Dinner, each with its calories and protein. Tap a meal to fold it to one line; the meal you’re on stays open. The same food logged more than once in a meal is one row with the total (tap it to see or change each time). Amounts read plainly, like ⅔ cup or ¾ serving. On a day with no meal plan the big numbers are what you ate. Supplements moved up, and The rotation moved down.']],
    '1.35.1': [['food', 'Supplements on Food, redone: grouped by morning, workday and evening with a check to log each, Took all for a whole group, the dose and the last seven days on the right, the time you took it, what each adds to vitamins and minerals, and a quiet note when a total from supplements is above the general daily upper limit.']],
    '1.35.0': [['food', 'Supplements on Food has Took one today?: tap any supplement to log it for today, tap again to take it back. A supplement can be set to When I take it, for the ones you don’t take every day; those stay off Today and show how often you took them.']],
    '1.34.1': [['food', 'Add food picks a unit that fits the food (cups for milk, oz for meat, each for eggs, bar for bars) with the other units as taps under it. Tap one and the amount converts, so the calories stay right. Typing oz, g or fl oz works too.']],
    '1.34.0': [['train', 'Hair on Body, when your plan has a hair routine: its evening ticks on Today, an optional “Anything off?” check, a monthly set of five photos lined up with last month’s, and side-by-side checks at your checkpoints with the dates hidden until you pick. Photos stay on your phone and in your private data.'], ['today', 'Lock screen reminders leave out the names of supplements your plan keeps private.']],
    '1.33.0': [['train', 'Train is now Body. WHOOP’s recovery sits on top, then 14 days of HRV, resting heart rate, strain and sleep against need, and your sessions show WHOOP’s strain and heart rate.'], ['train', 'Breathing on Body: blood oxygen while you sleep and breaths a minute.'], ['train', 'Weigh-ins moved from Food to Body, with the trend and your goal.'], ['today', 'Opus asks for fresh WHOOP numbers each time you open it, so this morning’s recovery is there sooner.']],
    '1.32.0': [['food', 'Supplements keep their Supplement Facts label: each line is counted in Vitamins & minerals, still kept apart from food. To add a new one, open Edit on a supplement and tap Read the Supplement Facts label, then take a photo of the back of the bottle.'], ['food', 'Last 7 days leaves out today, so when you’ve ticked supplements today it says so, with a tap to see today so far. Small supplement amounts show striped too.']],
    '1.31.0': [['food', 'Vitamins & minerals now count the supplements you tick on Today, kept apart from food: each bar shows food and supplements in two parts, with the amounts under it. A supplement whose amount per dose isn’t known yet is named, not guessed. Vitamin K is tracked too.']],
    '1.30.0': [['food', 'A scanned food is weighed now: pick oz, lb, g or kg to match your scale, type what it reads, and Opus works out the servings. A photo of food takes a weight in the same units. Opus keeps the unit you last picked.'], ['money', 'A receipt that Grok or Claude adds now ticks its items off this week’s grocery list by itself. Untick one and it stays unticked.']],
    '1.29.0': [['money', 'Receipts: Money has Groceries this week, against your weekly food budget. Add a receipt from a photo or by typing it, and every line is kept under the spending. When Grok logs the same purchase from your bank, Opus matches the two and counts it once.'], ['food', 'A receipt can tick off what it bought on the grocery list, and the list then shows what each item cost last time. Search in Memory finds an item on any receipt.']],
    '1.28.0': [['food', 'The food camera: under Add food, Scan reads a barcode for the label’s own numbers, Photo works out what’s on your plate and how much, and Describe takes your own words, like “1 slice of Domino’s large 5-cheese”. Everything is shown as an estimate you can change before it’s added. Scanned foods are kept, so the next scan is instant.']],
    '1.27.2': [['today', 'Things you send Grok for Memory show up faster: an open Opus checks every two minutes, says what landed, and plans get their reminder right away.']],
    '1.27.1': [['today', 'Memory reads habits better: a line like “Sunday prep takes 90 minutes” stays a note instead of becoming a plan.']],
    '1.27.0': [['today', 'Memory: pull the copper handle at the top of any screen down, or tap it. Keep a note, a plan like “Dentist Tuesday 3pm”, or a birthday like “Sam’s birthday March 14 1990”, and Opus reads the date. One search covers what you kept and what Opus knows.'], ['today', 'Plans and birthdays now show on Today and in the week ahead, and buzz you: an hour before a plan, and a week before and on a birthday.']],
    '1.26.3': [['food', 'Before dinner, Food now shows how many calories and grams of protein you have left for the day, so you can pick what to add.']],
    '1.26.2': [['today', 'Today looks tidier. The empty bar under the date is gone, the arch sits right under the date, and times stay on one line.']],
    '1.26.1': [['growth', 'Listen is off. The read-aloud button and the voice samples are gone.']],
    '1.26.0': [['growth', 'Settings › Sync has Natural voice samples: the opening of a Cassius sitting in three natural voices, made free on your Cloudflare. They play as audio, so silent mode doesn’t mute them.']],
    '1.25.0': [['growth', 'Tap Listen on Cassius’s sitting and your phone reads it aloud for the drive. The screen stays on while it reads.'], ['train', 'On a low-recovery morning, one tap in your workout takes the last set off each lift, and one tap puts them back.']],
    '1.24.0': [['money', 'A loan paid as a bill can count in your debt now. Its monthly payment stays a bill, and your weekly debt money goes on top of it.']],
    '1.23.0': [['money', 'Money has a Credit part now: your scores, what moves them, hard inquiries and open cards, from your latest credit report.'], ['money', 'Tap a debt to see its lender, term, when the last payment falls and its payment history. Cards show how much of the limit is used.']],
    '1.22.0': [['today', 'Opus no longer zooms in when you pinch or double-tap by accident, and tapping a field doesn’t zoom either.']],
    '1.21.0': [['today', 'Opus opens straight from your phone now, so it’s up at once even with a weak signal or none. Updates download in the background and switch in the next time you open it.'], ['today', 'A week before a GitHub sign-in runs out, this phone’s or the helper’s, Today warns you and you get a notification. Settings › Sync has Paste a new token, so renewing takes a minute and nothing else changes.']],
    '1.20.0': [['money', 'Each bill can say which account it comes out of. Before payday, Money checks that account and, if it’s short, says how much to move and by when, counting money already on its way.']],
    '1.19.0': [['money', 'Money you move between your own accounts no longer counts as spending. While it’s on its way it still counts as yours, so it isn’t taken out of free cash.'], ['money', 'Free cash shows each of your accounts under it, with when it was last read, and an old one is marked. Grok can update one account at a time.']],
    '1.18.0': [['today', 'WHOOP: once you connect it, Today shows last night’s sleep and this morning’s recovery. Tap it for the last 7 days.'], ['train', 'With WHOOP, today’s workout says what your recovery means: on a low day, go lighter or move the session.'], ['food', 'With WHOOP, Food shows the calories you’ve burned so far today next to your plan.']],
    '1.17.2': [['train', 'Plate math now works on plate-loaded machines too. The hip thrust machine counts its own 45 lb, so the logger shows the plates per side for your weight.']],
    '1.17.1': [['today', 'If Opus stops syncing, Today and Food now say so at the top, with what stopped it, so you know when plan changes from Claude and Grok aren’t reaching your phone.']],
    '1.17.0': [['food', 'Search when you add food: your own foods first, then the free USDA database of common, restaurant and packaged foods, then more brands from Open Food Facts. Pick how much and the macros, vitamins and minerals fill in.'], ['food', 'The meal plan covers Monday to Friday. Saturday and Sunday are off days: nothing planned, and Today asks you to log what you eat. Prep and groceries are sized for five days.']],
    '1.16.0': [['money', 'The check-in goes deeper: your week against your plan, where it went with one tap to sort, the bills that came out checked against your plan, the week ahead with an extra amount for the card, and one line for the week.']],
    '1.15.1': [['money', 'The check-in no longer asks you to paste anything from Grok. It opens on your week.']],
    '1.15.0': [['money', 'Money has a bill calendar with your paydays, a payoff date beside each debt that moves with what you pay, Try more or less a week, your subscriptions in one line, and a tap on any recent week shows where it went. Mark a purchase one-off to keep it out of your average week.']],
    '1.14.3': [['money', 'The car loan and student loan now count as bills only, so your total debt and debt-free date cover the card and Mom.']],
    '1.14.0': [['growth', 'Growth is rebuilt around Cassius: a Lamp each morning, Before class at lunch, a Season with its road, the Map, your Scroll of words, Glimpses, the Portrait beside your creed, the Library and a shelf for what you make. Tap his coin at the top to meet him.']],
    '1.13.1': [['today', 'Settings now has a Desk: Grok and Cassius leave notes there about the app, and Claude answers them each evening.']],
    '1.13.2': [['today', 'Settings now has Shared memory: what Grok, Cassius and Claude know about you, so each knows what the others learned.']],
    '1.13.0': [['today', 'Notifications: Opus can now buzz your lock screen for workouts, meals, bills, pet care and more, even when it is closed. Turn them on in Settings › Notifications.']],
    '1.12.0': [['today', 'Swipe left or right to move between tabs. Week ahead is under The week, and on Sundays it has its own card here.'], ['food', 'Under Today, tap anything in Again to log it once more, with its macros.']],
    '1.11.0': [['today', 'Each tab now shows what changed when Grok, Cassius or an update changes something, right here at the top.']]
  };
  function checkVersion() {
    const s = D().settings, v = Opus.VERSION;
    // every release note since the last version this phone saw, so skipping a version loses nothing
    const cmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
    const vs = s.lastVersion && s.lastVersion !== v ? Object.keys(RELEASES).filter(r => cmp(r, s.lastVersion) > 0 && cmp(r, v) <= 0).sort(cmp) : [];
    const news = vs.length > 0;
    vs.forEach(r => RELEASES[r].forEach(([tab, line]) => record(tab, 'Opus ' + r, [line])));
    if (s.lastVersion !== v) { s.lastVersion = v; Opus.store.save(); }
    if (news) { Opus.renderBar(); Opus.refresh(); }
  }

  // Retired tracker notices stay saved but are no longer displayed.
  const retired = l => /nose[ -]strips/i.test(String(l));
  function shownLines(c) { return arr(c.lines).filter(l => !retired(l)); }
  const shows = c => !arr(c.lines).some(retired) || shownLines(c).length > 0;
  const open = tab => list().filter(shows).filter(c => c.tab === tab && !c.done && Date.now() - new Date(c.at).getTime() < CARD_DAYS * 864e5);
  const unseen = tab => list().filter(shows).some(c => c.tab === tab && !c.seen && !c.done);
  function viewed(tab) { let n = 0; list().forEach(c => { if (c.tab === tab && !c.seen) { c.seen = true; n++; } }); if (n) Opus.store.save(); }
  function when(iso) {
    const d = new Date(iso), k = U.key(d), t = U.fmtTimeAP(U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()));
    return (k === U.key() ? 'today' : k === U.key(U.addDays(new Date(), -1)) ? 'yesterday' : U.fmtDateShort(k)) + ', ' + t;
  }
  function setEl(c, max) {
    const h = Opus.ui.h;
    const el = h('<div class="chg-set"><div class="chg-by"><span class="who"></span><span class="small"></span></div><ul class="chg-lines"></ul></div>');
    el.querySelector('.who').textContent = c.by;
    el.querySelector('.small').textContent = when(c.at);
    const ul = el.querySelector('ul'), visibleLines = shownLines(c), lines = visibleLines.slice(0, max || visibleLines.length);
    lines.forEach(l => { const li = document.createElement('li'); li.textContent = l; ul.appendChild(li); });
    const rest = visibleLines.length - lines.length + (c.more || 0);
    if (rest > 0) { const li = document.createElement('li'); li.className = 'more'; li.textContent = '+ ' + rest + ' more'; ul.appendChild(li); }
    return el;
  }
  function card(tab) {
    const sets = open(tab);
    if (!sets.length) return null;
    const h = Opus.ui.h;
    const fresh = sets.some(c => !c.seen);
    const el = h('<div class="sec chg"><div class="card pad chg-card' + (fresh ? ' fresh' : '') + '"><div class="g-meta"><span class="tag">' + (fresh ? '<i class="chg-dot" aria-hidden="true"></i>' : '') + 'What changed</span><span class="small"></span></div><div class="chg-body"></div>' +
      '<div class="chg-acts"><button class="link" type="button">All changes</button><button class="btn sm ghost" type="button">Got it</button></div></div></div>');
    el.querySelector('.g-meta .small').textContent = sets.length === 1 ? '' : sets.length + ' updates';
    const body = el.querySelector('.chg-body');
    sets.slice(0, 3).forEach(c => body.appendChild(setEl(c, SHOW)));
    if (sets.length > 3) body.appendChild(h('<p class="small chg-older">' + (sets.length - 3) + ' earlier ' + (sets.length - 3 === 1 ? 'update' : 'updates') + ' under All changes</p>'));
    const [all, ok] = el.querySelectorAll('button');
    all.onclick = () => historySheet(tab);
    ok.onclick = () => { sets.forEach(c => { c.done = true; c.seen = true; }); Opus.store.save(); el.classList.add('going'); setTimeout(() => el.remove(), 260); Opus.renderBar(); };
    return el;
  }
  /* put the card under the tab's title, and take the dot off now that you've looked */
  function place(tab, v) {
    try {
      const c = card(tab);
      if (c) { const top = v.querySelector(':scope > .top'); if (top && top.nextSibling) v.insertBefore(c, top.nextSibling); else if (top) v.appendChild(c); else v.insertBefore(c, v.firstChild); }
      viewed(tab);
    } catch (e) { console.error('changes', e); }
  }
  function historySheet(tab) {
    const reg = Opus.tabsAll(), h = Opus.ui.h;
    const items = list().filter(shows).filter(c => !tab || c.tab === tab);
    Opus.ui.sheet({ title: 'What changed', kicker: tab && reg[tab] ? reg[tab].title + ' · last ' + KEEP_DAYS + ' days' : 'Last ' + KEEP_DAYS + ' days', render(api) {
      const b = api.body;
      if (tab) { const allB = h('<button class="link" type="button" style="margin-bottom:6px">Show every tab</button>'); allB.onclick = () => { api.close(true); historySheet(null); }; b.appendChild(allB); }
      if (!items.length) { b.appendChild(h('<p class="empty">Nothing has changed here lately.</p>')); return; }
      let day = null, card = null;
      items.forEach(c => {
        const k = U.key(new Date(c.at));
        if (k !== day) { day = k; b.appendChild(h('<div class="sh"><span class="t">' + U.esc(k === U.key() ? 'Today' : U.fmtDateShort(k)) + '</span></div>')); card = h('<div class="card pad chg-hist"></div>'); b.appendChild(card); }
        const el = setEl(c);
        if (!tab && reg[c.tab]) el.querySelector('.who').textContent = c.by + ' · ' + reg[c.tab].title;
        card.appendChild(el);
      });
    } });
  }

  Opus.changes = { fromSync, record, card, place, unseen, viewed, history: historySheet, checkVersion, planLines, growthLines, logLines };
  Opus.onBoot(checkVersion);
})();
