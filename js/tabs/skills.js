/* Opus Skills tab (1.58.0): framed obsidian-and-bronze RuneScape-style panel, 9 core skills (3x3)
   with hand-crafted custom SVG icons, RS diagonal level readouts (current / 99), Total level bar (9x RS table),
   collapsed Locked shelf (6 skills), tap-to-open 1-99 milestone guides, and dispute filing.
   Strictly read-only against skills.json; shows "–" on every tile when no skills.json exists. */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Store = Opus.store, ui = Opus.ui, SK = Opus.skills, h = ui.h;

  /* Hand-crafted bespoke SVG emblems (viewBox 0 0 32 32, consistent ~1.65 stroke, readable at 28px & 52px) */
  const ICONS = {
    writing:
      '<path d="M25.5 5.5c-5.2.6-10.4 4.2-13.2 9.4l-2.6 5.2 4.6-1.4c5.1-2.5 9.2-7.1 11.2-13.2z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M25.5 5.5L9.7 20.1M6.5 25.5l3.2-5.4M13.5 14.5l4.2-.8M11.6 17.8l4.1-.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M6.5 25.5h8.2" stroke="var(--sk-accent, #f2d3a0)" stroke-width="1.6" stroke-linecap="round"/>',
    reading:
      '<path d="M16 9.2C13.6 7.4 9.5 6.8 5 7.4v16.4c4.5-.6 8.6 0 11 1.9 2.4-1.9 6.5-2.5 11-1.9V7.4c-4.5-.6-8.6 0-11 1.8z" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M16 9.2v16.5M8.2 11.8c2-.2 3.8.1 5 .8M8.2 15.5c2-.2 3.8.1 5 .8M23.8 11.8c-2-.2-3.8.1-5 .8M23.8 15.5c-2-.2-3.8.1-5 .8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M20.2 7.2v6.6l1.5-1.1 1.5 1.1V7.1" fill="var(--sk-accent, #f2d3a0)" fill-opacity=".65" stroke="var(--sk-accent, #f2d3a0)" stroke-width="1" stroke-linejoin="round"/>',
    explaining:
      '<path d="M12.5 7.2h7M14 4.8h4M10 10.6h12l1.6 4.1-1.2 8.8H9.6l-1.2-8.8L10 10.6z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/>' +
      '<path d="M16 7.2v3.4M9.6 23.5h12.8M11.6 26.8h8.8M12.4 15.4h7.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M16 13c1.6 2 2.2 3.6 2.2 5a2.2 2.2 0 1 1-4.4 0c0-1.4.6-3 2.2-5z" fill="var(--sk-accent, #f2d3a0)" fill-opacity=".75" stroke="var(--sk-accent, #f2d3a0)" stroke-width=".9"/>',
    reasoning:
      '<path d="M16 5.5v20.2M10.5 25.8h11M6.5 10.2h19" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>' +
      '<circle cx="16" cy="6.2" r="1.8" fill="var(--sk-accent, #f2d3a0)" stroke="currentColor" stroke-width="1.1"/>' +
      '<path d="M8.5 10.2L5.5 17.4h6l-3-7.2zM23.5 10.2l-3 7.2h6l-3-7.2z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" fill="none"/>' +
      '<path d="M5.2 17.4a3.3 3.3 0 0 0 6.6 0H5.2zM20.2 17.4a3.3 3.3 0 0 0 6.6 0h-6.6z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>',
    scripture:
      '<path d="M9.5 6.8h12.2a2.6 2.6 0 0 1 2.6 2.6v13a2.6 2.6 0 0 1-2.6 2.6H9.5" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/>' +
      '<rect x="6.8" y="5.6" width="4.2" height="20.8" rx="2.1" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.45"/>' +
      '<path d="M17.2 11v8.8M14 14h6.4" stroke="var(--sk-accent, #f2d3a0)" stroke-width="1.75" stroke-linecap="round"/>' +
      '<path d="M13.2 21.8h7.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>',
    recall:
      '<path d="M9.2 5.8h13.6M9.2 26.2h13.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M11 6.4v2.6c0 3 2.4 5.2 5 7-2.6 1.8-5 4-5 7v2.6h10V23c0-3-2.4-5.2-5-7 2.6-1.8 5-4 5-7V6.4H11z" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/>' +
      '<path d="M12.6 10.6h6.8L16 14.3l-3.4-3.7zM12.8 24.4h6.4L16 20.6l-3.2 3.8z" fill="var(--sk-accent, #f2d3a0)" fill-opacity=".68"/>' +
      '<path d="M16 16.5v3.2" stroke="var(--sk-accent, #f2d3a0)" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="1 1.6"/>',
    reflection:
      '<ellipse cx="16" cy="12.6" rx="6.8" ry="8.1" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.65"/>' +
      '<ellipse cx="16" cy="12.6" rx="4.6" ry="5.9" stroke="var(--sk-accent, #f2d3a0)" stroke-width="1" opacity=".75" fill="none"/>' +
      '<path d="M13.6 9.8l2.8-2.2M13.4 13.4l4.8-3.8" stroke="var(--sk-accent, #f2d3a0)" stroke-width="1.25" stroke-linecap="round" opacity=".85"/>' +
      '<path d="M14.4 20.7v5.5a1.6 1.6 0 0 0 3.2 0v-5.5" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    'follow-through':
      '<path d="M7.5 25V7h5.2v12.8H25V25H7.5z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>' +
      '<path d="M12.7 11.2h-2M12.7 15.2h-2.6M16.5 19.8v2.2M20.5 19.8v2.6" stroke="var(--sk-accent, #f2d3a0)" stroke-width="1.35" stroke-linecap="round"/>' +
      '<circle cx="10.2" cy="22.4" r="1.2" fill="var(--sk-accent, #f2d3a0)"/>',
    strength:
      '<path d="M7.6 16h16.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>' +
      '<rect x="3.5" y="11.2" width="3.2" height="9.6" rx="1.1" fill="currentColor" fill-opacity=".24" stroke="currentColor" stroke-width="1.45"/>' +
      '<rect x="6.9" y="8.6" width="3.8" height="14.8" rx="1.3" fill="var(--sk-accent, #f2d3a0)" fill-opacity=".28" stroke="currentColor" stroke-width="1.55"/>' +
      '<rect x="21.3" y="8.6" width="3.8" height="14.8" rx="1.3" fill="var(--sk-accent, #f2d3a0)" fill-opacity=".28" stroke="currentColor" stroke-width="1.55"/>' +
      '<rect x="25.3" y="11.2" width="3.2" height="9.6" rx="1.1" fill="currentColor" fill-opacity=".24" stroke="currentColor" stroke-width="1.45"/>',
    cooking:
      '<path d="M23.8 6.4c-5.4 0-10.2 3.2-12 7.8l3.5 3.5c4.6-1.8 8.5-6.2 8.5-11.3z" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M11.8 14.2l-5.6 5.6a2.1 2.1 0 0 0 3 3l5.6-5.6" fill="currentColor" fill-opacity=".26" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/>' +
      '<circle cx="9.2" cy="19.6" r=".8" fill="var(--sk-accent, #f2d3a0)"/>',
    archery:
      '<path d="M11 6.2c6.8 3.2 6.8 16.4 0 19.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>' +
      '<path d="M11 6.2v19.6" stroke="var(--sk-accent, #f2d3a0)" stroke-width="1.15" opacity=".8"/>' +
      '<path d="M6.4 16h19.2M22.2 12.6L26 16l-3.8 3.4M6.8 13.6L9.4 16l-2.6 2.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    'dog-training':
      '<ellipse cx="16" cy="19.6" rx="5.2" ry="4.4" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.55"/>' +
      '<ellipse cx="9.4" cy="13.8" rx="2.1" ry="2.6" transform="rotate(-18 9.4 13.8)" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.4"/>' +
      '<ellipse cx="13.4" cy="9.4" rx="2" ry="2.7" transform="rotate(-6 13.4 9.4)" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.4"/>' +
      '<ellipse cx="18.6" cy="9.4" rx="2" ry="2.7" transform="rotate(6 18.6 9.4)" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.4"/>' +
      '<ellipse cx="22.6" cy="13.8" rx="2.1" ry="2.6" transform="rotate(18 22.6 13.8)" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.4"/>',
    painting:
      '<path d="M23.8 6.4L14 16.2l2.6 2.6 9.8-9.8a1.8 1.8 0 0 0-2.6-2.6z" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/>' +
      '<path d="M14 16.2l2.6 2.6c-1.4 3.4-4.2 5.4-8.2 5.6 1.2-3.4 2.4-6.4 5.6-8.2z" fill="var(--sk-accent, #f2d3a0)" fill-opacity=".3" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<circle cx="9.2" cy="9.8" r="2" fill="var(--sk-accent, #f2d3a0)" fill-opacity=".45" stroke="currentColor" stroke-width="1.15"/>',
    boxing:
      '<path d="M10 19.6v-6.2a5.8 5.8 0 0 1 5.8-5.8h2.8a5.4 5.4 0 0 1 5.4 5.4v3.2a5 5 0 0 1-5 5H12.2" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M10 14.8H8.4a2.4 2.4 0 0 0-2.4 2.4c0 1.4 1.1 2.4 2.5 2.4H13" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>' +
      '<rect x="10.2" y="21.2" width="11.2" height="4.4" rx="1.4" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M13 23.4h5.6" stroke="var(--sk-accent, #f2d3a0)" stroke-width="1.2" stroke-linecap="round"/>',
    conditioning:
      '<path d="M5.2 21.8h21.6a1.4 1.4 0 0 0 0-2.8h-2.8l-5.8-4.2-3.4-5.4h-3.6l.6 4.6-4.8-1.6-1.8 4.4v5z" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/>' +
      '<path d="M15.8 14.4l2.2-1.8M18.2 16.2l2.1-1.6M4.8 11.4H9M3.6 15.2H6" stroke="var(--sk-accent, #f2d3a0)" stroke-width="1.4" stroke-linecap="round"/>'
  };

  const LOCK_GLYPH = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.8" rx="1.6" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.35"/><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>';
  const CORNER_FILIGREE = '<svg class="sk-rivet tl" viewBox="0 0 18 18" aria-hidden="true"><path d="M1 17V3a2 2 0 0 1 2-2h14" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="4.5" cy="4.5" r="1.4" fill="currentColor"/></svg>';

  function skillIcon(id, cls) {
    return '<svg class="' + (cls || 'sk-ico') + '" viewBox="0 0 32 32" fill="none" aria-hidden="true">' + (ICONS[id] || ICONS.writing) + '</svg>';
  }

  function tierClass(tier) {
    if (!tier) return 'unrated';
    if (tier === 'Maxed') return 'maxed';
    if (tier === 'Halfway to Max') return 'halfway';
    return String(tier).toLowerCase().replace(/[^a-z]+/g, '-');
  }

  function currentSkillsDoc() {
    return Store.data && Store.data.skills ? Store.data.skills : null;
  }

  /* ---------- Dispute sheet ---------- */
  function openDisputeSheet(vm, histEntry, onSaved) {
    const title = histEntry ? 'Dispute review' : 'Dispute ' + vm.def.name;
    const kicker = histEntry
      ? vm.def.name + ' · ' + U.fmtDateShort(histEntry.date)
      : vm.def.name + (vm.rated ? ' · Lv ' + vm.level : ' · Unrated');
    ui.sheet({
      title, kicker,
      render(api) {
        const b = api.body;
        b.appendChild(h('<p class="small sk-muted-copy">Disputes don’t change your level by themselves. This saves your note for Jarvis and Cassius to re-check against the rubric on the next review.</p>'));
        if (histEntry && histEntry.reason) {
          b.appendChild(h('<div class="sk-quote-box"><div class="sk-q-k">Review note</div><p>' + U.esc(histEntry.reason) + '</p></div>'));
        }
        const fld = h('<div class="field" style="margin-top:14px"><label for="sk-disp-ta">Why does this look off?</label><textarea class="input" id="sk-disp-ta" rows="4" placeholder="Point to specific entries, context, or why the rubric band doesn’t match."></textarea></div>');
        const ta = fld.querySelector('textarea');
        if (ui.dictate) {
          const micRow = h('<div class="g-gtk-row"><span class="g-gtk-draft">Optional voice note</span><button class="btn quiet sm mic-btn" type="button" hidden>Dictate</button></div>');
          ui.dictate(micRow.querySelector('.mic-btn'), ta);
          fld.appendChild(micRow);
        }
        b.appendChild(fld);
        const btn = h('<button class="btn block" type="button" style="margin-top:12px">Send dispute for next review</button>');
        btn.onclick = () => {
          if (ui.stopDictate) ui.stopDictate();
          const note = ta.value.trim();
          if (!note) { ta.focus(); ui.toast('Write a quick reason first'); return; }
          SK.fileDispute({
            skillId: vm.def.id,
            historyId: histEntry ? (histEntry.id || histEntry.date + ':' + histEntry.type) : '',
            level: vm.level,
            reason: histEntry ? histEntry.reason : '',
            note
          });
          ui.buzz(10);
          ui.toast('Dispute saved for next review');
          api.close();
          onSaved && onSaved();
        };
        api.foot.appendChild(btn);
      }
    });
  }

  /* ---------- Skill Guide Sheet (RuneScape 1-99 Scroll) ---------- */
  function openGuide(skillId, onRefreshTab) {
    const def = SK.byId(skillId);
    if (!def) return;
    ui.sheet({
      title: def.name,
      kicker: SK.LOCKED_SKILLS.some(s => s.id === def.id) ? 'Locked skill · preview' : 'Skill guide · 1–99',
      full: true,
      render(api) {
        const draw = () => {
          const doc = currentSkillsDoc();
          const pending = SK.computePendingActionXp(Store.data, doc);
          const vm = SK.skillViewState(def, doc, pending, Store.data);
          const b = api.body;
          b.innerHTML = '';

          // 1. Medallion hero card
          const tCls = tierClass(vm.tier);
          const lvlBlock = vm.rated
            ? '<div class="sk-hero-lvl num"><span class="sk-hl-cur">' + vm.level + '</span><span class="sk-hl-slash">/</span><span class="sk-hl-max">99</span></div>'
            : '<div class="sk-hero-lvl sk-hl-unrated"><span>–</span><small>' + (vm.isLocked ? 'Locked' : 'Unrated') + '</small></div>';

          const hero = h(
            '<div class="sk-guide-hero tone-' + U.esc(def.tone || 'gold') + (vm.rated ? '' : ' is-unrated') + '">' +
              '<div class="sk-hero-top">' +
                '<div class="sk-medallion">' + skillIcon(def.id, 'sk-hero-ico') + '</div>' +
                '<div class="sk-hero-meta">' +
                  '<div class="sk-hero-badges">' +
                    '<span class="sk-tier sk-tier-' + tCls + '">' + U.esc(vm.tier || (vm.isLocked ? 'Locked' : 'Unrated')) + '</span>' +
                    (vm.movedDir === 'up' ? '<span class="sk-mv sk-mv-up">▲ Moved up</span>' : vm.movedDir === 'down' ? '<span class="sk-mv sk-mv-down">▼ Moved down</span>' : '') +
                  '</div>' +
                  '<p class="sk-hero-scope">' + U.esc(def.scope) + '</p>' +
                '</div>' +
                lvlBlock +
              '</div>' +
              (vm.rated
                ? '<div class="sk-hero-xp">' +
                    '<div class="sk-xp-nums"><b class="num">' + SK.fmtXp(vm.storedXp) + ' XP</b>' +
                    '<span class="num">' + (vm.level >= 99 ? 'Max level reached' : SK.fmtXp(vm.remaining) + ' XP to Lv ' + (vm.level + 1)) + '</span></div>' +
                    '<div class="sk-bar"><i style="width:' + vm.pct.toFixed(1) + '%"></i></div>' +
                    (vm.judgedLevel != null && vm.level > vm.judgedLevel ? '<div class="sk-xp-capnote">Action XP cap: 1 level above judged Lv ' + vm.judgedLevel + '</div>' : '') +
                  '</div>'
                : '<div class="sk-hero-xp sk-hero-unrated-note">' +
                    '<span>' + U.esc(vm.isLocked ? 'Unlock capture: ' + def.unlockCapture : def.unratedHint) + '</span>' +
                  '</div>') +
              ((vm.bankedXp > 0 || vm.pendingXp > 0 || vm.disputes.length > 0)
                ? '<div class="sk-hero-chips">' +
                    (vm.bankedXp > 0 ? '<span class="sk-chip">Banked: <b class="num">' + SK.fmtXp(vm.bankedXp) + ' XP</b></span>' : '') +
                    (vm.pendingXp > 0 ? '<span class="sk-chip pending">Pending: <b class="num">+' + SK.fmtXp(vm.pendingXp) + ' XP</b></span>' : '') +
                    (vm.disputes.length > 0 ? '<span class="sk-chip dispute">' + vm.disputes.length + ' dispute' + (vm.disputes.length === 1 ? '' : 's') + ' open</span>' : '') +
                  '</div>'
                : '') +
            '</div>'
          );
          b.appendChild(hero);

          // Primary Dispute action strip (available on every core skill!)
          if (!vm.isLocked) {
            const act = h(
              '<div class="sk-guide-actions">' +
                '<span class="small">' + (vm.rated ? 'Judged Lv ' + vm.judgedLevel + (vm.placedOn ? ' · placed ' + U.fmtDateShort(vm.placedOn) : '') : 'No review yet · no made-up levels') + '</span>' +
                '<button class="btn quiet sm sk-disp-btn" type="button" data-dispute>Dispute</button>' +
              '</div>'
            );
            act.querySelector('[data-dispute]').onclick = () => openDisputeSheet(vm, vm.latestReview, () => { draw(); onRefreshTab && onRefreshTab(); });
            b.appendChild(act);
          }

          // 2. Why this level (or plain unlock hint)
          if (vm.latestReview && vm.latestReview.reason) {
            const why = h(
              '<div class="sk-card">' +
                '<div class="sk-card-h"><span>Why this level</span><small>' + U.esc(U.fmtDateShort(vm.latestReview.date)) + '</small></div>' +
                '<p class="sk-body-p">' + U.esc(vm.latestReview.reason) + '</p>' +
                (vm.latestReview.fix ? '<div class="sk-fix-line"><b>Fix:</b> ' + U.esc(vm.latestReview.fix) + '</div>' : '') +
              '</div>'
            );
            b.appendChild(why);
          }

          // 3. What to grind now
          const grindItems = vm.isLocked ? [def.unlockCapture] : (def.grind || []);
          if (grindItems.length) {
            const gc = h(
              '<div class="sk-card sk-card-grind">' +
                '<div class="sk-card-h"><span>' + (vm.isLocked ? 'How to unlock' : 'What to grind now') + '</span><small>' + (vm.rated && vm.level < 99 ? '→ ' + SK.tierForLevel(Math.min(99, vm.band.max + 1)) : '') + '</small></div>' +
                '<ul class="sk-grind-list">' + grindItems.map(g => '<li>' + U.esc(g) + '</li>').join('') + '</ul>' +
              '</div>'
            );
            b.appendChild(gc);
          }

          // 4. Full 1–99 RuneScape Milestone Ladder
          const ladder = h('<div class="sk-ladder-sec"><div class="sk-sec-head"><span class="sk-sec-t">Milestone Guide</span><span class="sk-sec-s num">Levels 1–99</span></div></div>');
          SK.BANDS.forEach((band, bi) => {
            const bData = (def.bands || [])[bi];
            if (!bData) return;
            const isCurBand = vm.rated && vm.level >= band.min && vm.level <= band.max;
            const isCleared = vm.rated && vm.level > band.max;
            const bandXp = SK.xpForLevel(band.min);
            const block = h(
              '<div class="sk-band' + (isCurBand ? ' current' : '') + (isCleared ? ' cleared' : '') + '">' +
                '<div class="sk-band-h">' +
                  '<div class="sk-band-title">' +
                    '<span class="sk-tier sk-tier-' + tierClass(band.tier) + '">' + U.esc(band.tier) + '</span>' +
                    '<b class="num">' + band.min + '–' + band.max + '</b>' +
                    (isCleared ? '<span class="sk-band-ck" aria-label="Cleared">✓</span>' : '') +
                  '</div>' +
                  '<span class="sk-band-xp num">' + SK.fmtXp(bandXp) + ' XP</span>' +
                '</div>' +
                '<p class="sk-band-ev">' + U.esc(bData.evidence) + '</p>' +
                '<div class="sk-ms-list"></div>' +
              '</div>'
            );
            const msList = block.querySelector('.sk-ms-list');
            (bData.milestones || []).forEach(([lvl, text], mi) => {
              const nextMs = bData.milestones[mi + 1] ? bData.milestones[mi + 1][0] : band.max + 1;
              const isNow = vm.rated && vm.level >= lvl && vm.level < nextMs;
              const isDone = vm.rated && vm.level >= lvl && !isNow;
              const isHalf = lvl === 92;
              const isMax = lvl === 99;
              const row = h(
                '<div class="sk-ms' + (isNow ? ' now' : '') + (isDone ? ' done' : '') + (isHalf ? ' half' : '') + (isMax ? ' max' : '') + '">' +
                  '<span class="sk-ms-lv num">' + lvl + '</span>' +
                  '<span class="sk-ms-tx">' + U.esc(text) + (isNow ? ' <em class="sk-now-tag">YOU</em>' : '') + '</span>' +
                  '<span class="sk-ms-xp num">' + SK.fmtXp(SK.xpForLevel(lvl)) + '</span>' +
                '</div>'
              );
              msList.appendChild(row);
            });
            ladder.appendChild(block);
          });
          b.appendChild(ladder);

          // 5. History & Signed XP Log
          if (!vm.isLocked) {
            const histFold = h(
              '<details class="sk-fold"' + (vm.history.length ? ' open' : '') + '>' +
                '<summary><span>History &amp; signed XP</span><small class="num">Review net: ' + SK.fmtSignedXp(vm.reviewNetXp) + ' XP</small></summary>' +
                '<div class="sk-fold-b"></div>' +
              '</details>'
            );
            const hb = histFold.querySelector('.sk-fold-b');
            if (!vm.history.length) {
              hb.appendChild(h('<p class="small sk-muted-copy">No reviews recorded yet. Weekly reviews only run when new evidence exists, and quiet stretches never lower a level.</p>'));
            } else {
              vm.history.forEach(ev => {
                const isDrop = ev.levelBefore != null && ev.levelAfter != null && ev.levelAfter < ev.levelBefore;
                const xpCls = (ev.xp || 0) > 0 ? 'pos' : (ev.xp || 0) < 0 ? 'neg' : '';
                const row = h(
                  '<div class="sk-hist-row' + (isDrop ? ' is-drop' : '') + '">' +
                    '<div class="sk-hist-top">' +
                      '<span class="sk-hist-dt">' + U.esc(U.fmtDateShort(ev.date || '')) + ' · ' + U.esc(ev.type || 'review') + '</span>' +
                      '<b class="sk-hist-xp num ' + xpCls + '">' + SK.fmtSignedXp(ev.xp || 0) + ' XP</b>' +
                    '</div>' +
                    (ev.levelBefore != null && ev.levelAfter != null ? '<div class="sk-hist-lv num">Lv ' + ev.levelBefore + ' → Lv ' + ev.levelAfter + '</div>' : ev.levelAfter != null ? '<div class="sk-hist-lv num">Placed at Lv ' + ev.levelAfter + '</div>' : '') +
                    (ev.reason ? '<p class="sk-hist-rs">' + U.esc(ev.reason) + '</p>' : '') +
                    (ev.fix ? '<div class="sk-fix-line"><b>Fix:</b> ' + U.esc(ev.fix) + '</div>' : '') +
                    ((ev.type === 'review' || ev.type === 'placement') ? '<div class="sk-hist-act"><button class="link sk-hist-disp" type="button">Dispute</button></div>' : '') +
                  '</div>'
                );
                const db = row.querySelector('.sk-hist-disp');
                if (db) db.onclick = () => openDisputeSheet(vm, ev, () => { draw(); onRefreshTab && onRefreshTab(); });
                hb.appendChild(row);
              });
            }
            if (vm.disputes.length) {
              const dl = h('<div class="sk-disp-list"><div class="sk-disp-h">Filed disputes</div></div>');
              vm.disputes.forEach(dp => {
                dl.appendChild(h('<div class="sk-disp-item"><span class="small"><b>' + U.esc(U.fmtDateShort(dp.date || '')) + '</b> · ' + U.esc(dp.result || 'Pending') + '</span><p>' + U.esc(dp.note || '') + '</p></div>'));
              });
              hb.appendChild(dl);
            }
            b.appendChild(histFold);
          }

          // 6. Action XP table (folded)
          const rules = vm.isLocked
            ? [{ label: 'Hobby session logged', xp: '+5, +1 / 5 min (max 15)' }, { label: 'Daily cap', xp: '40 XP / day' }]
            : (def.actionRules || []);
          if (rules.length) {
            const af = h('<details class="sk-fold"><summary><span>Action XP</span><small>1-level ceiling · 40/day cap</small></summary><div class="sk-fold-b"></div></details>');
            const ab = af.querySelector('.sk-fold-b');
            ab.appendChild(h('<p class="small sk-muted-copy" style="margin-bottom:8px">Everything you do earns a little XP. Once a week Jarvis checks the work itself and moves your XP to match how good it really is. Extra action XP above +1 level is banked.</p>'));
            rules.forEach(r => ab.appendChild(h('<div class="sk-rule-row"><span>' + U.esc(r.label) + '</span><b class="num">' + U.esc(r.xp) + '</b></div>')));
            b.appendChild(af);
          }

          // 7. How it's judged (folded)
          const jf = h('<details class="sk-fold"><summary><span>How it’s judged</span><small>Framework &amp; guards</small></summary><div class="sk-fold-b"></div></details>');
          const jb = jf.querySelector('.sk-fold-b');
          jb.appendChild(h('<p class="sk-body-p">' + U.esc(def.framework || '') + '</p>'));
          if (def.guards) jb.appendChild(h('<p class="small sk-muted-copy" style="margin-top:8px"><b>Guards:</b> ' + U.esc(def.guards) + '</p>'));
          jb.appendChild(h('<p class="small sk-muted-copy" style="margin-top:8px"><b>Plain rule:</b> Quiet stretches never lower a level. Drops require 3 pieces across 2+ days below the band, a dated reason, and one fix. After a 3+ week gap, the first 2 pieces back can’t lower a level.</p>'));
          b.appendChild(jf);
        };
        draw();
      }
    });
  }

  /* ---------- Tile builder ---------- */
  function buildTile(vm, opts) {
    opts = opts || {};
    const locked = !!opts.locked;
    const tCls = tierClass(vm.tier);
    const tile = h(
      '<button class="sk-tile tone-' + U.esc(vm.def.tone || 'gold') + (vm.rated ? ' rated' : ' unrated') + (locked ? ' locked' : '') + '" type="button" data-skill="' + U.esc(vm.def.id) + '" aria-label="' + U.esc(vm.def.name + (vm.rated ? ' level ' + vm.level + ' of 99' : locked ? ' locked' : ' unrated')) + '">' +
        (vm.movedDir === 'up' ? '<span class="sk-pip up" aria-hidden="true">▲</span>' : vm.movedDir === 'down' ? '<span class="sk-pip down" aria-hidden="true">▼</span>' : '') +
        '<div class="sk-tile-top">' +
          '<span class="sk-tile-ico-wrap">' + skillIcon(vm.def.id, 'sk-tile-ico') + '</span>' +
          (locked
            ? '<span class="sk-lvl-lock">' + LOCK_GLYPH + '</span>'
            : vm.rated
              ? '<span class="sk-lvl num"><b class="sk-l-cur">' + vm.level + '</b><i class="sk-l-slash" aria-hidden="true"></i><span class="sk-l-max">99</span></span>'
              : '<span class="sk-lvl sk-lvl-empty"><b class="sk-l-dash">–</b><i class="sk-l-slash" aria-hidden="true"></i><span class="sk-l-tag">99</span></span>') +
        '</div>' +
        '<span class="sk-tile-name">' + U.esc(vm.def.shortName || vm.def.name) + '</span>' +
        '<span class="sk-tile-bar"><i class="sk-tb-' + (vm.rated ? tCls : vm.pendingXp > 0 ? 'pending' : 'empty') + '" style="width:' + (vm.rated ? Math.max(4, vm.pct).toFixed(1) : vm.pendingXp > 0 ? '24' : '0') + '%"></i></span>' +
      '</button>'
    );
    tile.onclick = () => { ui.buzz(7); openGuide(vm.def.id, opts.onRefresh); };
    return tile;
  }

  /* ---------- Main Skills Tab ---------- */
  function render(v) {
    const doc = currentSkillsDoc();
    const pending = SK.computePendingActionXp(Store.data, doc);
    const tot = SK.totalSummary(doc, pending);

    v.appendChild(ui.tabHeader({
      eyebrow: tot.ratedCount ? tot.ratedCount + ' of ' + tot.coreCount + ' core rated' : 'RuneScape-style panel',
      title: 'Skills'
    }));

    // Framed obsidian & bronze RuneScape tablet
    const frame = h(
      '<section class="sk-frame" aria-label="Skills panel">' +
        CORNER_FILIGREE +
        CORNER_FILIGREE.replace('tl', 'tr') +
        CORNER_FILIGREE.replace('tl', 'bl') +
        CORNER_FILIGREE.replace('tl', 'br') +
        '<div class="sk-frame-in">' +
          '<div class="sk-summary-line"></div>' +
          '<div class="sk-grid" role="list"></div>' +
          '<div class="sk-total-plaque"></div>' +
        '</div>' +
      '</section>'
    );

    const sumEl = frame.querySelector('.sk-summary-line');
    if (tot.summary && tot.summary.weekOf) {
      const parts = [];
      if (tot.summary.up) parts.push('<span class="up">' + tot.summary.up + ' up</span>');
      if (tot.summary.down) parts.push('<span class="down">' + tot.summary.down + ' down</span>');
      parts.push('<span>' + (tot.summary.held || 0) + ' held</span>');
      sumEl.innerHTML = '<span class="sk-sum-lbl">Sunday review</span><span class="sk-sum-vals">' + parts.join(' · ') + '</span>';
    } else if (!doc) {
      sumEl.innerHTML = '<span class="sk-sum-lbl">No skills.json yet</span><span class="sk-sum-vals">' + (tot.pendingTotal > 0 ? '<span class="pend">+' + SK.fmtXp(tot.pendingTotal) + ' XP pending</span>' : 'Waiting for first review') + '</span>';
    } else {
      sumEl.innerHTML = '<span class="sk-sum-lbl">Updated ' + U.esc(tot.updated ? U.fmtDateShort(tot.updated) : 'recently') + '</span><span class="sk-sum-vals">' + (tot.pendingTotal > 0 ? '<span class="pend">+' + SK.fmtXp(tot.pendingTotal) + ' XP pending</span>' : 'Tap a tile for its 1–99 guide') + '</span>';
    }

    const grid = frame.querySelector('.sk-grid');
    // Core 9 skills (3x3!). If a locked skill is ever promoted to rated in skills.json, show it right inside the grid!
    const coreVms = SK.CORE_SKILLS.map(def => SK.skillViewState(def, doc, pending, Store.data));
    const promotedVms = SK.LOCKED_SKILLS
      .map(def => SK.skillViewState(def, doc, pending, Store.data))
      .filter(vm => vm.rated);
    const stillLockedVms = SK.LOCKED_SKILLS
      .map(def => SK.skillViewState(def, doc, pending, Store.data))
      .filter(vm => !vm.rated);

    coreVms.concat(promotedVms).forEach((vm, idx) => {
      const t = buildTile(vm, { onRefresh: () => Opus.refresh() });
      t.style.setProperty('--si', idx);
      grid.appendChild(t);
    });

    // Total Level plaque (anchored inside bottom of the stone panel, 9 × RS_XP(L)!)
    const plaque = frame.querySelector('.sk-total-plaque');
    const tCls = tierClass(tot.tier);
    plaque.innerHTML =
      '<div class="sk-tot-top">' +
        '<div class="sk-tot-left">' +
          '<span class="sk-tot-k">Total level</span>' +
          '<div class="sk-tot-lv-row">' +
            (tot.level != null
              ? '<b class="sk-tot-lv num">' + tot.level + '</b><span class="sk-tot-max num">/ 99</span>'
              : '<b class="sk-tot-lv sk-tot-dash">–</b><span class="sk-tot-max">unrated</span>') +
            '<span class="sk-tier sk-tier-' + tCls + '">' + U.esc(tot.tier || 'Unrated') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="sk-tot-right num">' +
          '<div class="sk-tot-xp"><b>' + SK.fmtXp(tot.totalXp) + '</b> XP</div>' +
          '<div class="sk-tot-sub">Sum ' + tot.sumLevels + ' / ' + tot.sumMax + ' · ' + tot.ratedCount + '/' + tot.coreCount + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="sk-bar sk-bar-total"><i style="width:' + (tot.level != null ? Math.max(tot.totalXp > 0 ? 3 : 0, tot.pct).toFixed(1) : '0') + '%"></i></div>' +
      '<div class="sk-tot-foot num">' +
        '<span>9 × RuneScape table</span>' +
        '<span>' + (tot.level != null ? (tot.level >= 99 ? 'Maxed' : SK.fmtXp(tot.remaining) + ' XP to Lv ' + (tot.level + 1)) : '117,309,879 XP max') + '</span>' +
      '</div>';

    v.appendChild(frame);

    // Collapsed Locked shelf
    if (stillLockedVms.length) {
      const shelf = h(
        '<details class="sk-locked-shelf">' +
          '<summary>' +
            '<span class="sk-ls-ico">' + LOCK_GLYPH + '</span>' +
            '<span class="sk-ls-tx"><b>Locked</b><small>' + stillLockedVms.length + ' hobbies · unlock with one capture</small></span>' +
            '<span class="sk-ls-chev">' + ui.icon('chev', 'ico') + '</span>' +
          '</summary>' +
          '<div class="sk-locked-body"><div class="sk-grid sk-grid-locked"></div></div>' +
        '</details>'
      );
      const lGrid = shelf.querySelector('.sk-grid-locked');
      stillLockedVms.forEach((vm, idx) => {
        const t = buildTile(vm, { locked: true, onRefresh: () => Opus.refresh() });
        t.style.setProperty('--si', idx);
        lGrid.appendChild(t);
      });
      v.appendChild(shelf);
    }

    // Quiet single footnote explaining the rule (no tutorial wall)
    v.appendChild(h('<p class="small sk-foot">One XP ledger per skill on the real RuneScape table. Actions add XP up to 1 level above the last review; weekly reviews move levels honestly, and quiet stretches never lower a rating.</p>'));
  }

  Opus.skillsUI = { ICONS, skillIcon, openGuide, openDisputeSheet, render };
  Opus.tab({ id: 'skills', title: 'Skills', icon: 'skills', render });
})();
