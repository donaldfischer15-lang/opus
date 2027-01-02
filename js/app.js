/* Opus app shell: tab registry, tab bar, boot. Each tab lives in js/tabs/<id>.js and calls Opus.tab({...}). */
(function () {
  'use strict';
  const Opus = window.Opus;
  const registry = {};
  const hooks = { boot: [] };
  Opus.tab = def => { registry[def.id] = def; };
  Opus.onBoot = fn => hooks.boot.push(fn);
  Opus.tabsAll = () => registry;

  let current = null;
  let growthY = 0;
  let pendingRefresh = false;
  const view = () => document.getElementById('view');

  function enabledTabs() {
    const s = Opus.store.data.settings;
    const order = (s.tabs || []).filter(id => registry[id]);
    for (const id of Object.keys(registry)) if (!order.includes(id) && registry[id].inBar !== false) order.push(id);
    return order.filter(id => registry[id].inBar !== false && (id === 'today' || !(s.hidden || []).includes(id)));
  }
  function renderBar() {
    const U = Opus.ui;
    const bar = document.getElementById('tabbar');
    bar.innerHTML = '<div class="in" role="tablist">' + enabledTabs().map(id =>
      '<button class="tab' + (id === current ? ' on' : '') + (id !== current && ((registry[id].badge && registry[id].badge()) || (Opus.changes && Opus.changes.unseen(id))) ? ' new' : '') + '" role="tab" aria-selected="' + (id === current) + '" data-tab="' + id + '" type="button">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true">' + (U.I[registry[id].icon] || '') + '</svg>' + registry[id].title + '</button>').join('') + '</div>';
    bar.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (b.dataset.tab === current) { if (current === 'growth') growthY = 0; window.scrollTo({ top: 0, behavior: 'smooth' }); } else go(b.dataset.tab); });
  }
  function go(id, opts) {
    opts = opts || {};
    // 1.58.0: Money moved into Today — old links, hashes, and notifications open Today + the full Money sheet
    if (id === 'money' && Opus.money && Opus.money.openSheet) {
      if (!current || !enabledTabs().includes(current)) go('today');
      else if (location.hash.slice(1) !== current) { try { history.replaceState(null, '', '#' + current); } catch (e) {} }
      Opus.money.openSheet();
      return;
    }
    if (!registry[id] || !enabledTabs().includes(id)) id = 'today';
    const changed = id !== current;
    // 1.55.0: Growth remembers where he was, so coming back from another tab lands in the same place
    if (changed && current === 'growth') growthY = window.scrollY;
    current = id;
    if (Opus.ui && Opus.ui.light) Opus.ui.light();
    try { if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id); } catch (e) {}
    const v = view();
    v.innerHTML = '';
    v.className = 'view';
    registry[id].render(v, { refresh: !!opts.refresh && !changed });
    if (Opus.changes) Opus.changes.place(id, v);
    if (!(opts.refresh && !changed)) {
      Opus.ui.stagger(v);
      const back = id === 'growth' && changed && growthY > 0 ? growthY : 0;
      window.scrollTo(0, back);
      if (back) requestAnimationFrame(() => { if (current === 'growth' && Math.abs(window.scrollY - back) > 2) window.scrollTo(0, back); });
    }
    renderBar();
  }
  function isEditingInView() {
    if (Opus.ui && Opus.ui.dictating && Opus.ui.dictating()) return true;
    const ae = document.activeElement, v = view();
    if (!ae || !v || !v.contains(ae)) return false;
    return !!(ae.matches && ae.matches('input, textarea, select, [contenteditable]'));
  }
  function refresh() {
    if (!current || (Opus.ui.topSheet && Opus.ui.topSheet())) return;
    if (isEditingInView()) { pendingRefresh = true; return; }
    pendingRefresh = false;
    const y = window.scrollY; go(current, { refresh: true }); window.scrollTo(0, y);
  }
  function flushRefresh() {
    if (pendingRefresh && !isEditingInView() && !(Opus.ui.topSheet && Opus.ui.topSheet())) refresh();
  }
  document.addEventListener('focusout', () => {
    if (!pendingRefresh) return;
    setTimeout(flushRefresh, 180);
  });
  /* swipe left or right on the page to move to the next or previous tab */
  function swipeable(t) {
    const v = view();
    for (let el = t; el && el !== v && el !== document.body; el = el.parentElement) {
      if (el.matches('input, textarea, select, [contenteditable], .chart, .trend, .stepper, [data-noswipe]')) return false;
      const ox = getComputedStyle(el).overflowX;
      if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 2) return false;
    }
    return true;
  }
  function swipes() {
    let s = null;
    document.addEventListener('touchstart', e => {
      s = null;
      if (e.touches.length !== 1 || Opus.ui.topSheet() || !view().contains(e.target)) return;
      const p = e.touches[0];
      if (p.clientX < 18 || p.clientX > window.innerWidth - 18 || !swipeable(e.target)) return;
      s = { x: p.clientX, y: p.clientY, t: Date.now() };
    }, { passive: true });
    document.addEventListener('touchend', e => {
      if (!s) return; const p = e.changedTouches[0], dx = p.clientX - s.x, dy = p.clientY - s.y, dt = Date.now() - s.t; s = null;
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8 || dt > 700 || Opus.ui.topSheet()) return;
      const tabs = enabledTabs(), i = tabs.indexOf(current), j = i + (dx < 0 ? 1 : -1);
      if (i < 0 || j < 0 || j >= tabs.length) return;
      go(tabs[j]);
      const v = view(); v.classList.add(dx < 0 ? 'from-r' : 'from-l');
      Opus.ui.buzz(6);
    }, { passive: true });
    document.addEventListener('touchcancel', () => { s = null; }, { passive: true });
  }
  Opus.go = go;
  Opus.refresh = refresh;
  Opus.flushRefresh = flushRefresh;
  Opus.isEditingInView = isEditingInView;
  Opus.current = () => current;
  Opus.renderBar = renderBar;

  function boot() {
    Opus.store.load();
    if (!Opus.store.ok()) {
      const b = document.getElementById('banner');
      b.hidden = false;
      b.textContent = 'This browser is not letting Opus save. Everything works, but it resets when you close the page. On your phone, open Opus from the home screen.';
    }
    const start = (location.hash || '').slice(1);
    go(registry[start] ? start : 'today');
    hooks.boot.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
    Opus.rest.resume();
    swipes();
    let lastDay = Opus.util.key();
    let lastPm = new Date().getHours() >= 12;
    setInterval(() => {
      if (Opus.ui && Opus.ui.light) Opus.ui.light();
      if (Opus.listen && Opus.listen.checkGuard) Opus.listen.checkGuard();
      const k = Opus.util.key(), pm = new Date().getHours() >= 12;
      const crossed = k !== lastDay || pm !== lastPm;
      if (crossed) { lastDay = k; lastPm = pm; }
      if (current === 'today' || (crossed && ['growth', 'pursuits', 'today'].includes(current))) refresh();
    }, 60000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        if (Opus.listen && Opus.listen.checkGuard) Opus.listen.checkGuard();
        refresh(); Opus.rest.resume();
      }
      else Opus.store.flush();
    });
    window.addEventListener('pagehide', () => Opus.store.flush());
    /* Pinch-to-zoom stays enabled for accessibility; double-tap zoom is handled via touch-action: manipulation in opus.css. */
    try { navigator.serviceWorker && navigator.serviceWorker.addEventListener('message', e => { const m = e.data || {}; if (m.opus === 'go' && registry[m.tab]) go(m.tab); }); } catch (e) {}
    window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (registry[id] && id !== current) go(id); });
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/claudeusercontent|claude\.ai/.test(location.host)) {
      try {
        // Opus opens from the phone (sw.js), so a new version arrives in the background. Switch to it right away
        // if Opus was only just opened, or else the next time it comes back to the screen (logs are saved on the way out).
        const born = Date.now(); let ready = false, looked = Date.now();
        const hadOne = !!navigator.serviceWorker.controller;
        navigator.serviceWorker.register('sw.js').then(reg => {
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState !== 'visible') return;
            if (ready && !(Opus.store && Opus.store.data && Opus.store.data.rest) && !document.querySelector('.sheet')) { location.reload(); return; }
            if (Date.now() - looked > 3600e3) { looked = Date.now(); reg.update().catch(() => {}); }
          });
        }).catch(() => {});
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!hadOne) return; // the very first install: this page is already the newest
          const busy = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
          if (Date.now() - born < 8000 && !busy && !document.querySelector('.sheet')) location.reload(); else ready = true;
        });
      } catch (e) {}
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
