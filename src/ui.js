import { REGIONS, PATHS, RIVERS, ITEM_DEFS, GOAL_DEFS, SHOP_ITEMS, NPC_DEFS } from './data.js';
import { createIconDataUrl } from './textures.js';

export function createUI(store, {
  portraits,
  getGateStates,
  getCompassDots,
  onBegin,
  onContinue,
  onReset,
  onBuy,
  onToggleQuality,
  onToggleMute,
  onMusicVolume,
  getMusicVolume,
  onAmbienceVolume,
  getAmbienceVolume,
  onSfxVolume,
  getSfxVolume,
  onVoiceVolume,
  getVoiceVolume,
  onToggleMouseLock,
  onResume,
  onUiSound,
}) {
  const titleScreen = document.getElementById('title-screen');
  const btnBegin = document.getElementById('btn-begin');
  const btnContinue = document.getElementById('btn-continue');
  const hud = document.getElementById('hud');
  const walletEl = document.getElementById('hud-wallet');
  const renownEl = document.getElementById('hud-renown');
  const keysEl = document.getElementById('hud-keys');
  const regionEl = document.getElementById('hud-region');
  const regionBanner = document.getElementById('region-banner');
  const promptEl = document.getElementById('interaction-prompt');
  const promptText = document.getElementById('prompt-text');
  const toastContainer = document.getElementById('toast-container');
  const miniCanvas = document.getElementById('minimap-canvas');
  const miniCtx = miniCanvas.getContext('2d');
  const bigMapOverlay = document.getElementById('map-overlay');
  const bigCanvas = document.getElementById('big-map-canvas');
  const bigCtx = bigCanvas.getContext('2d');
  const journalOverlay = document.getElementById('journal-overlay');
  const journalContent = document.getElementById('journal-content');
  const shopOverlay = document.getElementById('shop-overlay');
  const shopItemsEl = document.getElementById('shop-items');
  const shopWalletEl = document.getElementById('shop-wallet');
  const pauseOverlay = document.getElementById('pause-overlay');
  const endingOverlay = document.getElementById('ending-overlay');
  const endingStats = document.getElementById('ending-stats');
  const btnQuality = document.getElementById('btn-toggle-quality');
  const qualityBadge = document.getElementById('quality-badge');
  const btnMute = document.getElementById('btn-toggle-mute');
  const debugFps = document.getElementById('debug-fps');

  const itemIcons = {};
  for (const d of ITEM_DEFS) itemIcons[d.id] = createIconDataUrl(d.id);
  const unknownIcon = createIconDataUrl('unknown');

  if (store.hasSave()) btnContinue.hidden = false;
  btnBegin.onclick = () => { titleScreen.hidden = true; hud.hidden = false; onBegin?.(); };
  btnContinue.onclick = () => { titleScreen.hidden = true; hud.hidden = false; onContinue?.(); };

  let journalTab = 'items';
  let selectedEntry = null; // null = index view; { tab, id } = wiki detail page

  function toast(msg, kind = '') {
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    el.textContent = msg;
    toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 3100);
  }

  function updateHUD() {
    const s = store.state;
    walletEl.textContent = s.wallet;
    renownEl.textContent = s.renown;
    keysEl.innerHTML = '';
    if (s.keys.shears) keysEl.innerHTML += '<span class="hud-key-pill">Shears</span>';
    if (s.keys.ink) keysEl.innerHTML += '<span class="hud-key-pill">Ink</span>';
    if (s.keys.map) keysEl.innerHTML += '<span class="hud-key-pill">Map</span>';
    if (s.keys.compass) keysEl.innerHTML += '<span class="hud-key-pill">Compass</span>';

    const reg = REGIONS.find((r) => r.id === s.currentRegion);
    const regId = reg ? reg.id : 'A';
    regionEl.textContent = reg ? reg.name : 'Redwood Hollow';
    if (regionBanner) {
      regionBanner.className = `region-banner region-${regId}`;
    }

    if (qualityBadge) qualityBadge.textContent = s.flags.lowQuality ? 'Lo' : 'Hi';
    btnMute.style.opacity = s.flags.muted ? '0.45' : '1';
  }

  function drawMap(ctx, w, h) {
    const s = store.state;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#c9b385';
    ctx.fillRect(0, 0, w, h);

    const mapX = (x) => ((x + 175) / 350) * w;
    const mapZ = (z) => ((z + 285) / 340) * h;

    // Winding woodland rivers underneath paths & clearings
    ctx.strokeStyle = '#5ba7b8';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const r of RIVERS) {
      ctx.lineWidth = Math.max(2.2, (r.halfWidth * 1.9 / 350) * w);
      ctx.beginPath();
      r.points.forEach(([rx, rz], i) => {
        if (i === 0) ctx.moveTo(mapX(rx), mapZ(rz));
        else ctx.lineTo(mapX(rx), mapZ(rz));
      });
      ctx.stroke();
    }

    ctx.strokeStyle = '#9c7d50';
    ctx.lineWidth = Math.max(2, w * 0.015);
    ctx.lineCap = 'round';
    for (const poly of PATHS) {
      ctx.beginPath();
      poly.forEach(([px, pz], i) => {
        if (i === 0) ctx.moveTo(mapX(px), mapZ(pz));
        else ctx.lineTo(mapX(px), mapZ(pz));
      });
      ctx.stroke();
    }

    for (const r of REGIONS) {
      const seen = s.keys.map || s.discoveredRegions.includes(r.id);
      ctx.fillStyle = seen ? 'rgba(96, 134, 68, 0.55)' : 'rgba(84, 72, 54, 0.55)';
      ctx.beginPath();
      ctx.arc(mapX(r.x), mapZ(r.z), (r.r / 350) * w * 1.15, 0, Math.PI * 2);
      ctx.fill();
      if (seen && w > 250) {
        ctx.fillStyle = '#3c2919';
        ctx.font = 'bold 14px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(r.name, mapX(r.x), mapZ(r.z) - 6);
      }
    }

    for (const d of getCompassDots()) {
      ctx.fillStyle = d.color || '#f0b929';
      ctx.beginPath();
      ctx.arc(mapX(d.x), mapZ(d.z), w > 250 ? 4.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const gState = getGateStates();
    for (const g of gState) {
      if (g.open) continue;
      ctx.fillStyle = '#c43f31';
      ctx.beginPath();
      ctx.arc(mapX(g.x), mapZ(g.z), w > 250 ? 6 : 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const n of NPC_DEFS) {
      ctx.fillStyle = '#3b6d38';
      ctx.beginPath();
      ctx.arc(mapX(n.x), mapZ(n.z), w > 250 ? 5 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    const px = mapX(s.playerPos.x);
    const pz = mapZ(s.playerPos.z);
    ctx.fillStyle = '#3b7dd8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, pz, w > 250 ? 7 : 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // ===== Wikipedia-Style Explorer's Field Book =====
  function renderItemDetail(d) {
    const s = store.state;
    const known = d.alwaysVisible || s.learned[d.id];
    const found = s.collected[d.id] || 0;
    const page = document.createElement('div');
    page.className = 'wiki-page';
    page.innerHTML = `
      <button class="wiki-back-btn paper-btn" data-back="1">&larr; Back to Items</button>
      <div class="wiki-hero">
        <div class="wiki-hero-icon"><img src="${known ? itemIcons[d.id] : unknownIcon}" alt="" /></div>
        <div>
          <div class="wiki-eyebrow">${known ? (d.rarity || 'Collectible') : 'Undiscovered'}</div>
          <h2>${known ? d.name : 'Unknown Collectible'}</h2>
          <div class="wiki-pill-row">
            <span class="wiki-pill">${known ? `${d.value} pts` : '??? pts'}</span>
            <span class="wiki-pill">${known ? `${found} / ${d.total} Found` : `0 / ${d.total}`}</span>
          </div>
        </div>
      </div>
      <div class="wiki-infobox">
        <div class="wiki-stat"><span>Value</span><strong>${known ? `${d.value} Acorns` : '???'}</strong></div>
        <div class="wiki-stat"><span>Rarity</span><strong>${known ? (d.rarity || 'Common') : '???'}</strong></div>
        <div class="wiki-stat"><span>Progress</span><strong>${found} / ${d.total}</strong></div>
        <div class="wiki-stat"><span>Learned From</span><strong>${known ? d.learnedFrom : 'Ask woodland friends'}</strong></div>
        <div class="wiki-stat full"><span>Where to Look</span><strong>${known ? d.location : 'Explore the forest and speak with friendly NPCs to reveal this entry.'}</strong></div>
      </div>
      <div class="wiki-body">
        <h3>Field Notes</h3>
        <p>${known ? d.desc : 'A page left blank with only a faint pencil outline. Once a woodland companion shares its story, it will appear in your book and glow along the trail.'}</p>
      </div>
    `;
    page.querySelector('[data-back]').onclick = () => {
      selectedEntry = null;
      onUiSound?.('page');
      renderJournal();
    };
    journalContent.appendChild(page);
  }

  function renderGoalDetail(g) {
    const s = store.state;
    const done = !!s.goals[g.id];
    const reqs = [];
    if (g.kind === 'cost') {
      const ok = s.wallet >= g.value || done;
      reqs.push(`<li class="${ok ? 'ok' : ''}">${ok ? '&#10003;' : '&#9675;'} Acorn Points: ${done ? g.value : s.wallet} / ${g.value}</li>`);
    }
    if (g.reqMoss) {
      const ok = s.collected.moss >= g.reqMoss || done;
      reqs.push(`<li class="${ok ? 'ok' : ''}">${ok ? '&#10003;' : '&#9675;'} Moonlit Moss-Clumps: ${s.collected.moss} / ${g.reqMoss}</li>`);
    }
    if (g.reqThimble) {
      const ok = s.collected.thimble >= g.reqThimble || done;
      reqs.push(`<li class="${ok ? 'ok' : ''}">${ok ? '&#10003;' : '&#9675;'} Pixie Thimbles: ${s.collected.thimble} / ${g.reqThimble}</li>`);
    }
    if (g.reqKey) {
      const ok = !!s.keys[g.reqKey] || done;
      reqs.push(`<li class="${ok ? 'ok' : ''}">${ok ? '&#10003;' : '&#9675;'} Key Item: ${g.reqKeyName}</li>`);
    }
    if (!reqs.length) {
      reqs.push(`<li class="${done ? 'ok' : ''}">${done ? '&#10003;' : '&#9675;'} Complete the trail puzzle in ${g.location || 'Redwood Hollow'}</li>`);
    }

    const page = document.createElement('div');
    page.className = 'wiki-page';
    page.innerHTML = `
      <button class="wiki-back-btn paper-btn" data-back="1">&larr; Back to Goals</button>
      <div class="wiki-hero">
        <div class="wiki-hero-icon goal-badge ${done ? 'done' : ''}">${done ? '&#10003;' : '&#9733;'}</div>
        <div>
          <div class="wiki-eyebrow">${g.kind === 'cost' ? 'Landmark Unlock' : 'Trail Goal'}</div>
          <h2>${g.name}</h2>
          <div class="wiki-pill-row">
            <span class="wiki-pill">${g.kind === 'cost' ? `${g.value} Acorns` : `+${g.value} Acorns`}</span>
            <span class="wiki-pill ${done ? 'ok' : ''}">${done ? 'Complete' : 'In Progress'}</span>
          </div>
        </div>
      </div>
      <div class="wiki-infobox">
        <div class="wiki-stat"><span>Location</span><strong>${g.location || 'Redwood Hollow'}</strong></div>
        <div class="wiki-stat"><span>Type</span><strong>${g.kind === 'cost' ? 'Save & Spend' : 'Reward'}</strong></div>
        <div class="wiki-stat full"><span>Outcome</span><strong>${g.rewardText || `${g.value} Renown`}</strong></div>
      </div>
      <div class="wiki-body">
        <h3>Requirements</h3>
        <ul class="wiki-checklist">${reqs.join('')}</ul>
        <h3>Overview</h3>
        <p>${g.desc}</p>
      </div>
    `;
    page.querySelector('[data-back]').onclick = () => {
      selectedEntry = null;
      onUiSound?.('page');
      renderJournal();
    };
    journalContent.appendChild(page);
  }

  function renderFriendDetail(n) {
    const s = store.state;
    const met = s.metNpcs.includes(n.id);
    const page = document.createElement('div');
    page.className = 'wiki-page';
    page.innerHTML = `
      <button class="wiki-back-btn paper-btn" data-back="1">&larr; Back to Friends</button>
      <div class="wiki-hero friend">
        <div class="wiki-hero-portrait">${met && portraits[n.id] ? `<img src="${portraits[n.id]}" alt="" />` : '<span class="mystery-q">?</span>'}</div>
        <div>
          <div class="wiki-eyebrow">${met ? n.role : 'Unmet Companion'}</div>
          <h2>${met ? n.name : 'Unmet Friend'}</h2>
          <div class="wiki-pill-row">
            <span class="wiki-pill">${met ? (n.homeRegion || 'Redwood Hollow') : 'Somewhere in the woods'}</span>
          </div>
        </div>
      </div>
      <div class="wiki-infobox">
        <div class="wiki-stat"><span>Role</span><strong>${met ? n.role : '???'}</strong></div>
        <div class="wiki-stat"><span>Home</span><strong>${met ? (n.homeRegion || 'Redwood Hollow') : '???'}</strong></div>
        <div class="wiki-stat full"><span>Shares / Guides</span><strong>${met ? (n.teaches || 'Woodland lore') : 'Introduce yourself in the forest'}</strong></div>
      </div>
      <div class="wiki-body">
        <h3>Character Notes</h3>
        <p>${met ? n.blurb : 'You have not crossed paths with this paper-cut companion yet. Keep exploring clearings along the stone trails!'}</p>
      </div>
    `;
    page.querySelector('[data-back]').onclick = () => {
      selectedEntry = null;
      onUiSound?.('page');
      renderJournal();
    };
    journalContent.appendChild(page);
  }

  function renderJournal() {
    const s = store.state;
    journalContent.innerHTML = '';

    // Handle active wiki article view
    if (selectedEntry && selectedEntry.tab === journalTab) {
      journalContent.className = 'journal-content wiki-mode';
      if (journalTab === 'items') {
        const d = ITEM_DEFS.find((x) => x.id === selectedEntry.id);
        if (d) { renderItemDetail(d); return; }
      } else if (journalTab === 'goals') {
        const g = GOAL_DEFS.find((x) => x.id === selectedEntry.id);
        if (g) { renderGoalDetail(g); return; }
      } else if (journalTab === 'friends') {
        const n = NPC_DEFS.find((x) => x.id === selectedEntry.id);
        if (n) { renderFriendDetail(n); return; }
      }
      selectedEntry = null;
    }

    if (journalTab === 'items') {
      journalContent.className = 'journal-content wiki-grid';
      for (const d of ITEM_DEFS) {
        const known = d.alwaysVisible || s.learned[d.id];
        const found = s.collected[d.id] || 0;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `journal-card ${found >= d.total ? 'done' : ''} ${known ? '' : 'unknown'}`;
        card.innerHTML = `
          <div class="journal-icon"><img src="${known ? itemIcons[d.id] : unknownIcon}" alt="" /></div>
          <div class="journal-card-text">
            <h3>${known ? d.name : '???'}</h3>
            <div class="meta">${known ? `${d.value} pts &middot; ${found}/${d.total}` : 'Undiscovered'}</div>
          </div>
          <span class="card-arrow">&rsaquo;</span>
        `;
        card.onclick = () => {
          selectedEntry = { tab: 'items', id: d.id };
          onUiSound?.('page');
          renderJournal();
        };
        journalContent.appendChild(card);
      }
    } else if (journalTab === 'goals') {
      journalContent.className = 'journal-content journal-list';
      for (const g of GOAL_DEFS) {
        const done = !!s.goals[g.id];
        const row = document.createElement('button');
        row.type = 'button';
        row.className = `journal-list-row ${done ? 'done' : ''}`;
        row.innerHTML = `
          <div class="journal-icon goal-sm">${done ? '&#10003;' : '&#9733;'}</div>
          <div class="goal-row-main">
            <h3>${g.name}</h3>
            <div class="meta">${g.location || 'Redwood Hollow'}</div>
          </div>
          <span class="goal-row-badge">${g.kind === 'cost' ? `${g.value} Acorns` : `+${g.value}`}</span>
          <span class="goal-row-status ${done ? 'done' : ''}">${done ? 'Done' : 'Open'}</span>
          <span class="card-arrow">&rsaquo;</span>
        `;
        row.onclick = () => {
          selectedEntry = { tab: 'goals', id: g.id };
          onUiSound?.('page');
          renderJournal();
        };
        journalContent.appendChild(row);
      }
    } else {
      journalContent.className = 'journal-content wiki-grid';
      for (const n of NPC_DEFS) {
        const met = s.metNpcs.includes(n.id);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `journal-card ${met ? '' : 'unknown'}`;
        card.innerHTML = `
          <div class="journal-icon">${met && portraits[n.id] ? `<img src="${portraits[n.id]}" alt="" />` : '?'}</div>
          <div class="journal-card-text">
            <h3>${met ? n.name : 'Unmet Friend'}</h3>
            <div class="meta">${met ? n.role : 'Hidden in the woods'}</div>
          </div>
          <span class="card-arrow">&rsaquo;</span>
        `;
        card.onclick = () => {
          selectedEntry = { tab: 'friends', id: n.id };
          onUiSound?.('page');
          renderJournal();
        };
        journalContent.appendChild(card);
      }
    }
  }

  function renderShop() {
    const s = store.state;
    shopWalletEl.textContent = s.wallet;
    shopItemsEl.innerHTML = '';
    for (const item of SHOP_ITEMS) {
      const owned = s.keys[item.id];
      const row = document.createElement('div');
      row.className = 'shop-row';
      const btn = document.createElement('button');
      btn.className = `paper-btn ${owned ? '' : 'primary'}`;
      btn.textContent = owned ? 'Owned' : `${item.cost} Acorns`;
      btn.disabled = owned || s.wallet < item.cost;
      btn.onclick = () => {
        if (onBuy?.(item)) renderShop();
      };
      row.innerHTML = `<div><h3>${item.name}</h3><p>${item.desc}</p></div>`;
      row.appendChild(btn);
      shopItemsEl.appendChild(row);
    }
  }

  function isAnyModalOpen() {
    return !journalOverlay.hidden || !bigMapOverlay.hidden || !shopOverlay.hidden || !pauseOverlay.hidden || !endingOverlay.hidden;
  }
  function closeAllModals() {
    journalOverlay.hidden = true;
    bigMapOverlay.hidden = true;
    shopOverlay.hidden = true;
    pauseOverlay.hidden = true;
    endingOverlay.hidden = true;
  }

  document.getElementById('btn-open-journal').onclick = () => {
    const show = journalOverlay.hidden;
    closeAllModals();
    journalOverlay.hidden = !show;
    if (show) { selectedEntry = null; renderJournal(); onUiSound?.('page'); }
    else onUiSound?.('back');
  };
  document.getElementById('btn-close-journal').onclick = () => { journalOverlay.hidden = true; onUiSound?.('back'); };
  document.querySelectorAll('.tab-btn').forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll('.tab-btn').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      journalTab = b.dataset.tab;
      selectedEntry = null;
      renderJournal();
      onUiSound?.('page');
    };
  });

  document.getElementById('btn-open-map').onclick = () => {
    const show = bigMapOverlay.hidden;
    closeAllModals();
    bigMapOverlay.hidden = !show;
    if (show) { drawMap(bigCtx, bigCanvas.width, bigCanvas.height); onUiSound?.('page'); }
    else onUiSound?.('back');
  };
  document.getElementById('btn-close-map').onclick = () => { bigMapOverlay.hidden = true; onUiSound?.('back'); };
  document.getElementById('btn-close-shop').onclick = () => { shopOverlay.hidden = true; onUiSound?.('back'); };
  document.getElementById('btn-resume').onclick = () => {
    pauseOverlay.hidden = true;
    onUiSound?.('click');
    onResume?.();
  };
  document.getElementById('btn-reset-save').onclick = () => {
    onUiSound?.('back');
    closeAllModals();
    onReset?.();
  };
  document.getElementById('btn-ending-continue').onclick = () => { endingOverlay.hidden = true; onUiSound?.('click'); };
  btnQuality.onclick = () => { onUiSound?.('click'); onToggleQuality?.(); };
  btnMute.onclick = () => { onToggleMute?.(); onUiSound?.('click'); };

  // Bind all 4 independent audio volume sliders
  function bindSlider(id, labelId, getter, setter, fallback) {
    const slider = document.getElementById(id);
    const label = document.getElementById(labelId);
    if (!slider || !label) return;
    const sync = () => {
      const pct = Math.round((getter ? getter() : fallback) * 100);
      slider.value = String(pct);
      label.textContent = `${pct}%`;
    };
    sync();
    slider.addEventListener('input', () => {
      const pct = Number(slider.value);
      label.textContent = `${pct}%`;
      setter?.(pct / 100);
    });
    store.on('change', sync);
  }
  bindSlider('music-volume', 'music-volume-label', getMusicVolume, onMusicVolume, 0.35);
  bindSlider('ambience-volume', 'ambience-volume-label', getAmbienceVolume, onAmbienceVolume, 0.60);
  bindSlider('sfx-volume', 'sfx-volume-label', getSfxVolume, onSfxVolume, 0.70);
  bindSlider('voice-volume', 'voice-volume-label', getVoiceVolume, onVoiceVolume, 1.00);

  // Auto Mouse Lock toggle
  const mouseLockToggle = document.getElementById('toggle-mouselock');
  if (mouseLockToggle) {
    const syncLock = () => {
      mouseLockToggle.checked = !!store.state.flags.autoMouseLock;
    };
    syncLock();
    mouseLockToggle.addEventListener('change', () => {
      onUiSound?.('click');
      onToggleMouseLock?.(mouseLockToggle.checked);
    });
    store.on('change', syncLock);
  }

  // State subscriptions
  store.on('change', updateHUD);
  store.on('collect', ({ itemId, value }) => {
    const def = ITEM_DEFS.find((d) => d.id === itemId);
    toast(`+${value} ${def ? def.name : itemId}`);
  });
  store.on('learn', ({ itemId }) => {
    const def = ITEM_DEFS.find((d) => d.id === itemId);
    toast(`Learned: ${def ? def.name : itemId}`, 'learn');
  });
  store.on('goal', ({ name, value }) => {
    toast(`Goal Complete: ${name}! (+${value} Renown)`, 'goal');
  });

  updateHUD();

  return {
    toast,
    setPrompt(text) {
      if (!text) {
        promptEl.hidden = true;
      } else {
        promptText.textContent = text;
        promptEl.hidden = false;
      }
    },
    isAnyModalOpen,
    closeAllModals,
    toggleJournal() {
      const show = journalOverlay.hidden;
      closeAllModals();
      journalOverlay.hidden = !show;
      if (show) { selectedEntry = null; renderJournal(); onUiSound?.('page'); }
      else onUiSound?.('back');
    },
    toggleMap() {
      const show = bigMapOverlay.hidden;
      closeAllModals();
      bigMapOverlay.hidden = !show;
      if (show) { drawMap(bigCtx, bigCanvas.width, bigCanvas.height); onUiSound?.('page'); }
      else onUiSound?.('back');
    },
    togglePause() {
      if (isAnyModalOpen()) {
        closeAllModals();
        onUiSound?.('back');
        onResume?.();
      } else if (titleScreen.hidden) {
        pauseOverlay.hidden = false;
        onUiSound?.('click');
      }
    },
    openShop() {
      closeAllModals();
      renderShop();
      shopOverlay.hidden = false;
    },
    showEnding() {
      closeAllModals();
      const s = store.state;
      endingStats.textContent = `Total Renown: ${s.renown}  •  Friends Met: ${s.metNpcs.length}/${NPC_DEFS.length}  •  Acorns Found: ${s.collected.acorn}/40`;
      endingOverlay.hidden = false;
    },
    isTitleVisible: () => !titleScreen.hidden,
    setFps(fps) {
      if (!store.isDebug) return;
      debugFps.hidden = false;
      debugFps.textContent = `${Math.round(fps)} FPS`;
    },
    updateMinimap() {
      drawMap(miniCtx, miniCanvas.width, miniCanvas.height);
    },
    playIrisTeleport(onMidpoint, onDone) {
      const overlay = document.getElementById('iris-overlay');
      const hole = document.getElementById('iris-hole');
      if (!overlay || !hole) {
        onMidpoint?.();
        onDone?.();
        return;
      }
      overlay.removeAttribute('hidden');
      hole.setAttribute('r', '80');

      const anim = (from, to, dur, ease, next) => {
        const start = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - start) / dur);
          const e = ease ? ease(p) : p;
          hole.setAttribute('r', String((from + (to - from) * e).toFixed(2)));
          if (p < 1) requestAnimationFrame(step);
          else next?.();
        };
        requestAnimationFrame(step);
      };

      const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
      const easeOut = (t) => 1 - Math.pow(1 - t, 3);

      // Classic cartoon beat: zoom to small circle, brief comedic pause, snap shut, teleport, reopen!
      anim(80, 16, 480, easeInOut, () => {
        setTimeout(() => {
          anim(16, 0, 170, (t) => t * t, () => {
            onMidpoint?.();
            setTimeout(() => {
              anim(0, 80, 520, easeOut, () => {
                overlay.setAttribute('hidden', '');
                onDone?.();
              });
            }, 220);
          });
        }, 120);
      });
    },
  };
}
