/* Dated changes to a lifting session (written to the plan by Duet), applied in the logger,
   and tonight's time-in-bed estimate on the Tomorrow card. WHOOP UI removed in 1.49.0. */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Plan = Opus.plan, Store = Opus.store, ui = Opus.ui, h = ui.h, V = Opus.v2;
  const esc = U.esc;
  const hm = m => { m = Math.round(m); const hh = Math.floor(m / 60), mm = m % 60; return mm ? hh + 'h ' + U.pad(mm) + 'm' : hh + 'h'; };

  /* ---------- a dated change to one session: plan.training.adjust["YYYY-MM-DD"] = { by, why, sets: { "<exercise id>": -1 }, note } ---------- */
  const off = () => (Store.data.adjustOff = Store.data.adjustOff || {});
  function adjustFor(d) { const k = typeof d === 'string' ? d : U.key(d), a = (((Plan.p.training || {}).adjust) || {})[k]; return a && typeof a === 'object' && !off()[k] ? Object.assign({ date: k }, a) : null; }
  function adjustText(a) {
    const parts = Object.entries(a.sets || {}).filter(([, n]) => Number(n)).map(([ex, n]) => (n < 0 ? Math.abs(n) + (Math.abs(n) === 1 ? ' set' : ' sets') + ' off ' : n + ' more on ') + Plan.exercise(ex).name.toLowerCase());
    return parts.join(', ');
  }
  function adjustLine(d, redraw) {
    const a = adjustFor(d); if (!a) return null;
    const el = h('<div class="wr-line v2-adj"><i></i><span><b>' + esc(a.by || 'Duet') + ' changed this session.</b> ' + esc([adjustText(a), a.note].filter(Boolean).join('. ')) + (a.why ? ' <em>' + esc(a.why) + '</em>' : '') + ' </span></div>');
    const btn = h('<button class="link wr-act" type="button">Use the full session</button>');
    btn.onclick = e => { e.stopPropagation(); off()[a.date] = true; const s = Store.data.active; if (s && s.adjusted && s.date === a.date) { for (const [ex, n] of Object.entries(s.adjusted.sets || {})) { s.extra[ex] = (s.extra[ex] || 0) - n; if (!s.extra[ex]) delete s.extra[ex]; } delete s.adjusted; } Store.save(true); ui.toast('Back to the full session'); redraw ? redraw() : Opus.refresh(); };
    el.querySelector('span').appendChild(btn);
    return el;
  }
  if (Opus.train && Opus.train.start) {
    const start0 = Opus.train.start;
    Opus.train.start = function (wid, dateKey, o) {
      const had = !!Store.data.active, r = start0(wid, dateKey, o), s = Store.data.active, a = s && s.workout !== 'free' && adjustFor(s.date);
      if (!had && s && a && !s.adjusted) {
        const applied = {};
        for (const [ex, n0] of Object.entries(a.sets || {})) { const b = s.blocks.find(x => x.ex === ex), n = Math.max(Number(n0) || 0, b ? 1 - b.sets : 0); if (b && n) { s.extra[ex] = (s.extra[ex] || 0) + n; applied[ex] = n; } }
        s.adjusted = { by: a.by || 'Duet', why: a.why || '', sets: applied };
        Store.save(true);
        const t = ui.topSheet(); if (t) { t.close(true); setTimeout(() => Opus.train.openLogger(), 30); }
      }
      return r;
    };
  }

  /* ---------- Up next: any dated change to the session ---------- */
  const dress0 = V.dressNext;
  V.dressNext = function (el, nx, d) {
    dress0(el, nx, d);
    if (!nx || nx.kind !== 'workout') return;
    const a = adjustLine(d);
    if (a) { const box = h('<div class="v2-wh"></div>'); box.appendChild(a); el.insertBefore(box, el.querySelector('.v2-acts')); }
  };

  /* ---------- tomorrow: time-in-bed estimate and any change to tomorrow's session ---------- */
  const before0 = V.beforeWeek;
  V.beforeWeek = function (v, d) {
    before0(v, d);
    const card = v.querySelector('.v2-tom .card'); if (!card) return;
    const s = Plan.p.schedule || {}, lo = U.mins(s.lightsOut), wk = U.mins(s.wake);
    if (lo != null && wk != null) {
      const bed = (wk + 1440 - lo) % 1440, r = h('<div class="row wa-row"><span class="tag wa-d">Sleep</span><span class="tx"><b></b></span><span class="tm num"></span></div>');
      r.querySelector('b').textContent = hm(bed) + ' in bed if lights go out at ' + U.fmtTimeAP(s.lightsOut);
      card.appendChild(r);
    }
    const a = adjustLine(U.addDays(d, 1)); if (a) card.parentElement.appendChild(a);
  };

  const tabs = Opus.tabsAll();
  if (tabs.train) {
    const r0 = tabs.train.render;
    tabs.train.render = function (v, o) {
      r0.call(this, v, o);
      try {
        const d = new Date(), a = Plan.workoutFor(d) ? adjustLine(d) : null;
        if (a) { const first = v.querySelector('.sec'); (first ? first.parentElement : v).insertBefore(a, first || null); }
      } catch (e) { console.warn('opus: session adjust', e); }
    };
  }
  Object.assign(V, { adjustFor, adjustLine });
})();
