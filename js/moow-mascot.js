/* ==========================================================================
   MOOW ($MOOW) — Official-Proportioned Card-Edge Sticker Mascot Engine
   Proportions, paws, fluffy tail, spaced glossy cat eyes, eyebrows, pointy ears,
   whiskers, and smiling cat muzzle crafted to match assets/moow.png with a
   uniform die-cut vinyl white sticker border and interactive card-edge emotes.
   ========================================================================== */

(function () {
  'use strict';

  const STAGE_HEIGHT = 136;
  const BUF_W = 168;
  const BUF_H = 152;
  const BUF_CX = BUF_W / 2;
  const BUF_BY = BUF_H - 14;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const instances = [];

  /**
   * Draws the minimalist monochrome Moow (matching Image 2) at (0, 0) baseline,
   * wrapped cleanly in the 16-angle white vinyl sticker border for light & dark themes.
   */
  function drawMoowBody(c, s) {
    const state = s.state;
    const isKnocked = state === 'dead';
    const isSitting = state === 'sit' || state === 'sleep';
    const isWalking = state === 'walk' || state === 'run';
    const isHurt = state === 'hurt';
    const isDizzy = state === 'dizzy';
    const isCheer = state === 'cheer' || state === 'wave' || state === 'thumbs';

    let offsetY = s.hopY || 0;
    let bodyRot = 0;
    let scaleX = 1;
    let scaleY = 1;

    if (isWalking) {
      const freq = state === 'run' ? s.animPhase * 1.45 : s.animPhase;
      offsetY -= Math.abs(Math.sin(freq)) * 5.0;
      bodyRot = Math.sin(freq) * 0.08;
    } else if (state === 'idle' || isCheer) {
      const breath = Math.sin(s.idleTime * 2.6);
      scaleY = 1 + breath * 0.02;
      scaleX = 1 - breath * 0.012;
      if (isCheer) {
        offsetY -= Math.abs(Math.sin(s.animPhase * 1.3)) * 10;
        bodyRot = Math.sin(s.animPhase * 1.3) * 0.085;
      }
    } else if (isSitting) {
      offsetY += state === 'sleep' ? 8 + Math.sin(s.idleTime * 1.6) * 1.2 : 5.5;
      scaleY = 0.88;
      scaleX = 1.07;
    } else if (isHurt) {
      bodyRot = -0.18 * s.facing;
      offsetY -= 6;
      scaleY = 0.90;
      scaleX = 1.10;
    } else if (isDizzy) {
      bodyRot = Math.sin(s.animPhase * 1.45) * 0.13;
    } else if (isKnocked) {
      c.translate(0, -18);
      c.rotate((-Math.PI / 2) * s.facing);
      c.translate(0, 26);
    }

    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    if (!isKnocked) {
      c.translate(0, offsetY);
      c.rotate(bodyRot);
      c.scale((s.facing || 1) * scaleX, scaleY);
    } else {
      c.scale(s.facing || 1, 1);
    }

    const catInk = '#0a0a0a';
    const eyeInk = '#ffffff';
    const stride = isWalking ? Math.sin(s.animPhase * (state === 'run' ? 1.45 : 1)) * 4.5 : 0;
    const tailWag = Math.sin(s.idleTime * 3.2 + s.animPhase * 0.35) * 3.5;

    // 1. Curved playful tail behind body
    c.strokeStyle = catInk;
    c.lineWidth = 6.2;
    c.beginPath();
    c.moveTo(-12, -14);
    c.quadraticCurveTo(-30, -24 + tailWag * 0.5, -24, -44 + tailWag);
    c.stroke();

    // 2. Rounded legs / paws
    c.fillStyle = catInk;
    const drawLeg = (lx, ly, w, h, r) => {
      c.beginPath();
      if (c.roundRect) c.roundRect(lx, ly, w, h, r);
      else c.rect(lx, ly, w, h);
      c.fill();
    };
    drawLeg(-12 + stride * 0.65, -10, 7.5, 10, 3.5);
    drawLeg(6 - stride * 0.65, -10, 7.5, 10, 3.5);

    // 3. Sleek chunky capsule torso
    c.beginPath();
    if (c.roundRect) c.roundRect(-16, -30, 34, 23, 11.5);
    else c.rect(-16, -30, 34, 23);
    c.fill();

    // 4. Cute round cat head + pointy ears
    const hx = 12;
    const hy = -40;
    c.beginPath();
    c.arc(hx, hy, 14.5, 0, Math.PI * 2);
    c.fill();

    // Back & front pointed ears
    c.beginPath();
    c.moveTo(hx - 11, hy - 8);
    c.lineTo(hx - 10, hy - 23);
    c.lineTo(hx - 1, hy - 12);
    c.closePath();
    c.fill();

    c.beginPath();
    c.moveTo(hx + 2, hy - 12);
    c.lineTo(hx + 11, hy - 23);
    c.lineTo(hx + 13, hy - 7);
    c.closePath();
    c.fill();

    // 5. Expressive white eye facing forward
    const lookX = Math.max(-1.6, Math.min(1.6, (s.lookOffsetX || 0) * (s.facing || 1) * 0.65));
    const lookY = Math.max(-1.4, Math.min(1.4, (s.lookOffsetY || 0) * 0.65));
    const ex = hx + 5.2 + lookX;
    const ey = hy - 1.5 + lookY;

    if (state === 'sleep' || s.blinking) {
      c.strokeStyle = eyeInk;
      c.lineWidth = 2.2;
      c.beginPath();
      c.arc(ex, ey + 0.5, 3.2, 0.25, Math.PI - 0.25);
      c.stroke();
    } else if (isHurt) {
      c.strokeStyle = eyeInk;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(ex - 2.5, ey - 2.5);
      c.lineTo(ex + 2, ey);
      c.lineTo(ex - 2.5, ey + 2.5);
      c.stroke();
    } else if (isKnocked) {
      c.strokeStyle = eyeInk;
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(ex - 2.6, ey - 2.6); c.lineTo(ex + 2.6, ey + 2.6);
      c.moveTo(ex + 2.6, ey - 2.6); c.lineTo(ex - 2.6, ey + 2.6);
      c.stroke();
    } else if (isDizzy) {
      c.strokeStyle = eyeInk;
      c.lineWidth = 1.8;
      c.beginPath();
      for (let ang = 0; ang < Math.PI * 3.5; ang += 0.4) {
        const rad = (ang / (Math.PI * 3.5)) * 3.6;
        const px = ex + Math.cos(ang + s.animPhase * 2.5) * rad;
        const py = ey + Math.sin(ang + s.animPhase * 2.5) * rad;
        if (ang === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.stroke();
    } else {
      c.fillStyle = eyeInk;
      c.beginPath();
      c.arc(ex, ey, 3.1, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  }

  function mountMoowEdgeStage(stageEl) {
    const canvas = stageEl.querySelector('.moow-edge-canvas');
    const hitbox = stageEl.querySelector('.moow-edge-hitbox');
    if (!canvas) return null;

    const ctx = canvas.getContext('2d');
    const isLight = () => document.documentElement.classList.contains('light');
    let stageW = Math.max(300, stageEl.clientWidth || 720);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Offscreen scratch canvases for a mathematically uniform die-cut white vinyl sticker border
    const spriteCanvas = document.createElement('canvas');
    const spriteCtx = spriteCanvas.getContext('2d');
    const maskCanvas = document.createElement('canvas');
    const maskCtx = maskCanvas.getContext('2d');

    const startRatio = parseFloat(stageEl.dataset.startRatio || '0.68');
    const padX = 62;
    const state = {
      x: Math.max(padX, Math.min(stageW - padX, stageW * startRatio)),
      targetX: Math.max(padX, Math.min(stageW - padX, stageW * startRatio)),
      vx: 0,
      facing: -1,
      state: 'idle', // idle | walk | run | sit | sleep | hurt | dizzy | dead | cheer | thumbs | wave
      stateTimer: 0,
      idleTime: 0,
      animPhase: 0,
      hopY: 0,
      blinking: false,
      nextBlink: 2.2,
      pokeCount: 0,
      lastPokeTime: 0,
      lookOffsetX: 0,
      lookOffsetY: 0,
      effects: []
    };

    let visible = true;
    let rafId = null;
    let lastTs = performance.now();

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      stageW = Math.max(260, stageEl.clientWidth || 720);
      canvas.width = Math.floor(stageW * dpr);
      canvas.height = Math.floor(STAGE_HEIGHT * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      spriteCanvas.width = Math.floor(BUF_W * dpr);
      spriteCanvas.height = Math.floor(BUF_H * dpr);
      spriteCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      maskCanvas.width = Math.floor(BUF_W * dpr);
      maskCanvas.height = Math.floor(BUF_H * dpr);
      maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const maxX = Math.max(padX, stageW - padX);
      state.x = Math.max(padX, Math.min(maxX, state.x));
      state.targetX = Math.max(padX, Math.min(maxX, state.targetX));
      syncHitbox();
      render();
    }

    function syncHitbox() {
      if (!hitbox) return;
      const shortPose = state.state === 'sit' || state.state === 'sleep' || state.state === 'dead';
      const h = shortPose ? 70 : 114;
      const w = state.state === 'dead' ? 104 : 78;
      hitbox.style.width = `${w}px`;
      hitbox.style.height = `${h}px`;
      hitbox.style.transform = `translate(${Math.round(state.x - w / 2)}px, 0px)`;
    }

    function spawnEffect(kind, text) {
      if (reducedMotion) return;
      const sx = Math.max(48, Math.min(stageW - 48, state.x + (Math.random() - 0.5) * 16));
      const sy = STAGE_HEIGHT - (state.state === 'sleep' ? 58 : state.state === 'dead' ? 64 : 106);
      state.effects.push({
        kind,
        text,
        x: sx,
        y: sy,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.24 - Math.random() * 0.12,
        life: 1.35,
        maxLife: 1.35
      });
    }

    function setEmote(emote, dur = 1.45) {
      if (reducedMotion) return;
      if (state.state === 'dead' && emote !== 'hurt') return;
      state.state = emote;
      state.stateTimer = dur;
      state.idleTime = 0;
      if (emote === 'cheer' || emote === 'wave') spawnEffect('txt', 'MEOW!');
      else if (emote === 'thumbs') spawnEffect('txt', '★ 0% TAX');
    }

    function handlePoke(e) {
      if (e) e.stopPropagation();
      const now = performance.now();
      if (now - state.lastPokeTime > 3800) {
        state.pokeCount = 0;
      }
      state.lastPokeTime = now;
      state.pokeCount++;
      state.idleTime = 0;

      if (window.sounds) window.sounds.playPolarChirp();
      if (window.incrementColonyChirp) window.incrementColonyChirp();

      if (reducedMotion) {
        spawnEffect('txt', 'MEOW!');
        return;
      }

      if (state.state === 'dead') {
        state.state = 'cheer';
        state.stateTimer = 0.9;
        state.pokeCount = 0;
        spawnEffect('txt', '9 LIVES!');
      } else if (state.pokeCount >= 4) {
        state.state = 'dead';
        state.stateTimer = 2.35;
        state.vx = 0;
        state.pokeCount = 0;
        spawnEffect('txt', 'KO!!');
      } else if (state.pokeCount === 3) {
        state.state = 'dizzy';
        state.stateTimer = 1.5;
        state.vx = 0;
        spawnEffect('txt', '@_@');
      } else {
        state.state = 'hurt';
        state.stateTimer = 0.58;
        state.hopY = -8;
        spawnEffect('txt', state.pokeCount === 2 ? 'MEOW!!' : 'MEOW!');
      }
      syncHitbox();
    }

    if (hitbox) {
      hitbox.addEventListener('click', handlePoke);
    }

    const onPointerMove = (e) => {
      if (reducedMotion) return;
      if (state.state === 'dead' || state.state === 'hurt' || state.state === 'dizzy') return;
      const rect = stageEl.getBoundingClientRect();
      const vertDist = Math.abs(e.clientY - (rect.top + rect.height));
      if (vertDist > 520) return;
      const localX = Math.max(padX, Math.min(stageW - padX, e.clientX - rect.left));
      state.targetX = localX;
      state.lookOffsetX = Math.max(-2.2, Math.min(2.2, (e.clientX - (rect.left + state.x)) / 70));
      state.lookOffsetY = Math.max(-1.6, Math.min(1.6, (e.clientY - (rect.top + rect.height - 70)) / 90));
      state.idleTime = 0;
      if (state.state === 'sit' || state.state === 'sleep') {
        state.state = 'idle';
        state.hopY = -6;
      }
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let sleepTextCooldown = 0;

    function update(dt) {
      if (reducedMotion) return;
      state.animPhase += dt * 11;
      if (state.hopY < 0) state.hopY = Math.min(0, state.hopY + dt * 55);

      if (state.state === 'idle') {
        state.nextBlink -= dt;
        if (state.nextBlink <= 0) {
          state.blinking = true;
          if (state.nextBlink <= -0.12) {
            state.blinking = false;
            state.nextBlink = 2.4 + Math.random() * 2.4;
          }
        }
      } else {
        state.blinking = false;
      }

      if (state.stateTimer > 0) {
        state.stateTimer -= dt;
        if (state.stateTimer <= 0) {
          state.stateTimer = 0;
          state.state = 'idle';
          state.idleTime = 0;
        }
      } else {
        const dx = state.targetX - state.x;
        const absDx = Math.abs(dx);
        if (absDx > 16) {
          state.facing = dx > 0 ? 1 : -1;
          const speed = absDx > 160 ? 205 : 118;
          state.state = absDx > 160 ? 'run' : 'walk';
          state.x += state.facing * Math.min(absDx, speed * dt);
          state.idleTime = 0;
        } else {
          state.idleTime += dt;
          if (state.idleTime >= 8.5) {
            state.state = 'sleep';
            sleepTextCooldown -= dt;
            if (sleepTextCooldown <= 0) {
              spawnEffect('txt', 'Zzz');
              sleepTextCooldown = 1.4;
            }
          } else if (state.idleTime >= 5.2) {
            state.state = 'sit';
          } else {
            state.state = 'idle';
          }
        }
      }

      for (let i = state.effects.length - 1; i >= 0; i--) {
        const ef = state.effects[i];
        ef.x = Math.max(46, Math.min(stageW - 46, ef.x + ef.vx * 60 * dt));
        ef.y = Math.max(16, ef.y + ef.vy * 60 * dt);
        ef.life -= dt;
        if (ef.life <= 0) state.effects.splice(i, 1);
      }

      syncHitbox();
    }

    function render() {
      ctx.clearRect(0, 0, stageW, STAGE_HEIGHT);
      const baseY = STAGE_HEIGHT - 2;

      // 1. Render crisp Moow sprite into scratch buffer
      spriteCtx.clearRect(0, 0, BUF_W, BUF_H);
      spriteCtx.save();
      spriteCtx.translate(BUF_CX, BUF_BY);
      drawMoowBody(spriteCtx, state);
      spriteCtx.restore();

      // 2. Build uniform solid-white alpha silhouette into mask buffer
      maskCtx.clearRect(0, 0, BUF_W, BUF_H);
      maskCtx.save();
      maskCtx.setTransform(1, 0, 0, 1, 0, 0);
      maskCtx.drawImage(spriteCanvas, 0, 0);
      maskCtx.globalCompositeOperation = 'source-in';
      maskCtx.fillStyle = '#ffffff';
      maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
      maskCtx.restore();

      const drawX = Math.round(state.x - BUF_CX);
      const drawY = STAGE_HEIGHT - 6 - BUF_BY;

      // Ground contact shadow on card top border
      ctx.save();
      ctx.translate(Math.round(state.x), STAGE_HEIGHT - 5);
      ctx.fillStyle = isLight() ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 0, state.state === 'dead' ? 40 : 28, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Stamp 16 radial angles of white silhouette -> ultra-smooth vinyl sticker outline
      const ringR = 3.5;
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        ctx.drawImage(
          maskCanvas,
          drawX + Math.cos(a) * ringR,
          drawY + Math.sin(a) * ringR,
          BUF_W,
          BUF_H
        );
      }

      // 4. Composite sharp upgraded Moow on top
      ctx.drawImage(spriteCanvas, drawX, drawY, BUF_W, BUF_H);

      // Circling monochrome dizzy stars overhead when dizzy
      if (state.state === 'dizzy') {
        ctx.save();
        ctx.translate(Math.round(state.x), baseY);
        for (let i = 0; i < 3; i++) {
          const ang = state.animPhase * 0.9 + (i * Math.PI * 2) / 3;
          const sx = Math.cos(ang) * 26;
          const sy = -108 + Math.sin(ang) * 6;
          ctx.fillStyle = isLight() ? '#0a0a0a' : '#ffffff';
          ctx.strokeStyle = isLight() ? '#ffffff' : '#0a0a0a';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Floating Zzz / NOOT! / ★ 0% TAX text with heavy contrast halo
      ctx.save();
      ctx.font = '700 11px "JetBrains Mono", "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      state.effects.forEach((ef) => {
        const alpha = Math.max(0, Math.min(1, (ef.life / ef.maxLife) * 2.2));
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = isLight() ? '#ffffff' : '#000000';
        ctx.strokeText(ef.text, Math.round(ef.x), Math.round(ef.y));
        ctx.fillStyle = isLight() ? '#000000' : '#ffffff';
        ctx.fillText(ef.text, Math.round(ef.x), Math.round(ef.y));
      });
      ctx.restore();
    }

    function loop(now) {
      if (!visible || document.hidden || reducedMotion) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      update(dt);
      render();
      rafId = requestAnimationFrame(loop);
    }

    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(stageEl);
    } else {
      window.addEventListener('resize', resize);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0] ? entries[0].isIntersecting : true;
        if (visible && !document.hidden && !reducedMotion && !rafId) {
          lastTs = performance.now();
          rafId = requestAnimationFrame(loop);
        }
      }, { rootMargin: '100px' }).observe(stageEl);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && visible && !reducedMotion && !rafId) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(loop);
      } else if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });

    new MutationObserver(() => render()).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    resize();
    if (!reducedMotion) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    }

    return { setEmote, stageEl };
  }

  document.querySelectorAll('[data-moow-edge]').forEach((el) => {
    const inst = mountMoowEdgeStage(el);
    if (inst) instances.push(inst);
  });

  window.triggerMoowMascotEmote = function (emote, targetId, dur) {
    instances.forEach((inst) => {
      if (!targetId || inst.stageEl.id === targetId) {
        inst.setEmote(emote, dur);
      }
    });
  };
})();
