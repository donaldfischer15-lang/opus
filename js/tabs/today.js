/* Today tab: the arch, the one next thing, the day in three parts, the week (review + trends). */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Plan = Opus.plan, Store = Opus.store, ui = Opus.ui, h = ui.h;

  /* What opens when you tap an item with its own flow. */
  function openFlow(it, after) {
    const done = () => { after && after(); };
    switch (it.kind) {
      case 'workout': return Opus.train && Opus.train.start(it.workout.id);
      case 'writing': return writeSheet(done);
      case 'review': return reviewSheet(done);
      case 'money': return Opus.money && Opus.money.checkIn();
      case 'prep': return Opus.food && Opus.food.prepSheet();
      case 'weigh': return Opus.food && Opus.food.weighIn();
      case 'foodlog': { const d = new Date(); return Opus.food && Opus.food.addFood(d, { after: () => { if (Plan.eatenOn(d).some(e => e.extra)) Plan.setChecked(d, it.id, true); Store.save(); done(); } }); }
      default: return null;
    }
  }
  const FLOW = { workout: 'Start', writing: 'Write', review: 'Begin', money: 'Open', prep: 'Open', weigh: 'Log', foodlog: 'Log' };

  function updateArch(root, items, d) {
    items = Plan.live(items, d); // "not today" and hair extras stay out of the day's count
    const n = items.length, filled = items.filter(it => Plan.isChecked(d, it.id)).length;
    const hero = root.querySelector('.hero');
    hero.querySelector('.n').textContent = filled;
    const order = []; { let l = 0, r = n - 1; while (l <= r) { order.push(l++); if (l <= r) order.push(r--); } }
    const lit = new Set(order.slice(0, filled));
    hero.querySelectorAll('.st').forEach((s, i) => { s.style.opacity = lit.has(i) ? 1 : .13; s.style.filter = lit.has(i) ? 'drop-shadow(0 0 3px rgba(242,211,160,.5))' : ''; });
    hero.classList.toggle('complete', n > 0 && filled === n);
    hero.querySelector('.lede').textContent = n > 0 && filled === n ? 'Keystone set. The day is built.' : lede(d) || (Plan.p.profile || {}).motto || '';
    root.querySelectorAll('.sec[data-part]').forEach(sec => {
      const ids = items.filter(it => it.part === sec.dataset.part).map(it => it.id);
      sec.querySelector('.c').textContent = ids.filter(id => Plan.isChecked(d, id)).length + ' / ' + ids.length;
    });
  }

  function nextCard(root, items, d) {
    const nx = Plan.nextThing(d);
    const old = root.querySelector('.next');
    let kicker = 'Up next' + (nx.time ? ' · ' + U.fmtTime(nx.time) : '');
    if (nx.overdue) kicker = 'Up next · <span class="late">' + U.fmtTime(nx.time) + '</span>';
    const action = nx.kind === 'sleep' ? '' : (FLOW[nx.kind] || (nx.open ? nx.openLabel || 'Open' : nx.kind === 'supp' ? 'Took them' : 'Done'));
    const el = h('<div class="next"><div class="body"><div class="k">' + kicker + '</div><div class="h">' + U.esc(nx.title) + '</div>' +
      (nx.detail ? '<div class="s">' + U.esc(nx.detail) + '</div>' : '') + '</div>' +
      (action ? '<button class="btn" type="button">' + action + '</button>' : '') + '</div>');
    if (action) el.querySelector('.btn').onclick = () => {
      if (FLOW[nx.kind]) openFlow(nx, () => refreshInPlace(root));
      else if (nx.open) nx.open(() => refreshInPlace(root));
      else { Plan.setChecked(d, nx.id, true); ui.buzz(10); refreshInPlace(root); }
    };
    dressNext(el, nx, d);
    if (old) old.replaceWith(el); else return el;
  }

  function fuelGaugeData(d) {
    d = d || new Date();
    const pl = Plan.dayMacros(d), ea = Plan.dayMacros(d, true);
    const tg = (Plan.p && Plan.p.food && Plan.p.food.targets) || {};
    const kcalGoal = Number(tg.kcal) > 0 ? Number(tg.kcal) : (pl.kcal > 0 ? pl.kcal : 0);
    const protGoal = Number(tg.protein) > 0 ? Number(tg.protein) : (pl.protein > 0 ? pl.protein : 0);
    const hasAny = kcalGoal > 0 || protGoal > 0 || ea.kcal > 0 || ea.protein > 0;
    if (!hasAny) return null;
    const kcal = Math.round(ea.kcal || 0), protein = Math.round(ea.protein || 0);
    const pGoal = Math.round(protGoal || 0), kGoal = Math.round(kcalGoal || 0);
    const pLeft = pGoal > 0 ? Math.max(0, pGoal - protein) : 0;
    const pct = pGoal > 0 ? U.clamp(protein / pGoal, 0, 1) : (kGoal > 0 ? U.clamp(kcal / kGoal, 0, 1) : 0);
    return { kcal, protein, kcalGoal: kGoal, proteinGoal: pGoal, proteinLeft: pLeft, pct, estimate: !!(pl.estimate || ea.estimate) };
  }

  function fuelGaugeCard(d) {
    const f = fuelGaugeData(d);
    if (!f) return null;
    const el = h('<div class="fuel-g"><div class="fg-tx"><div class="fg-top"><b class="num">' + f.protein + (f.proteinGoal ? ' / ' + f.proteinGoal : '') + ' g protein</b>' +
      '<span class="small num">' + f.kcal.toLocaleString('en-US') + (f.kcalGoal ? ' / ' + f.kcalGoal.toLocaleString('en-US') : '') + ' cal</span></div>' +
      '<div class="bar"><i style="width:' + Math.round(f.pct * 100) + '%"></i></div>' +
      (f.proteinGoal > 0 ? '<div class="small fg-sub">' + (f.proteinLeft > 0 ? f.proteinLeft + ' g protein left today' : 'Protein target hit') + '</div>' : '') +
      '</div><button class="btn ghost sm fg-add" type="button" aria-label="Log food">+ Log</button></div>');
    const btn = el.querySelector('.fg-add');
    if (btn && Opus.food && Opus.food.addFood) btn.onclick = () => Opus.food.addFood(d, { after: () => Opus.todayRefresh && Opus.todayRefresh() });
    else if (btn) btn.hidden = true;
    return el;
  }

  function moneyGlanceData(d) {
    d = d || new Date();
    if (!Opus.money || !Opus.money.latestCash || !Opus.money.freeOf) return null;
    const cash = Opus.money.latestCash();
    if (!cash) return null;
    const free = Opus.money.freeOf(cash);
    if (free == null || !isFinite(free)) return null;
    const payday = Opus.money.nextPayday ? Opus.money.nextPayday(d) : null;
    const daysToPay = payday ? Math.max(0, U.daysBetween(d, payday)) : null;
    const heldCount = Array.isArray(cash.held) ? cash.held.length : 0;
    return { free, payday, daysToPay, heldCount, asOf: cash.date || null };
  }

  function moneyGlancePill(d) {
    const m = moneyGlanceData(d);
    const payTxt = m ? (m.daysToPay === 0 ? 'Payday today' : m.daysToPay === 1 ? 'Payday tomorrow' : m.daysToPay != null ? 'Payday in ' + m.daysToPay + 'd' : '') : '';
    const subParts = [];
    if (m) {
      if (payTxt) subParts.push(payTxt);
      if (m.heldCount) subParts.push(m.heldCount + ' held');
    }
    const el = h(
      '<button class="mg-pill money-card" type="button" aria-label="Open Money">' +
        '<span class="mc-ico" aria-hidden="true">' + ui.icon('money', 'ico') + '</span>' +
        '<span class="mc-tx">' +
          '<span class="mg-k">Money</span>' +
          (m
            ? '<span class="mc-val"><b class="num">' + U.money(m.free) + '</b><span class="mc-sub">free cash' + (subParts.length ? ' · ' + U.esc(subParts.join(' · ')) : '') + '</span></span>'
            : '<span class="mc-val"><span class="mc-sub">Bills, spending &amp; debt</span></span>') +
        '</span>' +
        ui.icon('chev', 'chev ico') +
      '</button>'
    );
    el.onclick = () => {
      if (Opus.money && Opus.money.openSheet) Opus.money.openSheet();
      else if (Opus.go) Opus.go('money');
    };
    return el;
  }

  function refreshInPlace(root) {
    const d = new Date(), items = Plan.itemsFor(d);
    root.querySelectorAll('.row[data-id]').forEach(r => r.classList.toggle('done', Plan.isChecked(d, r.dataset.id)));
    updateArch(root, items, d); nextCard(root, items, d);
    const wg = root.querySelector('.wk-glance');
    if (wg) wg.replaceWith(weekGlanceStrip(d));
    const fg = root.querySelector('.fuel-g');
    const nfg = fuelGaugeCard(d);
    if (fg && nfg) fg.replaceWith(nfg);
    else if (fg && !nfg) fg.remove();
    const mc = root.querySelector('.money-card');
    if (mc) mc.replaceWith(moneyGlancePill(d));
  }
  Opus.todayRefresh = () => { if (Opus.current() === 'today') { const v = document.getElementById('view'); if (v.querySelector('.hero')) refreshInPlace(v); } };

  function weekGlanceData(d) {
    d = d || new Date();
    const ws = U.weekStart(d), todayK = U.key(d), out = [];
    for (let i = 0; i < 7; i++) {
      const dd = U.addDays(ws, i), k = U.key(dd);
      const its = Plan.live(Plan.itemsFor(dd), dd);
      const ck = Plan.checked(dd);
      const done = its.filter(it => ck.includes(it.id)).length;
      const total = its.length;
      const w = Plan.workoutFor(dd);
      const trained = (Store.data.workouts || []).some(x => x.date === k && !(w && Opus.training && Opus.training.isCustom(x)));
      out.push({
        date: dd, key: k, label: U.DAYS[dd.getDay()].slice(0, 2).toUpperCase(),
        isToday: k === todayK, future: k > todayK, done, total,
        pct: total ? done / total : 0, workout: w ? w.name : null, trained
      });
    }
    return out;
  }

  function weekGlanceStrip(d) {
    const days = weekGlanceData(d);
    const el = h('<div class="wk-glance" role="group" aria-label="This week"></div>');
    days.forEach(x => {
      const cls = 'wk-day' + (x.isToday ? ' today' : '') + (x.future ? ' fut' : '') + (x.trained ? ' tr-done' : x.workout ? ' tr-plan' : '');
      const lbl = U.DAY_NAMES[x.date.getDay()] + (x.workout ? ', ' + x.workout : '') + (x.total ? ', ' + x.done + ' of ' + x.total + ' done' : '');
      const btn = h('<button class="' + cls + '" type="button" aria-label="' + U.esc(lbl) + '"><span class="wk-d">' + x.label + '</span><span class="wk-bar"><i style="height:' + (x.future ? 0 : Math.round(x.pct * 100)) + '%"></i></span><span class="wk-tr" aria-hidden="true"></span></button>');
      btn.onclick = () => {
        if (!x.future) { dayPage(x.key); return; }
        let msg = U.DAY_NAMES[x.date.getDay()] + ': ' + (x.workout || 'Rest day');
        try {
          const bills = Opus.weekAhead ? Opus.weekAhead.gather(x.date).bills.filter(b => U.key(b.date) === x.key) : [];
          if (bills.length) msg += ' · ' + bills.length + (bills.length === 1 ? ' bill due' : ' bills due');
        } catch (e) {}
        ui.toast(msg);
      };
      el.appendChild(btn);
    });
    return el;
  }


  /* Mind · Spirit · Body daily check (mind.dailyCheck), on Today from its start date (Opus 1.56.0).
     Three one-tap check-offs stored in the same checks as the rest of Today, so chat check-offs (outbox "checks") tick them too.
     The week line counts days with all three done ("x of 7 this week"), never a streak. */
  function dailyCheckData(d) {
    const dc = ((Plan.p.mind || {}).dailyCheck);
    if (!dc || !Array.isArray(dc.items) || !dc.items.length) return null;
    d = d || new Date();
    const k = U.key(d);
    if (dc.start && k < dc.start) return null;
    const train = !!Plan.workoutFor(d);
    const items = dc.items.map(it => ({
      id: it.id, label: it.label || it.id,
      detail: it.id === 'msb-body' || it.body ? (train ? (it.trainingDetail || it.detail || '') : (it.restDetail || it.detail || '')) : (it.detail || ''),
      done: Plan.isChecked(d, it.id)
    }));
    const ws = U.weekStart(d);
    let full = 0, counted = 0;
    for (let i = 0; i < 7; i++) {
      const dd = U.addDays(ws, i), dk = U.key(dd);
      if (dc.start && dk < dc.start) continue;
      counted++;
      if (dc.items.every(it => Plan.isChecked(dd, it.id))) full++;
    }
    return { title: dc.title || 'Mind · Spirit · Body', note: dc.note || '', items, full, counted, doneToday: items.filter(x => x.done).length };
  }

  function dailyCheckCard(d) {
    const c = dailyCheckData(d);
    if (!c) return null;
    const el = h('<div class="msb card"><div class="msb-h"><b>' + esc(c.title) + '</b><span class="small num">' + c.full + ' of 7 this week</span></div>' +
      (c.note ? '<div class="small msb-n">' + esc(c.note) + '</div>' : '') + '<div class="msb-l"></div></div>');
    const list = el.querySelector('.msb-l');
    for (const it of c.items) {
      const isMind = it.id === 'msb-mind';
      const preview = isMind && U.key(d) === U.key() && Opus.growth && Opus.growth.todayPreview ? Opus.growth.todayPreview(d) : null;
      if (isMind && preview && preview.text) {
        const wrap = h('<div class="msb-i msb-mind-wrap' + (it.done ? ' done' : '') + '" data-id="' + esc(it.id) + '">' +
          '<button class="msb-ckbtn" type="button" aria-pressed="' + it.done + '" aria-label="' + esc(it.label) + '"><span class="ck sq">' + ui.CK + '</span></button>' +
          '<button class="msb-go" type="button" aria-label="' + esc(it.label + '. ' + preview.text + '. Open Growth.') + '"><span class="tx"><b>' + esc(it.label) + '</b><small class="msb-prev">' + esc(preview.text) + '</small></span><span class="msb-chev" aria-hidden="true">›</span></button></div>');
        wrap.querySelector('.msb-ckbtn').onclick = () => {
          const next = !Plan.isChecked(d, it.id);
          Plan.setChecked(d, it.id, next);
          const allDone = next && c.items.every(x => Plan.isChecked(d, x.id));
          ui.buzz(allDone ? 14 : next ? 10 : 6);
          if (allDone) ui.chime();
          Opus.refresh();
        };
        wrap.querySelector('.msb-go').onclick = () => {
          if (Opus.go) Opus.go('growth');
        };
        list.appendChild(wrap);
        continue;
      }
      const r = h('<button class="msb-i' + (it.done ? ' done' : '') + '" type="button" aria-pressed="' + it.done + '" data-id="' + esc(it.id) + '"><span class="ck sq">' + ui.CK + '</span><span class="tx"><b>' + esc(it.label) + '</b><small>' + esc(it.detail) + '</small></span></button>');
      r.onclick = () => {
        const next = !Plan.isChecked(d, it.id);
        Plan.setChecked(d, it.id, next);
        const allDone = next && c.items.every(x => Plan.isChecked(d, x.id));
        ui.buzz(allDone ? 14 : next ? 10 : 6);
        if (allDone) ui.chime();
        Opus.refresh();
      };
      list.appendChild(r);
    }
    return el;
  }

  /* this week's food upgrade, same card as Food */
  function foodUpgradeLine(d) {
    return Opus.food && Opus.food.upgradeCard ? Opus.food.upgradeCard(d) : null;
  }

  function render(v) {
    const d = new Date(), p = Plan.p, items = Plan.itemsFor(d);
    const dateLine = U.DAY_NAMES[d.getDay()] + ' · ' + U.roman(d.getDate()) + ' ' + U.MONTHS[d.getMonth()];
    const top = ui.tabHeader({
      eyebrow: dateLine,
      title: 'Today',
      actions: [
        Opus.daysOff && Opus.daysOff.button ? Opus.daysOff.button(d) : null,
        Opus.reset && Opus.reset.button ? Opus.reset.button() : null,
        Opus.memory && Opus.memory.button ? Opus.memory.button() : null
      ]
    });
    v.appendChild(top);
    const sw = Opus.sync && Opus.sync.noticeEl && Opus.sync.noticeEl();
    const notices = [];
    if (sw && !sw.hidden) notices.push(sw);

    const liveItems = Plan.live(items, d);
    const filled = liveItems.filter(it => Plan.isChecked(d, it.id)).length;
    const hero = h('<div class="hero">' + ui.arch(liveItems.length, filled) + '<div class="big"><div class="n num">' + filled + '</div><div class="l">OF ' + liveItems.length + ' DONE</div></div><div class="lede"></div></div>');
    v.appendChild(hero);
    v.appendChild(weekGlanceStrip(d));
    { const dc = dailyCheckCard(d); if (dc) v.appendChild(dc); }
    { const fu = foodUpgradeLine(d); if (fu) v.appendChild(fu); }
    if (Opus.daysOff) {
      const probe = document.createElement('div');
      Opus.daysOff.todayLine(probe, d);
      notices.push(...probe.children);
    }
    const mc = Opus.memory && Opus.memory.todayCard(d); if (mc) notices.push(mc);

    const rv = (Store.data.reviews || []).slice().sort((a, b) => b.weekOf.localeCompare(a.weekOf))[0];
    if (rv && rv.change && U.daysBetween(U.parseKey(rv.weekOf), d) < 8) {
      notices.push(h('<div class="change-line">This week’s change: <b>' + U.esc(rv.change) + '</b></div>'));
    }
    // Show at most one alert banner above Up next; tuck any additional notices into a compact fold below Up next
    if (notices.length) v.appendChild(notices[0]);

    v.appendChild(nextCard(v, items, d));
    if (notices.length > 1) {
      const more = h('<details class="fold td-more"><summary class="link">' + (notices.length - 1) + ' more ' + (notices.length === 2 ? 'notice' : 'notices') + '</summary><div class="td-more-b"></div></details>');
      const mb = more.querySelector('.td-more-b');
      notices.slice(1).forEach(el => mb.appendChild(el));
      v.appendChild(more);
    }
    if (!welcomeOpen() && S().welcomeShownOn !== todayKey()) afterNext(v, d);
    { const fg = fuelGaugeCard(d); if (fg) v.appendChild(fg); }
    { const mg = moneyGlancePill(d); if (mg) v.appendChild(mg); }
    if (Opus.oneoffs) Opus.oneoffs.todayCard(v, d);

    const workoutPreview = w => {
      if (!w || !Opus.training || !(w.blocks || []).length) return '';
      const b = w.blocks[0], name = Plan.exercise(b.ex).name.replace(/^(Back|Barbell|DB) /i, '');
      const s = Opus.training.suggest(b);
      const tPart = s.weight != null ? 'Target: ' + name + ' ' + U.wt(s.weight) + ' × ' + s.reps : 'Target: ' + name + ' ' + b.reps[0] + '–' + b.reps[1] + ' reps';
      const hist = Opus.training.sessionsFor(b.ex, true);
      if (!hist.length) return tPart;
      const sets = hist[0].sets, top = Math.max(...sets.map(x => x.weight || 0)), atTop = sets.filter(x => (x.weight || 0) === top);
      const lPart = 'Last: ' + (top ? U.wt(top) + ' × ' : '') + atTop.map(x => x.reps).join(', ');
      return tPart + ' · ' + lPart;
    };

    const numerals = { morning: 'I', workday: 'II', evening: 'III' };
    for (const part of Plan.PARTS) {
      const its = items.filter(it => it.part === part);
      if (!its.length) continue;
      const sec = h('<div class="sec" data-part="' + part + '"><div class="sh"><span class="r">' + numerals[part] + '</span><span class="t">' + Plan.partLabel(part, d) + '</span><span class="c num"></span></div><div class="card"></div></div>');
      const card = sec.querySelector('.card');
      for (const it of its) {
        const meal = it.kind === 'meal' && it.meal && Opus.food && Opus.food.eatSheet, multi = it.kind === 'supp' && (it.supps || []).length > 1 && Opus.supps, flow = !!FLOW[it.kind] || meal || multi || !!it.open;
        const ate = meal && Plan.isChecked(d, it.id) ? Opus.food.eatenLine(d, it) : null;
        const wkPrev = it.kind === 'workout' && it.workout ? workoutPreview(it.workout) : '';
        const readPrev = it.id === 'reading' && U.key(d) === U.key() && Opus.growth && Opus.growth.eveningDetail ? Opus.growth.eveningDetail(d) : '';
        const sub = ate || wkPrev || readPrev || it.detail || '';
        const row = h('<div class="row tap' + (Plan.isChecked(d, it.id) ? ' done' : '') + (ate ? ' part' : '') + '" data-id="' + U.esc(it.id) + '" role="checkbox" aria-checked="' + Plan.isChecked(d, it.id) + '" tabindex="0">' +
          '<button class="ck" type="button" aria-label="Mark done">' + ui.CK + '</button>' +
          '<span class="tx"><b>' + U.esc(it.title) + '</b>' + (sub ? '<small>' + U.esc(sub) + '</small>' : '') + '</span>' +
          '<span class="tm num">' + (it.time ? U.fmtTime(it.time) : '') + '</span>' + (flow ? ui.icon('chev', 'chev ico') : '<span class="chev-gap" aria-hidden="true"></span>') + '</div>');
        const toggle = () => {
          const on = !Plan.isChecked(d, it.id); Plan.setChecked(d, it.id, on);
          row.setAttribute('aria-checked', on);
          ui.buzz(on ? 10 : 6);
          refreshInPlace(v);
        };
        row.querySelector('.ck').onclick = e => { e.stopPropagation(); toggle(); };
        row.onclick = () => (meal ? Opus.food.eatSheet(d, it) : multi ? Opus.supps.takeSheet(d, it, () => refreshInPlace(v)) : it.open ? it.open(() => refreshInPlace(v)) : flow ? openFlow(it, () => refreshInPlace(v)) : toggle());
        row.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); row.click(); } };
        dressRow(row, it, d);
        card.appendChild(row);
      }
      v.appendChild(sec);
    }
    if (!items.length) v.appendChild(h('<div class="card pad empty"><div class="serif-h">A clear day</div>Nothing is planned for today. Add routine items in your plan file.</div>'));

    if (Opus.home && Opus.home.compactSection) v.appendChild(Opus.home.compactSection(d));
    tomorrow(v, d);
    augur(v);
    // the week
    const isRvDay = (p.review || {}).day === U.dayKey(d);
    const ws = U.key(U.weekStart(d));
    const thisRv = (Store.data.reviews || []).find(r => r.weekOf === ws);
    const wa = Opus.weekAhead, waDay = wa && wa.isDay(d);
    if (waDay) wa.section(v, 'IV');
    const week = h('<div class="sec"><div class="sh"><span class="r">' + (waDay ? 'V' : 'IV') + '</span><span class="t">The week</span></div><div class="card"></div></div>');
    const wc = week.querySelector('.card');
    if (wa && !waDay) {
      const waRow = h('<div class="row tap"><span class="tx"><b>Week ahead</b><small>Training, bills, payday and pet care for the next seven days</small></span>' + ui.icon('chev', 'chev ico') + '</div>');
      waRow.onclick = () => wa.sheet();
      wc.appendChild(waRow);
    }
    const rvRow = h('<div class="row tap"><span class="tx"><b>Weekly review</b><small>' +
      (thisRv ? 'Done for this week. Tap to read or edit.' : isRvDay ? 'Today. Five minutes: what worked, what slipped, one change.' : 'Sunday. Five minutes: what worked, what slipped, one change.') +
      '</small></span>' + ui.icon('chev', 'chev ico') + '</div>');
    rvRow.onclick = () => reviewSheet(() => refreshInPlace(v));
    wc.appendChild(rvRow);
    const tr = trendsMini();
    const trRow = h('<div class="row tap" style="flex-direction:column;align-items:stretch;gap:10px"><div style="display:flex;align-items:center;gap:14px"><span class="tx"><b>Trends</b><small>Body weight, lifts and debt over time</small></span>' + ui.icon('chev', 'chev ico') + '</div>' + tr + '</div>');
    trRow.onclick = () => trendsSheet();
    wc.appendChild(trRow);
    wc.appendChild(annalsRow());
    {
      const rr = h('<div class="row tap"><span class="tx"><b>Change your day</b><small>Times, days and items on Today</small></span>' + ui.icon('chev', 'chev ico') + '</div>');
      rr.onclick = routineSheet; wc.appendChild(rr);
      const off = offList();
      if (off.length) {
        const names = off.map(id => { const x = (Plan.p.routine || []).find(y => y.id === id); return x ? x.title : id; });
        const r2 = h('<div class="row"><span class="tx"><b>Off Today</b><small></small></span><button class="btn ghost sm" type="button">Put back</button></div>');
        r2.querySelector('small').textContent = names.join(', ');
        r2.querySelector('button').onclick = () => { S().offToday = []; Store.save(); Opus.refresh(); ui.toast('Back on Today'); };
        wc.appendChild(r2);
      }
    }
    v.appendChild(week);
    if (Opus.sync && Opus.sync.line()) {
      const sl = h('<p class="syncln" role="status"><i></i><span></span></p>');
      const paint = () => { sl.dataset.st = Opus.sync.status(); sl.querySelector('span').textContent = Opus.sync.line(); };
      paint(); Opus.sync.on(() => { if (sl.isConnected) paint(); });
      sl.onclick = () => Opus.openSettings();
      v.appendChild(sl);
    }

    updateArch(v, items, d);
    welcomeCard(v, d);
    if (!welcomeOpen()) keepCard(v);
    restButtons(v, d);
    afterToday(v);
  }

  /* ---------- trends ---------- */
  function weightPts() { return (Store.data.weights || []).slice().sort((a, b) => a.date.localeCompare(b.date)).map(w => ({ date: w.date, v: w.lb })); }
  function rolling(pts, days) {
    return pts.map(p => { const t = U.parseKey(p.date); const win = pts.filter(q => { const dd = U.daysBetween(U.parseKey(q.date), t); return dd >= 0 && dd < days; }); return { date: p.date, v: U.avg(win.map(q => q.v)) }; });
  }
  function trendsMini() {
    const w = weightPts();
    const lifts = Opus.training.mainLifts(); const lt = lifts.length ? Opus.training.trend(lifts[0]) : [];
    const debt = Opus.money ? Opus.money.debtHistory() : [];
    const cell = (k, v, pts) => '<div class="sp"><span class="k">' + k + '</span><span class="v">' + v + '</span>' + ui.spark(pts) + '</div>';
    const lname = lifts.length ? Plan.exercise(lifts[0]).name.replace(/^(Back|DB) /, '') : 'Lift';
    return '<div class="spark3">' +
      cell('Weight', w.length ? U.wt(w[w.length - 1].v) : '—', w.slice(-30)) +
      cell(lname, lt.length ? U.wt(lt[lt.length - 1].top.weight) + '×' + lt[lt.length - 1].top.reps : '—', lt.slice(-20)) +
      cell('Debt', debt.length ? U.money(debt[debt.length - 1].v) : '—', debt.slice(-20)) + '</div>';
  }
  function trendsSheet() {
    ui.sheet({
      title: 'Trends', kicker: 'Over time', full: true,
      render(api) {
        const b = api.body;
        const w = weightPts(); const goal = (Plan.p.food || {}).goal || {};
        const s1 = h('<div class="sec"><div class="sh"><span class="r">I</span><span class="t">Body weight</span><span class="c num"></span></div><div class="card pad"></div></div>');
        if (w.length >= 2) {
          const first = w[0], last = w[w.length - 1];
          const wk = Math.max(1, U.daysBetween(U.parseKey(first.date), U.parseKey(last.date)) / 7);
          const avg = rolling(w, 7);
          s1.querySelector('.c').textContent = U.wt(last.v - first.v) + ' lb · ' + U.num((last.v - first.v) / wk, 1) + '/wk';
          s1.querySelector('.card').appendChild(ui.chart(w, { target: goal.target, avg, fmt: v => U.wt(v) }));
          s1.querySelector('.card').appendChild(h('<p class="small">Dashed line: 7-day average, which smooths out water weight.' + (goal.target ? ' Goal ' + goal.target + ' lb.' : '') + '</p>'));
        } else s1.querySelector('.card').appendChild(h('<p class="empty">Log a few weigh-ins and the trend appears here.</p>'));
        b.appendChild(s1);

        const s2 = h('<div class="sec"><div class="sh"><span class="r">II</span><span class="t">Lifts</span><span class="c">best set, as est. 1-rep max</span></div><div class="card pad" style="display:flex;flex-direction:column;gap:18px"></div></div>');
        const lifts = Opus.training.mainLifts(); let any = false;
        for (const ex of lifts) {
          const pts = Opus.training.trend(ex).map(p => ({ date: p.date, v: p.v, note: U.wt(p.top.weight) + ' × ' + p.top.reps }));
          if (!pts.length) continue; any = true;
          const box = h('<div style="display:flex;flex-direction:column;gap:6px"><div class="trend th" style="flex-direction:row"><b>' + U.esc(Plan.exercise(ex).name) + '</b></div></div>');
          box.appendChild(ui.chart(pts, { h: 100, fmt: v => U.num(v, 0) }));
          s2.querySelector('.card').appendChild(box);
        }
        if (!any) s2.querySelector('.card').appendChild(h('<p class="empty">Finish a workout and your main lifts start charting.</p>'));
        b.appendChild(s2);

        const s3 = h('<div class="sec"><div class="sh"><span class="r">III</span><span class="t">Debt</span><span class="c">total of balances</span></div><div class="card pad"></div></div>');
        const dh = Opus.money ? Opus.money.debtHistory() : [];
        if (dh.length) s3.querySelector('.card').appendChild(ui.chart(dh, { fmt: v => U.money(v) }));
        else s3.querySelector('.card').appendChild(h('<p class="empty">Add your debt balances in Money. Each weekly check-in adds a point.</p>'));
        b.appendChild(s3);

        const s4 = h('<div class="sec"><div class="sh"><span class="r">IV</span><span class="t">Days</span><span class="c">share of the day done</span></div><div class="card pad"></div></div>');
        const pts = []; const firstKey = Object.keys(Store.data.checks).filter(k => (Store.data.checks[k] || []).length).sort()[0];
        for (let i = 27; i >= 0; i--) {
          const dd = U.addDays(new Date(), -i); const its = Plan.itemsFor(dd); if (!its.length) continue;
          if (!firstKey || U.key(dd) < firstKey) continue;
          const ck = Plan.checked(dd);
          pts.push({ date: U.key(dd), v: Math.round(its.filter(it => ck.includes(it.id)).length / its.length * 100) });
        }
        s4.querySelector('.card').appendChild(ui.chart(pts, { h: 100, fmt: v => U.num(v, 0) + '%' }));
        b.appendChild(s4);
      }
    });
  }

  /* ---------- weekly review ---------- */
  function weekStats(ws) {
    const days = []; for (let i = 0; i < 7; i++) days.push(U.addDays(ws, i));
    const today = U.key(); let total = 0, done = 0; const missed = {};
    for (const d of days) {
      if (U.key(d) > today) continue;
      for (const it of Plan.itemsFor(d)) {
        total++; if (Plan.isChecked(d, it.id)) done++;
        else { const k = it.kind === 'meal' ? it.title.split(':')[0] : it.title; missed[k] = (missed[k] || 0) + 1; }
      }
    }
    const planned = days.filter(d => Plan.workoutFor(d)).length;
    const wk = Store.data.workouts.filter(w => days.some(d => U.key(d) === w.date)).length;
    const top = Object.entries(missed).sort((a, b) => b[1] - a[1])[0];
    const ww = (Store.data.weights || []).filter(w => w.date >= U.key(ws) && w.date <= U.key(days[6])).sort((a, b) => a.date.localeCompare(b.date));
    const prevW = (Store.data.weights || []).filter(w => w.date < U.key(ws)).sort((a, b) => a.date.localeCompare(b.date)).pop();
    return { pct: total ? Math.round(done / total * 100) : null, planned, wk, missed: top, weight: ww.length ? ww[ww.length - 1].lb : null, prevW: prevW ? prevW.lb : null };
  }
  function reviewSheet(after) {
    let ws = U.weekStart(new Date());
    if (U.key(ws) === U.key() && (Plan.p.review || {}).day === U.dayKey(new Date())) ws = U.addDays(ws, -7); // reviewing on the week's first day looks back at the week that ended
    const wsk = U.key(ws);
    const qs = (Plan.p.review || {}).questions || ['What worked?', 'What slipped?', 'One change for next week'];
    const prev = (Store.data.reviews || []).filter(r => r.weekOf < wsk).sort((a, b) => b.weekOf.localeCompare(a.weekOf))[0];
    ui.sheet({
      title: 'Weekly review', kicker: 'Week of ' + U.fmtDateShort(ws), foot: true,
      render(api) {
        const b = api.body, st = weekStats(ws);
        const cur = (Store.data.reviews || []).find(r => r.weekOf === wsk) || {};
        b.appendChild(h('<div class="stats"><div class="stat"><span class="v">' + (st.pct == null ? '—' : st.pct + '%') + '</span><span class="k">Day done</span></div>' +
          '<div class="stat"><span class="v">' + st.wk + '/' + st.planned + '</span><span class="k">Workouts</span></div>' +
          '<div class="stat"><span class="v">' + (st.weight == null ? '—' : U.wt(st.weight)) + '</span><span class="k">Weight' + (st.weight != null && st.prevW != null ? ' ' + (st.weight - st.prevW >= 0 ? '+' : '') + U.wt(st.weight - st.prevW) : '') + '</span></div></div>'));
        if (st.missed && st.missed[1] >= 2) b.appendChild(h('<div class="banner gold">Slipped most: <b>' + U.esc(st.missed[0]) + '</b>, ' + st.missed[1] + ' times this week.</div>'));
        if (prev && prev.change) b.appendChild(h('<p class="note">Last week’s change was <b style="color:var(--gold-2);font-weight:500">' + U.esc(prev.change) + '</b>. Did it stick?</p>'));
        const keys = ['worked', 'slipped', 'change'];
        const fields = keys.map((k, i) => {
          const f = h('<div class="field"><label for="rv-' + k + '">' + U.esc(qs[i] || k) + '</label><textarea id="rv-' + k + '" class="input" rows="' + (k === 'change' ? 2 : 3) + '" style="min-height:' + (k === 'change' ? 64 : 88) + 'px"></textarea></div>');
          f.querySelector('textarea').value = cur[k] || (k === 'slipped' && st.missed && !cur[k] ? '' : '');
          b.appendChild(f); return f.querySelector('textarea');
        });
        const save = h('<button class="btn block" type="button">Save review</button>');
        save.onclick = () => {
          const r = { weekOf: wsk, worked: fields[0].value.trim(), slipped: fields[1].value.trim(), change: fields[2].value.trim(), saved: new Date().toISOString() };
          Store.data.reviews = (Store.data.reviews || []).filter(x => x.weekOf !== wsk).concat([r]);
          if ((Plan.p.review || {}).day) { const d = new Date(); if (U.dayKey(d) === Plan.p.review.day) Plan.setChecked(d, 'weekly-review', true); }
          Store.save(); api.close(); ui.toast('Review saved'); after && after();
          const lb = Store.data.settings.lastBackup;
          if (!lb || U.daysBetween(new Date(lb), new Date()) >= 7) setTimeout(() => ui.toast('Last backup was ' + (lb ? U.daysBetween(new Date(lb), new Date()) + ' days ago' : 'never'), { label: 'Back up', run: () => Opus.backupNow() }), 2800);
        };
        api.foot.appendChild(save);
        const past = (Store.data.reviews || []).filter(r => r.weekOf !== wsk).sort((a, b) => b.weekOf.localeCompare(a.weekOf)).slice(0, 6);
        if (past.length) {
          const s = h('<details class="fold"><summary class="sh"><span class="t">Earlier reviews</span><span class="c">' + past.length + '</span></summary><div class="card" style="margin-top:8px"></div></details>');
          past.forEach(r => s.querySelector('.card').appendChild(h('<div class="row"><span class="tx"><b>Week of ' + U.fmtDateShort(r.weekOf) + '</b><small>' + U.esc([r.worked && 'Worked: ' + r.worked, r.slipped && 'Slipped: ' + r.slipped, r.change && 'Change: ' + r.change].filter(Boolean).join(' · ')) + '</small></span></div>')));
          b.appendChild(s);
        }
      }
    });
  }

  /* ---------- writing practice ---------- */
  function countSentences(t) { const m = String(t).trim().match(/[^.!?]+[.!?]+(\s|$)/g); return m ? m.length : 0; }
  /* opts (from Growth): { prompt, kind: 'lesson', title, kicker } — a lesson answer is kept beside the day's writing, not over it */
  function writeSheet(after, opts) {
    opts = opts || {};
    const wr = ((Plan.p.mind || {}).writing) || {}; const need = opts.free ? 1 : (wr.sentences || 5); // free: an answer with no sentence goal (Growth's Recall)
    const kind = opts.kind || '';
    const dayNum = Math.floor(U.parseKey(U.key()).getTime() / 864e5);
    const prRes = Opus.growth && Opus.growth.resolvePrompts
      ? Opus.growth.resolvePrompts({
          explicitPrompt: opts.prompt,
          planPrompts: wr.prompts || [],
          growthPrompts: Opus.growth.prompts(),
          growthTodayPrompt: Opus.growth.todayPrompt(),
          growthUnit: Opus.growth.promptUnit ? Opus.growth.promptUnit() : null,
          courseCurrent: Opus.growth.currentUnit ? Opus.growth.currentUnit() : null,
          dayNum
        })
      : { prompts: opts.prompt ? [opts.prompt] : (wr.prompts || []), index: (wr.prompts || []).length ? dayNum % wr.prompts.length : 0 };
    const prompts = prRes.prompts;
    let pi = prRes.index;
    const today = opts.date || U.key(); // Growth can reopen an earlier day's piece to edit it in place
    const ref = opts.unit || opts.on || ''; // a course unit's piece or a reply is filed on that unit or note, one a day each
    const same = w => w.date === today && (w.kind || '') === kind && (w.unit || w.on || '') === ref;
    const existing = (Store.data.writing || []).find(same);
    if (!opts.prompt && existing && existing.prompt && prompts.includes(existing.prompt)) pi = prompts.indexOf(existing.prompt);
    const draftKey = [today, kind || 'free', ref || opts.lessonId || 'main'].join(':');
    const stObj = Store.data.settings = Store.data.settings || {};
    const wDrafts = stObj.writeDrafts = stObj.writeDrafts || {};
    const hasRef = !!(opts.reference && (opts.reference.body || opts.reference.takeaway));
    ui.sheet({
      title: opts.title || 'Write', kicker: opts.kicker || wr.goal || 'Writing practice', foot: true, full: hasRef,
      onClose: () => { if (ui.stopDictate) ui.stopDictate(); },
      render(api) {
        const b = api.body;
        const wrap = h('<div class="' + (hasRef ? 'wr-split' : 'wr-single') + '"></div>');
        if (hasRef) {
          const rf = opts.reference;
          const refEl = h('<details class="wr-ref" open><summary><span class="tag">' + U.esc(rf.form || 'Reference') + '</span><b>' + U.esc(rf.title || 'Source text') + '</b><span class="small">Hide / show</span></summary><div class="wr-ref-body"></div></details>');
          const rb = refEl.querySelector('.wr-ref-body');
          String(rf.body || '').split(/\n\s*\n/).filter(Boolean).forEach(par => {
            const p = h('<p></p>'); p.textContent = par.trim(); rb.appendChild(p);
          });
          if (rf.takeaway) {
            const tk = h('<div class="wr-ref-take"><div class="tag">Take with you</div><p></p></div>');
            tk.querySelector('p').textContent = rf.takeaway;
            rb.appendChild(tk);
          }
          wrap.appendChild(refEl);
        }
        const ed = h('<div class="wr-edit"></div>');
        const pr = h('<div class="card pad" style="display:flex;gap:12px;align-items:flex-start"><div style="flex:1"><div class="tag">' + U.esc(opts.tag || (kind === 'lesson' ? 'Cassius asks' : 'Today’s prompt')) + '</div><div class="serif-h" style="font-size:21px;margin-top:6px;line-height:1.3"></div></div><button class="mini" type="button" aria-label="Another prompt">' + ui.I.spark.replace(/^/, '<svg viewBox="0 0 24 24">') + '</svg></button></div>');
        const setP = () => { pr.querySelector('.serif-h').textContent = prompts[pi] || 'Write about anything from today.'; };
        if (prompts.length < 2) pr.querySelector('button').style.display = 'none';
        setP(); pr.querySelector('button').onclick = () => { pi = (pi + 1) % Math.max(1, prompts.length); setP(); };
        ed.appendChild(pr);
        const ta = h('<textarea class="input" id="write-text" style="min-height:' + (hasRef ? '28vh' : '38vh') + ';font-family:var(--serif);font-size:18px;line-height:1.55" placeholder="' + U.esc(opts.placeholder || 'Start with one plain sentence.') + '"></textarea>');
        ta.value = existing ? existing.text : (wDrafts[draftKey] || '');
        ed.appendChild(ta);
        const bar = h('<div class="wr-bar"><div class="small num" data-cnt></div><button class="btn quiet sm mic-btn" type="button" data-mic>Dictate</button></div>');
        const cnt = bar.querySelector('[data-cnt]');
        const micBtn = bar.querySelector('[data-mic]');
        ed.appendChild(bar);
        ed.appendChild(h('<p class="note">Clear writing: one idea per sentence, the point first, plain words. Read it once out loud before you save.</p>'));
        wrap.appendChild(ed);
        b.appendChild(wrap);
        if (opts.beforeFoot) b.appendChild(opts.beforeFoot);
        const save = h('<button class="btn block" type="button">' + U.esc(opts.saveLabel || 'Save') + '</button>');
        let dt = null;
        const upd = () => {
          const n = countSentences(ta.value), w = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
          cnt.textContent = opts.free ? w + ' words' : n + ' of ' + need + ' sentences · ' + w + ' words';
          cnt.style.color = n >= need ? 'var(--gold-2)' : '';
          if (ta.value) wDrafts[draftKey] = ta.value; else delete wDrafts[draftKey];
          clearTimeout(dt); dt = setTimeout(() => { try { Store.save(false); } catch (e) {} }, 300);
        };
        ta.addEventListener('input', upd); upd();
        if (micBtn && ui.dictate) ui.dictate(micBtn, ta, { onInput: upd });
        save.onclick = () => {
          if (ui.stopDictate) ui.stopDictate();
          const text = ta.value.trim(); if (!text) { api.close(); return; }
          delete wDrafts[draftKey];
          const nowIso = new Date().toISOString();
          const entry = { id: (existing && existing.id) || opts.id || U.uid(), date: today, text, words: text.split(/\s+/).length, sentences: countSentences(text), prompt: prompts[pi] || '' };
          if (existing) {
            if (existing.at) entry.at = existing.at;
            entry.editedAt = nowIso;
            if (existing.feel && !opts.getFeel) entry.feel = existing.feel;
          } else {
            entry.at = opts.at || nowIso;
          }
          if (kind) entry.kind = kind;
          if (opts.slot) entry.slot = opts.slot;
          if (opts.unit) entry.unit = opts.unit; else if (opts.on) entry.on = opts.on;
          if (opts.lessonId || (existing && existing.lessonId)) entry.lessonId = opts.lessonId || existing.lessonId;
          const feel = opts.getFeel ? opts.getFeel() : (opts.feel || null);
          if (feel) entry.feel = feel;
          Store.data.writing = (Store.data.writing || []).filter(w => !same(w)).concat([entry]);
          if (opts.onSave) opts.onSave(entry, { existing, wasNew: !existing });
          if (!opts.free && entry.sentences >= need && Plan.kindId('writing')) Plan.setChecked(new Date(), Plan.kindId('writing'), true);
          Store.save(); api.close();
          const msg = opts.free ? (opts.saved || 'Saved') : entry.sentences >= need ? 'Writing done for today' : 'Saved (' + (need - entry.sentences) + ' more sentences to finish)';
          ui.buzz(10); ui.toast(msg);
          after && after(entry);
        };
        api.foot.appendChild(save);
      }
    });
  }

  /* ---------- Today controls, Tomorrow, Augur, Annals, Welcome, Routine (folded from v2*.js & v3.js) ---------- */
  const esc = U.esc;
  const S = () => Store.data.settings;
  const todayKey = () => U.key();
  const offList = () => (S().offToday = S().offToday || []);
  const day3 = d => U.DAY_NAMES[d.getDay()].slice(0, 3) + ' ' + U.fmtDateShort(d);
  const hm = m => { m = Math.round(m); const hh = Math.floor(m / 60), mm = m % 60; return mm ? hh + 'h ' + U.pad(mm) + 'm' : hh + 'h'; };
  const T = Opus.training;
  const blockOf = ex => { for (const w of Object.values((Plan.p.training || {}).workouts || {})) for (const b of (w.blocks || [])) if (b.ex === ex) return b; return null; };
  const setsText = sets => { const by = new Map(); for (const s of sets) { const k = s.weight || 0; if (!by.has(k)) by.set(k, []); by.get(k).push(s.reps); } return [...by].map(([w, r]) => (w ? U.wt(w) + ' × ' : '') + r.join(', ')).join(' · '); };

  /* not today */
  function notToday(it, d) {
    Plan.setSkipped(d, it.id, true); ui.buzz(6); Opus.refresh();
    ui.toast('Not today: ' + String(it.title).split(':')[0], { label: 'Undo', run: () => { Plan.setSkipped(d, it.id, false); Opus.refresh(); } });
  }

  /* shared memory sections written by Grok ("Augur" and "Today") */
  function memSection(name) {
    const out = [], re = /^#{1,6}\s+(.+?)\s*$/; let on = false;
    for (const raw of String(Store.data.memory || '').split('\n')) {
      const m = re.exec(raw); if (m) { on = m[1].trim().toLowerCase() === name.toLowerCase(); continue; }
      if (!on) continue; const t = raw.replace(/^\s*[-*]\s+/, '').trim(); if (!t) continue;
      const who = /\((grok|cassius|claude|duet)[^)]*\)\s*$/i.exec(t);
      out.push({ text: t.replace(/\s*\((grok|cassius|claude|duet)[^)]*\)\s*$/i, '').trim(), by: who ? who[1][0].toUpperCase() + who[1].slice(1).toLowerCase() : 'Grok' });
    }
    return out;
  }

  /* holidays, firsts & the line under the arch */
  function holidayLine(d) {
    const name = U.holiday(d); if (!name) return null;
    const key = name.replace(/’/g, "'").toLowerCase(), rules = ((Plan.p.food || {}).rules || []).map(String);
    const free = rules.some(r => r.replace(/’/g, "'").toLowerCase().includes(key) && /free meal/i.test(r));
    return name + '.' + (free ? ' Your free meal.' : '');
  }
  const beforeWo = (a, w) => a.date < w.date || (a.date === w.date && String(a.started || '') < String(w.started || ''));
  function firstIn(w, ex) {
    const best = sets => sets.filter(s => s.ex === ex).reduce((b, s) => (U.e1rm(s.weight, s.reps) > U.e1rm(b.weight, b.reps) ? s : b), { weight: 0, reps: 0 });
    const mine = best(w.sets); if (!mine.weight) return null;
    const prior = Store.data.workouts.filter(a => a.id !== w.id && beforeWo(a, w) && a.sets.some(s => s.ex === ex)); if (!prior.length) return null;
    const top = Math.max(...prior.map(a => { const b = best(a.sets); return U.e1rm(b.weight, b.reps); }));
    return U.e1rm(mine.weight, mine.reps) > top + 1e-6 ? mine : null;
  }
  function firstsOn(k) {
    const out = [];
    for (const w of Store.data.workouts.filter(x => x.date === k)) for (const ex of new Set(w.sets.map(s => s.ex))) { const f = firstIn(w, ex); if (f) out.push({ ex, name: Plan.exercise(ex).name, set: f }); }
    return out;
  }
  const firstTag = () => '<span class="v2-first">A first</span>';
  const MILESTONES = { 7: 'Seven', 30: 'Thirty', 60: 'Sixty', 100: 'One hundred', 180: 'One hundred and eighty', 365: 'Three hundred and sixty-five' };
  function lede(d) {
    const hl = holidayLine(d); if (hl) return hl;
    for (const k of [U.key(d), U.key(U.addDays(d, -1))]) { const f = firstsOn(k)[0]; if (f) return f.name + ', ' + U.wt(f.set.weight) + ' × ' + f.set.reps + (k === U.key(d) ? '' : ' yesterday') + '. A first.'; }
    const n = U.daysBetween(U.parseKey(Plan.firstDay()), d); if (MILESTONES[n]) return MILESTONES[n] + ' days since your first log.';
    const kd = U.key(d), ml = memSection('Today').map(x => /^\[(\d{4}-\d{2}-\d{2})\]\s*(.+)$/.exec(x.text)).filter(m => m && m[1] === kd).pop();
    return ml ? ml[2].trim() : null;
  }

  /* Up next: Not today, Something else, inline weigh-in, Undo on Done, dated session adjustment */
  function dressNext(el, nx, d) {
    if (!nx || nx.kind === 'sleep' || !nx.id) { el.classList.add('v2-rest'); return; }
    const acts = h('<div class="v2-acts">' + (nx.kind === 'meal' && nx.meal && Opus.food ? '<button class="btn ghost sm" type="button" data-a="else">Something else</button>' : '') + '<button class="btn ghost sm" type="button" data-a="skip">Not today</button></div>');
    const e = acts.querySelector('[data-a="else"]'); if (e) e.onclick = () => Opus.food.eatSheet(d, nx);
    acts.querySelector('[data-a="skip"]').onclick = () => notToday(nx, d);
    el.classList.add('v2-next'); el.appendChild(acts);
    if (nx.kind === 'workout' && Opus.train && Opus.train.adjustLine) {
      const a = Opus.train.adjustLine(d);
      if (a) { const box = h('<div class="v2-wh"></div>'); box.appendChild(a); el.insertBefore(box, acts); }
    }
    const btn = el.querySelector(':scope > .btn');
    if (nx.kind === 'weigh' && btn) {
      const last = (Store.data.weights || []).slice().sort((a, b) => a.date.localeCompare(b.date)).pop();
      const row = h('<div class="v3-weigh"><input class="input num" inputmode="decimal" aria-label="Body weight in pounds" placeholder="' + (last ? U.wt(last.lb) : 'lb') + '"><span class="u">lb</span></div>');
      el.querySelector('.body').appendChild(row);
      const inp = row.querySelector('input');
      btn.textContent = 'Log';
      btn.onclick = ev => {
        ev.stopPropagation();
        const raw = inp.value.trim(); if (!raw) { Opus.food && Opus.food.weighIn(); return; }
        const val = parseFloat(raw.replace(',', '.')); if (!(val >= 50 && val <= 600)) { ui.toast('Enter your weight in pounds'); return; }
        const k = todayKey(), prev = (Store.data.weights || []).find(w => w.date === k);
        Store.data.weights = (Store.data.weights || []).filter(w => w.date !== k).concat([{ date: k, lb: val }]);
        Plan.setChecked(new Date(), nx.id, true); ui.buzz(12);
        ui.toast('Logged ' + U.wt(val) + ' lb', { label: 'Undo', run: () => { Store.data.weights = (Store.data.weights || []).filter(w => w.date !== k).concat(prev ? [prev] : []); Plan.setChecked(new Date(), nx.id, false); Opus.refresh(); } });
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
  }

  /* Still open */
  function afterNext(v, d) {
    const st = Plan.dayState(d); if (!st.stale.length) return;
    if (st.night) { v.appendChild(h('<div class="card v2-still"><div class="row"><span class="tx"><b>' + st.stale.length + (st.stale.length === 1 ? ' thing' : ' things') + ' left open today</b><small>Swipe them below, or let them go.</small></span></div></div>')); return; }
    const card = h('<div class="card v2-still"><div class="v2-cap">Still open</div></div>');
    for (const it of st.stale) {
      const flow = ['workout', 'writing', 'review', 'money', 'prep', 'weigh', 'foodlog'].includes(it.kind) || !!it.open;
      const r = h('<div class="row"><span class="tx"><b>' + esc(String(it.title).split(':')[0]) + '</b><small class="num">' + (it.time ? U.fmtTime(it.time) : Plan.partLabel(it.part, d)) + '</small></span><button class="btn ghost sm" type="button" data-a="did">' + (it.kind === 'meal' ? 'Ate it' : flow ? 'Open' : 'Did it') + '</button><button class="btn ghost sm" type="button" data-a="skip">Not today</button></div>');
      r.querySelector('[data-a="did"]').onclick = () => { if (flow) { it.open ? it.open(() => Opus.refresh()) : openFlow(it, () => Opus.refresh()); } else { Plan.setChecked(d, it.id, true); ui.buzz(10); Opus.refresh(); } };
      r.querySelector('[data-a="skip"]').onclick = () => notToday(it, d);
      card.appendChild(r);
    }
    v.appendChild(card);
  }

  /* rows: swipe right for done, left for not today */
  function dressRow(row, it, d) {
    row.dataset.noswipe = '1'; row.classList.add('v2-row');
    if (Plan.isSkipped(d, it.id)) { row.classList.add('skipped'); const tx = row.querySelector('.tx'); const sm = tx.querySelector('small') || tx.appendChild(document.createElement('small')); sm.textContent = 'Not today. Tap to bring it back.'; }
    let s = null, under = null;
    const clear = () => { row.style.transition = 'transform .28s cubic-bezier(.2,.7,.2,1)'; row.style.transform = ''; const u = under; under = null; setTimeout(() => { u && u.remove(); row.classList.remove('lifted'); if (row.parentElement) row.parentElement.classList.remove('v2-clip'); }, 280); };
    row.addEventListener('pointerdown', e => { if (e.target.closest('.ck')) return; s = { x: e.clientX, y: e.clientY, on: false }; });
    row.addEventListener('pointermove', e => {
      if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (!s.on) {
        if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        s.on = true; try { row.setPointerCapture(e.pointerId); } catch (err) {}
        under = h('<div class="v2-under"><span class="r">' + ui.CK + 'Done</span><span class="l">Not today</span></div>');
        under.style.top = row.offsetTop + 'px'; under.style.height = row.offsetHeight + 'px';
        row.parentElement.insertBefore(under, row); row.classList.add('lifted'); row.parentElement.classList.add('v2-clip');
      }
      const x = U.clamp(dx, -150, 150); row.style.transition = 'none'; row.style.transform = 'translateX(' + x + 'px)';
      under.dataset.dir = x > 0 ? 'r' : 'l'; under.classList.toggle('armed', Math.abs(x) >= 80);
    });
    const end = e => {
      if (!s) return; const was = s; s = null; if (!was.on) return;
      const dx = e.clientX - was.x; row.dataset.swiped = '1'; setTimeout(() => delete row.dataset.swiped, 400); clear();
      if (dx >= 80) setTimeout(() => { if (Plan.isSkipped(d, it.id)) Plan.setSkipped(d, it.id, false); if (!Plan.isChecked(d, it.id)) { Plan.setChecked(d, it.id, true); ui.buzz(12); ui.toast('Done: ' + String(it.title).split(':')[0], { label: 'Undo', run: () => { Plan.setChecked(d, it.id, false); Opus.refresh(); } }); } Opus.refresh(); }, 220);
      else if (dx <= -80) setTimeout(() => notToday(it, d), 220);
    };
    row.addEventListener('pointerup', end); row.addEventListener('pointercancel', end);
    row.addEventListener('click', e => {
      if (row.dataset.swiped) { e.stopImmediatePropagation(); e.preventDefault(); return; }
      if (Plan.isSkipped(d, it.id)) { e.stopImmediatePropagation(); e.preventDefault(); Plan.setSkipped(d, it.id, false); Opus.refresh(); }
    }, true);
  }

  /* tomorrow, shown once the evening is under way */
  function tomorrow(v, d) {
    const st = Plan.dayState(d); if (!st.night && st.m < Plan.partStarts(d).evening + 120) return;
    const t = U.addDays(d, 1), items = Plan.itemsFor(t).slice().sort((a, b) => Plan.effTime(a, t) - Plan.effTime(b, t)); if (!items.length) return;
    const s = h('<div class="sec v2-tom"><div class="sh"><span class="r">☽</span><span class="t">Tomorrow</span><span class="c">' + U.DAY_NAMES[t.getDay()] + '</span></div><div class="card"></div></div>'), card = s.querySelector('.card');
    const row = (day, title, small, right) => { const r = h('<div class="row wa-row"><span class="tag wa-d">' + day + '</span><span class="tx"><b></b>' + (small ? '<small></small>' : '') + '</span>' + (right ? '<span class="tm num"></span>' : '') + '</div>'); r.querySelector('b').textContent = title; if (small) r.querySelector('small').textContent = small; if (right) r.querySelector('.tm').textContent = right; return r; };
    const pack = items.find(it => /pack/i.test(it.title) && it.part === 'morning');
    if (pack) {
      const r = h('<div class="row tap' + (Plan.isChecked(t, pack.id) ? ' done' : '') + '"><button class="ck" type="button" aria-label="Mark done">' + ui.CK + '</button><span class="tx"><b>' + esc(pack.title) + ', tonight</b><small>Tick it now and it’s already done when you wake.</small></span></div>');
      r.onclick = () => { Plan.setChecked(t, pack.id, !Plan.isChecked(t, pack.id)); ui.buzz(10); Opus.refresh(); };
      card.appendChild(r);
    }
    const first = items[0], w = Plan.workoutFor(t), wi = items.find(i => i.kind === 'workout');
    card.appendChild(row('First', String(first.title).split(':')[0], '', first.time ? U.fmtTimeAP(first.time) : ''));
    card.appendChild(row('Train', w ? w.name + ': ' + (w.focus || 'session').toLowerCase() : 'Rest day', w ? Plan.workoutSummary(w) : 'No session planned.', w && wi && wi.time ? U.fmtTimeAP(wi.time) : ''));
    let bills = []; try { bills = Opus.weekAhead.gather(t).bills.filter(b => U.key(b.date) === U.key(t)); } catch (e) {}
    card.appendChild(row('Money', bills.length ? bills.map(b => b.name).join(', ') + ' comes out' : 'No bills go out', '', bills.length ? U.money(U.sum(bills.map(b => b.amount || 0)), { cents: true }) : ''));
    const sch = Plan.p.schedule || {}, lo = U.mins(sch.lightsOut), wk = U.mins(sch.wake);
    if (lo != null && wk != null) {
      const bed = (wk + 1440 - lo) % 1440, r = h('<div class="row wa-row"><span class="tag wa-d">Sleep</span><span class="tx"><b></b></span><span class="tm num"></span></div>');
      r.querySelector('b').textContent = hm(bed) + ' in bed if lights go out at ' + U.fmtTimeAP(sch.lightsOut);
      card.appendChild(r);
    }
    try {
      const low = Opus.food && Opus.food.supplies ? Opus.food.supplies().filter(x => x.low) : [];
      if (low.length) {
        const r = h('<div class="row wa-row"><span class="tag wa-d">Low</span><span class="tx"><b></b><small></small></span></div>');
        r.querySelector('b').textContent = low.map(x => x.su.name).join(', ');
        r.querySelector('small').textContent = low.map(x => 'about ' + U.num(x.left, 1) + (x.su.unit ? ' ' + x.su.unit : '') + ' left').join(' · ');
        card.appendChild(r);
      }
    } catch (e) {}
    if (Opus.train && Opus.train.adjustLine) { const a = Opus.train.adjustLine(t); if (a) s.appendChild(a); }
    v.appendChild(s);
  }

  /* the Augur */
  let sealN = 0;
  function seal(on, mark) {
    if (!on) return '<span class="v2-seal off" aria-hidden="true"></span>';
    const id = 'v2sg' + (++sealN); let d = '';
    for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, r = 21 + 1.7 * Math.cos(a * 14); d += (i ? 'L' : 'M') + (24 + r * Math.cos(a)).toFixed(2) + ' ' + (24 + r * Math.sin(a)).toFixed(2); }
    return '<svg class="v2-seal" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="' + id + '" cx="34%" cy="28%" r="80%"><stop offset="0" stop-color="#fbe3b6"/><stop offset=".5" stop-color="#cf9152"/><stop offset="1" stop-color="#6f4725"/></radialGradient></defs>' +
      '<path d="' + d + 'Z" fill="url(#' + id + ')"/><circle cx="24" cy="24" r="15.5" fill="none" stroke="rgba(27,18,10,.4)" stroke-width="1"/><circle cx="24" cy="24" r="14.2" fill="none" stroke="rgba(255,240,210,.35)" stroke-width=".7"/>' +
      '<text x="24" y="29.4" text-anchor="middle" font-family="Cinzel, serif" font-size="15" font-weight="600" fill="#2a1a0c">' + (mark || 'A') + '</text></svg>';
  }
  function lastOf(ex) { const hist = T.sessionsFor(ex); if (!hist.length) return null; const l = hist[0], top = Math.max(...l.sets.map(s => s.weight || 0)); return { date: l.date, top, at: l.sets.filter(s => (s.weight || 0) === top) }; }
  function pips(sets, hi, need) {
    let o = '<div class="v2-pips" role="img" aria-label="' + sets.map(s => s.reps).join(', ') + ' reps; ' + hi + ' on every set moves you up">';
    for (let i = 0; i < Math.max(need, sets.length); i++) { const r = sets[i] ? sets[i].reps : 0; o += '<span class="pc">'; for (let k = hi - 1; k >= 0; k--) o += '<i class="' + (k < r ? 'on' : '') + '"></i>'; o += '<b class="num">' + (sets[i] ? r : '–') + '</b></span>'; }
    return o + '</div>';
  }
  function grokReadings() {
    const out = [];
    for (const l of memSection('Augur')) {
      let t = l.text; const opens = /\[opens (\d{4}-\d{2}-\d{2})\]/i.exec(t), free = /\[free (-?\d+(?:\.\d+)?)\s*-\s*(-?\d+(?:\.\d+)?)\]/i.exec(t);
      t = t.replace(/\[[^\]]*\]\s*/g, '').trim();
      const noticed = /^noticed:\s*/i.test(t); t = t.replace(/^noticed:\s*/i, '');
      const [line, basis] = t.split(/\s*\|\s*/); if (!line) continue;
      out.push({ k: noticed ? 'Noticed' : free ? 'Money' : 'From ' + l.by, by: l.by, line, basis: basis || '', noticed, opens: opens ? opens[1] : null, free: free ? [Number(free[1]), Number(free[2])] : null });
    }
    return out;
  }
  function cashOn(k) {
    const c = (((Store.data.money || {}).cash) || []).filter(x => x.date >= k).sort((a, b) => a.date.localeCompare(b.date))[0]; if (!c) return null;
    let f = c.free; try { if (Opus.money && Opus.money.freeOf) { const x = Opus.money.freeOf(c); if (typeof x === 'number') f = x; } } catch (e) {}
    return typeof f === 'number' ? { date: c.date, free: f } : null;
  }
  function readings() {
    const out = [], d = new Date(), today = U.key();
    for (const ex of T.mainLifts()) {
      const b = blockOf(ex), l = lastOf(ex); if (!b || !l) continue;
      const s = T.suggest(b), name = Plan.exercise(ex).name, hi = b.reps[1];
      let line = null, to = null;
      if (s.kind === 'up') { to = s.weight; line = U.wt(to) + ' at your next session'; }
      else if (s.kind === 'hold' && s.weight) { to = T.step(ex, s.weight, 1); const short = l.at.slice(0, b.sets).reduce((n, x) => n + Math.max(0, hi - x.reps), 0) + Math.max(0, b.sets - l.at.length) * hi; line = U.wt(to) + ' is ' + short + (short === 1 ? ' rep' : ' reps') + ' away'; }
      if (!line) continue;
      const book = Store.data.augur = Store.data.augur || [], bid = ex + ':' + l.date;
      if (!book.some(x => x.id === bid)) { book.push({ id: bid, ex, from: l.date, made: U.key(), line, expect: s.kind === 'up' ? { kind: 'up', weight: to } : { kind: 'hold', weight: s.weight, reps: hi } }); Store.save(); }
      out.push({ ex, k: name, sealed: true, state: 'Opens next session', line, sub: 'Read from ' + (l.top ? U.wt(l.top) + ' × ' : '') + l.at.map(x => x.reps).join(', ') + ' on ' + U.fmtDateShort(l.date) + '. ' + hi + ' on every set moves you up.',
        draw: pips(l.at, hi, b.sets) + (T.hasPlates(ex) && Opus.train ? '<div class="v2-plates"><span class="v2-cap">' + U.wt(to) + ' on the bar</span>' + Opus.train.plateView(to, T.plateBase(ex)) + '</div>' : '') });
    }
    const ws = (Store.data.weights || []).slice().sort((a, b) => a.date.localeCompare(b.date)), goal = ((Plan.p.food || {}).goal || {}).target;
    if (ws.length && goal) {
      const span = U.daysBetween(U.parseKey(ws[0].date), d) + 1, avgOf = (a, b2) => U.avg(ws.filter(w => { const n = U.daysBetween(U.parseKey(w.date), d); return n >= a && n < b2; }).map(w => w.lb));
      const a7 = avgOf(0, 7), b7 = avgOf(7, 14);
      if (span >= 21 && a7 != null && b7 != null && a7 < b7 && a7 > goal) {
        const wks = (a7 - goal) / (b7 - a7), lo = U.addDays(d, Math.round(wks * 7 * .8)), hi2 = U.addDays(d, Math.round(wks * 7 * 1.25));
        out.push({ k: 'Weight', sealed: true, state: 'Opens ' + U.fmtDateShort(lo), line: goal + ' lb between ' + U.fmtDateShort(lo) + ' and ' + U.fmtDateShort(hi2), sub: 'Read from two weekly averages, ' + U.wt(b7) + ' then ' + U.wt(a7) + ' lb. The range is wide on purpose.' });
      } else {
        let dots = '<div class="v2-days" role="img" aria-label="day ' + Math.min(span, 21) + ' of 21">'; for (let i = 0; i < 21; i++) dots += '<i class="' + (i < span ? 'on' : '') + '"></i>'; dots += '</div>';
        out.push({ k: 'Weight', sealed: false, state: 'Day ' + Math.min(span, 21) + ' of 21', line: 'Not yet read', sub: ws.length + ' weigh-ins so far' + (a7 != null ? ', averaging ' + U.wt(a7) + ' lb this week' : '') + '. A date range for ' + goal + ' lb needs three weeks of mornings.', draw: dots });
      }
    }
    try {
      const r = Opus.money.debtFree();
      if (r && r.date) {
        const each = (r.each || []).filter(x => x.date && !x.paid), max = Math.max(1, ...each.map(x => x.months));
        let tl = '<div class="v2-line">'; each.forEach((x, i) => { tl += '<span class="' + (i % 2 ? 'lo' : '') + '" style="left:' + (4 + 82 * x.months / max).toFixed(1) + '%"><i></i><b>' + esc(x.name) + '</b><small>' + U.MONTHS[x.date.getMonth()].slice(0, 3) + ' ' + x.date.getFullYear() + '</small></span>'; }); tl += '</div>';
        out.push({ k: 'Debt', sealed: true, state: 'Moves with your pace', line: 'Debt-free around ' + U.MONTHS[r.date.getMonth()] + ' ' + r.date.getFullYear(), sub: r.pace && r.budget ? 'Read from ' + U.money(r.budget) + ' a week' + (r.pace.src === 'pace' ? ', your pace over the last ' + r.pace.n + ' weeks' : ', your plan') + '. Debts with no rate set count no interest.' : r.msg, draw: each.length > 1 ? tl : '' });
      }
    } catch (e) {}
    const extra = [];
    for (const g of grokReadings()) {
      if (g.noticed) continue;
      if (g.opens && g.opens <= today && g.free && cashOn(g.opens)) continue;
      extra.push({ k: g.k, sealed: true, mark: g.by[0], state: g.opens ? 'Opens ' + U.fmtDateShort(g.opens) : 'Sealed by ' + g.by, line: g.line, sub: (g.basis ? 'Read ' + g.basis + '. ' : '') + 'From ' + g.by + '.' });
    }
    if (!extra.length) out.push({ k: 'From Grok', sealed: false, state: 'Listening', line: 'Nothing sealed yet', sub: 'Grok can seal a reading by writing it under “Augur” in the shared memory. Until then every reading here is worked out on this phone.' });
    return out.concat(extra);
  }
  function opened() {
    const out = [], today = U.key();
    for (const x of Store.data.augur || []) {
      const later = T.sessionsFor(x.ex).filter(s => s.date > x.from).pop(); if (!later || !x.expect) continue;
      const top = Math.max(...later.sets.map(s => s.weight || 0)), at = later.sets.filter(s => (s.weight || 0) === top), minR = Math.min(...at.map(s => s.reps));
      const hit = x.expect.kind === 'up' ? top >= x.expect.weight : top >= x.expect.weight && minR >= x.expect.reps;
      out.push({ ex: x.ex, name: Plan.exercise(x.ex).name, line: x.line, hit, got: (top ? U.wt(top) + ' × ' : '') + at.map(s => s.reps).join(', '), date: later.date, from: x.from });
    }
    for (const g of grokReadings()) {
      if (!g.free || !g.opens || g.opens > today) continue;
      const c = cashOn(g.opens); if (!c) continue;
      const hit = c.free >= g.free[0] && c.free <= g.free[1];
      out.push({ name: g.by, line: g.line, hit, got: U.money(c.free) + ' free', date: c.date, from: null });
    }
    return out.sort((a, b) => b.date.localeCompare(a.date));
  }
  function noticedInto(b) {
    const ns = grokReadings().filter(g => g.noticed); if (!ns.length) return;
    const s = h('<div class="sec"><div class="sh"><span class="r">✦</span><span class="t">Noticed</span><span class="c num">' + ns.length + '</span></div><div class="card"></div></div>'), c = s.querySelector('.card');
    for (const n of ns) c.appendChild(h('<div class="row"><span class="tx"><b class="v2-notice">' + esc(n.line) + '</b><small>' + esc((n.basis ? n.basis + ' · ' : '') + 'from ' + n.by) + '</small></span></div>'));
    b.appendChild(s);
  }
  function readingCard(r, plain) {
    const el = h('<div class="card v2-reading' + (r.sealed ? '' : ' unread') + '">' + seal(r.sealed, r.mark) + '<div class="tx"><div class="vk"><span class="k">' + esc(r.k) + '</span><span class="w">' + esc(r.state) + '</span></div><div class="serif-h">' + esc(r.line) + '</div>' + (r.draw || '') + '<small>' + esc(r.sub) + '</small></div></div>');
    if (r.ex && !plain) { el.classList.add('tap'); el.onclick = () => liftPage(r.ex); }
    return el;
  }
  function augurSheet() {
    ui.sheet({ title: 'The Augur', kicker: 'What the record says is coming', full: true, render(api) {
      const b = api.body, rs = readings(), a = rs.filter(r => r.sealed), u = rs.filter(r => !r.sealed), nm = ['I', 'II', 'III']; let n = 0;
      const sec = (t, c) => h('<div class="sec"><div class="sh"><span class="r">' + nm[n++] + '</span><span class="t">' + t + '</span><span class="c num">' + c + '</span></div></div>');
      if (a.length) { const s = sec('Sealed', a.length); a.forEach(r => s.appendChild(readingCard(r))); b.appendChild(s); }
      if (u.length) { const s = sec('Not yet read', u.length); u.forEach(r => s.appendChild(readingCard(r))); b.appendChild(s); }
      const op = opened(), s3 = sec('The record', op.length ? op.filter(x => x.hit).length + ' of ' + op.length + ' came true' : '');
      if (op.length) { const c = h('<div class="card"></div>'); op.forEach(x => c.appendChild(h('<div class="row v2-rec">' + seal(true, x.hit ? '✓' : '×') + '<span class="tx"><b>' + esc(x.name + ': ' + x.line) + '</b><small>' + (x.from ? 'Sealed ' + U.fmtDateShort(x.from) + ', opened ' : 'Opened ') + U.fmtDateShort(x.date) + ' with ' + esc(x.got) + '. ' + (x.hit ? 'It came true.' : 'It did not.') + '</small></span></div>'))); s3.appendChild(c); }
      else s3.appendChild(h('<div class="card pad"><p class="small">None opened yet. A reading is sealed when it is made and opened on its day, right or wrong. Both kinds are kept here.</p></div>'));
      b.appendChild(s3);
      noticedInto(b);
      b.appendChild(h('<p class="small" style="padding:0 4px">Tap a lift to open its page. Nothing here is a promise. It is only what your own numbers point to.</p>'));
    } });
  }
  function augur(v) {
    const rs = readings(), a = rs.filter(r => r.sealed), top = a[0];
    const s = h('<div class="sec v2-aug"><div class="sh"><span class="r">✦</span><span class="t">The Augur</span><span class="c">' + (a.length ? a.length + ' sealed' : 'listening') + '</span></div></div>');
    const c = h('<button type="button" class="card v2-reading tap">' + seal(!!top, top && top.mark) + '<div class="tx"><div class="vk"><span class="k">' + esc(top ? top.k : 'Nothing read yet') + '</span><span class="w">' + esc(top ? top.state : '') + '</span></div><div class="serif-h">' + esc(top ? top.line : 'The record is still short') + '</div>' + (top && top.draw ? top.draw.split('<div class="v2-plates">')[0] : '') + '<small>' + (a.length > 1 ? esc(a.slice(1).map(r => r.k + ': ' + r.line.replace(/^Debt-free /, '')).join(' · ')) : 'Readings appear as your logs grow.') + '</small></div></button>');
    c.onclick = () => augurSheet();
    s.appendChild(c); v.appendChild(s);
  }

  /* the Annals, Works, lift/meal/bill/supplement pages */
  const aSec = (b, num, t, c) => { const s = h('<div class="sec"><div class="sh"><span class="r">' + num + '</span><span class="t">' + t + '</span><span class="c num">' + esc(c || '') + '</span></div><div class="card"></div></div>'); b.appendChild(s); return s.querySelector('.card'); };
  const aRow = (title, small, right, fn) => { const r = h('<div class="row' + (fn ? ' tap' : '') + '"><span class="tx"><b></b>' + (small ? '<small></small>' : '') + '</span>' + (right ? '<span class="tm num"></span>' : '') + (fn ? ui.icon('chev', 'chev ico') : '') + '</div>'); r.querySelector('b').textContent = title; if (small) r.querySelector('small').textContent = small; if (right) r.querySelector('.tm').textContent = right; if (fn) r.onclick = fn; return r; };
  const macLine = m => m && m.kcal != null ? Math.round(m.kcal) + ' cal · ' + Math.round(m.protein || 0) + ' P · ' + Math.round(m.carbs || 0) + ' C · ' + Math.round(m.fat || 0) + ' F' : 'No numbers yet';

  function liftPage(ex) {
    const name = Plan.exercise(ex).name, all = Store.data.workouts.filter(w => w.sets.some(s => s.ex === ex)).sort((a, b) => b.date.localeCompare(a.date));
    ui.sheet({ title: name, kicker: 'Its whole story', full: true, render(api) {
      const b = api.body;
      if (!all.length) { b.appendChild(h('<p class="empty">Nothing logged yet. The story starts with your first session.</p>')); return; }
      const pts = T.trend(ex).map(p => ({ date: p.date, v: p.v, note: U.wt(p.top.weight) + ' × ' + p.top.reps }));
      let bestW = null; for (const w of all) for (const s of w.sets) if (s.ex === ex && (!bestW || U.e1rm(s.weight, s.reps) > U.e1rm(bestW.weight, bestW.reps))) bestW = Object.assign({ date: w.date }, s);
      b.appendChild(h('<div class="stats"><div class="stat"><span class="v">' + all.length + '</span><span class="k">Sessions</span></div><div class="stat"><span class="v">' + (bestW && bestW.weight ? U.wt(bestW.weight) + '×' + bestW.reps : '—') + '</span><span class="k">Best set · ' + (bestW ? U.fmtDateShort(bestW.date) : '') + '</span></div><div class="stat"><span class="v">' + U.fmtDateShort(all[all.length - 1].date) + '</span><span class="k">First logged</span></div></div>'));
      if (pts.length >= 2) { const c = h('<div class="card pad"><div class="v2-cap" style="margin-bottom:8px">Best set each session, as est. 1-rep max</div></div>'); c.appendChild(ui.chart(pts, { h: 110, fmt: v => U.num(v, 0) })); b.appendChild(c); }
      const blk = blockOf(ex);
      if (blk) { const r = (readings() || []).find(x => x.ex === ex); if (r) { const s = h('<div class="sec"><div class="sh"><span class="r">I</span><span class="t">What comes next</span></div></div>'); s.appendChild(readingCard(r, true)); b.appendChild(s); } }
      const s = h('<div class="sec"><div class="sh"><span class="r">' + (blk ? 'II' : 'I') + '</span><span class="t">Every session</span><span class="c num">' + all.length + '</span></div><div class="card"></div></div>'), card = s.querySelector('.card');
      for (const w of all) {
        const sets = w.sets.filter(x => x.ex === ex);
        const row = h('<div class="row tap v2-story"><span class="tag wa-d">' + U.fmtDateShort(w.date) + '</span><span class="tx"><b class="num">' + esc(setsText(sets)) + '</b><small>' + esc(w.name) + '</small>' + (w.note ? '<small class="v2-note">“' + esc(String(w.note).split('\n')[0]) + '”</small>' : '') + '</span>' + ui.icon('chev', 'chev ico') + '</div>');
        if (firstIn(w, ex)) row.querySelector('b').insertAdjacentHTML('beforeend', firstTag());
        row.onclick = () => dayPage(w.date);
        card.appendChild(row);
      }
      b.appendChild(s);
    } });
  }
  function mealPage(id) {
    const m = Plan.meal(id); if (!m) return;
    ui.sheet({ title: m.name, kicker: 'Meal', full: true, render(api) {
      const b = api.body, x = Plan.macros(m);
      b.appendChild(h('<div class="stats"><div class="stat"><span class="v">' + (x && x.kcal != null ? Math.round(x.kcal) : '—') + '</span><span class="k">Calories</span></div><div class="stat"><span class="v">' + (x && x.protein != null ? Math.round(x.protein) + 'g' : '—') + '</span><span class="k">Protein</span></div><div class="stat"><span class="v">' + (m.slot ? m.slot[0].toUpperCase() + m.slot.slice(1) : '—') + '</span><span class="k">Slot</span></div></div>'));
      if (m.how) b.appendChild(h('<p class="lede" style="text-align:left;font-size:17px">' + esc(m.how) + '</p>'));
      const parts = Plan.partsOf(m);
      if (parts.length) { const c = aSec(b, 'I', 'What’s in it', parts.length + (parts.length === 1 ? ' part' : ' parts')); for (const p of parts) c.appendChild(aRow(p.name, p.macros ? macLine(p.macros) : '', U.num(p.amount, 1) + (p.unit ? ' ' + p.unit : ''))); }
      const log = (Store.data.eaten || []).filter(e => e.meal === id).sort((a, c2) => c2.date.localeCompare(a.date));
      const c = aSec(b, parts.length ? 'II' : 'I', 'When it went differently', log.length ? String(log.length) : '');
      if (log.length) for (const e of log.slice(0, 12)) c.appendChild(aRow(U.DAY_NAMES[U.parseKey(e.date).getDay()] + ', ' + U.fmtDateShort(e.date), e.skipped ? 'Skipped' : 'Ate ' + macLine(e.macros), '', () => dayPage(e.date)));
      else c.appendChild(h('<div class="row"><span class="tx"><small>Nothing logged against the plan for this meal. A tick with no changes means eaten as planned.</small></span></div>'));
      const rot = ((Plan.p.food || {}).rotation || {}).weeks || [], on = rot.filter(w => Object.values(w).includes(id)).map(w => w.name);
      b.appendChild(h('<p class="small" style="padding:0 4px">' + (on.length ? 'On the plan in ' + esc(on.join(', ')) + '.' : 'Not in the rotation right now.') + (x && x.estimate ? ' Numbers are estimates.' : '') + '</p>'));
    } });
  }
  function billPage(name) {
    const M = Plan.p.money || {}, bill = (M.bills || []).find(x => x.name === name); if (!bill) return;
    ui.sheet({ title: bill.name, kicker: bill.sub ? 'Subscription' : 'Bill', full: true, render(api) {
      const b = api.body, today = new Date();
      let next = null; if (bill.dueDay) { next = new Date(today.getFullYear(), today.getMonth(), Number(bill.dueDay)); if (U.key(next) < U.key(today)) next = new Date(today.getFullYear(), today.getMonth() + 1, Number(bill.dueDay)); }
      const perYear = bill.amount == null ? null : bill.every === 'week' ? bill.amount * 52 : bill.every === 'year' ? bill.amount : bill.amount * 12;
      b.appendChild(h('<div class="stats"><div class="stat"><span class="v">' + U.money(bill.amount, { cents: true }) + '</span><span class="k">Every ' + esc(bill.every || 'month') + '</span></div><div class="stat"><span class="v">' + (next ? U.fmtDateShort(next) : '—') + '</span><span class="k">Next due</span></div><div class="stat"><span class="v">' + (perYear == null ? '—' : U.money(perYear)) + '</span><span class="k">A year of it</span></div></div>'));
      const c1 = aSec(b, 'I', 'Details', '');
      c1.appendChild(aRow('Comes out of', '', bill.account || 'Not set yet'));
      c1.appendChild(aRow('Due day', '', bill.dueDay ? 'the ' + bill.dueDay + (['th', 'st', 'nd', 'rd'][bill.dueDay % 10 > 3 || (bill.dueDay > 10 && bill.dueDay < 14) ? 0 : bill.dueDay % 10]) : 'Not set yet'));
      const debt = (M.debts || []).find(d => d.name === bill.name); if (debt) c1.appendChild(aRow('Also a debt', debt.balance != null ? 'Balance ' + U.money(debt.balance, { cents: true }) : '', ''));
      const key = String(bill.name).toLowerCase().split(/[ (]/)[0], paid = [];
      for (const w of ((Store.data.money || {}).weeks || [])) for (const x of (w.bills || [])) if (String(x.name).toLowerCase().startsWith(key)) paid.push({ week: w.weekEnding, amount: x.amount, name: x.name });
      paid.sort((a, c) => c.week.localeCompare(a.week));
      const c2 = aSec(b, 'II', 'Times it came out', paid.length ? String(paid.length) : '');
      if (paid.length) for (const p of paid) c2.appendChild(aRow('Week ending ' + U.fmtDateShort(p.week), p.name !== bill.name ? p.name : '', U.money(p.amount, { cents: true })));
      else c2.appendChild(h('<div class="row"><span class="tx"><small>No money week has shown it yet.</small></span></div>'));
    } });
  }
  function suppPage(id) {
    const s = (Opus.supps ? Opus.supps.list() : []).find(x => x.id === id); if (!s) return;
    ui.sheet({ title: s.name, kicker: 'Supplement', full: true, render(api) {
      const b = api.body, today = new Date(), taken = new Set((Store.data.supps || []).filter(x => x.supp === id).map(x => x.date));
      b.appendChild(h('<div class="stats"><div class="stat"><span class="v">' + esc(s.dose || '—') + '</span><span class="k">Dose</span></div><div class="stat"><span class="v">' + taken.size + '</span><span class="k">Days taken</span></div><div class="stat"><span class="v">' + (s.since ? U.fmtDateShort(s.since) : '—') + '</span><span class="k">Since</span></div></div>'));
      let dots = '<div class="v2-days v2-days14" role="img" aria-label="last 14 days">'; for (let i = 13; i >= 0; i--) { const k = U.key(U.addDays(today, -i)); dots += '<i class="' + (taken.has(k) ? 'on' : '') + '" title="' + k + '"></i>'; } dots += '</div>';
      b.appendChild(h('<div class="card pad"><div class="v2-cap" style="margin-bottom:8px">Last 14 days, today on the right</div>' + dots + '</div>'));
      const c1 = aSec(b, 'I', 'Details', '');
      c1.appendChild(aRow('When', '', (s.part ? s.part[0].toUpperCase() + s.part.slice(1) : '—') + (s.time ? ' · ' + U.fmtTimeAP(s.time) : '')));
      if (s.note) c1.appendChild(aRow('Note', s.note, ''));
      if (s.confirm) c1.appendChild(aRow('Dose to confirm', 'Recorded from memory. Check it against the label or your prescriber.', ''));
      const facts = s.label && Array.isArray(s.label.facts) ? s.label.facts : [];
      if (facts.length) { const c2 = aSec(b, 'II', 'On the label', s.label.serving || ''); for (const f of facts) c2.appendChild(aRow(f.name, '', f.amount + ' ' + f.unit + (f.dv != null ? ' · ' + f.dv + '%' : ''))); }
    } });
  }
  function dayFacts(k) {
    const d = U.parseKey(k), D = Store.data, items = Plan.live(Plan.itemsFor(d), d), done = items.filter(it => Plan.isChecked(d, it.id)).length;
    return { d, items, done, share: items.length ? done / items.length : 0, workouts: D.workouts.filter(w => w.date === k), weight: (D.weights || []).find(w => w.date === k) || null,
      eaten: Plan.eatenOn(k), writing: (D.writing || []).filter(w => w.date === k), kept: (D.kept || []).filter(x => x.date === k),
      receipts: (D.receipts || []).filter(r => r.date === k), cash: ((D.money || {}).cash || []).find(c => c.date === k) || null, supps: (D.supps || []).filter(s => s.date === k).length,
      any: !!((D.checks[k] || []).length || D.workouts.some(w => w.date === k) || (D.weights || []).some(w => w.date === k)) };
  }
  function works(open) {
    const today = new Date(), first = U.weekStart(U.parseKey(Plan.firstDay())), weeks = [];
    for (let w = new Date(first); U.key(w) <= U.key(today); w = U.addDays(w, 7)) weeks.push(new Date(w));
    const cx = 60, cy = 62, R1 = 52, R2 = 37;
    let html = '';
    for (const ws of weeks) {
      let p = '';
      for (let i = 0; i < 7; i++) {
        const d = U.addDays(ws, i), k = U.key(d), fut = k > U.key(today), f = fut ? null : dayFacts(k), g = .02;
        const t0 = Math.PI - (i / 7) * Math.PI, t1 = Math.PI - ((i + 1) / 7) * Math.PI, pt = (r, t) => (cx + r * Math.cos(t)).toFixed(2) + ',' + (cy - r * Math.sin(t)).toFixed(2);
        const op = !f || !f.any ? .1 : (.3 + .7 * f.share).toFixed(2);
        p += '<path' + (f && f.any ? ' data-k="' + k + '" tabindex="0" role="button" aria-label="' + U.fmtDateShort(d) + '"' : '') + ' d="M' + pt(R1, t0 - g) + ' A' + R1 + ' ' + R1 + ' 0 0 1 ' + pt(R1, t1 + g) + ' L' + pt(R2, t1 + g) + ' A' + R2 + ' ' + R2 + ' 0 0 0 ' + pt(R2, t0 - g) + 'Z" fill="url(#v2wg)" stroke="' + (k === U.key(today) ? '#fff0d2' : 'rgba(214,163,94,.35)') + '" stroke-width="' + (k === U.key(today) ? 1.4 : .7) + '" opacity="' + op + '"/>';
      }
      html += '<div class="wk"><svg viewBox="0 0 120 96" aria-hidden="false"><rect x="4" y="62" width="19" height="26" fill="url(#v2wg)" opacity=".22"/><rect x="97" y="62" width="19" height="26" fill="url(#v2wg)" opacity=".22"/><line x1="0" y1="88.5" x2="120" y2="88.5" stroke="rgba(214,163,94,.45)"/>' + p + '</svg><span>' + U.fmtDateShort(ws) + '</span></div>';
    }
    const el = h('<div class="sec v2-works"><div class="sh"><span class="r">✦</span><span class="t">The Works</span><span class="c">' + weeks.length + (weeks.length === 1 ? ' arch' : ' arches') + '</span></div>' +
      '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="v2wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2d3a0"/><stop offset="1" stop-color="#9a6a3e"/></linearGradient></defs></svg>' +
      '<div class="card v2-aq" data-noswipe="1"><div class="run">' + html + '</div></div><p class="small" style="padding:0 4px">Opus means work. Each week is an arch and each day a stone, brighter the fuller the day. Tap a stone to open it.</p></div>');
    el.querySelectorAll('[data-k]').forEach(x => { x.onclick = () => open(x.dataset.k); });
    setTimeout(() => { const r = el.querySelector('.v2-aq'); if (r) r.scrollLeft = r.scrollWidth; }, 60);
    return el;
  }
  function dayPage(k) {
    const f = dayFacts(k), d = f.d;
    ui.sheet({ title: U.DAY_NAMES[d.getDay()] + ', ' + U.fmtDateShort(d), kicker: 'The Annals', full: true, render(api) {
      const b = api.body, nm = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']; let n = 0;
      const sec = (t, c) => aSec(b, nm[n++], t, c);
      b.appendChild(h('<div class="hero v2-dayhero">' + ui.arch(Math.max(1, f.items.length), f.done) + '<div class="big"><div class="n num">' + f.done + '</div><div class="l">OF ' + f.items.length + ' DONE</div></div></div>'));
      if (f.weight) sec('Body', '').appendChild(aRow('Weighed ' + U.wt(f.weight.lb) + ' lb', '', ''));
      if (f.workouts.length) {
        const c = sec('Training', f.workouts.map(x => x.name).join(', '));
        for (const wo of f.workouts) { const exs = [...new Set(wo.sets.map(s => s.ex))]; for (const ex of exs) { const r = aRow(Plan.exercise(ex).name, setsText(wo.sets.filter(s => s.ex === ex)), '', () => liftPage(ex)); if (firstIn(wo, ex)) r.querySelector('b').insertAdjacentHTML('beforeend', firstTag()); c.appendChild(r); } if (wo.note) c.appendChild(h('<div class="row"><span class="tx"><small class="v2-note">“' + esc(String(wo.note).split('\n')[0]) + '”</small></span></div>')); }
      }
      const meals = f.items.filter(it => it.kind === 'meal' && it.meal), extras = f.eaten.filter(e => e.extra);
      if (meals.length || extras.length) {
        const m = Plan.dayMacros(d, true), c = sec('Food', m.kcal ? Math.round(m.kcal).toLocaleString('en-US') + ' cal · ' + Math.round(m.protein) + ' g protein' : '');
        for (const it of meals) { const on = Plan.isChecked(d, it.id), e = Plan.eatenEntry(d, it.id); c.appendChild(aRow(it.title, on ? (e && e.macros ? 'Changed: ' + Math.round(e.macros.kcal) + ' cal' : 'Eaten as planned') : e && e.skipped ? 'Skipped' : 'Not marked', it.time ? U.fmtTime(it.time) : '', () => mealPage(it.meal.id))); }
        if (extras.length) c.appendChild(aRow(extras.length + ' other ' + (extras.length === 1 ? 'thing' : 'things') + ' logged', extras.map(e => e.name).slice(0, 6).join(', ') + (extras.length > 6 ? '…' : ''), ''));
      }
      if (f.cash || f.receipts.length) { const c = sec('Money', ''); if (f.cash) { let free = f.cash.free; try { if (Opus.money.freeOf) free = Opus.money.freeOf(f.cash); } catch (e) {} if (typeof free === 'object' && free) free = free.free; c.appendChild(aRow('Free cash ' + (typeof free === 'number' ? U.money(free) : '—'), f.cash.note ? String(f.cash.note).split('. ')[0] + '.' : '', '')); } for (const rc of f.receipts) c.appendChild(aRow(rc.store, rc.items.length + ' items', U.money(rc.total, { cents: true }))); }
      if (f.writing.length || f.kept.length) { const c = sec('Mind', ''); for (const wr of f.writing) c.appendChild(aRow(wr.kind ? wr.kind[0].toUpperCase() + wr.kind.slice(1) + ' answer' : 'Writing', '“' + String(wr.text).slice(0, 110) + (String(wr.text).length > 110 ? '…' : '') + '”', wr.words + ' words')); for (const kp of f.kept) c.appendChild(aRow('Kept a line', '“' + String(kp.text).slice(0, 90) + (String(kp.text).length > 90 ? '…' : '') + '”', '')); }
      const left = f.items.filter(it => !Plan.isChecked(d, it.id) && it.kind !== 'meal');
      const c = sec('The day', f.done + ' of ' + f.items.length);
      for (const it of f.items.filter(it => Plan.isChecked(d, it.id) && it.kind !== 'meal')) c.appendChild(h('<div class="row done"><span class="ck on" aria-hidden="true">' + ui.CK + '</span><span class="tx"><b>' + esc(it.title) + '</b></span></div>'));
      if (left.length) c.appendChild(aRow(left.length + ' not marked', left.map(it => String(it.title).split(':')[0]).join(', '), ''));
      if (f.supps) c.appendChild(aRow(f.supps + ' supplements taken', '', ''));
      if (!f.any) b.appendChild(h('<p class="empty">Nothing was logged this day.</p>'));
    } });
  }
  function annals() {
    const today = new Date(), first = U.parseKey(Plan.firstDay()); let month = new Date(today.getFullYear(), today.getMonth(), 1);
    ui.sheet({ title: 'The Annals', kicker: 'Every day you have logged', full: true, render(api) {
      const b = api.body;
      const draw = () => {
        b.innerHTML = '';
        const days = []; for (let x = new Date(first); U.key(x) <= U.key(today); x = U.addDays(x, 1)) days.push(U.key(x));
        const facts = days.map(dayFacts), tr = facts.reduce((n, f) => n + f.workouts.length, 0);
        b.appendChild(h('<div class="stats"><div class="stat"><span class="v">' + days.length + '</span><span class="k">Days kept</span></div><div class="stat"><span class="v">' + tr + '</span><span class="k">Sessions</span></div><div class="stat"><span class="v">' + facts.reduce((n, f) => n + f.done, 0) + '</span><span class="k">Things done</span></div></div>'));
        b.appendChild(works(dayPage));
        const head = h('<div class="v2-calh"><button type="button" class="icon-btn" aria-label="Earlier month">‹</button><span class="eyebrow">' + U.MONTHS[month.getMonth()] + ' ' + month.getFullYear() + '</span><button type="button" class="icon-btn" aria-label="Later month">›</button></div>');
        const [pv, nx] = head.querySelectorAll('button');
        pv.disabled = month <= new Date(first.getFullYear(), first.getMonth(), 1); nx.disabled = month >= new Date(today.getFullYear(), today.getMonth(), 1);
        pv.onclick = () => { month = new Date(month.getFullYear(), month.getMonth() - 1, 1); draw(); }; nx.onclick = () => { month = new Date(month.getFullYear(), month.getMonth() + 1, 1); draw(); };
        b.appendChild(head);
        const g = h('<div class="v2-cal" data-noswipe="1"></div>');
        'SMTWTFS'.split('').forEach(x => g.appendChild(h('<span class="dw">' + x + '</span>')));
        for (let i = 0; i < month.getDay(); i++) g.appendChild(h('<span></span>'));
        const dim = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
        for (let n = 1; n <= dim; n++) {
          const dt = new Date(month.getFullYear(), month.getMonth(), n), k = U.key(dt), inRange = k >= U.key(first) && k <= U.key(today);
          if (!inRange) { g.appendChild(h('<span class="cd off"><b>' + n + '</b></span>')); continue; }
          const f = dayFacts(k), lvl = f.share >= .85 ? 4 : f.share >= .6 ? 3 : f.share >= .3 ? 2 : f.share > 0 ? 1 : 0;
          const c = h('<button type="button" class="cd l' + lvl + (k === U.key(today) ? ' now' : '') + '" aria-label="' + U.fmtDateShort(dt) + ', ' + f.done + ' of ' + f.items.length + ' done"><b>' + n + '</b><i>' + (f.workouts.length ? '<u class="t"></u>' : '') + (f.weight ? '<u></u>' : '') + (f.writing.length ? '<u></u>' : '') + '</i></button>');
          c.onclick = () => dayPage(k); g.appendChild(c);
        }
        b.appendChild(g);
        b.appendChild(h('<p class="small" style="padding:0 4px">A brighter stone is a fuller day. The marks under a date are a session, a weigh-in and a piece of writing. Tap any day to open it.</p>'));
        const s = h('<div class="sec"><div class="sh"><span class="r">I</span><span class="t">Lifts</span><span class="c">each has its own page</span></div><div class="card"></div></div>'), card = s.querySelector('.card');
        const exs = [...new Set(Store.data.workouts.flatMap(w => w.sets.map(x => x.ex)))];
        for (const ex of exs) { const hist = T.sessionsFor(ex); const r = h('<div class="row tap"><span class="tx"><b>' + esc(Plan.exercise(ex).name) + '</b><small class="num">' + esc('Last: ' + setsText(hist[0].sets) + ' · ' + U.fmtDateShort(hist[0].date)) + '</small></span><span class="tm num">' + hist.length + '×</span>' + ui.icon('chev', 'chev ico') + '</div>'); r.onclick = () => liftPage(ex); card.appendChild(r); }
        if (exs.length) b.appendChild(s);
        const rw = Plan.rotationWeek(new Date()), meals = rw ? ['breakfast', 'lunch', 'snack', 'dinner'].map(sl => Plan.meal(rw.week[sl])).filter(Boolean) : [];
        if (meals.length) { const mc = aSec(b, 'II', 'Meals', 'this week'); for (const m of meals) mc.appendChild(aRow(m.name, macLine(Plan.macros(m)), '', () => mealPage(m.id))); }
        const bills = ((Plan.p.money || {}).bills || []);
        if (bills.length) { const bc = aSec(b, 'III', 'Bills', String(bills.length)); for (const x of bills) bc.appendChild(aRow(x.name, x.dueDay ? 'Due the ' + x.dueDay : 'No due day yet', U.money(x.amount, { cents: true }), () => billPage(x.name))); }
        const sp = Opus.supps ? Opus.supps.list().filter(x => x.active !== false) : [];
        if (sp.length) { const sc = aSec(b, 'IV', 'Supplements', String(sp.length)); for (const x of sp) sc.appendChild(aRow(x.name, x.dose || 'Dose not set', x.part || '', () => suppPage(x.id))); }
      };
      draw();
    } });
  }
  function annalsRow() {
    const r = h('<div class="row tap"><span class="tx"><b>The Annals</b><small>Every day you’ve logged, and a page for every lift</small></span>' + ui.icon('chev', 'chev ico') + '</div>');
    r.onclick = () => annals(); return r;
  }

  /* welcome back, keep-it prompt, rest buttons */
  const AWAY = 7;
  function awaySince() { const la = Plan.lastActive(); if (!la) return null; return U.daysBetween(U.parseKey(la), new Date()) >= AWAY ? la : null; }
  function welcomeOpen() { const la = awaySince(); return !!la && S().welcomeFor !== la; }
  function welcomeCard(v, d) {
    const la = awaySince(); if (!la) return false;
    if (S().welcomeFor === la) return S().welcomeShownOn === todayKey();
    const since = U.parseKey(la), bits = [];
    const weeks = ((Store.data.money || {}).weeks || []).filter(w => w.weekEnding > la);
    if (weeks.length) {
      const paid = U.sum(weeks.map(w => U.sum((w.debtPayments || []).map(x => Number(x.amount) || 0))));
      const pays = weeks.filter(w => w.paycheck != null).length;
      bits.push('Grok kept Money current: ' + weeks.length + ' week' + (weeks.length === 1 ? '' : 's') + (pays ? ', ' + pays + ' paycheck' + (pays === 1 ? '' : 's') : '') + (paid ? ', ' + U.money(paid) + ' paid toward debts' : '') + '.');
    }
    if (Plan.growthPaused()) bits.push('Growth is paused, as you asked. One tap starts it again.');
    const nx = Plan.nextThing(d);
    const next = nx && nx.kind !== 'sleep' ? 'Start with one thing: ' + String(nx.title).split(':')[0].toLowerCase() + '.' : 'Nothing needs you right now.';
    const el = h('<div class="card pad v3-back"><div class="tag">Welcome back</div><div class="v3-h">Your last log was ' + esc(day3(since)) + '.</div>' +
      (bits.length ? '<ul class="v3-list">' + bits.map(b => '<li>' + esc(b) + '</li>').join('') + '</ul>' : '') +
      '<p class="v3-p">' + esc(next) + ' The rest can wait.</p><button class="btn block" type="button">Got it</button></div>');
    el.querySelector('button').onclick = () => { S().welcomeFor = la; S().welcomeShownOn = todayKey(); Store.save(); ui.buzz(8); el.remove(); };
    const hero = v.querySelector('.hero'); if (hero) hero.after(el); else v.prepend(el);
    return true;
  }
  function neverTicked() {
    const asked = S().keepAsked = S().keepAsked || {};
    const days = Object.keys(Store.data.checks || {}).filter(k => (Store.data.checks[k] || []).length && k < todayKey()).sort().slice(-12);
    if (days.length < 8) return null;
    const seen = {}, hit = {};
    for (const k of days) {
      const d = U.parseKey(k), ck = Plan.checked(d);
      for (const it of Plan.itemsFor(d)) { if (Plan.isExtra(it)) continue; seen[it.id] = (seen[it.id] || 0) + 1; if (ck.includes(it.id)) hit[it.id] = 1; }
    }
    return Plan.itemsFor(new Date()).find(it => !asked[it.id] && !hit[it.id] && (seen[it.id] || 0) >= 4 && it.kind !== 'workout' && it.kind !== 'weigh') || null;
  }
  function keepCard(v) {
    const it = neverTicked(); if (!it) return;
    const name = String(it.title).split(':')[0];
    const el = h('<div class="card pad v3-keep"><div class="tag">Keep it on Today?</div><p class="v3-p"><b></b> hasn’t been ticked on any of your last active days.</p><div class="btns"><button class="btn ghost" type="button" data-a="keep">Keep it</button><button class="btn" type="button" data-a="off">Take it off Today</button></div></div>');
    el.querySelector('b').textContent = name;
    const asked = S().keepAsked;
    el.querySelector('[data-a="keep"]').onclick = () => { asked[it.id] = todayKey(); Store.save(); Opus.refresh(); };
    el.querySelector('[data-a="off"]').onclick = () => {
      asked[it.id] = todayKey(); offList().push(it.id); Store.save(); Opus.refresh();
      ui.toast('Off Today: ' + name, { label: 'Undo', run: () => { const a = offList(), i = a.indexOf(it.id); if (i >= 0) a.splice(i, 1); Store.save(); Opus.refresh(); } });
    };
    const nx = v.querySelector('.next'); if (nx) nx.after(el); else v.appendChild(el);
  }
  const SIMPLE_FLOWS = ['workout', 'writing', 'review', 'money', 'prep', 'weigh', 'foodlog'];
  const isSimple = it => !SIMPLE_FLOWS.includes(it.kind) && !it.open;
  function restButtons(v, d) {
    const cur = Plan.PARTS.indexOf(Plan.currentPart(d));
    v.querySelectorAll('.sec[data-part]').forEach(sec => {
      const part = sec.dataset.part; if (Plan.PARTS.indexOf(part) > cur) return;
      const open = Plan.itemsFor(d).filter(it => it.part === part && isSimple(it) && !Plan.isChecked(d, it.id) && !Plan.isSkipped(d, it.id) && !Plan.isExtra(it));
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
    const stale = Plan.dayState(d).stale; if (stale.length < 2) return;
    const go = h('<button class="btn ghost sm v3-letgo" type="button">Let the rest go</button>');
    go.onclick = () => {
      stale.forEach(it => Plan.setSkipped(d, it.id, true)); ui.buzz(8); Opus.refresh();
      ui.toast(stale.length + ' let go for today', { label: 'Undo', run: () => { stale.forEach(it => Plan.setSkipped(d, it.id, false)); Opus.refresh(); } });
    };
    const cap = still.querySelector('.v2-cap');
    if (cap) { cap.classList.add('v3-cap'); cap.appendChild(go); }
    else { const sm = still.querySelector('small'); if (sm) sm.textContent = 'Swipe them below, or let them go.'; still.querySelector('.row').appendChild(go); }
  }

  /* the routine editor */
  const PART_NAME = { morning: 'Morning', workday: 'Workday', evening: 'Evening' };
  const noteEdit = (where, before, after) => { Opus.sync && Opus.sync.noteEdit && Opus.sync.noteEdit(where, before, after); };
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

  /* arch stone + Up next motion (folded from v2f.js) */
  const motion = { day: null, filled: null, next: null };
  function afterToday(v) {
    const hero = v.querySelector('.hero'), nEl = hero && hero.querySelector('.n'), filled = nEl ? Number(nEl.textContent) : null, day = U.key();
    if (hero && filled != null) {
      if (motion.day === day && motion.filled != null && filled > motion.filled) {
        const st = hero.querySelectorAll('.st'), n = st.length, order = []; { let l = 0, r = n - 1; while (l <= r) { order.push(l++); if (l <= r) order.push(r--); } }
        for (let i = motion.filled; i < filled; i++) { const s = st[order[i]]; if (s) { s.classList.add('v2-lit'); s.style.animationDelay = (i - motion.filled) * 140 + 'ms'; } }
        nEl.classList.add('v2-bump');
      }
      motion.day = day; motion.filled = filled;
    }
    const nx = v.querySelector('.next .h'), t = nx ? nx.textContent : null;
    if (nx && motion.next != null && t !== motion.next) nx.closest('.next').classList.add('v2-new');
    motion.next = t;
  }
  Opus.onBoot(() => {
    const view = document.getElementById('view');
    if (!view || typeof MutationObserver === 'undefined') return;
    new MutationObserver(ms => {
      if (Opus.current() !== 'today') return;
      for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList.contains('next')) { const t = (n.querySelector('.h') || {}).textContent; if (motion.next != null && t !== motion.next) n.classList.add('v2-new'); motion.next = t; }
      const nEl = view.querySelector('.hero .n');
      if (nEl) {
        const f = Number(nEl.textContent);
        if (motion.filled != null && f > motion.filled) {
          nEl.classList.remove('v2-bump'); void nEl.offsetWidth; nEl.classList.add('v2-bump');
          const st = view.querySelectorAll('.hero .st'), n = st.length, order = []; { let l = 0, r = n - 1; while (l <= r) { order.push(l++); if (l <= r) order.push(r--); } }
          for (let i = motion.filled; i < f; i++) { const x = st[order[i]]; if (x) { x.classList.remove('v2-lit'); void x.getBoundingClientRect(); x.classList.add('v2-lit'); } }
        }
        motion.filled = f; motion.day = U.key();
      }
    }).observe(view, { childList: true, subtree: true, characterData: true });
  });

  Opus.today = { reviewSheet, writeSheet, trendsSheet, openFlow, routineSheet, annals, augurSheet, liftPage, dayPage, _: { weekGlanceData, fuelGaugeData, moneyGlanceData } };
  Opus.tab({ id: 'today', title: 'Today', icon: 'today', render });

  Opus.today = Object.assign(Opus.today || {}, { dailyCheckData, dailyCheckCard });
})();
