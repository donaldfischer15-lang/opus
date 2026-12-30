/* Reset: a quiet, private timed pause. One tap starts a 2-5 minute breathing pause
   and logs only a timestamp locally on this phone (never synced to logs.json). */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Store = Opus.store, ui = Opus.ui, h = ui.h;

  const DURATIONS = [2, 3, 5];
  const DEFAULT_MIN = 3;
  const PROMPTS = [
    'Drop your shoulders. Breathe slow and steady.',
    'Drink a glass of cold water.',
    'Step into another room or take a short walk.'
  ];
  const ICON = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.6"/></svg>';

  const list = () => (Store.data.resets = Array.isArray(Store.data.resets) ? Store.data.resets : []);

  /* Timestamp-only private entry */
  function logReset(now) {
    const d = now instanceof Date ? now : (now ? new Date(now) : new Date());
    const entry = { at: d.toISOString() };
    list().push(entry);
    Store.save();
    return entry;
  }

  /* Counts for the current week (Sun-Sat) and calendar month only. No streaks. */
  function resetStats(now) {
    const ref = now instanceof Date ? now : (now ? new Date(now) : new Date());
    const ws = U.weekStart(ref);
    const weekStartMs = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate()).getTime();
    const monthStartMs = new Date(ref.getFullYear(), ref.getMonth(), 1).getTime();
    const nowMs = ref.getTime();
    let week = 0, month = 0, total = 0;
    for (const x of list()) {
      const ts = typeof x === 'string' ? Date.parse(x) : (x && x.at ? Date.parse(x.at) : NaN);
      if (!Number.isFinite(ts)) continue;
      total++;
      if (ts >= monthStartMs && ts <= nowMs + 60000) month++;
      if (ts >= weekStartMs && ts <= nowMs + 60000) week++;
    }
    return { week, month, total };
  }

  function statsLine(st) {
    st = st || resetStats();
    return 'This week: ' + st.week + ' · This month: ' + st.month;
  }

  function open(initialMin) {
    let mins = DURATIONS.includes(initialMin) ? initialMin : DEFAULT_MIN;
    let totalSec = mins * 60;
    let endAt = Date.now() + totalSec * 1000;
    let pausedLeft = null;
    let logged = false;
    let iv = null;
    let promptIdx = 0;

    ui.wake(true);
    const sh = ui.sheet({
      title: 'Reset', kicker: 'A short pause', full: true, foot: true,
      onClose() { clearInterval(iv); ui.wake(false); },
      render(api) {
        const b = api.body, ft = api.foot;
        const wrap = h('<div class="rs-wrap"></div>');

        const durs = h('<div class="chips rs-durs" role="group" aria-label="Minutes"></div>');
        const paintDurs = () => {
          durs.innerHTML = '';
          DURATIONS.forEach(m => {
            const c = h('<button class="chip' + (m === mins ? ' on' : '') + '" type="button" aria-pressed="' + (m === mins) + '">' + m + ' min</button>');
            c.onclick = () => {
              if (logged) return;
              mins = m; totalSec = m * 60; pausedLeft = null; endAt = Date.now() + totalSec * 1000;
              paintDurs(); paintPauseBtn(); paintTick();
            };
            durs.appendChild(c);
          });
        };
        paintDurs();
        wrap.appendChild(durs);

        const ring = h('<div class="rs-stage">' +
          '<div class="rs-orb" aria-hidden="true"></div>' +
          '<svg class="rs-ring" viewBox="0 0 180 180" aria-hidden="true">' +
          '<circle cx="90" cy="90" r="80" fill="none" stroke="rgba(214,163,94,.16)" stroke-width="4"/>' +
          '<circle class="rs-arc" cx="90" cy="90" r="80" fill="none" stroke="#d6a35e" stroke-width="4" stroke-linecap="round" stroke-dasharray="502.65" stroke-dashoffset="0"/></svg>' +
          '<div class="rs-center"><div class="rs-time num"></div><div class="rs-cue"></div></div></div>');
        wrap.appendChild(ring);

        const promptEl = h('<p class="rs-prompt"></p>');
        promptEl.textContent = PROMPTS[0];
        wrap.appendChild(promptEl);

        const statsEl = h('<p class="small num rs-stats"></p>');
        statsEl.textContent = statsLine();
        wrap.appendChild(statsEl);

        const privEl = h('<p class="small rs-priv">Stays on this phone. Saved with time only.</p>');
        wrap.appendChild(privEl);

        b.appendChild(wrap);

        const btns = h('<div class="btns"><button class="btn quiet" type="button" data-pause>Pause</button><button class="btn" type="button" data-done>Log pause</button></div>');
        const pauseBtn = btns.querySelector('[data-pause]');
        const doneBtn = btns.querySelector('[data-done]');

        const finish = () => {
          if (!logged) {
            logged = true;
            logReset();
            clearInterval(iv);
            ui.wake(false);
            ui.chime();
            ui.buzz(30);
          }
          ring.classList.add('done');
          ring.querySelector('.rs-time').textContent = 'Done';
          ring.querySelector('.rs-cue').textContent = 'Logged';
          ring.querySelector('.rs-arc').setAttribute('stroke-dashoffset', '502.65');
          promptEl.textContent = 'Take the next small step at your own pace.';
          statsEl.textContent = statsLine();
          pauseBtn.hidden = true;
          doneBtn.textContent = 'Close';
          doneBtn.onclick = () => api.close();
        };

        const paintPauseBtn = () => { pauseBtn.textContent = pausedLeft != null ? 'Resume' : 'Pause'; };
        pauseBtn.onclick = () => {
          if (logged) return;
          if (pausedLeft == null) pausedLeft = Math.max(0, endAt - Date.now());
          else { endAt = Date.now() + pausedLeft; pausedLeft = null; }
          ring.classList.toggle('paused', pausedLeft != null);
          paintPauseBtn();
        };
        doneBtn.onclick = () => finish();
        ft.appendChild(btns);

        const paintTick = () => {
          if (!api.el.isConnected) { clearInterval(iv); return; }
          if (logged) return;
          const leftMs = pausedLeft != null ? pausedLeft : Math.max(0, endAt - Date.now());
          const leftSec = leftMs / 1000;
          const elapsed = Math.max(0, totalSec - leftSec);
          ring.querySelector('.rs-time').textContent = U.fmtDuration(Math.ceil(leftSec));
          const pct = totalSec > 0 ? U.clamp(elapsed / totalSec, 0, 1) : 1;
          ring.querySelector('.rs-arc').setAttribute('stroke-dashoffset', (502.65 * pct).toFixed(2));
          // Calm 8-second breath cycle: 4s in, 4s out
          const phase = Math.floor(elapsed) % 8;
          ring.querySelector('.rs-cue').textContent = pausedLeft != null ? 'Paused' : (phase < 4 ? 'Breathe in' : 'Breathe out');
          // Rotate plain prompts gently every 25 seconds
          const nextIdx = Math.floor(elapsed / 25) % PROMPTS.length;
          if (nextIdx !== promptIdx) { promptIdx = nextIdx; promptEl.textContent = PROMPTS[promptIdx]; }
          if (leftMs <= 0 && pausedLeft == null) finish();
        };
        paintTick();
        iv = setInterval(paintTick, 250);
      }
    });
    return sh;
  }

  function button() {
    const b = h('<button class="icon-btn rs-btn" type="button" aria-label="Reset pause">' + ICON + '</button>');
    b.onclick = () => open();
    return b;
  }

  Opus.reset = {
    open, button, logReset, resetStats, statsLine,
    _: { DURATIONS, DEFAULT_MIN, PROMPTS, logReset, resetStats, statsLine }
  };
})();
