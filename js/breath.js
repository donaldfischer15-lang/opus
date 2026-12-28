/* Breathing, on Body: nightly manual nose-strips tick (WHOOP metrics removed in 1.49.0).
   A night belongs to the morning you woke up. Store.data.strips keeps the nights you set: [{ date, on, at }].
   From the first night you set on, a night you didn't set counts as your usual (settings.stripsUsual, on unless changed). */
(function () {
  const Opus = window.Opus, U = Opus.util, Store = Opus.store;
  const h = s => Opus.ui.h(s);
  const list = () => (Store.data.strips = Store.data.strips || []);
  const usual = () => !(Store.data.settings && Store.data.settings.stripsUsual === false);
  const since = () => { let s = null; for (const x of list()) if (x && x.date && (!s || x.date < s)) s = x.date; return s; };
  /* true, false, or null when strips weren't tracked yet that night */
  function strips(k) {
    const e = list().find(x => x.date === k); if (e) return !!e.on;
    const s = since(); return s && k >= s && k <= U.key() ? usual() : null;
  }
  function set(k, on) {
    const l = list(), e = { date: k, on: !!on, at: new Date().toISOString() }, i = l.findIndex(x => x.date === k);
    if (i >= 0) l[i] = e; else l.push(e);
    Store.save();
  }
  const nightName = k => U.DAY_NAMES[U.parseKey(k).getDay()].slice(0, 3) + ' ' + U.fmtDateShort(k);

  function section(v, roman, d) {
    const base = d || new Date();
    const today = U.key(base);
    let offset = 0; // 0 = latest 7 nights, 7 = week before, etc.
    const sec = h('<div class="sec"><div class="sh"><span class="r">' + roman + '</span><span class="t">Breathing</span><span class="c">7 nights</span></div><div class="card"></div></div>');
    const c = sec.querySelector('.card');

    // last night's tick: one tap, set to your usual until you change it
    const tick = h('<div class="row br-tick"><span class="tx"><b>Nose strips last night</b><small></small></span><span class="br-seg" role="group" aria-label="Nose strips last night"><button type="button" data-on="1">On</button><button type="button" data-on="0">Off</button></span></div>');
    const paintTick = () => {
      const e = list().find(x => x.date === today), cur = e ? !!e.on : usual();
      tick.querySelectorAll('.br-seg button').forEach(b => { const sel = (b.dataset.on === '1') === cur; b.classList.toggle('on', sel); b.setAttribute('aria-pressed', sel ? 'true' : 'false'); });
      tick.querySelector('small').textContent = e ? 'Saved for ' + nightName(today) : since() ? 'Counted as your usual. Tap ' + (cur ? 'Off' : 'On') + ' if last night was different.' : 'Tap one to start. After that, a night you skip counts as your usual.';
    };
    tick.querySelectorAll('.br-seg button').forEach(b => b.onclick = () => { set(today, b.dataset.on === '1'); paintTick(); paintDots(); });
    c.appendChild(tick);

    // 7-night paged row of 44pt buttons with weekday/date labels
    const dots = h('<div class="row br-nights"><div class="br-nav"><small class="br-range"></small><span class="br-pager"><button type="button" class="br-pg" data-dir="7" aria-label="Earlier week">‹</button><button type="button" class="br-pg" data-dir="-7" aria-label="Later week">›</button></span></div><div class="br-dots" role="group" aria-label="Nose strips by night"></div></div>');
    const paintDots = () => {
      const ks = []; for (let i = 6; i >= 0; i--) ks.push(U.key(U.addDays(base, -(offset + i))));
      dots.querySelector('.br-range').textContent = U.fmtDateShort(ks[0]) + ' – ' + U.fmtDateShort(ks[6]);
      dots.querySelector('[data-dir="-7"]').disabled = offset === 0;
      const box = dots.querySelector('.br-dots'); box.innerHTML = '';
      ks.forEach(k => {
        const dt = U.parseKey(k), s = strips(k);
        const stateTxt = s === true ? 'on' : s === false ? 'off' : 'not set';
        const b = h('<button type="button" class="br-dot' + (s === true ? ' on' : s === false ? ' off' : '') + (k === today ? ' now' : '') + '" aria-pressed="' + (s === true ? 'true' : 'false') + '" aria-label="' + nightName(k) + ': strips ' + stateTxt + '"><span class="br-dw">' + U.DAY_NAMES[dt.getDay()].slice(0, 2) + '</span><span class="br-dn num">' + dt.getDate() + '</span><i aria-hidden="true"></i></button>');
        b.onclick = () => { const next = s !== true; set(k, next); Opus.ui.toast('Nose strips ' + (next ? 'on' : 'off') + ', ' + nightName(k)); paintDots(); paintTick(); };
        box.appendChild(b);
      });
    };
    dots.querySelectorAll('.br-pg').forEach(pg => pg.onclick = () => { offset = Math.max(0, offset + Number(pg.dataset.dir)); paintDots(); });
    paintDots(); paintTick();
    c.appendChild(dots);

    const foot = h('<p class="small br-foot">Tap any night to toggle strips on or off. <button class="link" type="button">Usual: strips ' + (usual() ? 'on' : 'off') + '</button></p>');
    foot.querySelector('button').onclick = () => {
      const s = Store.data.settings = Store.data.settings || {}; s.stripsUsual = !usual(); Store.save();
      foot.querySelector('button').textContent = 'Usual: strips ' + (usual() ? 'on' : 'off');
      Opus.ui.toast('Your usual is now strips ' + (usual() ? 'on' : 'off')); paintTick(); paintDots();
    };
    sec.appendChild(foot);
    v.appendChild(sec);
  }
  Opus.breath = { section, strips, set, usual };
})();
