/* Cook mode: full-screen step-by-step recipe & prep view with big text, per-step timers,
   screen wake lock (reuses ui.wake), and checklist. Hidden when plan food data has no steps. */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Plan = Opus.plan, Store = Opus.store, ui = Opus.ui, h = ui.h;

  /* Parse a cooking timer duration in seconds from step text.
     Handles: "0:10–0:25" (elapsed window -> diff in sec), "25 min", "10-12 min", "45 sec", "1 hr".
     Avoids matching temperatures ("425°F") or storage limits ("within 2 hrs", "3–4 day"). */
  function parseTimerSec(text) {
    if (typeof text !== 'string' || !text.trim()) return null;
    const s = text.replace(/\s+/g, ' ');
    // Elapsed range like "0:10–0:25" at start or inside step
    const win = s.match(/\b(\d+):([0-5]\d)\s*[–-]\s*(\d+):([0-5]\d)\b/);
    if (win) {
      const a = Number(win[1]) * 60 + Number(win[2]);
      const b = Number(win[3]) * 60 + Number(win[4]);
      if (b > a && b - a <= 240) return (b - a) * 60;
    }
    // Strip food-safety phrases like "within 2 hrs" so they don't show bogus timers
    const cleaned = s.replace(/\b(?:within|up to|lasts?|for about|limit(?:ed)? to)\s+\d+(?:\s*[–-]\s*\d+)?\s*(?:hrs?|hours?|days?)\b/gi, '');
    const m = cleaned.match(/\b(\d+)(?:\s*(?:–|-|to)\s*(\d+))?\s*(sec(?:ond)?s?|min(?:ute)?s?|hrs?|hours?)\b/i);
    if (!m) return null;
    const val = Number(m[1]);
    if (!(val > 0)) return null;
    const unit = m[3].toLowerCase();
    if (unit.startsWith('sec')) return val <= 600 ? val : null;
    if (unit.startsWith('min')) return val <= 360 ? val * 60 : null;
    if (unit.startsWith('h')) return val <= 12 ? val * 3600 : null;
    return null;
  }

  function normalizeStep(raw, mealName, index) {
    if (raw == null) return null;
    if (typeof raw === 'string') {
      const text = raw.trim();
      if (!text) return null;
      return { id: (mealName ? mealName + '|' : '') + text, meal: mealName || '', text, timerSec: parseTimerSec(text), index: index || 0 };
    }
    if (typeof raw === 'object' && typeof raw.text === 'string' && raw.text.trim()) {
      const text = raw.text.trim();
      const explicit = raw.timerSec != null ? Number(raw.timerSec) : raw.timer != null ? Number(raw.timer) * 60 : null;
      return {
        id: raw.id || ((mealName ? mealName + '|' : '') + text),
        meal: raw.meal || mealName || '',
        text,
        amount: raw.amount || null,
        timerSec: explicit > 0 ? Math.round(explicit) : parseTimerSec(text),
        index: index || 0
      };
    }
    return null;
  }

  function stepsForMeal(meal) {
    if (!meal || typeof meal !== 'object') return [];
    const raw = Array.isArray(meal.steps) && meal.steps.length ? meal.steps : Array.isArray(meal.prep) ? meal.prep : [];
    return raw.map((x, i) => normalizeStep(x, meal.name || '', i)).filter(Boolean);
  }

  function stepsForPrep(d) {
    d = d || new Date();
    const f = (Plan.p && Plan.p.food) || {};
    if (Array.isArray(f.cookSteps) && f.cookSteps.length) {
      return f.cookSteps.map((x, i) => normalizeStep(x, 'Prep', i)).filter(Boolean);
    }
    const base = Plan.prepSteps ? Plan.prepSteps(d) : [];
    return base.map((s, i) => normalizeStep(s.text, s.meal || '', i)).filter(Boolean);
  }

  function ingredientsForMeal(meal) {
    if (!meal || !Array.isArray(meal.ingredients)) return [];
    return meal.ingredients.filter(g => g && g.item).map(g => ({ item: String(g.item).trim(), qty: g.qty ? String(g.qty).trim() : '' }));
  }

  function ingredientsForPrep(d) {
    d = d || new Date();
    const out = [];
    for (const grp of (Plan.groceryList ? Plan.groceryList(d) : [])) {
      for (const it of (grp.items || [])) out.push({ item: it.item, qty: (it.qtys || []).join(' + ') });
    }
    return out;
  }

  function fmtTimer(sec) {
    sec = Math.max(0, Math.round(sec));
    const h0 = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h0 > 0 ? h0 + ':' + U.pad(m) + ':' + U.pad(s) : m + ':' + U.pad(s);
  }

  function openCookSheet(opts) {
    const steps = opts.steps || [];
    if (!steps.length) return null;
    const ings = opts.ingredients || [];
    const prepKey = opts.prepWeekKey || null;
    const doneSet = new Set(prepKey ? ((Store.data.prep = Store.data.prep || {})[prepKey] = Store.data.prep[prepKey] || []) : []);
    const ingDone = new Set();
    let idx = Math.max(0, steps.findIndex(s => !doneSet.has(s.id)));
    if (idx < 0) idx = 0;

    // Concurrent independent timers keyed by step index
    const timers = new Map(); // stepIdx -> { endAt, total, left, paused, done }
    let iv = null;

    const persistPrep = () => {
      if (!prepKey) return;
      Store.data.prep[prepKey] = Array.from(doneSet);
      if (doneSet.size >= steps.length && (Plan.p.food || {}).prepDay === U.dayKey(new Date())) {
        Plan.setChecked(new Date(), 'food-prep', true);
        Opus.todayRefresh && Opus.todayRefresh();
      }
      Store.save();
    };

    ui.wake(true);
    const sh = ui.sheet({
      title: opts.title || 'Cook mode', kicker: opts.kicker || (steps.length + ' steps'), full: true, foot: true,
      onClose() { clearInterval(iv); timers.clear(); ui.wake(false); opts.onClose && opts.onClose(); },
      render(api) { draw(api); }
    });

    const tick = () => {
      let anyRunning = false, changed = false;
      const now = Date.now();
      for (const [si, t] of timers.entries()) {
        if (t.paused || t.done) continue;
        anyRunning = true;
        const left = (t.endAt - now) / 1000;
        if (left <= 0) {
          t.left = 0; t.done = true; changed = true;
          ui.chime(); ui.buzz([80, 50, 80]);
          const st = steps[si];
          ui.toast('Timer done: ' + (st ? st.text.slice(0, 42) : 'Step ' + (si + 1)));
        } else {
          t.left = left;
        }
      }
      if (!sh.el.isConnected) { clearInterval(iv); return; }
      sh.el.querySelectorAll('[data-tdisp]').forEach(el => {
        const si = Number(el.dataset.tdisp), t = timers.get(si);
        if (!t) return;
        el.textContent = t.done ? 'Done' : fmtTimer(Math.ceil(t.left));
      });
      sh.el.querySelectorAll('[data-tbar]').forEach(el => {
        const si = Number(el.dataset.tbar), t = timers.get(si);
        if (!t) return;
        el.style.width = t.done ? '100%' : (100 * U.clamp(1 - t.left / t.total, 0, 1)).toFixed(1) + '%';
      });
      if (changed) draw(sh);
      if (!anyRunning && !changed) return;
    };
    iv = setInterval(tick, 250);

    function startTimer(si, sec) {
      timers.set(si, { endAt: Date.now() + sec * 1000, total: sec, left: sec, paused: false, done: false });
      ui.buzz(10);
      draw(sh);
    }
    function togglePause(si) {
      const t = timers.get(si); if (!t || t.done) return;
      if (t.paused) { t.endAt = Date.now() + t.left * 1000; t.paused = false; }
      else { t.left = Math.max(0, (t.endAt - Date.now()) / 1000); t.paused = true; }
      draw(sh);
    }
    function clearTimer(si) { timers.delete(si); draw(sh); }

    function draw(api) {
      const b = api.body, ft = api.foot;
      const keep = b.scrollTop;
      b.innerHTML = ''; ft.innerHTML = '';
      const cur = steps[idx], isDone = doneSet.has(cur.id);
      const t = timers.get(idx);

      const prog = h('<div class="ck-prog"><div class="lv-ptop"><span class="tag">Step ' + (idx + 1) + ' of ' + steps.length + '</span><span class="small num">' + doneSet.size + ' / ' + steps.length + ' done</span></div><div class="bar"><i style="width:' + (steps.length ? (doneSet.size / steps.length * 100).toFixed(1) : 0) + '%"></i></div></div>');
      b.appendChild(prog);

      const card = h('<div class="ck-step' + (isDone ? ' done' : '') + '">' +
        (cur.meal ? '<span class="tag">' + U.esc(cur.meal) + '</span>' : '') +
        (cur.amount ? '<div class="ck-amt num">' + U.esc(cur.amount) + '</div>' : '') +
        '<div class="ck-text">' + U.esc(cur.text) + '</div></div>');

      if (cur.timerSec || t) {
        const tm = h('<div class="ck-timer' + (t && !t.done ? ' on' : t && t.done ? ' done' : '') + '">' +
          '<div class="lv-trow"><span class="ck-tval num" data-tdisp="' + idx + '">' + (t ? (t.done ? 'Done' : fmtTimer(Math.ceil(t.left))) : fmtTimer(cur.timerSec)) + '</span>' +
          '<div class="lv-tbtns"></div></div>' +
          '<div class="bar"><i data-tbar="' + idx + '" style="width:' + (t ? (t.done ? '100' : (100 * U.clamp(1 - t.left / t.total, 0, 1)).toFixed(1)) : '0') + '%"></i></div></div>');
        const btns = tm.querySelector('.lv-tbtns');
        if (!t || t.done) {
          const go = h('<button type="button">' + (t && t.done ? 'Restart' : 'Start timer') + '</button>');
          go.onclick = () => startTimer(idx, cur.timerSec || t.total);
          btns.appendChild(go);
          if (t && t.done) {
            const clr = h('<button type="button">Clear</button>'); clr.onclick = () => clearTimer(idx); btns.appendChild(clr);
          }
        } else {
          const ps = h('<button type="button">' + (t.paused ? 'Resume' : 'Pause') + '</button>');
          ps.onclick = () => togglePause(idx);
          const clr = h('<button type="button">Stop</button>');
          clr.onclick = () => clearTimer(idx);
          btns.appendChild(ps); btns.appendChild(clr);
        }
        card.appendChild(tm);
      }
      b.appendChild(card);

      // Show any other active running timers so nothing burns while on another step
      const others = Array.from(timers.entries()).filter(([si]) => si !== idx);
      if (others.length) {
        const bar = h('<div class="ck-active"></div>');
        others.forEach(([si, ot]) => {
          const chip = h('<button type="button" class="chip on ck-tchip"><span>Step ' + (si + 1) + '</span> <b class="num" data-tdisp="' + si + '">' + (ot.done ? 'Done' : fmtTimer(Math.ceil(ot.left))) + '</b></button>');
          chip.onclick = () => { idx = si; draw(api); };
          bar.appendChild(chip);
        });
        b.appendChild(bar);
      }

      // Full step checklist
      const sSec = h('<div class="sec"><div class="sh"><span class="t">Checklist</span><span class="c num">' + doneSet.size + ' / ' + steps.length + '</span></div><div class="card"></div></div>');
      const sCard = sSec.querySelector('.card');
      steps.forEach((st, i) => {
        const on = doneSet.has(st.id), hasT = !!st.timerSec;
        const r = h('<div class="row tap' + (on ? ' done' : '') + (i === idx ? ' ck-cur' : '') + '"><button class="ck' + (on ? ' on' : '') + '" type="button" aria-label="Mark step done">' + ui.CK + '</button><span class="tx"><b>' + U.esc(st.text) + '</b>' + (st.meal || hasT ? '<small>' + U.esc([st.meal, hasT ? fmtTimer(st.timerSec) : ''].filter(Boolean).join(' · ')) + '</small>' : '') + '</span></div>');
        r.querySelector('.ck').onclick = e => {
          e.stopPropagation();
          if (doneSet.has(st.id)) doneSet.delete(st.id); else doneSet.add(st.id);
          ui.buzz(8); persistPrep(); draw(api);
        };
        r.onclick = () => { idx = i; draw(api); };
        sCard.appendChild(r);
      });
      b.appendChild(sSec);

      if (ings.length) {
        const iSec = h('<details class="fold sec"><summary class="sh"><span class="t">Ingredients</span><span class="c num">' + ingDone.size + ' / ' + ings.length + '</span></summary><div class="card" style="margin-top:6px"></div></details>');
        const iCard = iSec.querySelector('.card');
        ings.forEach((g, i) => {
          const on = ingDone.has(i);
          const r = h('<div class="row tap' + (on ? ' done' : '') + '"><span class="ck' + (on ? ' on' : '') + '">' + ui.CK + '</span><span class="tx"><b>' + U.esc(g.item) + '</b></span><span class="q num">' + U.esc(g.qty) + '</span></div>');
          r.onclick = () => { if (ingDone.has(i)) ingDone.delete(i); else ingDone.add(i); r.classList.toggle('done'); r.querySelector('.ck').classList.toggle('on', ingDone.has(i)); iSec.querySelector('.c').textContent = ingDone.size + ' / ' + ings.length; ui.buzz(6); };
          iCard.appendChild(r);
        });
        b.appendChild(iSec);
      }

      const foot = h('<div class="btns"><button class="btn quiet" type="button"' + (idx <= 0 ? ' disabled' : '') + '>Back</button><button class="btn" type="button">' + (idx + 1 >= steps.length ? (isDone ? 'Finish' : 'Done') : (isDone ? 'Next step' : 'Done · Next')) + '</button></div>');
      foot.children[0].onclick = () => { idx = Math.max(0, idx - 1); draw(api); };
      foot.children[1].onclick = () => {
        if (!isDone) { doneSet.add(cur.id); ui.buzz(12); persistPrep(); }
        if (idx + 1 < steps.length) { idx++; draw(api); }
        else if (doneSet.size >= steps.length) { ui.toast('All steps done'); api.close(); }
        else { const nx = steps.findIndex(s => !doneSet.has(s.id)); if (nx >= 0) { idx = nx; draw(api); } else api.close(); }
      };
      ft.appendChild(foot);
      b.scrollTop = keep;
    }
    return sh;
  }

  function openMeal(meal, onClose) {
    const steps = stepsForMeal(meal);
    if (!steps.length) return null;
    return openCookSheet({ title: meal.name || 'Cook mode', kicker: 'Recipe · screen stays on', steps, ingredients: ingredientsForMeal(meal), onClose });
  }

  function openPrep(d, onClose) {
    d = d || new Date();
    const steps = stepsForPrep(d);
    if (!steps.length) return null;
    const wk = U.key(U.weekStart(d));
    const f = (Plan.p && Plan.p.food) || {};
    const title = f.prepDay ? U.DAY_NAMES[U.DAYS.indexOf(f.prepDay)] + ' prep' : 'Prep cook mode';
    return openCookSheet({ title, kicker: 'Cook mode · screen stays on', steps, ingredients: ingredientsForPrep(d), prepWeekKey: wk, onClose });
  }

  Opus.cook = {
    openMeal, openPrep,
    hasMealSteps: meal => stepsForMeal(meal).length > 0,
    hasPrepSteps: d => stepsForPrep(d).length > 0,
    _: { parseTimerSec, normalizeStep, stepsForMeal, stepsForPrep, ingredientsForMeal, ingredientsForPrep, fmtTimer }
  };
})();
