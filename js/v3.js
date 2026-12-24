/* Opus 1.46: the audit's polish, in one place.
   - Welcome back: after a week or more with nothing logged, one card says what changed and the one next step.
   - The arch counts what's really yours: extras don't count, writing saved in Growth ticks the writing item,
     a money week Grok logged ticks the money check-in, and an item never ticked asks once whether it stays on Today.
   - Mornings in two taps: "Done with the rest" on each part of the day, the weigh-in typed right on Up next,
     and "Let the rest go" on what's still open. Every Done can be undone.
   - WHOOP says plainly when it has stopped, instead of going quiet.
   - Growth respects a pause: one card, one tap to start again from the beginning.
   - Your routine and your bills can be changed on the phone, and those changes are kept when a bot saves the plan. */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Plan = Opus.plan, Store = Opus.store, ui = Opus.ui, h = ui.h, V = Opus.v2;
  const esc = U.esc;
  const S = () => Store.data.settings;
  const today = () => U.key();
  const day3 = d => U.DAY_NAMES[d.getDay()].slice(0, 3) + ' ' + U.fmtDateShort(d);

  /* ---------- when you last logged anything ---------- */
  function lastActive() {
    const D = Store.data, ks = [];
    for (const [k, a] of Object.entries(D.checks || {})) if ((a || []).length) ks.push(k);
    for (const l of ['weights', 'workouts', 'eaten', 'writing']) for (const x of (D[l] || [])) if (x && x.date) ks.push(x.date);
    const t = today(), past = ks.filter(k => k <= t).sort();
    return past.length ? past[past.length - 1] : null;
  }

  /* ---------- the arch: count what's really yours ---------- */
  const offList = () => (S().offToday = S().offToday || []);
  const itemsFor0 = Plan.itemsFor;
  Plan.itemsFor = function (d) {
    d = d || new Date();
    let a = itemsFor0.call(this, d);
    const off = offList(); if (off.length) a = a.filter(it => !off.includes(it.id));
    if (growthPaused()) a = a.filter(it => it.kind !== 'writing');
    return a;
  };
  const isExtra = it => it.kind === 'hair' && /^Extra/.test(it.detail || '');
  const live0 = V.live;
  V.live = function (items, d) { return live0.call(this, items, d).filter(it => !isExtra(it)); };
  // writing saved anywhere (Growth too) ticks the writing item; a money week Grok logged ticks the money check-in
  const checked0 = Plan.checked;
  Plan.checked = function (d) {
    const out = checked0.call(this, d).slice(), k = U.key(d);
    const wid = Plan.kindId('writing');
    if (wid && !out.includes(wid) && (Store.data.writing || []).some(w => w.date === k)) out.push(wid);
    const mo = Plan.p.money || {};
    if (mo.checkInDay === U.dayKey(d) && !out.includes('money-checkin')) {
      const lo = U.key(U.addDays(d, -3)), hi = U.key(U.addDays(d, 3));
      if (((Store.data.money || {}).weeks || []).some(w => w.weekEnding >= lo && w.weekEnding <= hi)) out.push('money-checkin');
    }
    return out;
  };
  /* an item on Today that you haven't ticked once across your last 12 active days: ask once whether it stays */
  function neverTicked() {
    const asked = S().keepAsked = S().keepAsked || {};
    const days = Object.keys(Store.data.checks || {}).filter(k => (Store.data.checks[k] || []).length && k < today()).sort().slice(-12);
    if (days.length < 8) return null;
    const seen = {}, hit = {};
    for (const k of days) {
      const d = U.parseKey(k), ck = Plan.checked(d);
      for (const it of Plan.itemsFor(d)) { if (isExtra(it)) continue; seen[it.id] = (seen[it.id] || 0) + 1; if (ck.includes(it.id)) hit[it.id] = 1; }
    }
    const todays = Plan.itemsFor(new Date());
    return todays.find(it => !asked[it.id] && !hit[it.id] && (seen[it.id] || 0) >= 4 && it.kind !== 'workout' && it.kind !== 'weigh') || null;
  }
  function keepCard(v) {
    const it = neverTicked(); if (!it) return;
    const name = String(it.title).split(':')[0];
    const el = h('<div class="card pad v3-keep"><div class="tag">Keep it on Today?</div><p class="v3-p"><b></b> hasn’t been ticked on any of your last active days.</p><div class="btns"><button class="btn ghost" type="button" data-a="keep">Keep it</button><button class="btn" type="button" data-a="off">Take it off Today</button></div></div>');
    el.querySelector('b').textContent = name;
    const asked = S().keepAsked;
    el.querySelector('[data-a="keep"]').onclick = () => { asked[it.id] = today(); Store.save(); Opus.refresh(); };
    el.querySelector('[data-a="off"]').onclick = () => {
      asked[it.id] = today(); offList().push(it.id); Store.save(); Opus.refresh();
      ui.toast('Off Today: ' + name, { label: 'Undo', run: () => { const a = offList(), i = a.indexOf(it.id); if (i >= 0) a.splice(i, 1); Store.save(); Opus.refresh(); } });
    };
    const nx = v.querySelector('.next'); if (nx) nx.after(el); else v.appendChild(el);
  }

  /* ---------- welcome back ---------- */
  const AWAY = 7;
  function awaySince() {
    const la = lastActive(); if (!la) return null;
    const gap = U.daysBetween(U.parseKey(la), new Date());
    return gap >= AWAY ? la : null;
  }
  function welcomeOpen() { const la = awaySince(); return !!la && S().welcomeFor !== la; }
  function welcomeCard(v, d) {
    const la = awaySince(); if (!la) return false;
    if (S().welcomeFor === la) return S().welcomeShownOn === today(); // dismissed: still keep Still open quiet today
    const since = U.parseKey(la), bits = [];
    const weeks = ((Store.data.money || {}).weeks || []).filter(w => w.weekEnding > la);
    if (weeks.length) {
      const paid = U.sum(weeks.map(w => U.sum((w.debtPayments || []).map(x => Number(x.amount) || 0))));
      const pays = weeks.filter(w => w.paycheck != null).length;
      bits.push('Grok kept Money current: ' + weeks.length + ' week' + (weeks.length === 1 ? '' : 's') + (pays ? ', ' + pays + ' paycheck' + (pays === 1 ? '' : 's') : '') + (paid ? ', ' + U.money(paid) + ' paid toward debts' : '') + '.');
    }
    if (growthPaused()) bits.push('Growth is paused, as you asked. One tap starts it again.');
    const nx = Plan.nextThing(d);
    const next = nx && nx.kind !== 'sleep' ? 'Start with one thing: ' + String(nx.title).split(':')[0].toLowerCase() + '.' : 'Nothing needs you right now.';
    const el = h('<div class="card pad v3-back"><div class="tag">Welcome back</div><div class="v3-h">Your last log was ' + esc(day3(since)) + '.</div>' +
      (bits.length ? '<ul class="v3-list">' + bits.map(b => '<li>' + esc(b) + '</li>').join('') + '</ul>' : '') +
      '<p class="v3-p">' + esc(next) + ' The rest can wait.</p><button class="btn block" type="button">Got it</button></div>');
    el.querySelector('button').onclick = () => { S().welcomeFor = la; S().welcomeShownOn = today(); Store.save(); ui.buzz(8); el.remove(); };
    const hero = v.querySelector('.hero'); if (hero) hero.after(el); else v.prepend(el);
    return true;
  }
  // the day you come back, "Still open" stays quiet: nothing from that morning is a debt
  const afterNext0 = V.afterNext;
  V.afterNext = function (v, d) { if (welcomeOpen() || S().welcomeShownOn === today()) return; return afterNext0.call(this, v, d); };

  /* ---------- Up next: Done can be undone, and the weigh-in is typed right here ---------- */
  const dressNext0 = V.dressNext;
  V.dressNext = function (el, nx, d) {
    dressNext0.call(this, el, nx, d);
    if (!nx || !nx.id || nx.kind === 'sleep') return;
    const btn = el.querySelector(':scope > .btn');
    if (nx.kind === 'weigh' && btn) {
      const last = (Store.data.weights || []).slice().sort((a, b) => a.date.localeCompare(b.date)).pop();
      const row = h('<div class="v3-weigh"><input class="input num" inputmode="decimal" aria-label="Body weight in pounds" placeholder="' + (last ? U.wt(last.lb) : 'lb') + '"><span class="u">lb</span></div>');
      el.querySelector('.body').appendChild(row);
      const inp = row.querySelector('input');
      btn.textContent = 'Log';
      btn.onclick = e => {
        e.stopPropagation();
        const raw = inp.value.trim(); if (!raw) { Opus.food && Opus.food.weighIn(); return; }
        const v = parseFloat(raw.replace(',', '.')); if (!(v >= 50 && v <= 600)) { ui.toast('Enter your weight in pounds'); return; }
        const k = today(), prev = (Store.data.weights || []).find(w => w.date === k);
        Store.data.weights = (Store.data.weights || []).filter(w => w.date !== k).concat([{ date: k, lb: v }]);
        Plan.setChecked(new Date(), nx.id, true); ui.buzz(12);
        ui.toast('Logged ' + U.wt(v) + ' lb', { label: 'Undo', run: () => { Store.data.weights = (Store.data.weights || []).filter(w => w.date !== k).concat(prev ? [prev] : []); Plan.setChecked(new Date(), nx.id, false); Opus.refresh(); } });
        Opus.refresh();
      };
      return;
    }
    if (btn && btn.textContent === 'Done') {
      btn.onclick = () => {
        Plan.setChecked(d, nx.id, true); ui.buzz(10); Opus.refresh();
        ui.toast('Done: ' + String(nx.title).split(':')[0], { label: 'Undo', run: () => { Plan.setChecked(d, nx.id, false); Opus.refresh(); } });
      };
    }
  };

  /* ---------- "Done with the rest" on each part of the day, "Let the rest go" on what's still open ---------- */
  const FLOWS = ['workout', 'writing', 'review', 'money', 'prep', 'weigh', 'foodlog'];
  const simple = it => !FLOWS.includes(it.kind) && !it.open;
  function restButtons(v, d) {
    const cur = Plan.PARTS.indexOf(Plan.currentPart(d));
    v.querySelectorAll('.sec[data-part]').forEach(sec => {
      const part = sec.dataset.part; if (Plan.PARTS.indexOf(part) > cur) return;
      const open = Plan.itemsFor(d).filter(it => it.part === part && simple(it) && !Plan.isChecked(d, it.id) && !V.isSkipped(d, it.id) && !isExtra(it));
      if (open.length < 2) return;
      const b = h('<button class="link v3-rest" type="button">Done with the rest</button>');
      b.onclick = e => {
        e.stopPropagation();
        open.forEach(it => Plan.setChecked(d, it.id, true)); ui.buzz(14); Opus.refresh();
        ui.toast(open.length + ' ticked', { label: 'Undo', run: () => { open.forEach(it => Plan.setChecked(d, it.id, false)); Opus.refresh(); } });
      };
      const c = sec.querySelector('.sh .c'); if (c) c.before(b); else sec.querySelector('.sh').appendChild(b);
    });
    const still = v.querySelector('.v2-still'); if (!still) return;
    const st = V.state(d), stale = st.stale; if (stale.length < 2) return;
    const go = h('<button class="btn ghost sm v3-letgo" type="button">Let the rest go</button>');
    go.onclick = () => {
      stale.forEach(it => V.setSkipped(d, it.id, true)); ui.buzz(8); Opus.refresh();
      ui.toast(stale.length + ' let go for today', { label: 'Undo', run: () => { stale.forEach(it => V.setSkipped(d, it.id, false)); Opus.refresh(); } });
    };
    const cap = still.querySelector('.v2-cap');
    if (cap) { cap.classList.add('v3-cap'); cap.appendChild(go); }
    else { const sm = still.querySelector('small'); if (sm) sm.textContent = 'Swipe them below, or let them go.'; still.querySelector('.row').appendChild(go); }
  }

  /* ---------- WHOOP: say so when it stops ---------- */
  function whoopStale() {
    const w = Store.data.whoop; if (!w || w.format !== 'opus-whoop' || !w.days) return null;
    const ks = Object.keys(w.days).sort(), last = ks[ks.length - 1]; if (!last) return null;
    const lastD = U.parseKey(last);
    return U.daysBetween(lastD, new Date()) >= 2 || (w.problem && w.problem.text) ? lastD : null;
  }
  function whoopHidden(lastD) { const hdn = S().whoopHideAfter; return !!hdn && hdn === U.key(lastD); }
  function whoopLine(compact) {
    const lastD = whoopStale(); if (!lastD || whoopHidden(lastD)) return null;
    const w = Store.data.whoop, refused = w.connected === false || /sign-in/i.test((w.problem || {}).text || '');
    const el = h('<div class="v3-wh"><i></i><span class="tx"><b>WHOOP stopped after ' + esc(day3(lastD)) + '</b>' + (compact ? '' : '<small>' + (refused ? 'WHOOP refused the sign-in. Connect it again on your helper’s WHOOP page, or hide this if you’re done with WHOOP.' : 'Nothing new has come in since. Check the band, or hide this if you’re done with WHOOP.') + '</small>') + '</span><button class="link" type="button">Hide</button></div>');
    el.querySelector('button').onclick = () => { S().whoopHideAfter = U.key(lastD); Store.save(); el.remove(); ui.toast('Hidden until WHOOP sends new data'); };
    return el;
  }
  if (Opus.whoop) {
    const tc0 = Opus.whoop.todayCard;
    Opus.whoop.todayCard = function (d) { const c = tc0.call(this, d); return c || whoopLine(false); };
    const tl0 = Opus.whoop.trainLine;
    Opus.whoop.trainLine = function (d, s, redraw) { const l = tl0.call(this, d, s, redraw); return l || (s ? whoopLine(true) : null); };
  }

  /* ---------- Growth: a pause you asked for ---------- */
  function growthPaused() { const m = (Plan.p && Plan.p.mind) || {}; return typeof m.paused === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.paused) ? m.paused : null; }
  function restartGrowth() {
    const m = Plan.p.mind = Plan.p.mind || {};
    const was = m.paused; delete m.paused; m.restart = today(); Store.save(); ui.buzz(12);
    ui.toast('Growth is back on, from the beginning', { label: 'Undo', run: () => { m.paused = was; delete m.restart; Store.save(); Opus.refresh(); } });
    Opus.refresh();
  }
  function pauseCard() {
    const p = growthPaused();
    const el = h('<div class="card pad v3-pause"><div class="tag">Paused since ' + esc(day3(U.parseKey(p))) + '</div><div class="v3-h">Growth is resting.</div><p class="v3-p">No lessons and no nightly writing reminder until you’re ready. When you start again, Cassius goes back to the beginning.</p><button class="btn block" type="button">Start again from the beginning</button><button class="link v3-peek" type="button">Look around anyway</button></div>');
    el.querySelector('.btn').onclick = restartGrowth;
    el.querySelector('.v3-peek').onclick = () => { peek = true; Opus.refresh(); };
    return el;
  }
  let peek = false;

  /* ---------- your own changes stay yours ---------- */
  /* Each change made on the phone to the routine or the bills is remembered for two weeks. If a bot saves the plan
     with the old version of that item (it read the plan before you changed it), the sync puts your change back. */
  const KEEP_DAYS = 14;
  const edits = () => (S().ownEdits = (S().ownEdits || []).filter(e => e.at && U.daysBetween(new Date(e.at), new Date()) <= KEEP_DAYS));
  function noteEdit(where, before, after) { edits().push({ where, before: before ? U.clone(before) : null, after: after ? U.clone(after) : null, at: new Date().toISOString() }); }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function listAt(plan, where) {
    if (where === 'routine') return Array.isArray(plan.routine) ? plan.routine : (plan.routine = []);
    if (where === 'bills') { plan.money = plan.money || {}; return Array.isArray(plan.money.bills) ? plan.money.bills : (plan.money.bills = []); }
    return null;
  }
  const keyOf = (where, x) => x ? (where === 'routine' ? x.id : x.name) : null;
  function keep(plan) {
    const list = edits(); if (!list.length || !plan) return plan;
    const p = U.clone(plan);
    for (const e of list) {
      const a = listAt(p, e.where); if (!a) continue;
      const kb = keyOf(e.where, e.before), ka = keyOf(e.where, e.after);
      const ib = kb != null ? a.findIndex(x => keyOf(e.where, x) === kb) : -1, ia = ka != null ? a.findIndex(x => keyOf(e.where, x) === ka) : -1;
      if (!e.after) { if (ib >= 0 && same(a[ib], e.before)) a.splice(ib, 1); continue; }                 // removed here, came back as it was
      if (!e.before) { if (ia < 0) a.push(U.clone(e.after)); continue; }                                  // added here, lost
      if (ib >= 0 && same(a[ib], e.before) && (ia < 0 || ia === ib)) a[ib] = U.clone(e.after);           // changed here, put back to the old version
    }
    return Plan.validate(p).ok ? p : plan;
  }

  /* the routine editor */
  const PART_NAME = { morning: 'Morning', workday: 'Workday', evening: 'Evening' };
  function daysText(r) {
    const ds = r.days;
    if (!ds || ds === 'all') return 'Every day';
    if (ds === 'workdays') return 'Workdays'; if (ds === 'daysoff' || ds === 'weekends') return 'Days off';
    const a = [].concat(ds); if (a.length === 5 && ['mon', 'tue', 'wed', 'thu', 'fri'].every(x => a.includes(x))) return 'Mon to Fri';
    return a.map(x => U.DAY_NAMES[U.DAYS.indexOf(x)].slice(0, 3)).join(', ');
  }
  function routineSheet() {
    ui.sheet({ title: 'Your day', kicker: 'Routine', onClose: () => Opus.refresh(), render(api) {
      const b = api.body, r = Plan.p.routine || [];
      b.appendChild(h('<p class="muted v3-help">Tap an item to change its time, days or name, or to take it off. Meals and the workout follow your food and training plans.</p>'));
      for (const part of Plan.PARTS) {
        const its = r.map((x, i) => ({ x, i })).filter(o => (o.x.part || 'morning') === part).sort((a, c) => (U.mins(a.x.time) ?? 2000) - (U.mins(c.x.time) ?? 2000));
        if (!its.length) continue;
        b.appendChild(h('<div class="sh"><span class="t">' + PART_NAME[part] + '</span></div>'));
        const card = h('<div class="card"></div>');
        its.forEach(({ x, i }) => {
          const row = h('<div class="row tap"><span class="tx"><b></b><small></small></span><span class="tm num"></span>' + ui.icon('chev', 'chev ico') + '</div>');
          row.querySelector('b').textContent = x.title; row.querySelector('small').textContent = daysText(x); row.querySelector('.tm').textContent = x.time ? U.fmtTime(x.time) : '';
          row.onclick = () => editRoutine(i, () => api.rerender());
          card.appendChild(row);
        });
        b.appendChild(card);
      }
      const add = h('<button class="btn block ghost" type="button">Add an item</button>');
      add.onclick = () => editRoutine(null, () => api.rerender());
      b.appendChild(add);
    } });
  }
  function editRoutine(idx, after) {
    const r = Plan.p.routine = Plan.p.routine || [], isNew = idx == null, before = isNew ? null : U.clone(r[idx]);
    const it = isNew ? { id: '', title: '', part: 'morning', time: '' } : U.clone(r[idx]);
    const fixed = !!(it.meal || it.kind === 'workout' || it.kind === 'weigh' || it.kind === 'writing');
    ui.sheet({ title: isNew ? 'New item' : 'Change item', kicker: 'Your day', render(api) {
      const b = api.body;
      b.appendChild(h('<div class="field"><label for="v3-rt">What</label><input class="input" id="v3-rt" placeholder="e.g. Stretch for five minutes"></div>'));
      b.appendChild(h('<div class="field"><label for="v3-rtm">Time</label><input class="input" id="v3-rtm" type="time"></div>'));
      b.querySelector('#v3-rt').value = it.title || ''; b.querySelector('#v3-rtm').value = it.time || '';
      let part = it.part || 'morning';
      let mode = !it.days || it.days === 'all' ? 'all' : it.days === 'workdays' ? 'workdays' : Array.isArray(it.days) ? 'days' : 'all';
      let days = Array.isArray(it.days) ? it.days.slice() : [];
      const partChips = h('<div class="field"><label>Part of the day</label><div class="chips">' + Plan.PARTS.map(p => '<button class="chip" data-p="' + p + '" type="button">' + PART_NAME[p] + '</button>').join('') + '</div></div>');
      const modeChips = h('<div class="field"><label>Which days</label><div class="chips"><button class="chip" data-m="all" type="button">Every day</button><button class="chip" data-m="workdays" type="button">Workdays</button><button class="chip" data-m="days" type="button">Some days</button></div></div>');
      const dayChips = h('<div class="chips v3-days">' + U.DAYS.map(x => '<button class="chip" data-d="' + x + '" type="button">' + U.DAY_NAMES[U.DAYS.indexOf(x)].slice(0, 3) + '</button>').join('') + '</div>');
      const draw = () => {
        partChips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.p === part));
        modeChips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.m === mode));
        dayChips.hidden = mode !== 'days'; dayChips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', days.includes(c.dataset.d)));
      };
      partChips.querySelectorAll('.chip').forEach(c => c.onclick = () => { part = c.dataset.p; draw(); });
      modeChips.querySelectorAll('.chip').forEach(c => c.onclick = () => { mode = c.dataset.m; draw(); });
      dayChips.querySelectorAll('.chip').forEach(c => c.onclick = () => { const i = days.indexOf(c.dataset.d); if (i >= 0) days.splice(i, 1); else days.push(c.dataset.d); draw(); });
      b.appendChild(partChips); b.appendChild(modeChips); b.appendChild(dayChips); draw();
      if (fixed) b.appendChild(h('<p class="small">' + (it.meal ? 'What you eat here comes from your food plan.' : it.kind === 'workout' ? 'The session comes from your training plan; this sets its time.' : 'This one keeps its own screen; you can change its time and days.') + '</p>'));
      const btns = h('<div class="btns">' + (isNew ? '' : '<button class="btn danger" type="button">Take it off</button>') + '<button class="btn" type="button">Save</button></div>');
      const [del, sv] = isNew ? [null, btns.children[0]] : btns.children;
      sv.onclick = () => {
        const title = b.querySelector('#v3-rt').value.trim(); if (!title) { ui.toast('Give it a name'); return; }
        const out = Object.assign({}, it, { title, part });
        const t = b.querySelector('#v3-rtm').value; if (t) out.time = t; else delete out.time;
        if (mode === 'all') delete out.days; else if (mode === 'workdays') out.days = 'workdays';
        else { if (!days.length) { ui.toast('Pick at least one day'); return; } out.days = U.DAYS.filter(x => days.includes(x)); }
        if (isNew) { out.id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || U.uid(); while (r.some(x => x.id === out.id)) out.id += '-2'; r.push(out); }
        else r[idx] = out;
        if (!Plan.validate(Plan.p).ok) { if (isNew) r.pop(); else r[idx] = before; ui.toast('That change didn’t fit the plan, so nothing was saved'); return; }
        noteEdit('routine', before, out); Store.save(); api.close(); ui.toast('Saved'); after && after();
      };
      if (del) del.onclick = () => ui.ask({ title: 'Take "' + it.title + '" off your day?', text: 'It comes off Today and its alert stops. You can add it back any time.', yes: 'Take it off', danger: true }).then(ok => {
        if (!ok) return; r.splice(idx, 1); noteEdit('routine', before, null); Store.save(); api.close(); after && after();
        ui.toast('Taken off', { label: 'Undo', run: () => { r.splice(idx, 0, before); noteEdit('routine', null, before); Store.save(); Opus.refresh(); } });
      });
      b.appendChild(btns);
    } });
  }

  /* the bills editor */
  function billsSheet(after) {
    ui.sheet({ title: 'Bills', kicker: 'Money', onClose: () => { after && after(); Opus.refresh(); }, render(api) {
      const b = api.body, m = Plan.p.money = Plan.p.money || {}, bills = m.bills = m.bills || [];
      b.appendChild(h('<p class="muted v3-help">Tap a bill to change its name, amount or the day it comes out. Blank means unknown; nothing is guessed.</p>'));
      const card = h('<div class="card"></div>');
      bills.slice().map((x, i) => ({ x, i })).sort((a, c) => (a.x.dueDay || 99) - (c.x.dueDay || 99)).forEach(({ x, i }) => {
        const row = h('<div class="row tap"><span class="tx"><b></b><small></small></span><span class="tm num"></span>' + ui.icon('chev', 'chev ico') + '</div>');
        row.querySelector('b').textContent = x.name; row.querySelector('small').textContent = (x.dueDay ? 'Day ' + x.dueDay : 'No day set') + (x.account ? ' · ' + x.account : '');
        row.querySelector('.tm').textContent = x.amount == null ? '—' : U.money(x.amount, { cents: true });
        row.onclick = () => editBill(i, () => api.rerender());
        card.appendChild(row);
      });
      b.appendChild(card);
      const add = h('<button class="btn block ghost" type="button">Add a bill</button>');
      add.onclick = () => editBill(null, () => api.rerender());
      b.appendChild(add);
    } });
  }
  function editBill(idx, after) {
    const m = Plan.p.money, bills = m.bills, isNew = idx == null, before = isNew ? null : U.clone(bills[idx]);
    const it = isNew ? { name: '', amount: null, every: 'month' } : U.clone(bills[idx]);
    ui.sheet({ title: isNew ? 'New bill' : 'Change bill', kicker: 'Bills', render(api) {
      const b = api.body;
      b.appendChild(h('<div class="field"><label for="v3-bn">Name</label><input class="input" id="v3-bn" placeholder="e.g. Phone"></div>'));
      b.appendChild(h('<div class="grid2"><div class="field"><label for="v3-ba">Amount</label><input class="input num" id="v3-ba" inputmode="decimal" placeholder="blank"></div><div class="field"><label for="v3-bd">Day of the month</label><input class="input num" id="v3-bd" inputmode="numeric" placeholder="1 to 31"></div></div>'));
      b.appendChild(h('<div class="field"><label for="v3-bacc">Paid from</label><input class="input" id="v3-bacc" placeholder="optional, e.g. PNC Spend"></div>'));
      b.querySelector('#v3-bn').value = it.name || ''; b.querySelector('#v3-ba').value = it.amount == null ? '' : it.amount;
      b.querySelector('#v3-bd').value = it.dueDay || ''; b.querySelector('#v3-bacc').value = it.account || '';
      const btns = h('<div class="btns">' + (isNew ? '' : '<button class="btn danger" type="button">Remove</button>') + '<button class="btn" type="button">Save</button></div>');
      const [del, sv] = isNew ? [null, btns.children[0]] : btns.children;
      sv.onclick = () => {
        const name = b.querySelector('#v3-bn').value.trim(); if (!name) { ui.toast('Give it a name'); return; }
        if (bills.some((x, j) => j !== idx && String(x.name).toLowerCase() === name.toLowerCase())) { ui.toast('There’s already a bill called that'); return; }
        const a = b.querySelector('#v3-ba').value.trim().replace(/[$,\s]/g, ''), dd = b.querySelector('#v3-bd').value.trim();
        if (a !== '' && !(Number(a) >= 0)) { ui.toast('Enter the amount as a number'); return; }
        if (dd !== '' && !(Number(dd) >= 1 && Number(dd) <= 31 && Number.isInteger(Number(dd)))) { ui.toast('Pick a day from 1 to 31'); return; }
        const out = Object.assign({}, it, { name, amount: a === '' ? null : Math.round(Number(a) * 100) / 100 });
        if (dd === '') delete out.dueDay; else out.dueDay = Number(dd);
        const acc = b.querySelector('#v3-bacc').value.trim(); if (acc) out.account = acc; else delete out.account;
        if (isNew) bills.push(out); else bills[idx] = out;
        if (!Plan.validate(Plan.p).ok) { if (isNew) bills.pop(); else bills[idx] = before; ui.toast('That change didn’t fit the plan, so nothing was saved'); return; }
        noteEdit('bills', before, out); Store.save(); api.close(); ui.toast('Saved'); after && after();
      };
      if (del) del.onclick = () => ui.ask({ title: 'Remove ' + it.name + '?', text: 'It comes off your bills and your free cash. You can add it back any time.', yes: 'Remove', danger: true }).then(ok => {
        if (!ok) return; bills.splice(idx, 1); noteEdit('bills', before, null); Store.save(); api.close(); after && after();
        ui.toast('Removed ' + it.name, { label: 'Undo', run: () => { bills.splice(idx, 0, before); noteEdit('bills', null, before); Store.save(); Opus.refresh(); } });
      });
      b.appendChild(btns);
    } });
  }

  /* ---------- put it on the tabs ---------- */
  const tabs = Opus.tabsAll ? Opus.tabsAll() : {};
  if (tabs.today) {
    const r0 = tabs.today.render;
    tabs.today.render = function (v, o) {
      const r = r0.call(this, v, o);
      try {
        const d = new Date();
        welcomeCard(v, d);
        if (!welcomeOpen()) keepCard(v);
        restButtons(v, d);
        // the routine can be changed right from Today
        const wc = [...v.querySelectorAll('.sec')].find(s => ((s.querySelector('.sh .t') || {}).textContent || '') === 'The week'); const card = wc && wc.querySelector('.card');
        if (card) {
          const row = h('<div class="row tap"><span class="tx"><b>Change your day</b><small>Times, days and items on Today</small></span>' + ui.icon('chev', 'chev ico') + '</div>');
          row.onclick = routineSheet; card.appendChild(row);
          const off = offList();
          if (off.length) {
            const names = off.map(id => { const x = (Plan.p.routine || []).find(y => y.id === id); return x ? x.title : id; });
            const r2 = h('<div class="row"><span class="tx"><b>Off Today</b><small></small></span><button class="btn ghost sm" type="button">Put back</button></div>');
            r2.querySelector('small').textContent = names.join(', ');
            r2.querySelector('button').onclick = () => { S().offToday = []; Store.save(); Opus.refresh(); ui.toast('Back on Today'); };
            card.appendChild(r2);
          }
        }
      } catch (e) { console.warn('opus: 1.46 today', e); }
      return r;
    };
  }
  if (tabs.growth) {
    const g0 = tabs.growth.render;
    tabs.growth.render = function (v, o) {
      if (growthPaused() && !peek) {
        try { v.appendChild(h('<div class="top"><span style="width:40px"></span><div class="eyebrow">GROWTH</div><span style="width:40px"></span></div>')); v.appendChild(pauseCard()); return; }
        catch (e) { console.warn('opus: 1.46 growth', e); }
      }
      peek = false;
      return g0.call(this, v, o);
    };
  }

  /* first open of 1.46 while still away: Growth was paused on Nov 30 at your word, so say so in the plan (Cassius reads it) */
  Opus.onBoot(() => {
    try {
      if (S().pause146) return; S().pause146 = true;
      const m = Plan.p.mind = Plan.p.mind || {}, la = lastActive();
      const set = !m.paused && !m.restart && la && la <= '2026-12-01' && (Plan.p.name || '') !== 'Example plan';
      if (set) m.paused = '2026-11-30';
      Store.save();
      if (set) setTimeout(() => Opus.refresh(), 0);
    } catch (e) { console.warn('opus: 1.46 pause', e); }
  });

  Opus.v3 = { lastActive, welcomeOpen, keep, routineSheet, billsSheet, growthPaused, restartGrowth, whoopStale, noteEdit };
})();
