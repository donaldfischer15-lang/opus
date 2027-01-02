/* Listen: reads a piece out loud with the phone's own voice (no account, no cost), for the commute.
   A small player sits above the tab bar: back a part, play or pause, forward a part, speed, stop.
   The screen stays awake while it plays, because the phone stops speaking when it locks. */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Store = Opus.store;
  const h = s => Opus.ui.h(s);
  const S = () => window.speechSynthesis;
  const isSupported = () => { const s = S(); return !!(s && window.SpeechSynthesisUtterance); };
  const ok = isSupported();
  const RATES = [1, 1.15, 1.3, 0.9];
  const I = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M11 6.5v11L3.5 12zM20 6.5v11L12.5 12z"/></svg>',
    fwd: '<svg viewBox="0 0 24 24"><path d="M13 6.5v11l7.5-5.5zM4 6.5v11l7.5-5.5z"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>'
  };
  let st = null, dock = null, placeIv = null;

  /* the words as they'd be said: no markdown marks, list dashes or quote signs */
  const plain = t => String(t || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1').replace(/^#{1,3}\s+/gm, '')
    .replace(/^\s*[-•]\s+/gm, '').replace(/^\s*>\s?/gm, '').replace(/[ \t]+/g, ' ').trim();
  /* parts of about two sentences each, so one long paragraph never stalls the voice, and back and forward move a little at a time */
  function parts(pieces) {
    const out = [];
    pieces.filter(Boolean).forEach(p => {
      plain(p).split(/\n\s*\n/).forEach(para => {
        const ss = para.replace(/\n/g, ' ').match(/[^.!?…]+[.!?…]+["”’)]*\s*|[^.!?…]+$/g) || [para];
        let cur = '';
        ss.forEach(s => { if ((cur + s).length > 240 && cur) { out.push({ t: cur.trim() }); cur = ''; } cur += s; });
        if (cur.trim()) out.push({ t: cur.trim() });
        if (out.length) out[out.length - 1].gap = true; // a breath between paragraphs
      });
    });
    return out;
  }
  /* Strict English voice ranking (Growth 1.59.0): Premium > Enhanced > other English, checking name and voiceURI;
     within tier: en-US > browser default > localService. Matches exact 'en' as well as 'en-*' / 'en_*'. */
  function pickVoice(voices, strict) {
    const vs = (Array.isArray(voices) ? voices : []).filter(v => v && /^en($|[-_])/i.test(String(v.lang || '')));
    if (!vs.length) return null;
    if (!strict) {
      const rank = v => (/premium/i.test(v.name) ? 4 : /enhanced|neural|natural/i.test(v.name) ? 3 : 0) + (/^en[-_]US/i.test(v.lang) ? 1 : 0) + (v.localService ? .5 : 0);
      return vs.slice().sort((a, b) => rank(b) - rank(a))[0] || null;
    }
    const tuple = v => {
      const id = String(v.name || '') + ' ' + String(v.voiceURI || '');
      const tier = /premium/i.test(id) ? 2 : /enhanced/i.test(id) ? 1 : 0;
      const us = /^en[-_]US$/i.test(String(v.lang || '')) ? 1 : 0;
      const def = v.default ? 1 : 0;
      const loc = v.localService ? 1 : 0;
      return [tier, us, def, loc];
    };
    return vs.slice().sort((a, b) => {
      const ta = tuple(a), tb = tuple(b);
      for (let i = 0; i < ta.length; i++) if (tb[i] !== ta[i]) return tb[i] - ta[i];
      return 0;
    })[0] || null;
  }
  function voice(strict) {
    const s = S();
    if (!s || !s.getVoices) return null;
    return pickVoice(s.getVoices() || [], strict);
  }
  const rate = () => { const r = Number((Store.data.settings || {}).listenRate); return RATES.includes(r) ? r : 1; };
  function notify() {
    if (st && typeof st.onState === 'function') {
      try { st.onState(st); } catch (e) {}
    }
  }
  function checkGuard() {
    if (!st || typeof st.guard !== 'function') return true;
    let allowed = false;
    try { allowed = !!st.guard(); } catch (e) { allowed = false; }
    if (!allowed) { stop(); return false; }
    return true;
  }

  function speak() {
    if (!st || !st.playing) return;
    if (!checkGuard()) return;
    const s = S();
    if (!s || !window.SpeechSynthesisUtterance) { stop(); return; }
    if (st.i >= st.parts.length) { finish(); return; }
    const p = st.parts[st.i], u = new window.SpeechSynthesisUtterance(p.t);
    u.rate = rate(); const v = voice(st.strictVoice); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.onend = () => {
      if (!st || st.u !== u || !st.playing) return;
      st.u = null; st.i++; paint(); notify();
      if (!checkGuard()) return;
      st.gapT = setTimeout(speak, p.gap ? 450 : 60);
    };
    u.onerror = e => { if (st && st.u === u && e.error !== 'interrupted' && e.error !== 'canceled') { st.playing = false; paint(); notify(); Opus.ui.toast('The phone’s voice stopped. Tap play to go on.'); } };
    st.u = u;
    try { s.speak(u); }
    catch (e) { stop(); if (Opus.ui && Opus.ui.toast) Opus.ui.toast('The phone’s voice couldn’t start.'); }
  }
  function halt() {
    if (!st) return;
    clearTimeout(st.gapT);
    st.u = null;
    const s = S();
    if (s && s.cancel) try { s.cancel(); } catch (e) {}
  }

  function play(o) {
    o = o || {};
    if (!isSupported()) { Opus.ui.toast('This phone can’t read aloud here.'); return false; }
    if (typeof o.guard === 'function') {
      let allowed = false;
      try { allowed = !!o.guard(); } catch (e) { allowed = false; }
      if (!allowed) return false;
    }
    const ps = parts(o.pieces || [o.text]);
    if (!ps.length) return false;
    const prevCb = st && st.onState && st.onState !== o.onState ? st.onState : null;
    halt();
    st = {
      title: o.title || 'Listening',
      who: o.who || 'Listen',
      tag: o.tag || null,
      parts: ps,
      i: 0,
      playing: true,
      u: null,
      gapT: null,
      strictVoice: !!o.strictVoice,
      guard: typeof o.guard === 'function' ? o.guard : null,
      onState: typeof o.onState === 'function' ? o.onState : null
    };
    if (prevCb) try { prevCb(null); } catch (e) {}
    Opus.ui.wake(true);
    build(); paint(); speak(); notify();
    return true;
  }
  function toggle() {
    if (!st) return;
    if (!checkGuard()) return;
    if (st.playing) { st.playing = false; halt(); Opus.ui.wake(false); }
    else { if (st.i >= st.parts.length) st.i = 0; st.playing = true; Opus.ui.wake(true); speak(); }
    paint(); notify();
  }
  function step(d) {
    if (!st) return;
    if (!checkGuard()) return;
    halt(); st.i = Math.max(0, Math.min(st.parts.length - 1, st.i + d)); paint(); notify();
    if (st.playing) speak();
  }
  function speed() {
    const s = Store.data.settings = Store.data.settings || {};
    s.listenRate = RATES[(RATES.indexOf(rate()) + 1) % RATES.length]; Store.save();
    if (st && st.playing) { halt(); speak(); }
    paint(); notify();
  }
  function finish() { if (!st) return; st.playing = false; st.i = st.parts.length; Opus.ui.wake(false); paint(); notify(); setTimeout(() => { if (st && !st.playing && st.i >= st.parts.length) stop(); }, 2500); }
  function stop() {
    const cb = st && st.onState;
    halt(); st = null; Opus.ui.wake(false); clearInterval(placeIv);
    if (dock) { dock.classList.remove('show'); if (Opus.ui && Opus.ui.placeDocks) Opus.ui.placeDocks(); const d = dock; setTimeout(() => { if (!st && d.parentNode) d.remove(); if (dock === d && !st) dock = null; }, 500); }
    if (cb) try { cb(null); } catch (e) {}
  }

  function build() {
    if (dock && dock.parentNode) { place(); dock.classList.add('show'); clearInterval(placeIv); placeIv = setInterval(place, 800); return; }
    dock = h('<div class="listendock" role="region" aria-label="Listening">' +
      '<div class="lbl"><b></b><span></span><i class="lp"><u></u></i></div>' +
      '<button class="lb" type="button" data-a="back" aria-label="Back a part">' + I.back + '</button>' +
      '<button class="lb main" type="button" data-a="toggle" aria-label="Pause"></button>' +
      '<button class="lb" type="button" data-a="fwd" aria-label="Forward a part">' + I.fwd + '</button>' +
      '<button class="lb sp num" type="button" data-a="speed" aria-label="Speed"></button>' +
      '<button class="lb" type="button" data-a="stop" aria-label="Stop">' + I.stop + '</button></div>');
    dock.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      ({ back: () => step(-1), fwd: () => step(1), toggle, speed, stop })[b.dataset.a]();
    });
    document.body.appendChild(dock);
    place();
    requestAnimationFrame(() => requestAnimationFrame(() => { if (dock) { dock.classList.add('show'); place(); } }));
    clearInterval(placeIv); placeIv = setInterval(place, 800);
  }
  /* over a sheet it sits above its footer; otherwise stacked above any active rest dock / tab bar */
  function place() {
    if (!dock) return;
    if (Opus.ui && Opus.ui.placeDocks) Opus.ui.placeDocks();
  }
  function paint() {
    if (!dock || !st) return;
    const done = st.i >= st.parts.length;
    dock.querySelector('.lbl b').textContent = st.playing ? 'Reading' : done ? 'Done' : 'Paused';
    dock.querySelector('.lbl span').textContent = st.who + ' · ' + st.title;
    dock.querySelector('.lp u').style.width = (Math.min(st.i, st.parts.length) / st.parts.length * 100).toFixed(1) + '%';
    const m = dock.querySelector('.main'); m.innerHTML = st.playing ? I.pause : I.play; m.setAttribute('aria-label', st.playing ? 'Pause' : 'Play');
    dock.querySelector('.sp').textContent = (rate() === 1 ? '1' : String(rate())) + '×';
  }
  // the phone can drop speech when Opus goes to the background; show it as paused so one tap picks up the same part
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && st && st.playing) { st.playing = false; halt(); paint(); notify(); }
    else if (document.visibilityState === 'visible' && st) checkGuard();
  });
  if (isSupported() && S().getVoices) {
    try { if (!S().getVoices().length) S().addEventListener('voiceschanged', () => {}); } catch (e) {}
  }

  /* a Listen button for any piece */
  function button(o, cls) {
    const b = h('<button class="' + (cls || 'btn quiet') + ' listen-b" type="button">' + I.play + '<span>Listen</span></button>');
    b.onclick = ev => { ev.stopPropagation(); play(typeof o === 'function' ? o() : o); };
    return b;
  }
  /* natural voice samples: the helper makes the opening of a Cassius sitting in three voices with Cloudflare's AI,
     once, as real audio files. Played as audio, so they work with the phone on silent and keep going like a podcast. */
  function samplesRow() {
    const r = h('<div class="row tap"><span class="tx"><b>Natural voice samples</b><small>Hear Cassius in three natural voices</small></span>' + Opus.ui.icon('chev', 'chev ico') + '</div>');
    r.onclick = samplesSheet;
    return r;
  }
  function samplesSheet() {
    stop();
    const urls = [];
    Opus.ui.sheet({ title: 'Natural voices', kicker: 'Listen', onClose: () => urls.forEach(u => URL.revokeObjectURL(u)), render(api) {
      const b = api.body;
      const intro = h('<p class="note" style="padding:0 4px">The opening of a Cassius sitting, read by three of Cloudflare’s natural voices. These play as audio, so they work with your phone on silent.</p>');
      const box = h('<div class="card"></div>');
      b.appendChild(intro); b.appendChild(box);
      const say = t => { box.innerHTML = ''; box.appendChild(h('<div class="row"><span class="tx"><small></small></span></div>')); box.querySelector('small').textContent = t; };
      say('Loading the samples…');
      (async () => {
        let idx = null;
        try { const bl = await Opus.sync.raw('voice/samples.json'); idx = bl ? JSON.parse(await bl.text()) : null; } catch (e) { say('Couldn’t reach your data just now. Try again with a signal.'); return; }
        if (!idx) { say('The helper hasn’t made them yet. It does within about ten minutes of its update. Check back shortly.'); return; }
        if (idx.making) { say('The helper is making them right now. Check back in a minute.'); return; }
        const vs = Array.isArray(idx.voices) ? idx.voices : [];
        if (!vs.length) { say('The helper couldn’t make them' + (idx.error ? ': ' + idx.error : '') + '. It tries again in a few hours.'); return; }
        box.innerHTML = '';
        for (const v of vs) {
          const row = h('<div class="row voice-s" style="flex-direction:column;align-items:stretch;gap:8px"><span class="tx"><b></b><small>Loading…</small></span><audio controls preload="auto" playsinline style="width:100%"></audio></div>');
          row.querySelector('b').textContent = v.name;
          box.appendChild(row);
          const a = row.querySelector('audio'), sm = row.querySelector('small');
          // only one plays at a time
          a.addEventListener('play', () => box.querySelectorAll('audio').forEach(o => { if (o !== a) o.pause(); }));
          try {
            const bl = await Opus.sync.raw(v.file); if (!bl) throw new Error('missing');
            const u = URL.createObjectURL(new Blob([bl], { type: 'audio/mpeg' })); urls.push(u); a.src = u;
            sm.textContent = 'Tap play';
          } catch (e) { sm.textContent = 'Couldn’t load this one.'; a.remove(); }
        }
        if (idx.from) b.appendChild(h('<p class="small" style="padding:0 4px">From the sitting of ' + U.esc(U.fmtDateShort(idx.from)) + '.</p>'));
      })();
    } });
  }
  Opus.listen = { get ok() { return isSupported(); }, isSupported, pickVoice, checkGuard, play, stop, toggle, button, parts, plain, state: () => st, samplesRow, samplesSheet };
})();
