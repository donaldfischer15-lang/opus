/* Body tab (its id stays 'train'): breathing (nose strips), weigh-ins, hair routine, and training: today's session, the set logger with auto rest timer, progressive overload, plate math, history. */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Plan = Opus.plan, Store = Opus.store, ui = Opus.ui, T = Opus.training, h = ui.h;

  const repStr = r => (r[0] === r[1] ? String(r[0]) : r[0] + '–' + r[1]);
  const typeName = { compound: 'Big compound', accessory: 'Accessory', isolation: 'Isolation', conditioning: 'Conditioning' };

  /* ---------- plate math view ---------- */
  function plateView(total, base, what) {
    const r = T.plates(total, base);
    what = what || 'bar';
    if (!r) return '<div class="platetext">Enter a weight to see plates.</div>';
    if (r.under) return '<div class="platetext">That is less than the ' + U.wt(r.bar) + ' lb ' + (what === 'bar' ? 'bar' : 'the machine starts at') + '.</div>';
    const known = new Set(['45', '35', '25', '10', '5', '2.5']);
    const ps = r.perSide.map(p => '<span class="plate' + (known.has(String(p)) ? '' : ' other') + '" data-w="' + p + '">' + U.wt(p) + '</span>').join('');
    const txt = r.perSide.length ? 'Per side: ' + r.perSide.map(U.wt).join(' + ') : (what === 'bar' ? 'Just the bar' : 'No plates');
    return '<div style="display:flex;flex-direction:column;gap:6px"><div class="plates" aria-hidden="true"><span class="collar"></span>' + ps + '<span class="sleeve"></span></div>' +
      '<div class="platetext num">' + txt + (r.leftover ? ' <span class="warn">(' + U.wt(r.leftover) + ' lb can’t be made with your plates; loads ' + U.wt(r.loaded) + ')</span>' : '') + (what === 'bar' ? ' · ' + U.wt(r.bar) + ' lb bar' : ' · the machine is ' + U.wt(r.bar) + ' lb empty') + '</div></div>';
  }

  /* ---------- active session helpers ---------- */
  const A = () => Store.data.active;
  function newSession(wid, dateKey, o) {
    o = o || {};
    const w = Plan.workout(wid) || { name: o.name || 'Custom workout', blocks: o.blocks || [] };
    return {
      id: U.uid(), workout: wid, name: w.name, date: dateKey || U.key(), started: new Date().toISOString(),
      blocks: U.clone(w.blocks || []), logged: [], draft: {}, extra: {}, warm: [], cool: [], cond: false, open: null, note: ''
    };
  }
  /* ---------- Bad-day / floor mode (20-min minimum version, counts as a real session) ---------- */
  const FLOOR_META = {
    'floor-split-squat': { name: 'Split squat', type: 'accessory', load: 'bodyweight', repsNote: 'per leg', cue: 'Rear foot elevated or floor lunge. Smooth tempo.' },
    'floor-push-up': { name: 'Push-up', type: 'accessory', load: 'bodyweight', cue: 'Straight line head to heels. Elevate hands if tired.' },
    'floor-towel-row': { name: 'Backpack or towel row', type: 'accessory', load: 'bodyweight', cue: 'Anchor towel to a door or row a loaded backpack.' },
    'floor-glute-bridge': { name: 'Glute bridge', type: 'isolation', load: 'bodyweight', cue: 'Pause 1 second at the top, squeeze glutes.' },
    'floor-dead-bug': { name: 'Dead bug', type: 'isolation', load: 'bodyweight', repsNote: 'per side', cue: 'Keep lower back flat against the pad.' }
  };
  const DEFAULT_FLOOR_BLOCKS = [
    { ex: 'floor-split-squat', sets: 2, reps: [10, 10], perSide: 'per leg' },
    { ex: 'floor-push-up', sets: 2, reps: [8, 15] },
    { ex: 'floor-towel-row', sets: 2, reps: [10, 12] },
    { ex: 'floor-glute-bridge', sets: 2, reps: [15, 15] },
    { ex: 'floor-dead-bug', sets: 2, reps: [10, 10], perSide: 'per side' }
  ];
  const floorMeta = id => FLOOR_META[id] || null;
  function normalizeFloorSpec(spec, fallbackName) {
    if (!spec) return null;
    if (Array.isArray(spec) && spec.length) return { name: fallbackName, minutes: 20, blocks: U.clone(spec), conditioning: null, source: 'plan' };
    if (typeof spec === 'object' && Array.isArray(spec.blocks) && spec.blocks.length) {
      return { name: spec.name || fallbackName, focus: spec.focus || '20-min minimum version', minutes: spec.minutes || 20, blocks: U.clone(spec.blocks), conditioning: spec.conditioning || null, source: 'plan' };
    }
    return null;
  }
  function floorFor(wid) {
    const t = Plan.p.training || {}, w = wid ? Plan.workout(wid) : null;
    const baseName = (w && w.name ? w.name + ' · ' : '') + 'Floor session';
    if (w && w.floor) {
      if (typeof w.floor === 'string') { const ref = normalizeFloorSpec(Plan.workout(w.floor), baseName); if (ref) return ref; }
      else { const direct = normalizeFloorSpec(w.floor, baseName); if (direct) return direct; }
    }
    if (wid && (t.workouts || {})['floor-' + wid]) {
      const fwo = normalizeFloorSpec(t.workouts['floor-' + wid], baseName);
      if (fwo) return fwo;
    }
    if (t.floor && typeof t.floor === 'object') {
      const tag = wid + ' ' + ((w && w.name) || '');
      const key = /lower|leg/i.test(tag) ? 'lower' : /upper|chest|back|push|pull/i.test(tag) ? 'upper' : 'home';
      const picked = normalizeFloorSpec(t.floor[key] || t.floor.default || t.floor.home || t.floor, baseName);
      if (picked) return picked;
    }
    return { name: baseName, focus: '20-min minimum (10-ft home pad)', minutes: 20, blocks: U.clone(DEFAULT_FLOOR_BLOCKS), conditioning: null, source: 'default' };
  }
  function newFloorSession(wid, dateKey) {
    const spec = floorFor(wid);
    return {
      id: U.uid(), workout: wid || 'floor', name: spec.name, date: dateKey || U.key(), started: new Date().toISOString(),
      blocks: U.clone(spec.blocks), logged: [], draft: {}, extra: {}, warm: [], cool: [], cond: false, open: null, note: '', floor: true
    };
  }
  function startFloor(wid, dateKey, opts) {
    const cur = A();
    if (cur && cur.logged && cur.logged.length) {
      return ui.ask({ title: 'Session in progress', text: cur.name + ' already has logged sets. Finish or discard it first.', yes: 'Open it', no: 'Cancel' }).then(ok => ok && openLive());
    }
    Store.data.active = newFloorSession(wid, dateKey);
    Opus.rest && Opus.rest.stop();
    Store.save(true);
    ui.toast('Swapped to 20-min floor mode');
    if (opts && opts.classic) openLogger(); else openLive();
  }
  /* a custom workout: one he makes up on the spot, outside the plan (its id stays "free", as the guide has it) */
  const isCustom = x => T.isCustom(x);
  const catchUp = s => s.date !== U.key(); // logging a past day: no rest timer
  const counts = (s, b) => !b.optional || setsFor(s, b.ex).length > 0;
  function totals(s) { let n = 0; s.blocks.forEach(b => { if (counts(s, b)) n += plannedSets(s, b); }); return { done: s.logged.length, all: n }; }
  function setsFor(s, ex) { return s.logged.filter(x => x.ex === ex); }
  function plannedSets(s, b) { return b.sets + (s.extra[b.ex] || 0); }
  function currentBlock(s) { return s.blocks.find(b => counts(s, b) && setsFor(s, b.ex).length < plannedSets(s, b)) || null; }
  function defaultsFor(b, i) {
    const last = T.lastFor(b.ex);
    if (last) { const ls = last.sets[Math.min(i, last.sets.length - 1)]; return { w: ls.weight, r: ls.reps }; }
    const sg = T.suggest(b); return { w: sg.weight, r: sg.reps };
  }
  function draft(s, ex, i, b) {
    s.draft[ex] = s.draft[ex] || {};
    if (!s.draft[ex][i]) {
      // after logging set i-1, carry its numbers forward
      const prev = s.logged.filter(x => x.ex === ex && x.set === i - 1)[0];
      s.draft[ex][i] = prev ? { w: prev.weight, r: prev.reps } : defaultsFor(b, i);
    }
    return s.draft[ex][i];
  }

  /* ---------- dated session adjustment (folded from v2e.js) & last note (from v2d.js) ---------- */
  const adjOff = () => (Store.data.adjustOff = Store.data.adjustOff || {});
  function adjustFor(d) {
    const k = typeof d === 'string' ? d : U.key(d), a = (((Plan.p.training || {}).adjust) || {})[k];
    return a && typeof a === 'object' && !adjOff()[k] ? Object.assign({ date: k }, a) : null;
  }
  function adjustText(a) {
    return Object.entries(a.sets || {}).filter(([, n]) => Number(n)).map(([ex, n]) => (n < 0 ? Math.abs(n) + (Math.abs(n) === 1 ? ' set' : ' sets') + ' off ' : n + ' more on ') + Plan.exercise(ex).name.toLowerCase()).join(', ');
  }
  function adjustLine(d, redraw) {
    const a = adjustFor(d); if (!a) return null;
    const el = h('<div class="wr-line v2-adj"><i></i><span><b>' + U.esc(a.by || 'Duet') + ' changed this session.</b> ' + U.esc([adjustText(a), a.note].filter(Boolean).join('. ')) + (a.why ? ' <em>' + U.esc(a.why) + '</em>' : '') + ' </span></div>');
    const btn = h('<button class="link wr-act" type="button">Use the full session</button>');
    btn.onclick = e => {
      e.stopPropagation(); adjOff()[a.date] = true;
      const s = Store.data.active;
      if (s && s.adjusted && s.date === a.date) {
        for (const [ex, n] of Object.entries(s.adjusted.sets || {})) { s.extra[ex] = (s.extra[ex] || 0) - n; if (!s.extra[ex]) delete s.extra[ex]; }
        delete s.adjusted;
      }
      Store.save(true); ui.toast('Back to the full session'); redraw ? redraw() : Opus.refresh();
    };
    el.querySelector('span').appendChild(btn);
    return el;
  }
  function lastNote(s) {
    if (!s || !s.workout) return null;
    const prev = Store.data.workouts.filter(w => w.workout === s.workout && w.note && String(w.note).trim() && w.id !== s.id).sort((a, b) => (b.finished || b.started || b.date).localeCompare(a.finished || a.started || a.date))[0];
    if (!prev) return null;
    const el = h('<div class="card pad v2-lastnote"><div class="v2-cap">Last time, ' + U.fmtDateShort(prev.date) + ', you wrote</div></div>');
    for (const line of String(prev.note).split(/\n+/).filter(Boolean).slice(0, 4)) {
      const p = document.createElement('p'); p.className = 'v2-note'; p.textContent = '“' + line.trim() + '”'; el.appendChild(p);
    }
    return el;
  }

  /* ---------- the logger ---------- */
  function start(wid, dateKey, o) {
    const wantLive = !!(o && o.live);
    if (A() && (A().workout !== wid || (dateKey && A().date !== dateKey) || (o && !wantLive && isCustom(A())))) {
      return ui.ask({ title: 'Session in progress', text: A().name + ' is still open. Finish or discard it first.', yes: 'Open it', no: 'Cancel' }).then(ok => ok && (wantLive ? openLive() : openLogger()));
    }
    const had = !!A();
    if (!had) {
      const s = Store.data.active = newSession(wid, dateKey, o);
      const a = s.workout !== 'free' && adjustFor(s.date);
      if (a && !s.adjusted) {
        const applied = {};
        for (const [ex, n0] of Object.entries(a.sets || {})) {
          const b = s.blocks.find(x => x.ex === ex), n = Math.max(Number(n0) || 0, b ? 1 - b.sets : 0);
          if (b && n) { s.extra[ex] = (s.extra[ex] || 0) + n; applied[ex] = n; }
        }
        s.adjusted = { by: a.by || 'Duet', why: a.why || '', sets: applied };
      }
      Store.save(true);
    }
    if (wantLive) openLive(); else openLogger();
  }
  let clockIv = null;
  function openLogger() {
    const s = A(); if (!s) return;
    ui.wake(true);
    let apiRef = null;
    const sh = ui.sheet({
      title: s.name, kicker: catchUp(s) ? 'Logging ' + U.DAY_NAMES[U.parseKey(s.date).getDay()] : 'In progress', full: true, foot: true,
      headExtra: '<button class="btn quiet sm lv-headbtn" type="button" data-live>Live</button>',
      onClose() { clearInterval(clockIv); ui.wake(false); Opus.rest.onTick = null; Opus.rest.setSuppress(false); Opus.refresh(); },
      render(api) { apiRef = api; renderLogger(api); }
    });
    const lb = sh.el.querySelector('[data-live]');
    if (lb) lb.onclick = () => { clearInterval(clockIv); Opus.rest.onTick = null; sh.close(true); openLive(); };
    // the logger shows the rest timer in its own header, so the floating dock steps aside
    Opus.rest.setSuppress(true);
    Opus.rest.onTick = st => paintTimer(sh.el, st);
    if (Store.data.rest) Opus.rest.resume();
    clearInterval(clockIv);
    const tick = () => { const k = sh.el.querySelector('.head .eyebrow'); if (k && A() && !catchUp(A())) k.textContent = 'In progress · ' + U.fmtDuration((Date.now() - new Date(A().started)) / 1000); if (!Store.data.rest) paintTimer(sh.el, null); };
    tick(); clockIv = setInterval(tick, 1000);
  }

  /* header timer: idle shows quick starts by lift type, running shows the count and −15 / +15 / Stop */
  function paintTimer(root, st) {
    const box = root && root.querySelector('.lgt'); if (!box) return;
    const running = !!(st && st.left > 0), over = !!(st && st.left <= 0);
    const mode = running ? 'run' : over ? 'over' : 'idle';
    const t = box.querySelector('.lgt-t');
    t.textContent = running ? U.fmtDuration(Math.ceil(st.left)) : over ? 'Go' : 'Rest';
    box.classList.toggle('on', running); box.classList.toggle('over', over);
    if (box.dataset.mode !== mode) {
      box.dataset.mode = mode;
      const b = box.querySelector('.lgt-b'); b.innerHTML = '';
      if (mode === 'idle') {
        const tr = (Plan.p.training || {}).rest || {}, o = Store.data.settings.rest || {};
        ['isolation', 'accessory', 'compound'].forEach(k => {
          const sec = Number(o[k] || tr[k] || { compound: 180, accessory: 120, isolation: 75 }[k]);
          const x = h('<button class="lgk" type="button">' + U.fmtDuration(sec) + '</button>');
          x.onclick = () => Opus.rest.start(sec, 'Rest', ''); b.appendChild(x);
        });
      } else {
        [['−15', () => Opus.rest.adjust(-15)], ['+15', () => Opus.rest.adjust(15)], ['Stop', () => Opus.rest.stop()]].forEach(([l, f]) => { const x = h('<button class="lgk" type="button">' + l + '</button>'); x.onclick = f; b.appendChild(x); });
      }
    }
    const nx = root.querySelector('.lgt-n'); if (nx) nx.textContent = st && st.r && st.r.next ? (over ? 'Go: ' : 'Next: ') + st.r.next : nx.dataset.def || '';
  }

  function renderLogger(api, focusEx, last) {
    const s = A(); const b = api.body;
    const keep = b.scrollTop; b.innerHTML = '';
    const w = Plan.workout(s.workout) || {};
    const cur = currentBlock(s);

    b.appendChild(headerCard(s, cur));
    if (isCustom(s)) b.appendChild(nameField(api, s));
    { const ln = !isCustom(s) && !s.logged.length ? lastNote(s) : null; if (ln) b.appendChild(ln); }
    if ((w.warmup || []).length) b.appendChild(checklist('Warm-up', w.warmup, s.warm));

    if (!s.blocks.length) b.appendChild(h('<div class="card pad"><p class="empty" style="padding:8px"><span class="serif-h" style="display:block">Add your first exercise</span>Then tap Set as you finish each one.</p></div>'));
    s.blocks.forEach((blk, bi) => b.appendChild(exCard(api, s, blk, bi, cur)));

    const add = h('<button class="btn quiet block" type="button">+ Add an exercise</button>');
    add.onclick = () => pickExercise(ex => { const ss = A(); if (!ss) return; if (ss.blocks.some(x => x.ex === ex)) { renderLogger(api, ex, true); ui.toast(Plan.exercise(ex).name + ' is already in this session'); return; } ss.blocks.push(startBlock(ex)); Store.save(true); renderLogger(api, ex, true); ui.toast(Plan.exercise(ex).name + ' added'); }, null, { have: s.blocks.map(x => x.ex) });
    b.appendChild(add);

    if (w.conditioning) b.appendChild(condCard(api, s, w.conditioning));
    if ((w.cooldown || []).length) b.appendChild(checklist('Cool-down', w.cooldown, s.cool));

    const note = h('<div class="field"><label for="sess-note">Notes</label><textarea class="input" id="sess-note" rows="3" style="min-height:84px" placeholder="How it felt, anything to flag"></textarea></div>');
    note.querySelector('textarea').value = s.note || '';
    note.querySelector('textarea').oninput = e => { s.note = e.target.value; Store.save(); };
    b.appendChild(note);
    b.appendChild(h('<p class="small" style="text-align:center">' + (Store.ok() ? 'Saves on this phone as you go. Close the app and it picks up here.' : 'This browser can’t save here. Finish before you close it.') + '</p>'));

    api.foot.innerHTML = '';
    const fin = h('<div class="btns"><button class="btn quiet" type="button">Discard</button><button class="btn" type="button">Finish workout</button></div>');
    fin.children[0].onclick = () => ui.ask({ title: 'Discard this session?', text: 'The ' + s.logged.length + ' logged sets will be deleted.', yes: 'Discard', danger: true }).then(ok => { if (ok) { Store.data.active = null; Opus.rest.stop(); Store.save(); api.close(); } });
    fin.children[1].onclick = () => finish(api);
    api.foot.appendChild(fin);

    b.scrollTop = keep;
    if (focusEx) {
      const els = b.querySelectorAll('.ex[data-ex="' + focusEx + '"]'), el = last ? els[els.length - 1] : els[0];
      if (el) { if (last) el.classList.add('flash'); setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
    }
    paintTimer(api.el, Store.data.rest ? { left: (Store.data.rest.endAt - Date.now()) / 1000, r: Store.data.rest } : null);
  }

  /* the custom workout's name, changed in place; the sheet's title follows */
  function nameField(api, s) {
    const f = h('<div class="field cw-name"><label for="cw-name">Name</label><input class="input" id="cw-name" autocomplete="off" enterkeyhint="done" maxlength="40" placeholder="Custom workout"></div>');
    const inp = f.querySelector('input'); inp.value = s.name === 'Custom workout' ? '' : s.name;
    inp.oninput = () => { s.name = inp.value.trim() || 'Custom workout'; const t = api.el && api.el.querySelector('.head .title, .head h2, .head .t'); if (t) t.textContent = s.name; Store.save(); };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } };
    return f;
  }

  function headerCard(s, cur) {
    const t = totals(s), pct = t.all ? t.done / t.all * 100 : 0;
    let nxt = 'Add an exercise to start.';
    if (cur) { const k = setsFor(s, cur.ex).length, d = draft(s, cur.ex, k, cur); nxt = 'Up next: ' + Plan.exercise(cur.ex).name + ', set ' + (k + 1) + (d.w != null && d.w !== '' ? ' · ' + U.wt(d.w) + ' × ' + (d.r ?? '—') : ''); }
    else if (t.all) nxt = 'All sets done. Finish when you’re ready.';
    const el = h('<div class="lgp"><div class="lgp-top"><span class="tag">' + t.done + ' / ' + t.all + ' sets done</span><span class="small num">' + (catchUp(s) ? 'Catching up · ' + U.fmtDateShort(s.date) : '') + '</span></div>' +
      '<div class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
      (catchUp(s) ? '<div class="lgt-n small">' + U.esc(nxt) + '</div>' :
      '<div class="lgt" data-mode=""><span class="lgt-t num">Rest</span><span class="lgt-b"></span></div><div class="lgt-n small"></div>') + '</div>');
    const n = el.querySelector('.lgt-n'); if (n) { n.dataset.def = nxt; n.textContent = nxt; }
    return el;
  }

  function checklist(title, list, store) {
    const sec = h('<div class="sec"><div class="sh"><span class="t">' + title + '</span><span class="c num">' + store.length + ' / ' + list.length + '</span></div><div class="tgl"></div></div>');
    list.forEach((t, i) => {
      const r = h('<button class="tgb' + (store.includes(i) ? ' on' : '') + '" type="button"><span class="ck">' + ui.CK + '</span><span>' + U.esc(t) + '</span></button>');
      r.onclick = () => { const k = store.indexOf(i); if (k >= 0) store.splice(k, 1); else store.push(i); r.classList.toggle('on'); sec.querySelector('.c').textContent = store.length + ' / ' + list.length; Store.save(); ui.buzz(8); };
      sec.querySelector('.tgl').appendChild(r);
    });
    return sec;
  }

  function exCard(api, s, blk, bi, cur) {
    const ex = Plan.exercise(blk.ex), done = setsFor(s, blk.ex).length, n = plannedSets(s, blk);
    const isCur = cur && cur.ex === blk.ex, per = blk.perSide || ex.repsNote || '';
    const sg = T.suggest(blk), last = T.lastFor(blk.ex), own = isCustom(s);
    const target = own ? n + (per ? ' ' + per : '') : (sg.weight != null ? U.wt(sg.weight) + ' · ' : '') + n + '×' + repStr(blk.reps) + (per ? ' ' + per : '');
    const lastTxt = last ? U.fmtDateShort(last.date) + ': ' + groupSets(last.sets) : 'Nothing logged yet';
    const card = h('<div class="ex' + (isCur ? ' cur' : '') + (done >= n ? ' fin' : '') + '" data-ex="' + U.esc(blk.ex) + '">' +
      (blk.optional ? '<div class="tag" style="padding:12px 16px 0">Optional · first to cut</div>' : '') +
      '<div class="eh"><div class="tx"><div class="nm"><span class="exn">' + U.roman(bi + 1) + '.</span> ' + U.esc(ex.name) + '</div></div><span class="small num">' + done + '/' + n + '</span></div>' +
      '<div class="eb"><div class="exi"><div><span>' + (own ? 'Sets' : 'Target') + '</span><b class="num">' + U.esc(target) + '</b></div><div><span>Last time</span><b class="num">' + U.esc(lastTxt) + '</b></div><div><span>Rest</span><b class="num">' + U.fmtDuration(Plan.restFor(blk.ex)) + '</b></div></div>' +
      (blk.cue || ex.cue ? '<p class="note">' + U.esc(blk.cue || ex.cue) + '</p>' : '') + '</div></div>');
    const body = card.querySelector('.eb');

    const sug = h('<div class="sug">' + ui.icon('trend') + '<div style="flex:1">' + U.esc(sg.reason) + '</div>' + (sg.weight != null ? '<button class="btn sm ghost" type="button">Use ' + U.wt(sg.weight) + '</button>' : '') + '</div>');
    if (sg.weight != null && !own) sug.querySelector('button').onclick = () => {
      for (let i = 0; i < n; i++) if (!s.logged.some(x => x.ex === blk.ex && x.set === i)) { const d = draft(s, blk.ex, i, blk); d.w = sg.weight; d.r = sg.reps; d.touched = false; }
      Store.save(); renderLogger(api);
    };
    if (!own) body.appendChild(sug);

    const pBase = T.plateBase(blk.ex), pWhat = T.isBarbell(blk.ex) && Plan.exercise(blk.ex).base == null ? 'bar' : 'machine';
    const plateBox = pBase != null ? h('<div></div>') : null;
    if (plateBox) body.appendChild(plateBox);

    const sets = h('<div class="sets"><div class="sethead"><span>lb</span><span></span><span>Reps</span><span></span><span></span></div></div>');
    let firstOpen = -1;
    for (let i = 0; i < n; i++) {
      const lg = s.logged.find(x => x.ex === blk.ex && x.set === i);
      if (!lg && firstOpen < 0) firstOpen = i;
      const d = lg ? { w: lg.weight, r: lg.reps } : draft(s, blk.ex, i, blk);
      const row = h('<div class="set' + (lg ? ' logged' : '') + '">' +
        '<input class="sw num" inputmode="decimal" aria-label="Set ' + (i + 1) + ' weight" placeholder="lb">' +
        '<button class="sb" type="button" aria-label="One less rep">−</button>' +
        '<input class="sr num" inputmode="numeric" aria-label="Set ' + (i + 1) + ' reps" placeholder="reps">' +
        '<button class="sb" type="button" aria-label="One more rep">+</button>' +
        '<button class="sgo" type="button">' + (lg ? '✓ ' : 'Set ') + U.roman(i + 1) + '</button></div>');
      const [wI, minus, rI, plus, go] = row.children;
      wI.id = 'w-' + bi + '-' + i; rI.id = 'r-' + bi + '-' + i;
      wI.value = d.w == null ? '' : U.wt(d.w); rI.value = d.r == null ? '' : d.r;
      wI.onfocus = rI.onfocus = e => { try { e.target.select(); } catch (x) {} };
      const num = el => { const v = parseFloat(String(el.value).replace(',', '.')); return isNaN(v) ? null : v; };
      if (lg) { wI.readOnly = rI.readOnly = true; minus.disabled = plus.disabled = true; }
      wI.oninput = () => { if (lg) return; const dd = draft(s, blk.ex, i, blk); dd.w = num(wI); dd.touched = true; Store.save(); if (plateBox && i === firstOpen) plateBox.innerHTML = plateView(dd.w, pBase, pWhat); };
      rI.oninput = () => { if (lg) return; rI.value = rI.value.replace(/[^0-9]/g, ''); const dd = draft(s, blk.ex, i, blk); dd.r = num(rI); dd.touched = true; Store.save(); };
      const bump = k => { if (lg) return; const dd = draft(s, blk.ex, i, blk); dd.r = Math.max(0, (num(rI) || 0) + k); dd.touched = true; rI.value = dd.r; Store.save(); ui.buzz(6); };
      minus.onclick = () => bump(-1); plus.onclick = () => bump(1);
      go.onclick = () => {
        if (lg) { s.logged = s.logged.filter(x => x !== lg); s.draft[blk.ex] = s.draft[blk.ex] || {}; s.draft[blk.ex][i] = { w: lg.weight, r: lg.reps, touched: true }; Store.save(); renderLogger(api); return; }
        const rv = num(rI);
        if (!rv) { ui.toast('Enter reps first'); rI.focus(); return; }
        logSet(api, s, blk, i, num(wI), rv);
      };
      sets.appendChild(row);
      if (lg && lg.pr) sets.appendChild(h('<span class="best" style="padding-left:4px">' + ui.icon('laurel', '') + 'New best · ' + U.wt(lg.weight) + ' × ' + lg.reps + '</span>'));
    }
    body.appendChild(sets);
    if (plateBox) { const d0 = firstOpen >= 0 ? draft(s, blk.ex, firstOpen, blk) : { w: (setsFor(s, blk.ex).pop() || {}).weight }; plateBox.innerHTML = plateView(d0.w, pBase, pWhat); }

    const more = h('<div class="btns lgb"><button class="btn quiet sm" type="button">+ Set</button><button class="btn quiet sm" type="button">− Set</button><button class="btn quiet sm" type="button">Swap</button><button class="btn quiet sm" type="button">Remove</button></div>');
    const [bAdd, bLess, bSwap, bDel] = more.children;
    bAdd.onclick = () => { s.extra[blk.ex] = (s.extra[blk.ex] || 0) + 1; Store.save(); renderLogger(api); };
    bLess.disabled = plannedSets(s, blk) <= 1;
    bLess.onclick = () => { const k = plannedSets(s, blk) - 1; if (s.logged.some(x => x.ex === blk.ex && x.set === k)) { ui.toast('That set is logged. Undo it first.'); return; } s.extra[blk.ex] = (s.extra[blk.ex] || 0) - 1; Store.save(); renderLogger(api); };
    bSwap.onclick = () => openSwap(s, blk, () => renderLogger(api));
    bDel.onclick = () => {
      const go = () => { s.blocks.splice(bi, 1); s.logged = s.logged.filter(x => x.ex !== blk.ex); delete s.draft[blk.ex]; delete s.extra[blk.ex]; Store.save(); renderLogger(api); };
      if (!done) return go();
      ui.ask({ title: 'Remove ' + ex.name + '?', text: 'Its ' + done + ' logged sets go too.', yes: 'Remove', danger: true }).then(ok => ok && go());
    };
    body.appendChild(more);
    return card;
  }
  /* "230 × 6, 6, 6" when the weight holds, "95 × 15, 85 × 15" when it changes */
  function groupSets(sets) {
    const out = []; let cur = null;
    sets.forEach(x => { const w = x.weight == null ? '' : U.wt(x.weight); if (cur && cur.w === w) cur.r.push(x.reps); else { cur = { w, r: [x.reps] }; out.push(cur); } });
    return out.map(g => (g.w ? g.w + ' × ' : '') + g.r.join(', ')).join('; ');
  }

  /* Shared single-source set recorder used by both classic logger and Live workout mode.
     Prevents duplicate entries for the same (ex, set) index. */
  function recordSet(s, blk, i, w, r) {
    if (!s || !blk) return { logged: null, duplicate: false, pr: false, nextBlock: null, nextLabel: '' };
    if (s.logged.some(x => x.ex === blk.ex && x.set === i)) {
      return { logged: null, duplicate: true, pr: false, nextBlock: currentBlock(s), nextLabel: '' };
    }
    const ex = Plan.exercise(blk.ex);
    const best = T.best(blk.ex, s.id);
    const thisSession = s.logged.filter(x => x.ex === blk.ex).reduce((m, x) => Math.max(m, U.e1rm(x.weight, x.reps)), 0);
    const e = U.e1rm(w, r);
    const pr = T.hasHistory(blk.ex) && w > 0 && e > best + 0.01 && e > thisSession + 0.01;
    if (pr) s.logged.forEach(x => { if (x.ex === blk.ex) x.pr = false; });
    const entry = { ex: blk.ex, set: i, weight: w, reps: r, at: new Date().toISOString(), pr };
    s.logged.push(entry);
    for (let j = i + 1; j < plannedSets(s, blk); j++) {
      if (s.logged.some(x => x.ex === blk.ex && x.set === j)) continue;
      const dj = draft(s, blk.ex, j, blk); if (!dj.touched) { dj.w = w; dj.r = r; }
    }
    const nb = currentBlock(s);
    let nextLabel = '';
    if (nb) {
      const k = setsFor(s, nb.ex).length; const d = draft(s, nb.ex, k, nb);
      nextLabel = (nb.ex === blk.ex ? 'Set ' + (k + 1) : Plan.exercise(nb.ex).name) + (d.w != null ? ' · ' + U.wt(d.w) + ' × ' + d.r : '');
    }
    void ex;
    return { logged: entry, duplicate: false, pr, nextBlock: nb, nextLabel };
  }

  function logSet(api, s, blk, i, w, r) {
    const res = recordSet(s, blk, i, w, r);
    if (res.duplicate) return;
    const ex = Plan.exercise(blk.ex);
    Store.save(); ui.buzz(14);
    let moveTo = null;
    if (res.nextBlock) {
      if (res.nextBlock.ex !== blk.ex) moveTo = res.nextBlock.ex;
      if (!catchUp(s)) Opus.rest.start(Plan.restFor(blk.ex), 'Rest · ' + ex.name, res.nextLabel);
    } else {
      Opus.rest.stop();
      ui.toast(Plan.workout(s.workout) && Plan.workout(s.workout).conditioning ? 'All sets logged. Conditioning next.' : 'All sets logged. Finish when you’re ready.');
    }
    if (res.pr) ui.toast('New best on ' + ex.name);
    Store.save(); renderLogger(api, moveTo);
  }

  /* Pure snapshot for Live workout mode */
  function liveState(s, focusIdx) {
    if (!s) return null;
    const t = totals(s), blocks = s.blocks || [];
    if (!blocks.length) return { done: t.done, total: t.all, blockIndex: -1, blockCount: 0, block: null, setIndex: 0, plannedSets: 0, target: '', lastText: '', suggestion: null, draft: { w: null, r: null }, complete: false };
    let bi = -1;
    if (focusIdx != null && focusIdx >= 0 && focusIdx < blocks.length) bi = focusIdx;
    else { const cur = currentBlock(s); bi = cur ? blocks.indexOf(cur) : -1; }
    const complete = bi < 0;
    if (complete) return { done: t.done, total: t.all, blockIndex: blocks.length - 1, blockCount: blocks.length, block: null, setIndex: 0, plannedSets: 0, target: '', lastText: '', suggestion: null, draft: { w: null, r: null }, complete: true };
    const blk = blocks[bi], ex = Plan.exercise(blk.ex), ps = plannedSets(s, blk);
    let si = 0;
    while (si < ps && s.logged.some(x => x.ex === blk.ex && x.set === si)) si++;
    if (si >= ps) si = Math.max(0, ps - 1);
    const sg = T.suggest(blk), last = T.lastFor(blk.ex), per = blk.perSide || ex.repsNote || '';
    const own = isCustom(s);
    const target = own ? ps + (per ? ' ' + per : '') : (sg.weight != null ? U.wt(sg.weight) + ' · ' : '') + ps + '×' + repStr(blk.reps) + (per ? ' ' + per : '');
    const lastText = last ? U.fmtDateShort(last.date) + ': ' + groupSets(last.sets) : 'Nothing logged yet';
    const d = draft(s, blk.ex, si, blk);
    return { done: t.done, total: t.all, blockIndex: bi, blockCount: blocks.length, block: blk, ex, setIndex: si, plannedSets: ps, target, lastText, suggestion: sg, draft: d, complete: false, setDone: setsFor(s, blk.ex).length >= ps };
  }

  function paintLiveTimer(root, st) {
    const box = root && root.querySelector('.lv-timer'); if (!box) return;
    const running = !!(st && st.left > 0), over = !!(st && st.left <= 0);
    const mode = running ? 'run' : over ? 'over' : 'idle';
    box.classList.toggle('on', running); box.classList.toggle('over', over);
    const val = box.querySelector('.lv-tval'), bar = box.querySelector('.bar i'), btns = box.querySelector('.lv-tbtns');
    val.textContent = running ? U.fmtDuration(Math.ceil(st.left)) : over ? 'Go!' : 'Rest';
    if (bar) bar.style.width = running && st.r && st.r.total ? (100 * U.clamp(1 - st.left / st.r.total, 0, 1)).toFixed(1) + '%' : over ? '100%' : '0%';
    if (box.dataset.mode !== mode) {
      box.dataset.mode = mode; btns.innerHTML = '';
      if (mode === 'idle') {
        const tr = (Plan.p.training || {}).rest || {}, o = Store.data.settings.rest || {};
        ['isolation', 'accessory', 'compound'].forEach(k => {
          const sec = Number(o[k] || tr[k] || { compound: 180, accessory: 120, isolation: 75 }[k]);
          const b = h('<button type="button">' + U.fmtDuration(sec) + '</button>');
          b.onclick = () => Opus.rest.start(sec, 'Rest', '');
          btns.appendChild(b);
        });
      } else {
        [['−15', () => Opus.rest.adjust(-15)], ['+15', () => Opus.rest.adjust(15)], ['Skip', () => Opus.rest.stop()]].forEach(([l, fn]) => {
          const b = h('<button type="button">' + l + '</button>'); b.onclick = fn; btns.appendChild(b);
        });
      }
    }
  }

  /* Parse up to 2 pre-mapped alternatives from a cue line (e.g. "Swap: A / B", "Swap 1: A; Swap 2: B", "Alt: A or B"). */
  function parseSwapCue(cue) {
    if (typeof cue !== 'string' || !cue.trim()) return [];
    const s = cue.replace(/\s+/g, ' ').trim();
    const numbered = [];
    const reN = /\bswap\s*[12]\s*:\s*([^;|.]+)/gi;
    let m;
    while ((m = reN.exec(s)) !== null) {
      const part = m[1].trim();
      if (part) numbered.push(part);
    }
    if (numbered.length) return numbered.slice(0, 2);
    const hit = s.match(/\b(?:swaps?|alts?|alternatives?|backups?)\s*:\s*([^.]+)/i);
    if (!hit) return [];
    const body = hit[1].replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    let parts = body.split(/\s*(?:\/|\||;)\s*/).map(x => x.trim()).filter(Boolean);
    if (parts.length < 2) parts = body.split(/\s*,\s*/).map(x => x.trim()).filter(Boolean);
    if (parts.length < 2) parts = body.split(/\s+or\s+/i).map(x => x.trim()).filter(Boolean);
    return parts.slice(0, 2);
  }

  function resolveSwapRef(raw, L, tEx) {
    if (!raw) return null;
    const isObjRef = raw && typeof raw === 'object';
    const refId = isObjRef ? (raw.ex || raw.id || '') : (typeof raw === 'string' ? raw.trim() : '');
    const refName = isObjRef ? (raw.name || '') : refId;
    if (!refId && !refName) return null;
    // Match plan exercises by id first, then case-insensitive name
    if (refId && tEx[refId]) {
      const e = Plan.exercise(refId), lx = L ? L.of(refId, e) : null;
      return { id: refId, name: e.name, inPlan: true, lib: lx || null, sub: exLine(e, lx) };
    }
    const lower = (refName || refId).toLowerCase();
    for (const [id, e] of Object.entries(tEx)) {
      if (e && String(e.name || '').toLowerCase() === lower) {
        const lx = L ? L.of(id, e) : null;
        return { id, name: e.name, inPlan: true, lib: lx || null, sub: exLine(e, lx) };
      }
    }
    // Match built-in library by id or exact name
    if (L) {
      const byId = refId ? L.get(refId) : null;
      const byName = byId || L.list.find(x => x.name.toLowerCase() === lower) || L.search(refName || refId).find(x => x.name.toLowerCase() === lower || (x.aka || []).some(a => a.toLowerCase() === lower));
      if (byName) return { id: byName.id, name: byName.name, inPlan: false, lib: byName, sub: exLine(byName, byName) };
    }
    // Fallback custom alternative from cue text (materialized cleanly only if chosen)
    const slug = (refName || refId).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'swap';
    return { id: slug, name: refName || refId, inPlan: false, lib: null, custom: true, sub: 'Alternative from plan cue' };
  }

  function swapOptions(blk) {
    const L = Lib(), tEx = (Plan.p.training || {}).exercises || {};
    const ex = Plan.exercise(blk.ex);
    const lx = L ? L.of(blk.ex, ex) : null;
    const muscle = (lx && lx.muscle) || ex.muscle || null;
    const rawList = Array.isArray(blk.swaps) && blk.swaps.length ? blk.swaps : Array.isArray(ex.swaps) && ex.swaps.length ? ex.swaps : null;
    let source = 'none', raw = [];
    if (rawList) { source = 'field'; raw = rawList.slice(0, 2); }
    else {
      const parsed = parseSwapCue(blk.cue || ex.cue);
      if (parsed.length) { source = 'cue'; raw = parsed.slice(0, 2); }
    }
    const seen = new Set([blk.ex]);
    const swaps = [];
    for (const r of raw) {
      const o = resolveSwapRef(r, L, tEx);
      if (!o || seen.has(o.id)) continue;
      seen.add(o.id);
      swaps.push(o);
      if (swaps.length >= 2) break;
    }
    return { swaps, muscle, source: swaps.length ? source : 'none' };
  }

  function ensureSwapExercise(opt) {
    const t = Plan.p.training = Plan.p.training || {};
    t.exercises = t.exercises || {};
    if (opt.inPlan && t.exercises[opt.id]) return opt.id;
    let id = opt.id;
    if (opt.lib) {
      if (!t.exercises[id]) { t.exercises[id] = Lib().planEntry(opt.lib); Plan.p.updated = U.key(); }
      return id;
    }
    if (!t.exercises[id]) {
      const g = guess(opt.name);
      t.exercises[id] = { name: opt.name, type: g.type, load: g.load };
      Plan.p.updated = U.key();
    }
    return id;
  }

  function applySwap(s, blk, nx) {
    if (!s || !blk || !nx) return { ok: false, reason: 'missing' };
    if (s.blocks.some(x => x !== blk && x.ex === nx)) return { ok: false, reason: 'duplicate' };
    const prev = blk.ex;
    s.logged.forEach(x => { if (x.ex === prev) x.ex = nx; });
    if (s.extra[prev]) { s.extra[nx] = s.extra[prev]; delete s.extra[prev]; }
    delete s.draft[prev];
    blk.ex = nx;
    blk.start = null;
    delete blk.cue;
    delete blk.swaps;
    return { ok: true, prev, next: nx };
  }

  function openSwap(s, blk, redraw) {
    const ex = Plan.exercise(blk.ex);
    const info = swapOptions(blk);
    const doPick = id => {
      const res = applySwap(s, blk, id);
      if (!res.ok) { ui.toast('That one is already in this session'); return; }
      Store.save();
      redraw();
    };
    const openPicker = () => pickExercise(doPick, 'Swap ' + ex.name + ' for', { have: s.blocks.map(x => x.ex), near: blk.ex, muscle: info.muscle });
    if (!info.swaps.length) { openPicker(); return; }
    ui.sheet({
      title: 'Swap ' + ex.name, kicker: info.swaps.length + ' quick alternative' + (info.swaps.length === 1 ? '' : 's'),
      render(api) {
        const b = api.body;
        const box = h('<div class="sw-opts"></div>');
        info.swaps.forEach(opt => {
          const last = opt.inPlan ? T.lastFor(opt.id) : null;
          const lastTxt = last ? ' · Last: ' + groupSets(last.sets) : '';
          const btn = h('<button class="sw-opt" type="button"><span class="tx"><b>' + U.esc(opt.name) + '</b><small>' + U.esc((opt.sub || '') + lastTxt) + '</small></span>' + ui.icon('chev', 'chev ico') + '</button>');
          btn.onclick = () => {
            const id = ensureSwapExercise(opt);
            api.close(true);
            doPick(id);
            ui.toast('Swapped to ' + opt.name);
          };
          box.appendChild(btn);
        });
        b.appendChild(box);
        const mLabel = info.muscle ? muscleWord(info.muscle).toLowerCase() : '';
        const more = h('<button class="link sw-more" type="button">' + (mLabel ? 'Browse all ' + U.esc(mLabel) + ' lifts' : 'Browse all lifts') + '</button>');
        more.onclick = () => { api.close(true); setTimeout(openPicker, 120); };
        b.appendChild(more);
      }
    });
  }

  /* Full-screen one-hand gym view: reuses Store.data.active, recordSet, Opus.rest, ui.wake, finish */
  function openLive() {
    const s = A(); if (!s) return;
    ui.wake(true);
    let focusIdx = null, liveIv = null;
    const sh = ui.sheet({
      title: s.name, kicker: catchUp(s) ? 'Live · ' + U.fmtDateShort(s.date) : 'Live workout', full: true, foot: true,
      headExtra: '<button class="btn quiet sm lv-headbtn" type="button" data-all>All sets</button>',
      onClose() { clearInterval(liveIv); ui.wake(false); Opus.rest.onTick = null; Opus.rest.setSuppress(false); Opus.refresh(); },
      render(api) { drawLive(api); }
    });
    const ab = sh.el.querySelector('[data-all]');
    if (ab) ab.onclick = () => { clearInterval(liveIv); Opus.rest.onTick = null; sh.close(true); openLogger(); };
    Opus.rest.setSuppress(true);
    Opus.rest.onTick = st => paintLiveTimer(sh.el, st);
    if (Store.data.rest) Opus.rest.resume();

    const tick = () => {
      const k = sh.el.querySelector('.head .eyebrow');
      if (k && A() && !catchUp(A())) k.textContent = 'Live · ' + U.fmtDuration((Date.now() - new Date(A().started)) / 1000);
      if (!Store.data.rest) paintLiveTimer(sh.el, null);
    };
    tick(); liveIv = setInterval(tick, 1000);

    function drawLive(api) {
      const curS = A(); if (!curS) return;
      const st = liveState(curS, focusIdx);
      const b = api.body, ft = api.foot;
      b.innerHTML = ''; ft.innerHTML = '';
      const pct = st.total ? st.done / st.total * 100 : 0;
      const wrap = h('<div class="lv-wrap"></div>');
      const prog = h('<div class="lv-prog"><div class="lv-ptop"><span class="tag">' + st.done + ' / ' + st.total + ' sets</span>' +
        (st.blockCount > 1 ? '<span class="lv-nav"><button type="button" data-mv="-1" aria-label="Previous exercise">‹</button><span class="small num">' + (st.blockIndex + 1) + ' / ' + st.blockCount + '</span><button type="button" data-mv="1" aria-label="Next exercise">›</button></span>' : '') +
        '</div><div class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></div></div>');
      if (st.blockCount > 1) {
        const [pv, nx] = prog.querySelectorAll('[data-mv]');
        pv.disabled = st.blockIndex <= 0;
        nx.disabled = !st.complete && st.blockIndex >= st.blockCount - 1;
        pv.onclick = () => { focusIdx = Math.max(0, st.blockIndex - 1); drawLive(api); };
        nx.onclick = () => { focusIdx = Math.min(st.blockCount - 1, st.blockIndex + 1); drawLive(api); };
      }
      wrap.appendChild(prog);

      if (!st.blockCount) {
        wrap.appendChild(h('<div class="card lv-done-card"><div class="serif-h">No exercises yet</div><p class="small">Add one to start logging.</p></div>'));
        const add = h('<button class="btn block" type="button">+ Add an exercise</button>');
        add.onclick = () => pickExercise(ex => { curS.blocks.push(startBlock(ex)); Store.save(true); focusIdx = 0; drawLive(api); }, null, { have: [] });
        ft.appendChild(add);
        b.appendChild(wrap);
        return;
      }

      if (st.complete) {
        const wo = Plan.workout(curS.workout) || {};
        wrap.appendChild(h('<div class="card lv-done-card"><span class="tag">Complete</span><div class="serif-h">All sets logged</div><p class="small">' + st.done + ' sets done' + (wo.conditioning ? '. Conditioning below if you want it.' : '. Finish to save your session.') + '</p></div>'));
        if (wo.conditioning) wrap.appendChild(condCard({ body: b, el: api.el, foot: ft, close: api.close }, curS, wo.conditioning));
        b.appendChild(wrap);
        const fbtn = h('<button class="btn block lv-go" type="button">Finish workout</button>');
        fbtn.onclick = () => finish(api);
        ft.appendChild(fbtn);
        return;
      }

      const blk = st.block, ex = st.ex, sg = st.suggestion;
      const dots = Array.from({ length: st.plannedSets }, (_, i) => {
        const isDone = curS.logged.some(x => x.ex === blk.ex && x.set === i);
        return '<span class="lv-dot' + (isDone ? ' done' : i === st.setIndex ? ' now' : '') + '"></span>';
      }).join('');
      const card = h('<div class="lv-card"><div class="lv-toprow"><span class="tag">' + (blk.optional ? 'Optional · ' : '') + 'Set ' + (st.setIndex + 1) + ' of ' + st.plannedSets + '</span>' +
        '<button class="btn quiet sm" type="button" data-swap>Swap</button></div>' +
        '<div class="lv-exname">' + U.esc(ex.name) + '</div>' +
        (blk.cue || ex.cue ? '<p class="lv-cue">' + U.esc(blk.cue || ex.cue) + '</p>' : '') +
        '<div class="lv-setdots" aria-hidden="true">' + dots + '</div>' +
        '<div class="lv-meta"><div class="lv-m"><span>Target</span><b class="num">' + U.esc(st.target) + '</b></div>' +
        '<div class="lv-m last"><span>Last time</span><b class="num">' + U.esc(st.lastText) + '</b></div></div>' +
        '<div class="lv-plate"></div></div>');
      card.querySelector('[data-swap]').onclick = () => openSwap(curS, blk, () => drawLive(api));
      wrap.appendChild(card);

      if (!catchUp(curS)) {
        const tm = h('<div class="lv-timer" data-mode=""><div class="lv-trow"><span class="lv-tval num">Rest</span><span class="lv-tbtns"></span></div><div class="bar"><i style="width:0%"></i></div></div>');
        wrap.appendChild(tm);
      }
      if (sg && sg.reason && !isCustom(curS)) wrap.appendChild(h('<p class="small" style="padding:0 4px">' + U.esc(sg.reason) + '</p>'));
      b.appendChild(wrap);

      const d = st.draft, pBase = T.plateBase(blk.ex), pWhat = T.isBarbell(blk.ex) && ex.base == null ? 'bar' : 'machine';
      const pBox = card.querySelector('.lv-plate');
      const paintPlates = () => { pBox.innerHTML = pBase != null ? plateView(d.w, pBase, pWhat) : ''; };
      paintPlates();

      const footBox = h('<div class="lv-foot"><div class="lv-inputs">' +
        '<div class="lv-ctrl"><label for="lv-w">lb</label><div class="lv-step"><button type="button" data-wm aria-label="Less weight">−</button><input id="lv-w" class="num" inputmode="decimal" placeholder="lb"><button type="button" data-wp aria-label="More weight">+</button></div></div>' +
        '<div class="lv-ctrl"><label for="lv-r">Reps</label><div class="lv-step"><button type="button" data-rm aria-label="One less rep">−</button><input id="lv-r" class="num" inputmode="numeric" placeholder="reps"><button type="button" data-rp aria-label="One more rep">+</button></div></div>' +
        '</div><button class="btn block lv-go" type="button">' + (st.setDone ? 'Next exercise' : (st.done + 1 >= st.total ? 'Done · Finish' : 'Done · Next')) + '</button></div>');
      const wI = footBox.querySelector('#lv-w'), rI = footBox.querySelector('#lv-r'), go = footBox.querySelector('.lv-go');
      wI.value = d.w == null ? '' : U.wt(d.w);
      rI.value = d.r == null ? '' : d.r;
      const numVal = el => { const v = parseFloat(String(el.value).replace(',', '.')); return isNaN(v) ? null : v; };
      wI.oninput = () => { d.w = numVal(wI); d.touched = true; Store.save(); paintPlates(); };
      rI.oninput = () => { rI.value = rI.value.replace(/[^0-9]/g, ''); d.r = numVal(rI); d.touched = true; Store.save(); };
      footBox.querySelector('[data-wm]').onclick = () => { d.w = T.step(blk.ex, numVal(wI), -1); d.touched = true; wI.value = U.wt(d.w); Store.save(); ui.buzz(6); paintPlates(); };
      footBox.querySelector('[data-wp]').onclick = () => { d.w = T.step(blk.ex, numVal(wI), 1); d.touched = true; wI.value = U.wt(d.w); Store.save(); ui.buzz(6); paintPlates(); };
      footBox.querySelector('[data-rm]').onclick = () => { d.r = Math.max(0, (numVal(rI) || 0) - 1); d.touched = true; rI.value = d.r; Store.save(); ui.buzz(6); };
      footBox.querySelector('[data-rp]').onclick = () => { d.r = Math.max(0, (numVal(rI) || 0) + 1); d.touched = true; rI.value = d.r; Store.save(); ui.buzz(6); };
      go.onclick = () => {
        if (st.setDone) { focusIdx = null; drawLive(api); return; }
        const rv = numVal(rI);
        if (!rv) { ui.toast('Enter reps first'); rI.focus(); return; }
        const res = recordSet(curS, blk, st.setIndex, numVal(wI), rv);
        if (res.duplicate) { focusIdx = null; drawLive(api); return; }
        Store.save(); ui.buzz(14);
        if (res.nextBlock) {
          if (!catchUp(curS)) Opus.rest.start(Plan.restFor(blk.ex), 'Rest · ' + ex.name, res.nextLabel);
          focusIdx = null;
        } else {
          Opus.rest.stop();
        }
        if (res.pr) ui.toast('New best on ' + ex.name);
        drawLive(api);
      };
      ft.appendChild(footBox);
      paintLiveTimer(api.el, Store.data.rest ? { left: (Store.data.rest.endAt - Date.now()) / 1000, r: Store.data.rest } : null);
    }
  }

  function condCard(api, s, c) {
    const card = h('<div class="ex' + (!currentBlock(s) && !s.cond ? ' cur' : '') + '"><div class="eh"><div class="tx"><div class="tag">Conditioning</div><div class="nm">' + U.esc(c.name) + '</div><div class="tg">' + U.esc(c.detail || '') + '</div></div>' +
      '<span class="ck' + (s.cond ? ' on' : '') + '" role="checkbox" aria-checked="' + !!s.cond + '" tabindex="0">' + ui.CK + '</span></div></div>');
    card.querySelector('.ck').onclick = () => { s.cond = !s.cond; Store.save(); renderLogger(api); };
    if (c.rounds && c.work) {
      const b = h('<div class="eb"><button class="btn ghost" type="button">Start interval timer</button></div>');
      b.querySelector('button').onclick = () => intervals(c, () => { s.cond = true; Store.save(); renderLogger(api); });
      card.appendChild(b);
    }
    return card;
  }

  /* interval timer for conditioning: work / easy phases with a chime at each change */
  function intervals(c, onDone) {
    const phases = []; for (let i = 0; i < c.rounds; i++) { phases.push({ k: 'Hard', s: c.work, r: i + 1 }); if (c.rest) phases.push({ k: 'Easy', s: c.rest, r: i + 1 }); }
    let pi = -1, endAt = 0, iv = null, paused = null;
    const sh = ui.sheet({
      title: c.name, kicker: c.rounds + ' rounds', full: true,
      onClose() { clearInterval(iv); },
      render(api) {
        api.body.style.justifyContent = 'center';
        api.body.appendChild(h('<div class="figure" style="padding-top:10vh"><div class="tag" id="iv-phase">Get ready</div><div class="v num" id="iv-t" style="font-size:96px;margin-top:12px">0:05</div><div class="k" id="iv-r">Round 1 of ' + c.rounds + '</div></div>'));
        const bar = h('<div class="bar" style="margin:24px 8px"><i id="iv-bar" style="width:0%"></i></div>'); api.body.appendChild(bar);
        const btns = h('<div class="btns" style="margin-top:12px"><button class="btn quiet" type="button">Pause</button><button class="btn ghost" type="button">Skip phase</button></div>');
        btns.children[0].onclick = () => { if (paused == null) { paused = endAt - Date.now(); btns.children[0].textContent = 'Resume'; } else { endAt = Date.now() + paused; paused = null; btns.children[0].textContent = 'Pause'; } };
        btns.children[1].onclick = () => { endAt = Date.now(); };
        api.body.appendChild(btns);
      }
    });
    endAt = Date.now() + 5000; ui.wake(true);
    const step = () => {
      if (paused != null) return;
      const left = (endAt - Date.now()) / 1000;
      const ph = phases[pi];
      const tEl = sh.el.querySelector('#iv-t'); if (!tEl) return clearInterval(iv);
      tEl.textContent = U.fmtDuration(Math.ceil(Math.max(0, left)));
      if (ph) sh.el.querySelector('#iv-bar').style.width = (100 * (1 - left / ph.s)).toFixed(1) + '%';
      if (left <= 0) {
        pi++;
        if (pi >= phases.length) { clearInterval(iv); ui.chime(); ui.buzz([80, 60, 80]); sh.el.querySelector('#iv-phase').textContent = 'Done'; sh.el.querySelector('#iv-r').textContent = 'Nice work'; onDone && onDone(); setTimeout(() => sh.close(), 1600); return; }
        const p = phases[pi]; endAt = Date.now() + p.s * 1000; ui.chime(); ui.buzz(40);
        sh.el.querySelector('#iv-phase').textContent = p.k; sh.el.querySelector('#iv-phase').style.color = p.k === 'Hard' ? 'var(--gold-2)' : 'var(--dim)';
        sh.el.querySelector('#iv-r').textContent = 'Round ' + p.r + ' of ' + c.rounds;
      }
    };
    iv = setInterval(step, 200); step();
  }

  const loadName = { 'barbell-lower': 'Barbell, lower body', 'barbell-upper': 'Barbell, upper body', dumbbell: 'Dumbbell', machine: 'Machine', cable: 'Cable', bodyweight: 'Bodyweight' };
  const Lib = () => Opus.lib;
  const muscleWord = m => ((Lib() ? Lib().muscles : []).find(x => x[0] === m) || [0, ''])[1];
  /* the sets and reps to start an added exercise on: the plan's own for that lift if it has one, else the library's */
  function startBlock(ex) {
    const ws = (Plan.p.training || {}).workouts || {};
    for (const id in ws) { if (/^catch-up-/.test(id)) continue; const b = (ws[id].blocks || []).find(x => x.ex === ex); if (b && b.sets && Array.isArray(b.reps)) return { ex, sets: b.sets, reps: b.reps.slice(), start: null }; }
    const lx = Lib() && Lib().of(ex, Plan.exercise(ex));
    return { ex, sets: 3, reps: (lx && lx.repRange ? lx.repRange : [8, 12]).slice(), start: null };
  }
  /* "Chest · Barbell · Accessory" */
  function exLine(e, lx) {
    const parts = lx ? [muscleWord(lx.muscle), lx.equip] : [loadName[e.load] || ''];
    parts.push(typeName[e.type] || '');
    if (e.repsNote) parts.push(e.repsNote);
    return parts.filter(Boolean).join(' · ');
  }
  /* a first guess at a new exercise's type and equipment, from its name */
  function guess(name) {
    const w = ' ' + (Lib() ? Lib().words(name).join(' ') : name.toLowerCase()) + ' ';
    const has = re => re.test(w);
    let load = 'dumbbell';
    if (has(/ (cable|rope|pulldown|pushdown|crossover) /)) load = 'cable';
    else if (has(/ (machine|smith|hammer strength|press machine|leg press|pec deck|hack|pendulum|sled|kettlebell|landmine) /)) load = 'machine';
    else if (has(/ (barbell|trap bar|ez) /)) load = has(/ (squat|deadlift|lunge|good morning|hip thrust|romanian|clean|snatch|step up|split) /) ? 'barbell-lower' : 'barbell-upper';
    else if (has(/ (bodyweight|push up|pull up|chin up|dip|plank|crunch|sit up|hang|band|burpee) /)) load = 'bodyweight';
    let type = 'accessory';
    if (has(/ (curl|raise|extension|fly|kickback|pushdown|shrug|crunch|plank|calf|abduction|adduction|pullover|face pull) /)) type = 'isolation';
    else if (load.startsWith('barbell') && has(/ (squat|deadlift|bench|overhead press|clean|snatch|row) /)) type = 'compound';
    return { type, load };
  }
  /* The exercise picker, used by Add an exercise and Swap. Your own exercises come first, then the library.
     Picking from the library copies that exercise into the plan, set up, under its own id; picking one of yours
     keeps your id, so history and bests stay. opts.have: ids already in the session; opts.near: the one being swapped. */
  function pickExercise(cb, title, opts) {
    opts = opts || {};
    ui.sheet({ title: title || 'Add exercise', full: true, render(api) {
      const t = Plan.p.training = Plan.p.training || {}; t.exercises = t.exercises || {};
      const L = Lib(), have = new Set(opts.have || []);
      const q = h('<input class="input" type="search" placeholder="Search, e.g. close grip, db row, calves" autocomplete="off" autocapitalize="off" spellcheck="false">');
      const mus = h('<div class="chips lib-mus" role="group" aria-label="Muscle"></div>');
      const list = h('<div class="lib-list"></div>');
      api.body.appendChild(q); if (L) api.body.appendChild(mus); api.body.appendChild(list);
      let shown = [], picked = false, muscle = opts.muscle || null;
      const pick = id => { if (picked) return; picked = true; try { q.blur(); } catch (e) {} api.close(); cb(id); };
      const mineOf = {}; // library id -> his exercise id
      const mine = () => Object.keys(t.exercises).map(id => Plan.exercise(id)).filter(e => e && e.name).map(e => {
        const lx = L ? L.of(e.id, e) : null; if (lx && !mineOf[lx.id]) mineOf[lx.id] = e.id; return { e, lx };
      });
      const fromLib = x => {
        if (mineOf[x.id]) return pick(mineOf[x.id]);
        let id = x.id; while (t.exercises[id]) id += '-2';
        t.exercises[id] = L.planEntry(x); Plan.p.updated = U.key(); Store.save(true);
        pick(id);
      };
      const sec = (label, rows) => { if (!rows.length) return; list.appendChild(h('<div class="eyebrow lib-h">' + U.esc(label) + '</div>')); const c = h('<div class="card"></div>'); rows.forEach(r => c.appendChild(r)); list.appendChild(c); };
      const row = (name, sub, onTap, inSession) => {
        const r = h('<button class="row tap' + (inSession ? ' lib-in' : '') + '" type="button"><span class="tx"><b>' + U.esc(name) + '</b><small>' + U.esc(sub) + (inSession ? ' · in this session' : '') + '</small></span>' + ui.icon(inSession ? 'check' : 'plus', 'chev ico') + '</button>');
        r.onclick = onTap; return r;
      };
      const mineRow = m => row(m.e.name, exLine(m.e, m.lx), () => pick(m.e.id), have.has(m.e.id));
      const libRow = x => row(x.name, exLine(x, x), () => fromLib(x), false);
      const drawMus = () => {
        if (!L) return;
        mus.innerHTML = '';
        L.muscles.forEach(([k, label]) => { const c = h('<button class="chip' + (muscle === k ? ' on' : '') + '" type="button" aria-pressed="' + (muscle === k) + '">' + U.esc(label) + '</button>'); c.onclick = () => { muscle = muscle === k ? null : k; drawMus(); draw(); }; mus.appendChild(c); });
      };
      const CAP = 60;
      const draw = () => {
        const raw = q.value.trim(), term = raw.toLowerCase();
        const yours = mine();
        list.innerHTML = '';
        shown = [];
        // his own: matched by his name and, if it's a library lift, every other name it goes by
        const fit = m => { if (muscle && (!m.lx || m.lx.muscle !== muscle)) return 0; if (!term) return 1; let s = L && m.lx ? L.score(m.lx, raw) : 0; if (m.e.name.toLowerCase().includes(term)) s = Math.max(s, 6); if (L && !s) { const ws = L.words(raw), nw = L.words(m.e.name); if (ws.length && ws.every(q => nw.some(w => w.startsWith(q)))) s = 4; } return s; };
        const ym = yours.map(m => [fit(m), m]).filter(r => r[0] > 0).sort((a, b) => term ? b[0] - a[0] || a[1].e.name.localeCompare(b[1].e.name) : a[1].e.name.localeCompare(b[1].e.name)).map(r => r[1]);
        // swapping with nothing typed: other ways to do the same lift come first
        if (!term && !muscle && L && opts.near) {
          const me = Plan.exercise(opts.near), nx = L.of(opts.near, me);
          if (nx) {
            const like = L.list.filter(x => x.family === nx.family && x.id !== nx.id);
            const rows = like.map(x => mineOf[x.id] ? mineRow(yours.find(m => m.e.id === mineOf[x.id])) : libRow(x)).filter(Boolean);
            sec('Other ways to do ' + nx.family.toLowerCase(), rows);
            shown = shown.concat(like.map(x => ({ id: mineOf[x.id] || null, lib: x, name: x.name })));
          }
        }
        sec(term || muscle ? 'Yours' : 'Your exercises', ym.map(mineRow));
        shown = shown.concat(ym.map(m => ({ id: m.e.id, name: m.e.name })));
        if (L && (term || muscle)) {
          const hits = L.search(raw, muscle).filter(x => !mineOf[x.id]);
          if (!term && muscle) {
            // browsing one muscle: grouped by kind of lift
            const fams = []; hits.forEach(x => { let f = fams.find(f => f.n === x.family); if (!f) fams.push(f = { n: x.family, xs: [] }); f.xs.push(x); });
            fams.forEach(f => sec(f.n, f.xs.map(libRow)));
          } else {
            sec('Library', hits.slice(0, CAP).map(libRow));
            if (hits.length > CAP) list.appendChild(h('<p class="empty lib-more">' + (hits.length - CAP) + ' more. Keep typing to narrow it down.</p>'));
          }
          shown = shown.concat(hits.map(x => ({ id: null, lib: x, name: x.name })));
        } else if (L && !term) {
          list.appendChild(h('<p class="empty lib-more">Or search the library: ' + L.list.length + ' lifts and their variations, each already set up.</p>'));
        }
        if (term && !shown.some(x => x.name.toLowerCase() === term)) {
          const r = h('<button class="row tap" type="button"><span class="tx"><b>+ Add “' + U.esc(raw) + '” as your own</b><small>' + (shown.length ? 'Not in the list? ' : '') + 'Pick its type and equipment next</small></span></button>');
          r.onclick = () => newExercise(raw);
          const c = h('<div class="card lib-own"></div>'); c.appendChild(r);
          if (shown.length) list.appendChild(c); else list.insertBefore(c, list.firstChild);
        }
        if (!list.children.length) list.appendChild(h('<p class="empty">Type a name to add a new exercise.</p>'));
      };
      const take = x => x.id ? pick(x.id) : fromLib(x.lib);
      const newExercise = name => {
        api.body.innerHTML = '';
        let { type, load } = guess(name);
        api.body.appendChild(h('<div class="serif-h">' + U.esc(name) + '</div>'));
        api.body.appendChild(h('<p class="lib-note">My guess from the name. Change it if it’s off.</p>'));
        const tc = h('<div class="field"><label>Type (sets the rest timer)</label><div class="chips">' + ['compound', 'accessory', 'isolation'].map(k => '<button class="chip" data-v="' + k + '" type="button">' + typeName[k] + '</button>').join('') + '</div></div>');
        const lc = h('<div class="field"><label>Equipment (sets the weight jumps)</label><div class="chips">' + Object.keys(loadName).map(k => '<button class="chip" data-v="' + k + '" type="button">' + loadName[k] + '</button>').join('') + '</div></div>');
        const sync = () => { tc.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.v === type)); lc.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.v === load)); };
        tc.querySelectorAll('.chip').forEach(c => c.onclick = () => { type = c.dataset.v; sync(); });
        lc.querySelectorAll('.chip').forEach(c => c.onclick = () => { load = c.dataset.v; sync(); });
        sync(); api.body.appendChild(tc); api.body.appendChild(lc);
        const sv = h('<button class="btn block" type="button">Add it</button>');
        sv.onclick = () => {
          let id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || U.uid();
          while (t.exercises[id] || (Lib() && Lib().get(id))) id += '-2';
          t.exercises[id] = { name, type, load }; Plan.p.updated = U.key(); Store.save(true);
          pick(id);
        };
        api.body.appendChild(sv);
      };
      q.oninput = draw; drawMus(); draw();
      // Return on the keyboard: the exact match, the only match, or start a new one
      q.onkeydown = ev => {
        if (ev.key !== 'Enter') return; ev.preventDefault();
        const term = q.value.trim(); if (!term) return;
        const exact = shown.find(e => e.name.toLowerCase() === term.toLowerCase());
        if (exact) take(exact); else if (shown.length === 1) take(shown[0]); else if (!shown.length) newExercise(term); else { try { q.blur(); } catch (e) {} }
      };
      if (!opts.muscle) setTimeout(() => { try { q.focus(); } catch (e) {} }, 350);
    } });
  }

  function finish(api) {
    const s = A();
    if (!s.logged.length) return ui.ask({ title: 'No sets logged', text: 'Close this session without saving it?', yes: 'Close it' }).then(ok => { if (ok) { Store.data.active = null; Store.save(); Opus.rest.stop(); api.close(); } });
    const rec = { id: s.id, workout: s.workout, name: (s.name || '').trim() || 'Custom workout', date: s.date, started: s.started, finished: new Date().toISOString(),
      sets: s.logged.map(x => ({ ex: x.ex, weight: x.weight, reps: x.reps, at: x.at, pr: !!x.pr })), conditioning: !!s.cond };
    if (s.floor) rec.floor = true;
    if ((s.note || '').trim()) rec.note = s.note.trim();
    const wo = Plan.workout(s.workout) || {};
    if ((wo.warmup || []).length) rec.warmup = s.warm.slice().sort((a, b) => a - b).map(i => wo.warmup[i]).filter(Boolean);
    if ((wo.cooldown || []).length) rec.cooldown = s.cool.slice().sort((a, b) => a - b).map(i => wo.cooldown[i]).filter(Boolean);
    if (catchUp(s)) { const noon = U.parseKey(s.date); noon.setHours(12); rec.started = rec.finished = noon.toISOString(); rec.catchUp = true; } // logged afterwards: no real duration
    Store.data.workouts.push(rec); Store.data.active = null; Opus.rest.stop();
    const wid = Plan.kindId('workout'); if (wid && s.date === U.key() && !isCustom(s)) Plan.setChecked(new Date(), wid, true);
    Store.save(true); api.close(true); ui.wake(false);
    summary(rec);
  }
  function summary(rec) {
    ui.sheet({ title: rec.name, kicker: 'Session saved · ' + U.fmtDateShort(rec.date), onClose: () => Opus.refresh(), render(api) {
      const mins = Math.round((new Date(rec.finished) - new Date(rec.started)) / 60000);
      const vol = U.sum(rec.sets.map(x => (x.weight || 0) * x.reps));
      api.body.appendChild(h('<div class="stats"><div class="stat"><span class="v">' + (mins || '—') + '</span><span class="k">Minutes</span></div><div class="stat"><span class="v">' + rec.sets.length + '</span><span class="k">Sets</span></div><div class="stat"><span class="v">' + (vol >= 10000 ? U.num(vol / 1000, 1) + 'k' : Math.round(vol)) + '</span><span class="k">lb moved</span></div></div>'));
      const prs = rec.sets.filter(x => x.pr);
      if (prs.length) {
        const c = h('<div class="card"></div>');
        prs.forEach(x => c.appendChild(h('<div class="row"><span class="best">' + ui.icon('laurel', '') + '</span><span class="tx"><b>' + U.esc(Plan.exercise(x.ex).name) + '</b><small class="num">' + U.wt(x.weight) + ' × ' + x.reps + ' · est. max ' + Math.round(U.e1rm(x.weight, x.reps)) + '</small></span><span class="best">New best</span></div>')));
        api.body.appendChild(c);
      }
      api.body.appendChild(sessionDetail(rec));
      api.body.appendChild(savedLine());
      const nx = isCustom(rec) && Plan.workoutFor(U.parseKey(rec.date)) && !Store.data.workouts.some(x => x.date === rec.date && !isCustom(x)) ? { today: Plan.workoutFor(U.parseKey(rec.date)) } : Plan.nextWorkoutAfter(new Date());
      if (nx && nx.today) api.body.appendChild(h('<p class="note">Kept apart from your plan. ' + U.esc(nx.today.name) + ' is still open for today, and your plan’s targets didn’t move.</p>'));
      else if (nx) api.body.appendChild(h('<p class="note">Next: ' + U.esc(nx.workout.name) + ' on ' + U.DAY_NAMES[nx.date.getDay()] + '. Your next targets are ready in Body.</p>'));
    } });
  }
  /* where the session is: saved on the phone, on its way to Grok, or with Grok. */
  const savedLine = () => ui.savedLine({ to: 'Grok', offText: 'Saved on this phone. Turn on Sync in Settings so Grok sees your workouts.' });
  /* plain-text log to paste to Claude or Grok */
  function logText(rec) {
    const d = U.parseKey(rec.date), lines = ['## ' + U.DAY_NAMES[d.getDay()].slice(0, 3) + ' ' + rec.date + ' · ' + rec.name + (rec.catchUp ? ' (logged afterwards)' : '')];
    const by = {}; rec.sets.forEach(x => (by[x.ex] = by[x.ex] || []).push(x));
    Object.entries(by).forEach(([ex, ss]) => lines.push('- ' + Plan.exercise(ex).name + ': ' + ss.map(x => (x.weight != null ? U.wt(x.weight) + 'x' : '') + x.reps).join(', ') + (ss.some(x => x.pr) ? ' (new best)' : '')));
    const wo = Plan.workout(rec.workout) || {};
    (wo.blocks || []).forEach(b => { if (!by[b.ex]) lines.push('- ' + Plan.exercise(b.ex).name + ': skipped'); });
    if (rec.warmup) lines.push('- Warm-up: ' + (rec.warmup.length ? rec.warmup.join('; ') : 'skipped'));
    if (wo.conditioning) lines.push('- ' + wo.conditioning.name + ': ' + (rec.conditioning ? 'done' : 'skipped'));
    if (rec.cooldown) lines.push('- Cool-down: ' + (rec.cooldown.length ? rec.cooldown.join('; ') : 'skipped'));
    if (!rec.catchUp) { const mins = Math.round((new Date(rec.finished) - new Date(rec.started)) / 60000); if (mins) lines.push('- Time: ' + mins + ' min'); }
    if (rec.note) lines.push('- Notes: ' + rec.note.replace(/\n+/g, ' '));
    return lines.join('\n');
  }
  function sessionDetail(rec) {
    const by = {}; rec.sets.forEach(x => (by[x.ex] = by[x.ex] || []).push(x));
    const c = h('<div class="card"></div>');
    Object.entries(by).forEach(([ex, ss]) => c.appendChild(h('<div class="row"><span class="tx"><b>' + U.esc(Plan.exercise(ex).name) + '</b><small class="num">' + ss.map(x => (x.weight != null ? U.wt(x.weight) + '×' : '') + x.reps).join('  ') + '</small></span></div>')));
    if (rec.note) c.appendChild(h('<div class="row"><span class="tx"><small style="font-size:13.5px;color:var(--ink-2)">' + U.esc(rec.note) + '</small></span></div>'));
    return c;
  }
  function historySheet(rec) {
    ui.sheet({ title: rec.name, kicker: (isCustom(rec) ? 'Custom · ' : '') + U.DAY_NAMES[U.parseKey(rec.date).getDay()] + ' · ' + U.fmtDateShort(rec.date), render(api) {
      api.body.appendChild(sessionDetail(rec));
      if (isCustom(rec)) { const ag = h('<button class="btn ghost" type="button">Do this one again</button>'); ag.onclick = () => { api.close(true); setTimeout(() => start('free', U.key(), { name: rec.name, blocks: blocksOf(rec) }), 180); }; api.body.appendChild(ag); }
      const del = h('<button class="btn danger" type="button">Delete this session</button>');
      del.onclick = () => ui.ask({ title: 'Delete session?', text: 'This removes it from your history and trends.', yes: 'Delete', danger: true }).then(ok => { if (ok) { Store.data.workouts = Store.data.workouts.filter(w => w.id !== rec.id); const dl = Store.data.deleted = Store.data.deleted || {}; (dl.workouts = dl.workouts || {})[rec.id] = new Date().toISOString(); Store.save(); api.close(); Opus.refresh(); } });
      api.body.appendChild(del);
    } });
  }

  /* ---------- the tab ---------- */
  function render(v) {
    const d = new Date(), t = Plan.p.training || {};
    v.appendChild(ui.tabHeader({ eyebrow: 'Week of ' + U.fmtDateShort(U.weekStart(d)), title: 'Body' }));
    let n = 0; const R = () => U.roman(++n);

    if (A()) {
      const s = A();
      const canFloor = !s.logged.length && !s.floor && !isCustom(s);
      const c = h('<div class="next" style="flex-direction:column;align-items:stretch"><div class="body"><div class="k">' + (s.floor ? 'Floor mode · in progress' : 'In progress') + '</div><div class="h">' + U.esc(s.name) + '</div><div class="s">' + s.logged.length + ' sets logged · started ' + new Date(s.started).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '</div></div><div class="btns"><button class="btn" type="button" data-live>Live view</button><button class="btn quiet" type="button" data-all>All sets</button></div>' + (canFloor ? '<div class="cw-links"><button class="link" type="button" data-floor>Swap to 20-min floor mode</button></div>' : '') + '</div>');
      c.querySelector('[data-live]').onclick = () => openLive();
      c.querySelector('[data-all]').onclick = () => openLogger();
      if (canFloor) c.querySelector('[data-floor]').onclick = () => startFloor(s.workout, s.date);
      v.appendChild(c);
    } else {
      const w = Plan.workoutFor(d), doneToday = Store.data.workouts.some(x => x.date === U.key(d) && !(w && isCustom(x)));
      const ownToday = Store.data.workouts.filter(x => x.date === U.key(d) && isCustom(x));
      if (w && !doneToday) {
        const est = (w.blocks || []).reduce((m, b) => m + b.sets * (Plan.restFor(b.ex) + 45), 0) / 60 + ((w.conditioning || {}).minutes || 0) + 8;
        const c = h('<div class="next" style="flex-direction:column;align-items:stretch"><div class="body"><div class="k">Today · ' + U.esc(w.name) + '</div><div class="h">' + U.esc(w.focus || w.name) + '</div><div class="s">' + U.esc(Plan.workoutSummary(w)) + ' · about ' + Math.round(est / 5) * 5 + ' min</div></div><button class="btn block" type="button">Start workout</button><div class="cw-links"><button class="link" type="button">Live view</button><span aria-hidden="true">·</span><button class="link" type="button">Bad day · 20 min</button><span aria-hidden="true">·</span><button class="link" type="button">More</button></div></div>');
        c.querySelector('.btn').onclick = () => start(w.id);
        const lk = c.querySelectorAll('.cw-links .link');
        lk[0].onclick = () => { start(w.id, undefined, { live: true }); };
        lk[1].onclick = () => startFloor(w.id);
        lk[2].onclick = () => chooseWorkout();
        if (ownToday.length) c.querySelector('.body').appendChild(h('<div class="s cw-done">' + ui.icon('check', 'ico') + ' ' + U.esc(ownToday.map(x => x.name).join(', ')) + ' logged today, kept apart from the plan</div>'));
        v.appendChild(c);
      } else {
        const nx = Plan.nextWorkoutAfter(d);
        const c = h('<div class="next" style="flex-direction:column;align-items:stretch"><div class="body"><div class="k">' + (doneToday ? 'Done today' : 'Rest day') + '</div><div class="h">' + (doneToday ? 'Session logged' : 'Recover well') + '</div><div class="s">' + (nx ? 'Next: ' + U.esc(nx.workout.name) + ' on ' + U.DAY_NAMES[nx.date.getDay()] : 'No sessions scheduled') + '</div></div><button class="btn block" type="button">Log a workout</button><div class="cw-links"><button class="link" type="button">Custom workout</button></div></div>');
        c.querySelector('.btn').onclick = () => chooseWorkout();
        c.querySelector('.cw-links .link').onclick = () => customSheet();
        v.appendChild(c);
      }
    }

    // week strip
    const ws = U.weekStart(d); const strip = h('<div class="week"></div>');
    for (let i = 0; i < 7; i++) {
      const dd = U.addDays(ws, i), w = Plan.workoutFor(dd), done = Store.data.workouts.some(x => x.date === U.key(dd) && !(w && isCustom(x)));
      strip.appendChild(h('<div class="wd' + (U.key(dd) === U.key(d) ? ' today' : '') + (done ? ' done' : '') + (!w ? ' rest' : '') + '"><span class="d">' + U.DAYS[i].toUpperCase().slice(0, 2) + '</span><span class="w">' + (w ? U.esc(w.name.replace(/^(Lower|Upper) /, (m, a) => a[0] + ' ')) : '·') + '</span><span class="dot"></span></div>'));
    }
    v.appendChild(strip);

    // dated session adjustment (if any) before the first section
    { const adj = Plan.workoutFor(d) ? adjustLine(d) : null; if (adj) v.appendChild(adj); }

    // breathing: manual nose strips tick
    if (Opus.breath) Opus.breath.section(v, R(), d);

    // weigh-ins (moved here from Food)
    {
      const wts = (Store.data.weights || []).filter(w => w && w.date && w.lb != null).slice().sort((a, b) => a.date.localeCompare(b.date));
      const g = ((Plan.p.food || {}).goal) || {};
      const sec = h('<div class="sec"><div class="sh"><span class="r">' + R() + '</span><span class="t">Weigh-ins</span><span class="c">' + (g.target ? 'goal ' + g.target + ' lb' : wts.length + ' logged') + '</span></div><div class="card pad bd-wt"></div></div>');
      const c = sec.querySelector('.card');
      if (wts.length) {
        const last = wts[wts.length - 1], first = wts[0], ch = Math.round((last.lb - first.lb) * 10) / 10;
        const days = Math.round((U.parseKey(last.date) - U.parseKey(first.date)) / 864e5);
        c.appendChild(h('<div class="bd-wh"><div><span class="bd-big num">' + U.wt(last.lb) + '</span><span class="small"> lb · ' + U.fmtDateShort(last.date) + '</span></div>' + (wts.length > 1 && days > 0 ? '<span class="tag">' + (ch <= 0 ? '−' : '+') + Math.abs(ch) + ' lb in ' + days + ' days</span>' : '') + '</div>'));
        const recent = wts.filter(w => U.daysBetween(U.parseKey(w.date), d) < 7), avg7 = recent.length ? U.avg(recent.map(w => w.lb)) : null, now = avg7 || last.lb;
        if (g.target) c.appendChild(h('<div class="stats"><div class="stat"><span class="v">' + (avg7 ? U.wt(avg7) : '—') + '</span><span class="k">7-day avg</span></div><div class="stat"><span class="v">' + U.wt(now - g.target) + '</span><span class="k">To go</span></div><div class="stat"><span class="v">' + g.target + '</span><span class="k">Goal</span></div></div>'));
        if (g.start && g.target && g.start !== g.target) {
          const pct = U.clamp((g.start - now) / (g.start - g.target), 0, 1);
          c.appendChild(h('<div style="display:flex;flex-direction:column;gap:6px"><div class="bar"><i style="width:' + (pct * 100).toFixed(1) + '%"></i></div><div class="small num" style="display:flex;justify-content:space-between"><span>' + g.start + ' start</span><span>' + Math.round(pct * 100) + '%</span><span>' + g.target + ' goal</span></div></div>'));
        }
        if (wts.length > 1) c.appendChild(ui.chart(wts.slice(-60).map(w => ({ date: w.date, v: w.lb })), { h: 100, target: g.target, fmt: x => U.wt(x) }));
      } else c.appendChild(h('<p class="small" style="margin:0">Weigh in in the morning, before food, and the trend builds here.</p>'));
      const b = h('<button class="btn ghost" type="button">Weigh in</button>'); b.onclick = () => Opus.food && Opus.food.weighIn(); c.appendChild(b);
      v.appendChild(sec);
    }

    // hair, when the plan has a hair routine
    if (Opus.hair) Opus.hair.section(v, R, d);

    // next targets: progressive overload
    const target = Plan.workoutFor(d) || (Plan.nextWorkoutAfter(d) || {}).workout;
    if (target) {
      const sec = h('<div class="sec"><div class="sh"><span class="r">' + R() + '</span><span class="t">Next targets</span><span class="c">' + U.esc(target.name) + '</span></div><div class="card"></div></div>');
      (target.blocks || []).forEach(b => {
        const sg = T.suggest(b), last = T.lastFor(b.ex), ex = Plan.exercise(b.ex);
        const lastTxt = last ? U.wt(Math.max(...last.sets.map(x => x.weight || 0))) + ' × ' + last.sets.map(x => x.reps).join(',') : 'No history';
        const nextTxt = sg.weight != null ? U.wt(sg.weight) + ' × ' + sg.reps : (sg.kind === 'reps' ? '+1 rep' : 'Find it');
        sec.querySelector('.card').appendChild(h('<div class="row" style="align-items:flex-start"><span class="tx"><b>' + U.esc(ex.name) + (sg.kind === 'up' ? ' <span class="tag" style="margin-left:6px">Move up</span>' : '') + '</b><small>' + U.esc(sg.reason) + '</small></span>' +
          '<span style="text-align:right;display:flex;flex-direction:column;gap:2px"><b class="num" style="color:var(--gold-2);font-weight:600">' + nextTxt + '</b><span class="small num">' + lastTxt + '</span></span></div>'));
      });
      sec.appendChild(h('<p class="small" style="padding:0 4px">Double progression: build reps to the top of the range on every set, then add weight. Bigger jumps for squat and RDL, smaller for presses, the next dumbbell for DB work.</p>'));
      v.appendChild(sec);
    }

    // plate math
    const pm = h('<div class="sec"><div class="sh"><span class="r">' + R() + '</span><span class="t">Plate math</span><span class="c">' + (t.bar || 45) + ' lb bar</span></div><div class="card pad" style="display:flex;flex-direction:column;gap:12px"></div></div>');
    const sq = (target && (target.blocks || []).find(b => T.isBarbell(b.ex))) || null;
    const startW = sq ? (T.suggest(sq).weight || 135) : 135;
    const out = h('<div></div>');
    const st = ui.stepper({ label: 'Barbell total', value: startW, unit: 'lb', step: (v, dir) => Math.max(t.bar || 45, (v || 0) + 5 * dir), onChange: v => { out.innerHTML = plateView(v); } });
    st.input.id = 'plate-total';
    pm.querySelector('.card').appendChild(st.el); pm.querySelector('.card').appendChild(out); out.innerHTML = plateView(startW);
    v.appendChild(pm);

    // history
    const when = w => String(w.finished || w.started || w.date || '');
    const hist = Store.data.workouts.slice().sort((a, b) => when(b).localeCompare(when(a))).slice(0, 8);
    const hs = h('<div class="sec"><div class="sh"><span class="r">' + R() + '</span><span class="t">Recent sessions</span><span class="c">' + Store.data.workouts.length + ' total</span></div><div class="card"></div></div>');
    if (!hist.length) hs.querySelector('.card').appendChild(h('<p class="empty">Your sessions show up here once you finish one.</p>'));
    hist.forEach(w => {
      const mins = Math.round((new Date(w.finished) - new Date(w.started)) / 60000), prs = w.sets.filter(x => x.pr).length;
      const r = h('<div class="row tap"><span class="tx"><b>' + U.esc(w.name) + (isCustom(w) ? ' <span class="tag cw-tag">Custom</span>' : w.floor ? ' <span class="tag cw-tag">Floor</span>' : '') + '</b><small class="num">' + U.DAY_NAMES[U.parseKey(w.date).getDay()].slice(0, 3) + ' ' + U.fmtDateShort(w.date) + ' · ' + (mins ? mins + ' min · ' : '') + w.sets.length + (w.sets.length === 1 ? ' set' : ' sets') + '</small></span>' + (prs ? '<span class="best">' + ui.icon('laurel', '') + prs + '</span>' : '') + ui.icon('chev', 'chev ico') + '</div>');
      r.onclick = () => historySheet(w);
      hs.querySelector('.card').appendChild(r);
    });
    v.appendChild(hs);

    // program overview
    const pg = h('<details class="fold sec"><summary class="sh"><span class="r">' + R() + '</span><span class="t">The program</span><span class="c">' + Object.keys(t.workouts || {}).filter(id => !id.startsWith('catch-up-')).length + ' sessions</span></summary><div class="card" style="margin-top:6px"></div></details>');
    const sched = t.schedule || {};
    Object.entries(t.workouts || {}).filter(([id]) => !id.startsWith('catch-up-')).forEach(([id, w]) => {
      const days = Object.keys(sched).filter(k => sched[k] === id).map(k => U.DAY_NAMES[U.DAYS.indexOf(k)].slice(0, 3)).join(', ');
      pg.querySelector('.card').appendChild(h('<div class="row" style="align-items:flex-start"><span class="tx"><b>' + U.esc(w.name) + ' · ' + U.esc(w.focus || '') + '</b><small>' + (w.blocks || []).map(b => U.esc(Plan.exercise(b.ex).name) + ' ' + b.sets + '×' + repStr(b.reps)).join(' · ') + (w.conditioning ? ' · then ' + U.esc(w.conditioning.name.toLowerCase()) : '') + '</small></span><span class="tm">' + days + '</span></div>'));
    });
    pg.appendChild(h('<p class="small" style="padding:6px 4px 0">' + U.esc(t.notes || '') + ' Change it in your plan file (Settings › Plan).</p>'));
    v.appendChild(pg);
  }

  function chooseWorkout() {
    ui.sheet({ title: 'Log a workout', render(api) {
      const d = new Date(); let day = U.key(d);
      const chips = h('<div class="field"><label>When</label><div class="chips"><button class="chip" data-k="' + U.key(d) + '" type="button">Today</button><button class="chip" data-k="' + U.key(U.addDays(d, -1)) + '" type="button">Yesterday</button></div></div>');
      const hint = h('<p class="small"></p>');
      const sync = () => { chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.k === day)); hint.textContent = day === U.key(d) ? 'Log each set as you finish it. The rest timer starts itself.' : 'Catching up on yesterday: enter what you did. No rest timer.'; };
      chips.querySelectorAll('.chip').forEach(c => c.onclick = () => { day = c.dataset.k; sync(); });
      api.body.appendChild(chips); api.body.appendChild(hint); sync();
      const c = h('<div class="card"></div>');
      const sched = (Plan.p.training || {}).schedule || {};
      Object.keys((Plan.p.training || {}).workouts || {}).filter(id => !id.startsWith('catch-up-')).forEach(id => {
        const w = Plan.workout(id);
        const days = Object.keys(sched).filter(k => sched[k] === id).map(k => U.DAY_NAMES[U.DAYS.indexOf(k)].slice(0, 3)).join(', ');
        const r = h('<div class="row tap"><span class="tx"><b>' + U.esc(w.name) + (w.focus ? ': ' + U.esc(w.focus.toLowerCase()) : '') + '</b><small>' + (w.blocks || []).length + ' exercises' + (days ? ' · ' + days : '') + '</small></span>' + ui.icon('chev', 'chev ico') + '</div>');
        r.onclick = () => { api.close(true); start(id, day); };
        c.appendChild(r);
      });
      const fr = h('<div class="row tap"><span class="tx"><b>Custom workout</b><small>Your own, outside the plan. Name it, pick the exercises</small></span>' + ui.icon('chev', 'chev ico') + '</div>');
      fr.onclick = () => { api.close(true); setTimeout(() => customSheet(day), 180); };
      c.appendChild(fr);
      api.body.appendChild(c);
    } });
  }

  /* a past custom workout's exercises, in order, with as many sets as were done */
  function blocksOf(rec) {
    const out = [];
    for (const x of rec.sets || []) { if (x.warmup) continue; const b = out.find(y => y.ex === x.ex); if (b) b.sets++; else out.push({ ex: x.ex, sets: 1, reps: [8, 12], start: null }); }
    return out.filter(b => Plan.exercise(b.ex) && Plan.exercise(b.ex).name);
  }
  /* start a custom workout: a name, the day, and empty or one done before */
  function customSheet(day0) {
    if (A()) return start('free', day0, {});
    ui.sheet({ title: 'Custom workout', kicker: 'Outside your plan', render(api) {
      const d = new Date(); let day = day0 || U.key(d), from = null;
      const nm = h('<div class="field"><label for="cw-new-name">Name it</label><input class="input" id="cw-new-name" autocomplete="off" enterkeyhint="done" maxlength="40" placeholder="Arms, chest and back, hotel gym"></div>');
      const inp = nm.querySelector('input');
      const chips = h('<div class="field"><label>When</label><div class="chips"><button class="chip" data-k="' + U.key(d) + '" type="button">Today</button><button class="chip" data-k="' + U.key(U.addDays(d, -1)) + '" type="button">Yesterday</button></div></div>');
      const syncDay = () => chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.k === day));
      chips.querySelectorAll('.chip').forEach(c => c.onclick = () => { day = c.dataset.k; syncDay(); });
      api.body.appendChild(nm); api.body.appendChild(chips); syncDay();
      // the last few custom workouts, one per name, to do again
      const when = w => String(w.finished || w.started || w.date || '');
      const seen = new Set(), past = Store.data.workouts.filter(isCustom).slice().sort((a, b) => when(b).localeCompare(when(a))).filter(w => { const k = (w.name || '').toLowerCase(); if (seen.has(k) || !blocksOf(w).length) return false; seen.add(k); return true; }).slice(0, 4);
      const list = h('<div class="card"></div>');
      const opt = (title, sub, val) => {
        const r = h('<button class="row tap cw-opt" type="button"><span class="ck">' + ui.CK + '</span><span class="tx"><b>' + U.esc(title) + '</b><small>' + U.esc(sub) + '</small></span></button>');
        r.onclick = () => { from = val; list.querySelectorAll('.cw-opt').forEach(x => x.classList.toggle('on', x === r)); if (val && !inp.value.trim()) inp.value = val.name; ui.buzz(6); };
        list.appendChild(r); return r;
      };
      opt('Start empty', 'Add exercises as you go', null).classList.add('on');
      for (const w of past) { const bs = blocksOf(w); opt('Again: ' + w.name, bs.map(b => Plan.exercise(b.ex).name).slice(0, 3).join(', ') + (bs.length > 3 ? ' + ' + (bs.length - 3) + ' more' : '') + ' · ' + U.fmtDateShort(w.date), w); }
      if (past.length) { api.body.appendChild(h('<div class="field" style="margin-bottom:-6px"><label>Start from</label></div>')); }
      api.body.appendChild(list);
      if (!past.length) list.style.display = 'none';
      api.body.appendChild(h('<p class="small">It saves as its own session. Your plan’s sessions, targets and the arch stay as they are; the lifts still count in your history and bests.</p>'));
      const go = h('<button class="btn block" type="button">Start</button>');
      go.onclick = () => { const name = inp.value.trim() || 'Custom workout'; api.close(true); setTimeout(() => start('free', day, { name, blocks: from ? blocksOf(from) : [] }), 180); };
      inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } };
      api.body.appendChild(go);
    } });
  }

  Opus.train = {
    start, startFloor, floorMeta, openLogger, openLive, plateView, logText, savedLine, custom: customSheet, chooseWorkout, adjustFor, adjustLine,
    // exposed for tests
    _: { newSession, newFloorSession, floorFor, liveState, recordSet, parseSwapCue, swapOptions, applySwap }
  };
  Opus.onBoot(() => { if (A()) ui.toast(A().name + ' is still open', { label: 'Resume', run: () => openLogger() }); });
  Opus.tab({ id: 'train', title: 'Body', icon: 'train', render });
})();
