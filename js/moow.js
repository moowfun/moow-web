/* ==========================================================================
   MOOW ($MOOW) — Algorand & qwoop.fun Interactive Engine
   Theme toggle, pixel-draw hero canvas, animated pixel art canvases,
   8-bit SFX synthesizer, swap calculator, scroll reveals, & marquee controls.
   ========================================================================== */

(function () {
  'use strict';

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. THEME TOGGLE (default: light, persisted via <meta name="color-scheme">)
     ------------------------------------------------------------------------ */
  const STORAGE_KEY = 'moow-theme';
  const DEFAULT_SCHEME = 'light';
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  const ttBtn = document.getElementById('tt');

  function getEffectiveScheme() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') return stored;
    } catch (e) {}
    return DEFAULT_SCHEME;
  }

  function syncThemeUI(scheme) {
    const isLight = scheme === 'light';
    document.documentElement.classList.toggle('light', isLight);
    document.documentElement.classList.toggle('dark', !isLight);
    if (metaThemeColor) metaThemeColor.content = isLight ? '#ffffff' : '#000000';
    if (ttBtn) {
      const msg = isLight ? 'Switch to dark mode' : 'Switch to light mode';
      const label = ttBtn.querySelector('.tt-label');
      if (label) label.textContent = isLight ? 'DARK' : 'LIGHT';
      ttBtn.setAttribute('aria-label', msg);
      ttBtn.setAttribute('title', msg);
      ttBtn.setAttribute('aria-pressed', String(isLight));
    }
  }

  function applyStoredScheme() {
    const scheme = getEffectiveScheme();
    if (metaScheme) metaScheme.content = scheme;
    syncThemeUI(scheme);
  }

  if (ttBtn) {
    ttBtn.addEventListener('click', () => {
      const current = getEffectiveScheme();
      const target = current === 'dark' ? 'light' : 'dark';
      const applyTheme = () => {
        try {
          if (target === DEFAULT_SCHEME) {
            localStorage.removeItem(STORAGE_KEY);
          } else {
            localStorage.setItem(STORAGE_KEY, target);
          }
        } catch (e) {}
        if (metaScheme) metaScheme.content = target;
        syncThemeUI(target);
      };
      if (!reducedMotion && typeof document.startViewTransition === 'function') {
        document.startViewTransition(applyTheme);
      } else {
        applyTheme();
      }
      if (window.sounds) window.sounds.playPing();
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) applyStoredScheme();
  });

  applyStoredScheme();

  /* ------------------------------------------------------------------------
     2. 8-BIT POLAR SOUND SYNTHESIZER
     ------------------------------------------------------------------------ */
  let audioCtx = null;
  let sfxEnabled = true;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freq, dur, type = 'square', gainVal = 0.05, slideTo = null) {
    if (!sfxEnabled) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  window.sounds = {
    playPing: () => tone(780, 0.06, 'square', 0.035, 960),
    playCoin: () => {
      tone(987, 0.07, 'square', 0.04);
      setTimeout(() => tone(1318, 0.14, 'square', 0.04), 70);
    },
    playPolarChirp: () => {
      tone(520, 0.07, 'triangle', 0.06, 840);
      setTimeout(() => tone(740, 0.09, 'triangle', 0.05, 1080), 80);
    },
    playGameOver: () => {
      tone(392, 0.08, 'square', 0.04, 220);
      setTimeout(() => tone(246, 0.18, 'sawtooth', 0.03, 130), 90);
    }
  };

  const sfxBtn = document.getElementById('sfxBtn');
  if (sfxBtn) {
    function syncSfxUI() {
      sfxBtn.classList.toggle('is-muted', !sfxEnabled);
      sfxBtn.setAttribute('aria-pressed', String(sfxEnabled));
      const msg = sfxEnabled ? 'Mute sound effects' : 'Enable sound effects';
      sfxBtn.setAttribute('aria-label', msg);
      sfxBtn.setAttribute('title', sfxEnabled ? 'Sound effects: ON' : 'Sound effects: OFF');
      const lbl = sfxBtn.querySelector('.sfx-label');
      if (lbl) lbl.textContent = sfxEnabled ? 'SFX: ON' : 'SFX: OFF';
    }
    syncSfxUI();
    sfxBtn.addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      syncSfxUI();
      if (sfxEnabled) window.sounds.playPing();
    });
  }

  /* ------------------------------------------------------------------------
     3. GLOBAL TOAST NOTIFICATION & CONTRACT ADDRESS COPY HELPER
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  window.showMoowToast = function (msg) {
    let el = document.getElementById('moowToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'moowToast';
      el.className = 'moow-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  };

  window.copyContract = function (text, btn) {
    const done = () => {
      if (window.sounds) window.sounds.playCoin();
      if (window.showMoowToast) window.showMoowToast('✓ COPIED TO CLIPBOARD');
      if (window.triggerMoowMascotEmote) window.triggerMoowMascotEmote('cheer');
      if (!btn) return;
      const orig = btn.dataset.origText || btn.textContent;
      btn.dataset.origText = orig;
      btn.textContent = '✓ COPIED!';
      clearTimeout(btn._copyTimer);
      btn._copyTimer = setTimeout(() => { btn.textContent = orig; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  };

  function fallbackCopy(text, cb) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      if (cb) cb();
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     4A. SITEWIDE AMBIENT SUBZERO PIXEL ATMOSPHERE (#bgAtmosphere)
     ------------------------------------------------------------------------ */
  const atmoCanvas = document.getElementById('bgAtmosphere');
  if (atmoCanvas) {
    const actx = atmoCanvas.getContext('2d');
    const GRID_STEP = 64;
    let AW = 0;
    let AH = 0;
    let dpr = 1;
    let atmoTick = 0;
    let atmoRaf = null;
    const pointer = { x: -9999, y: -9999, active: false };

    const flakes = Array.from({ length: 58 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      size: i % 5 === 0 ? 4 : (i % 2 === 0 ? 3 : 2),
      vy: 0.25 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.28,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.08 + Math.random() * 0.22
    }));

    const stars = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: Math.random(),
      phase: Math.random() * Math.PI * 2,
      speed: 0.03 + Math.random() * 0.04
    }));

    const traces = Array.from({ length: 6 }, (_, i) => ({
      horizontal: i % 2 === 0,
      lane: Math.floor(Math.random() * 14) + 1,
      pos: Math.random() * 1200,
      speed: (1.4 + Math.random() * 1.6) * (Math.random() > 0.5 ? 1 : -1),
      len: 44 + Math.random() * 54
    }));

    function resizeAtmo() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      AW = Math.max(1, window.innerWidth);
      AH = Math.max(1, window.innerHeight);
      atmoCanvas.width = Math.floor(AW * dpr);
      atmoCanvas.height = Math.floor(AH * dpr);
      actx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawAtmosphere() {
      if (!AW || !AH) return;
      const isLight = document.documentElement.classList.contains('light');
      const pxRgb = isLight ? '0,0,0' : '255,255,255';
      const glowRgb = isLight ? '0,0,0' : '255,255,255';
      actx.clearRect(0, 0, AW, AH);

      // Soft ambient monochrome radial glow near top horizon & interactive cursor
      const topGlow = actx.createRadialGradient(AW * 0.5, AH * 0.14, 0, AW * 0.5, AH * 0.14, Math.max(AW, AH) * 0.55);
      topGlow.addColorStop(0, `rgba(${glowRgb}, ${isLight ? 0.035 : 0.055})`);
      topGlow.addColorStop(1, `rgba(${glowRgb}, 0)`);
      actx.fillStyle = topGlow;
      actx.fillRect(0, 0, AW, AH);

      if (pointer.active) {
        const pg = actx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 170);
        pg.addColorStop(0, `rgba(${glowRgb}, ${isLight ? 0.05 : 0.08})`);
        pg.addColorStop(1, `rgba(${glowRgb}, 0)`);
        actx.fillStyle = pg;
        actx.fillRect(pointer.x - 170, pointer.y - 170, 340, 340);
      }

      // Fine monochrome dot matrix synced softly with scroll offset
      const scrollY = window.scrollY || 0;
      const offY = -((scrollY * 0.16) % GRID_STEP);
      actx.fillStyle = `rgba(${pxRgb}, ${isLight ? 0.08 : 0.10})`;
      for (let gx = GRID_STEP / 2; gx < AW; gx += GRID_STEP) {
        for (let gy = offY; gy < AH + GRID_STEP; gy += GRID_STEP) {
          actx.beginPath();
          actx.arc(gx, gy, 1.1, 0, Math.PI * 2);
          actx.fill();
        }
      }

      // Smooth telemetry scan pulses along orthogonal rails
      traces.forEach((tr) => {
        if (!reducedMotion) {
          tr.pos += tr.speed;
          const limit = tr.horizontal ? AW + 140 : AH + 140;
          if (tr.pos > limit) tr.pos = -tr.len;
          if (tr.pos < -tr.len - 20) tr.pos = limit;
        }
        const coord = Math.round(((tr.lane * GRID_STEP) % (tr.horizontal ? AH : AW)));
        const grad = tr.horizontal
          ? actx.createLinearGradient(tr.pos, coord, tr.pos + tr.len, coord)
          : actx.createLinearGradient(coord, tr.pos, coord, tr.pos + tr.len);
        const tailA = 0;
        const headA = isLight ? 0.14 : 0.20;
        grad.addColorStop(0, `rgba(${pxRgb}, ${tr.speed > 0 ? tailA : headA})`);
        grad.addColorStop(1, `rgba(${pxRgb}, ${tr.speed > 0 ? headA : tailA})`);
        actx.fillStyle = grad;
        if (tr.horizontal) actx.fillRect(Math.round(tr.pos), coord, tr.len, 1.5);
        else actx.fillRect(coord, Math.round(tr.pos), 1.5, tr.len);
      });

      // Soft monochrome ambient orbs
      stars.forEach((st) => {
        const tw = reducedMotion ? 0.7 : (Math.sin(atmoTick * st.speed + st.phase) * 0.5 + 0.5);
        const alpha = (0.06 + tw * 0.18).toFixed(3);
        const sx = st.x * AW;
        const sy = (st.y * AH - scrollY * 0.08 + AH * 4) % AH;
        actx.fillStyle = `rgba(${pxRgb}, ${alpha})`;
        actx.beginPath();
        actx.arc(sx, sy, 1.8, 0, Math.PI * 2);
        actx.fill();
      });

      // Floating smooth particle motes with subtle pointer reaction
      flakes.forEach((f) => {
        if (!reducedMotion) {
          f.y += f.vy / Math.max(AH, 400);
          f.x += (f.vx + Math.sin(atmoTick * 0.015 + f.phase) * 0.22) / Math.max(AW, 600);
          if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
          if (f.x > 1.02) f.x = -0.02;
          if (f.x < -0.02) f.x = 1.02;
        }
        let fx = f.x * AW;
        let fy = ((f.y * AH - scrollY * (0.04 * f.size)) % AH + AH) % AH;
        let boost = 0;
        if (pointer.active) {
          const dx = fx - pointer.x;
          const dy = fy - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 1) {
            const k = (110 - dist) / 110;
            fx += (dx / dist) * k * 8;
            fy += (dy / dist) * k * 8;
            boost = k * 0.22;
          }
        }
        actx.fillStyle = `rgba(${pxRgb}, ${Math.min(0.45, f.alpha + boost).toFixed(3)})`;
        actx.beginPath();
        actx.arc(fx, fy, Math.max(1, f.size * 0.55), 0, Math.PI * 2);
        actx.fill();
      });
    }

    function stepAtmo() {
      if (!document.hidden) {
        atmoTick++;
        drawAtmosphere();
      }
      if (!reducedMotion) atmoRaf = requestAnimationFrame(stepAtmo);
    }

    window.addEventListener('resize', () => { resizeAtmo(); drawAtmosphere(); });
    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener('pointerleave', () => { pointer.active = false; });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !reducedMotion && !atmoRaf) stepAtmo();
      else if (document.hidden && atmoRaf) { cancelAnimationFrame(atmoRaf); atmoRaf = null; }
    });
    const atmoThemeObs = new MutationObserver(drawAtmosphere);
    atmoThemeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    resizeAtmo();
    if (reducedMotion) drawAtmosphere();
    else stepAtmo();
  }

  /* ------------------------------------------------------------------------
     4B. INTERACTIVE HERO PIXEL CANVAS (#paint)
     ------------------------------------------------------------------------ */
  const paintCanvas = document.getElementById('paint');
  if (paintCanvas) {
    const ctx = paintCanvas.getContext('2d');
    const CELL = 20;
    const trails = new Map(); // "gx,gy" -> alpha
    const ripples = [];
    let paintTick = 0;
    let paintRaf = null;

    function resizePaint() {
      const rect = paintCanvas.parentElement.getBoundingClientRect();
      paintCanvas.width = Math.max(1, Math.floor(rect.width));
      paintCanvas.height = Math.max(1, Math.floor(rect.height));
      drawPaint();
    }

    function paintAt(clientX, clientY, withRipple = false) {
      const rect = paintCanvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const gx = Math.floor(px / CELL);
      const gy = Math.floor(py / CELL);
      trails.set(`${gx},${gy}`, 1);
      if (!reducedMotion) {
        trails.set(`${gx + 1},${gy}`, Math.max(trails.get(`${gx + 1},${gy}`) || 0, 0.48));
        trails.set(`${gx},${gy + 1}`, Math.max(trails.get(`${gx},${gy + 1}`) || 0, 0.48));
        if (withRipple) ripples.push({ x: gx * CELL + CELL / 2, y: gy * CELL + CELL / 2, r: 8, life: 1 });
      }
      drawPaint();
    }

    function drawPaint() {
      const w = paintCanvas.width;
      const h = paintCanvas.height;
      ctx.clearRect(0, 0, w, h);
      const isLight = document.documentElement.classList.contains('light');
      const dotColor = isLight ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.12)';
      const pxColor = isLight ? '0,0,0' : '255,255,255';

      // Subtle monochrome dot grid with soft wave shimmer
      for (let x = CELL / 2; x < w; x += CELL) {
        for (let y = CELL / 2; y < h; y += CELL) {
          const wave = reducedMotion ? 0 : Math.sin((x + y) * 0.015 - paintTick * 0.045);
          ctx.fillStyle = wave > 0.72
            ? `rgba(${pxColor}, ${(isLight ? 0.20 : 0.24).toFixed(2)})`
            : dotColor;
          ctx.beginPath();
          ctx.arc(x, y, wave > 0.72 ? 1.5 : 1.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Soft monochrome ambient pointer glow points (no blocky pixel squares)
      trails.forEach((alpha, key) => {
        const [gx, gy] = key.split(',').map(Number);
        const cx = gx * CELL + CELL / 2;
        const cy = gy * CELL + CELL / 2;
        ctx.fillStyle = `rgba(${pxColor}, ${(alpha * 0.14).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, CELL * 0.42, 0, Math.PI * 2);
        ctx.fill();
      });

      // Smooth circular monochrome ripples on click
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        ctx.strokeStyle = `rgba(${pxColor}, ${(rp.life * 0.28).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        if (!reducedMotion) {
          rp.r += 2.6;
          rp.life -= 0.045;
        }
        if (rp.life <= 0) ripples.splice(i, 1);
      }
    }

    function stepPaint() {
      if (!document.hidden) {
        paintTick++;
        drawPaint();
      }
      if (!reducedMotion) paintRaf = requestAnimationFrame(stepPaint);
    }

    paintCanvas.addEventListener('pointermove', (e) => paintAt(e.clientX, e.clientY, false));
    paintCanvas.addEventListener('pointerdown', (e) => {
      paintAt(e.clientX, e.clientY, true);
      if (window.sounds) window.sounds.playPing();
    });

    const clearBtn = document.getElementById('clearPaintBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        trails.clear();
        ripples.length = 0;
        drawPaint();
        if (window.sounds) window.sounds.playPing();
      });
    }

    window.addEventListener('resize', resizePaint);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !reducedMotion && !paintRaf) stepPaint();
      else if (document.hidden && paintRaf) { cancelAnimationFrame(paintRaf); paintRaf = null; }
    });
    const obs = new MutationObserver(drawPaint);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    resizePaint();
    if (!reducedMotion) stepPaint();
  }

  /* ------------------------------------------------------------------------
     5. PIXEL ART MINI-CANVASES (#lore & #how-to-buy)
     ------------------------------------------------------------------------ */
  const pixelCanvases = document.querySelectorAll('canvas[data-pixel-art]');
  if (pixelCanvases.length) {
    let tick = 0;
    let pixelRaf = null;
    const visibleCanvases = new Set('IntersectionObserver' in window ? [] : pixelCanvases);

    if ('IntersectionObserver' in window) {
      const pxObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleCanvases.add(entry.target);
          else visibleCanvases.delete(entry.target);
        });
        if (!reducedMotion && !document.hidden && visibleCanvases.size > 0 && !pixelRaf) {
          stepPixelArts();
        }
      }, { rootMargin: '120px' });
      pixelCanvases.forEach((cv) => pxObs.observe(cv));
    }

    const moowLogoImg = new Image();
    let moowLogoReady = false;
    moowLogoImg.onload = () => {
      moowLogoReady = true;
      drawPixelArts(true);
    };
    moowLogoImg.src = 'assets/moowlogo.svg';

    function drawAlgorandMark(c, cx, cy, size, color) {
      // Official Algorand 'A' emblem normalized cleanly around (cx, cy)
      const pts = [
        [431, 430.85], [376.2, 430.85], [340.54, 298.58], [263.82, 430.85],
        [202.59, 430.85], [320.96, 226.1], [301.96, 154.94], [142.23, 431],
        [81, 431], [283.4, 81], [337.03, 81], [360.56, 167.92],
        [415.95, 167.92], [378.1, 233.54], [431, 430.85]
      ];
      const sc = size / 350;
      c.fillStyle = color;
      c.beginPath();
      pts.forEach(([x, y], i) => {
        const px = cx + (x - 256) * sc;
        const py = cy + (y - 256) * sc;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      });
      c.closePath();
      c.fill();
    }

    function drawHeart(c, cx, cy, size, color) {
      const s = size / 24;
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(cx, cy + 9 * s);
      c.bezierCurveTo(cx - 13 * s, cy + 1 * s, cx - 12 * s, cy - 10 * s, cx - 5 * s, cy - 10 * s);
      c.bezierCurveTo(cx - 1.5 * s, cy - 10 * s, cx, cy - 6.5 * s, cx, cy - 4.5 * s);
      c.bezierCurveTo(cx, cy - 6.5 * s, cx + 1.5 * s, cy - 10 * s, cx + 5 * s, cy - 10 * s);
      c.bezierCurveTo(cx + 12 * s, cy - 10 * s, cx + 13 * s, cy + 1 * s, cx, cy + 9 * s);
      c.closePath();
      c.fill();
    }

    function drawPixelArts(forceAll) {
      const isLight = document.documentElement.classList.contains('light');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      pixelCanvases.forEach((cv) => {
        if (!forceAll && !reducedMotion && !visibleCanvases.has(cv)) return;
        const type = cv.dataset.pixelArt;
        const darkCard = cv.closest('.tile.dark, .fee.dark, .q.dark, .frame.dark, .history-card.dark') !== null;
        let fg = isLight ? '#0a0a0a' : '#ffffff';
        let muted = isLight ? 'rgba(10,10,10,0.16)' : 'rgba(255,255,255,0.20)';
        let cut = isLight ? '#ffffff' : '#0a0a0a';
        if (darkCard) {
          fg = '#ffffff';
          muted = 'rgba(255,255,255,0.22)';
          cut = '#000000';
        }

        const rect = cv.getBoundingClientRect();
        const cssW = rect.width > 10 ? rect.width : parseFloat(cv.getAttribute('width')) || 160;
        const cssH = rect.height > 10 ? rect.height : parseFloat(cv.getAttribute('height')) || 110;
        const targetW = Math.max(1, Math.round(cssW * dpr));
        const targetH = Math.max(1, Math.round(cssH * dpr));
        if (cv.width !== targetW || cv.height !== targetH) {
          cv.width = targetW;
          cv.height = targetH;
        }

        const isWideTile = cv.classList.contains('tile-art');
        const H = isWideTile ? 110 : 160;
        const W = isWideTile ? (110 * (cssW / cssH)) : 160;
        const scale = targetH / H;

        const c = cv.getContext('2d');
        c.setTransform(scale, 0, 0, scale, 0, 0);
        const cx = W / 2;
        const cy = H / 2;
        c.clearRect(0, 0, W, H);
        c.save();
        c.lineCap = 'round';
        c.lineJoin = 'round';
        const rr = (x, y, w, h, r) => {
          c.beginPath();
          if (c.roundRect) c.roundRect(x, y, w, h, r);
          else c.rect(x, y, w, h);
        };
        const t = reducedMotion ? 0 : tick;

        if (type === 'snipers') {
          // Official Moow Logo (left) <-> Heart Pulse Link <-> Official Algorand Mark (right)
          const pad = Math.min(72, W * 0.16);
          const lx = pad;
          const rx = W - pad;

          // Moow circular medallion with official moowlogo.svg
          c.fillStyle = '#000000';
          c.beginPath();
          c.arc(lx, cy, 31, 0, Math.PI * 2);
          c.fill();
          if (!isLight || darkCard) {
            c.strokeStyle = 'rgba(255,255,255,0.28)';
            c.lineWidth = 1.5;
            c.stroke();
          }
          if (moowLogoReady) {
            c.drawImage(moowLogoImg, lx - 24, cy - 24, 48, 48);
          } else {
            c.fillStyle = '#ffffff';
            c.beginPath();
            c.arc(lx, cy + 2, 13, 0, Math.PI * 2);
            c.fill();
          }

          // Center signal rail + traveling pulse dot + beating heart above
          const railL = lx + 46;
          const railR = rx - 46;
          if (railR > railL + 20) {
            const p = (t * 0.018) % 1;
            c.strokeStyle = muted;
            c.lineWidth = 2.5;
            c.beginPath();
            c.moveTo(railL, cy + 8);
            c.lineTo(railR, cy + 8);
            c.stroke();

            const pxDot = railL + (railR - railL) * p;
            c.fillStyle = fg;
            c.beginPath();
            c.arc(pxDot, cy + 8, 4.5, 0, Math.PI * 2);
            c.fill();

            const pulse = 1 + Math.sin(t * 0.14) * 0.08;
            drawHeart(c, cx, cy - 12, 22 * pulse, fg);
          }

          // Official Algorand 'A' mark inside crisp medallion on right
          c.fillStyle = darkCard ? '#ffffff' : '#0a0a0a';
          c.beginPath();
          c.arc(rx, cy, 31, 0, Math.PI * 2);
          c.fill();
          drawAlgorandMark(c, rx, cy, 36, darkCard ? '#000000' : '#ffffff');
        } else if (type === 'original') {
          const blink = reducedMotion ? 1 : (0.35 + 0.65 * Math.abs(Math.sin(t * 0.08)));
          c.fillStyle = fg;
          c.globalAlpha = blink;
          c.beginPath();
          c.arc(20, 22, 4.5, 0, Math.PI * 2);
          c.fill();
          c.globalAlpha = 1;
          const bars = 7;
          const barW = 10;
          const gap = 8;
          const totalW = bars * barW + (bars - 1) * gap;
          const startX = cx - totalW / 2 + 6;
          for (let i = 0; i < bars; i++) {
            const h = 18 + (reducedMotion ? (i % 3) * 16 : Math.floor((Math.sin(t * 0.12 + i * 1.1) + 1) * 28));
            c.fillStyle = i % 2 === 0 ? fg : muted;
            rr(startX + i * (barW + gap), H - 16 - h, barW, h, 5);
            c.fill();
          }
        } else if (type === 'norugs') {
          const x = reducedMotion ? cx : ((t * 1.8) % (W + 44)) - 22;
          const hop = reducedMotion ? 0 : Math.abs(Math.sin(t * 0.16)) * 5;
          const stride = reducedMotion ? 0 : Math.sin(t * 0.24) * 3.5;
          const tailWag = reducedMotion ? 0 : Math.sin(t * 0.24) * 3;
          const y = H - 28 - hop;
          c.strokeStyle = muted;
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(18, H - 18);
          c.lineTo(W - 18, H - 18);
          c.stroke();

          c.fillStyle = fg;
          c.strokeStyle = fg;
          c.lineWidth = 3.8;
          // Playful curved tail
          c.beginPath();
          c.moveTo(x - 11, y);
          c.quadraticCurveTo(x - 22, y - 6 + tailWag * 0.4, x - 18, y - 19 + tailWag);
          c.stroke();
          // Running paws
          rr(x - 10 + stride * 0.5, y + 4, 4.8, 6.5, 2.2);
          c.fill();
          rr(x + 2 - stride * 0.5, y + 4, 4.8, 6.5, 2.2);
          c.fill();
          // Torso capsule
          rr(x - 13, y - 8, 24, 15, 7.5);
          c.fill();
          // Head & ears
          c.beginPath();
          c.arc(x + 12, y - 13, 9.2, 0, Math.PI * 2);
          c.fill();
          c.beginPath();
          c.moveTo(x + 5.5, y - 18); c.lineTo(x + 6.5, y - 27); c.lineTo(x + 12, y - 20); c.fill();
          c.beginPath();
          c.moveTo(x + 13, y - 20); c.lineTo(x + 18.5, y - 27); c.lineTo(x + 19.5, y - 17); c.fill();
          // Crisp eye
          c.fillStyle = cut;
          c.beginPath();
          c.arc(x + 15.2, y - 14, 2.0, 0, Math.PI * 2);
          c.fill();
        } else if (type === 'comeback') {
          const pad = 26;
          const span = Math.max(80, W - pad * 2);
          const pts = [
            [pad, H - 24],
            [pad + span * 0.25, H - 28],
            [pad + span * 0.5, H - 42],
            [pad + span * 0.75, H - 66],
            [pad + span, 22]
          ];
          c.strokeStyle = muted;
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(pad, H - 24);
          c.lineTo(pad + span, H - 24);
          c.stroke();
          c.strokeStyle = fg;
          c.lineWidth = 4;
          c.beginPath();
          pts.forEach(([x, y], idx) => idx === 0 ? c.moveTo(x, y) : c.lineTo(x, y));
          c.stroke();
          const last = pts[pts.length - 1];
          const pulse = 5 + Math.sin(t * 0.15) * 1.8;
          c.fillStyle = fg;
          c.beginPath();
          c.arc(last[0], last[1], pulse, 0, Math.PI * 2);
          c.fill();
        } else if (type === 'wallet') {
          c.strokeStyle = fg;
          c.lineWidth = 7;
          rr(32, 42, 96, 76, 16);
          c.stroke();
          c.fillStyle = fg;
          rr(96, 68, 36, 24, 12);
          c.fill();
          c.fillStyle = cut;
          c.beginPath();
          c.arc(110, 80, 4, 0, Math.PI * 2);
          c.fill();
        } else if (type === 'fund') {
          const drop = Math.sin(t * 0.1) * 6;
          c.fillStyle = muted;
          c.beginPath();
          c.arc(cx, 124, 34, Math.PI, Math.PI * 2);
          c.fill();
          c.strokeStyle = fg;
          c.lineWidth = 8;
          c.beginPath();
          c.arc(cx, 62 + drop, 22, 0, Math.PI * 2);
          c.stroke();
          c.fillStyle = fg;
          c.beginPath();
          c.arc(cx, 62 + drop, 6, 0, Math.PI * 2);
          c.fill();
        } else if (type === 'curve') {
          c.strokeStyle = muted;
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(28, 126);
          c.lineTo(132, 126);
          c.stroke();
          c.strokeStyle = fg;
          c.lineWidth = 7;
          c.beginPath();
          c.moveTo(30, 118);
          c.bezierCurveTo(68, 114, 92, 68, 130, 34);
          c.stroke();
          c.fillStyle = fg;
          c.beginPath();
          c.arc(130, 34, 7 + Math.sin(t * 0.14) * 2, 0, Math.PI * 2);
          c.fill();
        } else if (type === 'hodl') {
          const bob = Math.sin(t * 0.1) * 4;
          c.fillStyle = fg;
          c.beginPath();
          c.moveTo(cx, 30 + bob);
          c.lineTo(126, 72 + bob);
          c.lineTo(cx, 130 + bob);
          c.lineTo(34, 72 + bob);
          c.closePath();
          c.fill();
          c.strokeStyle = cut;
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(34, 72 + bob);
          c.lineTo(126, 72 + bob);
          c.stroke();
        } else if (type === 'zerotax') {
          c.strokeStyle = fg;
          c.lineWidth = 9;
          c.beginPath();
          c.ellipse(cx, cy, 34, 48, 0, 0, Math.PI * 2);
          c.stroke();
          c.strokeStyle = muted;
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(cx - 20, cy + 32);
          c.lineTo(cx + 20, cy - 32);
          c.stroke();
        } else if (type === 'lock') {
          const lift = Math.abs(Math.sin(t * 0.06)) * 4;
          c.strokeStyle = fg;
          c.lineWidth = 8;
          c.beginPath();
          c.arc(cx, 62 - lift, 24, Math.PI, Math.PI * 2);
          c.stroke();
          c.fillStyle = fg;
          rr(42, 68, 76, 58, 14);
          c.fill();
          c.fillStyle = cut;
          c.beginPath();
          c.arc(cx, 96, 7, 0, Math.PI * 2);
          c.fill();
        } else if (type === 'bridge') {
          drawAlgorandMark(c, cx, cy, 92, fg);
        } else if (type === 'gallery') {
          c.strokeStyle = fg;
          c.lineWidth = 7;
          rr(28, 34, 104, 92, 16);
          c.stroke();
          c.fillStyle = fg;
          c.beginPath();
          c.arc(62, 66, 9, 0, Math.PI * 2);
          c.fill();
          c.beginPath();
          c.moveTo(42, 114);
          c.lineTo(74, 78);
          c.lineTo(94, 98);
          c.lineTo(110, 82);
          c.lineTo(120, 114);
          c.closePath();
          c.fill();
        } else if (type === 'runner') {
          const b = Math.sin(t * 0.2) * 5;
          c.strokeStyle = fg;
          c.lineWidth = 7;
          c.beginPath();
          c.arc(82, 42 + b, 12, 0, Math.PI * 2);
          c.stroke();
          c.beginPath();
          c.moveTo(78, 58 + b);
          c.lineTo(72, 92 + b);
          c.lineTo(48, 122 + b);
          c.moveTo(72, 92 + b);
          c.lineTo(106, 122 + b);
          c.moveTo(52, 74 + b);
          c.lineTo(104, 68 + b);
          c.stroke();
        } else if (type === 'pencil') {
          c.save();
          c.translate(cx, cy);
          c.rotate(-Math.PI / 4);
          c.fillStyle = fg;
          rr(-12, -44, 24, 74, 6);
          c.fill();
          c.beginPath();
          c.moveTo(-12, 30);
          c.lineTo(12, 30);
          c.lineTo(0, 52);
          c.closePath();
          c.fill();
          c.restore();
        } else if (type === 'vault') {
          c.strokeStyle = fg;
          c.lineWidth = 7;
          rr(28, 30, 104, 100, 18);
          c.stroke();
          c.beginPath();
          c.arc(cx, cy, 24, 0, Math.PI * 2);
          c.stroke();
          const a = t * 0.03;
          c.beginPath();
          c.moveTo(cx, cy);
          c.lineTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
          c.stroke();
        } else if (type === 'megaphone') {
          c.fillStyle = fg;
          c.beginPath();
          c.moveTo(34, 72);
          c.lineTo(96, 40);
          c.lineTo(96, 120);
          c.lineTo(34, 88);
          c.closePath();
          c.fill();
          c.strokeStyle = fg;
          c.lineWidth = 6;
          c.beginPath();
          c.arc(106, 80, 18, -0.7, 0.7);
          c.stroke();
          c.beginPath();
          c.arc(106, 80, 32, -0.7, 0.7);
          c.stroke();
        } else if (type === 'buybot') {
          const pulse = Math.sin(t * 0.12) * 4;
          c.strokeStyle = muted;
          c.lineWidth = 4;
          c.beginPath();
          c.arc(cx, cy, 56 + pulse, -0.8, 0.8);
          c.stroke();
          c.beginPath();
          c.arc(cx, cy, 56 + pulse, Math.PI - 0.8, Math.PI + 0.8);
          c.stroke();
          c.fillStyle = fg;
          c.beginPath();
          c.arc(cx, cy, 40, 0, Math.PI * 2);
          c.fill();
          drawAlgorandMark(c, cx, cy + 1, 44, cut);
        } else if (type === 'qwoopbot') {
          const rot = t * 0.04;
          c.strokeStyle = muted;
          c.lineWidth = 4;
          c.setLineDash([12, 10]);
          c.beginPath();
          c.arc(cx - 6, cy - 6, 48, rot, rot + Math.PI * 2);
          c.stroke();
          c.setLineDash([]);
          c.fillStyle = fg;
          c.beginPath();
          c.arc(cx - 6, cy - 6, 34, 0, Math.PI * 2);
          c.fill();
          drawAlgorandMark(c, cx - 6, cy - 5, 34, cut);
          c.strokeStyle = fg;
          c.lineWidth = 10;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(cx + 19, cy + 19);
          c.lineTo(cx + 42, cy + 42);
          c.stroke();
        } else if (type === 'question') {
          const bob = Math.sin(t * 0.1) * 4;
          c.strokeStyle = fg;
          c.lineWidth = 9;
          c.beginPath();
          c.arc(cx, 58 + bob, 22, Math.PI * 0.9, Math.PI * 0.15);
          c.lineTo(cx, 96 + bob);
          c.stroke();
          c.fillStyle = fg;
          c.beginPath();
          c.arc(cx, 118 + bob, 6, 0, Math.PI * 2);
          c.fill();
        } else if (type === 'era_ancient') {
          c.strokeStyle = muted;
          c.lineWidth = 6;
          for (let r = 0; r < 2; r++) {
            const y = 96 + r * 20;
            c.beginPath();
            c.moveTo(22, y);
            c.bezierCurveTo(60, y - 14, 100, y + 14, 138, y);
            c.stroke();
          }
          c.fillStyle = fg;
          c.beginPath();
          c.ellipse(cx, 62 + Math.sin(t * 0.12) * 5, 30, 16, -0.2, 0, Math.PI * 2);
          c.fill();
        } else if (type === 'era_cold') {
          c.fillStyle = fg;
          c.beginPath();
          c.arc(58, 92, 22, 0, Math.PI * 2);
          c.arc(102, 86, 26, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = fg;
          c.lineWidth = 6;
          c.beginPath();
          c.moveTo(26, 122);
          c.lineTo(134, 122);
          c.stroke();
        } else if (type === 'era_global' || type === 'stat_habitat') {
          c.strokeStyle = fg;
          c.lineWidth = 6;
          c.beginPath();
          c.arc(cx, cy, 46, 0, Math.PI * 2);
          c.stroke();
          c.beginPath();
          c.ellipse(cx, cy, 22, 46, 0, 0, Math.PI * 2);
          c.stroke();
          c.beginPath();
          c.moveTo(34, cy);
          c.lineTo(126, cy);
          c.stroke();
        } else if (type === 'era_zero' || type === 'stat_tuxedo') {
          c.fillStyle = '#000000';
          c.beginPath();
          c.arc(cx, cy, 52, 0, Math.PI * 2);
          c.fill();
          if (moowLogoReady) {
            c.drawImage(moowLogoImg, cx - 42, cy - 42, 84, 84);
          } else {
            c.fillStyle = '#ffffff';
            c.beginPath();
            c.arc(cx, cy, 26, 0, Math.PI * 2);
            c.fill();
          }
        } else if (type === 'stat_origin') {
          c.strokeStyle = fg;
          c.lineWidth = 7;
          c.beginPath();
          c.arc(cx, 66, 28, 0, Math.PI * 2);
          c.stroke();
          c.beginPath();
          c.moveTo(cx, 94);
          c.lineTo(cx, 134);
          c.stroke();
          c.fillStyle = fg;
          c.beginPath();
          c.arc(cx, 66, 8, 0, Math.PI * 2);
          c.fill();
        } else if (type === 'stat_species') {
          c.strokeStyle = fg;
          c.lineWidth = 6;
          c.beginPath();
          c.arc(54, 62, 16, 0, Math.PI * 2);
          c.arc(106, 62, 16, 0, Math.PI * 2);
          c.arc(cx, 108, 16, 0, Math.PI * 2);
          c.stroke();
        } else if (type === 'stat_size') {
          c.fillStyle = fg;
          rr(34, 86, 22, 44, 6); c.fill();
          rr(68, 60, 24, 70, 6); c.fill();
          rr(104, 34, 24, 96, 6); c.fill();
        } else if (type === 'stat_dive') {
          c.strokeStyle = fg;
          c.lineWidth = 8;
          c.beginPath();
          c.moveTo(cx, 32);
          c.lineTo(cx, 122);
          c.moveTo(50, 96);
          c.lineTo(cx, 126);
          c.lineTo(110, 96);
          c.stroke();
        } else if (type === 'stat_speed') {
          c.strokeStyle = fg;
          c.lineWidth = 8;
          c.beginPath();
          c.moveTo(32, 86); c.lineTo(66, 86);
          c.moveTo(48, 56); c.lineTo(96, 56);
          c.moveTo(48, 114); c.lineTo(126, 114);
          c.stroke();
        } else if (type === 'stat_huddle') {
          c.strokeStyle = fg;
          c.lineWidth = 6;
          c.beginPath();
          c.arc(cx, cy, 46, 0, Math.PI * 2);
          c.stroke();
          c.fillStyle = fg;
          c.beginPath();
          c.arc(cx, cy, 18, 0, Math.PI * 2);
          c.fill();
        } else if (type === 'sec_lore') {
          c.strokeStyle = fg;
          c.lineWidth = 7;
          rr(30, 36, 48, 88, 10); c.stroke();
          rr(82, 36, 48, 88, 10); c.stroke();
        } else if (type === 'sec_history') {
          c.strokeStyle = fg;
          c.lineWidth = 7;
          c.beginPath();
          c.arc(cx, cy, 46, 0, Math.PI * 2);
          c.stroke();
          const a = t * 0.04;
          c.beginPath();
          c.moveTo(cx, cy);
          c.lineTo(cx, cy - 28);
          c.moveTo(cx, cy);
          c.lineTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26);
          c.stroke();
        } else if (type === 'sec_tokenomics') {
          c.strokeStyle = fg;
          c.lineWidth = 8;
          c.beginPath();
          c.arc(cx, cy, 40, 0, Math.PI * 2);
          c.stroke();
          c.fillStyle = fg;
          c.beginPath();
          c.arc(cx, cy, 12, 0, Math.PI * 2);
          c.fill();
        } else if (type === 'sec_buy') {
          c.fillStyle = fg;
          c.beginPath();
          c.moveTo(86, 26);
          c.lineTo(44, 86);
          c.lineTo(78, 86);
          c.lineTo(70, 134);
          c.lineTo(116, 72);
          c.lineTo(82, 72);
          c.closePath();
          c.fill();
        } else {
          c.fillStyle = muted;
          c.beginPath();
          c.arc(cx, cy, 46, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = fg;
          c.lineWidth = 8;
          const spin = t * 0.05;
          c.beginPath();
          c.arc(cx, cy, 32, spin, spin + 2.8);
          c.stroke();
          c.fillStyle = fg;
          c.beginPath();
          c.arc(cx, cy, 11, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      });
    }

    function stepPixelArts() {
      if (document.hidden || visibleCanvases.size === 0) {
        pixelRaf = null;
        return;
      }
      drawPixelArts(false);
      tick++;
      pixelRaf = requestAnimationFrame(stepPixelArts);
    }

    const pxThemeObs = new MutationObserver(() => drawPixelArts(true));
    pxThemeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !reducedMotion && visibleCanvases.size > 0 && !pixelRaf) {
        stepPixelArts();
      } else if (document.hidden && pixelRaf) {
        cancelAnimationFrame(pixelRaf);
        pixelRaf = null;
      }
    });

    drawPixelArts(true);
    if (!reducedMotion) stepPixelArts();
  }

  /* ------------------------------------------------------------------------
     6. SCROLL REVEAL (.rv), MOBILE DRAWER, FAQ ACCORDION, MARQUEE PAUSE
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll('.rv');
  if (reveals.length && 'IntersectionObserver' in window && !reducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
          setTimeout(() => { entry.target.style.transitionDelay = ''; }, 420);
        }
      });
    }, { threshold: 0.01, rootMargin: '140px 0px' });

    const sweepReveals = () => {
      const vh = window.innerHeight || 800;
      reveals.forEach((el) => {
        if (el.classList.contains('in')) return;
        const r = el.getBoundingClientRect();
        if (r.top <= vh + 180 && r.bottom >= -140) {
          el.style.transitionDelay = '';
          el.classList.add('in');
          io.unobserve(el);
        }
      });
    };

    reveals.forEach((el, idx) => {
      el.style.transitionDelay = `${(idx % 3) * 20}ms`;
      io.observe(el);
    });
    window.addEventListener('hashchange', () => setTimeout(sweepReveals, 50));
    window.addEventListener('scroll', sweepReveals, { passive: true });
    sweepReveals();
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // Mobile Menu Drawer
  const mobBtn = document.getElementById('mobMenuBtn');
  const mobDrawer = document.getElementById('mobDrawer');
  const mobClose = document.getElementById('mobCloseBtn');
  if (mobBtn && mobDrawer) {
    const setBackgroundInert = (locked) => {
      document.documentElement.classList.toggle('drawer-open', locked);
      mobBtn.setAttribute('aria-expanded', String(locked));
      [...document.body.children].forEach((el) => {
        if (el !== mobDrawer && el.tagName !== 'SCRIPT' && el.id !== 'moowToast') {
          if (locked) el.setAttribute('inert', '');
          else el.removeAttribute('inert');
        }
      });
    };
    const openMob = () => {
      mobDrawer.hidden = false;
      mobDrawer.classList.add('open');
      setBackgroundInert(true);
      if (mobClose) mobClose.focus();
    };
    const closeMob = (restoreFocus = true) => {
      mobDrawer.classList.remove('open');
      mobDrawer.hidden = true;
      setBackgroundInert(false);
      if (restoreFocus) mobBtn.focus();
    };
    mobBtn.addEventListener('click', openMob);
    if (mobClose) mobClose.addEventListener('click', () => closeMob(true));
    mobDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => closeMob(false));
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobDrawer.classList.contains('open')) {
        closeMob(true);
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1020 && mobDrawer.classList.contains('open')) {
        closeMob(false);
      }
    });
  }

  // Mobile FAQ Accordion (keyboard accessible below 520px)
  const faqHeadings = document.querySelectorAll('.q h3');
  if (faqHeadings.length) {
    const syncFaqA11y = () => {
      const isMob = window.innerWidth <= 520;
      faqHeadings.forEach((h) => {
        if (isMob) {
          h.setAttribute('role', 'button');
          h.setAttribute('tabindex', '0');
          h.setAttribute('aria-expanded', String(h.parentElement.classList.contains('open')));
        } else {
          h.removeAttribute('role');
          h.removeAttribute('tabindex');
          h.removeAttribute('aria-expanded');
        }
      });
    };
    faqHeadings.forEach((h) => {
      const toggleFaq = () => {
        if (window.innerWidth <= 520) {
          const open = h.parentElement.classList.toggle('open');
          h.setAttribute('aria-expanded', String(open));
          if (window.sounds) window.sounds.playPing();
        }
      };
      h.addEventListener('click', toggleFaq);
      bindActivateKey(h, toggleFaq);
    });
    window.addEventListener('resize', syncFaqA11y);
    syncFaqA11y();
  }

  // Footer Marquee Pause/Play (WCAG 2.2.2)
  const marqToggle = document.getElementById('marqToggle');
  const marqTrack = document.getElementById('marqTrack');
  if (marqToggle && marqTrack) {
    marqToggle.addEventListener('click', () => {
      const paused = marqTrack.classList.toggle('paused');
      marqToggle.textContent = paused ? '▶ PLAY' : '❚❚ PAUSE';
    });
  }

  // Hero Moow Meow Interaction + Speech Bubble
  const heroStage = document.getElementById('heroStage');
  const chirpBubble = document.getElementById('chirpBubble');
  const CHIRP_LINES = ['MEOW! MEOW!', 'QWOOP.FUN!', 'MOOW.FUN ♥', '0% TAX!', 'ALGORAND L1', 'NINE LIVES!'];
  let chirpIdx = 0;
  let chirpTimer = null;

  function bindActivateKey(el, fn) {
    if (!el) return;
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fn();
      }
    });
  }

  // Unified Colony Meow Counter synced across Hero, Corner Companion & #raid
  const CHIRP_KEY = 'moow-chirps';
  let colonyChirps = 1;
  try {
    const savedChirps = parseInt(localStorage.getItem(CHIRP_KEY), 10);
    if (Number.isFinite(savedChirps) && savedChirps > 0) colonyChirps = savedChirps;
  } catch (_) {}
  let lastChirpRank = '';

  function syncColonyChirps(notify, popEl) {
    const heroNoots = document.getElementById('heroNootCount');
    if (heroNoots) heroNoots.textContent = String(colonyChirps).padStart(4, '0');
    const raidCountEl = document.getElementById('raidChirpCount');
    const raidBadgeEl = document.getElementById('raidRankBadge');
    const raidNextEl = document.getElementById('raidRankNext');
    const raidMeterEl = document.getElementById('raidMeterFill');
    if (raidCountEl) {
      raidCountEl.textContent = String(colonyChirps).padStart(4, '0');
      if (popEl) {
        raidCountEl.classList.remove('pop');
        void raidCountEl.offsetWidth;
        raidCountEl.classList.add('pop');
      }
    }
    const rank = colonyChirps >= 100 ? 'APEX MOOW'
      : colonyChirps >= 50 ? 'ALGO TIGER'
      : colonyChirps >= 20 ? 'QWOOP SCOUT'
      : 'ALLEY KITTY';
    if (raidBadgeEl) raidBadgeEl.textContent = 'RANK: ' + rank;
    if (raidNextEl) {
      if (colonyChirps >= 100) raidNextEl.textContent = 'MAX RANK ACHIEVED ∞';
      else if (colonyChirps >= 50) raidNextEl.textContent = `${100 - colonyChirps} MEOWS TO APEX MOOW`;
      else if (colonyChirps >= 20) raidNextEl.textContent = `${50 - colonyChirps} MEOWS TO ALGO TIGER`;
      else raidNextEl.textContent = `${20 - colonyChirps} MEOWS TO QWOOP SCOUT`;
    }
    if (notify && lastChirpRank && rank !== lastChirpRank && window.showMoowToast) {
      window.showMoowToast(`🐱 RANK UP: ${rank}!`);
    }
    lastChirpRank = rank;
    if (raidMeterEl) {
      const nextTier = colonyChirps >= 100 ? 100 : (colonyChirps >= 50 ? 100 : (colonyChirps >= 20 ? 50 : 20));
      raidMeterEl.style.width = Math.min(100, Math.round((colonyChirps / nextTier) * 100)) + '%';
    }
  }

  function incrementColonyChirp() {
    colonyChirps++;
    try { localStorage.setItem(CHIRP_KEY, String(colonyChirps)); } catch (_) {}
    syncColonyChirps(true, true);
  }
  window.incrementColonyChirp = incrementColonyChirp;
  syncColonyChirps(false, false);

  if (heroStage) {
    const SPARK_SYMBOLS = ['+', '★', '■', 'MEOW!', 'PURR!', '◆'];
    const spawnHeroBurst = () => {
      if (reducedMotion) return;
      for (let i = 0; i < 8; i++) {
        const sp = document.createElement('span');
        sp.className = 'hero-spark';
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
        const dist = 68 + Math.random() * 58;
        sp.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
        sp.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist - 14)}px`);
        sp.textContent = i % 3 === 0 ? SPARK_SYMBOLS[Math.floor(Math.random() * SPARK_SYMBOLS.length)] : '■';
        heroStage.appendChild(sp);
        setTimeout(() => sp.remove(), 680);
      }
    };
    const triggerHeroChirp = () => {
      if (window.sounds) window.sounds.playPolarChirp();
      incrementColonyChirp();
      if (window.triggerMoowMascotEmote) window.triggerMoowMascotEmote('wave', 'bandEdgeStage');
      heroStage.classList.add('chirping');
      setTimeout(() => heroStage.classList.remove('chirping'), 220);
      spawnHeroBurst();
      if (chirpBubble) {
        chirpBubble.textContent = CHIRP_LINES[chirpIdx % CHIRP_LINES.length];
        chirpIdx++;
        chirpBubble.classList.add('show');
        clearTimeout(chirpTimer);
        chirpTimer = setTimeout(() => chirpBubble.classList.remove('show'), 1400);
      }
    };
    heroStage.addEventListener('click', triggerHeroChirp);
    bindActivateKey(heroStage, triggerHeroChirp);
  }

  // Back to Top Floating Button
  const backTopBtn = document.getElementById('backTopBtn');
  if (backTopBtn) {
    window.addEventListener('scroll', () => {
      backTopBtn.classList.toggle('visible', window.scrollY > 520);
    }, { passive: true });
    backTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      if (window.sounds) window.sounds.playPing();
    });
  }

  // Interactive Lore Timeline Nodes + Bento Highlight Sync
  const loreNodes = document.querySelectorAll('.lore-timeline .lore-node');
  const loreTiles = document.querySelectorAll('#lore .bento .tile[data-lore-group]');
  const lorePhaseTag = document.getElementById('lorePhaseTag');
  const lorePhaseDesc = document.getElementById('lorePhaseDesc');
  const LORE_COPY = {
    1: { tag: 'PHASE 01 //', text: 'Moow ($MOOW) launches 100% fair on qwoop.fun as Algorand’s flagship cat mascot.' },
    2: { tag: 'PHASE 02 //', text: 'Qwoop Window Genesis on Algorand: equal-price ~28s entry, empty freeze & clawback keys, and 0% tax.' },
    3: { tag: 'PHASE 03 //', text: 'Algorand L1 + Tinyman v2: ~2.8s instant finality, 0.001 ALGO fees, permanent LP lock & 990+ free vault drops.' }
  };
  if (loreNodes.length) {
    loreNodes.forEach((node) => {
      const selectNode = () => {
        const phase = node.dataset.lorePhase || '2';
        loreNodes.forEach((n) => {
          const isCur = n === node;
          n.classList.toggle('active', isCur);
          n.setAttribute('aria-pressed', String(isCur));
        });
        loreTiles.forEach((t) => {
          t.classList.toggle('is-phase-match', t.dataset.loreGroup === phase);
        });
        const copy = LORE_COPY[phase];
        if (copy) {
          if (lorePhaseTag) lorePhaseTag.textContent = copy.tag;
          if (lorePhaseDesc) lorePhaseDesc.textContent = copy.text;
        }
        if (window.sounds) window.sounds.playPing();
      };
      node.addEventListener('click', selectNode);
      bindActivateKey(node, selectNode);
    });
  }

  // Clickable CA text copies address directly via sibling button
  document.querySelectorAll('.ca-bar').forEach((bar) => {
    const val = bar.querySelector('.ca-val');
    const copyBtn = bar.querySelector('.ca-copy');
    if (val && copyBtn) {
      val.title = 'Click to copy contract address';
      val.addEventListener('click', () => copyBtn.click());
    }
  });

  // Moow Dossier Console: Interactive Dispatches, Noot trigger & Telemetry Chips
  const profileCard = document.getElementById('moowProfileCard');
  const dossierNootBtn = document.getElementById('dossierNootBtn');
  const dossierQuipBtn = document.getElementById('dossierQuipBtn');
  const dossierQuipText = document.getElementById('dossierQuipText');
  if (profileCard) {
    const DOSSIER_QUIPS = [
      '"MEOW!" — Translation: 0% tax confirmed. Purring across Algorand in 2.8 seconds.',
      'Algorand’s flagship fair-launch cat meme coin — built for Pure Proof-of-Stake.',
      'Paper hands fold at 2.8s. Diamond paws hold all nine lives.',
      'Empty manager, freeze, and clawback keys = pure immutable Algorand ASA safety.',
      'Qwoop Window: ~28 seconds of equal-price entry. Zero sniper edge.',
      '990+ free artworks & looping WebM reels waiting in the Moow Vault.'
    ];
    let quipIdx = 0;
    let nootAnimTimer = null;
    const triggerDossierQuip = (playEmote) => {
      quipIdx = (quipIdx + 1) % DOSSIER_QUIPS.length;
      if (dossierQuipText) dossierQuipText.textContent = DOSSIER_QUIPS[quipIdx];
      profileCard.classList.add('nooting');
      clearTimeout(nootAnimTimer);
      nootAnimTimer = setTimeout(() => profileCard.classList.remove('nooting'), 260);
      if (window.sounds) window.sounds.playPing();
      if (playEmote && window.triggerMoowMascotEmote) window.triggerMoowMascotEmote('cheer');
    };
    if (dossierNootBtn) dossierNootBtn.addEventListener('click', () => triggerDossierQuip(true));
    if (dossierQuipBtn) dossierQuipBtn.addEventListener('click', () => triggerDossierQuip(false));
    profileCard.querySelectorAll('.moow-spec-chip[data-copy-val]').forEach((chip) => {
      chip.addEventListener('click', () => window.copyContract(chip.dataset.copyVal, chip));
    });
  }

  // Interactive How-to-Buy Step Selector & Guided Rail
  const htbCards = document.querySelectorAll('#htbStepGrid [data-htb-step]');
  const htbTabs = document.querySelectorAll('#htbRailTabs [data-htb-tab]');
  const htbRailFill = document.getElementById('htbRailFill');
  const htbTipEl = document.getElementById('htbTipText');
  const HTB_TIPS = {
    1: 'Pro Tip: Install Pera Wallet, Defly Wallet, or Lute Wallet on mobile or Chrome to connect to Algorand.',
    2: 'Send native ALGO to your wallet — every Algorand transaction costs just 0.001 ALGO.',
    3: 'Connect Pera or Defly on qwoop.fun and verify $MOOW has empty freeze & clawback addresses.',
    4: 'Swap in ~2.8s finality with 0% buy/sell tax — after curve graduation, liquidity locks permanently on Tinyman v2.'
  };

  function setActiveHtbStep(stepNum, playSfx) {
    const n = Number(stepNum) || 3;
    htbCards.forEach((c) => {
      const active = Number(c.dataset.htbStep) === n;
      c.classList.toggle('is-active', active);
      if (c.classList.contains('frame')) c.classList.toggle('dark', active);
    });
    htbTabs.forEach((t) => t.classList.toggle('active', Number(t.dataset.htbTab) === n));
    if (htbRailFill) htbRailFill.style.width = `${n * 25}%`;
    if (htbTipEl && HTB_TIPS[n]) htbTipEl.textContent = HTB_TIPS[n];
    if (playSfx && window.sounds) window.sounds.playPing();
  }
  if (htbCards.length) {
    htbCards.forEach((card) => {
      card.addEventListener('click', () => setActiveHtbStep(card.dataset.htbStep, true));
    });
    htbTabs.forEach((tab) => {
      tab.addEventListener('click', () => setActiveHtbStep(tab.dataset.htbTab, true));
    });
  }
  const htbBridgeSources = document.getElementById('htbBridgeSources');
  const htbFlowSrc = document.getElementById('htbFlowSrc');
  const htbFlowAsset = document.getElementById('htbFlowAsset');
  const htbFlowEta = document.getElementById('htbFlowEta');
  if (htbBridgeSources && htbFlowSrc) {
    htbBridgeSources.querySelectorAll('[data-bsrc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        htbBridgeSources.querySelectorAll('[data-bsrc]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const [net, asset, eta] = btn.dataset.bsrc.split('|');
        htbFlowSrc.textContent = net;
        if (htbFlowAsset) htbFlowAsset.textContent = asset;
        if (htbFlowEta) htbFlowEta.textContent = eta;
        if (window.sounds) window.sounds.playPing();
        if (window.triggerMoowMascotEmote) window.triggerMoowMascotEmote('thumbs', 'bridgeEdgeStage');
      });
    });
  }

  // Scroll-spy is handled once below by updateScrollUi()

  /* ------------------------------------------------------------------------
     8. MOOW RUNNER — PIXEL CAT ENDLESS RUNNER MINI-GAME
     ------------------------------------------------------------------------ */
  const gameCanvas = document.getElementById('moowGame') || document.getElementById('penguinGame');
  if (gameCanvas) {
    const gctx = gameCanvas.getContext('2d');
    const W = 720;
    const H = 280;
    const GROUND_Y = 232;

    const scoreEl = document.getElementById('gameScore');
    const bestEl = document.getElementById('gameBest');
    const coinsEl = document.getElementById('gameCoins');
    const speedEl = document.getElementById('gameSpeed');
    const stageEl = document.getElementById('gameStageTag');
    const overlayEl = document.getElementById('gameOverlay');
    const ovTitle = document.getElementById('gameOverlayTitle');
    const ovDesc = document.getElementById('gameOverlayDesc');
    const startBtn = document.getElementById('gameStartBtn');
    const pauseBtn = document.getElementById('gamePauseBtn');
    const shareBtn = document.getElementById('gameShareBtn');
    const jumpBtn = document.getElementById('gameJumpBtn');
    const slideBtn = document.getElementById('gameSlideBtn');

    let bestScore = 0;
    try {
      bestScore = parseInt(localStorage.getItem('moow-best-score') || localStorage.getItem('zeroo-best-score') || '0', 10) || 0;
    } catch (e) {}
    if (bestEl) bestEl.textContent = String(bestScore).padStart(5, '0');

    let running = false;
    let paused = false;
    let rafId = null;
    let frame = 0;
    let score = 0;
    let coinsCollected = 0;
    let lastMilestone = 0;
    let speed = 5.2;

    const player = {
      x: 78,
      y: GROUND_Y - 36,
      w: 28,
      h: 36,
      vy: 0,
      jumps: 0,
      sliding: false,
      slideTimer: 0
    };

    let obstacles = [];
    let coins = [];
    let particles = [];
    let floatingTexts = [];
    let snow = Array.from({ length: 24 }, () => ({
      x: Math.random() * W,
      y: Math.random() * (GROUND_Y - 20),
      s: Math.random() > 0.5 ? 4 : 2,
      v: 0.8 + Math.random() * 1.4
    }));

    function spawnParticles(x, y, count = 6) {
      for (let i = 0; i < count; i++) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 4,
          vy: -Math.random() * 3.5,
          life: 18 + Math.random() * 10
        });
      }
    }

    function doJump() {
      if (paused) return;
      if (!running) {
        startGame();
        return;
      }
      if (player.jumps < 2) {
        player.vy = player.jumps === 0 ? -11.4 : -9.8;
        player.jumps++;
        player.sliding = false;
        player.h = 36;
        spawnParticles(player.x + 14, player.y + player.h, 5);
        if (window.sounds) window.sounds.playPing();
      }
    }

    function doSlide(active) {
      if (!running) return;
      if (active) {
        player.sliding = true;
        player.slideTimer = 28;
        if (player.y < GROUND_Y - 36) player.vy = Math.max(player.vy, 7);
      }
    }

    function resetGame() {
      frame = 0;
      score = 0;
      coinsCollected = 0;
      lastMilestone = 0;
      paused = false;
      speed = 5.2;
      obstacles = [];
      coins = [];
      particles = [];
      floatingTexts = [];
      player.y = GROUND_Y - 36;
      player.vy = 0;
      player.jumps = 0;
      player.sliding = false;
      player.h = 36;
      if (scoreEl) scoreEl.textContent = '00000';
      if (coinsEl) coinsEl.textContent = '0';
      if (speedEl) speedEl.textContent = '1.0X';
      if (stageEl) stageEl.textContent = 'ALLEY KITTY';
      if (shareBtn) shareBtn.style.display = 'none';
      if (pauseBtn) { pauseBtn.hidden = false; pauseBtn.textContent = 'PAUSE [P]'; }
    }

    function startGame() {
      if (paused) {
        togglePause();
        return;
      }
      resetGame();
      running = true;
      if (overlayEl) overlayEl.classList.add('hidden');
      if (window.sounds) window.sounds.playPolarChirp();
      if (rafId) cancelAnimationFrame(rafId);
      loop();
    }

    function togglePause() {
      if (!running) return;
      paused = !paused;
      if (paused) {
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        if (ovTitle) ovTitle.textContent = 'PAUSED';
        if (ovDesc) ovDesc.textContent = `SCORE: ${score} · COINS: ${coinsCollected} — Press P or RESUME to keep running.`;
        if (startBtn) startBtn.textContent = 'RESUME ▶';
        if (shareBtn) shareBtn.style.display = 'none';
        if (overlayEl) overlayEl.classList.remove('hidden');
        if (pauseBtn) pauseBtn.textContent = 'RESUME [P]';
      } else {
        if (overlayEl) overlayEl.classList.add('hidden');
        if (pauseBtn) pauseBtn.textContent = 'PAUSE [P]';
        loop();
      }
      if (window.sounds) window.sounds.playPing();
    }

    function gameOver() {
      running = false;
      paused = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (pauseBtn) pauseBtn.hidden = true;
      if (window.sounds && window.sounds.playGameOver) window.sounds.playGameOver();
      const isNewBest = score > bestScore;
      if (isNewBest) {
        bestScore = score;
        try { localStorage.setItem('moow-best-score', String(bestScore)); } catch (e) {}
        if (bestEl) bestEl.textContent = String(bestScore).padStart(5, '0');
      }
      if (ovTitle) ovTitle.textContent = isNewBest ? 'NEW HIGH SCORE!' : 'GAME OVER';
      if (ovDesc) ovDesc.textContent = `FINAL SCORE: ${score} · COINS: ${coinsCollected} · BEST: ${bestScore}`;
      if (startBtn) startBtn.textContent = 'PLAY AGAIN ↻';
      if (shareBtn) {
        shareBtn.style.display = 'inline-flex';
        shareBtn.onclick = () => {
          const text = encodeURIComponent(`I scored ${score} (${coinsCollected} $MOOW coins) in Moow Runner on moow.fun! 🐱⚡ https://moow.fun`);
          window.open(`https://x.com/intent/tweet?text=${text}`, '_blank', 'noopener');
        };
      }
      if (overlayEl) overlayEl.classList.remove('hidden');
      drawScene();
    }

    function drawCat(fg, bg) {
      const x = Math.round(player.x);
      const y = Math.round(player.y + player.h);
      const stride = Math.sin(frame * 0.45) * 3.5;

      gctx.save();
      gctx.translate(x + 14, y);
      if (player.sliding) {
        gctx.scale(1.12, 0.72);
        gctx.rotate(0.18);
      } else if (player.y < GROUND_Y - 38) {
        gctx.rotate(-0.12);
      }
      gctx.fillStyle = fg;
      gctx.strokeStyle = fg;
      gctx.lineCap = 'round';
      gctx.lineJoin = 'round';

      // Tail
      gctx.lineWidth = 4;
      gctx.beginPath();
      gctx.moveTo(-10, -10);
      gctx.quadraticCurveTo(-20, -16, -16, -28);
      gctx.stroke();

      // Legs
      const rrG = (rx, ry, rw, rh, rad) => {
        gctx.beginPath();
        if (gctx.roundRect) gctx.roundRect(rx, ry, rw, rh, rad);
        else gctx.rect(rx, ry, rw, rh);
        gctx.fill();
      };
      rrG(-9 + stride * 0.6, -7, 5, 7, 2.5);
      rrG(4 - stride * 0.6, -7, 5, 7, 2.5);

      // Torso capsule
      rrG(-12, -21, 24, 16, 8);

      // Head + ears + eye
      gctx.beginPath();
      gctx.arc(8, -28, 9.5, 0, Math.PI * 2);
      gctx.fill();
      gctx.beginPath();
      gctx.moveTo(0, -34); gctx.lineTo(1, -43); gctx.lineTo(7, -36); gctx.fill();
      gctx.beginPath();
      gctx.moveTo(9, -36); gctx.lineTo(15, -43); gctx.lineTo(16, -33); gctx.fill();
      gctx.fillStyle = bg;
      gctx.beginPath();
      gctx.arc(11.5, -29, 2.1, 0, Math.PI * 2);
      gctx.fill();
      gctx.restore();
    }

    function drawScene() {
      const isLight = document.documentElement.classList.contains('light');
      const bg = isLight ? '#ffffff' : '#000000';
      const fg = isLight ? '#000000' : '#ffffff';
      const muted = isLight ? 'rgba(0,0,0,0.34)' : 'rgba(255,255,255,0.34)';

      gctx.fillStyle = bg;
      gctx.fillRect(0, 0, W, H);

      // Snow particles
      gctx.fillStyle = muted;
      snow.forEach((s) => {
        gctx.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
      });

      // Distant pixel mountain ridge
      gctx.fillStyle = muted;
      for (let mx = -((frame * 0.8) % 120); mx < W; mx += 120) {
        gctx.fillRect(Math.round(mx + 20), GROUND_Y - 34, 48, 34);
        gctx.fillRect(Math.round(mx + 32), GROUND_Y - 52, 24, 18);
      }

      // Ground line & pixel dashes
      gctx.fillStyle = fg;
      gctx.fillRect(0, GROUND_Y, W, 3);
      for (let gx = -((frame * speed) % 36); gx < W; gx += 36) {
        gctx.fillRect(Math.round(gx), GROUND_Y + 10, 14, 3);
      }

      // Coins ($MOOW)
      coins.forEach((c) => {
        const cx = Math.round(c.x);
        const cy = Math.round(c.y);
        gctx.fillStyle = fg;
        gctx.fillRect(cx + 2, cy, 12, 16);
        gctx.fillRect(cx, cy + 2, 16, 12);
        gctx.fillStyle = bg;
        gctx.fillRect(cx + 5, cy + 4, 6, 8);
      });

      // Obstacles
      obstacles.forEach((o) => {
        const ox = Math.round(o.x);
        const oy = Math.round(o.y);
        gctx.fillStyle = fg;
        if (o.type === 'gull') {
          const wing = Math.floor(frame / 8) % 2;
          gctx.fillRect(ox, oy + 6, 26, 8);
          gctx.fillRect(ox + 6, oy + (wing ? 0 : 12), 12, 6);
        } else {
          // Jagged pixel iceberg
          gctx.fillRect(ox + 6, oy, o.w - 12, o.h);
          gctx.fillRect(ox, oy + 12, o.w, o.h - 12);
          gctx.fillStyle = bg;
          gctx.fillRect(ox + 10, oy + 10, 4, 12);
        }
      });

      // Particles
      gctx.fillStyle = fg;
      particles.forEach((p) => {
        gctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 4);
      });

      // Floating +50 popups
      gctx.font = '700 12px "JetBrains Mono", "Space Mono", monospace';
      floatingTexts.forEach((ft) => {
        gctx.fillStyle = fg;
        gctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      });

      drawCat(fg, bg);
    }

    function loop() {
      if (!running) return;
      frame++;
      speed = Math.min(10.5, 5.2 + score * 0.0025);

      // Snow drift
      snow.forEach((s) => {
        s.x -= s.v;
        if (s.x < 0) { s.x = W; s.y = Math.random() * (GROUND_Y - 20); }
      });

      // Player physics
      if (player.sliding) {
        player.slideTimer--;
        player.h = 22;
        if (player.slideTimer <= 0) {
          player.sliding = false;
          player.h = 36;
          if (player.y > GROUND_Y - 36) player.y = GROUND_Y - 36;
        }
      }

      player.vy += 0.62;
      player.y += player.vy;
      const floorY = GROUND_Y - player.h;
      if (player.y >= floorY) {
        player.y = floorY;
        player.vy = 0;
        player.jumps = 0;
      }

      // Spawn obstacles
      if (frame % Math.max(48, Math.floor(86 - speed * 3)) === 0) {
        const isGull = score > 250 && Math.random() > 0.65;
        if (isGull) {
          obstacles.push({ type: 'gull', x: W + 20, y: GROUND_Y - 56, w: 26, h: 16 });
        } else {
          const h = 28 + Math.floor(Math.random() * 20);
          const w = 24 + Math.floor(Math.random() * 14);
          obstacles.push({ type: 'ice', x: W + 20, y: GROUND_Y - h, w, h });
        }
      }

      // Spawn coins
      if (frame % 75 === 0) {
        coins.push({ x: W + 20, y: GROUND_Y - (44 + Math.random() * 64), w: 16, h: 16 });
      }

      // Update obstacles & collision
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.x -= speed;
        if (
          player.x + 6 < o.x + o.w - 4 &&
          player.x + player.w - 6 > o.x + 4 &&
          player.y + 4 < o.y + o.h - 4 &&
          player.y + player.h - 4 > o.y + 4
        ) {
          gameOver();
          return;
        }
        if (o.x + o.w < -20) obstacles.splice(i, 1);
      }

      // Update coins
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.x -= speed;
        if (
          player.x < c.x + c.w &&
          player.x + player.w > c.x &&
          player.y < c.y + c.h &&
          player.y + player.h > c.y
        ) {
          score += 50;
          coinsCollected++;
          if (coinsEl) coinsEl.textContent = String(coinsCollected);
          spawnParticles(c.x + 8, c.y + 8, 8);
          floatingTexts.push({ x: c.x, y: c.y, text: '+50', life: 24 });
          if (window.sounds) window.sounds.playCoin();
          coins.splice(i, 1);
          continue;
        }
        if (c.x + c.w < -20) coins.splice(i, 1);
      }

      // Update particles & floating texts
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2;
        p.life--;
        if (p.life <= 0) particles.splice(i, 1);
      }
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y -= 0.8;
        ft.life--;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
      }

      // Score tick
      if (frame % 4 === 0) {
        score++;
        const milestone = Math.floor(score / 500) * 500;
        if (milestone >= 500 && milestone > lastMilestone) {
          lastMilestone = milestone;
          floatingTexts.push({ x: player.x + 12, y: Math.max(40, player.y - 14), text: `${milestone} PTS!`, life: 38 });
          spawnParticles(player.x + 14, player.y, 10);
          if (window.sounds) window.sounds.playCoin();
        }
        if (scoreEl) scoreEl.textContent = String(score).padStart(5, '0');
        if (speedEl) speedEl.textContent = `${(speed / 5.2).toFixed(1)}X`;
        if (stageEl) {
          stageEl.textContent = score >= 1000 ? 'APEX MOOW' : score >= 400 ? 'QWOOP RUNNER' : 'ALLEY KITTY';
        }
      }

      drawScene();
      if (!document.hidden && !paused) rafId = requestAnimationFrame(loop);
      else rafId = null;
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && running && !paused && !rafId) {
        loop();
      } else if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });

    if (startBtn) startBtn.addEventListener('click', startGame);
    if (pauseBtn) pauseBtn.addEventListener('click', togglePause);
    if (jumpBtn) jumpBtn.addEventListener('click', doJump);
    if (slideBtn) slideBtn.addEventListener('click', () => doSlide(true));
    gameCanvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!paused) doJump();
    });

    window.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      if (e.key && e.key.toLowerCase() === 'p' && running) {
        e.preventDefault();
        togglePause();
      } else if ((e.code === 'Space' || e.code === 'ArrowUp') && !paused && (document.activeElement === gameCanvas || running)) {
        e.preventDefault();
        doJump();
      } else if (e.code === 'ArrowDown' && running && !paused) {
        e.preventDefault();
        doSlide(true);
      }
    });

    const themeObs = new MutationObserver(() => { if (!running) drawScene(); });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    drawScene();
  }

  /* ------------------------------------------------------------------------
     9. #history ANIMATED CAT PROWL & POUNCE STRIP
     ------------------------------------------------------------------------ */
  const histCanvas = document.getElementById('historyCatStage') || document.getElementById('historyPenguinStage');
  const histStrip = document.getElementById('historyAnimStrip');
  if (histCanvas) {
    const hctx = histCanvas.getContext('2d');
    let HW = 960;
    const HH = 110;
    const BASE_Y = 92;
    let hTick = 0;
    let px = 60;
    let py = BASE_Y;
    let vy = 0;
    let dust = [];

    function hop(boost = false) {
      if (py >= BASE_Y - 2) {
        vy = boost ? -9.5 : -6.2;
        for (let i = 0; i < (boost ? 8 : 4); i++) {
          dust.push({
            x: px - 6,
            y: BASE_Y,
            vx: -1 - Math.random() * 2.5,
            vy: -Math.random() * 2.5,
            life: 14 + Math.random() * 8
          });
        }
      }
    }

    if (histStrip) {
      const triggerHistHop = () => {
        hop(true);
        if (window.sounds) window.sounds.playPolarChirp();
      };
      histStrip.addEventListener('click', triggerHistHop);
      bindActivateKey(histStrip, triggerHistHop);
    }

    function drawHistoryCat() {
      const isLight = document.documentElement.classList.contains('light');
      const fg = isLight ? '#0a0a0a' : '#ffffff';
      const muted = isLight ? 'rgba(10,10,10,0.16)' : 'rgba(255,255,255,0.2)';

      const rect = histCanvas.getBoundingClientRect();
      const cssW = rect.width > 20 ? rect.width : 960;
      const cssH = rect.height > 10 ? rect.height : 110;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(cssW * dpr));
      const targetH = Math.max(1, Math.round(cssH * dpr));
      if (histCanvas.width !== targetW || histCanvas.height !== targetH) {
        histCanvas.width = targetW;
        histCanvas.height = targetH;
      }
      HW = HH * (cssW / cssH);
      const scale = targetH / HH;
      hctx.setTransform(scale, 0, 0, scale, 0, 0);

      hctx.clearRect(0, 0, HW, HH);

      // Subtle monochrome waveform hills
      hctx.strokeStyle = muted;
      hctx.lineWidth = 1.5;
      hctx.beginPath();
      for (let x = 0; x <= HW; x += 8) {
        const y = BASE_Y - 12 - Math.sin((x + hTick * 2.2) * 0.024) * 10 - Math.cos((x - hTick) * 0.012) * 5;
        if (x === 0) hctx.moveTo(x, y);
        else hctx.lineTo(x, y);
      }
      hctx.stroke();

      // Baseline horizon
      hctx.strokeStyle = fg;
      hctx.lineWidth = 2;
      hctx.beginPath();
      hctx.moveTo(0, BASE_Y);
      hctx.lineTo(HW, BASE_Y);
      hctx.stroke();

      // Traveling speed dashes
      hctx.fillStyle = muted;
      for (let wx = -((hTick * 2.8) % 52); wx < HW; wx += 52) {
        hctx.beginPath();
        if (hctx.roundRect) hctx.roundRect(wx, BASE_Y + 7, 22, 3, 1.5);
        else hctx.rect(wx, BASE_Y + 7, 22, 3);
        hctx.fill();
      }

      // Smooth dust orbs
      hctx.fillStyle = fg;
      dust.forEach((d) => {
        hctx.beginPath();
        hctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2);
        hctx.fill();
      });

      // Sleek Image-2 minimalist black hopping cat
      const bg = isLight ? '#ffffff' : '#000000';
      const x = px - 12;
      const y = py - 26;
      const stride = Math.sin(hTick * 0.25) * 3;
      hctx.save();
      hctx.fillStyle = fg;
      hctx.strokeStyle = fg;
      hctx.lineWidth = 3.5;
      hctx.lineCap = 'round';
      // Tail
      hctx.beginPath();
      hctx.moveTo(x + 2, y + 14);
      hctx.quadraticCurveTo(x - 10, y + 6 + stride * 0.5, x - 6, y - 4);
      hctx.stroke();
      // Torso capsule
      hctx.beginPath();
      if (hctx.roundRect) hctx.roundRect(x, y + 8, 22, 14, 7);
      else hctx.rect(x, y + 8, 22, 14);
      hctx.fill();
      // Head + pointy ears
      hctx.beginPath();
      hctx.arc(x + 21, y + 4, 9, 0, Math.PI * 2);
      hctx.fill();
      hctx.beginPath();
      hctx.moveTo(x + 14, y - 2); hctx.lineTo(x + 15, y - 10); hctx.lineTo(x + 20, y - 4); hctx.fill();
      hctx.beginPath();
      hctx.moveTo(x + 22, y - 4); hctx.lineTo(x + 27, y - 10); hctx.lineTo(x + 28, y - 2); hctx.fill();
      // White eye
      hctx.fillStyle = bg;
      hctx.beginPath();
      hctx.arc(x + 24, y + 3, 1.8, 0, Math.PI * 2);
      hctx.fill();
      // Paws
      hctx.fillStyle = fg;
      hctx.beginPath();
      if (hctx.roundRect) {
        hctx.roundRect(x + 4 + stride * 0.4, y + 20, 4.5, 6, 2);
        hctx.roundRect(x + 14 - stride * 0.4, y + 20, 4.5, 6, 2);
      } else {
        hctx.rect(x + 4, y + 20, 4.5, 6);
        hctx.rect(x + 14, y + 20, 4.5, 6);
      }
      hctx.fill();
      hctx.restore();
    }

    let histVisible = true;
    let histRaf = null;

    function histLoop() {
      if (document.hidden || !histVisible) {
        histRaf = null;
        return;
      }
      hTick++;
      px += 2.2;
      if (px > HW + 20) px = -30;

      if (hTick % 55 === 0) hop(false);

      vy += 0.55;
      py += vy;
      if (py >= BASE_Y) {
        py = BASE_Y;
        vy = 0;
      }

      for (let i = dust.length - 1; i >= 0; i--) {
        dust[i].x += dust[i].vx;
        dust[i].y += dust[i].vy;
        dust[i].life--;
        if (dust[i].life <= 0) dust.splice(i, 1);
      }

      drawHistoryCat();
      if (!reducedMotion) histRaf = requestAnimationFrame(histLoop);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        histVisible = entries[0] ? entries[0].isIntersecting : true;
        if (histVisible && !reducedMotion && !document.hidden && !histRaf) histLoop();
      }, { rootMargin: '80px' }).observe(histCanvas);
    }
    new MutationObserver(() => drawHistoryCat()).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && histVisible && !reducedMotion && !histRaf) histLoop();
      else if (document.hidden && histRaf) { cancelAnimationFrame(histRaf); histRaf = null; }
    });

    if (reducedMotion) {
      px = 180;
      drawHistoryCat();
    } else {
      histLoop();
    }
  }

  /* ------------------------------------------------------------------------
     10. INVERTED BAND CAT PARADE & CORNER COMPANION MOOW
     ------------------------------------------------------------------------ */
  const paradeCanvas = document.getElementById('bandCatParade') || document.getElementById('bandPenguinParade');
  if (paradeCanvas) {
    const pctx = paradeCanvas.getContext('2d');
    const PW = 340;
    const PH = 44;
    let pTick = 0;
    let paradeVisible = true;
    let paradeRaf = null;

    function drawParade(scheduleNext) {
      pctx.clearRect(0, 0, PW, PH);

      // Monochrome data stream pulse line inside inverted pure-black end band
      pctx.strokeStyle = 'rgba(255,255,255,0.22)';
      pctx.lineWidth = 1.5;
      pctx.beginPath();
      pctx.moveTo(0, PH - 6);
      pctx.lineTo(PW, PH - 6);
      pctx.stroke();

      for (let i = 0; i < 3; i++) {
        const x = ((pTick * 1.3 + i * 114) % (PW + 32)) - 20;
        const bob = reducedMotion ? 0 : Math.sin((pTick + i * 18) * 0.14) * 2.5;
        const cy = PH * 0.45 + bob;
        pctx.fillStyle = 'rgba(255,255,255,0.28)';
        pctx.beginPath();
        pctx.arc(x, cy, 8.5, 0, Math.PI * 2);
        pctx.fill();
        pctx.fillStyle = '#ffffff';
        pctx.beginPath();
        pctx.arc(x, cy, 4, 0, Math.PI * 2);
        pctx.fill();
      }

      if (scheduleNext && !reducedMotion && paradeVisible && !document.hidden) {
        pTick++;
        paradeRaf = requestAnimationFrame(() => drawParade(true));
      } else if (scheduleNext) {
        paradeRaf = null;
      }
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        paradeVisible = entries[0] ? entries[0].isIntersecting : true;
        if (paradeVisible && !reducedMotion && !document.hidden && !paradeRaf) drawParade(true);
      }, { rootMargin: '80px' }).observe(paradeCanvas);
    }
    new MutationObserver(() => drawParade(false)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && paradeVisible && !reducedMotion && !paradeRaf) drawParade(true);
      else if (document.hidden && paradeRaf) { cancelAnimationFrame(paradeRaf); paradeRaf = null; }
    });

    drawParade(!reducedMotion);
  }

  const cornerBtn = document.getElementById('cornerPenguinBtn');
  const cornerBubble = document.getElementById('cornerChirpBubble');
  if (cornerBtn) {
    const CORNER_LINES = ['MEOW! MEOW!', 'QWOOP.FUN!', 'MOOW.FUN ♥', '0% TAX!', 'ALGORAND L1!', 'GM FRENS!', 'NINE LIVES!'];
    let cornerLineIdx = 0;
    let bubbleTimer = null;
    let hopTimer = null;

    function triggerCornerHop(showText) {
      cornerBtn.classList.remove('hopping');
      void cornerBtn.offsetWidth;
      cornerBtn.classList.add('hopping');
      clearTimeout(hopTimer);
      hopTimer = setTimeout(() => cornerBtn.classList.remove('hopping'), 220);

      if (showText && cornerBubble) {
        cornerBubble.textContent = CORNER_LINES[cornerLineIdx % CORNER_LINES.length];
        cornerLineIdx++;
        cornerBubble.classList.add('show');
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => cornerBubble.classList.remove('show'), 1600);
      }
    }

    let lastScrollHop = 0;
    window.addEventListener('scroll', () => {
      const now = Date.now();
      if (now - lastScrollHop > 260) {
        lastScrollHop = now;
        triggerCornerHop(false);
      }
    }, { passive: true });

    cornerBtn.addEventListener('click', () => {
      triggerCornerHop(true);
      incrementColonyChirp();
      if (window.sounds) window.sounds.playPolarChirp();
    });
  }

  /* ------------------------------------------------------------------------
     11. SCROLL PROGRESS, INSTANT HASH REVEAL & ACTIVE SECTION SPY
     ------------------------------------------------------------------------ */
  const scrollBar = document.querySelector('.scroll-progress, .page-scroll-bar');
  const topShell = document.querySelector('.top-shell');
  const spyLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const spyMap = new Map(spyLinks.map((a) => [a.getAttribute('href').slice(1), a]));
  const allMainSections = [...document.querySelectorAll('main section[id]')];

  function revealTargetSection(hash) {
    if (!hash || hash === '#') return;
    const target = document.getElementById(hash.replace(/^#/, ''));
    if (!target) return;
    target.querySelectorAll('.rv:not(.in)').forEach((el) => el.classList.add('in'));
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => revealTargetSection(link.getAttribute('href')));
  });
  window.addEventListener('hashchange', () => revealTargetSection(window.location.hash));
  if (window.location.hash) revealTargetSection(window.location.hash);

  function updateScrollUi() {
    if (topShell) {
      topShell.classList.toggle('is-scrolled', window.scrollY > 24);
    }
    if (cornerBtn) {
      const cornerWrap = cornerBtn.closest('.corner-penguin-wrap');
      if (cornerWrap) cornerWrap.classList.toggle('visible', window.scrollY > 260);
    }
    if (scrollBar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollBar.style.transform = `scaleX(${pct})`;
    }
    if (spyLinks.length && allMainSections.length) {
      const y = window.scrollY + 140;
      let activeId = '';
      allMainSections.forEach((sec) => {
        if (sec.offsetTop <= y && y < sec.offsetTop + sec.offsetHeight) {
          activeId = sec.id;
        }
      });
      const activeLink = spyMap.get(activeId) || null;
      spyLinks.forEach((link) => {
        const isAct = link === activeLink;
        link.classList.toggle('active', isAct);
        if (isAct) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
  }
  if (topShell || scrollBar || spyLinks.length) {
    window.addEventListener('scroll', updateScrollUi, { passive: true });
    updateScrollUi();
  }

  // Keep navbar / drawer Memes Vault count synchronized when both datasets are loaded
  if (Array.isArray(window.MEMES_DATA) && Array.isArray(window.MOOW_VIDEOS)) {
    const totalVault = window.MEMES_DATA.length + window.MOOW_VIDEOS.length;
    if (totalVault > 0) {
      document.querySelectorAll('[data-vault-nav]').forEach((el) => {
        el.textContent = `Memes (${totalVault})`;
      });
    }
  }
  /* ------------------------------------------------------------------------
     12. COMMUNITY CHIRP MACHINE & 1-TAP CT RAID DECK (#raid)
     ------------------------------------------------------------------------ */
  const raidChirpBtn = document.getElementById('raidChirpBtn');
  if (raidChirpBtn) {
    raidChirpBtn.addEventListener('click', () => {
      incrementColonyChirp();
      if (window.sounds) window.sounds.playPolarChirp();
    });
  }

  const raidPostEl = document.getElementById('raidPostText');
  const raidVibesEl = document.getElementById('raidVibes');
  const raidNextBtn = document.getElementById('raidNextBtn');
  const raidShuffleBtn = document.getElementById('raidShuffleBtn');
  const raidCopyBtn = document.getElementById('raidCopyBtn');
  const raidTweetBtn = document.getElementById('raidTweetBtn');
  const raidCaToggle = document.getElementById('raidIncludeCa');
  const raidTagsToggle = document.getElementById('raidIncludeTags');
  const raidCharCountEl = document.getElementById('raidCharCount');
  const raidCounterEl = document.getElementById('raidPostCounter');
  const raidQuickCardsEl = document.getElementById('raidQuickCards');
  const raidRefreshQuickBtn = document.getElementById('raidRefreshQuick');

  if (raidPostEl && raidVibesEl) {
    const MOOW_CA = 'https://qwoop.fun · TG: https://t.me/moowfun';
    const MOOW_TAGS = '#MOOW #Algorand #qwoopfun @moowfun';
    const RAID_POSTS = {
      alpha: [
        'Algorand’s flagship cat meme coin: $MOOW. 🐱\n\n$MOOW launching on qwoop.fun on Algorand — 0% tax, empty freeze/clawback keys, permanent Tinyman v2 LP lock.\n\nhttps://moow.fun',
        '100% fair launch on qwoop.fun for Algorand.\nMoow ($MOOW) brings nine lives and 0% tax to qwoop.fun.\n\n0% tax · 100% fair launch · https://moow.fun',
        'Nine lives. Pure Algorand.\nZero VCs. Zero presale. Zero tax. ∞ LP Lock on Tinyman v2.\n\nMoow ($MOOW) on qwoop.fun.\nExplore: https://moow.fun',
        'Why fade the flagship cat of Algorand?\n$MOOW pairs 0% tax fair launch on qwoop.fun with 990+ memes, WebM clips & the free Pro Meme Studio.\n\nPounce in: https://moow.fun',
        'Paper hands fold in 2.8 seconds. Moows land on their paws.\n$MOOW on Algorand & qwoop.fun — built by the community, for the community. 🐱⚡\n\nhttps://moow.fun'
      ],
      meme: [
        'Paper hands fold at the first red candle.\nDiamond paws hold all nine lives on Algorand. 🐾🐱\n\n990+ $MOOW memes & WebM Video Studio:\nhttps://moow.fun',
        'Me checking my $MOOW bag after entering the ~28s Qwoop Window on qwoop.fun with 0% tax:\n\n🎩🐱☕ "Nothing but green candles on Algorand."\n\nMake a meme: https://moow.fun/meme-maker.html',
        'POV: You faded $MOOW on qwoop.fun on Algorand.\n\n$MOOW // https://moow.fun',
        'Created a custom Moow meme in 15 seconds flat ⚡🐱\nAlgorand meme season runs on moow.fun.\n\nBuild yours: https://moow.fun/meme-maker.html',
        'Other chains have dogs & frogs.\nAlgorand has $MOOW launching on qwoop.fun. MEOW! 🐱💎\n\nhttps://moow.fun'
      ],
      tax: [
        '0% buy tax.\n0% sell tax.\nEmpty freeze & clawback addresses.\n100% fair Qwoop Window on qwoop.fun → Tinyman v2 LP lock. ∞\n\n$MOOW // https://moow.fun',
        'Why pay 5% buy & 5% sell dev taxes to get diluted?\nOn Algorand, 100% of every $MOOW swap goes straight to your Pera or Defly wallet.\n\nVerify: https://moow.fun',
        'No VC cliffs.\nNo team wallets dumping at TGE.\nNo admin keys, no freeze, no clawback.\n\n$MOOW on qwoop.fun 🐱 https://moow.fun',
        'Finality: ~2.8s\nTx Fee: 0.001 ALGO\nToken Tax: 0%\nPaws: Diamond\n\n$MOOW on Algorand · https://moow.fun',
        'Every $100 swapped for $MOOW stays $100 in $MOOW.\nZero hidden skims. Zero freeze/clawback tricks.\n\nPure qwoop.fun launch: https://moow.fun'
      ],
      lz: [
        'Pure Proof-of-Stake. ~2.8s instant finality. Zero forks. 🐱⚡\n\n$MOOW launches natively as an Algorand Standard Asset (ASA) on qwoop.fun.\n\nhttps://moow.fun',
        'Using Pera Wallet, Defly, or Lute on Algorand? ⇄\n$MOOW settles in 2.8 seconds for 0.001 ALGO with 0% token tax.\n\nhttps://moow.fun',
        'Algorand deserved an iconic community cat mascot.\nMeet Moow ($MOOW) — fair launch on qwoop.fun. ⚡🐱\n\nhttps://moow.fun',
        'Qwoop Window → Bonding Curve Graduation → Permanent Tinyman v2 Liquidity.\nNo rugs. Just pure Algorand speed.\n\n$MOOW // https://moow.fun',
        'Zero forks. Instant finality. Immutable qwoop.fun contracts.\n$MOOW is built different on Algorand. 🅰️🐱 https://moow.fun'
      ],
      fun: [
        '100% Fair Launch on qwoop.fun.\nThe ~28-second Qwoop Window gives everyone the exact same entry price — zero sniper edge. 🐱🚀\n\nJoin now: https://qwoop.fun/t/3818030206',
        'qwoop.fun bonding curve check: once filled, $MOOW liquidity locks permanently on Tinyman v2 forever. ∞\n\nBrowse the vault: https://moow.fun/memes.html',
        'If you understand qwoop.fun mechanics on Algorand, you already know what happens to the #1 cat ticker $MOOW. 🐱⚡\n\n$MOOW · https://moow.fun',
        'Moow colony forming on qwoop.fun right now.\n990+ artworks & WebM clips ready, Pro Studio live, Runner arcade humming.\n\nWhere are the Algorand cats? 🐱👇 https://moow.fun',
        'Qwoop Window → Curve Graduation → Tinyman v2 Eternity.\nSupport $MOOW on qwoop.fun! 💎🐾 https://moow.fun'
      ],
      gm: [
        'GM Moows 🐱☕\n\n0% tax, ~2.8s finality, and a great day to build on Algorand.\nSay it back & raid the feed! https://moow.fun',
        'GM $MOOW Colony! ☀️🐾\nCoffee hot, paws diamond, meme vault loaded with 990+ artworks & WebM loops.\n\nWho is awake on Algorand today? 🐱👇',
        'GN Algorand 🌙🐱\nRest easy knowing Tinyman v2 LP locks forever, freeze/clawback are empty, and tax is literally 0%.\n\nSee you at sunrise: https://moow.fun',
        'Algorand Roll Call 🐱✅\nReact with a 🐱 if you are ready for $MOOW on qwoop.fun.\n\nhttps://moow.fun',
        'GM to everyone who knows:\nNine. Lives. Pure. Algorand. ⚡🐱\n\n$MOOW // moow.fun'
      ],
      reply: [
        'Nine lives. Pure Algorand. 🐱 $MOOW on qwoop.fun · 0% tax · 100% fair launch 🔥',
        'MEOW! Reporting for duty on Algorand! 🐱💎 $MOOW https://moow.fun',
        'Algorand + qwoop.fun + $MOOW = purest meta on CT right now. $MOOW ⚡🐱',
        'Drop that in the Moow Vault! 990+ memes & WebM clips ready for raiding: https://moow.fun/memes.html 🐱🚀',
        '0% buy tax, 0% sell tax, 100% fair Qwoop Window on qwoop.fun. Pounce with $MOOW 🐾🐱'
      ]
    };
    const VIBE_KEYS = Object.keys(RAID_POSTS);
    const totalTemplates = VIBE_KEYS.reduce((n, k) => n + RAID_POSTS[k].length, 0);

    let activeVibe = 'alpha';
    let vibePostIdx = 0;
    let includeCa = false;
    let includeTags = false;

    const escapeHtml = (str) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const formatWithOptions = (baseText) => {
      let out = baseText;
      if (includeCa) out += `\nLaunch: ${MOOW_CA}`;
      if (includeTags) out += `\n${MOOW_TAGS}`;
      return out;
    };

    const syncTweetHref = () => {
      const len = raidPostEl.value.length;
      if (raidCharCountEl) {
        raidCharCountEl.textContent = `${len} / 280`;
        raidCharCountEl.classList.toggle('over', len > 280);
      }
      if (raidTweetBtn) {
        raidTweetBtn.href = `https://x.com/intent/tweet?text=${encodeURIComponent(raidPostEl.value)}`;
      }
    };

    const loadRaidPost = () => {
      const list = RAID_POSTS[activeVibe] || RAID_POSTS.alpha;
      const idx = ((vibePostIdx % list.length) + list.length) % list.length;
      raidPostEl.value = formatWithOptions(list[idx]);
      if (raidCounterEl) {
        raidCounterEl.textContent = `POST ${idx + 1} / ${list.length} · ${totalTemplates} TEMPLATES`;
      }
      syncTweetHref();
    };

    const VIBE_LABELS = { alpha: 'ALPHA', meme: 'MEME', tax: '0% TAX', lz: 'ALGORAND', fun: 'QWOOP.FUN', gm: 'GM / GN', reply: 'REPLY' };
    const renderQuickCards = () => {
      if (!raidQuickCardsEl) return;
      const pool = [];
      VIBE_KEYS.forEach((k) => {
        RAID_POSTS[k].forEach((text, i) => {
          pool.push({ vibe: VIBE_LABELS[k] || k.toUpperCase(), vibeKey: k, idx: i, text });
        });
      });
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const picks = pool.slice(0, 3);
      raidQuickCardsEl.innerHTML = picks.map((p, k) => `
        <article class="raid-qcard">
          <div class="raid-qcard-top">
            <span class="raid-qcard-tag">${p.vibe}</span>
            <span class="raid-qcard-len">${p.text.length}c</span>
          </div>
          <p class="raid-qcard-body">${escapeHtml(p.text).replace(/\n/g, '<br>')}</p>
          <div class="raid-qcard-actions">
            <button type="button" class="raid-pill-btn q-load-btn" data-qidx="${k}">EDIT ✎</button>
            <button type="button" class="raid-pill-btn q-copy-btn" data-qidx="${k}">COPY</button>
            <a href="https://x.com/intent/tweet?text=${encodeURIComponent(p.text)}" target="_blank" rel="noopener noreferrer" class="raid-pill-btn is-dark">POST ↗</a>
          </div>
        </article>
      `).join('');

      raidQuickCardsEl.querySelectorAll('.q-load-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = picks[parseInt(btn.dataset.qidx, 10)];
          if (!item) return;
          activeVibe = item.vibeKey;
          vibePostIdx = item.idx;
          raidVibesEl.querySelectorAll('[data-rvibe]').forEach((b) => {
            b.classList.toggle('active', b.dataset.rvibe === activeVibe);
          });
          loadRaidPost();
          raidPostEl.focus();
          if (window.sounds) window.sounds.playPing();
          if (window.showMoowToast) window.showMoowToast('LOADED INTO COMPOSER');
        });
      });
      raidQuickCardsEl.querySelectorAll('.q-copy-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = picks[parseInt(btn.dataset.qidx, 10)];
          if (item) window.copyContract(formatWithOptions(item.text), btn);
        });
      });
    };

    loadRaidPost();
    renderQuickCards();

    raidPostEl.addEventListener('input', syncTweetHref);
    if (raidCaToggle) {
      raidCaToggle.addEventListener('click', () => {
        includeCa = !includeCa;
        raidCaToggle.classList.toggle('active', includeCa);
        raidCaToggle.textContent = includeCa ? '✓ QWOOP INCLUDED' : '+ INCLUDE QWOOP';
        loadRaidPost();
        if (window.sounds) window.sounds.playPing();
      });
    }
    if (raidTagsToggle) {
      raidTagsToggle.addEventListener('click', () => {
        includeTags = !includeTags;
        raidTagsToggle.classList.toggle('active', includeTags);
        raidTagsToggle.textContent = includeTags ? '✓ #TAGS ON' : '+ #TAGS';
        loadRaidPost();
        if (window.sounds) window.sounds.playPing();
      });
    }
    raidVibesEl.querySelectorAll('[data-rvibe]').forEach((b) => {
      b.addEventListener('click', () => {
        raidVibesEl.querySelectorAll('[data-rvibe]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        activeVibe = b.dataset.rvibe;
        vibePostIdx = 0;
        loadRaidPost();
        if (window.sounds) window.sounds.playPing();
      });
    });
    if (raidNextBtn) {
      raidNextBtn.addEventListener('click', () => {
        vibePostIdx++;
        loadRaidPost();
        if (window.sounds) window.sounds.playPing();
      });
    }
    if (raidShuffleBtn) {
      raidShuffleBtn.addEventListener('click', () => {
        const randKey = VIBE_KEYS[Math.floor(Math.random() * VIBE_KEYS.length)];
        const randList = RAID_POSTS[randKey];
        activeVibe = randKey;
        vibePostIdx = Math.floor(Math.random() * randList.length);
        raidVibesEl.querySelectorAll('[data-rvibe]').forEach((x) => {
          x.classList.toggle('active', x.dataset.rvibe === activeVibe);
        });
        loadRaidPost();
        if (window.sounds) window.sounds.playCoin();
      });
    }
    if (raidRefreshQuickBtn) {
      raidRefreshQuickBtn.addEventListener('click', () => {
        renderQuickCards();
        if (window.sounds) window.sounds.playPing();
      });
    }
    if (raidCopyBtn) {
      raidCopyBtn.addEventListener('click', () => window.copyContract(raidPostEl.value, raidCopyBtn));
    }
  }

  /* ------------------------------------------------------------------------
     13. ALGORAND ECOSYSTEM ROUTE PREVIEW (#omniBar) & LIGHTBOX PNG CLIPBOARD HELPER
     ------------------------------------------------------------------------ */
  const omniChainsEl = document.getElementById('omniChains');
  const omniMetaEl = document.getElementById('omniMeta');
  if (omniChainsEl && omniMetaEl) {
    omniChainsEl.querySelectorAll('[data-chain]').forEach((btn) => {
      btn.addEventListener('click', () => {
        omniChainsEl.querySelectorAll('[data-chain]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const [name, eid, eta] = btn.dataset.chain.split('|');
        omniMetaEl.textContent = `ALGORAND L1 → ${name} (${eid}) · NATIVE ASA · FINALITY ${eta} · FEE 0.001 ALGO · 0% TAX`;
        if (window.sounds) window.sounds.playPing();
      });
    });
  }

  // 1-Click Copy Algorand Mainnet RPC URL
  const addZeroBtn = document.getElementById('addZeroChainBtn');
  const addZeroStatus = document.getElementById('addZeroStatus');
  if (addZeroBtn) {
    addZeroBtn.addEventListener('click', () => {
      const rpcUrl = 'https://mainnet-api.algonode.cloud';
      window.copyContract(rpcUrl, addZeroBtn);
      if (addZeroStatus) addZeroStatus.textContent = 'ALGORAND MAINNET RPC COPIED ✓';
    });
  }

  window.copyMemeImageToClipboard = function (imgEl, btn) {
    if (!imgEl) return;
    const orig = (btn && (btn.dataset.origText || btn.textContent)) || 'Copy PNG';
    if (btn) btn.dataset.origText = orig;
    const flash = (msg) => {
      if (!btn) return;
      btn.textContent = msg;
      clearTimeout(btn._imgCopyTimer);
      btn._imgCopyTimer = setTimeout(() => { btn.textContent = orig; }, 1800);
    };
    if (!navigator.clipboard || typeof window.ClipboardItem === 'undefined') {
      flash('USE HTTP/HTTPS');
      return;
    }
    try {
      const c = document.createElement('canvas');
      c.width = imgEl.naturalWidth || 1024;
      c.height = imgEl.naturalHeight || 1024;
      c.getContext('2d').drawImage(imgEl, 0, 0, c.width, c.height);
      c.toBlob(async (blob) => {
        if (!blob) { flash('NEEDS HTTP SERVER'); return; }
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          if (window.sounds) window.sounds.playCoin();
          if (window.showMoowToast) window.showMoowToast('✓ PNG COPIED TO CLIPBOARD');
          flash('✓ COPIED PNG');
        } catch (_) {
          flash('COPY BLOCKED');
        }
      }, 'image/png');
    } catch (_) {
      flash('NEEDS HTTP SERVER');
    }
  };

  /* ------------------------------------------------------------------------
     17. ALGORAND TOKEN BUYBOT SHOWCASE (#buybot · @algo_buybot)
     ------------------------------------------------------------------------ */
  (function initBuyBotSection() {
    const tablist = document.getElementById('buybotTablist');
    if (!tablist) return;

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = {
      alerts: document.getElementById('buybotPanelAlerts'),
      toggles: document.getElementById('buybotPanelToggles'),
      raid: document.getElementById('buybotPanelRaid'),
    };

    function activateTab(key, moveFocus) {
      tabs.forEach((tab) => {
        const match = tab.dataset.btab === key;
        tab.setAttribute('aria-selected', match ? 'true' : 'false');
        tab.tabIndex = match ? 0 : -1;
        if (match && moveFocus) tab.focus();
      });
      Object.entries(panels).forEach(([k, panel]) => {
        if (!panel) return;
        const show = k === key;
        panel.hidden = !show;
        if (show) panel.setAttribute('tabindex', '0');
        else panel.removeAttribute('tabindex');
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        activateTab(tab.dataset.btab, false);
        if (window.sounds) window.sounds.playPing();
      });
      tab.addEventListener('keydown', (e) => {
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          activateTab(tabs[nextIdx].dataset.btab, true);
          if (window.sounds) window.sounds.playPing();
        }
      });
    });

    const backBtn = document.getElementById('buybotBackToAlertsBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        activateTab('alerts', true);
        if (window.sounds) window.sounds.playPing();
      });
    }

    // Token Feed + Trade Simulation Data
    const MOOW_TOKEN = {
      symbol: '$MOOW',
      asa: '3818030206',
      usd: '$0.000148',
      mcap: '$148.0K',
      algoPrice: 0.0932,
      unitRate: 2580,
      scanHref: 'https://allo.info/asset/3818030206',
      buyHref: 'https://qwoop.fun/t/3818030206',
    };

    const SIMS = {
      shrimp: { algo: 24.0, arrows: 4, pct: '+1.2%', kind: 'buy', trend: '🔥 #1 TRENDING' },
      std:    { algo: 89.3, arrows: 8, pct: '+4.5%', kind: 'buy', trend: '🔥 #1 TRENDING' },
      whale:  { algo: 1450.0, arrows: 18, pct: '+19.8%', kind: 'whale', trend: '🐳 WHALE ALERT' },
      burn:   { algo: 420.0, arrows: 12, pct: 'SUPPLY BURNED', kind: 'burn', trend: '🔥 BUYBACK & BURN' },
    };

    let activeSim = 'std';

    const elTrendBadge = document.getElementById('buybotTrendBadge');
    const elAlertEmoji = document.getElementById('buybotAlertEmoji');
    const elAlertTitle = document.getElementById('buybotAlertTitle');
    const elAlertRank = document.getElementById('buybotAlertRank');
    const elArrows = document.getElementById('buybotArrowMatrix');
    const elSpent = document.getElementById('buybotSpentVal');
    const elGot = document.getElementById('buybotGotVal');
    const elUsd = document.getElementById('buybotUsdVal');
    const elMcap = document.getElementById('buybotMcapVal');
    const elBuyer = document.getElementById('buybotBuyerVal');
    const elAsa = document.getElementById('buybotAsaVal');
    const elScanBtn = document.getElementById('buybotScanBtn');
    const elScanText = document.getElementById('buybotScanText');
    const elBuyBtn = document.getElementById('buybotBuyBtn');
    const elBuyText = document.getElementById('buybotBuyText');

    function renderAlertPreview() {
      const tk = MOOW_TOKEN;
      const sm = SIMS[activeSim];
      if (!tk || !sm || !elArrows) return;

      const usdTotal = (sm.algo * tk.algoPrice).toFixed(2);
      const tokenAmt = Math.round(sm.algo * tk.unitRate).toLocaleString('en-US');
      const isBurn = sm.kind === 'burn';

      if (elTrendBadge) elTrendBadge.textContent = sm.trend;
      if (elAlertEmoji) elAlertEmoji.textContent = isBurn ? '🔥' : '▲';
      if (elAlertTitle) {
        elAlertTitle.textContent = isBurn ? `${tk.symbol} Burn!` : `${tk.symbol} Buy!`;
      }
      if (elAlertRank) elAlertRank.textContent = sm.trend;

      elArrows.replaceChildren();
      for (let i = 0; i < sm.arrows; i++) {
        const sp = document.createElement('span');
        sp.className = 'buybot-arrow-dot';
        sp.textContent = isBurn ? '🔥' : '▲';
        elArrows.appendChild(sp);
      }

      if (elSpent) elSpent.textContent = `${sm.algo.toFixed(4)} ALGO ($${usdTotal})`;
      if (elGot) elGot.textContent = isBurn ? `${tokenAmt} ${tk.symbol} Burned` : `${tokenAmt} ${tk.symbol}`;
      if (elUsd) elUsd.textContent = tk.usd;
      if (elMcap) elMcap.textContent = tk.mcap;
      if (elBuyer) elBuyer.textContent = isBurn ? '🔥 PERMANENT' : `▲ ${sm.pct}`;
      if (elAsa) elAsa.textContent = tk.asa;
      if (elScanBtn) elScanBtn.href = tk.scanHref;
      if (elScanText) elScanText.textContent = `🔎 ${tk.symbol} Scan`;
      if (elBuyBtn) elBuyBtn.href = tk.buyHref;
      if (elBuyText) elBuyText.textContent = `⚡ Buy ${tk.symbol}`;
    }

    const simGroup = document.getElementById('buybotSimRow');
    if (simGroup) {
      simGroup.querySelectorAll('[data-bsim]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeSim = btn.dataset.bsim || 'std';
          simGroup.querySelectorAll('[data-bsim]').forEach((b) => b.classList.toggle('active', b === btn));
          activateTab('alerts', false);
          renderAlertPreview();
          if (window.sounds) {
            if (activeSim === 'whale' || activeSim === 'burn') window.sounds.playCoin();
            else window.sounds.playPing();
          }
        });
      });
    }

    // Alert Switches (9 one-click toggles)
    const switches = Array.from(document.querySelectorAll('.buybot-switch-inp'));
    const countEl = document.getElementById('buybotToggleCount');
    const resetTogglesBtn = document.getElementById('buybotResetTogglesBtn');

    function syncSwitchSummary() {
      const enabled = switches.filter((s) => s.checked).length;
      if (countEl) countEl.textContent = `${enabled} / ${switches.length} ALERTS ENABLED`;
    }

    switches.forEach((sw) => {
      sw.addEventListener('change', () => {
        syncSwitchSummary();
        if (window.sounds) window.sounds.playPing();
      });
    });

    if (resetTogglesBtn) {
      resetTogglesBtn.addEventListener('click', () => {
        switches.forEach((sw) => { sw.checked = true; });
        syncSwitchSummary();
        if (window.showMoowToast) window.showMoowToast('✓ ALL 9 BUYBOT ALERTS ENABLED');
        if (window.sounds) window.sounds.playCoin();
      });
    }

    // X Raid Steppers & Inline Config Buttons
    const raidState = { likes: 10, reposts: 5, replies: 3, durIdx: 1, refIdx: 1, presetIdx: 0 };
    const DURATIONS = ['15 min', '30 min', '60 min'];
    const REFRESHES = ['15s', '30s', '60s'];
    const PRESETS = [
      { likes: 10, reposts: 5, replies: 3 },
      { likes: 25, reposts: 10, replies: 5 },
      { likes: 50, reposts: 25, replies: 15 },
    ];

    function syncRaidViews() {
      const mapText = [
        ['buybotPrevLikes', String(raidState.likes)],
        ['bbStepLikes', String(raidState.likes)],
        ['buybotPrevReposts', String(raidState.reposts)],
        ['bbStepReposts', String(raidState.reposts)],
        ['buybotPrevReplies', String(raidState.replies)],
        ['bbStepReplies', String(raidState.replies)],
        ['buybotPrevDuration', DURATIONS[raidState.durIdx]],
        ['bbKbDurVal', DURATIONS[raidState.durIdx]],
        ['buybotPrevRefresh', REFRESHES[raidState.refIdx]],
        ['bbKbRefVal', REFRESHES[raidState.refIdx]],
      ];
      mapText.forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      });
    }

    document.querySelectorAll('[data-rstep]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [field, deltaRaw] = (btn.dataset.rstep || '').split(':');
        const delta = parseInt(deltaRaw, 10) || 0;
        if (field === 'likes') raidState.likes = Math.max(5, Math.min(250, raidState.likes + delta));
        else if (field === 'reposts') raidState.reposts = Math.max(5, Math.min(150, raidState.reposts + delta));
        else if (field === 'replies') raidState.replies = Math.max(1, Math.min(100, raidState.replies + delta));
        activateTab('raid', false);
        syncRaidViews();
        if (window.sounds) window.sounds.playPing();
      });
    });

    const kbPresetBtn = document.getElementById('bbKbPresetBtn');
    const kbDurBtn = document.getElementById('bbKbDurBtn');
    const kbRefBtn = document.getElementById('bbKbRefBtn');
    const kbCopyRaidBtn = document.getElementById('bbKbCopyRaidBtn');

    if (kbPresetBtn) {
      kbPresetBtn.addEventListener('click', () => {
        raidState.presetIdx = (raidState.presetIdx + 1) % PRESETS.length;
        const p = PRESETS[raidState.presetIdx];
        raidState.likes = p.likes;
        raidState.reposts = p.reposts;
        raidState.replies = p.replies;
        syncRaidViews();
        if (window.sounds) window.sounds.playPing();
      });
    }
    if (kbDurBtn) {
      kbDurBtn.addEventListener('click', () => {
        raidState.durIdx = (raidState.durIdx + 1) % DURATIONS.length;
        syncRaidViews();
        if (window.sounds) window.sounds.playPing();
      });
    }
    if (kbRefBtn) {
      kbRefBtn.addEventListener('click', () => {
        raidState.refIdx = (raidState.refIdx + 1) % REFRESHES.length;
        syncRaidViews();
        if (window.sounds) window.sounds.playPing();
      });
    }
    if (kbCopyRaidBtn) {
      kbCopyRaidBtn.addEventListener('click', () => {
        const cmd = `/raid https://x.com/moowfun`;
        if (typeof window.copyContract === 'function') window.copyContract(cmd, kbCopyRaidBtn);
        if (window.sounds) window.sounds.playCoin();
      });
    }

    renderAlertPreview();
    syncSwitchSummary();
    syncRaidViews();
  })();

  /* ========================================================================
     18. QWOOP BOT (UNOFFICIAL) TOKEN INDEX SHOWCASE (#qwoopbot · @qwoopbot)
     ======================================================================== */
  (function initQwoopbotSection() {
    const stage = document.getElementById('qwoopbot');
    if (!stage) return;

    const INDEX_DATA = {
      '3802719869': {
        asa: '3802719869',
        dot: '🟥',
        name: 'qwoop',
        sym: '$QWOOP',
        age: '🌱 8d',
        venue: 'Qwoop',
        usd: '$0.00003523',
        fdvCur: '35.23K',
        fdvAth: '216.24K',
        liq: '10.36K',
        tax: '1.3/1.3',
        vol: '2.50K',
        chg1h: '+0.00%',
        chg24h: '-1.14%',
        buys: 70,
        sells: 70,
        holders: '201',
        avgAge: '9.2d old',
        th: '9.6 · 3.7 · 3.3 · 2.8 · 2.5 [32.3%]',
        fresh7d: '16.7%',
        dev: '2.0%',
        dexPaid: '✅',
        caller: '@moowdev',
        callerMc: '36K',
        callerMult: '1x',
        callerAge: '1d',
        callerViews: 6,
        bannerType: 'qwoop',
        webUrl: 'https://qwoop.fun',
        xUrl: 'https://x.com/moowfun',
        tgUrl: 'https://t.me/moowfun',
        peraUrl: 'https://explorer.perawallet.app/asset/3802719869/',
        termUrl: 'https://explorer.perawallet.app/asset/3802719869/'
      },
      moow: {
        asa: '3818030206',
        dot: '🟩',
        name: 'Moow',
        sym: '$MOOW',
        age: '🌱 4h',
        venue: 'qwoop curve',
        usd: '$0.00003600',
        fdvCur: '36.10K',
        fdvAth: '49.80K',
        liq: '12.40K',
        tax: '0.0/0.0',
        vol: '14.25K',
        chg1h: '+18.4%',
        chg24h: '+42.8%',
        buys: 192,
        sells: 64,
        holders: '842',
        avgAge: '14.6d old',
        th: '3.2 · 2.8 · 2.4 · 1.9 · 1.1 [11.4%]',
        fresh7d: '9.4%',
        dev: '0.8%',
        dexPaid: '✅',
        caller: '@moowfun',
        callerMc: '12K',
        callerMult: '3x',
        callerAge: '4h',
        callerViews: 42,
        bannerType: 'moow',
        webUrl: 'https://moow.fun',
        xUrl: 'https://x.com/moowfun',
        tgUrl: 'https://t.me/moowfun',
        peraUrl: 'https://explorer.perawallet.app/asset/3818030206/',
        termUrl: 'https://allo.info/asset/3818030206'
      },
      '3294810221': {
        asa: '3294810221',
        dot: '🟩',
        name: 'Floop Cat',
        sym: '$FLOOP',
        age: '🌱 4d',
        venue: 'Tinyman v2',
        usd: '$0.00002612',
        fdvCur: '26.12K',
        fdvAth: '118.40K',
        liq: '8.24K',
        tax: '0.0/0.0',
        vol: '15.10K',
        chg1h: '+4.25%',
        chg24h: '+29.4%',
        buys: 148,
        sells: 89,
        holders: '1,940',
        avgAge: '18.1d old',
        th: '4.1 · 3.5 · 3.1 · 2.7 · 2.4 [15.8%]',
        fresh7d: '11.2%',
        dev: '1.1%',
        dexPaid: '✅',
        caller: '@moowdev',
        callerMc: '14K',
        callerMult: '1.8x',
        callerAge: '4d',
        callerViews: 19,
        bannerType: 'qwoop',
        webUrl: 'https://qwoop.fun',
        xUrl: 'https://x.com/moowfun',
        tgUrl: 'https://t.me/moowfun',
        peraUrl: 'https://explorer.perawallet.app/asset/3294810221/',
        termUrl: 'https://explorer.perawallet.app/asset/3294810221/'
      },
      '2200000000': {
        asa: '2200000000',
        dot: '🟩',
        name: 'Tinyman',
        sym: '$TINY',
        age: '🌱 6mo',
        venue: 'Tinyman v2',
        usd: '$0.03146000',
        fdvCur: '314.6K',
        fdvAth: '842.00K',
        liq: '38.68K',
        tax: '0.0/0.0',
        vol: '10.94K',
        chg1h: '+0.82%',
        chg24h: '+4.10%',
        buys: 214,
        sells: 176,
        holders: '14,200',
        avgAge: '124d old',
        th: '5.8 · 4.2 · 3.9 · 3.0 · 2.7 [19.6%]',
        fresh7d: '4.8%',
        dev: '0.0%',
        dexPaid: '✅',
        caller: '@algodex_watch',
        callerMc: '280K',
        callerMult: '1.1x',
        callerAge: '19d',
        callerViews: 31,
        bannerType: 'qwoop',
        webUrl: 'https://tinyman.org',
        xUrl: 'https://x.com/moowfun',
        tgUrl: 'https://t.me/moowfun',
        peraUrl: 'https://explorer.perawallet.app/asset/2200000000/',
        termUrl: 'https://explorer.perawallet.app/asset/2200000000/'
      }
    };

    const ALIASES = {
      qwoop: '3802719869',
      '$qwoop': '3802719869',
      '3802719869': '3802719869',
      moow: 'moow',
      '$moow': 'moow',
      floop: '3294810221',
      '$floop': '3294810221',
      '3294810221': '3294810221',
      tiny: '2200000000',
      tinyman: '2200000000',
      '$tiny': '2200000000',
      '2200000000': '2200000000'
    };

    let activeKey = '3802719869';
    const q = (id) => document.getElementById(id);

    function renderScanCard(key, jitterTick) {
      const data = Object.assign({}, INDEX_DATA[key] || INDEX_DATA['3802719869']);
      activeKey = key in INDEX_DATA ? key : '3802719869';

      if (jitterTick) {
        data.buys += Math.floor(Math.random() * 4) + 1;
        data.callerViews += Math.floor(Math.random() * 3) + 1;
      }

      if (q('qwStatusDot')) q('qwStatusDot').textContent = data.dot;
      if (q('qwNameEl')) q('qwNameEl').textContent = data.name;
      if (q('qwSymEl')) q('qwSymEl').textContent = data.sym;
      if (q('qwAgeEl')) q('qwAgeEl').textContent = data.age;
      if (q('qwVenueEl')) q('qwVenueEl').textContent = data.venue;
      if (q('qwUsdVal')) q('qwUsdVal').textContent = data.usd;
      if (q('qwFdvCur')) q('qwFdvCur').textContent = data.fdvCur;
      if (q('qwFdvAth')) q('qwFdvAth').textContent = data.fdvAth;
      if (q('qwLiqVal')) q('qwLiqVal').textContent = data.liq;
      if (q('qwTaxVal')) q('qwTaxVal').textContent = data.tax;
      if (q('qwVolVal')) q('qwVolVal').textContent = data.vol;
      if (q('qwChg1h')) q('qwChg1h').textContent = data.chg1h;
      if (q('qwChg24h')) q('qwChg24h').textContent = data.chg24h;
      if (q('qwBuysVal')) q('qwBuysVal').textContent = String(data.buys);
      if (q('qwSellsVal')) q('qwSellsVal').textContent = String(data.sells);
      if (q('qwHoldersVal')) q('qwHoldersVal').textContent = data.holders;
      if (q('qwAvgAge')) q('qwAvgAge').textContent = data.avgAge;
      if (q('qwThList')) q('qwThList').textContent = data.th;
      if (q('qwFresh7d')) q('qwFresh7d').textContent = data.fresh7d;
      if (q('qwDevPct')) q('qwDevPct').textContent = data.dev;
      if (q('qwDexPaid')) q('qwDexPaid').textContent = data.dexPaid;
      if (q('qwAsaFooterCode')) q('qwAsaFooterCode').textContent = data.asa;
      if (q('qwCallerName')) q('qwCallerName').textContent = data.caller;
      if (q('qwCallerMc')) q('qwCallerMc').textContent = data.callerMc;
      if (q('qwCallerMult')) q('qwCallerMult').textContent = data.callerMult;
      if (q('qwCallerAge')) q('qwCallerAge').textContent = data.callerAge;
      if (q('qwCallerViews')) q('qwCallerViews').textContent = String(data.callerViews);

      if (q('qwLinkQwoop')) q('qwLinkQwoop').href = data.webUrl;
      if (q('qwLinkPera1')) q('qwLinkPera1').href = data.peraUrl;
      if (q('qwLinkPera2')) q('qwLinkPera2').href = data.peraUrl;
      if (q('qwSocWeb')) q('qwSocWeb').href = data.webUrl;
      if (q('qwSocX')) q('qwSocX').href = data.xUrl;
      if (q('qwSocTg')) q('qwSocTg').href = data.tgUrl;

      const bannerSlot = q('qwBannerSlot');
      if (bannerSlot) {
        if (data.bannerType === 'moow') {
          bannerSlot.innerHTML = '<img src="assets/tg-banner.jpg" alt="Moow ($MOOW) Index Banner" width="600" height="200">';
        } else {
          bannerSlot.innerHTML =
            '<div class="qwoop-promo-card">' +
              '<div class="qwoop-promo-logo">qwoop</div>' +
              '<p>launch and trade on Algorand, made <span>fun</span>.</p>' +
              '<div class="qwoop-promo-chips">' +
                '<span>fair launches</span>' +
                '<span>trading terminal</span>' +
                '<span>buyback &amp; burn</span>' +
              '</div>' +
            '</div>';
        }
      }

      document.querySelectorAll('[data-qwtok]').forEach((btn) => {
        const match = btn.dataset.qwtok === activeKey;
        btn.classList.toggle('active', match);
        if (btn.hasAttribute('aria-pressed')) btn.setAttribute('aria-pressed', match ? 'true' : 'false');
      });
    }

    document.querySelectorAll('[data-qwtok]').forEach((btn) => {
      btn.addEventListener('click', () => {
        renderScanCard(btn.dataset.qwtok, false);
        if (window.sounds) window.sounds.playPing();
      });
    });

    const form = q('qwLookupForm');
    const inp = q('qwLookupInput');
    if (form && inp) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const raw = (inp.value || '').trim().toLowerCase();
        if (!raw) return;
        const resolved = ALIASES[raw];
        if (resolved) {
          renderScanCard(resolved, true);
        } else if (/^\d{5,12}$/.test(raw)) {
          INDEX_DATA[raw] = Object.assign({}, INDEX_DATA['3802719869'], {
            asa: raw,
            name: 'ASA #' + raw.slice(-4),
            sym: '$ASA' + raw.slice(-3),
            peraUrl: 'https://explorer.perawallet.app/asset/' + raw + '/',
            termUrl: 'https://explorer.perawallet.app/asset/' + raw + '/'
          });
          renderScanCard(raw, true);
        } else {
          renderScanCard('moow', true);
        }
        if (window.sounds) window.sounds.playCoin();
      });
    }

    if (q('qwCopyAsaBtn')) {
      q('qwCopyAsaBtn').addEventListener('click', () => {
        const txt = q('qwAsaFooterCode') ? q('qwAsaFooterCode').textContent : '3802719869';
        if (typeof window.copyContract === 'function') window.copyContract(txt, q('qwCopyAsaBtn'));
      });
    }

    renderScanCard('3802719869', false);
  })();

  /* ========================================================================
     19. BOT PRESET SIMULATORS (#buybotPresetRow & #qwoopPresetRow)
     ======================================================================== */
  (function initBotPresets() {
    const buyRow = document.getElementById('buybotPresetRow');
    if (buyRow) {
      const BUY_PRESETS = {
        shrimp: {
          title: '▲ $MOOW Buy! — SHRIMP BUY',
          arrows: '🟢🟢🟢',
          spent: '18.40 ALGO ($1.71)',
          got: '47,480 $MOOW',
          delta: '▲ +0.9%'
        },
        whale: {
          title: '▲ $MOOW Buy! — WHALE ALERT',
          arrows: '🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢',
          spent: '89.30 ALGO ($8.32)',
          got: '230,486 $MOOW',
          delta: '▲ +4.5%'
        },
        mega: {
          title: '▲ $MOOW Buy! — MEGA WHALE',
          arrows: '🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢🟢',
          spent: '450.00 ALGO ($41.85)',
          got: '1,161,420 $MOOW',
          delta: '▲ +19.2%'
        }
      };
      buyRow.querySelectorAll('[data-bsize]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const d = BUY_PRESETS[btn.dataset.bsize] || BUY_PRESETS.whale;
          buyRow.querySelectorAll('[data-bsize]').forEach((b) => b.classList.toggle('is-active', b === btn));
          const t = document.getElementById('botBuyTitle');
          const a = document.getElementById('botBuyArrows');
          const s = document.getElementById('botBuySpent');
          const g = document.getElementById('botBuyGot');
          const pEl = document.getElementById('botBuyDelta');
          if (t) t.textContent = d.title;
          if (a) a.textContent = d.arrows;
          if (s) s.textContent = d.spent;
          if (g) g.textContent = d.got;
          if (pEl) pEl.textContent = d.delta;
          if (window.sounds) window.sounds.playPing();
        });
      });
    }

    const qwRow = document.getElementById('qwoopPresetRow');
    if (qwRow) {
      const QW_PRESETS = {
        moow: {
          title: '🐱 Moow [$MOOW] · Algorand L1',
          venue: 'qwoop.fun',
          lp: 'Tinyman v2 ∞',
          speed: '2.8s Finality'
        },
        qwoop: {
          title: '⚡ QWOOP [$QWOOP] · #3802719869',
          venue: 'qwoop.fun',
          lp: 'Tinyman v2 ∞',
          speed: '2.8s Finality'
        },
        floop: {
          title: '🌊 FLOOP [$FLOOP] · #3294810221',
          venue: 'qwoop.fun',
          lp: 'Tinyman v2 ∞',
          speed: '2.8s Finality'
        }
      };
      qwRow.querySelectorAll('[data-qtok]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const d = QW_PRESETS[btn.dataset.qtok] || QW_PRESETS.moow;
          qwRow.querySelectorAll('[data-qtok]').forEach((b) => b.classList.toggle('is-active', b === btn));
          const t = document.getElementById('botQwTitle');
          const v = document.getElementById('botQwVenue');
          const l = document.getElementById('botQwLp');
          const s = document.getElementById('botQwSpeed');
          if (t) t.textContent = d.title;
          if (v) v.textContent = d.venue;
          if (l) l.textContent = d.lp;
          if (s) s.textContent = d.speed;
          if (window.sounds) window.sounds.playPing();
        });
      });
    }
  })();
})();
