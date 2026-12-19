/* ==========================================================================
   MOOW ($MOOW) MEME STUDIO ENGINE
   Layers, Vector/Brush Tools, HSV Color Studio, Filters, Overlays, Frames,
   Live Loop Animations, GIF/WebM/2K Export, AI Caption Wizard & Drafts
   ========================================================================== */
(function () {
  'use strict';

  // ------------------------------------------------------------------------
  // 1. CONSTANTS & CATALOGS
  // ------------------------------------------------------------------------
  const DRAFT_KEY = 'moow_meme_studio_draft_v1';

  const DEFAULT_FILTERS = {
    brightness: 100,
    contrast: 100,
    saturate: 100,
    temp: 0,
    hue: 0,
    sepia: 0,
    grayscale: 0,
    invert: 0,
    fade: 0,
    sharpen: 0,
    chromatic: 0,
    vignette: 0,
    noise: 0,
    scanlines: 0
  };

  const FILTER_PRESETS = {
    Clear: { ...DEFAULT_FILTERS },
    Noir: { ...DEFAULT_FILTERS, grayscale: 100, contrast: 140, brightness: 95, vignette: 35 },
    Frost: { ...DEFAULT_FILTERS, temp: -45, saturate: 85, brightness: 108, contrast: 112 },
    DeepFry: { ...DEFAULT_FILTERS, contrast: 210, saturate: 230, sharpen: 80, noise: 35, temp: 25 },
    CyberNeon: { ...DEFAULT_FILTERS, contrast: 135, saturate: 185, hue: 165, chromatic: 4 },
    Terminal: { ...DEFAULT_FILTERS, grayscale: 80, hue: 95, contrast: 145, scanlines: 45, vignette: 30 },
    VHS: { ...DEFAULT_FILTERS, contrast: 115, saturate: 120, fade: 22, chromatic: 3, scanlines: 35, noise: 20 },
    GoldenHour: { ...DEFAULT_FILTERS, temp: 45, saturate: 135, brightness: 106, vignette: 20 },
    Sepia: { ...DEFAULT_FILTERS, sepia: 85, contrast: 112, vignette: 25 },
    Vaporwave: { ...DEFAULT_FILTERS, hue: 280, saturate: 170, fade: 18, chromatic: 3 }
  };

  const ANIM_EFFECTS = [
    { id: 'none', name: 'Static (None)', icon: '🚫', scope: 'both', cat: 'all' },
    // Motion & Camera
    { id: 'shake', name: 'Hype Shake', icon: '📳', scope: 'both', cat: 'motion' },
    { id: 'pulse', name: 'Bass Pulse', icon: '💓', scope: 'both', cat: 'motion' },
    { id: 'heartbeat_throb', name: 'Dopamine Throb', icon: '💖', scope: 'both', cat: 'motion' },
    { id: 'zoom_burst', name: 'Hype Zoom Surge', icon: '🔍', scope: 'both', cat: 'motion' },
    { id: 'wobble', name: 'Pendulum Wobble', icon: '🌀', scope: 'both', cat: 'motion' },
    { id: 'bounce', name: 'Elastic Bounce', icon: '🏀', scope: 'both', cat: 'motion' },
    { id: 'float', name: 'Levitate Float', icon: '☁️', scope: 'layer', cat: 'motion' },
    { id: 'swing', name: 'Pendulum Swing', icon: '🏮', scope: 'layer', cat: 'motion' },
    { id: 'tada', name: 'Tada Hype Pop', icon: '🎉', scope: 'layer', cat: 'motion' },
    { id: 'jello', name: 'Jello Squash', icon: '🍮', scope: 'layer', cat: 'motion' },
    { id: 'orbit', name: '3D Orbit', icon: '🪐', scope: 'layer', cat: 'motion' },
    { id: 'spin', name: 'Spin 360°', icon: '🔄', scope: 'layer', cat: 'motion' },
    { id: 'flip_3d', name: '3D Coin Flip', icon: '🪙', scope: 'layer', cat: 'motion' },
    { id: 'spiral_zoom', name: 'Hypnotic Vortex', icon: '🌀', scope: 'layer', cat: 'motion' },
    // Glitch, Cyber & Retro
    { id: 'glitch', name: 'Cyber Glitch', icon: '👾', scope: 'canvas', cat: 'glitch' },
    { id: 'glitch_shake', name: 'RGB Jitter', icon: '💥', scope: 'layer', cat: 'glitch' },
    { id: 'blink', name: 'Strobe Blink', icon: '⚡', scope: 'layer', cat: 'glitch' },
    { id: 'party_hue', name: 'RGB Party Rave', icon: '🌈', scope: 'both', cat: 'glitch' },
    { id: 'tv_static', name: 'Retro CRT Snow', icon: '📺', scope: 'canvas', cat: 'glitch' },
    { id: 'vhs_scroll', name: 'VHS Tape Drift', icon: '📼', scope: 'canvas', cat: 'glitch' },
    { id: 'thunder_flash', name: 'Electric Storm', icon: '🌩️', scope: 'canvas', cat: 'glitch' },
    { id: 'hologram_scan', name: 'Cyber Hologram', icon: '🛸', scope: 'canvas', cat: 'glitch' },
    { id: 'aurora_sky', name: 'Aurora Waves', icon: '🌌', scope: 'canvas', cat: 'glitch' },
    { id: 'disco_prisms', name: 'Disco Prisms', icon: '🪩', scope: 'canvas', cat: 'glitch' },
    { id: 'radar_sweep', name: 'Cyber Radar HUD', icon: '📡', scope: 'canvas', cat: 'glitch' },
    { id: 'biometric_hud', name: 'Target Lock HUD', icon: '🎯', scope: 'canvas', cat: 'glitch' },
    { id: 'synthwave_grid', name: 'Synthwave Grid', icon: '🌆', scope: 'canvas', cat: 'glitch' },
    // Crypto & Particles
    { id: 'snow_fall', name: 'Arctic Blizzard', icon: '❄️', scope: 'canvas', cat: 'crypto' },
    { id: 'money_fall', name: '$MOOW Cash Rain', icon: '💸', scope: 'canvas', cat: 'crypto' },
    { id: 'matrix_fall', name: 'Matrix Stream', icon: '🟢', scope: 'canvas', cat: 'crypto' },
    { id: 'candle_pump', name: 'God Candles', icon: '📈', scope: 'canvas', cat: 'crypto' },
    { id: 'fire_rise', name: 'Inferno Flames', icon: '🔥', scope: 'canvas', cat: 'crypto' },
    { id: 'confetti_fall', name: 'ATH Confetti', icon: '🎊', scope: 'canvas', cat: 'crypto' },
    { id: 'fireworks_ath', name: 'ATH Fireworks', icon: '🎆', scope: 'canvas', cat: 'crypto' },
    { id: 'meteor_shower', name: 'Meteor Shower', icon: '☄️', scope: 'canvas', cat: 'crypto' },
    { id: 'diamond_glimmer', name: 'Diamond Glint', icon: '💎', scope: 'canvas', cat: 'crypto' },
    { id: 'golden_rain', name: 'Liquid Gold', icon: '✨', scope: 'canvas', cat: 'crypto' },
    { id: 'bubble_float', name: 'Arctic Bubbles', icon: '🫧', scope: 'canvas', cat: 'crypto' },
    { id: 'star_warp', name: 'Hyperspace Warp', icon: '🚀', scope: 'canvas', cat: 'crypto' },
    { id: 'speed_burst', name: 'Anime Action Rays', icon: '💥', scope: 'canvas', cat: 'crypto' },
    { id: 'laser_pulse', name: 'Laser Pulse', icon: '🔴', scope: 'canvas', cat: 'crypto' }
  ];

  const PALETTES = {
    moow: ['#ffffff', '#000000', '#e5e5e5', '#a3a3a3', '#525252', '#171717', '#ffd700', '#10b981', '#38bdf8', '#ef4444', '#f97316', '#a855f7'],
    cyber: ['#00ffcc', '#00e5ff', '#a855f7', '#ec4899', '#facc15', '#22c55e', '#0f172a', '#1e293b', '#ffffff', '#000000', '#3b82f6', '#f43f5e'],
    classic: ['#ffffff', '#000000', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ff8800', '#8800ff', '#6b7280', '#f3f4f6'],
    pastel: ['#fecdd3', '#fed7aa', '#fef08a', '#bbf7d0', '#bae6fd', '#ddd6fe', '#f5d0fe', '#ffffff', '#cbd5e1', '#64748b', '#334155', '#0f172a']
  };

  const CRYPTO_STAMPS = {
    moow: { label: '🐱 $MOOW', bg: '#000000', fg: '#ffffff', border: '#ffffff' },
    'nillyfun': { label: '⚡ QWOOP.FUN', bg: '#ffffff', fg: '#000000', border: '#000000' },
    layerzero: { label: '🅰️ ALGORAND', bg: '#0a0a0a', fg: '#00ffcc', border: '#00ffcc' },
    diamond: { label: '💎 DIAMOND PAWS', bg: '#0ea5e9', fg: '#ffffff', border: '#000000' },
    wagmi: { label: '🔥 WAGMI', bg: '#f97316', fg: '#000000', border: '#000000' },
    '100x': { label: '🚀 100X GEM', bg: '#ffd700', fg: '#000000', border: '#000000' },
    godcandle: { label: '📈 GOD CANDLE', bg: '#10b981', fg: '#000000', border: '#000000' },
    thug: { type: 'svg', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70"><rect x="8" y="10" width="90" height="42" rx="4" fill="#000" stroke="#fff" stroke-width="4"/><rect x="122" y="10" width="90" height="42" rx="4" fill="#000" stroke="#fff" stroke-width="4"/><rect x="98" y="20" width="24" height="10" fill="#fff"/><rect x="20" y="18" width="14" height="6" fill="#fff"/><rect x="38" y="18" width="8" height="6" fill="#fff"/><rect x="134" y="18" width="14" height="6" fill="#fff"/><rect x="152" y="18" width="8" height="6" fill="#fff"/></svg>' },
    crown: { type: 'svg', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120"><polygon points="15,95 25,25 65,60 90,15 115,60 155,25 165,95" fill="#ffd700" stroke="#000" stroke-width="6" stroke-linejoin="round"/><rect x="15" y="95" width="150" height="16" rx="4" fill="#f59e0b" stroke="#000" stroke-width="5"/><circle cx="90" cy="15" r="8" fill="#ef4444" stroke="#000" stroke-width="3"/><circle cx="25" cy="25" r="7" fill="#38bdf8" stroke="#000" stroke-width="3"/><circle cx="155" cy="25" r="7" fill="#38bdf8" stroke="#000" stroke-width="3"/></svg>' }
  };

  const CAPTION_DECK = [
    { cat: 'moow', top: 'NINE LIVES ON ALGORAND', bot: 'FAIR LAUNCH ON QWOOP.FUN 🐱' },
    { cat: 'moow', top: 'NINE LIVES · $MOOW', bot: 'WE BUILT THE ALGORAND CAT EMPIRE 🐱👑' },
    { cat: 'moow', top: 'CHIEF PURR OFFICER ON DUTY', bot: 'MEOW MEOW ALGORAND ⚡🐱' },
    { cat: 'moow', top: 'ZERO MANAGER · ZERO CLAWBACK', bot: 'ONLINE 24/7 ON ALGORAND MAINNET 🅰️' },
    { cat: 'moow', top: 'MEOW! MEOW! MOON!!', bot: 'ZERO TAX · QWOOP.FUN 🚀' },
    { cat: 'nillyfun', top: '0% BUY TAX · 0% SELL TAX', bot: '100% FAIR LAUNCH ON QWOOP.FUN ⚡' },
    { cat: 'nillyfun', top: 'QWOOP WINDOW CLOSING', bot: '28 SECONDS OF EQUAL PRICE 👀' },
    { cat: 'nillyfun', top: 'NO PRIVATE SALES · NO INSIDERS', bot: 'IMMUTABLE TINYMAN V2 LP LOCK 🐱' },
    { cat: 'omnichain', top: 'FINALITY IN 2.8 SECONDS', bot: 'ZERO FORKS · ALGORAND PURE PPOS ⚡' },
    { cat: 'omnichain', top: 'OTHER MEMES PAY GAS SPIKES', bot: '$MOOW COSTS 0.001 ALGO 🅰️' },
    { cat: 'omnichain', top: 'PROBABLY NOTHING...', bot: 'WHALE CAT SWEEPING TINYMAN V2 🐋' },
    { cat: 'degen', top: 'PAPER PAWS FOLD AT THE DIP', bot: 'DIAMOND PAWS NEVER BLINK 💎' },
    { cat: 'degen', top: 'PORTFOLIO DOWN 20%', bot: 'STILL PURRING IN THE ALLEY ☕' },
    { cat: 'degen', top: 'TOLD MY WIFE ITS TECH RESEARCH', bot: 'ACTUALLY JUST MAKING $MOOW MEMES 🐱' },
    { cat: 'degen', top: 'SLEEP IS TEMPORARY', bot: 'MEOW CONVICTION IS FOREVER 💎' },
    { cat: 'degen', top: 'WEN LAMBO?', bot: 'WEN LASER CATS ON ALGORAND 🔴' }
  ];

  const AI_TOPICS = {
    moow: {
      chad: [
        { top: 'NINE LIVES ON ALGORAND', bottom: 'ONLY ALGO CATS REACH THE SUMMIT 🐱👑', score: '99% VIRAL' },
        { top: '0% TAX · 100% CONVICTION', bottom: '$MOOW TAKING OVER QWOOP.FUN ⚡', score: '98% VIRAL' },
        { top: 'THEY DOUBTED THE CAT', bottom: 'NOW $MOOW OWNS TINYMAN V2 💎🐱', score: '97% VIRAL' }
      ],
      sarcastic: [
        { top: 'EXPLAINING QWOOP.FUN TO MY BANKER', bottom: 'APING $MOOW AT 2 AM 🤡🐱', score: '99% VIRAL' },
        { top: 'SOLD MY FURNITURE FOR MORE $MOOW', bottom: 'CARDBOARD BOXES ARE FREE FOR CATS 📦😂', score: '96% VIRAL' }
      ],
      web3: [
        { top: 'IMMUTABLE ALGORAND ASA', bottom: 'EMPTY MANAGER, FREEZE & CLAWBACK 🧠⚡', score: '98% VIRAL' },
        { top: 'ZERO TAX · ZERO FORKS', bottom: '2.8S PPOS FINALITY IN ONE POUNCE 🅰️', score: '97% VIRAL' }
      ],
      rekt: [
        { top: 'FADED $MOOW ON QWOOP.FUN', bottom: 'STILL FILLING OUT JOB APPS 🍟💀', score: '99% VIRAL' },
        { top: 'SOLD THE BOTTOM BEFORE THE RALLY', bottom: 'SEND CATNIP AND COPIUM 📉😭', score: '96% VIRAL' }
      ],
      oneliner: [
        { top: 'START AT 0.001 ALGO.', bottom: 'END AT VALHALLA. $MOOW 🐱', score: '99% VIRAL' },
        { top: 'MEOW! MEOW!', bottom: 'INFINITE POUNCES. ⚡', score: '97% VIRAL' }
      ]
    },
    noot: {
      chad: [
        { top: 'MEOW MEOW ACROSS ALGORAND', bottom: 'CHIEF PURR OFFICER ON DUTY 🐱🚀', score: '99% VIRAL' },
        { top: 'NINE LIVES ON ALGORAND', bottom: '1 OF 1 CAT MASCOT ON QWOOP.FUN 🅰️🐱', score: '98% VIRAL' }
      ]
    },
    layerzero: {
      chad: [
        { top: 'QWOOP.FUN · ALGORAND L1', bottom: 'ALGORAND LOVES $MOOW 🐱💙', score: '99% VIRAL' },
        { top: 'BUILT FOR PPOS FINALITY', bottom: 'POUNCING PAST EVERY L1 ⚡🐱', score: '97% VIRAL' }
      ]
    }
  };

  // ------------------------------------------------------------------------
  // 2. STATE & DOM REFERENCES
  // ------------------------------------------------------------------------
  const state = {
    bgMediaType: 'image',
    bgUrl: '',
    bgImage: null,
    naturalW: 1080,
    naturalH: 1080,
    stageW: 540,
    stageH: 540,
    bgColor: '#000000',
    aspectRatio: 'original',
    flipH: false,
    flipV: false,
    bgFit: 'cover',
    bgZoom: 100,
    headerBarMode: 'none',
    headerBarText: 'POV: NINE LIVES ON ALGORAND',
    collageLayout: '1',
    collageSlots: [],
    activeCollageSlot: 0,
    zoom: 1,
    layers: [],
    selectedId: null,
    nextId: 1,
    activeTool: 'hand',
    brushColor: '#ffffff',
    brushSize: 6,
    shapeStyle: 'stroke',
    filters: { ...DEFAULT_FILTERS },
    activeQuickFilter: 'Clear',
    activeOverlay: 'none',
    activeFrame: 'none',
    watermarkMode: 'none',
    watermarkCorner: 'br',
    customWatermark: '$MOOW',
    watermarkOpacity: 55,
    activeAnimEffect: 'none',
    animSpeed: 1,
    animIntensity: 75,
    animDuration: 2.0,
    animFramesCount: 16,
    animPaused: false,
    gifFrames: null,
    gifWidth: 0,
    gifHeight: 0,
    exportFormat: 'png',
    exportResolution: 1024,
    history: [],
    historyIdx: -1
  };

  const $ = (id) => document.getElementById(id);
  const stageFrame = $('stageFrame');
  const stageViewport = $('stageViewport');
  const stageBgLayer = $('stageBgLayer');
  const stageBgImg = $('stageBgImg');
  const stageBgVideo = $('stageBgVideo');
  const stageCollageGrid = $('stageCollageGrid');
  const stageLayersEl = $('stageLayers');
  const stageDrawCanvas = $('stageDrawCanvas');
  const stageFxCanvas = $('stageFxCanvas');
  const stageAnimCanvas = $('stageAnimCanvas');
  const selectorBox = $('selectorBox');
  const snapV = $('snapV');
  const snapH = $('snapH');

  let hubTone = '#000000';
  let currentPalette = 'moow';
  let hsv = { h: 0, s: 0, v: 100 };
  let animStartMs = performance.now();
  let animRafId = null;

  // ------------------------------------------------------------------------
  // 3. UTILITIES, SOUNDS, TOAST & NATIVE <DIALOG> HELPERS
  // ------------------------------------------------------------------------
  function playSfx(kind) {
    if (!window.sounds) return;
    if (kind === 'coin' && window.sounds.playCoin) window.sounds.playCoin();
    else if (window.sounds.playPing) window.sounds.playPing();
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('studioToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function syncSliderVars(rangeEl) {
    if (!rangeEl) return;
    rangeEl.style.setProperty('--attr-min', rangeEl.min || 0);
    rangeEl.style.setProperty('--attr-max', rangeEl.max || 100);
    rangeEl.style.setProperty('--control-value', rangeEl.value);
  }

  function initAllSliders(root = document) {
    root.querySelectorAll('input[type="range"].studio-range').forEach((r) => {
      syncSliderVars(r);
      if (!r.dataset.sliderBound) {
        r.dataset.sliderBound = '1';
        r.addEventListener('input', () => syncSliderVars(r));
      }
    });
  }

  function openDialog(id) {
    const dlg = $(id);
    if (!dlg) return;
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
    playSfx('ping');
  }

  function closeDialog(id) {
    const dlg = $(id);
    if (!dlg) return;
    if (typeof dlg.close === 'function') dlg.close();
    else dlg.removeAttribute('open');
  }

  function setupDialogs() {
    document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => closeDialog(btn.dataset.closeDialog));
    });
    document.querySelectorAll('dialog.studio-dialog').forEach((dlg) => {
      dlg.addEventListener('close', () => { dlg.returnValue = ''; });
    });
    // Fallback light-dismiss for Safari (which lacks closedby="any")
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dlg) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      document.querySelectorAll('dialog.studio-dialog[closedby="any"]').forEach((dlg) => {
        let pressedOut = false;
        dlg.addEventListener('pointerdown', (e) => { pressedOut = outside(e, dlg); });
        dlg.addEventListener('pointerup', (e) => { if (pressedOut && outside(e, dlg)) dlg.close(); });
      });
    }
  }

  // ------------------------------------------------------------------------
  // 4. WORKSPACE MODE & STAGE DIMENSIONS
  // ------------------------------------------------------------------------
  function getActiveBgEl() {
    return state.bgMediaType === 'video' && stageBgVideo ? stageBgVideo : stageBgImg;
  }

  function hasBgLoaded() {
    if (state.bgMediaType === 'video') {
      return Boolean(stageBgVideo && stageBgVideo.getAttribute('src'));
    }
    return Boolean(state.bgImage);
  }

  function syncExportResolutionUI(res) {
    state.exportResolution = Number(res) || 1024;
    const chips = $('exportResChips');
    if (chips) {
      chips.querySelectorAll('[data-res]').forEach((x) => {
        x.classList.toggle('active', Number(x.dataset.res) === state.exportResolution);
      });
    }
  }

  function syncExportFormatUI(fmt) {
    state.exportFormat = fmt;
    const chips = $('exportFmtChips');
    if (chips) {
      chips.querySelectorAll('[data-fmt]').forEach((x) => {
        x.classList.toggle('active', x.dataset.fmt === fmt);
      });
    }
    if (fmt === 'webm') syncExportResolutionUI(512);
  }

  function stopStageVideo() {
    if (!stageBgVideo) return;
    try { stageBgVideo.pause(); } catch (_) {}
    if (stageBgVideo.dataset.objectUrl) {
      try { URL.revokeObjectURL(stageBgVideo.dataset.objectUrl); } catch (_) {}
      delete stageBgVideo.dataset.objectUrl;
    }
    stageBgVideo.removeAttribute('src');
    stageBgVideo.load();
    stageBgVideo.style.display = 'none';
  }

  function enterStudioMode() {
    document.body.classList.remove('welcome-active');
    if (state.bgMediaType === 'video' && stageBgVideo && !state.animPaused) {
      stageBgVideo.play().catch(() => {});
    }
    fitStageToViewport();
  }

  function returnToHub() {
    if (state.bgMediaType === 'video' && stageBgVideo) {
      try { stageBgVideo.pause(); } catch (_) {}
    }
    if ($('studioInspector')) $('studioInspector').classList.add('mobile-collapsed');
    document.body.classList.add('welcome-active');
  }

  function getTargetAspectDims() {
    if (state.aspectRatio === 'original') {
      return { w: state.naturalW || 1080, h: state.naturalH || 1080 };
    }
    const [rw, rh] = state.aspectRatio.split(':').map(Number);
    if (rw && rh) {
      if (rw === rh) return { w: 1080, h: 1080 };
      if (rw < rh) return { w: 1080, h: Math.round(1080 * (rh / rw)) };
      return { w: 1920, h: Math.round(1920 * (rh / rw)) };
    }
    return { w: state.naturalW || 1080, h: state.naturalH || 1080 };
  }

  function fitStageToViewport() {
    if (document.body.classList.contains('welcome-active')) return;
    const vp = stageViewport.getBoundingClientRect();
    const isMob = window.innerWidth <= 768;
    const maxW = Math.max(220, vp.width - (isMob ? 20 : 90));
    const maxH = Math.max(220, vp.height - (isMob ? 64 : 40));
    const { w: targetW, h: targetH } = getTargetAspectDims();
    const ratio = targetW / targetH;

    let newW = maxW;
    let newH = newW / ratio;
    if (newH > maxH) {
      newH = maxH;
      newW = newH * ratio;
    }
    newW = Math.max(200, Math.round(newW));
    newH = Math.max(200, Math.round(newH));

    const prevW = state.stageW || newW;
    const prevH = state.stageH || newH;
    const sx = newW / prevW;
    const sy = newH / prevH;

    state.stageW = newW;
    state.stageH = newH;
    stageFrame.style.width = newW + 'px';
    stageFrame.style.height = newH + 'px';
    stageFrame.style.transform = `scale(${state.zoom})`;

    if (Math.abs(sx - 1) > 0.005 || Math.abs(sy - 1) > 0.005) {
      state.layers.forEach((l) => {
        l.x *= sx;
        l.y *= sy;
        l.w *= sx;
        l.h *= sy;
        if (l.fontSize) l.fontSize = Math.max(10, Math.round(l.fontSize * Math.min(sx, sy)));
        if (l.strokeWidth) l.strokeWidth = Math.max(1, Math.round(l.strokeWidth * Math.min(sx, sy) * 10) / 10);
        if (l.points) l.points = l.points.map((p) => ({ x: p.x * sx, y: p.y * sy }));
        applyLayerStyle(l);
      });
    }

    syncOverlayCanvasSizes();
    renderFxCanvas();
    updateSelectorBox();
    $('cmdDimsBadge').textContent = `${targetW}×${targetH}`;
    $('zoomReadout').textContent = `${Math.round(state.zoom * 100)}%`;
  }

  function syncOverlayCanvasSizes() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(state.stageW * dpr));
    const h = Math.max(1, Math.round(state.stageH * dpr));
    [stageFxCanvas, stageAnimCanvas].forEach((c) => {
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
    });
    if (stageDrawCanvas.width !== state.stageW || stageDrawCanvas.height !== state.stageH) {
      stageDrawCanvas.width = state.stageW;
      stageDrawCanvas.height = state.stageH;
    }
  }

  window.addEventListener('resize', () => fitStageToViewport());

  // ------------------------------------------------------------------------
  // 5. IMAGE / GIF LOADING & BLANK CANVAS
  // ------------------------------------------------------------------------
  function createBlankCanvas(w, h, color) {
    state.bgMediaType = 'image';
    stopStageVideo();
    state.gifFrames = null;
    state.gifWidth = 0;
    state.gifHeight = 0;
    $('cmdGifBadge').style.display = 'none';

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = color || '#000000';
    ctx.fillRect(0, 0, w, h);

    const dataUrl = c.toDataURL('image/png');
    const img = new Image();
    img.onload = () => {
      state.bgUrl = dataUrl;
      state.bgImage = img;
      state.naturalW = w;
      state.naturalH = h;
      state.bgColor = color || '#000000';
      state.aspectRatio = 'original';
      state.layers = [];
      state.selectedId = null;
      stageLayersEl.replaceChildren();
      stageBgImg.style.display = 'block';
      stageBgImg.src = dataUrl;
      stageBgLayer.style.backgroundColor = state.bgColor;
      syncRatioPills();
      enterStudioMode();
      resetHistory();
      updateLayersUI();
      updateInspectorUI();
      toast(`Blank ${w}×${h} canvas ready!`);
    };
    img.src = dataUrl;
  }

  function decodeGifBuffer(buf) {
    if (typeof window.GifReader !== 'function') return null;
    try {
      const bytes = new Uint8Array(buf);
      const reader = new window.GifReader(bytes);
      if (reader.numFrames() <= 1) return null;
      const W = reader.width;
      const H = reader.height;
      const frames = [];
      const accum = new Uint8ClampedArray(W * H * 4);
      for (let i = 0; i < reader.numFrames(); i++) {
        const info = reader.frameInfo(i);
        const frameBuf = new Uint8ClampedArray(W * H * 4);
        reader.decodeAndBlitFrameRGBA(i, frameBuf);
        if (i === 0) {
          accum.set(frameBuf);
        } else {
          for (let p = 0; p < frameBuf.length; p += 4) {
            if (frameBuf[p + 3] > 0) {
              accum[p] = frameBuf[p];
              accum[p + 1] = frameBuf[p + 1];
              accum[p + 2] = frameBuf[p + 2];
              accum[p + 3] = frameBuf[p + 3];
            }
          }
        }
        const imgData = new ImageData(new Uint8ClampedArray(accum), W, H);
        frames.push({ imageData: imgData, delayMs: Math.max(20, (info.delay || 7) * 10) });
      }
      return { frames, width: W, height: H };
    } catch (e) {
      return null;
    }
  }

  function needsCrossOrigin(url) {
    if (!url || location.protocol === 'file:' || url.startsWith('data:') || url.startsWith('blob:')) return false;
    try {
      const parsed = new URL(url, location.href);
      return parsed.origin !== location.origin;
    } catch (_) {
      return false;
    }
  }

  function applyBgTransform() {
    const z = (state.bgZoom || 100) / 100;
    const el = getActiveBgEl();
    if (!el) return;
    el.style.objectFit = state.bgFit || 'cover';
    el.style.transform = `scale(${(state.flipH ? -1 : 1) * z}, ${(state.flipV ? -1 : 1) * z})`;
  }

  function renderCollageGrid() {
    if (!stageCollageGrid) return;
    if (state.collageLayout === '1') {
      stageCollageGrid.className = 'stage-collage-grid';
      stageCollageGrid.replaceChildren();
      if (state.bgMediaType === 'video' && stageBgVideo) {
        stageBgImg.style.display = 'none';
        stageBgVideo.style.display = 'block';
      } else {
        stageBgImg.style.display = 'block';
      }
      return;
    }
    const count = state.collageLayout === '4g' ? 4 : 2;
    stageBgImg.style.display = 'none';
    if (stageBgVideo) stageBgVideo.style.display = 'none';
    stageCollageGrid.className = `stage-collage-grid active layout-${state.collageLayout}`;
    stageCollageGrid.replaceChildren();
    for (let i = 0; i < count; i++) {
      const cell = document.createElement('div');
      cell.className = 'collage-cell' + (state.activeCollageSlot === i ? ' selected-cell' : '');
      const slot = state.collageSlots[i];
      if (slot && slot.url) {
        const im = document.createElement('img');
        im.src = slot.url;
        im.alt = `Panel ${i + 1}`;
        cell.appendChild(im);
      }
      cell.onclick = () => {
        state.activeCollageSlot = i;
        renderCollageGrid();
        toast(`Selected Panel #${i + 1} — click any template to fill`);
      };
      stageCollageGrid.appendChild(cell);
    }
  }

  function setCollageLayout(layout) {
    state.collageLayout = layout;
    if (layout !== '1') {
      const count = layout === '4g' ? 4 : 2;
      const tpls = getAllTemplates();
      for (let i = 0; i < count; i++) {
        if (!state.collageSlots[i]) {
          const src = i === 0 && state.bgUrl ? state.bgUrl : (tpls[i % Math.max(1, tpls.length)]?.src || 'memes/moow-art-1.jpg');
          const im = new Image();
          im.src = src;
          state.collageSlots[i] = { url: src, img: im };
        }
      }
      state.activeCollageSlot = Math.min(state.activeCollageSlot, count - 1);
    }
    renderCollageGrid();
  }

  function loadVideoFromUrl(url, opts = {}) {
    if (!stageBgVideo || !url) return;
    if (state.collageLayout !== '1') {
      state.collageLayout = '1';
      if ($('drawerCollageRow')) {
        $('drawerCollageRow').querySelectorAll('[data-collage]').forEach((x) => x.classList.toggle('active', x.dataset.collage === '1'));
      }
      renderCollageGrid();
    }
    stopStageVideo();
    state.bgMediaType = 'video';
    state.bgUrl = url;
    state.bgImage = null;
    state.gifFrames = null;
    state.gifWidth = 0;
    state.gifHeight = 0;
    if (opts.objectUrl) stageBgVideo.dataset.objectUrl = url;

    if (needsCrossOrigin(url)) stageBgVideo.crossOrigin = 'anonymous';
    else stageBgVideo.removeAttribute('crossorigin');

    let handledReady = false;
    const finishVideoSetup = () => {
      if (handledReady) return;
      handledReady = true;
      state.naturalW = stageBgVideo.videoWidth || 720;
      state.naturalH = stageBgVideo.videoHeight || 720;
      if (Number.isFinite(stageBgVideo.duration) && stageBgVideo.duration > 0.3) {
        const clampedDur = Math.min(8, Math.max(1.5, +stageBgVideo.duration.toFixed(2)));
        state.animDuration = clampedDur;
        if ($('animDurationRange')) $('animDurationRange').value = String(Math.min(3, clampedDur));
        if ($('animDurationVal')) $('animDurationVal').textContent = clampedDur + 's';
      }
      if (!opts.keepLayers) {
        state.layers = [];
        state.selectedId = null;
        stageLayersEl.replaceChildren();
      }
      stageBgImg.style.display = 'none';
      stageBgImg.removeAttribute('src');
      stageBgVideo.style.display = 'block';
      stageBgVideo.muted = true;
      stageBgVideo.loop = true;
      stageBgVideo.playsInline = true;
      $('cmdGifBadge').style.display = 'inline-block';
      $('cmdGifBadge').textContent = '🎬 WEBM';
      syncExportFormatUI('webm');
      enterStudioMode();
      applyBgTransform();
      applyFiltersToStage();
      if (!opts.skipHistory) resetHistory();
      updateLayersUI();
      updateInspectorUI();
      stageBgVideo.play().catch(() => {});
      toast('🎬 Loaded WebM video — add text, stickers & export!');
      if (typeof opts.onLoaded === 'function') opts.onLoaded();
    };

    stageBgVideo.onloadeddata = finishVideoSetup;
    stageBgVideo.onloadedmetadata = () => {
      if (stageBgVideo.videoWidth && stageBgVideo.readyState >= 2) finishVideoSetup();
    };
    stageBgVideo.onerror = () => {
      toast('Could not load video: ' + url);
    };
    stageBgVideo.src = url;
    stageBgVideo.load();
  }

  function loadImageFromUrl(url, opts = {}) {
    if (opts.isVideo || /\.(webm|mp4)(\?|$)/i.test(url)) {
      return loadVideoFromUrl(url, opts);
    }
    if (state.collageLayout !== '1' && !opts.replaceAll) {
      const im = new Image();
      im.onload = () => {
        state.collageSlots[state.activeCollageSlot] = { url, img: im };
        renderCollageGrid();
        playSfx('ping');
      };
      im.src = url;
      return;
    }
    const img = new Image();
    let triedWithoutCors = false;
    if (needsCrossOrigin(url)) {
      img.crossOrigin = 'anonymous';
    } else {
      triedWithoutCors = true;
    }
    img.onload = () => {
      state.bgMediaType = 'image';
      stopStageVideo();
      stageBgImg.style.display = 'block';
      state.bgUrl = url;
      state.bgImage = img;
      state.naturalW = img.naturalWidth || 1080;
      state.naturalH = img.naturalHeight || 1080;
      if (!opts.keepGif) {
        state.gifFrames = null;
        $('cmdGifBadge').style.display = 'none';
      }
      if (!opts.keepLayers) {
        state.layers = [];
        state.selectedId = null;
        stageLayersEl.replaceChildren();
      }
      if (needsCrossOrigin(url) && img.crossOrigin) stageBgImg.crossOrigin = 'anonymous';
      else stageBgImg.removeAttribute('crossorigin');
      stageBgImg.src = url;
      stageBgImg.style.transform = `scale(${state.flipH ? -1 : 1}, ${state.flipV ? -1 : 1})`;
      enterStudioMode();
      applyFiltersToStage();
      if (!opts.skipHistory) resetHistory();
      updateLayersUI();
      updateInspectorUI();
      if (typeof opts.onLoaded === 'function') opts.onLoaded();
    };
    img.onerror = () => {
      if (!triedWithoutCors) {
        triedWithoutCors = true;
        img.removeAttribute('crossorigin');
        img.crossOrigin = null;
        img.src = url;
        return;
      }
      toast('Could not load image: ' + url);
    };
    img.src = url;
  }

  function loadImageFromFile(file) {
    if (!file) return;
    if (file.type.startsWith('video/') || /\.(webm|mp4)$/i.test(file.name)) {
      const blobUrl = URL.createObjectURL(file);
      loadVideoFromUrl(blobUrl, { objectUrl: true });
      return;
    }
    const isGif = file.type === 'image/gif' || /\.gif$/i.test(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      if (isGif) {
        file.arrayBuffer().then((buf) => {
          const decoded = decodeGifBuffer(buf);
          if (decoded) {
            state.gifFrames = decoded.frames;
            state.gifWidth = decoded.width;
            state.gifHeight = decoded.height;
            $('cmdGifBadge').style.display = 'inline-block';
            $('cmdGifBadge').textContent = `🎞️ GIF (${decoded.frames.length}f)`;
            loadImageFromUrl(dataUrl, { keepGif: true });
            toast(`Loaded animated GIF (${decoded.frames.length} frames)`);
          } else {
            loadImageFromUrl(dataUrl);
          }
        });
      } else {
        loadImageFromUrl(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  }

  // ------------------------------------------------------------------------
  // 6. LAYERS CREATION & STYLING
  // ------------------------------------------------------------------------
  function makeId() {
    return state.nextId++;
  }

  function createLayerBase(type, overrides) {
    const l = {
      id: makeId(),
      type,
      x: Math.round(state.stageW * 0.15),
      y: Math.round(state.stageH * 0.15),
      w: Math.round(state.stageW * 0.7),
      h: 72,
      rotation: 0,
      opacity: 1,
      flipH: false,
      flipV: false,
      glow: false,
      glowColor: '#00ffcc',
      hidden: false,
      locked: false,
      animEffect: 'none',
      ...overrides
    };
    state.layers.push(l);
    mountLayerEl(l);
    applyLayerStyle(l);
    return l;
  }

  function createTextLayer(overrides = {}) {
    const fs = Math.max(22, Math.round(state.stageH * 0.085));
    return createLayerBase('text', {
      text: 'NINE LIVES ON ALGORAND',
      fontFamily: "Impact, Anton, sans-serif",
      fontSize: fs,
      color: '#ffffff',
      strokeColor: '#000000',
      strokeWidth: Math.max(2, Math.round(fs * 0.08)),
      align: 'center',
      uppercase: true,
      shadow: true,
      bgPill: false,
      bgPillColor: '#000000',
      x: Math.round(state.stageW * 0.06),
      y: Math.round(state.stageH * 0.06),
      w: Math.round(state.stageW * 0.88),
      h: Math.round(fs * 2.2),
      ...overrides
    });
  }

  function createSpeechLayer(overrides = {}) {
    return createLayerBase('speech', {
      text: 'WAIT... 0% TAX?!',
      fontFamily: "'Fredoka', sans-serif",
      fontSize: Math.max(18, Math.round(state.stageH * 0.048)),
      color: '#000000',
      fillColor: '#ffffff',
      strokeColor: '#000000',
      tailPos: 'bottom-left',
      x: Math.round(state.stageW * 0.18),
      y: Math.round(state.stageH * 0.14),
      w: Math.round(state.stageW * 0.56),
      h: Math.round(state.stageH * 0.24),
      ...overrides
    });
  }

  function createStickerLayer(src, overrides = {}) {
    const size = Math.round(Math.min(state.stageW, state.stageH) * 0.34);
    return createLayerBase('sticker', {
      src,
      x: Math.round((state.stageW - size) / 2),
      y: Math.round((state.stageH - size) / 2),
      w: size,
      h: size,
      ...overrides
    });
  }

  function createStampLayer(stampKey) {
    const spec = CRYPTO_STAMPS[stampKey];
    if (!spec) return null;
    if (spec.type === 'svg') {
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(spec.svg);
      return createStickerLayer(url, { label: stampKey.toUpperCase() });
    }
    const w = Math.round(state.stageW * 0.44);
    const h = 48;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="72" viewBox="0 0 320 72"><rect x="3" y="3" width="314" height="66" rx="10" fill="${spec.bg}" stroke="${spec.border}" stroke-width="5"/><text x="160" y="45" font-family="Arial, sans-serif" font-weight="900" font-size="24" text-anchor="middle" fill="${spec.fg}">${escapeHtml(spec.label)}</text></svg>`;
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return createStickerLayer(url, { w, h: Math.round(w * 0.225), label: spec.label });
  }

  function createShapeLayer(overrides = {}) {
    return createLayerBase('shape', {
      shapeType: 'arrow',
      strokeColor: state.brushColor,
      fillColor: state.brushColor,
      strokeWidth: state.brushSize || 5,
      shapeStyle: state.shapeStyle || 'stroke',
      flipX: false,
      flipY: false,
      ...overrides
    });
  }

  function createBrushLayer(overrides = {}) {
    return createLayerBase('brush', {
      color: state.brushColor,
      strokeWidth: state.brushSize || 6,
      points: [],
      isHighlighter: false,
      ...overrides
    });
  }

  function createBlurLayer(overrides = {}) {
    const s = Math.round(Math.min(state.stageW, state.stageH) * 0.28);
    return createLayerBase('blur', {
      blurMode: 'pixelate',
      intensity: 14,
      x: Math.round((state.stageW - s) / 2),
      y: Math.round((state.stageH - s) / 2),
      w: s,
      h: Math.round(s * 0.55),
      ...overrides
    });
  }

  function createCensorLayer(overrides = {}) {
    const w = Math.round(state.stageW * 0.36);
    const h = Math.round(state.stageH * 0.1);
    return createLayerBase('censor', {
      fillColor: '#000000',
      label: '',
      x: Math.round((state.stageW - w) / 2),
      y: Math.round((state.stageH - h) / 2),
      w,
      h,
      ...overrides
    });
  }

  function createLaserLayer(overrides = {}) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><radialGradient id="lg"><stop offset="0%" stop-color="#ffffff"/><stop offset="28%" stop-color="#ff2e54"/><stop offset="65%" stop-color="#ff0033" stop-opacity="0.45"/><stop offset="100%" stop-color="#ff0033" stop-opacity="0"/></radialGradient></defs><circle cx="60" cy="60" r="56" fill="url(#lg)"/><rect x="4" y="57" width="112" height="6" rx="3" fill="#fff" opacity="0.9"/><rect x="57" y="14" width="6" height="92" rx="3" fill="#fff" opacity="0.75"/></svg>`;
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return createStickerLayer(url, { w: 76, h: 76, label: 'LASER FLARE', ...overrides });
  }

  function mountLayerEl(l) {
    const el = document.createElement('div');
    el.className = 'meme-layer';
    el.dataset.layerId = String(l.id);

    if (l.type === 'text') {
      const span = document.createElement('div');
      span.className = 'meme-layer-text-content';
      el.appendChild(span);
      el.addEventListener('dblclick', (e) => {
        if (l.locked) return;
        e.stopPropagation();
        span.contentEditable = 'true';
        span.focus();
        const finishEdit = () => {
          span.contentEditable = 'false';
          l.text = span.innerText;
          applyLayerStyle(l);
          pushHistory();
          updateInspectorUI();
        };
        span.addEventListener('blur', finishEdit, { once: true });
      });
    } else if (l.type === 'speech') {
      el.innerHTML = `<svg class="speech-svg" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;" preserveAspectRatio="none"><path class="speech-path"/></svg><div class="meme-layer-text-content" style="position:relative;z-index:2;padding:10px 14px;"></div>`;
      const span = el.querySelector('.meme-layer-text-content');
      el.addEventListener('dblclick', (e) => {
        if (l.locked) return;
        e.stopPropagation();
        span.contentEditable = 'true';
        span.focus();
        span.addEventListener('blur', () => {
          span.contentEditable = 'false';
          l.text = span.innerText;
          applyLayerStyle(l);
          pushHistory();
          updateInspectorUI();
        }, { once: true });
      });
    } else if (l.type === 'sticker') {
      const img = document.createElement('img');
      if (needsCrossOrigin(l.src)) img.crossOrigin = 'anonymous';
      img.src = l.src;
      img.alt = l.label || 'Sticker';
      el.appendChild(img);
    } else if (l.type === 'shape' || l.type === 'brush') {
      el.innerHTML = `<svg style="width:100%;height:100%;overflow:visible;"><path class="vec-path"/></svg>`;
    } else if (l.type === 'blur') {
      el.style.backdropFilter = `blur(${l.intensity || 14}px)`;
      el.style.webkitBackdropFilter = `blur(${l.intensity || 14}px)`;
      el.style.background = 'rgba(255,255,255,0.06)';
      el.style.border = '1px dashed rgba(255,255,255,0.4)';
    } else if (l.type === 'censor') {
      el.style.background = l.fillColor || '#000000';
      el.style.display = 'grid';
      el.style.placeItems = 'center';
      el.style.color = '#ffffff';
      el.style.fontFamily = 'var(--font-px)';
      el.style.fontSize = '12px';
    }

    el.addEventListener('pointerdown', (e) => onLayerPointerDown(e, l));
    l.el = el;
    stageLayersEl.appendChild(el);
  }

  function applyLayerStyle(l) {
    if (!l.el) return;
    const el = l.el;
    el.style.left = l.x + 'px';
    el.style.top = l.y + 'px';
    el.style.width = l.w + 'px';
    el.style.height = l.h + 'px';
    el.style.opacity = l.opacity ?? 1;
    el.classList.toggle('hidden-layer', !!l.hidden);
    el.classList.toggle('locked', !!l.locked);

    const sx = l.flipH ? -1 : 1;
    const sy = l.flipV ? -1 : 1;
    el.style.transform = `rotate(${l.rotation || 0}deg) scale(${sx}, ${sy})`;
    el.style.filter = l.glow ? `drop-shadow(0 0 12px ${l.glowColor || '#00ffcc'})` : '';
    el.style.mixBlendMode = l.blendMode || 'normal';

    if (l.type === 'text') {
      const span = el.querySelector('.meme-layer-text-content');
      const displayTxt = l.uppercase ? (l.text || '').toUpperCase() : (l.text || '');
      if (span.contentEditable !== 'true') span.textContent = displayTxt;
      span.style.fontFamily = l.fontFamily || 'Impact, sans-serif';
      span.style.fontSize = (l.fontSize || 42) + 'px';
      span.style.color = l.color || '#ffffff';
      span.style.textAlign = l.align || 'center';
      span.style.justifyContent = l.align === 'left' ? 'flex-start' : (l.align === 'right' ? 'flex-end' : 'center');
      const sw = l.strokeWidth || 0;
      span.style.webkitTextStroke = sw > 0 ? `${sw}px ${l.strokeColor || '#000'}` : '';
      span.style.paintOrder = 'stroke fill';
      span.style.textShadow = l.shadow ? '0 3px 8px rgba(0,0,0,0.85)' : 'none';
      span.style.background = l.bgPill ? (l.bgPillColor || 'rgba(0,0,0,0.82)') : 'transparent';
      span.style.borderRadius = l.bgPill ? '8px' : '0';
      span.style.letterSpacing = (l.letterSpacing || 0) + 'px';
      span.style.lineHeight = String(l.lineHeight || 1.12);
    } else if (l.type === 'speech') {
      const svg = el.querySelector('.speech-svg');
      const path = el.querySelector('.speech-path');
      const span = el.querySelector('.meme-layer-text-content');
      svg.setAttribute('viewBox', `0 0 ${Math.max(20, l.w)} ${Math.max(20, l.h)}`);
      path.setAttribute('d', buildSpeechBubblePath(l.w, l.h, l.tailPos || 'bottom-left'));
      path.setAttribute('fill', l.fillColor || '#ffffff');
      path.setAttribute('stroke', l.strokeColor || '#000000');
      path.setAttribute('stroke-width', '3');
      if (span.contentEditable !== 'true') span.textContent = l.text || '';
      span.style.fontFamily = l.fontFamily || "'Fredoka', sans-serif";
      span.style.fontSize = (l.fontSize || 24) + 'px';
      span.style.color = l.color || '#000000';
      span.style.textAlign = 'center';
    } else if (l.type === 'shape') {
      const svg = el.querySelector('svg');
      const path = el.querySelector('.vec-path');
      svg.setAttribute('viewBox', `0 0 ${Math.max(10, l.w)} ${Math.max(10, l.h)}`);
      path.setAttribute('d', buildShapePath(l));
      const useFill = l.shapeStyle === 'fill' || l.shapeStyle === 'both' || l.shapeType === 'arrow';
      const useStroke = l.shapeStyle === 'stroke' || l.shapeStyle === 'both';
      path.setAttribute('fill', useFill ? (l.fillColor || l.strokeColor || '#fff') : 'none');
      path.setAttribute('stroke', useStroke ? (l.strokeColor || '#fff') : 'none');
      path.setAttribute('stroke-width', String(l.strokeWidth || 4));
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
    } else if (l.type === 'brush') {
      const svg = el.querySelector('svg');
      const path = el.querySelector('.vec-path');
      svg.setAttribute('viewBox', `0 0 ${Math.max(10, l.w)} ${Math.max(10, l.h)}`);
      path.setAttribute('d', pointsToSvgPath(l.points || []));
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', l.color || '#ffffff');
      path.setAttribute('stroke-width', String(l.strokeWidth || 6));
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-linejoin', 'round');
      if (l.isHighlighter) path.setAttribute('stroke-opacity', '0.45');
    } else if (l.type === 'blur') {
      const amt = l.intensity || 14;
      el.style.backdropFilter = `blur(${amt}px)`;
      el.style.webkitBackdropFilter = `blur(${amt}px)`;
    } else if (l.type === 'censor') {
      el.style.background = l.fillColor || '#000000';
      el.textContent = l.label || '';
    }
  }

  function buildSpeechBubblePath(W, H, tailPos) {
    const r = Math.min(18, W * 0.15, H * 0.25);
    const padB = tailPos && tailPos.startsWith('bottom') ? Math.min(24, H * 0.24) : 4;
    const padT = tailPos && tailPos.startsWith('top') ? Math.min(24, H * 0.24) : 4;
    const x0 = 4, x1 = W - 4, y0 = padT, y1 = H - padB;
    let d = `M ${x0 + r} ${y0} `;
    if (tailPos === 'top-left') {
      d += `L ${x0 + W * 0.22} ${y0} L ${x0 + W * 0.15} 2 L ${x0 + W * 0.34} ${y0} `;
    } else if (tailPos === 'top-right') {
      d += `L ${x1 - W * 0.34} ${y0} L ${x1 - W * 0.15} 2 L ${x1 - W * 0.22} ${y0} `;
    }
    d += `L ${x1 - r} ${y0} Q ${x1} ${y0} ${x1} ${y0 + r} L ${x1} ${y1 - r} Q ${x1} ${y1} ${x1 - r} ${y1} `;
    if (tailPos === 'bottom-right') {
      d += `L ${x1 - W * 0.22} ${y1} L ${x1 - W * 0.15} ${H - 2} L ${x1 - W * 0.34} ${y1} `;
    } else if (tailPos === 'bottom-left') {
      d += `L ${x0 + W * 0.34} ${y1} L ${x0 + W * 0.15} ${H - 2} L ${x0 + W * 0.22} ${y1} `;
    }
    d += `L ${x0 + r} ${y1} Q ${x0} ${y1} ${x0} ${y1 - r} L ${x0} ${y0 + r} Q ${x0} ${y0} ${x0 + r} ${y0} Z`;
    return d;
  }

  function buildShapePath(l) {
    const W = Math.max(10, l.w);
    const H = Math.max(10, l.h);
    if (l.shapeType === 'rect') {
      return `M 4 4 H ${W - 4} V ${H - 4} H 4 Z`;
    }
    if (l.shapeType === 'circle') {
      const rx = (W - 8) / 2, ry = (H - 8) / 2;
      return `M ${W / 2 - rx} ${H / 2} a ${rx} ${ry} 0 1 0 ${rx * 2} 0 a ${rx} ${ry} 0 1 0 ${-rx * 2} 0`;
    }
    const sx = l.flipX ? W - 6 : 6;
    const sy = l.flipY ? H - 6 : 6;
    const ex = l.flipX ? 6 : W - 6;
    const ey = l.flipY ? 6 : H - 6;
    if (l.shapeType === 'line') {
      return `M ${sx} ${sy} L ${ex} ${ey}`;
    }
    // Arrow
    const ang = Math.atan2(ey - sy, ex - sx);
    const hl = Math.max(14, (l.strokeWidth || 4) * 3.2);
    const a1x = ex - hl * Math.cos(ang - Math.PI / 6);
    const a1y = ey - hl * Math.sin(ang - Math.PI / 6);
    const a2x = ex - hl * Math.cos(ang + Math.PI / 6);
    const a2y = ey - hl * Math.sin(ang + Math.PI / 6);
    return `M ${sx} ${sy} L ${ex} ${ey} M ${ex} ${ey} L ${a1x} ${a1y} M ${ex} ${ey} L ${a2x} ${a2y}`;
  }

  function pointsToSvgPath(pts) {
    if (!pts.length) return '';
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
    }
    return d;
  }

  // ------------------------------------------------------------------------
  // 7. SELECTION, DRAG, RESIZE, ROTATE & QUICK BAR
  // ------------------------------------------------------------------------
  function getSelected() {
    return state.layers.find((l) => l.id === state.selectedId) || null;
  }

  function setSelected(id) {
    state.selectedId = id;
    updateSelectorBox();
    updateQuickBar();
    updateInspectorUI();
    updateLayersUI();
    if (id) switchInspectorTab('props');
  }

  function updateSelectorBox() {
    const l = getSelected();
    if (!l || l.hidden || state.activeTool !== 'hand') {
      selectorBox.classList.remove('active');
      return;
    }
    selectorBox.classList.add('active');
    selectorBox.style.left = l.x + 'px';
    selectorBox.style.top = l.y + 'px';
    selectorBox.style.width = l.w + 'px';
    selectorBox.style.height = l.h + 'px';
    selectorBox.style.transform = `rotate(${l.rotation || 0}deg)`;
  }

  function removeLayer(id) {
    const idx = state.layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const [removed] = state.layers.splice(idx, 1);
    if (removed.el) removed.el.remove();
    if (state.selectedId === id) state.selectedId = null;
    updateSelectorBox();
    updateQuickBar();
    updateInspectorUI();
    updateLayersUI();
    pushHistory();
  }

  function duplicateLayer(id) {
    const src = state.layers.find((l) => l.id === id);
    if (!src) return;
    const cloneData = JSON.parse(JSON.stringify({ ...src, el: undefined }));
    delete cloneData.id;
    cloneData.x += 18;
    cloneData.y += 18;
    const nl = createLayerBase(cloneData.type, cloneData);
    setSelected(nl.id);
    pushHistory();
    toast('Layer duplicated');
  }

  function bringLayerToFront(id) {
    const idx = state.layers.findIndex((l) => l.id === id);
    if (idx === -1 || idx === state.layers.length - 1) return;
    const [item] = state.layers.splice(idx, 1);
    state.layers.push(item);
    stageLayersEl.appendChild(item.el);
    updateLayersUI();
    pushHistory();
  }

  function moveLayerOrder(id, dir) {
    const idx = state.layers.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const target = idx + dir;
    if (target < 0 || target >= state.layers.length) return;
    const tmp = state.layers[target];
    state.layers[target] = state.layers[idx];
    state.layers[idx] = tmp;
    state.layers.forEach((l) => stageLayersEl.appendChild(l.el));
    updateLayersUI();
    pushHistory();
  }

  // Dragging Layers
  let dragOp = null;

  function onLayerPointerDown(e, l) {
    if (state.activeTool !== 'hand') return;
    if (e.target.isContentEditable) return;
    e.stopPropagation();
    setSelected(l.id);
    if (l.locked) return;
    dragOp = {
      mode: 'move',
      layer: l,
      startX: e.clientX,
      startY: e.clientY,
      origX: l.x,
      origY: l.y
    };
  }

  selectorBox.querySelectorAll('[data-handle]').forEach((h) => {
    h.addEventListener('pointerdown', (e) => {
      const l = getSelected();
      if (!l || l.locked) return;
      e.stopPropagation();
      e.preventDefault();
      const sr = stageFrame.getBoundingClientRect();
      const cx = sr.left + (l.x + l.w / 2) * state.zoom;
      const cy = sr.top + (l.y + l.h / 2) * state.zoom;
      dragOp = {
        mode: h.dataset.handle === 'rot' ? 'rotate' : 'resize',
        handle: h.dataset.handle,
        layer: l,
        startX: e.clientX,
        startY: e.clientY,
        origX: l.x,
        origY: l.y,
        origW: l.w,
        origH: l.h,
        origFont: l.fontSize || 42,
        cx,
        cy
      };
    });
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragOp) return;
    const l = dragOp.layer;
    const dx = (e.clientX - dragOp.startX) / state.zoom;
    const dy = (e.clientY - dragOp.startY) / state.zoom;

    if (dragOp.mode === 'move') {
      let nx = dragOp.origX + dx;
      let ny = dragOp.origY + dy;
      const cx = nx + l.w / 2;
      const cy = ny + l.h / 2;
      const snapX = Math.abs(cx - state.stageW / 2) < 8;
      const snapY = Math.abs(cy - state.stageH / 2) < 8;
      if (snapX) nx = state.stageW / 2 - l.w / 2;
      if (snapY) ny = state.stageH / 2 - l.h / 2;
      snapV.classList.toggle('on', snapX);
      snapH.classList.toggle('on', snapY);
      l.x = Math.round(nx);
      l.y = Math.round(ny);
    } else if (dragOp.mode === 'rotate') {
      const deg = Math.atan2(e.clientY - dragOp.cy, e.clientX - dragOp.cx) * (180 / Math.PI) + 90;
      l.rotation = Math.round(deg);
    } else if (dragOp.mode === 'resize') {
      const h = dragOp.handle;
      let nx = dragOp.origX, ny = dragOp.origY, nw = dragOp.origW, nh = dragOp.origH;
      if (h.includes('e')) nw = Math.max(24, dragOp.origW + dx);
      if (h.includes('s')) nh = Math.max(24, dragOp.origH + dy);
      if (h.includes('w')) { nw = Math.max(24, dragOp.origW - dx); nx = dragOp.origX + (dragOp.origW - nw); }
      if (h.includes('n')) { nh = Math.max(24, dragOp.origH - dy); ny = dragOp.origY + (dragOp.origH - nh); }
      if (l.type === 'sticker') {
        const ratio = dragOp.origW / dragOp.origH;
        nh = Math.max(24, Math.round(nw / ratio));
      }
      if (l.type === 'text' && (h === 'se' || h === 'nw' || h === 'ne' || h === 'sw')) {
        const ratio = nh / Math.max(1, dragOp.origH);
        l.fontSize = Math.max(12, Math.round(dragOp.origFont * ratio));
      }
      l.x = Math.round(nx);
      l.y = Math.round(ny);
      l.w = Math.round(nw);
      l.h = Math.round(nh);
    }
    applyLayerStyle(l);
    updateSelectorBox();
  });

  window.addEventListener('pointerup', () => {
    if (!dragOp) return;
    snapV.classList.remove('on');
    snapH.classList.remove('on');
    dragOp = null;
    pushHistory();
    updateInspectorUI();
  });

  stageViewport.addEventListener('pointerdown', (e) => {
    if (e.target === stageViewport || e.target === stageBgImg || e.target === stageBgVideo || e.target === stageLayersEl) {
      setSelected(null);
    }
  });

  // ------------------------------------------------------------------------
  // 8. CONTEXTUAL QUICK BAR & RIGHT INSPECTOR
  // ------------------------------------------------------------------------
  function updateQuickBar() {
    const bar = $('layerQuickBar');
    const l = getSelected();
    if (!l) {
      bar.classList.remove('visible');
      return;
    }
    bar.classList.add('visible');
    const isText = l.type === 'text' || l.type === 'speech';
    $('qbarTextControls').style.display = isText ? 'flex' : 'none';
    $('qbarObjectControls').style.display = isText ? 'none' : 'flex';
    if (isText) {
      $('qbarFont').value = l.fontFamily || 'Impact, Anton, sans-serif';
      $('qbarSizeVal').textContent = Math.round(l.fontSize || 42);
      $('qbarCaseBtn').classList.toggle('active', !!l.uppercase);
    }
    $('qbarLockBtn').textContent = l.locked ? '🔓' : '🔒';
  }

  function bindQuickBar() {
    $('qbarFont').addEventListener('change', (e) => {
      const l = getSelected();
      if (!l) return;
      l.fontFamily = e.target.value;
      applyLayerStyle(l);
      pushHistory();
      updateInspectorUI();
    });
    $('qbarSizeDown').addEventListener('click', () => {
      const l = getSelected();
      if (!l) return;
      l.fontSize = Math.max(12, (l.fontSize || 42) - 4);
      applyLayerStyle(l);
      updateQuickBar();
      updateInspectorUI();
      pushHistory();
    });
    $('qbarSizeUp').addEventListener('click', () => {
      const l = getSelected();
      if (!l) return;
      l.fontSize = Math.min(180, (l.fontSize || 42) + 4);
      applyLayerStyle(l);
      updateQuickBar();
      updateInspectorUI();
      pushHistory();
    });
    $('qbarColors').querySelectorAll('[data-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const l = getSelected();
        if (!l) return;
        l.color = btn.dataset.color;
        applyLayerStyle(l);
        updateInspectorUI();
        pushHistory();
      });
    });
    $('layerQuickBar').querySelectorAll('[data-tpreset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const l = getSelected();
        if (!l || l.type !== 'text') return;
        const p = btn.dataset.tpreset;
        if (p === 'classic') {
          Object.assign(l, { fontFamily: 'Impact, Anton, sans-serif', color: '#ffffff', strokeColor: '#000000', strokeWidth: 4, bgPill: false, glow: false });
        } else if (p === 'comic') {
          Object.assign(l, { fontFamily: "'Bangers', cursive", color: '#ffd700', strokeColor: '#000000', strokeWidth: 4, bgPill: false, glow: false });
        } else if (p === 'pixel') {
          Object.assign(l, { fontFamily: "'JetBrains Mono', monospace", color: '#ffffff', strokeColor: '#000000', strokeWidth: 3, bgPill: true, bgPillColor: '#000000', glow: false });
        } else if (p === 'box') {
          Object.assign(l, { fontFamily: "'JetBrains Mono', monospace", color: '#ffffff', strokeWidth: 0, bgPill: true, bgPillColor: 'rgba(0,0,0,0.88)', glow: false });
        }
        applyLayerStyle(l);
        updateQuickBar();
        updateInspectorUI();
        pushHistory();
      });
    });
    $('qbarCaseBtn').addEventListener('click', () => {
      const l = getSelected();
      if (!l || l.type !== 'text') return;
      l.uppercase = !l.uppercase;
      applyLayerStyle(l);
      updateQuickBar();
      pushHistory();
    });
    $('qbarAlignBtn').addEventListener('click', () => {
      const l = getSelected();
      if (!l || l.type !== 'text') return;
      const order = ['center', 'left', 'right'];
      l.align = order[(order.indexOf(l.align || 'center') + 1) % 3];
      applyLayerStyle(l);
      pushHistory();
    });
    $('qbarFlipHBtn').addEventListener('click', () => {
      const l = getSelected();
      if (!l) return;
      l.flipH = !l.flipH;
      applyLayerStyle(l);
      pushHistory();
    });
    $('qbarFlipVBtn').addEventListener('click', () => {
      const l = getSelected();
      if (!l) return;
      l.flipV = !l.flipV;
      applyLayerStyle(l);
      pushHistory();
    });
    $('qbarGlowBtn').addEventListener('click', () => {
      const l = getSelected();
      if (!l) return;
      l.glow = !l.glow;
      applyLayerStyle(l);
      pushHistory();
    });
    $('qbarDupBtn').addEventListener('click', () => { const l = getSelected(); if (l) duplicateLayer(l.id); });
    $('qbarFrontBtn').addEventListener('click', () => { const l = getSelected(); if (l) bringLayerToFront(l.id); });
    $('qbarLockBtn').addEventListener('click', () => {
      const l = getSelected();
      if (!l) return;
      l.locked = !l.locked;
      applyLayerStyle(l);
      updateQuickBar();
      updateLayersUI();
    });
    $('qbarDelBtn').addEventListener('click', () => { const l = getSelected(); if (l) removeLayer(l.id); });
    $('qbarDeselectBtn').addEventListener('click', () => setSelected(null));
  }

  function switchInspectorTab(tabName) {
    document.querySelectorAll('.insp-tab').forEach((b) => {
      const on = b.dataset.itab === tabName;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('inspPropsPane').classList.toggle('active', tabName === 'props');
    $('inspColorPane').classList.toggle('active', tabName === 'color');
    $('inspLayersPane').classList.toggle('active', tabName === 'layers');
  }

  function updateInspectorUI() {
    const l = getSelected();
    const empty = $('inspEmptyState');
    const mount = $('inspControlsMount');
    if (!l) {
      empty.style.display = 'block';
      mount.style.display = 'none';
      mount.replaceChildren();
      return;
    }
    empty.style.display = 'none';
    mount.style.display = 'flex';

    let html = `<div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="px" style="font-size:11px;">${escapeHtml(l.type.toUpperCase())} #${l.id}</span>
      <div style="display:flex;gap:4px;">
        <button type="button" class="px-btn-sm" id="inspUpBtn" title="Bring Forward">⬆</button>
        <button type="button" class="px-btn-sm" id="inspDownBtn" title="Send Backward">⬇</button>
        <button type="button" class="px-btn-sm" id="inspCenterBtn">CENTER</button>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;" id="inspAlignRow">
      <button type="button" class="chip-btn" data-align="left" title="Align Left">⬅</button>
      <button type="button" class="chip-btn" data-align="cx" title="Center Horizontal">↔</button>
      <button type="button" class="chip-btn" data-align="right" title="Align Right">➡</button>
      <button type="button" class="chip-btn" data-align="top" title="Align Top">⬆</button>
      <button type="button" class="chip-btn" data-align="cy" title="Center Vertical">↕</button>
      <button type="button" class="chip-btn" data-align="bottom" title="Align Bottom">⬇</button>
    </div>`;

    if (l.type === 'text' || l.type === 'speech') {
      html += `
        <div class="field-row">
          <label class="field-head" for="inspTextArea">TEXT CONTENT</label>
          <textarea class="studio-textarea" id="inspTextArea">${escapeHtml(l.text || '')}</textarea>
        </div>
        <div class="field-row">
          <div class="field-head"><label for="inspFontSize">SIZE</label><span class="field-val">${Math.round(l.fontSize || 42)}px</span></div>
          <input type="range" class="studio-range" id="inspFontSize" min="12" max="160" value="${Math.round(l.fontSize || 42)}">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <label class="field-row"><span class="field-head">FILL</span><input type="color" id="inspFillCol" value="${l.color || '#ffffff'}" style="width:100%;height:32px;border:1px solid var(--line-strong);"></label>
          <label class="field-row"><span class="field-head">STROKE</span><input type="color" id="inspStrokeCol" value="${l.strokeColor || '#000000'}" style="width:100%;height:32px;border:1px solid var(--line-strong);"></label>
        </div>`;
      if (l.type === 'text') {
        html += `
        <div class="field-row">
          <div class="field-head"><label for="inspStrokeW">OUTLINE WIDTH</label><span class="field-val">${l.strokeWidth || 0}px</span></div>
          <input type="range" class="studio-range" id="inspStrokeW" min="0" max="14" value="${l.strokeWidth || 0}">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div class="field-row">
            <div class="field-head"><label for="inspLetterSp">SPACING</label><span class="field-val">${l.letterSpacing || 0}px</span></div>
            <input type="range" class="studio-range" id="inspLetterSp" min="-2" max="14" value="${l.letterSpacing || 0}">
          </div>
          <div class="field-row">
            <div class="field-head"><label for="inspLineH">LEADING</label><span class="field-val">${(l.lineHeight || 1.12).toFixed(2)}</span></div>
            <input type="range" class="studio-range" id="inspLineH" min="0.85" max="1.6" step="0.05" value="${l.lineHeight || 1.12}">
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="chip-btn ${l.bgPill ? 'active' : ''}" id="inspPillBtn">Box BG</button>
          <button type="button" class="chip-btn ${l.shadow ? 'active' : ''}" id="inspShadowBtn">Shadow</button>
          <button type="button" class="chip-btn ${l.glow ? 'active' : ''}" id="inspGlowBtn">Glow</button>
        </div>`;
      } else {
        html += `
        <div class="field-row">
          <span class="field-head">TAIL POSITION</span>
          <select class="studio-select" id="inspTailPos">
            <option value="bottom-left" ${l.tailPos === 'bottom-left' ? 'selected' : ''}>Bottom Left</option>
            <option value="bottom-right" ${l.tailPos === 'bottom-right' ? 'selected' : ''}>Bottom Right</option>
            <option value="top-left" ${l.tailPos === 'top-left' ? 'selected' : ''}>Top Left</option>
            <option value="top-right" ${l.tailPos === 'top-right' ? 'selected' : ''}>Top Right</option>
            <option value="none" ${l.tailPos === 'none' ? 'selected' : ''}>No Tail</option>
          </select>
        </div>`;
      }
    }

    if (l.type === 'blur') {
      html += `<div class="field-row">
        <div class="field-head"><label for="inspBlurAmt">BLUR INTENSITY</label><span class="field-val">${l.intensity || 14}px</span></div>
        <input type="range" class="studio-range" id="inspBlurAmt" min="4" max="40" value="${l.intensity || 14}">
      </div>`;
    }

    if (l.type === 'censor') {
      html += `<div class="field-row">
        <label class="field-head" for="inspCensorTxt">CENSOR LABEL</label>
        <input type="text" class="studio-input" id="inspCensorTxt" value="${escapeHtml(l.label || '')}" placeholder="e.g. REDACTED">
      </div>`;
    }

    html += `
      <div class="field-row">
        <div class="field-head"><label for="inspOpacity">OPACITY</label><span class="field-val">${Math.round((l.opacity ?? 1) * 100)}%</span></div>
        <input type="range" class="studio-range" id="inspOpacity" min="10" max="100" value="${Math.round((l.opacity ?? 1) * 100)}">
      </div>
      <div class="field-row">
        <div class="field-head"><label for="inspRotation">ROTATION</label><span class="field-val">${Math.round(l.rotation || 0)}°</span></div>
        <input type="range" class="studio-range" id="inspRotation" min="-180" max="180" value="${Math.round(l.rotation || 0)}">
      </div>
      <div class="field-row">
        <label class="field-head" for="inspBlendMode">BLEND MODE</label>
        <select class="studio-select" id="inspBlendMode">
          ${['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'difference'].map(bm =>
            `<option value="${bm}" ${(l.blendMode || 'normal') === bm ? 'selected' : ''}>${bm.toUpperCase()}</option>`
          ).join('')}
        </select>
      </div>
      <div class="field-row">
        <label class="field-head" for="inspLayerAnim">LAYER LOOP ANIMATION</label>
        <select class="studio-select" id="inspLayerAnim">
          ${ANIM_EFFECTS.filter(a => a.scope === 'both' || a.scope === 'layer').map(a =>
            `<option value="${a.id}" ${l.animEffect === a.id ? 'selected' : ''}>${a.icon} ${a.name}</option>`
          ).join('')}
        </select>
      </div>
      <div style="display:flex;gap:6px;">
        <button type="button" class="cmd-btn" id="inspDupBtn" style="flex:1;">⧉ Duplicate</button>
        <button type="button" class="cmd-btn" id="inspDelBtn" style="flex:1;color:var(--studio-danger);">🗑️ Delete</button>
      </div>`;

    mount.innerHTML = html;
    initAllSliders(mount);

    $('inspCenterBtn').onclick = () => {
      l.x = Math.round((state.stageW - l.w) / 2);
      l.y = Math.round((state.stageH - l.h) / 2);
      applyLayerStyle(l);
      updateSelectorBox();
      pushHistory();
    };
    $('inspUpBtn').onclick = () => moveLayerOrder(l.id, 1);
    $('inspDownBtn').onclick = () => moveLayerOrder(l.id, -1);
    $('inspAlignRow').querySelectorAll('[data-align]').forEach((b) => {
      b.onclick = () => {
        const a = b.dataset.align;
        if (a === 'left') l.x = 12;
        else if (a === 'cx') l.x = Math.round((state.stageW - l.w) / 2);
        else if (a === 'right') l.x = Math.max(0, state.stageW - l.w - 12);
        else if (a === 'top') l.y = 12;
        else if (a === 'cy') l.y = Math.round((state.stageH - l.h) / 2);
        else if (a === 'bottom') l.y = Math.max(0, state.stageH - l.h - 12);
        applyLayerStyle(l); updateSelectorBox(); pushHistory();
      };
    });
    if ($('inspLetterSp')) {
      $('inspLetterSp').oninput = (e) => {
        l.letterSpacing = Number(e.target.value);
        e.target.previousElementSibling.querySelector('.field-val').textContent = l.letterSpacing + 'px';
        applyLayerStyle(l);
      };
      $('inspLetterSp').onchange = () => pushHistory();
    }
    if ($('inspLineH')) {
      $('inspLineH').oninput = (e) => {
        l.lineHeight = Number(e.target.value);
        e.target.previousElementSibling.querySelector('.field-val').textContent = l.lineHeight.toFixed(2);
        applyLayerStyle(l);
      };
      $('inspLineH').onchange = () => pushHistory();
    }
    if ($('inspTextArea')) {
      $('inspTextArea').oninput = (e) => {
        l.text = e.target.value;
        applyLayerStyle(l);
      };
      $('inspTextArea').onchange = () => pushHistory();
    }
    if ($('inspFontSize')) {
      $('inspFontSize').oninput = (e) => {
        l.fontSize = Number(e.target.value);
        e.target.previousElementSibling.querySelector('.field-val').textContent = l.fontSize + 'px';
        applyLayerStyle(l);
        updateQuickBar();
      };
      $('inspFontSize').onchange = () => pushHistory();
    }
    if ($('inspFillCol')) {
      $('inspFillCol').oninput = (e) => {
        if (l.type === 'speech') l.color = e.target.value;
        else l.color = e.target.value;
        applyLayerStyle(l);
      };
      $('inspFillCol').onchange = () => pushHistory();
    }
    if ($('inspStrokeCol')) {
      $('inspStrokeCol').oninput = (e) => { l.strokeColor = e.target.value; applyLayerStyle(l); };
      $('inspStrokeCol').onchange = () => pushHistory();
    }
    if ($('inspStrokeW')) {
      $('inspStrokeW').oninput = (e) => {
        l.strokeWidth = Number(e.target.value);
        e.target.previousElementSibling.querySelector('.field-val').textContent = l.strokeWidth + 'px';
        applyLayerStyle(l);
      };
      $('inspStrokeW').onchange = () => pushHistory();
    }
    if ($('inspPillBtn')) $('inspPillBtn').onclick = () => { l.bgPill = !l.bgPill; applyLayerStyle(l); updateInspectorUI(); pushHistory(); };
    if ($('inspShadowBtn')) $('inspShadowBtn').onclick = () => { l.shadow = !l.shadow; applyLayerStyle(l); updateInspectorUI(); pushHistory(); };
    if ($('inspGlowBtn')) $('inspGlowBtn').onclick = () => { l.glow = !l.glow; applyLayerStyle(l); updateInspectorUI(); pushHistory(); };
    if ($('inspTailPos')) $('inspTailPos').onchange = (e) => { l.tailPos = e.target.value; applyLayerStyle(l); pushHistory(); };
    if ($('inspBlurAmt')) {
      $('inspBlurAmt').oninput = (e) => {
        l.intensity = Number(e.target.value);
        e.target.previousElementSibling.querySelector('.field-val').textContent = l.intensity + 'px';
        applyLayerStyle(l);
      };
    }
    if ($('inspCensorTxt')) {
      $('inspCensorTxt').oninput = (e) => { l.label = e.target.value; applyLayerStyle(l); };
    }
    $('inspOpacity').oninput = (e) => {
      l.opacity = Number(e.target.value) / 100;
      e.target.previousElementSibling.querySelector('.field-val').textContent = e.target.value + '%';
      applyLayerStyle(l);
    };
    $('inspOpacity').onchange = () => pushHistory();
    $('inspRotation').oninput = (e) => {
      l.rotation = Number(e.target.value);
      e.target.previousElementSibling.querySelector('.field-val').textContent = l.rotation + '°';
      applyLayerStyle(l);
      updateSelectorBox();
    };
    $('inspRotation').onchange = () => pushHistory();
    $('inspBlendMode').onchange = (e) => {
      l.blendMode = e.target.value;
      applyLayerStyle(l);
      pushHistory();
    };
    $('inspLayerAnim').onchange = (e) => {
      l.animEffect = e.target.value;
      pushHistory();
      toast('Layer animation: ' + l.animEffect);
    };
    $('inspDupBtn').onclick = () => duplicateLayer(l.id);
    $('inspDelBtn').onclick = () => removeLayer(l.id);
  }

  function updateLayersUI() {
    const count = state.layers.length;
    $('railLayersBadge').textContent = count;
    $('inspLayersCount').textContent = count;

    const renderList = (container) => {
      if (!container) return;
      if (!count) {
        container.innerHTML = '<div style="font-family:var(--font-mono);font-size:11px;color:var(--mute);padding:12px;text-align:center;border:1px dashed var(--line);">No layers yet</div>';
        return;
      }
      container.replaceChildren();
      state.layers.toReversed().forEach((l) => {
        const row = document.createElement('div');
        row.className = 'layer-row' + (l.id === state.selectedId ? ' active' : '');
        const label = l.text ? l.text.slice(0, 22) : (l.label || l.type.toUpperCase());
        row.innerHTML = `
          <span class="layer-name">${escapeHtml(label)}</span>
          <button type="button" class="layer-mini-btn" data-act="up" title="Move Up">↑</button>
          <button type="button" class="layer-mini-btn" data-act="down" title="Move Down">↓</button>
          <button type="button" class="layer-mini-btn" data-act="vis" title="Toggle Visibility">${l.hidden ? '🙈' : '👁'}</button>
          <button type="button" class="layer-mini-btn" data-act="del" title="Delete">✕</button>`;
        row.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-act]');
          if (!btn) { setSelected(l.id); return; }
          e.stopPropagation();
          const act = btn.dataset.act;
          if (act === 'up') moveLayerOrder(l.id, 1);
          else if (act === 'down') moveLayerOrder(l.id, -1);
          else if (act === 'vis') { l.hidden = !l.hidden; applyLayerStyle(l); updateLayersUI(); updateSelectorBox(); }
          else if (act === 'del') removeLayer(l.id);
        });
        container.appendChild(row);
      });
    };

    renderList($('inspLayersList'));
    renderList($('drawerLayersList'));
  }

  // ------------------------------------------------------------------------
  // 9. HSV COLOR STUDIO & DRAWING ENGINE
  // ------------------------------------------------------------------------
  function hsvToRgb(h, s, v) {
    s /= 100; v /= 100;
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }

  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h = Math.round(h * 60);
      if (h < 0) h += 360;
    }
    const s = max === 0 ? 0 : Math.round((d / max) * 100);
    const v = Math.round(max * 100);
    return { h, s, v };
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function drawHsvBox() {
    const cvs = $('hsvCanvas');
    const ctx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;
    const [hr, hg, hb] = hsvToRgb(hsv.h, 100, 100);
    ctx.fillStyle = `rgb(${hr},${hg},${hb})`;
    ctx.fillRect(0, 0, W, H);
    const whiteGrad = ctx.createLinearGradient(0, 0, W, 0);
    whiteGrad.addColorStop(0, '#fff');
    whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(0, 0, W, H);
    const blackGrad = ctx.createLinearGradient(0, 0, 0, H);
    blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
    blackGrad.addColorStop(1, '#000');
    ctx.fillStyle = blackGrad;
    ctx.fillRect(0, 0, W, H);
  }

  function syncColorUI() {
    const [r, g, b] = hsvToRgb(hsv.h, hsv.s, hsv.v);
    const hex = rgbToHex(r, g, b);
    state.brushColor = hex;
    $('hexChip').style.background = hex;
    $('hexInput').value = hex;
    $('inpH').value = hsv.h;
    $('inpS').value = hsv.s;
    $('inpV').value = hsv.v;
    $('inpR').value = r;
    $('inpG').value = g;
    $('inpB').value = b;
    $('hsvHandle').style.left = hsv.s + '%';
    $('hsvHandle').style.top = (100 - hsv.v) + '%';
    $('hueThumb').style.left = (hsv.h / 360 * 100) + '%';
    drawHsvBox();
  }

  function setBrushHex(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return;
    const n = parseInt(m[1], 16);
    hsv = rgbToHsv((n >> 16) & 255, (n >> 8) & 255, n & 255);
    syncColorUI();
  }

  function renderPalette() {
    const grid = $('paletteGrid');
    grid.replaceChildren();
    (PALETTES[currentPalette] || PALETTES.moow).forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pal-swatch';
      btn.style.background = c;
      btn.title = c;
      btn.onclick = () => setBrushHex(c);
      grid.appendChild(btn);
    });
  }

  function setupColorStudio() {
    syncColorUI();
    renderPalette();

    const svBox = $('hsvBox');
    let svDrag = false;
    const updateSv = (e) => {
      const r = svBox.getBoundingClientRect();
      hsv.s = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 100);
      hsv.v = Math.round((1 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))) * 100);
      syncColorUI();
    };
    svBox.addEventListener('pointerdown', (e) => { svDrag = true; updateSv(e); });
    window.addEventListener('pointermove', (e) => { if (svDrag) updateSv(e); });
    window.addEventListener('pointerup', () => { svDrag = false; });

    const hueBar = $('hueBar');
    let hueDrag = false;
    const updateHue = (e) => {
      const r = hueBar.getBoundingClientRect();
      hsv.h = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 360);
      syncColorUI();
    };
    hueBar.addEventListener('pointerdown', (e) => { hueDrag = true; updateHue(e); });
    window.addEventListener('pointermove', (e) => { if (hueDrag) updateHue(e); });
    window.addEventListener('pointerup', () => { hueDrag = false; });

    $('hexInput').addEventListener('change', (e) => setBrushHex(e.target.value));
    $('hexCopyBtn').addEventListener('click', () => {
      navigator.clipboard?.writeText(state.brushColor);
      toast('Copied ' + state.brushColor);
    });
    ['inpH', 'inpS', 'inpV'].forEach((id) => {
      $(id).addEventListener('change', () => {
        hsv.h = Math.max(0, Math.min(360, Number($('inpH').value) || 0));
        hsv.s = Math.max(0, Math.min(100, Number($('inpS').value) || 0));
        hsv.v = Math.max(0, Math.min(100, Number($('inpV').value) || 0));
        syncColorUI();
      });
    });
    ['inpR', 'inpG', 'inpB'].forEach((id) => {
      $(id).addEventListener('change', () => {
        const r = Math.max(0, Math.min(255, Number($('inpR').value) || 0));
        const g = Math.max(0, Math.min(255, Number($('inpG').value) || 0));
        const b = Math.max(0, Math.min(255, Number($('inpB').value) || 0));
        hsv = rgbToHsv(r, g, b);
        syncColorUI();
      });
    });
    $('paletteSelect').addEventListener('change', (e) => {
      currentPalette = e.target.value;
      renderPalette();
    });
    $('brushSizeSlider').addEventListener('input', (e) => {
      state.brushSize = Number(e.target.value);
      $('brushSizeVal').textContent = state.brushSize + ' px';
    });
    $('shapeStyleBtns').querySelectorAll('[data-sstyle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('shapeStyleBtns').querySelectorAll('[data-sstyle]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.shapeStyle = btn.dataset.sstyle;
      });
    });
  }

  // Drawing Tool Strip
  function setActiveTool(tool) {
    state.activeTool = tool;
    $('toolStrip').querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
    stageDrawCanvas.classList.toggle('drawing-active', tool !== 'hand');
    $('statusToolLabel').textContent = 'TOOL: ' + tool.toUpperCase();
    updateSelectorBox();
    if (['brush', 'highlighter', 'arrow', 'line', 'rect', 'circle', 'bucket'].includes(tool)) {
      switchInspectorTab('color');
    }
  }

  function setupDrawCanvas() {
    const ctx = stageDrawCanvas.getContext('2d');
    let drawing = false, sx = 0, sy = 0, pts = [];

    const posOf = (e) => {
      const r = stageFrame.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(state.stageW, (e.clientX - r.left) / state.zoom)),
        y: Math.max(0, Math.min(state.stageH, (e.clientY - r.top) / state.zoom))
      };
    };

    stageDrawCanvas.addEventListener('pointerdown', (e) => {
      if (state.activeTool === 'hand') return;
      e.preventDefault();
      syncOverlayCanvasSizes();
      const p = posOf(e);
      sx = p.x; sy = p.y;

      const tool = state.activeTool;
      if (tool === 'text') {
        const l = createTextLayer({ x: Math.max(8, p.x - 120), y: Math.max(8, p.y - 24), w: 260, h: 70, text: 'YOUR TEXT', color: state.brushColor });
        setSelected(l.id); setActiveTool('hand'); pushHistory(); return;
      }
      if (tool === 'bubble') {
        const l = createSpeechLayer({ x: Math.max(8, p.x - 110), y: Math.max(8, p.y - 45) });
        setSelected(l.id); setActiveTool('hand'); pushHistory(); return;
      }
      if (tool === 'laser') {
        const l = createLaserLayer({ x: p.x - 38, y: p.y - 38 });
        setSelected(l.id); pushHistory(); toast('Laser flare placed!'); return;
      }
      if (tool === 'burst') {
        const l = createStampLayer('100x');
        if (l) { l.x = Math.round(p.x - l.w / 2); l.y = Math.round(p.y - l.h / 2); applyLayerStyle(l); setSelected(l.id); pushHistory(); }
        setActiveTool('hand'); return;
      }
      if (tool === 'eraser') {
        for (let i = state.layers.length - 1; i >= 0; i--) {
          const l = state.layers[i];
          if (p.x >= l.x && p.x <= l.x + l.w && p.y >= l.y && p.y <= l.y + l.h) {
            removeLayer(l.id); toast('Layer erased'); return;
          }
        }
        return;
      }
      if (tool === 'bucket') {
        state.bgColor = state.brushColor;
        stageBgLayer.style.backgroundColor = state.bgColor;
        pushHistory(); toast('Background tone: ' + state.brushColor); return;
      }
      if (tool === 'dropper') {
        if (window.EyeDropper) {
          new window.EyeDropper().open().then((res) => { if (res?.sRGBHex) { setBrushHex(res.sRGBHex); toast('Picked ' + res.sRGBHex); } }).catch(() => {});
        } else {
          renderCompositeCanvas(state.stageW).then((cvs) => {
            const px = cvs.getContext('2d').getImageData(Math.min(cvs.width - 1, Math.floor(p.x)), Math.min(cvs.height - 1, Math.floor(p.y)), 1, 1).data;
            const hex = rgbToHex(px[0], px[1], px[2]);
            setBrushHex(hex); toast('Picked ' + hex);
          });
        }
        return;
      }

      drawing = true;
      pts = [p];
    });

    window.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = posOf(e);
      ctx.clearRect(0, 0, stageDrawCanvas.width, stageDrawCanvas.height);
      const tool = state.activeTool;

      if (tool === 'brush' || tool === 'highlighter') {
        pts.push(p);
        ctx.save();
        if (tool === 'highlighter') ctx.globalAlpha = 0.45;
        ctx.strokeStyle = state.brushColor;
        ctx.lineWidth = tool === 'highlighter' ? Math.max(16, state.brushSize * 2.5) : state.brushSize;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
        ctx.restore();
      } else if (tool === 'rect' || tool === 'circle' || tool === 'blur' || tool === 'censor') {
        const rx = Math.min(sx, p.x), ry = Math.min(sy, p.y), rw = Math.abs(p.x - sx), rh = Math.abs(p.y - sy);
        ctx.strokeStyle = tool === 'blur' || tool === 'censor' ? '#10b981' : state.brushColor;
        ctx.lineWidth = state.brushSize;
        if (tool === 'circle') {
          ctx.beginPath();
          ctx.ellipse(rx + rw / 2, ry + rh / 2, Math.max(1, rw / 2), Math.max(1, rh / 2), 0, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeRect(rx, ry, rw, rh);
        }
      } else if (tool === 'line' || tool === 'arrow') {
        ctx.strokeStyle = state.brushColor;
        ctx.lineWidth = state.brushSize;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, sy); ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (!drawing) return;
      drawing = false;
      ctx.clearRect(0, 0, stageDrawCanvas.width, stageDrawCanvas.height);
      const p = posOf(e);
      const tool = state.activeTool;

      if ((tool === 'brush' || tool === 'highlighter') && pts.length >= 2) {
        const sw = tool === 'highlighter' ? Math.max(16, state.brushSize * 2.5) : state.brushSize;
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        pts.forEach((pt) => { minX = Math.min(minX, pt.x); minY = Math.min(minY, pt.y); maxX = Math.max(maxX, pt.x); maxY = Math.max(maxY, pt.y); });
        const pad = sw + 4;
        minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
        const w = Math.max(16, maxX + pad - minX), h = Math.max(16, maxY + pad - minY);
        const rel = pts.map((pt) => ({ x: pt.x - minX, y: pt.y - minY }));
        const l = createBrushLayer({ x: minX, y: minY, w, h, color: state.brushColor, strokeWidth: sw, isHighlighter: tool === 'highlighter', points: rel });
        setSelected(l.id); pushHistory();
      } else {
        const rx = Math.min(sx, p.x), ry = Math.min(sy, p.y);
        const rw = Math.max(20, Math.abs(p.x - sx)), rh = Math.max(20, Math.abs(p.y - sy));
        if (Math.hypot(p.x - sx, p.y - sy) >= 12) {
          if (tool === 'blur') {
            const l = createBlurLayer({ x: rx, y: ry, w: rw, h: rh });
            setSelected(l.id); setActiveTool('hand'); pushHistory();
          } else if (tool === 'censor') {
            const l = createCensorLayer({ x: rx, y: ry, w: rw, h: rh });
            setSelected(l.id); setActiveTool('hand'); pushHistory();
          } else if (['rect', 'circle', 'line', 'arrow'].includes(tool)) {
            const l = createShapeLayer({
              shapeType: tool, x: rx, y: ry, w: rw, h: rh,
              flipX: p.x < sx, flipY: p.y < sy,
              strokeColor: state.brushColor, fillColor: state.brushColor,
              strokeWidth: state.brushSize, shapeStyle: state.shapeStyle
            });
            setSelected(l.id); pushHistory();
          }
        }
      }
      pts = [];
    });
  }

  // ------------------------------------------------------------------------
  // 10. FILTERS, VISUAL OVERLAYS, FRAMES & WATERMARKS
  // ------------------------------------------------------------------------
  function updateSvgFilterNodes(f) {
    const t = (f.temp || 0) / 100;
    $('moowTemperatureMatrix').setAttribute('values',
      `${(1 + t * 0.25).toFixed(3)} 0 0 0 0  0 1 0 0 0  0 0 ${(1 - t * 0.25).toFixed(3)} 0 0  0 0 0 1 0`);
    const fade = (f.fade || 0) / 100;
    const slope = (1 - fade * 0.35).toFixed(3);
    const inter = (fade * 0.16).toFixed(3);
    ['moowFadeR', 'moowFadeG', 'moowFadeB'].forEach((id) => {
      $(id).setAttribute('slope', slope);
      $(id).setAttribute('intercept', inter);
    });
    const sh = (f.sharpen || 0) / 100 * 1.4;
    $('moowSharpenMatrix').setAttribute('kernelMatrix', `0 ${(-sh).toFixed(2)} 0  ${(-sh).toFixed(2)} ${(1 + 4 * sh).toFixed(2)} ${(-sh).toFixed(2)}  0 ${(-sh).toFixed(2)} 0`);
    const ch = f.chromatic || 0;
    $('moowChromaticR').setAttribute('dx', ch);
    $('moowChromaticB').setAttribute('dx', -ch);
  }

  function buildFilterString(f) {
    const parts = [];
    if (f.brightness !== 100) parts.push(`brightness(${f.brightness}%)`);
    if (f.contrast !== 100) parts.push(`contrast(${f.contrast}%)`);
    if (f.saturate !== 100) parts.push(`saturate(${f.saturate}%)`);
    if (f.hue) parts.push(`hue-rotate(${f.hue}deg)`);
    if (f.sepia) parts.push(`sepia(${f.sepia}%)`);
    if (f.grayscale) parts.push(`grayscale(${f.grayscale}%)`);
    if (f.invert) parts.push(`invert(${f.invert}%)`);
    if (f.temp) parts.push('url(#moowTemperature)');
    if (f.fade) parts.push('url(#moowFade)');
    if (f.sharpen) parts.push('url(#moowSharpen)');
    if (f.chromatic) parts.push('url(#moowChromatic)');
    return parts.length ? parts.join(' ') : 'none';
  }

  function applyFiltersToStage() {
    updateSvgFilterNodes(state.filters);
    const fStr = buildFilterString(state.filters);
    stageBgImg.style.filter = fStr;
    if (stageBgVideo) stageBgVideo.style.filter = fStr;
    renderFxCanvas();
  }

  function drawOverlayToCtx(ctx, W, H, scale, overlayName) {
    if (!overlayName || overlayName === 'none') return;
    ctx.save();
    if (overlayName === 'candles') {
      const bars = 12;
      for (let i = 0; i < bars; i++) {
        const bw = W / (bars * 1.8);
        const bx = (i + 0.4) * (W / bars);
        const bh = H * (0.14 + ((i * 37) % 45) / 100);
        const by = H - bh - H * 0.05;
        ctx.fillStyle = 'rgba(16, 185, 129, 0.36)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillRect(bx + bw / 2 - 1.5 * scale, by - 14 * scale, 3 * scale, bh + 20 * scale);
      }
    } else if (overlayName === 'speedlines') {
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2.5 * scale;
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(W / 2 + Math.cos(a) * W * 0.25, H / 2 + Math.sin(a) * H * 0.25);
        ctx.lineTo(W / 2 + Math.cos(a) * W * 0.75, H / 2 + Math.sin(a) * H * 0.75);
        ctx.stroke();
      }
    } else if (overlayName === 'matrix') {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
      ctx.font = `bold ${Math.round(14 * scale)}px monospace`;
      for (let x = 10; x < W; x += 26 * scale) {
        for (let y = 18; y < H; y += 28 * scale) {
          if ((x + y) % 3 === 0) ctx.fillText(((x + y) % 2).toString(), x, y);
        }
      }
    } else if (overlayName === 'vhs') {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (let y = 0; y < H; y += 4 * scale) ctx.fillRect(0, y, W, 1.5 * scale);
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(16 * scale)}px monospace`;
      ctx.fillText('▶ PLAY  00:28:10:26', 18 * scale, 32 * scale);
    } else if (overlayName === 'sniper') {
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.75)';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.min(W, H) * 0.36, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
    } else if (overlayName === 'lightning') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.moveTo(W * 0.2, 0); ctx.lineTo(W * 0.28, H * 0.25); ctx.lineTo(W * 0.18, H * 0.42); ctx.lineTo(W * 0.32, H * 0.65);
      ctx.moveTo(W * 0.8, 0); ctx.lineTo(W * 0.72, H * 0.28); ctx.lineTo(W * 0.82, H * 0.46); ctx.lineTo(W * 0.66, H * 0.72);
      ctx.stroke();
    } else if (overlayName === 'halftone_pop') {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let x = 0; x < W; x += 14 * scale) {
        for (let y = 0; y < H; y += 14 * scale) {
          ctx.beginPath(); ctx.arc(x, y, 2.2 * scale, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawFrameToCtx(ctx, W, H, scale, frameName) {
    if (!frameName || frameName === 'none') return;
    ctx.save();
    const b = Math.round(16 * scale);
    if (frameName === 'matte') {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = b * 1.4; ctx.strokeRect(0, 0, W, H);
    } else if (frameName === 'polaroid') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, b); ctx.fillRect(0, 0, b, H); ctx.fillRect(W - b, 0, b, H); ctx.fillRect(0, H - b * 3.4, W, b * 3.4);
      ctx.fillStyle = '#000000'; ctx.font = `bold ${Math.round(15 * scale)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center'; ctx.fillText('$MOOW // ALGORAND', W / 2, H - b * 1.3);
    } else if (frameName === 'comic') {
      ctx.strokeStyle = '#000000'; ctx.lineWidth = b * 1.2; ctx.strokeRect(b * 0.5, b * 0.5, W - b, H - b);
      ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 4 * scale; ctx.strokeRect(b * 1.2, b * 1.2, W - b * 2.4, H - b * 2.4);
    } else if (frameName === 'gold') {
      ctx.strokeStyle = '#ffd700'; ctx.lineWidth = b; ctx.strokeRect(b * 0.5, b * 0.5, W - b, H - b);
    } else if (frameName === 'matrix_border') {
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 4 * scale; ctx.strokeRect(8 * scale, 8 * scale, W - 16 * scale, H - 16 * scale);
    } else if (frameName === 'vintage_film') {
      ctx.fillStyle = '#111111';
      ctx.fillRect(0, 0, b * 1.5, H); ctx.fillRect(W - b * 1.5, 0, b * 1.5, H);
      ctx.fillStyle = '#ffffff';
      for (let y = 12 * scale; y < H; y += 28 * scale) {
        ctx.fillRect(4 * scale, y, b * 0.8, 14 * scale);
        ctx.fillRect(W - b * 1.2, y, b * 0.8, 14 * scale);
      }
    } else if (frameName === 'danger_hazard') {
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = b; ctx.setLineDash([16 * scale, 12 * scale]);
      ctx.strokeRect(b * 0.5, b * 0.5, W - b, H - b);
    }
    ctx.restore();
  }

  function drawPostEffectsToCtx(ctx, W, H, scale) {
    if (state.filters.vignette > 0) {
      const a = (state.filters.vignette / 100) * 0.78;
      const g = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.75);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, `rgba(0,0,0,${a})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    if (state.filters.scanlines > 0) {
      ctx.fillStyle = `rgba(0,0,0,${(state.filters.scanlines / 100) * 0.45})`;
      for (let y = 0; y < H; y += Math.max(3, Math.round(4 * scale))) {
        ctx.fillRect(0, y, W, Math.max(1, Math.round(1.5 * scale)));
      }
    }
    if (state.filters.noise > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(state.filters.noise / 100) * 0.14})`;
      for (let i = 0; i < 450; i++) {
        ctx.fillRect(((i * 97) % W), ((i * 53) % H), 2 * scale, 2 * scale);
      }
    }
    drawWatermarkToCtx(ctx, W, H, scale);
  }

  function getWatermarkLabel(mode) {
    if (mode === 'custom') return (state.customWatermark || '$MOOW').trim() || '$MOOW';
    return '$MOOW';
  }

  function syncWatermarkControls() {
    const mode = state.watermarkMode || 'none';
    const corner = state.watermarkCorner || 'br';
    const op = Math.max(10, Math.min(100, state.watermarkOpacity ?? 55));
    const cornerLabels = { br: '↘ BR', bl: '↙ BL', tr: '↗ TR', tl: '↖ TL' };

    ['drawerWatermarkGrid', 'exportWmChips'].forEach((id) => {
      const box = $(id);
      if (!box) return;
      box.querySelectorAll('[data-wm]').forEach((b) => b.classList.toggle('active', b.dataset.wm === mode));
    });

    const cornerRow = $('drawerWmCornerRow');
    if (cornerRow) {
      cornerRow.querySelectorAll('[data-wmc]').forEach((b) => b.classList.toggle('active', b.dataset.wmc === corner));
    }

    const expCornerBtn = $('exportWmCornerBtn');
    if (expCornerBtn) expCornerBtn.textContent = cornerLabels[corner] || '↘ BR';

    const slider = $('exportWmOpacity');
    if (slider) {
      slider.value = op;
      slider.style.setProperty('--attr-min', slider.min || 10);
      slider.style.setProperty('--attr-max', slider.max || 100);
      slider.style.setProperty('--control-value', op);
    }

    const valEl = $('exportWmOpacityVal');
    if (valEl) valEl.textContent = mode === 'none' ? 'OFF' : `${op}%`;

    const wrap = $('exportWmChips')?.closest('.wm-export-row');
    if (wrap) wrap.classList.toggle('is-off', mode === 'none');
  }

  const wmLogoImg = new Image();
  let wmLogoReady = false;
  wmLogoImg.onload = () => {
    wmLogoReady = true;
    try {
      if (typeof renderFxCanvas === 'function') renderFxCanvas();
      if ($('exportDialog')?.open && typeof refreshExportPreview === 'function') refreshExportPreview();
    } catch (e) {}
  };
  wmLogoImg.src = 'assets/moowlogo.svg';

  function drawWatermarkToCtx(ctx, W, H) {
    const mode = state.watermarkMode || 'none';
    if (mode === 'none') return;
    const text = getWatermarkLabel(mode);
    const corner = state.watermarkCorner || 'br';
    const ref = Math.max(240, Math.min(W, H));
    const fontSize = Math.max(9, Math.round(ref * 0.02));
    const margin = Math.max(8, Math.round(ref * 0.022));

    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, (state.watermarkOpacity ?? 55) / 100));
    ctx.font = `700 ${fontSize}px "JetBrains Mono", "Space Mono", monospace`;
    ctx.textBaseline = 'middle';

    if (mode === 'corner-handle') {
      const tw = ctx.measureText(text).width;
      const isRight = corner === 'br' || corner === 'tr';
      const isBottom = corner === 'br' || corner === 'bl';
      const tx = isRight ? W - margin : margin;
      const ty = isBottom ? H - margin - fontSize * 0.4 : margin + fontSize * 0.5;
      ctx.textAlign = isRight ? 'right' : 'left';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = Math.max(3, Math.round(fontSize * 0.35));
      ctx.fillStyle = '#ffffff';
      ctx.fillText(text, tx, ty);
      ctx.restore();
      return;
    }

    const isLight = mode === 'corner-light';
    const padX = Math.round(fontSize * 0.45);
    const iconSize = Math.max(14, Math.round(fontSize * 1.55));
    const gap = Math.round(fontSize * 0.18);
    const tw = ctx.measureText(text).width;
    const boxH = Math.round(fontSize * 1.9);
    const boxW = Math.round(padX + iconSize + gap + tw + padX);
    const bx = (corner === 'br' || corner === 'tr') ? (W - boxW - margin) : margin;
    const by = (corner === 'br' || corner === 'bl') ? (H - boxH - margin) : margin;
    const radius = Math.max(4, Math.round(boxH * 0.25));

    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(bx, by, boxW, boxH, radius);
    } else {
      ctx.rect(bx, by, boxW, boxH);
    }
    ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.90)' : 'rgba(10, 10, 12, 0.82)';
    ctx.fill();
    ctx.lineWidth = Math.max(1, ref * 0.0016);
    ctx.strokeStyle = isLight ? 'rgba(0, 0, 0, 0.22)' : 'rgba(255, 255, 255, 0.26)';
    ctx.stroke();

    // Official Moow SVG logo inside watermark badge
    const sqX = bx + padX;
    const sqY = Math.round(by + (boxH - iconSize) / 2);
    if (isLight) {
      // Dark rounded backing on Light Pill so white moowlogo.svg stays crisp & high-contrast
      ctx.save();
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(sqX, sqY, iconSize, iconSize, Math.max(2, Math.round(iconSize * 0.22)));
      } else {
        ctx.rect(sqX, sqY, iconSize, iconSize);
      }
      ctx.fillStyle = '#0a0a0c';
      ctx.fill();
      ctx.restore();
    }
    if (wmLogoReady && wmLogoImg.naturalWidth > 0) {
      const padIn = isLight ? Math.max(1, iconSize * 0.06) : 0;
      ctx.drawImage(wmLogoImg, sqX + padIn, sqY + padIn, iconSize - padIn * 2, iconSize - padIn * 2);
    } else {
      ctx.fillStyle = isLight ? '#ffffff' : '#ffffff';
      ctx.beginPath();
      ctx.arc(sqX + iconSize / 2, sqY + iconSize / 2, iconSize * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = isLight ? '#0a0a0c' : '#ffffff';
    ctx.fillText(text, sqX + iconSize + gap, by + boxH / 2 + fontSize * 0.04);
    ctx.restore();
  }

  function renderFxCanvas() {
    syncOverlayCanvasSizes();
    const ctx = stageFxCanvas.getContext('2d');
    const W = stageFxCanvas.width, H = stageFxCanvas.height;
    const scale = W / Math.max(1, state.stageW);
    ctx.clearRect(0, 0, W, H);
    drawOverlayToCtx(ctx, W, H, scale, state.activeOverlay);
    drawFrameToCtx(ctx, W, H, scale, state.activeFrame);
    drawPostEffectsToCtx(ctx, W, H, scale);
  }

  // ------------------------------------------------------------------------
  // 11. ANIMATION ENGINE (CANVAS + PER-LAYER LOOPS)
  // ------------------------------------------------------------------------
  function hasAnyActiveAnimation() {
    if (state.activeAnimEffect && state.activeAnimEffect !== 'none') return true;
    if (state.gifFrames && state.gifFrames.length > 1) return true;
    return state.layers.some((l) => !l.hidden && l.animEffect && l.animEffect !== 'none');
  }

  function drawAnimatedFxOnCtx(ctx, W, H, scale, phase, effect, intensityRatio) {
    if (!effect || effect === 'none') return;
    const amp = intensityRatio;
    ctx.save();
    if (effect === 'snow_fall') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 40; i++) {
        const x = ((i * 73 + Math.sin(phase * Math.PI * 2 + i) * 18) % 100 + 100) % 100 / 100 * W;
        const y = ((i * 37 / 100 + phase) % 1) * H;
        ctx.beginPath(); ctx.arc(x, y, (2 + (i % 3)) * scale, 0, Math.PI * 2); ctx.fill();
      }
    } else if (effect === 'money_fall') {
      ctx.font = `${Math.round(22 * scale)}px sans-serif`;
      for (let i = 0; i < 16; i++) {
        const x = ((i * 61) % 94 + 3) / 100 * W;
        const y = ((i * 0.13 + phase) % 1) * (H + 40) - 20;
        ctx.fillText(i % 2 === 0 ? '🐱' : '💸', x, y);
      }
    } else if (effect === 'matrix_fall') {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.78)';
      ctx.font = `bold ${Math.round(14 * scale)}px monospace`;
      for (let i = 0; i < 24; i++) {
        const x = (i / 24) * W + 6 * scale;
        const y = ((i * 0.19 + phase) % 1) * H;
        ctx.fillText(i % 2 ? '0' : '1', x, y);
      }
    } else if (effect === 'candle_pump') {
      for (let i = 0; i < 10; i++) {
        const prog = ((phase + i * 0.1) % 1);
        const bh = H * (0.12 + prog * 0.45 * amp);
        const bw = W / 16;
        const bx = (i + 0.5) * (W / 10) - bw / 2;
        ctx.fillStyle = 'rgba(16, 185, 129, 0.45)';
        ctx.fillRect(bx, H - bh, bw, bh);
      }
    } else if (effect === 'fire_rise') {
      const g = ctx.createLinearGradient(0, H, 0, H * 0.55);
      g.addColorStop(0, `rgba(239, 68, 68, ${0.55 * amp})`);
      g.addColorStop(0.5, `rgba(249, 115, 22, ${0.3 * amp})`);
      g.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, H * 0.5, W, H * 0.5);
      ctx.font = `${Math.round(20 * scale)}px sans-serif`;
      for (let i = 0; i < 12; i++) {
        const x = ((i * 83) % 90 + 5) / 100 * W;
        const y = H - ((phase + i * 0.15) % 1) * H * 0.55;
        ctx.fillText('🔥', x, y);
      }
    } else if (effect === 'confetti_fall') {
      const cols = ['#ef4444', '#facc15', '#10b981', '#38bdf8', '#a855f7'];
      for (let i = 0; i < 36; i++) {
        ctx.fillStyle = cols[i % cols.length];
        const x = ((i * 47 + Math.sin(phase * 6.28 + i) * 14) % 100 + 100) % 100 / 100 * W;
        const y = ((i * 0.17 + phase) % 1) * H;
        ctx.fillRect(x, y, 7 * scale, 4 * scale);
      }
    } else if (effect === 'laser_pulse') {
      const a = 0.25 + 0.55 * Math.abs(Math.sin(phase * Math.PI * 2));
      ctx.fillStyle = `rgba(239, 68, 68, ${a * 0.35})`;
      ctx.fillRect(0, 0, W, H);
    } else if (effect === 'tv_static') {
      ctx.fillStyle = `rgba(255,255,255,${0.18 * amp})`;
      for (let i = 0; i < 240; i++) {
        ctx.fillRect(Math.random() * W, Math.random() * H, 3 * scale, 2 * scale);
      }
      const barY = (phase * H) % H;
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(0, barY, W, 16 * scale);
    } else if (effect === 'radar_sweep') {
      ctx.translate(W / 2, H / 2);
      ctx.rotate(phase * Math.PI * 2);
      const g = ctx.createLinearGradient(0, 0, W * 0.5, 0);
      g.addColorStop(0, 'rgba(16,185,129,0.45)');
      g.addColorStop(1, 'rgba(16,185,129,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, W * 0.6, -0.25, 0.25); ctx.closePath(); ctx.fill();
    } else if (effect === 'glitch') {
      const sliceY = ((phase * 3.7) % 1) * H;
      ctx.fillStyle = 'rgba(0, 255, 204, 0.28)';
      ctx.fillRect(0, sliceY, W, 12 * scale);
      ctx.fillStyle = 'rgba(255, 0, 85, 0.25)';
      ctx.fillRect(0, (sliceY + H * 0.35) % H, W, 8 * scale);
    } else if (effect === 'vhs_scroll') {
      const barY = ((phase * 1.4) % 1) * H;
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(0, barY, W, 14 * scale);
      ctx.fillStyle = 'rgba(0,255,255,0.12)';
      ctx.fillRect(0, (barY + 6 * scale) % H, W, 4 * scale);
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(14 * scale)}px monospace`;
      ctx.fillText(`REC ● 00:00:${String(Math.floor(phase * 60)).padStart(2, '0')}`, 14 * scale, 26 * scale);
    } else if (effect === 'thunder_flash') {
      const flash = Math.sin(phase * Math.PI * 6) > 0.78 ? 0.35 * amp : 0;
      if (flash > 0) {
        ctx.fillStyle = `rgba(224, 242, 254, ${flash})`;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.strokeStyle = `rgba(125, 211, 252, ${0.4 + flash * 1.5})`;
      ctx.lineWidth = 3 * scale;
      const off = Math.sin(phase * 12) * 14 * scale;
      ctx.beginPath();
      ctx.moveTo(W * 0.25, 0); ctx.lineTo(W * 0.32 + off, H * 0.28); ctx.lineTo(W * 0.22, H * 0.45); ctx.lineTo(W * 0.36 + off, H * 0.72);
      ctx.stroke();
    } else if (effect === 'hologram_scan') {
      const scanY = (phase * H) % H;
      ctx.fillStyle = 'rgba(6, 182, 212, 0.12)';
      for (let y = 0; y < H; y += 6 * scale) ctx.fillRect(0, y, W, 2 * scale);
      const g = ctx.createLinearGradient(0, scanY - 24 * scale, 0, scanY + 24 * scale);
      g.addColorStop(0, 'rgba(34,211,238,0)'); g.addColorStop(0.5, 'rgba(34,211,238,0.55)'); g.addColorStop(1, 'rgba(34,211,238,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, scanY - 24 * scale, W, 48 * scale);
    } else if (effect === 'aurora_sky') {
      const g = ctx.createLinearGradient(0, 0, W, H * 0.55);
      const shift = Math.sin(phase * Math.PI * 2) * 0.2;
      g.addColorStop(0, `rgba(16, 185, 129, ${0.28 * amp})`);
      g.addColorStop(Math.max(0.1, Math.min(0.9, 0.5 + shift)), `rgba(56, 189, 248, ${0.32 * amp})`);
      g.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H * 0.65);
    } else if (effect === 'disco_prisms') {
      ctx.translate(W / 2, 0);
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((phase * Math.PI * 2 + i * 1.04) % (Math.PI * 2));
        ctx.fillStyle = `hsla(${(i * 60 + phase * 360) % 360}, 95%, 60%, ${0.18 * amp})`;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-W * 0.14, H * 1.3); ctx.lineTo(W * 0.14, H * 1.3); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else if (effect === 'biometric_hud') {
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.72)';
      ctx.lineWidth = 2 * scale;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(phase * Math.PI * 2);
      ctx.setLineDash([14 * scale, 10 * scale]);
      ctx.beginPath(); ctx.arc(0, 0, Math.min(W, H) * 0.34, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      ctx.font = `bold ${Math.round(11 * scale)}px monospace`;
      ctx.fillStyle = '#10b981';
      ctx.fillText(`TARGET: $MOOW · LOCK ${(Math.round(phase * 100))}%`, 14 * scale, H - 16 * scale);
    } else if (effect === 'synthwave_grid') {
      const hy = H * 0.68;
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.55)';
      ctx.lineWidth = 1.5 * scale;
      for (let i = 0; i < 7; i++) {
        const t = ((i / 7 + phase) % 1);
        const y = hy + t * t * (H - hy);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      for (let i = -5; i <= 5; i++) {
        ctx.beginPath(); ctx.moveTo(W / 2 + i * W * 0.05, hy); ctx.lineTo(W / 2 + i * W * 0.22, H); ctx.stroke();
      }
    } else if (effect === 'fireworks_ath') {
      const cols = ['#ffd700', '#38bdf8', '#10b981', '#f43f5e'];
      for (let b = 0; b < 3; b++) {
        const lp = (phase + b * 0.33) % 1;
        const cx = W * (0.25 + b * 0.25), cy = H * (0.25 + (b % 2) * 0.15);
        ctx.fillStyle = cols[b % cols.length];
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * lp * 85 * scale, cy + Math.sin(a) * lp * 85 * scale, (3 - lp * 2) * scale, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (effect === 'meteor_shower') {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.lineWidth = 3 * scale;
      for (let i = 0; i < 8; i++) {
        const p = (phase + i * 0.14) % 1;
        const sx = ((i * 0.18 + p) % 1.2) * W;
        const sy = p * H;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 36 * scale, sy - 36 * scale); ctx.stroke();
      }
    } else if (effect === 'diamond_glimmer') {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 12; i++) {
        const tw = Math.abs(Math.sin((phase + i * 0.12) * Math.PI * 2));
        const cx = ((i * 79) % 88 + 6) / 100 * W;
        const cy = ((i * 43) % 84 + 8) / 100 * H;
        const r = 10 * tw * scale;
        ctx.beginPath();
        ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.25, cy - r * 0.25); ctx.lineTo(cx + r, cy);
        ctx.lineTo(cx + r * 0.25, cy + r * 0.25); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * 0.25, cy + r * 0.25);
        ctx.lineTo(cx - r, cy); ctx.lineTo(cx - r * 0.25, cy - r * 0.25); ctx.closePath(); ctx.fill();
      }
    } else if (effect === 'golden_rain') {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
      for (let i = 0; i < 24; i++) {
        const x = ((i * 41) % 94 + 3) / 100 * W;
        const y = ((i * 0.11 + phase) % 1) * H;
        ctx.fillRect(x, y, 2.5 * scale, 18 * scale);
      }
    } else if (effect === 'bubble_float') {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
      ctx.lineWidth = 2 * scale;
      for (let i = 0; i < 16; i++) {
        const x = ((i * 67 + Math.sin(phase * 6.28 + i) * 14) % 92 + 4) / 100 * W;
        const y = H - ((i * 0.15 + phase) % 1) * H;
        ctx.beginPath(); ctx.arc(x, y, (6 + (i % 4) * 3) * scale, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (effect === 'star_warp') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 2 * scale;
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        const r1 = ((phase + i * 0.08) % 1) * W * 0.55;
        const r2 = r1 + 26 * scale;
        ctx.beginPath();
        ctx.moveTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1);
        ctx.lineTo(W / 2 + Math.cos(a) * r2, H / 2 + Math.sin(a) * r2);
        ctx.stroke();
      }
    } else if (effect === 'speed_burst') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2.5 * scale;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2 + Math.sin(phase * Math.PI * 4) * 0.04;
        ctx.beginPath();
        ctx.moveTo(W / 2 + Math.cos(a) * W * 0.28, H / 2 + Math.sin(a) * H * 0.28);
        ctx.lineTo(W / 2 + Math.cos(a) * W * 0.72, H / 2 + Math.sin(a) * H * 0.72);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function getMotionTransform(effect, phase, intensityRatio) {
    const a = intensityRatio;
    const t = phase * Math.PI * 2;
    if (effect === 'shake') return { dx: Math.sin(t * 6) * 8 * a, dy: Math.cos(t * 7) * 6 * a, rot: 0, s: 1, sx: 1, sy: 1 };
    if (effect === 'pulse') return { dx: 0, dy: 0, rot: 0, s: 1 + Math.sin(t * 2) * 0.06 * a, sx: 1, sy: 1 };
    if (effect === 'heartbeat_throb') {
      const beat = Math.pow(Math.max(0, Math.sin(t * 2)), 4);
      return { dx: 0, dy: 0, rot: 0, s: 1 + beat * 0.1 * a, sx: 1, sy: 1 };
    }
    if (effect === 'zoom_burst') return { dx: 0, dy: 0, rot: 0, s: 1 + (Math.sin(t) * 0.5 + 0.5) * 0.14 * a, sx: 1, sy: 1 };
    if (effect === 'wobble') return { dx: 0, dy: 0, rot: Math.sin(t) * 6 * a, s: 1, sx: 1, sy: 1 };
    if (effect === 'bounce') return { dx: 0, dy: -Math.abs(Math.sin(t)) * 18 * a, rot: 0, s: 1, sx: 1, sy: 1 };
    if (effect === 'float') return { dx: 0, dy: Math.sin(t) * 10 * a, rot: 0, s: 1, sx: 1, sy: 1 };
    if (effect === 'swing') return { dx: Math.sin(t) * 10 * a, dy: 0, rot: Math.sin(t) * 12 * a, s: 1, sx: 1, sy: 1 };
    if (effect === 'tada') return { dx: 0, dy: -Math.abs(Math.sin(t * 2)) * 8 * a, rot: Math.sin(t * 4) * 8 * a, s: 1 + Math.abs(Math.sin(t)) * 0.08 * a, sx: 1, sy: 1 };
    if (effect === 'jello') return { dx: 0, dy: 0, rot: 0, s: 1, sx: 1 + Math.sin(t * 2) * 0.12 * a, sy: 1 - Math.sin(t * 2) * 0.12 * a };
    if (effect === 'orbit') return { dx: Math.cos(t) * 16 * a, dy: Math.sin(t) * 10 * a, rot: 0, s: 1 + Math.sin(t) * 0.06 * a, sx: 1, sy: 1 };
    if (effect === 'spin') return { dx: 0, dy: 0, rot: phase * 360, s: 1, sx: 1, sy: 1 };
    if (effect === 'flip_3d') return { dx: 0, dy: 0, rot: 0, s: 1, sx: Math.cos(t) || 0.05, sy: 1 };
    if (effect === 'spiral_zoom') return { dx: 0, dy: 0, rot: phase * 360, s: 1 + Math.sin(t) * 0.12 * a, sx: 1, sy: 1 };
    if (effect === 'glitch_shake') return { dx: (Math.sin(t * 11) > 0.6 ? 6 * a : 0), dy: 0, rot: 0, s: 1, sx: 1, sy: 1 };
    return { dx: 0, dy: 0, rot: 0, s: 1, sx: 1, sy: 1 };
  }

  function startAnimationLoop() {
    if (animRafId) cancelAnimationFrame(animRafId);
    let lastGifStep = -1;
    const tick = (now) => {
      animRafId = requestAnimationFrame(tick);
      if (document.body.classList.contains('welcome-active')) return;
      if (state.animPaused) return;

      const durMs = (state.animDuration * 1000) / (state.animSpeed || 1);
      const phase = ((now - animStartMs) % durMs) / durMs;
      const ctx = stageAnimCanvas.getContext('2d');
      ctx.clearRect(0, 0, stageAnimCanvas.width, stageAnimCanvas.height);

      // Uploaded animated GIF playback
      if (state.gifFrames && state.gifFrames.length > 1) {
        const idx = Math.floor(phase * state.gifFrames.length) % state.gifFrames.length;
        if (idx !== lastGifStep) {
          lastGifStep = idx;
          const f = state.gifFrames[idx];
          const tmp = document.createElement('canvas');
          tmp.width = state.gifWidth; tmp.height = state.gifHeight;
          tmp.getContext('2d').putImageData(f.imageData, 0, 0);
          ctx.drawImage(tmp, 0, 0, stageAnimCanvas.width, stageAnimCanvas.height);
        }
      }

      // Canvas animated overlay
      const scale = stageAnimCanvas.width / Math.max(1, state.stageW);
      drawAnimatedFxOnCtx(ctx, stageAnimCanvas.width, stageAnimCanvas.height, scale, phase, state.activeAnimEffect, state.animIntensity / 100);

      // Camera motion on stageFrame
      const cam = getMotionTransform(state.activeAnimEffect, phase, state.animIntensity / 100);
      const activeBg = getActiveBgEl();
      const bgZ = (state.bgZoom || 100) / 100;
      if (state.activeAnimEffect === 'party_hue' && activeBg) {
        activeBg.style.filter = buildFilterString({ ...state.filters, hue: (state.filters.hue + Math.round(phase * 360)) % 360 });
      }
      if (activeBg) {
        activeBg.style.transform = `translate(${cam.dx}px, ${cam.dy}px) rotate(${cam.rot}deg) scale(${cam.s * bgZ * (state.flipH ? -1 : 1)}, ${cam.s * bgZ * (state.flipV ? -1 : 1)})`;
      }

      // Per-layer animations
      state.layers.forEach((l) => {
        if (!l.el || l.hidden) return;
        const m = getMotionTransform(l.animEffect, phase, state.animIntensity / 100);
        const sx = (l.flipH ? -1 : 1) * m.s * (m.sx ?? 1);
        const sy = (l.flipV ? -1 : 1) * m.s * (m.sy ?? 1);
        l.el.style.transform = `translate(${m.dx}px, ${m.dy}px) rotate(${(l.rotation || 0) + m.rot}deg) scale(${sx}, ${sy})`;
        if (l.animEffect === 'blink') l.el.style.opacity = Math.sin(phase * Math.PI * 6) > 0 ? (l.opacity ?? 1) : 0.15;
        else l.el.style.opacity = l.opacity ?? 1;
      });
    };
    animRafId = requestAnimationFrame(tick);
  }

  // ------------------------------------------------------------------------
  // 12. COMPOSITE RENDERER & EXPORT ENGINE (PNG / JPG / WEBP / GIF / WEBM)
  // ------------------------------------------------------------------------
  async function ensureImagesLoaded() {
    const imgs = [...stageLayersEl.querySelectorAll('img')];
    await Promise.all(imgs.map((img) => {
      if (img.complete) return Promise.resolve();
      return new Promise((res) => { img.onload = res; img.onerror = res; });
    }));
  }

  function wrapCanvasText(ctx, text, maxW) {
    const paragraphs = String(text || '').split('\n');
    const lines = [];
    paragraphs.forEach((para) => {
      const words = para.split(/\s+/);
      let line = '';
      words.forEach((w) => {
        const test = line ? line + ' ' + w : w;
        if (ctx.measureText(test).width > maxW && line) {
          lines.push(line);
          line = w;
        } else {
          line = test;
        }
      });
      lines.push(line);
    });
    return lines;
  }

  async function renderCompositeCanvas(targetRes = 1024, phase = 0, gifFrameIndex = -1) {
    await ensureImagesLoaded();
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_) {}
    }
    const { w: baseW, h: baseH } = getTargetAspectDims();
    const maxDim = Math.max(baseW, baseH);
    const outW = Math.max(64, Math.round((baseW / maxDim) * targetRes));
    const outH = Math.max(64, Math.round((baseH / maxDim) * targetRes));
    const scale = outW / Math.max(1, state.stageW);

    const out = document.createElement('canvas');
    out.width = outW; out.height = outH;
    const ctx = out.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.fillStyle = state.bgColor || '#000000';
    ctx.fillRect(0, 0, outW, outH);

    // Draw background image, video frame, or decoded GIF frame with active filters & camera motion
    const cam = getMotionTransform(state.activeAnimEffect, phase, state.animIntensity / 100);
    let bgSrc = (state.bgMediaType === 'video' && stageBgVideo && stageBgVideo.readyState >= 2)
      ? stageBgVideo
      : state.bgImage;
    if (gifFrameIndex >= 0 && state.gifFrames && state.gifFrames[gifFrameIndex]) {
      const tmp = document.createElement('canvas');
      tmp.width = state.gifWidth; tmp.height = state.gifHeight;
      tmp.getContext('2d').putImageData(state.gifFrames[gifFrameIndex].imageData, 0, 0);
      bgSrc = tmp;
    }

    if (state.collageLayout !== '1') {
      const gap = Math.round(4 * scale);
      const count = state.collageLayout === '4g' ? 4 : 2;
      const fStr = buildFilterString(state.filters);
      ctx.save();
      if (fStr !== 'none') ctx.filter = fStr;
      for (let i = 0; i < count; i++) {
        const slot = state.collageSlots[i];
        const im = slot?.img;
        if (!im || !im.complete || !im.naturalWidth) continue;
        let rx = 0, ry = 0, rw = outW, rh = outH;
        if (state.collageLayout === '2h') {
          rw = (outW - gap) / 2; rx = i === 1 ? rw + gap : 0;
        } else if (state.collageLayout === '2v') {
          rh = (outH - gap) / 2; ry = i === 1 ? rh + gap : 0;
        } else if (state.collageLayout === '4g') {
          rw = (outW - gap) / 2; rh = (outH - gap) / 2;
          rx = (i % 2 === 1) ? rw + gap : 0;
          ry = (i >= 2) ? rh + gap : 0;
        }
        ctx.save();
        ctx.beginPath(); ctx.rect(rx, ry, rw, rh); ctx.clip();
        const cover = Math.max(rw / im.naturalWidth, rh / im.naturalHeight);
        const dw = im.naturalWidth * cover, dh = im.naturalHeight * cover;
        ctx.drawImage(im, rx + (rw - dw) / 2, ry + (rh - dh) / 2, dw, dh);
        ctx.restore();
      }
      ctx.restore();
    } else if (bgSrc) {
      ctx.save();
      const hueShift = state.activeAnimEffect === 'party_hue' ? Math.round(phase * 360) : 0;
      const fStr = buildFilterString({ ...state.filters, hue: (state.filters.hue + hueShift) % 360 });
      if (fStr !== 'none') ctx.filter = fStr;
      const bgZ = (state.bgZoom || 100) / 100;
      ctx.translate(outW / 2 + cam.dx * scale, outH / 2 + cam.dy * scale);
      ctx.rotate((cam.rot * Math.PI) / 180);
      ctx.scale(cam.s * bgZ * (state.flipH ? -1 : 1), cam.s * bgZ * (state.flipV ? -1 : 1));
      const iw = bgSrc.videoWidth || bgSrc.naturalWidth || bgSrc.width || outW;
      const ih = bgSrc.videoHeight || bgSrc.naturalHeight || bgSrc.height || outH;
      const fitScale = state.bgFit === 'contain' ? Math.min(outW / iw, outH / ih) : Math.max(outW / iw, outH / ih);
      ctx.drawImage(bgSrc, (-iw * fitScale) / 2, (-ih * fitScale) / 2, iw * fitScale, ih * fitScale);
      ctx.restore();
    }

    // Draw all visible layers
    for (const l of state.layers) {
      if (l.hidden) continue;
      const m = getMotionTransform(l.animEffect, phase, state.animIntensity / 100);
      const lx = (l.x + m.dx) * scale;
      const ly = (l.y + m.dy) * scale;
      const lw = l.w * scale;
      const lh = l.h * scale;

      ctx.save();
      ctx.globalAlpha = l.animEffect === 'blink' && Math.sin(phase * Math.PI * 6) <= 0 ? 0.15 : (l.opacity ?? 1);
      if (l.blendMode && l.blendMode !== 'normal') {
        ctx.globalCompositeOperation = l.blendMode === 'normal' ? 'source-over' : l.blendMode;
      }
      ctx.translate(lx + lw / 2, ly + lh / 2);
      ctx.rotate((((l.rotation || 0) + m.rot) * Math.PI) / 180);
      ctx.scale((l.flipH ? -1 : 1) * m.s * (m.sx ?? 1), (l.flipV ? -1 : 1) * m.s * (m.sy ?? 1));
      ctx.translate(-lw / 2, -lh / 2);
      if (l.glow) {
        ctx.shadowColor = l.glowColor || '#00ffcc';
        ctx.shadowBlur = 14 * scale;
      }

      if (l.type === 'sticker') {
        const img = l.el?.querySelector('img');
        if (img && img.complete && img.naturalWidth > 0) {
          const ir = img.naturalWidth / img.naturalHeight;
          const br = lw / lh;
          let dw = lw, dh = lh, dx = 0, dy = 0;
          if (ir > br) { dh = lw / ir; dy = (lh - dh) / 2; }
          else { dw = lh * ir; dx = (lw - dw) / 2; }
          ctx.drawImage(img, dx, dy, dw, dh);
        }
      } else if (l.type === 'text') {
        const fs = (l.fontSize || 42) * scale;
        ctx.font = `900 ${fs}px ${l.fontFamily || 'Impact, sans-serif'}`;
        ctx.textAlign = l.align || 'center';
        ctx.textBaseline = 'middle';
        if (l.bgPill) {
          ctx.fillStyle = l.bgPillColor || 'rgba(0,0,0,0.82)';
          ctx.fillRect(0, 0, lw, lh);
        }
        const txt = l.uppercase ? (l.text || '').toUpperCase() : (l.text || '');
        const lines = wrapCanvasText(ctx, txt, lw - 12 * scale);
        const lineH = fs * 1.12;
        const startY = lh / 2 - ((lines.length - 1) * lineH) / 2;
        const tx = l.align === 'left' ? 8 * scale : (l.align === 'right' ? lw - 8 * scale : lw / 2);
        lines.forEach((line, i) => {
          const ty = startY + i * lineH;
          if (l.strokeWidth > 0) {
            ctx.strokeStyle = l.strokeColor || '#000000';
            ctx.lineWidth = l.strokeWidth * scale * 2;
            ctx.lineJoin = 'round';
            ctx.strokeText(line, tx, ty);
          }
          ctx.fillStyle = l.color || '#ffffff';
          ctx.fillText(line, tx, ty);
        });
      } else if (l.type === 'speech') {
        const p2d = new Path2D(buildSpeechBubblePath(lw, lh, l.tailPos || 'bottom-left'));
        ctx.fillStyle = l.fillColor || '#ffffff';
        ctx.fill(p2d);
        ctx.strokeStyle = l.strokeColor || '#000000';
        ctx.lineWidth = 3 * scale;
        ctx.stroke(p2d);
        const fs = (l.fontSize || 24) * scale;
        ctx.font = `700 ${fs}px ${l.fontFamily || "'Fredoka', sans-serif"}`;
        ctx.fillStyle = l.color || '#000000';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const lines = wrapCanvasText(ctx, l.text || '', lw - 24 * scale);
        const lineH = fs * 1.15;
        const startY = lh / 2 - ((lines.length - 1) * lineH) / 2;
        lines.forEach((line, i) => ctx.fillText(line, lw / 2, startY + i * lineH));
      } else if (l.type === 'shape') {
        const p2d = new Path2D(buildShapePath({ ...l, w: lw, h: lh, strokeWidth: (l.strokeWidth || 4) * scale }));
        const useFill = l.shapeStyle === 'fill' || l.shapeStyle === 'both' || l.shapeType === 'arrow';
        const useStroke = l.shapeStyle === 'stroke' || l.shapeStyle === 'both';
        if (useFill) { ctx.fillStyle = l.fillColor || l.strokeColor || '#fff'; ctx.fill(p2d); }
        if (useStroke) {
          ctx.strokeStyle = l.strokeColor || '#fff';
          ctx.lineWidth = (l.strokeWidth || 4) * scale;
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.stroke(p2d);
        }
      } else if (l.type === 'brush' && l.points?.length) {
        ctx.beginPath();
        ctx.moveTo(l.points[0].x * scale, l.points[0].y * scale);
        for (let i = 1; i < l.points.length; i++) ctx.lineTo(l.points[i].x * scale, l.points[i].y * scale);
        if (l.isHighlighter) ctx.globalAlpha *= 0.45;
        ctx.strokeStyle = l.color || '#ffffff';
        ctx.lineWidth = (l.strokeWidth || 6) * scale;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.stroke();
      } else if (l.type === 'censor') {
        ctx.fillStyle = l.fillColor || '#000000';
        ctx.fillRect(0, 0, lw, lh);
        if (l.label) {
          ctx.fillStyle = '#ffffff';
          ctx.font = `700 ${Math.round(14 * scale)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(l.label, lw / 2, lh / 2);
        }
      } else if (l.type === 'blur') {
        // Mosaic pixelate sample from background
        const block = Math.max(6, Math.round((l.intensity || 14) * scale * 0.8));
        ctx.fillStyle = 'rgba(20, 20, 20, 0.85)';
        for (let py = 0; py < lh; py += block) {
          for (let px = 0; px < lw; px += block) {
            const shade = ((px + py) % (block * 2) === 0) ? 'rgba(40,40,40,0.9)' : 'rgba(15,15,15,0.9)';
            ctx.fillStyle = shade;
            ctx.fillRect(px, py, block, block);
          }
        }
      }
      ctx.restore();
    }

    drawOverlayToCtx(ctx, outW, outH, scale, state.activeOverlay);
    drawFrameToCtx(ctx, outW, outH, scale, state.activeFrame);
    drawAnimatedFxOnCtx(ctx, outW, outH, scale, phase, state.activeAnimEffect, state.animIntensity / 100);
    if (state.headerBarMode && state.headerBarMode !== 'none') {
      const barH = Math.max(Math.round(outH * 0.15), Math.round(52 * scale));
      const isWhite = state.headerBarMode === 'white';
      ctx.save();
      ctx.fillStyle = isWhite ? '#ffffff' : '#000000';
      ctx.fillRect(0, 0, outW, barH);
      ctx.fillStyle = isWhite ? '#000000' : '#ffffff';
      ctx.fillRect(0, barH - 2 * scale, outW, 2 * scale);
      const fs = Math.round(18 * scale);
      ctx.font = `800 ${fs}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = wrapCanvasText(ctx, state.headerBarText || '', outW - 28 * scale);
      const lh = fs * 1.18;
      const startY = barH / 2 - ((lines.length - 1) * lh) / 2;
      lines.forEach((ln, idx) => ctx.fillText(ln, outW / 2, startY + idx * lh));
      ctx.restore();
    }
    drawPostEffectsToCtx(ctx, outW, outH, scale);
    return out;
  }

  function showGifProgress(label, pct) {
    const box = $('gifProgressToast');
    box.classList.add('visible');
    $('gifProgressLabel').textContent = label;
    $('gifProgressPct').textContent = Math.round(pct * 100) + '%';
    $('gifProgressFill').style.width = Math.round(pct * 100) + '%';
  }
  function hideGifProgress() { $('gifProgressToast').classList.remove('visible'); }

  async function seekStageVideoTo(timeSec) {
    if (!stageBgVideo || !Number.isFinite(stageBgVideo.duration) || stageBgVideo.duration <= 0) return;
    const target = Math.max(0, Math.min(stageBgVideo.duration - 0.02, timeSec));
    if (Math.abs(stageBgVideo.currentTime - target) < 0.015) return;
    await new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        stageBgVideo.removeEventListener('seeked', finish);
        resolve();
      };
      stageBgVideo.addEventListener('seeked', finish, { once: true });
      setTimeout(finish, 350);
      try { stageBgVideo.currentTime = target; } catch (_) { finish(); }
    });
  }

  async function exportGifBlob() {
    if (typeof window.GIF !== 'function') throw new Error('GIF encoder unavailable');
    const isVideoBg = state.bgMediaType === 'video' && stageBgVideo && stageBgVideo.readyState >= 2;
    const hasGif = state.gifFrames && state.gifFrames.length > 1;
    const framesCount = hasGif ? Math.min(state.gifFrames.length, 24) : (state.animFramesCount || 16);
    const delayMs = Math.max(30, Math.round(((state.animDuration * 1000) / (state.animSpeed || 1)) / framesCount));
    const targetRes = Math.min(state.exportResolution || 1024, 1024);
    const wasPaused = isVideoBg ? stageBgVideo.paused : false;
    if (isVideoBg) {
      stageBgVideo.pause();
      await seekStageVideoTo(0);
    }

    const first = await renderCompositeCanvas(targetRes, 0, hasGif ? 0 : -1);
    const gif = new window.GIF({
      workers: 2,
      workerScript: 'vendor/gif.worker.js',
      quality: 10,
      width: first.width,
      height: first.height
    });

    const vidDur = isVideoBg && Number.isFinite(stageBgVideo.duration) && stageBgVideo.duration > 0 ? stageBgVideo.duration : state.animDuration;
    for (let i = 0; i < framesCount; i++) {
      showGifProgress('RENDERING GIF FRAMES…', (i / framesCount) * 0.5);
      if (isVideoBg && i > 0) {
        await seekStageVideoTo((i / framesCount) * vidDur);
      }
      const srcIdx = hasGif ? Math.floor((i / framesCount) * state.gifFrames.length) : -1;
      const c = i === 0 ? first : await renderCompositeCanvas(targetRes, i / framesCount, srcIdx);
      gif.addFrame(c, { delay: delayMs, copy: true });
    }
    if (isVideoBg && !wasPaused && !state.animPaused) {
      stageBgVideo.play().catch(() => {});
    }

    return new Promise((resolve, reject) => {
      gif.on('progress', (p) => showGifProgress('ENCODING GIF…', 0.5 + p * 0.5));
      gif.on('finished', (blob) => { hideGifProgress(); resolve(blob); });
      gif.on('abort', () => { hideGifProgress(); reject(new Error('GIF aborted')); });
      gif.render();
    });
  }

  async function exportWebmBlob() {
    if (typeof MediaRecorder === 'undefined') throw new Error('WebM recording unsupported');
    const isVideoBg = state.bgMediaType === 'video' && stageBgVideo && stageBgVideo.readyState >= 2;
    const isCompact512 = (state.exportResolution || 1024) <= 512;
    const maxDurMs = isCompact512 ? 2950 : 5000;
    const vidDur = isVideoBg && Number.isFinite(stageBgVideo.duration) && stageBgVideo.duration > 0.3
      ? Math.min(maxDurMs / 1000, stageBgVideo.duration)
      : Math.min(maxDurMs / 1000, state.animDuration);
    const durMs = Math.min(maxDurMs, Math.max(1200, Math.round((vidDur * 1000) / (state.animSpeed || 1))));
    const targetRes = Math.min(state.exportResolution || 1024, 1080);
    const min512Bytes = 235520; // >= 230 KiB (~235.5 KB)
    const max512Bytes = 249856; // <= 244 KiB (~249.9 KB, inside 230-250 KB)
    const target512Bytes = 242500;
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';

    async function recordPass(passDurMs, fps, bps, label) {
      const framesCount = Math.max(18, Math.min(90, Math.round((passDurMs / 1000) * fps)));
      if (isVideoBg) {
        stageBgVideo.currentTime = 0;
        stageBgVideo.playbackRate = state.animSpeed || 1;
        await stageBgVideo.play().catch(() => {});
      }
      const first = await renderCompositeCanvas(targetRes, 0, state.gifFrames ? 0 : -1);
      const recCanvas = document.createElement('canvas');
      recCanvas.width = first.width;
      recCanvas.height = first.height;
      const rctx = recCanvas.getContext('2d');
      const stream = recCanvas.captureStream(fps);
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bps });
      const chunks = [];
      rec.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); };

      const done = new Promise((resolve) => {
        rec.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          let blob = new Blob(chunks, { type: mime });
          if (typeof window.ysFixWebmDuration === 'function') {
            try { blob = await window.ysFixWebmDuration(blob, passDurMs); } catch (_) {}
          }
          resolve(blob);
        };
      });

      try {
        rec.start(100);
        for (let i = 0; i < framesCount; i++) {
          showGifProgress(label, i / framesCount);
          const srcIdx = state.gifFrames ? Math.floor((i / framesCount) * state.gifFrames.length) : -1;
          const frame = i === 0 ? first : await renderCompositeCanvas(targetRes, i / framesCount, srcIdx);
          rctx.clearRect(0, 0, recCanvas.width, recCanvas.height);
          rctx.drawImage(frame, 0, 0);
          await new Promise((r) => setTimeout(r, passDurMs / framesCount));
        }
        rec.stop();
      } finally {
        if (isVideoBg) {
          stageBgVideo.playbackRate = 1;
          if (state.animPaused) stageBgVideo.pause();
        }
      }
      return done;
    }

    try {
      const durSec = Math.max(1.2, durMs / 1000);
      let bps = isCompact512
        ? Math.min(2200000, Math.max(400000, Math.round(((target512Bytes * 8) / durSec) * 1.56)))
        : 3200000;
      let fps = isCompact512 ? 24 : 24;
      let blob = await recordPass(durMs, fps, bps, isCompact512 ? 'RECORDING 512PX WEBM (230-250KB)…' : 'RECORDING WEBM…');

      if (isCompact512) {
        const scoreBlob = (sz) => {
          if (sz >= min512Bytes && sz <= max512Bytes) return Math.abs(sz - target512Bytes);
          if (sz < min512Bytes) return 1e6 + (min512Bytes - sz);
          return 2e6 + (sz - max512Bytes);
        };
        let bestBlob = blob;
        let saturatedHits = 0;
        for (let attempt = 0; attempt < 4; attempt++) {
          if (blob.size >= min512Bytes && blob.size <= max512Bytes) break;
          const prevSize = blob.size;
          const prevBps = bps;
          if (blob.size > max512Bytes) {
            bps = Math.max(96000, Math.floor(bps * (target512Bytes / blob.size) * 0.94));
            if (attempt >= 2) fps = 20;
          } else {
            if (bps >= 4500000 && fps >= 30) break;
            const ratio = Math.max(1.18, (target512Bytes / Math.max(24000, blob.size)) * 1.12);
            bps = Math.min(4500000, Math.round(prevBps * ratio));
            fps = 30;
          }
          blob = await recordPass(durMs, fps, bps, 'TUNING 512PX WEBM (230-250KB)…');
          if (scoreBlob(blob.size) < scoreBlob(bestBlob.size)) {
            bestBlob = blob;
          }
          if (prevSize < min512Bytes && blob.size < min512Bytes && blob.size <= prevSize * 1.02 && prevBps >= 3500000) {
            saturatedHits++;
            if (saturatedHits >= 2) break;
          }
        }
        blob = bestBlob;
      }

      return blob;
    } finally {
      hideGifProgress();
    }
  }

  async function exportCurrentBlob(forceStatic = false) {
    const fmt = state.exportFormat || 'png';
    if (!forceStatic && fmt === 'gif') return exportGifBlob();
    if (!forceStatic && fmt === 'webm') return exportWebmBlob();

    const c = await renderCompositeCanvas(state.exportResolution || 1024, 0, state.gifFrames ? 0 : -1);
    const mime = fmt === 'jpeg' ? 'image/jpeg' : (fmt === 'webp' ? 'image/webp' : 'image/png');
    return new Promise((resolve) => {
      try {
        c.toBlob((blob) => {
          if (!blob) {
            toast(location.protocol === 'file:'
              ? 'Export blocked on file:// — run a local server (python3 -m http.server)'
              : 'Export failed');
          }
          resolve(blob);
        }, mime, mime === 'image/png' ? undefined : 0.92);
      } catch (err) {
        toast(location.protocol === 'file:'
          ? 'Export blocked on file:// — run a local server (python3 -m http.server)'
          : 'Export failed: ' + (err?.message || 'error'));
        resolve(null);
      }
    });
  }

  async function openExportModal() {
    if (!hasBgLoaded()) { toast('Load an image, video, or template first'); return; }
    syncWatermarkControls();
    openDialog('exportDialog');
    await refreshExportPreview();
  }

  function copyCanvasToEl(src, target) {
    if (!src || !target) return;
    target.width = src.width;
    target.height = src.height;
    const tctx = target.getContext('2d');
    tctx.clearRect(0, 0, target.width, target.height);
    tctx.drawImage(src, 0, 0);
  }

  async function refreshExportPreview() {
    const isCompact512Webm = state.exportFormat === 'webm' && (state.exportResolution || 1024) <= 512;
    $('exportMetaLabel').textContent = isCompact512Webm
      ? `${state.exportFormat.toUpperCase()} · ${state.exportResolution}PX · 230-250KB`
      : `${state.exportFormat.toUpperCase()} · ${state.exportResolution}PX`;
    const pImg = $('exportPreviewImg');
    const pCan = $('exportPreviewCanvas');
    const fImg = $('fullSizeImg');
    const fCan = $('fullSizeCanvas');
    try {
      const c = await renderCompositeCanvas(Math.min(state.exportResolution, 1024), 0, state.gifFrames ? 0 : -1);
      copyCanvasToEl(c, pCan);
      copyCanvasToEl(c, fCan);
      try {
        const url = c.toDataURL('image/png');
        pImg.src = url;
        fImg.src = url;
        pImg.style.display = 'block';
        fImg.style.display = 'block';
        if (pCan) pCan.style.display = 'none';
        if (fCan) fCan.style.display = 'none';
      } catch (taintErr) {
        // Canvas tainted (e.g. file:// origin): show rendered composite <canvas> directly so all text/stickers/watermark remain visible
        pImg.style.display = 'none';
        fImg.style.display = 'none';
        if (pCan) pCan.style.display = 'block';
        if (fCan) fCan.style.display = 'block';
      }
    } catch (err) {
      pImg.src = state.bgUrl || '';
      fImg.src = state.bgUrl || '';
      pImg.style.display = 'block';
      fImg.style.display = 'block';
      if (pCan) pCan.style.display = 'none';
      if (fCan) fCan.style.display = 'none';
    }
  }

  async function copyMemeToClipboard() {
    if (!hasBgLoaded()) { toast('Load an image or video first'); return; }
    try {
      const blob = await exportCurrentBlob(true);
      if (blob && navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        toast('📋 Copied meme to clipboard!');
        playSfx('coin');
      } else {
        toast('Clipboard image copy unsupported in this browser — use Download');
      }
    } catch (e) {
      toast('Clipboard copy blocked — use Download');
    }
  }

  // ------------------------------------------------------------------------
  // 13. HISTORY (UNDO / REDO) & LOCAL DRAFT SAVE / LOAD
  // ------------------------------------------------------------------------
  function snapshotState() {
    return JSON.stringify({
      bgColor: state.bgColor,
      flipH: state.flipH,
      flipV: state.flipV,
      filters: state.filters,
      activeOverlay: state.activeOverlay,
      activeFrame: state.activeFrame,
      watermarkMode: state.watermarkMode,
      watermarkCorner: state.watermarkCorner,
      customWatermark: state.customWatermark,
      watermarkOpacity: state.watermarkOpacity,
      activeAnimEffect: state.activeAnimEffect,
      layers: state.layers.map(({ el, ...rest }) => rest)
    });
  }

  function applySnapshot(jsonStr) {
    const snap = JSON.parse(jsonStr);
    state.bgColor = snap.bgColor;
    state.flipH = snap.flipH;
    state.flipV = snap.flipV;
    state.filters = { ...DEFAULT_FILTERS, ...snap.filters };
    state.activeOverlay = snap.activeOverlay || 'none';
    state.activeFrame = snap.activeFrame || 'none';
    state.watermarkMode = snap.watermarkMode || 'none';
    state.watermarkCorner = snap.watermarkCorner || 'br';
    state.customWatermark = snap.customWatermark || '$MOOW';
    state.watermarkOpacity = snap.watermarkOpacity ?? 55;
    syncWatermarkControls();
    state.activeAnimEffect = snap.activeAnimEffect || 'none';

    stageLayersEl.replaceChildren();
    state.layers = [];
    (snap.layers || []).forEach((ld) => {
      const l = { ...ld };
      state.layers.push(l);
      mountLayerEl(l);
      applyLayerStyle(l);
    });
    state.selectedId = null;
    stageBgLayer.style.backgroundColor = state.bgColor;
    applyBgTransform();
    applyFiltersToStage();
    updateSelectorBox();
    updateQuickBar();
    updateInspectorUI();
    updateLayersUI();
  }

  function resetHistory() {
    state.history = [snapshotState()];
    state.historyIdx = 0;
    syncHistoryBtns();
  }

  function pushHistory() {
    const snap = snapshotState();
    if (state.history[state.historyIdx] === snap) return;
    state.history = state.history.slice(0, state.historyIdx + 1);
    state.history.push(snap);
    if (state.history.length > 40) state.history.shift();
    state.historyIdx = state.history.length - 1;
    syncHistoryBtns();
  }

  function undo() {
    if (state.historyIdx <= 0) return;
    state.historyIdx--;
    applySnapshot(state.history[state.historyIdx]);
    syncHistoryBtns();
  }

  function redo() {
    if (state.historyIdx >= state.history.length - 1) return;
    state.historyIdx++;
    applySnapshot(state.history[state.historyIdx]);
    syncHistoryBtns();
  }

  function syncHistoryBtns() {
    $('cmdUndoBtn').disabled = state.historyIdx <= 0;
    $('cmdRedoBtn').disabled = state.historyIdx >= state.history.length - 1;
  }

  function saveDraft() {
    if (!state.bgUrl) { toast('Nothing to save yet'); return; }
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        bgUrl: state.bgUrl,
        naturalW: state.naturalW,
        naturalH: state.naturalH,
        aspectRatio: state.aspectRatio,
        snap: JSON.parse(snapshotState())
      }));
      toast('💾 Draft saved to browser!');
    } catch (e) {
      toast('Draft too large for localStorage');
    }
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) { toast('No saved draft found'); return; }
      const d = JSON.parse(raw);
      state.aspectRatio = d.aspectRatio || 'original';
      loadImageFromUrl(d.bgUrl, {
        keepLayers: true,
        skipHistory: true,
        onLoaded: () => {
          applySnapshot(JSON.stringify(d.snap));
          resetHistory();
          toast('📂 Draft restored!');
        }
      });
    } catch (e) {
      toast('Could not restore draft');
    }
  }

  // ------------------------------------------------------------------------
  // 14. TEMPLATES, STICKERS, EMOJIS, AI WIZARD, CAPTION DECK & FORMATS
  // ------------------------------------------------------------------------
  function getAllTemplates() {
    const imgs = (window.EMOTEMPLATES && window.EMOTEMPLATES.templates) ? window.EMOTEMPLATES.templates : [];
    const vids = Array.isArray(window.MOOW_VIDEOS)
      ? window.MOOW_VIDEOS.map((v) => ({
          type: 'video',
          name: v.title,
          file: v.file.split('/').pop(),
          src: v.file,
          thumb: v.file,
          category: 'video',
          tags: v.tags || ['moow', 'video', 'webm']
        }))
      : [];
    return [...imgs, ...vids];
  }

  function applyCaptionPair(top, bot) {
    // Remove existing auto top/bottom text if user clicks a new viral pair cleanly
    const existingText = state.layers.filter((l) => l.type === 'text');
    if (existingText.length <= 2) {
      existingText.forEach((l) => removeLayer(l.id));
    }
    if (top) {
      createTextLayer({
        text: top,
        y: Math.round(state.stageH * 0.04)
      });
    }
    if (bot) {
      const fs = Math.max(22, Math.round(state.stageH * 0.085));
      createTextLayer({
        text: bot,
        y: Math.round(state.stageH * 0.78),
        h: Math.round(fs * 2.2)
      });
    }
    pushHistory();
    updateLayersUI();
  }

  function triggerMagicMeme() {
    const tpls = getAllTemplates();
    const pair = CAPTION_DECK[Math.floor(Math.random() * CAPTION_DECK.length)];
    const pick = tpls.length ? tpls[Math.floor(Math.random() * tpls.length)] : null;
    if (!pick) return;
    loadImageFromUrl(pick.src, {
      keepLayers: false,
      onLoaded: () => {
        applyCaptionPair(pair.top, pair.bot);
        playSfx('coin');
        toast('🎲 Magic Moow Meme generated!');
      }
    });
  }

  let tplVideoObserver = null;
  function renderTemplatesGrid(gridEl, searchVal, catVal, limit = 80) {
    const tpls = getAllTemplates();
    const q = (searchVal || '').trim().toLowerCase();
    const filtered = tpls.filter((t) => {
      if (catVal && catVal !== 'all' && t.category !== catVal) return false;
      if (!q) return true;
      return (t.name + ' ' + (t.tags || []).join(' ') + ' ' + t.category).toLowerCase().includes(q);
    });
    const slice = filtered.slice(0, limit);
    gridEl.innerHTML = slice.map((t) => {
      const isVideo = t.type === 'video' || /\.webm$/i.test(t.src || '');
      const thumbHtml = isVideo
        ? `<video class="tpl-video-thumb" data-src="${escapeHtml(t.src)}" width="200" height="200" preload="none" muted loop playsinline></video><span class="tpl-video-badge">▶ WEBM</span>`
        : `<img src="${escapeHtml(t.thumb || t.src)}" alt="${escapeHtml(t.name)}" loading="lazy">`;
      return `
      <button type="button" class="tpl-tile" data-src="${escapeHtml(t.src)}" data-vid="${isVideo ? '1' : '0'}" title="${escapeHtml(t.name)}">
        ${thumbHtml}
        <span class="tpl-tile-lbl">${escapeHtml(t.name)}</span>
      </button>`;
    }).join('') || '<div style="padding:16px;color:var(--mute);font-size:12px;">No matching templates</div>';

    if ('IntersectionObserver' in window) {
      if (!tplVideoObserver) {
        tplVideoObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            const vid = entry.target;
            if (entry.isIntersecting) {
              if (vid.dataset.src && !vid.getAttribute('src')) {
                vid.src = vid.dataset.src;
                vid.preload = 'metadata';
              }
              vid.play().catch(() => {});
            } else if (!vid.paused) {
              vid.pause();
            }
          });
        }, { rootMargin: '180px 0px' });
      }
      gridEl.querySelectorAll('video.tpl-video-thumb').forEach((v) => tplVideoObserver.observe(v));
    }

    gridEl.querySelectorAll('[data-src]').forEach((btn) => {
      btn.onclick = () => {
        loadImageFromUrl(btn.dataset.src, { isVideo: btn.dataset.vid === '1' });
        closeDialog('templatesDialog');
        playSfx('ping');
      };
    });
  }

  function renderStickersGrid() {
    const grid = $('drawerStickerGrid');
    const q = ($('drawerStickerSearch').value || '').trim().toLowerCase();
    const catBtn = $('drawerStickerCats').querySelector('.chip-btn.active');
    const cat = catBtn ? catBtn.dataset.cat : 'all';
    const list = (window.EMOSTICKERS || []).filter((s) => {
      if (cat !== 'all' && s.category !== cat) return false;
      if (!q) return true;
      return s.name.toLowerCase().includes(q);
    });
    grid.innerHTML = list.map((s) => `
      <button type="button" class="sticker-tile" data-stk="${escapeHtml(s.src)}" title="${escapeHtml(s.name)}">
        <img src="${escapeHtml(s.src)}" alt="${escapeHtml(s.name)}" loading="lazy">
      </button>`).join('');
    grid.querySelectorAll('[data-stk]').forEach((b) => {
      b.onclick = () => {
        const l = createStickerLayer(b.dataset.stk);
        setSelected(l.id);
        pushHistory();
        playSfx('ping');
      };
    });
  }

  function renderEmojiGrid(q = '') {
    const grid = $('emojiGrid');
    const groups = window.EMOJIS || [];
    const term = q.trim().toLowerCase();
    const out = [];
    for (const g of groups) {
      for (const [ch, kw] of g.items) {
        if (!term || kw.toLowerCase().includes(term)) out.push(ch);
        if (out.length >= 160) break;
      }
      if (out.length >= 160) break;
    }
    grid.innerHTML = out.map((ch) =>
      `<button type="button" class="sticker-tile" data-emo="${ch}" style="font-size:22px;padding:4px;">${ch}</button>`
    ).join('');
    grid.querySelectorAll('[data-emo]').forEach((b) => {
      b.onclick = () => {
        const ch = b.dataset.emo;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><text x="64" y="96" font-size="92" text-anchor="middle">${ch}</text></svg>`;
        const l = createStickerLayer('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), { label: ch });
        setSelected(l.id);
        pushHistory();
        closeDialog('emojiDialog');
      };
    });
  }

  function renderAiWizard() {
    const grid = $('aiResultsGrid');
    const topicVal = ($('aiTopicInput').value || '').trim();
    const activeChip = $('aiTopicChips').querySelector('.chip-btn.active')?.dataset.topic || 'moow';
    const vibe = $('aiVibeChips').querySelector('.chip-btn.active')?.dataset.vibe || 'chad';

    const TOPIC_LABELS = {
      moow: '$MOOW',
      noot: 'NINE LIVES',
      layerzero: 'ALGORAND',
      candle: 'GOD CANDLE',
      dip: 'THE DIP',
      diamond: 'DIAMOND PAWS',
      chart3am: '3AM CHARTS'
    };
    let results = [];
    if (!topicVal && AI_TOPICS[activeChip]?.[vibe]) {
      results = AI_TOPICS[activeChip][vibe];
    } else {
      const t = (topicVal || TOPIC_LABELS[activeChip] || activeChip).toUpperCase();
      if (vibe === 'sarcastic') {
        results = [
          { top: `EXPLAINING ${t} TO MY ACCOUNTANT`, bottom: 'LOOKS AT 1-MINUTE MOOW CANDLES 🤡📉', score: '99% VIRAL' },
          { top: `MY STRATEGY FOR ${t}`, bottom: 'VIBES, $MOOW & ZERO TAX 🐱☕', score: '97% VIRAL' }
        ];
      } else if (vibe === 'web3') {
        results = [
          { top: `${t} ON ALGORAND`, bottom: '2.8S PPOS FINALITY IN 1 POUNCE 🧠⚡', score: '99% VIRAL' },
          { top: `PERMISSIONLESS ${t}`, bottom: '0% TAX · 100% FAIR LAUNCH ON QWOOP.FUN 🅰️', score: '98% VIRAL' }
        ];
      } else if (vibe === 'rekt') {
        results = [
          { top: `FADED ${t} ON QWOOP.FUN`, bottom: 'CURRENTLY LIVING IN A CARDBOARD BOX 📦💀', score: '99% VIRAL' },
          { top: `SHORTED ${t} BEFORE LAUNCH`, bottom: 'COPIUM RESERVES CRITICALLY LOW 📉😭', score: '97% VIRAL' }
        ];
      } else if (vibe === 'oneliner') {
        results = [
          { top: `ALWAYS BET ON ${t}.`, bottom: '$MOOW NEVER MISSES. 🐱🚀', score: '99% VIRAL' },
          { top: `${t}.`, bottom: 'ALGORAND. QWOOP.FUN. ⚡', score: '98% VIRAL' }
        ];
      } else {
        results = [
          { top: `EVERYONE FADED ${t}`, bottom: 'THE ALGO CATS TOOK IT TO VALHALLA 🐱👑', score: '99% VIRAL' },
          { top: `${t} INITIALIZED`, bottom: 'DIAMOND PAWS LOCKED FOREVER 💎🐱', score: '98% VIRAL' }
        ];
      }
    }

    grid.innerHTML = results.map((r) => `
      <div class="dlg-card">
        <span class="px" style="font-size:10px;color:var(--studio-ok);">${r.score || '98% VIRAL'}</span>
        <div style="font-weight:800;font-size:13px;">${escapeHtml(r.top)}</div>
        <div style="font-size:12px;color:var(--mute);">${escapeHtml(r.bottom)}</div>
        <button type="button" class="cmd-btn primary apply-ai-btn" data-top="${escapeHtml(r.top)}" data-bot="${escapeHtml(r.bottom)}">⚡ Apply to Meme</button>
      </div>`).join('');

    grid.querySelectorAll('.apply-ai-btn').forEach((b) => {
      b.onclick = () => {
        const apply = () => {
          applyCaptionPair(b.dataset.top, b.dataset.bot);
          closeDialog('aiWizardDialog');
          toast('⚡ Applied AI caption!');
        };
        if (!hasBgLoaded()) {
          const tpls = getAllTemplates();
          const pick = tpls[Math.floor(Math.random() * tpls.length)];
          if (pick) loadImageFromUrl(pick.src, { onLoaded: apply });
        } else apply();
      };
    });
  }

  function renderCaptionDeck() {
    const grid = $('deckResultsGrid');
    const q = ($('deckSearchInput').value || '').trim().toLowerCase();
    const cat = $('deckCats').querySelector('.chip-btn.active')?.dataset.cat || 'all';
    const items = CAPTION_DECK.filter((c) => {
      if (cat !== 'all' && c.cat !== cat) return false;
      if (!q) return true;
      return (c.top + ' ' + c.bot).toLowerCase().includes(q);
    });
    grid.innerHTML = items.map((c) => `
      <button type="button" class="dlg-card deck-pick" data-top="${escapeHtml(c.top)}" data-bot="${escapeHtml(c.bot)}">
        <span class="px" style="font-size:9.5px;color:var(--mute);">${c.cat.toUpperCase()}</span>
        <strong style="font-size:13px;">${escapeHtml(c.top)}</strong>
        <span style="font-size:12px;color:var(--body-mute);">${escapeHtml(c.bot)}</span>
      </button>`).join('');
    grid.querySelectorAll('.deck-pick').forEach((b) => {
      b.onclick = () => {
        const apply = () => {
          applyCaptionPair(b.dataset.top, b.dataset.bot);
          closeDialog('captionDeckDialog');
          toast('📜 Caption applied!');
        };
        if (!hasBgLoaded()) {
          const tpls = getAllTemplates();
          const pick = tpls[Math.floor(Math.random() * tpls.length)];
          if (pick) loadImageFromUrl(pick.src, { onLoaded: apply });
        } else apply();
      };
    });
  }

  function applyViralFormat(fmt) {
    if (!hasBgLoaded()) {
      createBlankCanvas(1080, 1080, '#0a0a0a');
    }
    setTimeout(() => {
      if (fmt === 'twitter') {
        const l = createTextLayer({
          text: '@moowfun ✓\nNine lives on Algorand. $MOOW launching on qwoop.fun 🐱⚡',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: Math.round(state.stageH * 0.042),
          color: '#000000',
          strokeWidth: 0,
          shadow: false,
          bgPill: true,
          bgPillColor: '#ffffff',
          uppercase: false,
          align: 'left',
          x: Math.round(state.stageW * 0.06),
          y: Math.round(state.stageH * 0.05),
          w: Math.round(state.stageW * 0.88),
          h: Math.round(state.stageH * 0.2)
        });
        setSelected(l.id);
      } else if (fmt === 'breaking') {
        const l = createTextLayer({
          text: '🚨 BREAKING: MOOW ($MOOW) TAKES OVER ALGORAND',
          fontFamily: "'Space Mono', monospace",
          fontSize: Math.round(state.stageH * 0.038),
          color: '#ffffff',
          strokeWidth: 0,
          bgPill: true,
          bgPillColor: '#dc2626',
          x: 0,
          y: Math.round(state.stageH * 0.82),
          w: state.stageW,
          h: Math.round(state.stageH * 0.14)
        });
        setSelected(l.id);
      } else if (fmt === 'caption_header') {
        const l = createTextLayer({
          text: 'POV: YOU CAUGHT $MOOW IN THE QWOOP WINDOW',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: Math.round(state.stageH * 0.05),
          color: '#000000',
          strokeWidth: 0,
          shadow: false,
          bgPill: true,
          bgPillColor: '#ffffff',
          x: Math.round(state.stageW * 0.04),
          y: Math.round(state.stageH * 0.03),
          w: Math.round(state.stageW * 0.92),
          h: Math.round(state.stageH * 0.14)
        });
        setSelected(l.id);
      } else if (fmt === 'certified_bull') {
        const l = createStampLayer('diamond');
        if (l) { l.x = Math.round(state.stageW * 0.52); l.y = Math.round(state.stageH * 0.06); applyLayerStyle(l); setSelected(l.id); }
      } else if (fmt === 'battle_split') {
        createTextLayer({ text: 'PAPER PAWS FOLD EARLY ❌', bgPill: true, bgPillColor: '#dc2626', strokeWidth: 0, fontSize: Math.round(state.stageH * 0.048), y: Math.round(state.stageH * 0.04), h: Math.round(state.stageH * 0.12) });
        createTextLayer({ text: 'DIAMOND PAWS NEVER BLINK ✅', bgPill: true, bgPillColor: '#16a34a', strokeWidth: 0, fontSize: Math.round(state.stageH * 0.048), y: Math.round(state.stageH * 0.82), h: Math.round(state.stageH * 0.12) });
      }
      pushHistory();
      closeDialog('formatsDialog');
      toast('📰 Format applied!');
    }, 60);
  }

  function setupFiltersModal() {
    const presetsEl = $('modalFilterPresets');
    presetsEl.innerHTML = Object.keys(FILTER_PRESETS).map((k) =>
      `<button type="button" class="chip-btn ${k === state.activeQuickFilter ? 'active' : ''}" data-preset="${k}">${k}</button>`
    ).join('');
    presetsEl.querySelectorAll('[data-preset]').forEach((b) => {
      b.onclick = () => {
        state.activeQuickFilter = b.dataset.preset;
        state.filters = { ...FILTER_PRESETS[b.dataset.preset] };
        applyFiltersToStage();
        setupFiltersModal();
        pushHistory();
      };
    });

    const defs = [
      ['brightness', 'Brightness', 30, 200, 100, '%'],
      ['contrast', 'Contrast', 40, 240, 100, '%'],
      ['saturate', 'Saturation', 0, 260, 100, '%'],
      ['temp', 'Temperature', -100, 100, 0, ''],
      ['hue', 'Hue Shift', 0, 360, 0, '°'],
      ['sepia', 'Sepia', 0, 100, 0, '%'],
      ['grayscale', 'Grayscale', 0, 100, 0, '%'],
      ['fade', 'Matte Fade', 0, 100, 0, '%'],
      ['sharpen', 'Sharpen', 0, 100, 0, '%'],
      ['chromatic', 'RGB Split', 0, 12, 0, 'px'],
      ['vignette', 'Vignette', 0, 100, 0, '%'],
      ['noise', 'Film Grain', 0, 100, 0, '%'],
      ['scanlines', 'CRT Scanlines', 0, 100, 0, '%']
    ];
    const slidersEl = $('modalFilterSliders');
    slidersEl.innerHTML = defs.map(([k, lbl, min, max, , unit]) => `
      <div class="field-row">
        <div class="field-head"><label for="flt_${k}">${lbl.toUpperCase()}</label><span class="field-val" id="fltVal_${k}">${state.filters[k]}${unit}</span></div>
        <input type="range" class="studio-range" id="flt_${k}" min="${min}" max="${max}" value="${state.filters[k]}">
      </div>`).join('');
    initAllSliders(slidersEl);
    defs.forEach(([k, , , , , unit]) => {
      $('flt_' + k).addEventListener('input', (e) => {
        state.filters[k] = Number(e.target.value);
        $('fltVal_' + k).textContent = state.filters[k] + unit;
        applyFiltersToStage();
      });
      $('flt_' + k).addEventListener('change', () => pushHistory());
    });
  }

  function setupAnimateModal() {
    let target = 'canvas';
    let activeCat = 'all';
    const renderTargets = () => {
      const box = $('animTargetChips');
      box.innerHTML = `<button type="button" class="chip-btn ${target === 'canvas' ? 'active' : ''}" data-t="canvas">🖼️ Canvas / Background</button>` +
        state.layers.map((l) => `<button type="button" class="chip-btn ${target === l.id ? 'active' : ''}" data-t="${l.id}">Layer: ${escapeHtml((l.text || l.type).slice(0, 14))}</button>`).join('');
      box.querySelectorAll('[data-t]').forEach((b) => {
        b.onclick = () => {
          target = b.dataset.t === 'canvas' ? 'canvas' : Number(b.dataset.t);
          renderTargets();
          renderAnimGrid();
        };
      });
    };

    const catChips = $('animCatChips');
    if (catChips) {
      catChips.querySelectorAll('[data-acat]').forEach((b) => {
        b.onclick = () => {
          catChips.querySelectorAll('[data-acat]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          activeCat = b.dataset.acat;
          renderAnimGrid();
        };
      });
    }

    const renderAnimGrid = () => {
      const grid = $('animStudioGrid');
      const cur = target === 'canvas' ? state.activeAnimEffect : (state.layers.find((l) => l.id === target)?.animEffect || 'none');
      const list = ANIM_EFFECTS.filter((a) => {
        const scopeOk = target === 'canvas' ? (a.scope === 'both' || a.scope === 'canvas') : (a.scope === 'both' || a.scope === 'layer');
        const catOk = activeCat === 'all' || a.cat === 'all' || a.cat === activeCat;
        return scopeOk && catOk;
      });
      grid.innerHTML = list.map((a) => `
        <button type="button" class="fx-opt-btn ${cur === a.id ? 'active' : ''}" data-anim="${a.id}">
          <span>${a.icon}</span><span>${a.name}</span>
        </button>`).join('');
      grid.querySelectorAll('[data-anim]').forEach((b) => {
        b.onclick = () => {
          if (target === 'canvas') state.activeAnimEffect = b.dataset.anim;
          else {
            const l = state.layers.find((x) => x.id === target);
            if (l) l.animEffect = b.dataset.anim;
          }
          renderAnimGrid();
          pushHistory();
          toast('Animation: ' + b.dataset.anim);
        };
      });
    };

    renderTargets();
    renderAnimGrid();
  }

  // ------------------------------------------------------------------------
  // 15. INITIALIZATION & EVENT WIRING
  // ------------------------------------------------------------------------
  function init() {
    setupDialogs();
    initAllSliders();
    setupColorStudio();
    setupDrawCanvas();
    bindQuickBar();
    startAnimationLoop();

    // Hub events
    $('hubBrowseTemplatesBtn').onclick = () => {
      $('modalTplCats').querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('active', x.dataset.cat === 'all'));
      renderTemplatesGrid($('modalTplGrid'), '', 'all', 1200);
      openDialog('templatesDialog');
    };
    $('hubAllArtsBtn').onclick = $('hubBrowseTemplatesBtn').onclick;
    if ($('hubAllTemplatesBtn')) {
      $('hubAllTemplatesBtn').onclick = () => {
        $('modalTplCats').querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('active', x.dataset.cat === 'template'));
        renderTemplatesGrid($('modalTplGrid'), '', 'template', 1200);
        openDialog('templatesDialog');
      };
    }

    // Hub WebM Video Showcase strip
    const hubVideoGrid = $('hubVideoGrid');
    const studioVids = Array.isArray(window.MOOW_VIDEOS) ? window.MOOW_VIDEOS : [];
    if (hubVideoGrid && studioVids.length) {
      if ($('hubVideoCountTag')) $('hubVideoCountTag').textContent = `[ ${studioVids.length} WEBM CLIPS ]`;
      if ($('hubAllVideosBtn')) {
        $('hubAllVideosBtn').textContent = `EDIT ALL ${studioVids.length} WEBM ↗`;
        $('hubAllVideosBtn').onclick = () => {
          $('modalTplCats').querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('active', x.dataset.cat === 'video'));
          renderTemplatesGrid($('modalTplGrid'), '', 'video', 1200);
          openDialog('templatesDialog');
        };
      }
      let hubSpot = studioVids.filter((v) => v.featured).slice(0, 4);
      if (hubSpot.length < 4) hubSpot = studioVids.slice(0, 4);
      hubVideoGrid.innerHTML = hubSpot.map((v) => `
        <button type="button" class="welcome-thumb-card" data-quick-video="${escapeHtml(v.file)}">
          <video data-src="${escapeHtml(v.file)}" width="240" height="240" preload="none" muted loop playsinline aria-label="${escapeHtml(v.title)}"></video>
          <span class="tpl-video-badge">▶ WEBM</span>
          <span class="welcome-thumb-cap">${escapeHtml(v.title)}</span>
        </button>`).join('');
      if ('IntersectionObserver' in window) {
        const hvObs = new IntersectionObserver((entries) => {
          entries.forEach((en) => {
            const vd = en.target;
            if (en.isIntersecting) {
              if (vd.dataset.src && !vd.getAttribute('src')) {
                vd.src = vd.dataset.src;
                vd.preload = 'metadata';
              }
              vd.play().catch(() => {});
            } else if (!vd.paused) {
              vd.pause();
            }
          });
        }, { rootMargin: '180px 0px' });
        hubVideoGrid.querySelectorAll('video[data-src]').forEach((vd) => hvObs.observe(vd));
      }
      hubVideoGrid.querySelectorAll('[data-quick-video]').forEach((b) => {
        b.onclick = () => loadVideoFromUrl(b.dataset.quickVideo);
      });
    }
    $('hubRandomMemeBtn').onclick = triggerMagicMeme;
    $('hubAiWizardBtn').onclick = () => { renderAiWizard(); openDialog('aiWizardDialog'); };
    $('hubDeckBtn').onclick = () => { renderCaptionDeck(); openDialog('captionDeckDialog'); };
    $('hubFormatsBtn').onclick = () => openDialog('formatsDialog');
    $('hubLoadDraftBtn').onclick = loadDraft;

    // Upload / Drop / Paste
    const drop = $('dropZone');
    drop.onclick = () => $('bgFileInput').click();
    drop.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('bgFileInput').click(); } };
    drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('drag-over'); };
    drop.ondragleave = () => drop.classList.remove('drag-over');
    drop.ondrop = (e) => {
      e.preventDefault(); drop.classList.remove('drag-over');
      if (e.dataTransfer?.files?.[0]) loadImageFromFile(e.dataTransfer.files[0]);
    };
    $('bgFileInput').onchange = (e) => {
      if (e.target.files?.[0]) loadImageFromFile(e.target.files[0]);
      e.target.value = '';
    };
    $('overlayFileInput').onchange = (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        const l = createStickerLayer(r.result, { label: f.name });
        setSelected(l.id); pushHistory();
      };
      r.readAsDataURL(f);
      e.target.value = '';
    };
    window.addEventListener('paste', (e) => {
      const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
      if (item) loadImageFromFile(item.getAsFile());
    });

    // Blank presets & tone chips
    $('hubToneRow').querySelectorAll('[data-tone]').forEach((b) => {
      b.onclick = () => {
        $('hubToneRow').querySelectorAll('[data-tone]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        hubTone = b.dataset.tone;
      };
    });
    document.querySelectorAll('[data-blank]').forEach((b) => {
      b.onclick = () => {
        const [w, h] = b.dataset.blank.split('x').map(Number);
        createBlankCanvas(w, h, hubTone);
      };
    });

    // Quick thumbnail cards & 1-tap starters
    document.querySelectorAll('[data-quick-src]').forEach((b) => {
      b.onclick = () => loadImageFromUrl(b.dataset.quickSrc);
    });
    $('hubStartersGrid').querySelectorAll('.starter-pill').forEach((b) => {
      b.onclick = () => {
        const tpls = getAllTemplates();
        const pick = tpls[Math.floor(Math.random() * Math.min(30, tpls.length))] || { src: 'memes/moow-art-1.jpg' };
        loadImageFromUrl(pick.src, {
          onLoaded: () => applyCaptionPair(b.dataset.top, b.dataset.bot)
        });
      };
    });

    // Command Bar
    $('cmdBackHubBtn').onclick = returnToHub;
    $('cmdRatioPills').querySelectorAll('[data-ratio]').forEach((b) => {
      b.onclick = () => {
        state.aspectRatio = b.dataset.ratio;
        syncRatioPills();
        fitStageToViewport();
      };
    });
    $('cmdUndoBtn').onclick = undo;
    $('cmdRedoBtn').onclick = redo;
    $('cmdTopBottomBtn').onclick = () => {
      applyCaptionPair('TOP TEXT', 'BOTTOM TEXT');
      toast('Classic Top & Bottom added');
    };
    $('cmdMagicBtn').onclick = triggerMagicMeme;
    $('cmdAiBtn').onclick = () => { renderAiWizard(); openDialog('aiWizardDialog'); };
    $('cmdFormatsBtn').onclick = () => openDialog('formatsDialog');
    $('cmdFiltersBtn').onclick = () => { setupFiltersModal(); openDialog('filtersDialog'); };
    $('cmdDeepFryBtn').onclick = () => {
      const isFried = state.activeQuickFilter === 'DeepFry';
      state.activeQuickFilter = isFried ? 'Clear' : 'DeepFry';
      state.filters = { ...(isFried ? DEFAULT_FILTERS : FILTER_PRESETS.DeepFry) };
      $('cmdDeepFryBtn').classList.toggle('primary', !isFried);
      applyFiltersToStage();
      pushHistory();
      toast(isFried ? 'Deep Fry off' : '🔥 Deep Fried!');
    };
    $('cmdAnimateBtn').onclick = () => { setupAnimateModal(); openDialog('animateDialog'); };
    const cmpBtn = $('cmdCompareBtn');
    const setCompare = (on) => stageFrame.classList.toggle('compare-raw', on);
    cmpBtn.addEventListener('pointerdown', () => setCompare(true));
    cmpBtn.addEventListener('pointerup', () => setCompare(false));
    cmpBtn.addEventListener('pointerleave', () => setCompare(false));
    cmpBtn.addEventListener('pointercancel', () => setCompare(false));
    stageViewport.addEventListener('wheel', (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      state.zoom = Math.max(0.4, Math.min(2.2, +(state.zoom + delta).toFixed(2)));
      fitStageToViewport();
    }, { passive: false });
    $('cmdCopyBtn').onclick = copyMemeToClipboard;
    $('cmdExportBtn').onclick = openExportModal;
    if ($('navExportBtn')) $('navExportBtn').onclick = openExportModal;
    if ($('mobExportBtn')) {
      $('mobExportBtn').onclick = () => {
        const md = $('mobDrawer');
        if (md) md.classList.remove('open');
        openExportModal();
      };
    }
    if ($('mobBackHubBtn')) {
      $('mobBackHubBtn').onclick = () => {
        const md = $('mobDrawer');
        if (md) md.classList.remove('open');
        returnToHub();
      };
    }
    // Mutual exclusion on mobile: opening drawer closes inspector and vice-versa
    const origRailHandlers = $('studioRail').querySelectorAll('[data-rail]');
    origRailHandlers.forEach((b) => {
      b.addEventListener('click', () => {
        if (window.innerWidth <= 1120) {
          $('studioInspector').classList.add('mobile-collapsed');
        }
      });
    });
    $('cmdToggleInspBtn').onclick = () => {
      const insp = $('studioInspector');
      const willOpen = insp.classList.contains('mobile-collapsed');
      insp.classList.toggle('mobile-collapsed');
      if (willOpen && window.innerWidth <= 900) {
        $('studioDrawer').classList.add('collapsed');
        $('studioRail').querySelectorAll('[data-rail]').forEach((x) => x.classList.remove('active'));
      }
    };
    if ($('inspectorCloseBtn')) {
      $('inspectorCloseBtn').onclick = () => {
        $('studioInspector').classList.add('mobile-collapsed');
      };
    }

    // Left Rail & Drawer
    const drawerTitles = {
      templates: ['🖼️', 'TEMPLATES'],
      text: ['Aa', 'TEXT & CAPTIONS'],
      stickers: ['🐱', 'STICKERS & EMOJIS'],
      fx: ['✨', 'FX & FRAMES'],
      animate: ['🎞️', 'ANIMATE'],
      draw: ['✏️', 'DRAW & SHAPES'],
      formats: ['📰', 'VIRAL FORMATS'],
      layout: ['📐', 'CANVAS LAYOUT'],
      layers: ['📑', 'LAYERS']
    };
    $('studioRail').querySelectorAll('[data-rail]').forEach((b) => {
      b.onclick = () => {
        const tab = b.dataset.rail;
        const wasActive = b.classList.contains('active') && !$('studioDrawer').classList.contains('collapsed');
        $('studioRail').querySelectorAll('[data-rail]').forEach((x) => x.classList.remove('active'));
        if (wasActive) {
          $('studioDrawer').classList.add('collapsed');
          return;
        }
        b.classList.add('active');
        $('studioDrawer').classList.remove('collapsed');
        const [ic, tt] = drawerTitles[tab] || ['🖼️', 'STUDIO'];
        $('drawerHeadIcon').textContent = ic;
        $('drawerHeadTitle').textContent = tt;
        document.querySelectorAll('.drawer-panel').forEach((p) => p.classList.remove('active'));
        $('panel' + tab[0].toUpperCase() + tab.slice(1)).classList.add('active');
        if (tab === 'templates') renderTemplatesGrid($('drawerTplGrid'), $('drawerTplSearch').value, $('drawerTplCats').querySelector('.active')?.dataset.cat || 'all', 120);
        if (tab === 'stickers') renderStickersGrid();
        if (tab === 'layers') updateLayersUI();
      };
    });
    $('drawerCloseBtn').onclick = () => {
      $('studioDrawer').classList.add('collapsed');
      $('studioRail').querySelectorAll('[data-rail]').forEach((x) => x.classList.remove('active'));
    };
    $('railHelpBtn').onclick = () => openDialog('shortcutsDialog');

    // Drawer Panels Actions
    $('drawerTplSearch').oninput = () => renderTemplatesGrid($('drawerTplGrid'), $('drawerTplSearch').value, $('drawerTplCats').querySelector('.active')?.dataset.cat || 'all', 120);
    $('drawerTplCats').querySelectorAll('[data-cat]').forEach((b) => {
      b.onclick = () => {
        $('drawerTplCats').querySelectorAll('[data-cat]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        renderTemplatesGrid($('drawerTplGrid'), $('drawerTplSearch').value, b.dataset.cat, 120);
      };
    });
    $('drawerUploadBgBtn').onclick = () => $('bgFileInput').click();
    $('drawerAllTplModalBtn').onclick = () => {
      const cat = $('drawerTplCats').querySelector('.active')?.dataset.cat || 'all';
      $('modalTplCats').querySelectorAll('[data-cat]').forEach((x) => x.classList.toggle('active', x.dataset.cat === cat));
      renderTemplatesGrid($('modalTplGrid'), '', cat, 1200);
      openDialog('templatesDialog');
    };
    $('drawerCollageRow').querySelectorAll('[data-collage]').forEach((b) => {
      b.onclick = () => {
        $('drawerCollageRow').querySelectorAll('[data-collage]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        setCollageLayout(b.dataset.collage);
      };
    });
    $('drawerFillCollageBtn').onclick = () => {
      if (state.collageLayout === '1') {
        $('drawerCollageRow').querySelector('[data-collage="2h"]').click();
      }
      const count = state.collageLayout === '4g' ? 4 : 2;
      const tpls = getAllTemplates();
      for (let i = 0; i < count; i++) {
        const pick = tpls[Math.floor(Math.random() * tpls.length)];
        if (pick) {
          const im = new Image();
          im.src = pick.src;
          state.collageSlots[i] = { url: pick.src, img: im };
        }
      }
      setTimeout(renderCollageGrid, 80);
      toast('🎲 Filled collage panels!');
    };

    $('drawerAddHeadlineBtn').onclick = () => { const l = createTextLayer(); setSelected(l.id); pushHistory(); };
    $('drawerAddSubBtn').onclick = () => {
      const l = createTextLayer({ text: 'SUB-PUNCHLINE', fontSize: 28, y: Math.round(state.stageH * 0.45), h: 56 });
      setSelected(l.id); pushHistory();
    };
    $('drawerAddSpeechBtn').onclick = () => { const l = createSpeechLayer(); setSelected(l.id); pushHistory(); };
    $('drawerOpenFormatsBtn').onclick = () => openDialog('formatsDialog');
    const renderHeaderBar = () => {
      const bar = $('stageCaptionBar');
      if (!bar) return;
      if (state.headerBarMode === 'none') {
        bar.className = 'stage-caption-bar';
        bar.textContent = '';
        return;
      }
      bar.className = `stage-caption-bar active theme-${state.headerBarMode}`;
      bar.style.fontSize = Math.max(14, Math.round(state.stageW * 0.04)) + 'px';
      bar.textContent = state.headerBarText || '';
    };
    $('drawerHeaderBarRow').querySelectorAll('[data-hbar]').forEach((b) => {
      b.onclick = () => {
        $('drawerHeaderBarRow').querySelectorAll('[data-hbar]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        state.headerBarMode = b.dataset.hbar;
        renderHeaderBar();
        pushHistory();
      };
    });
    $('drawerHeaderBarInput').oninput = (e) => {
      state.headerBarText = e.target.value;
      if (state.headerBarMode === 'none') {
        state.headerBarMode = 'white';
        $('drawerHeaderBarRow').querySelectorAll('[data-hbar]').forEach((x) => x.classList.toggle('active', x.dataset.hbar === 'white'));
      }
      renderHeaderBar();
    };
    $('drawerAiWizardBtn').onclick = () => { renderAiWizard(); openDialog('aiWizardDialog'); };
    $('drawerDeckBtn').onclick = () => { renderCaptionDeck(); openDialog('captionDeckDialog'); };
    $('drawerRollCapBtn').onclick = () => {
      const pair = CAPTION_DECK[Math.floor(Math.random() * CAPTION_DECK.length)];
      applyCaptionPair(pair.top, pair.bot);
    };
    $('drawerQuickCaps').querySelectorAll('.quick-cap-item').forEach((b) => {
      b.onclick = () => applyCaptionPair(b.dataset.top, b.dataset.bot);
    });

    $('drawerStickerSearch').oninput = renderStickersGrid;
    $('drawerStickerCats').querySelectorAll('[data-cat]').forEach((b) => {
      b.onclick = () => {
        $('drawerStickerCats').querySelectorAll('[data-cat]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        renderStickersGrid();
      };
    });
    $('drawerUploadStickerBtn').onclick = () => $('overlayFileInput').click();
    $('drawerEmojiPickerBtn').onclick = () => { renderEmojiGrid(''); openDialog('emojiDialog'); };
    $('drawerCryptoStamps').querySelectorAll('[data-stamp]').forEach((b) => {
      b.onclick = () => {
        const l = createStampLayer(b.dataset.stamp);
        if (l) { setSelected(l.id); pushHistory(); playSfx('ping'); }
      };
    });
    $('customBadgeAddBtn').onclick = () => {
      const txt = ($('customBadgeInput').value || '').trim() || '$MOOW';
      const style = $('customBadgeStyle').value;
      const themes = {
        mono: { bg: '#000000', fg: '#ffffff', border: '#ffffff' },
        gold: { bg: '#ffd700', fg: '#000000', border: '#000000' },
        cyber: { bg: '#0a0a0a', fg: '#00ffcc', border: '#00ffcc' },
        red: { bg: '#dc2626', fg: '#ffffff', border: '#000000' }
      };
      const t = themes[style] || themes.mono;
      const svgW = Math.max(220, txt.length * 18 + 60);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="68" viewBox="0 0 ${svgW} 68"><rect x="3" y="3" width="${svgW - 6}" height="62" rx="12" fill="${t.bg}" stroke="${t.border}" stroke-width="5"/><text x="${svgW / 2}" y="42" font-family="Arial, sans-serif" font-weight="900" font-size="24" text-anchor="middle" fill="${t.fg}">${escapeHtml(txt)}</text></svg>`;
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      const w = Math.min(Math.round(state.stageW * 0.6), Math.round(svgW * 0.75));
      const l = createStickerLayer(url, { w, h: Math.round(w * (68 / svgW)), label: txt });
      setSelected(l.id);
      pushHistory();
      playSfx('ping');
    };
    $('statusGridBtn').onclick = () => {
      const on = $('stageThirdsGrid').classList.toggle('on');
      $('statusGridBtn').style.background = on ? 'var(--inv-bg)' : '';
      $('statusGridBtn').style.color = on ? 'var(--inv-ink)' : '';
    };

    // FX Drawer
    $('drawerFineTuneFxBtn').onclick = () => { setupFiltersModal(); openDialog('filtersDialog'); };
    $('drawerQuickFilters').querySelectorAll('[data-qfx]').forEach((b) => {
      b.onclick = () => {
        $('drawerQuickFilters').querySelectorAll('[data-qfx]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        state.activeQuickFilter = b.dataset.qfx;
        state.filters = { ...FILTER_PRESETS[b.dataset.qfx] };
        applyFiltersToStage(); pushHistory();
      };
    });
    $('drawerOverlaysGrid').querySelectorAll('[data-fxoverlay]').forEach((b) => {
      b.onclick = () => {
        $('drawerOverlaysGrid').querySelectorAll('[data-fxoverlay]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        state.activeOverlay = b.dataset.fxoverlay;
        renderFxCanvas(); pushHistory();
      };
    });
    $('drawerFramesGrid').querySelectorAll('[data-frame]').forEach((b) => {
      b.onclick = () => {
        $('drawerFramesGrid').querySelectorAll('[data-frame]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        state.activeFrame = b.dataset.frame;
        renderFxCanvas(); pushHistory();
      };
    });
    $('drawerBgFitRow').querySelectorAll('[data-bgfit]').forEach((b) => {
      b.onclick = () => {
        $('drawerBgFitRow').querySelectorAll('[data-bgfit]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        state.bgFit = b.dataset.bgfit;
        applyBgTransform();
      };
    });
    $('drawerBgZoom').oninput = (e) => {
      state.bgZoom = Number(e.target.value);
      $('drawerBgZoomVal').textContent = state.bgZoom + '%';
      applyBgTransform();
    };
    $('drawerFlipHBtn').onclick = () => {
      state.flipH = !state.flipH;
      applyBgTransform();
      pushHistory();
    };
    $('drawerFlipVBtn').onclick = () => {
      state.flipV = !state.flipV;
      applyBgTransform();
      pushHistory();
    };
    const applyWmSelection = (wmMode) => {
      if (wmMode === 'custom') {
        const val = window.prompt('Custom Watermark Text:', state.customWatermark || '$MOOW');
        if (val === null) return false;
        state.customWatermark = val.trim() || '$MOOW';
      }
      state.watermarkMode = wmMode;
      syncWatermarkControls();
      renderFxCanvas();
      return true;
    };

    $('drawerWatermarkGrid').querySelectorAll('[data-wm]').forEach((b) => {
      b.onclick = () => {
        if (applyWmSelection(b.dataset.wm)) pushHistory();
      };
    });
    if ($('drawerWmCornerRow')) {
      $('drawerWmCornerRow').querySelectorAll('[data-wmc]').forEach((b) => {
        b.onclick = () => {
          state.watermarkCorner = b.dataset.wmc;
          if (state.watermarkMode === 'none') state.watermarkMode = 'corner-token';
          syncWatermarkControls();
          renderFxCanvas();
          pushHistory();
        };
      });
    }

    // Animate Drawer
    $('drawerAnimPlayBtn').onclick = () => {
      state.animPaused = !state.animPaused;
      $('drawerAnimPlayBtn').textContent = state.animPaused ? '▶ PLAY' : '⏸ PAUSE';
      if (state.bgMediaType === 'video' && stageBgVideo) {
        if (state.animPaused) stageBgVideo.pause();
        else stageBgVideo.play().catch(() => {});
      }
    };
    $('drawerOpenAnimStudioBtn').onclick = () => { setupAnimateModal(); openDialog('animateDialog'); };
    $('drawerAnimQuickGrid').querySelectorAll('[data-anim]').forEach((b) => {
      b.onclick = () => {
        $('drawerAnimQuickGrid').querySelectorAll('[data-anim]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        state.activeAnimEffect = b.dataset.anim;
        pushHistory();
      };
    });
    $('drawerAnimSpeed').oninput = (e) => {
      state.animSpeed = Number(e.target.value);
      $('drawerAnimSpeedVal').textContent = state.animSpeed.toFixed(2).replace(/\.00$/, '.0') + '×';
    };
    $('drawerAnimIntensity').oninput = (e) => {
      state.animIntensity = Number(e.target.value);
      $('drawerAnimIntensityVal').textContent = state.animIntensity + '%';
    };

    // Draw, Formats & Layout Rail Panels
    if ($('drawerDrawToolGrid')) {
      $('drawerDrawToolGrid').querySelectorAll('[data-dtool]').forEach((b) => {
        b.onclick = () => {
          $('drawerDrawToolGrid').querySelectorAll('[data-dtool]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          setActiveTool(b.dataset.dtool);
        };
      });
    }
    if ($('drawerBrushSize')) {
      $('drawerBrushSize').oninput = (e) => {
        state.brushSize = Number(e.target.value);
        $('drawerBrushSizeVal').textContent = state.brushSize + 'px';
        refreshSliderVars(e.target);
      };
    }
    if ($('drawerBrushSwatches')) {
      $('drawerBrushSwatches').querySelectorAll('[data-color]').forEach((b) => {
        b.onclick = () => {
          state.brushColor = b.dataset.color;
          $('drawerBrushSwatches').querySelectorAll('[data-color]').forEach((x) => x.classList.toggle('active', x === b));
          toast('Ink color: ' + state.brushColor);
        };
      });
    }
    if ($('drawerClearDrawBtn')) {
      $('drawerClearDrawBtn').onclick = () => {
        state.layers = state.layers.filter((l) => l.type !== 'brush' && l.type !== 'shape');
        stageLayersEl.querySelectorAll('.stage-layer').forEach((el) => {
          const lid = Number(el.dataset.id);
          if (!state.layers.some((l) => l.id === lid)) el.remove();
        });
        updateSelectorBox(); updateLayersUI(); pushHistory();
        toast('🧹 Cleared drawn strokes & shapes');
      };
    }
    if ($('drawerFormatBtns')) {
      $('drawerFormatBtns').querySelectorAll('[data-dformat]').forEach((b) => {
        b.onclick = () => applyViralFormat(b.dataset.dformat);
      });
    }
    if ($('drawerSignalPills')) {
      $('drawerSignalPills').querySelectorAll('[data-sig]').forEach((b) => {
        b.onclick = () => {
          const [txt, style] = b.dataset.sig.split('|');
          const bgMap = { mono: '#000000', gold: '#f59e0b', cyber: '#10b981', red: '#dc2626' };
          const fgMap = { mono: '#ffffff', gold: '#000000', cyber: '#000000', red: '#ffffff' };
          const l = createTextLayer({
            text: txt,
            bgPill: true,
            bgPillColor: bgMap[style] || '#000000',
            color: fgMap[style] || '#ffffff',
            strokeWidth: 0,
            fontSize: Math.max(18, Math.round(state.stageH * 0.048)),
            y: Math.round(state.stageH * 0.78),
            h: Math.max(46, Math.round(state.stageH * 0.11))
          });
          setSelected(l.id); pushHistory();
        };
      });
    }
    if ($('drawerMagicBtn')) $('drawerMagicBtn').onclick = triggerMagicMeme;
    if ($('drawerOpenAiBtn')) $('drawerOpenAiBtn').onclick = () => { renderAiWizard(); openDialog('aiWizardDialog'); };
    if ($('drawerRatioBtns')) {
      $('drawerRatioBtns').querySelectorAll('[data-dratio]').forEach((b) => {
        b.onclick = () => {
          $('drawerRatioBtns').querySelectorAll('[data-dratio]').forEach((x) => x.classList.remove('active'));
          b.classList.add('active');
          state.aspectRatio = b.dataset.dratio;
          syncRatioPills();
          fitStageToViewport();
        };
      });
    }
    if ($('drawerBgSwatches')) {
      $('drawerBgSwatches').querySelectorAll('[data-bgcolor]').forEach((b) => {
        b.onclick = () => {
          state.bgColor = b.dataset.bgcolor;
          stageBgLayer.style.backgroundColor = state.bgColor;
          $('drawerBgSwatches').querySelectorAll('[data-bgcolor]').forEach((x) => x.classList.toggle('active', x === b));
          pushHistory();
        };
      });
    }
    if ($('drawerCenterLayerBtn')) {
      $('drawerCenterLayerBtn').onclick = () => {
        const l = state.layers.find((x) => x.id === state.selectedId);
        if (!l) { toast('Select a layer first'); return; }
        l.x = Math.round((state.stageW - l.w) / 2);
        l.y = Math.round((state.stageH - l.h) / 2);
        applyLayerStyle(l); updateSelectorBox(); pushHistory();
        toast('⌖ Layer centered!');
      };
    }
    if ($('drawerToggleGridBtn') && $('statusGridBtn')) {
      $('drawerToggleGridBtn').onclick = () => $('statusGridBtn').click();
    }
    if ($('drawerSwapBgBtn')) {
      $('drawerSwapBgBtn').onclick = () => $('statusSwapTplBtn').click();
    }
    if ($('drawerResetLayersBtn')) {
      $('drawerResetLayersBtn').onclick = () => $('statusClearBtn').click();
    }

    // Tool Strip & Status Bar
    $('toolStrip').querySelectorAll('[data-tool]').forEach((b) => {
      b.onclick = () => setActiveTool(b.dataset.tool);
    });
    $('statusSwapTplBtn').onclick = () => {
      const tpls = getAllTemplates();
      const pick = tpls[Math.floor(Math.random() * tpls.length)];
      if (pick) loadImageFromUrl(pick.src, { keepLayers: true });
    };
    $('statusClearBtn').onclick = () => {
      state.layers = []; state.selectedId = null; stageLayersEl.replaceChildren();
      updateSelectorBox(); updateQuickBar(); updateInspectorUI(); updateLayersUI(); pushHistory();
    };
    $('zoomOutBtn').onclick = () => { state.zoom = Math.max(0.4, +(state.zoom - 0.15).toFixed(2)); fitStageToViewport(); };
    $('zoomInBtn').onclick = () => { state.zoom = Math.min(2.2, +(state.zoom + 0.15).toFixed(2)); fitStageToViewport(); };
    $('zoomFitBtn').onclick = () => { state.zoom = 1; fitStageToViewport(); };

    // Inspector Tabs & Quick Actions
    document.querySelectorAll('.insp-tab').forEach((b) => {
      b.onclick = () => switchInspectorTab(b.dataset.itab);
    });
    $('inspQuickAddTextBtn').onclick = () => { const l = createTextLayer(); setSelected(l.id); pushHistory(); };
    $('inspQuickAddStickerBtn').onclick = () => $('studioRail').querySelector('[data-rail="stickers"]').click();
    $('inspSaveDraftBtn').onclick = saveDraft;
    $('drawerSaveDraftBtn').onclick = saveDraft;
    $('inspLoadDraftBtn').onclick = loadDraft;
    $('drawerLoadDraftBtn').onclick = loadDraft;
    $('inspShowAllBtn').onclick = () => {
      state.layers.forEach((l) => { l.hidden = false; l.locked = false; applyLayerStyle(l); });
      updateLayersUI(); pushHistory();
    };
    $('inspClearAllBtn').onclick = $('statusClearBtn').onclick;

    // Modals wiring
    $('modalTplSearch').oninput = () => renderTemplatesGrid($('modalTplGrid'), $('modalTplSearch').value, $('modalTplCats').querySelector('.active')?.dataset.cat || 'all', 1200);
    $('modalTplCats').querySelectorAll('[data-cat]').forEach((b) => {
      b.onclick = () => {
        $('modalTplCats').querySelectorAll('[data-cat]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        renderTemplatesGrid($('modalTplGrid'), $('modalTplSearch').value, b.dataset.cat, 1200);
      };
    });
    $('modalTplShuffleBtn').onclick = () => {
      const cat = $('modalTplCats').querySelector('.active')?.dataset.cat || 'all';
      const tpls = getAllTemplates().filter((t) => cat === 'all' || t.category === cat);
      const pick = tpls[Math.floor(Math.random() * tpls.length)];
      if (pick) { loadImageFromUrl(pick.src, { isVideo: pick.type === 'video' }); closeDialog('templatesDialog'); }
    };

    $('exportFmtChips').querySelectorAll('[data-fmt]').forEach((b) => {
      b.onclick = () => {
        syncExportFormatUI(b.dataset.fmt);
        refreshExportPreview();
      };
    });
    $('exportResChips').querySelectorAll('[data-res]').forEach((b) => {
      b.onclick = () => {
        syncExportResolutionUI(Number(b.dataset.res));
        refreshExportPreview();
      };
    });
    $('exportWmChips').querySelectorAll('[data-wm]').forEach((b) => {
      b.onclick = () => {
        let mode = b.dataset.wm;
        if (mode === 'custom') {
          const val = window.prompt('Custom Watermark Text:', state.customWatermark || '$MOOW');
          if (val === null) return;
          state.customWatermark = val.trim() || '$MOOW';
        }
        state.watermarkMode = mode;
        syncWatermarkControls();
        renderFxCanvas();
        refreshExportPreview();
      };
    });
    if ($('exportWmCornerBtn')) {
      const cornerOrder = ['br', 'bl', 'tr', 'tl'];
      $('exportWmCornerBtn').onclick = () => {
        const idx = cornerOrder.indexOf(state.watermarkCorner || 'br');
        state.watermarkCorner = cornerOrder[(idx + 1) % cornerOrder.length];
        if (state.watermarkMode === 'none') state.watermarkMode = 'corner-token';
        syncWatermarkControls();
        renderFxCanvas();
        refreshExportPreview();
      };
    }
    $('exportWmOpacity').oninput = (e) => {
      state.watermarkOpacity = Number(e.target.value);
      if (state.watermarkMode === 'none') state.watermarkMode = 'corner-token';
      syncWatermarkControls();
      renderFxCanvas();
    };
    $('exportWmOpacity').onchange = refreshExportPreview;
    $('exportFullSizeBtn').onclick = () => openDialog('fullSizeDialog');
    $('exportCopyBtn').onclick = copyMemeToClipboard;
    $('exportShareXBtn').onclick = () => {
      const txt = encodeURIComponent('Made with $MOOW Meme Studio on Algorand 🐱⚡ https://moow.fun');
      window.open(`https://x.com/intent/tweet?text=${txt}`, '_blank', 'noopener');
    };
    $('exportDownloadBtn').onclick = async () => {
      try {
        const blob = await exportCurrentBlob(false);
        if (!blob) return;
        const ext = state.exportFormat === 'jpeg' ? 'jpg' : state.exportFormat;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `moow-meme-${Date.now()}.${ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        playSfx('coin');
        const sizeLabel = blob.size < 1024 * 1024
          ? `${Math.max(1, Math.round(blob.size / 1024))} KB`
          : `${(blob.size / (1024 * 1024)).toFixed(2)} MB`;
        toast(`💾 Downloaded ${ext.toUpperCase()} (${sizeLabel})!`);
      } catch (err) {
        toast('Export error: ' + (err?.message || 'failed'));
      }
    };

    $('aiTopicChips').querySelectorAll('[data-topic]').forEach((b) => {
      b.onclick = () => {
        $('aiTopicChips').querySelectorAll('[data-topic]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        $('aiTopicInput').value = '';
        renderAiWizard();
      };
    });
    $('aiVibeChips').querySelectorAll('[data-vibe]').forEach((b) => {
      b.onclick = () => {
        $('aiVibeChips').querySelectorAll('[data-vibe]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        renderAiWizard();
      };
    });
    $('aiGenerateBtn').onclick = renderAiWizard;
    $('aiTopicInput').onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (e.isComposing || e.keyCode === 229) return;
        renderAiWizard();
      }
    };

    $('deckSearchInput').oninput = renderCaptionDeck;
    $('deckCats').querySelectorAll('[data-cat]').forEach((b) => {
      b.onclick = () => {
        $('deckCats').querySelectorAll('[data-cat]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        renderCaptionDeck();
      };
    });

    $('formatsGrid').querySelectorAll('[data-format]').forEach((b) => {
      b.onclick = () => applyViralFormat(b.dataset.format);
    });

    $('filtersResetBtn').onclick = () => {
      state.filters = { ...DEFAULT_FILTERS };
      state.activeQuickFilter = 'Clear';
      applyFiltersToStage();
      setupFiltersModal();
      pushHistory();
    };

    $('animSpeedRange').oninput = (e) => {
      state.animSpeed = Number(e.target.value);
      $('animSpeedVal').textContent = state.animSpeed.toFixed(2).replace(/\.00$/, '.0') + '×';
    };
    $('animIntensityRange').oninput = (e) => {
      state.animIntensity = Number(e.target.value);
      $('animIntensityVal').textContent = state.animIntensity + '%';
    };
    $('animDurationRange').oninput = (e) => {
      state.animDuration = Number(e.target.value);
      $('animDurationVal').textContent = state.animDuration.toFixed(1) + 's';
    };
    $('animFramesRange').oninput = (e) => {
      state.animFramesCount = Number(e.target.value);
      $('animFramesVal').textContent = state.animFramesCount;
    };
    $('animClearAllBtn').onclick = () => {
      state.activeAnimEffect = 'none';
      state.layers.forEach((l) => { l.animEffect = 'none'; });
      setupAnimateModal(); pushHistory();
    };
    $('animExportGifBtn').onclick = () => {
      state.exportFormat = 'gif';
      closeDialog('animateDialog');
      openExportModal();
    };

    $('emojiSearchInput').oninput = (e) => renderEmojiGrid(e.target.value);

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
      if ((mod && e.key.toLowerCase() === 'y') || (mod && e.shiftKey && e.key.toLowerCase() === 'z')) { e.preventDefault(); redo(); return; }
      if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); const l = getSelected(); if (l) duplicateLayer(l.id); return; }
      if (mod && e.key.toLowerCase() === 'c' && !window.getSelection()?.toString()) { e.preventDefault(); copyMemeToClipboard(); return; }

      const l = getSelected();
      if ((e.key === 'Delete' || e.key === 'Backspace') && l) { e.preventDefault(); removeLayer(l.id); return; }
      if (l && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 2;
        if (e.key === 'ArrowLeft') l.x -= step;
        if (e.key === 'ArrowRight') l.x += step;
        if (e.key === 'ArrowUp') l.y -= step;
        if (e.key === 'ArrowDown') l.y += step;
        applyLayerStyle(l); updateSelectorBox(); return;
      }

      const keyMap = { v: 'hand', t: 'text', c: 'bubble', b: 'brush', h: 'highlighter', e: 'eraser', z: 'laser', k: 'burst', a: 'arrow', l: 'line', u: 'rect', o: 'circle', p: 'blur', x: 'censor', g: 'bucket', i: 'dropper' };
      const k = e.key.toLowerCase();
      if (!mod && keyMap[k]) setActiveTool(keyMap[k]);
      else if (!mod && k === 'w') { renderAiWizard(); openDialog('aiWizardDialog'); }
      else if (e.key === '?') openDialog('shortcutsDialog');
    });

    // Query param deep linking (?video= or ?img= or ?template= or ?meme=)
    const params = new URLSearchParams(location.search);
    const videoParam = params.get('video');
    const imgParam = videoParam || params.get('img') || params.get('template') || params.get('meme');
    if (imgParam) {
      let url = imgParam;
      const isVid = Boolean(videoParam) || /\.(webm|mp4)(\?|$)/i.test(url);
      if (!url.includes('/')) {
        if (isVid) url = `memes/moow-video/${url}`;
        else url = url.startsWith('template-') ? `templates/${url}` : `memes/${url}`;
      }
      if (!/\.\w+$/.test(url)) url += isVid ? '.webm' : '.jpg';
      loadImageFromUrl(url, {
        isVideo: isVid,
        onLoaded: () => {
          const top = params.get('top');
          const bot = params.get('bottom');
          if (top || bot) applyCaptionPair(top || '', bot || '');
          const stk = params.get('sticker');
          if (stk) createStickerLayer(stk.includes('/') ? stk : `stickers/${stk}.png`);
        }
      });
    }
  }

  function syncRatioPills() {
    $('cmdRatioPills').querySelectorAll('[data-ratio]').forEach((b) => {
      b.classList.toggle('active', b.dataset.ratio === state.aspectRatio);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
