/* Opus Skills tab (1.58.0): framed obsidian-and-bronze skills panel, 9 core skills (3x3)
   with rich metallic gradient SVG emblems, RS-style level readouts (current / 99 on rated, clean "–" on unrated),
   Total level plaque, collapsed Locked shelf (6 hobbies), tap-to-open 1-99 milestone guides, and Dispute sheet.
   Read-only against skills.json; never invents levels when skills.json is missing or malformed. */
(function () {
  'use strict';
  const Opus = window.Opus, U = Opus.util, Store = Opus.store, ui = Opus.ui, SK = Opus.skills, h = ui.h;

  /* Shared SVG metallic gradient library injected once into document.body (no duplicate IDs across tiles/guides) */
  const SVG_DEFS =
    '<svg class="sk-svg-defs" width="0" height="0" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<linearGradient id="sk-gold" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="30" y2="30">' +
          '<stop offset="0%" stop-color="#fff0c8"/><stop offset="44%" stop-color="#e3b162"/><stop offset="100%" stop-color="#8c5a2c"/>' +
        '</linearGradient>' +
        '<linearGradient id="sk-gold-soft" gradientUnits="userSpaceOnUse" x1="16" y1="2" x2="16" y2="30">' +
          '<stop offset="0%" stop-color="#f7dfb0" stop-opacity=".95"/><stop offset="100%" stop-color="#a87039" stop-opacity=".55"/>' +
        '</linearGradient>' +
        '<linearGradient id="sk-ivory" gradientUnits="userSpaceOnUse" x1="16" y1="4" x2="16" y2="28">' +
          '<stop offset="0%" stop-color="#fff4df"/><stop offset="65%" stop-color="#d7c2a3"/><stop offset="100%" stop-color="#9e8260"/>' +
        '</linearGradient>' +
        '<linearGradient id="sk-bronze" gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="28" y2="28">' +
          '<stop offset="0%" stop-color="#f0c896"/><stop offset="48%" stop-color="#b87e47"/><stop offset="100%" stop-color="#613c1f"/>' +
        '</linearGradient>' +
        '<linearGradient id="sk-steel" gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="28" y2="28">' +
          '<stop offset="0%" stop-color="#f2ede3"/><stop offset="45%" stop-color="#b6aba0"/><stop offset="100%" stop-color="#5d544c"/>' +
        '</linearGradient>' +
        '<linearGradient id="sk-pewter" gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="28" y2="28">' +
          '<stop offset="0%" stop-color="#cfc5b8"/><stop offset="50%" stop-color="#8d8174"/><stop offset="100%" stop-color="#484039"/>' +
        '</linearGradient>' +
        '<linearGradient id="sk-wood" gradientUnits="userSpaceOnUse" x1="4" y1="4" x2="28" y2="28">' +
          '<stop offset="0%" stop-color="#c9935c"/><stop offset="100%" stop-color="#5d381c"/>' +
        '</linearGradient>' +
        '<radialGradient id="sk-flame" cx="50%" cy="62%" r="55%">' +
          '<stop offset="0%" stop-color="#fff6d1"/><stop offset="50%" stop-color="#f5bc58"/><stop offset="100%" stop-color="#c26425"/>' +
        '</radialGradient>' +
        '<radialGradient id="sk-glass" cx="35%" cy="30%" r="70%">' +
          '<stop offset="0%" stop-color="#fff5df" stop-opacity=".75"/><stop offset="55%" stop-color="#b7aa98" stop-opacity=".35"/><stop offset="100%" stop-color="#3c342e" stop-opacity=".55"/>' +
        '</radialGradient>' +
      '</defs>' +
    '</svg>';

  function ensureDefs() {
    if (typeof document === 'undefined' || !document.body) return;
    if (!document.querySelector('.sk-svg-defs')) document.body.appendChild(h(SVG_DEFS));
  }

  /* 15 bespoke heirloom SVG emblems (viewBox 0 0 32 32, rich metal/ivory/gold fills, consistent ~1.35 stroke) */
  const ICONS = {
    writing:
      '<path d="M26.2 4.6c-6 .6-11.8 4.6-14.8 10.6L8.8 21.4l5.8-1.8c5.5-2.8 9.7-8.1 11.6-15z" fill="url(#sk-ivory)" stroke="#6d4826" stroke-width="1.25" stroke-linejoin="round"/>' +
      '<path d="M16.2 9.4l4.1.6M13.6 13.4l4.7.5M11.6 17.2l4.4.3" stroke="#8a6035" stroke-width="1" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M25.8 5L8.6 21.8" stroke="url(#sk-gold)" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M6.2 25.8l2.8-4.8 2 2-4.8 2.8z" fill="url(#sk-gold)" stroke="#5c3b1d" stroke-width="1" stroke-linejoin="round"/>' +
      '<path d="M5.4 26.8h12.2" stroke="url(#sk-gold)" stroke-width="1.6" stroke-linecap="round"/>',

    reading:
      '<path d="M16 9.5C13.3 7.5 9 6.8 4.2 7.5v16.8c4.8-.6 9.1 0 11.8 2.1 2.7-2.1 7-2.7 11.8-2.1V7.5c-4.8-.7-9.1 0-11.8 2z" fill="url(#sk-bronze)" stroke="#52331a" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M16 10.1c-2.4-1.7-6.2-2.2-10.2-1.7v14.2c4-.4 7.8.1 10.2 1.8 2.4-1.7 6.2-2.2 10.2-1.8V8.4c-4-.5-7.8 0-10.2 1.7z" fill="url(#sk-ivory)" stroke="#7c5229" stroke-width=".9" stroke-linejoin="round"/>' +
      '<path d="M16 10.1v14.3" stroke="#7c5229" stroke-width="1.15"/>' +
      '<path d="M8.3 12.2c2-.2 3.8 0 5.3.7M8.3 15.5c2-.2 3.8 0 5.3.7M8.3 18.8c1.8-.2 3.4 0 4.8.6M23.7 12.2c-2-.2-3.8 0-5.3.7M23.7 15.5c-2-.2 3.8 0-5.3.7" stroke="#8f633b" stroke-width="1" stroke-linecap="round" opacity=".78"/>' +
      '<path d="M20.2 7.4v7.2l1.8-1.3 1.8 1.3V7.3" fill="url(#sk-gold)" stroke="#5f3b1b" stroke-width=".9" stroke-linejoin="round"/>',

    explaining:
      '<path d="M13 5.2h6M11.6 7.4h8.8" stroke="url(#sk-gold)" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M9.6 10.2h12.8l2 4.6-1.4 9.2H9l-1.4-9.2 2-4.6z" fill="url(#sk-glass)" stroke="url(#sk-gold)" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M12.2 10.2l-.6 13.8M19.8 10.2l.6 13.8" stroke="#9e6d39" stroke-width=".95" opacity=".75"/>' +
      '<path d="M16 12.2c2.2 2.6 3.1 4.6 3.1 6.4a3.1 3.1 0 1 1-6.2 0c0-1.8.9-3.8 3.1-6.4z" fill="url(#sk-flame)"/>' +
      '<ellipse cx="16" cy="19.6" rx="1.2" ry="1.8" fill="#fffbe0"/>' +
      '<path d="M8.6 24h14.8M11 26.8h10" stroke="url(#sk-bronze)" stroke-width="1.8" stroke-linecap="round"/>',

    reasoning:
      '<path d="M16 6.2v19.2" stroke="url(#sk-gold)" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M10.4 25.8h11.2" stroke="url(#sk-bronze)" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M12.6 23.8h6.8" stroke="url(#sk-gold)" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M5.6 10.2h20.8" stroke="url(#sk-gold)" stroke-width="1.8" stroke-linecap="round"/>' +
      '<circle cx="16" cy="6.2" r="2.2" fill="url(#sk-gold)" stroke="#5c3a1a" stroke-width="1"/>' +
      '<path d="M8 10.2L4.8 17.6h6.4L8 10.2zM24 10.2l-3.2 7.4h6.4L24 10.2z" stroke="#d8ae6e" stroke-width="1.1" stroke-linejoin="round" fill="none"/>' +
      '<path d="M4.4 17.5a3.6 3.6 0 0 0 7.2 0H4.4zM20.4 17.5a3.6 3.6 0 0 0 7.2 0h-7.2z" fill="url(#sk-gold)" stroke="#613d1c" stroke-width="1.05" stroke-linejoin="round"/>',

    scripture:
      '<path d="M10 6.8h12.6a2.6 2.6 0 0 1 2.6 2.6v13.2a2.6 2.6 0 0 1-2.6 2.6H10z" fill="url(#sk-ivory)" stroke="#6f4925" stroke-width="1.25" stroke-linejoin="round"/>' +
      '<rect x="6.6" y="5.4" width="4.4" height="21.2" rx="2.2" fill="url(#sk-gold)" stroke="#5a3819" stroke-width="1.1"/>' +
      '<circle cx="8.8" cy="5.8" r="1.4" fill="#fff0c8" opacity=".6"/>' +
      '<path d="M17.8 10.4v9.4M14.2 13.8h7.2" stroke="url(#sk-gold)" stroke-width="2.1" stroke-linecap="round"/>' +
      '<path d="M17.8 10.4v9.4M14.2 13.8h7.2" stroke="#613b18" stroke-width=".6" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M13.6 22.2h8.4" stroke="#9b7042" stroke-width="1" stroke-linecap="round" opacity=".6"/>',

    recall:
      '<path d="M8.6 5.6h14.8M8.6 26.4h14.8" stroke="url(#sk-gold)" stroke-width="2.3" stroke-linecap="round"/>' +
      '<path d="M10.4 7.2h11.2v2.4c0 3.1-2.4 5.2-5.6 6.4 3.2 1.2 5.6 3.3 5.6 6.4v2.4H10.4v-2.4c0-3.1 2.4-5.2 5.6-6.4-3.2-1.2-5.6-3.3-5.6-6.4V7.2z" fill="url(#sk-glass)" stroke="url(#sk-bronze)" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<path d="M12.2 10.4h7.6L16 14.7l-3.8-4.3z" fill="url(#sk-gold)"/>' +
      '<path d="M11.9 24.4h8.2L16 19.6l-4.1 4.8z" fill="url(#sk-gold)"/>' +
      '<path d="M16 15.8v3.6" stroke="#f7e2b2" stroke-width="1.25" stroke-linecap="round" stroke-dasharray="1 1.6"/>',

    reflection:
      '<path d="M14.2 20.6h3.6v5.2a1.8 1.8 0 0 1-3.6 0v-5.2z" fill="url(#sk-gold)" stroke="#5b3a1b" stroke-width="1"/>' +
      '<ellipse cx="16" cy="12.6" rx="7.6" ry="8.8" fill="url(#sk-gold)" stroke="#5b3a1b" stroke-width="1.2"/>' +
      '<ellipse cx="16" cy="12.6" rx="5.4" ry="6.5" fill="url(#sk-glass)" stroke="#8c6233" stroke-width=".9"/>' +
      '<path d="M12.8 10.6l3.4-3.2M12.5 14.2l5.9-5.2" stroke="#fff6df" stroke-width="1.5" stroke-linecap="round" opacity=".88"/>' +
      '<circle cx="16" cy="21.2" r="1.2" fill="#fff0c8"/>',

    'follow-through':
      '<path d="M6.8 25.4V6.2h5.8v13.4h13.2v5.8H6.8z" fill="url(#sk-gold)" stroke="#5c3a1a" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M8.6 8v15.6h15.4" stroke="#fff0c8" stroke-width=".9" stroke-linecap="round" opacity=".55" fill="none"/>' +
      '<path d="M12.6 9.8H9.8M12.6 13.4h-2M12.6 17h-2.8M16.2 19.6v2.8M19.8 19.6v2M23.4 19.6v2.8" stroke="#5b3a1a" stroke-width="1.2" stroke-linecap="round"/>' +
      '<circle cx="9.7" cy="22.5" r="1.35" fill="#5c3a1a"/>',

    strength:
      '<path d="M7.2 16h17.6" stroke="url(#sk-steel)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="3" y="10.8" width="3.4" height="10.4" rx="1.2" fill="url(#sk-steel)" stroke="#3e3630" stroke-width="1.1"/>' +
      '<rect x="6.4" y="7.8" width="4.4" height="16.4" rx="1.4" fill="url(#sk-gold)" stroke="#5b3a1a" stroke-width="1.15"/>' +
      '<rect x="21.2" y="7.8" width="4.4" height="16.4" rx="1.4" fill="url(#sk-gold)" stroke="#5b3a1a" stroke-width="1.15"/>' +
      '<rect x="25.6" y="10.8" width="3.4" height="10.4" rx="1.2" fill="url(#sk-steel)" stroke="#3e3630" stroke-width="1.1"/>' +
      '<path d="M7.8 9.8v12.4M22.6 9.8v12.4" stroke="#fff0c8" stroke-width=".9" stroke-linecap="round" opacity=".5"/>',

    cooking:
      '<path d="M24.6 6.2c-5.8 0-10.8 3.2-12.8 8.2l3.8 3.8c5-2 9-6.6 9-12z" fill="url(#sk-steel)" stroke="#3f3731" stroke-width="1.15" stroke-linejoin="round"/>' +
      '<path d="M13.2 13.6c1.9-3.1 5.4-5.4 9.6-6.2" stroke="#ffffff" stroke-width=".9" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M11.8 14.4l-5.8 5.8a2.2 2.2 0 0 0 3.1 3.1l5.8-5.8z" fill="url(#sk-wood)" stroke="#3e2613" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<circle cx="9.2" cy="19.8" r="1" fill="url(#sk-gold)"/>',

    archery:
      '<path d="M11 5.4c7.2 3.4 7.2 17.8 0 21.2" fill="none" stroke="url(#sk-wood)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M11 5.4c7.2 3.4 7.2 17.8 0 21.2" fill="none" stroke="#f0c896" stroke-width=".7" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M11 5.6v20.8" stroke="#d8c9b4" stroke-width="1" opacity=".8"/>' +
      '<path d="M6.4 16h19.4" stroke="url(#sk-gold)" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M22.2 12.6L26.4 16l-4.2 3.4z" fill="url(#sk-steel)" stroke="#4a4038" stroke-width=".9" stroke-linejoin="round"/>' +
      '<path d="M6.4 13.4l2.8 2.6-2.8 2.6" fill="none" stroke="url(#sk-ivory)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>',

    'dog-training':
      '<ellipse cx="16" cy="19.8" rx="5.6" ry="4.6" fill="url(#sk-pewter)" stroke="#3d352e" stroke-width="1.15"/>' +
      '<ellipse cx="9" cy="13.8" rx="2.3" ry="2.9" transform="rotate(-18 9 13.8)" fill="url(#sk-pewter)" stroke="#3d352e" stroke-width="1.1"/>' +
      '<ellipse cx="13.3" cy="9.2" rx="2.1" ry="2.9" transform="rotate(-6 13.3 9.2)" fill="url(#sk-pewter)" stroke="#3d352e" stroke-width="1.1"/>' +
      '<ellipse cx="18.7" cy="9.2" rx="2.1" ry="2.9" transform="rotate(6 18.7 9.2)" fill="url(#sk-pewter)" stroke="#3d352e" stroke-width="1.1"/>' +
      '<ellipse cx="23" cy="13.8" rx="2.3" ry="2.9" transform="rotate(18 23 13.8)" fill="url(#sk-pewter)" stroke="#3d352e" stroke-width="1.1"/>' +
      '<ellipse cx="15" cy="18.6" rx="2.2" ry="1.2" fill="#f2e7d6" opacity=".4"/>',

    painting:
      '<path d="M24.4 5.8L14 16.2l2.8 2.8 10.4-10.4a2 2 0 0 0-2.8-2.8z" fill="url(#sk-wood)" stroke="#442a14" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path d="M14 16.2l2.8 2.8c-1.5 3.6-4.5 5.8-8.8 6 1.2-3.6 2.4-6.8 6-8.8z" fill="url(#sk-gold)" stroke="#5f3b1b" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<circle cx="9.2" cy="9.6" r="2.6" fill="url(#sk-bronze)" stroke="#5a3819" stroke-width="1"/>' +
      '<circle cx="8.4" cy="8.8" r=".9" fill="#fff0c8" opacity=".6"/>',

    boxing:
      '<path d="M9.8 19.6v-6.4a5.8 5.8 0 0 1 5.8-5.8h3a5.6 5.6 0 0 1 5.6 5.6v3.2a5.2 5.2 0 0 1-5.2 5.2H12" fill="url(#sk-bronze)" stroke="#4e2e15" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M10.2 14.6H8.2a2.5 2.5 0 0 0-2.5 2.5c0 1.4 1.1 2.5 2.5 2.5H13" fill="url(#sk-bronze)" stroke="#4e2e15" stroke-width="1.15" stroke-linecap="round"/>' +
      '<rect x="10.2" y="21.4" width="11.6" height="4.8" rx="1.4" fill="url(#sk-ivory)" stroke="#624224" stroke-width="1.1"/>' +
      '<path d="M13 23.8h6M16.5 9.8c2.6.2 4.6 1.8 5 4.2" stroke="#fff0c8" stroke-width="1.05" stroke-linecap="round" opacity=".55"/>',

    conditioning:
      '<path d="M4.8 22h22.4a1.5 1.5 0 0 0 0-3h-2.8l-6.2-4.4-3.4-5.4h-3.8l.6 4.6-5-1.6-1.8 4.6V22z" fill="url(#sk-pewter)" stroke="#3e3630" stroke-width="1.15" stroke-linejoin="round"/>' +
      '<path d="M5.4 20.6h21.2" stroke="url(#sk-gold)" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path d="M15.4 14.6l2.4-1.8M18.2 16.5l2.2-1.7M4.2 11.2h4.6M3.2 15.2h3" stroke="url(#sk-gold)" stroke-width="1.35" stroke-linecap="round"/>'
  };

  const LOCK_GLYPH = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.2" y="7" width="9.6" height="7" rx="1.7" fill="url(#sk-bronze)" stroke="#4c3119" stroke-width="1.1"/><path d="M5.3 7V5.2a2.7 2.7 0 0 1 5.4 0V7" fill="none" stroke="#d8b58b" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="10.4" r="1" fill="#2c1c0f"/></svg>';
  const CORNER_FILIGREE =
    '<svg class="sk-rivet tl" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M2 22V5a3 3 0 0 1 3-3h17" fill="none" stroke="url(#sk-gold)" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M5.5 16V7.5a2 2 0 0 1 2-2H16" fill="none" stroke="#c89a56" stroke-width=".9" opacity=".65"/>' +
      '<circle cx="6.2" cy="6.2" r="2.2" fill="url(#sk-gold)" stroke="#4c3119" stroke-width=".9"/>' +
    '</svg>';

  function skillIcon(id, cls) {
    ensureDefs();
    return '<svg class="' + (cls || 'sk-ico') + '" viewBox="0 0 32 32" fill="none" aria-hidden="true">' + (ICONS[id] || ICONS.writing) + '</svg>';
  }

  function tierClass(tier) {
    if (!tier) return 'unrated';
    if (tier === 'Maxed') return 'maxed';
    if (tier === 'Halfway to Max') return 'halfway';
    return String(tier).toLowerCase().replace(/[^a-z]+/g, '-');
  }

  function currentSkillsDoc() {
    const raw = Store.data && Store.data.skills ? Store.data.skills : null;
    return SK.validSkillsDoc ? SK.validSkillsDoc(raw) : raw;
  }

  /* ---------- Dispute sheet (foot: true fixes null api.foot crash!) ---------- */
  function openDisputeSheet(vm, histEntry, onSaved) {
    const title = histEntry ? 'Dispute review' : 'Dispute ' + vm.def.name;
    const kicker = histEntry
      ? vm.def.name + ' · ' + U.fmtDateShort(histEntry.date)
      : vm.def.name + (vm.rated ? ' · Level ' + vm.level : ' · Not rated yet');
    ui.sheet({
      title, kicker, foot: true,
      render(api) {
        const b = api.body;
        b.appendChild(h('<p class="small sk-muted-copy">This doesn’t change your level automatically. It saves your note so your rating can be looked at again on the next review.</p>'));
        if (histEntry && histEntry.reason) {
          b.appendChild(h('<div class="sk-quote-box"><div class="sk-q-k">Review note</div><p>' + U.esc(histEntry.reason) + '</p></div>'));
        }
        const fld = h('<div class="field" style="margin-top:14px"><label for="sk-disp-ta">Why does this look off?</label><textarea class="input" id="sk-disp-ta" rows="4" placeholder="Point to specific entries, context, or why this level feels off."></textarea></div>');
        const ta = fld.querySelector('textarea');
        if (ui.dictate) {
          const micRow = h('<div class="g-gtk-row"><span class="g-gtk-draft">Optional voice note</span><button class="btn quiet sm mic-btn" type="button" hidden>Dictate</button></div>');
          ui.dictate(micRow.querySelector('.mic-btn'), ta);
          fld.appendChild(micRow);
        }
        b.appendChild(fld);
        const btn = h('<button class="btn block" type="button">Send dispute for next review</button>');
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
        if (api.foot) api.foot.appendChild(btn);
        else b.appendChild(btn);
      }
    });
  }

  /* ---------- Skill Guide Sheet (1–99 Scroll) ---------- */
  function openGuide(skillId, onRefreshTab) {
    ensureDefs();
    const def = SK.byId(skillId);
    if (!def) return;
    ui.sheet({
      title: def.name,
      kicker: SK.LOCKED_SKILLS.some(s => s.id === def.id) ? 'Locked · preview' : 'Level guide · 1–99',
      full: true,
      render(api) {
        const draw = () => {
          const doc = currentSkillsDoc();
          const pending = SK.computePendingActionXp(Store.data, doc);
          const vm = SK.skillViewState(def, doc, pending, Store.data);
          const b = api.body;
          b.innerHTML = '';

          const tCls = tierClass(vm.tier);
          const lvlBlock = vm.rated
            ? '<div class="sk-hero-lvl num"><span class="sk-hl-cur">' + vm.level + '</span><span class="sk-hl-slash">/</span><span class="sk-hl-max">99</span></div>'
            : '<div class="sk-hero-lvl sk-hl-unrated"><span>–</span><small>' + (vm.isLocked ? 'Locked' : 'Not rated') + '</small></div>';

          const hero = h(
            '<div class="sk-guide-hero tone-' + U.esc(def.tone || 'gold') + (vm.rated ? '' : ' is-unrated') + '">' +
              '<div class="sk-hero-top">' +
                '<div class="sk-medallion' + (vm.isLocked && !vm.rated ? ' is-locked' : '') + '">' + skillIcon(def.id, 'sk-hero-ico') + (vm.isLocked && !vm.rated ? '<span class="sk-med-lock">' + LOCK_GLYPH + '</span>' : '') + '</div>' +
                '<div class="sk-hero-meta">' +
                  '<div class="sk-hero-badges">' +
                    '<span class="sk-tier sk-tier-' + tCls + '">' + U.esc(vm.tier || (vm.isLocked ? 'Locked' : 'Not rated yet')) + '</span>' +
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
                    (vm.judgedLevel != null && vm.level > vm.judgedLevel ? '<div class="sk-xp-capnote">Waiting on review to climb higher</div>' : '') +
                  '</div>'
                : '<div class="sk-hero-xp sk-hero-unrated-note">' +
                    '<span>' + U.esc(vm.isLocked ? 'Unlock with: ' + def.unlockCapture : def.unratedHint) + '</span>' +
                  '</div>') +
              ((vm.bankedXp > 0 || vm.pendingXp > 0 || vm.disputes.length > 0)
                ? '<div class="sk-hero-chips">' +
                    (vm.bankedXp > 0 ? '<span class="sk-chip">Banked: <b class="num">' + SK.fmtXp(vm.bankedXp) + ' XP</b></span>' : '') +
                    (vm.pendingXp > 0 ? '<span class="sk-chip pending">Logged: <b class="num">+' + SK.fmtXp(vm.pendingXp) + ' XP</b></span>' : '') +
                    (vm.disputes.length > 0 ? '<span class="sk-chip dispute">' + vm.disputes.length + ' dispute' + (vm.disputes.length === 1 ? '' : 's') + ' open</span>' : '') +
                  '</div>'
                : '') +
            '</div>'
          );
          b.appendChild(hero);

          if (!vm.isLocked) {
            const act = h(
              '<div class="sk-guide-actions">' +
                '<span class="small">' + (vm.rated ? 'Last reviewed at Lv ' + vm.judgedLevel + (vm.placedOn ? ' · since ' + U.fmtDateShort(vm.placedOn) : '') : 'Not rated yet') + '</span>' +
                '<button class="btn quiet sm sk-disp-btn" type="button" data-dispute>Dispute</button>' +
              '</div>'
            );
            act.querySelector('[data-dispute]').onclick = () => openDisputeSheet(vm, vm.latestReview, () => { draw(); onRefreshTab && onRefreshTab(); });
            b.appendChild(act);
          }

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

          const grindItems = vm.isLocked ? [def.unlockCapture] : (def.grind || []);
          if (grindItems.length) {
            const gc = h(
              '<div class="sk-card sk-card-grind">' +
                '<div class="sk-card-h"><span>' + (vm.isLocked ? 'How to unlock' : 'What to work on') + '</span><small>' + (vm.rated && vm.level < 99 ? '→ ' + SK.tierForLevel(Math.min(99, vm.band.max + 1)) : '') + '</small></div>' +
                '<ul class="sk-grind-list">' + grindItems.map(g => '<li>' + U.esc(g) + '</li>').join('') + '</ul>' +
              '</div>'
            );
            b.appendChild(gc);
          }

          // Full 1–99 Milestone Guide
          const ladder = h('<div class="sk-ladder-sec"><div class="sk-sec-head"><span class="sk-sec-t">Milestone Guide</span><span class="sk-sec-s num">Levels 1–99</span></div></div>');
          SK.BANDS.forEach((band, bi) => {
            const bData = (def.bands || [])[bi];
            if (!bData) return;
            const isCurBand = vm.rated && vm.level >= band.min && vm.level <= band.max;
            const isCleared = vm.rated && vm.level > band.max;
            const block = h(
              '<div class="sk-band' + (isCurBand ? ' current' : '') + (isCleared ? ' cleared' : '') + '">' +
                '<div class="sk-band-h">' +
                  '<div class="sk-band-title">' +
                    '<span class="sk-tier sk-tier-' + tierClass(band.tier) + '">' + U.esc(band.tier) + '</span>' +
                    '<b class="num">' + band.min + '–' + band.max + '</b>' +
                    (isCleared ? '<span class="sk-band-ck" aria-label="Cleared">✓</span>' : '') +
                  '</div>' +
                  '<span class="sk-band-xp num">' + SK.fmtXp(SK.xpForLevel(band.min)) + ' XP</span>' +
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
              const row = h(
                '<div class="sk-ms' + (isNow ? ' now' : '') + (isDone ? ' done' : '') + (lvl === 92 ? ' half' : '') + (lvl === 99 ? ' max' : '') + '">' +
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

          // Review history
          if (!vm.isLocked) {
            const histFold = h(
              '<details class="sk-fold"' + (vm.history.length ? ' open' : '') + '>' +
                '<summary><span>Review history</span><small class="num">' + (vm.reviewNetXp !== 0 ? SK.fmtSignedXp(vm.reviewNetXp) + ' XP overall' : '') + '</small></summary>' +
                '<div class="sk-fold-b"></div>' +
              '</details>'
            );
            const hb = histFold.querySelector('.sk-fold-b');
            if (!vm.history.length) {
              hb.appendChild(h('<p class="small sk-muted-copy">No reviews yet. Reviews run weekly when you have new work, and quiet weeks never lower a level.</p>'));
            } else {
              vm.history.forEach(ev => {
                const isDrop = ev.levelBefore != null && ev.levelAfter != null && ev.levelAfter < ev.levelBefore;
                const xpCls = (ev.xp || 0) > 0 ? 'pos' : (ev.xp || 0) < 0 ? 'neg' : '';
                const typeLbl = ev.type === 'placement' ? 'Starting level' : ev.type === 'review' ? 'Weekly review' : (ev.type || 'Update');
                const row = h(
                  '<div class="sk-hist-row' + (isDrop ? ' is-drop' : '') + '">' +
                    '<div class="sk-hist-top">' +
                      '<span class="sk-hist-dt">' + U.esc(U.fmtDateShort(ev.date || '')) + ' · ' + U.esc(typeLbl) + '</span>' +
                      '<b class="sk-hist-xp num ' + xpCls + '">' + SK.fmtSignedXp(ev.xp || 0) + ' XP</b>' +
                    '</div>' +
                    (ev.levelBefore != null && ev.levelAfter != null ? '<div class="sk-hist-lv num">Lv ' + ev.levelBefore + ' → Lv ' + ev.levelAfter + '</div>' : ev.levelAfter != null ? '<div class="sk-hist-lv num">Started at Lv ' + ev.levelAfter + '</div>' : '') +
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
              const dl = h('<div class="sk-disp-list"><div class="sk-disp-h">Open disputes</div></div>');
              vm.disputes.forEach(dp => {
                dl.appendChild(h('<div class="sk-disp-item"><span class="small"><b>' + U.esc(U.fmtDateShort(dp.date || '')) + '</b> · ' + U.esc(dp.result || 'Pending') + '</span><p>' + U.esc(dp.note || '') + '</p></div>'));
              });
              hb.appendChild(dl);
            }
            b.appendChild(histFold);
          }

          // Action XP rules
          const rules = vm.isLocked
            ? [{ label: 'Hobby session logged', xp: '+5, +1 / 5 min (max 15)' }, { label: 'Daily cap', xp: '40 XP / day' }]
            : (def.actionRules || []);
          if (rules.length) {
            const af = h('<details class="sk-fold"><summary><span>Action XP</span><small>How actions add XP</small></summary><div class="sk-fold-b"></div></details>');
            const ab = af.querySelector('.sk-fold-b');
            ab.appendChild(h('<p class="small sk-muted-copy" style="margin-bottom:8px">Everything you do adds a little XP. Each week your work is reviewed so your levels stay honest; extra XP earned ahead of a review is held safely until you climb.</p>'));
            rules.forEach(r => ab.appendChild(h('<div class="sk-rule-row"><span>' + U.esc(r.label) + '</span><b class="num">' + U.esc(r.xp) + '</b></div>')));
            b.appendChild(af);
          }

          // How it's judged
          const jf = h('<details class="sk-fold"><summary><span>How it’s judged</span><small>Standards &amp; safeguards</small></summary><div class="sk-fold-b"></div></details>');
          const jb = jf.querySelector('.sk-fold-b');
          jb.appendChild(h('<p class="sk-body-p">' + U.esc(def.framework || '') + '</p>'));
          if (def.guards) jb.appendChild(h('<p class="small sk-muted-copy" style="margin-top:8px"><b>Safeguards:</b> ' + U.esc(def.guards) + '</p>'));
          jb.appendChild(h('<p class="small sk-muted-copy" style="margin-top:8px"><b>Fairness:</b> Quiet weeks never lower a level. Drops require 3 weaker pieces across 2+ days, a clear reason, and one fix. After a 3+ week break, your first 2 pieces back can’t lower a level.</p>'));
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
    const barFill = vm.rated ? (vm.pct > 0 ? Math.max(4, vm.pct).toFixed(1) : '0') : '0';
    const tile = h(
      '<button class="sk-tile tone-' + U.esc(vm.def.tone || 'gold') + (vm.rated ? ' rated' : ' unrated') + (locked ? ' locked' : '') + '" type="button" data-skill="' + U.esc(vm.def.id) + '" aria-label="' + U.esc(vm.def.name + (vm.rated ? ' level ' + vm.level + ' of 99' : locked ? ' locked' : ' not rated yet')) + '">' +
        (vm.movedDir === 'up' ? '<span class="sk-pip up" aria-hidden="true">▲</span>' : vm.movedDir === 'down' ? '<span class="sk-pip down" aria-hidden="true">▼</span>' : (!vm.rated && !locked && vm.pendingXp > 0 ? '<span class="sk-pip pend num" title="XP logged">+' + SK.fmtXp(vm.pendingXp) + '</span>' : '')) +
        '<div class="sk-tile-top">' +
          '<span class="sk-tile-ico-wrap">' + skillIcon(vm.def.id, 'sk-tile-ico') + (locked ? '<span class="sk-ico-lock">' + LOCK_GLYPH + '</span>' : '') + '</span>' +
          (locked
            ? '<span class="sk-lvl sk-lvl-empty"><b class="sk-l-dash sk-l-dash-lock">–</b></span>'
            : vm.rated
              ? '<span class="sk-lvl num"><b class="sk-l-cur">' + vm.level + '</b><i class="sk-l-slash" aria-hidden="true"></i><span class="sk-l-max">99</span></span>'
              : '<span class="sk-lvl sk-lvl-empty"><b class="sk-l-dash">–</b></span>') +
        '</div>' +
        '<span class="sk-tile-name">' + U.esc(vm.def.shortName || vm.def.name) + '</span>' +
        (vm.rated
          ? '<span class="sk-tile-bar"><i class="sk-tb-' + tCls + '" style="width:' + barFill + '%"></i></span>'
          : '<span class="sk-tile-bar sk-tile-bar-off" aria-hidden="true"></span>') +
      '</button>'
    );
    tile.onclick = () => { ui.buzz(7); openGuide(vm.def.id, opts.onRefresh); };
    return tile;
  }

  /* ---------- Main Skills Tab ---------- */
  function render(v) {
    ensureDefs();
    const doc = currentSkillsDoc();
    const pending = SK.computePendingActionXp(Store.data, doc);
    const tot = SK.totalSummary(doc, pending);

    v.appendChild(ui.tabHeader({
      eyebrow: tot.ratedCount ? tot.ratedCount + ' of ' + tot.coreCount + ' core rated' : 'Your craft',
      title: 'Skills'
    }));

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
      sumEl.innerHTML = '<span class="sk-sum-lbl">Not yet reviewed</span><span class="sk-sum-vals">' + (tot.pendingTotal > 0 ? '<span class="pend">+' + SK.fmtXp(tot.pendingTotal) + ' XP logged</span>' : 'Starts after first review') + '</span>';
    } else {
      sumEl.innerHTML = '<span class="sk-sum-lbl">Reviewed ' + U.esc(tot.updated ? U.fmtDateShort(tot.updated) : 'earlier') + '</span><span class="sk-sum-vals">' + (tot.pendingTotal > 0 ? '<span class="pend">+' + SK.fmtXp(tot.pendingTotal) + ' XP logged</span>' : 'Tap any skill to open its guide') + '</span>';
    }

    const grid = frame.querySelector('.sk-grid');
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

    const plaque = frame.querySelector('.sk-total-plaque');
    const tCls = tierClass(tot.tier);
    plaque.innerHTML =
      '<div class="sk-tot-top">' +
        '<div class="sk-tot-left">' +
          '<span class="sk-tot-k">Total level</span>' +
          '<div class="sk-tot-lv-row">' +
            (tot.level != null
              ? '<b class="sk-tot-lv num">' + tot.level + '</b><span class="sk-tot-max num">/ 99</span>'
              : '<b class="sk-tot-lv sk-tot-dash">–</b>') +
            '<span class="sk-tier sk-tier-' + tCls + '">' + U.esc(tot.tier || 'Not rated') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="sk-tot-right num">' +
          '<div class="sk-tot-xp"><b>' + SK.fmtXp(tot.totalXp) + '</b> XP</div>' +
          '<div class="sk-tot-sub">' + (tot.ratedCount > 0 ? tot.sumLevels + ' combined · ' + tot.ratedCount + '/' + tot.coreCount : '0 of ' + tot.coreCount + ' rated') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="sk-bar sk-bar-total"><i style="width:' + (tot.level != null ? Math.max(tot.totalXp > 0 ? 2 : 0, tot.pct).toFixed(1) : '0') + '%"></i></div>' +
      '<div class="sk-tot-foot num">' +
        '<span>Levels 1–99</span>' +
        '<span>' + (tot.level != null ? (tot.level >= 99 ? 'Maxed' : SK.fmtXp(tot.remaining) + ' XP to Lv ' + (tot.level + 1)) : 'Ready after first review') + '</span>' +
      '</div>';

    v.appendChild(frame);

    if (stillLockedVms.length) {
      const shelf = h(
        '<details class="sk-locked-shelf">' +
          '<summary>' +
            '<span class="sk-ls-ico">' + LOCK_GLYPH + '</span>' +
            '<span class="sk-ls-tx"><b>Locked</b><small>' + stillLockedVms.length + ' hobbies · unlock with one log</small></span>' +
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

    v.appendChild(h('<p class="small sk-foot">Everything you do adds a little XP. Each week, honest review moves your levels up or down — and quiet weeks never lower them.</p>'));
  }

  Opus.skillsUI = { ICONS, skillIcon, openGuide, openDisputeSheet, render };
  Opus.tab({ id: 'skills', title: 'Skills', icon: 'skills', render });
})();
