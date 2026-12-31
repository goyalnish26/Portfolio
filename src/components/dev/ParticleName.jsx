import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const PAD_X = 72;
const PAD_Y = 56;

export default function ParticleName({ first = 'Nishchal', last = 'Goyal' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const introCanvasRef = useRef(null);
  const [introActive, setIntroActive] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let particles = [];
    let rafId = 0;
    let startTimer = 0;
    let disposed = false;
    let assembledOnce = false;
    let isIntroRunning = false;
    let introStartMs = 0;
    let logicalW = 0;
    let logicalH = 0;
    let firstColor = '#F5EDE0';
    let lastColor = '#E9C46A';
    const pointer = { x: -9999, y: -9999, active: false };

    const readThemeColors = () => {
      const root = wrap.closest('.dev-portfolio') || document.documentElement;
      const cs = getComputedStyle(root);
      firstColor = cs.getPropertyValue('--dev-text').trim() || '#F5EDE0';
      lastColor = cs.getPropertyValue('--dev-accent').trim() || '#E9C46A';
    };

    const drawToCtx = (targetCtx, clearW, clearH, offsetX, offsetY) => {
      targetCtx.clearRect(0, 0, clearW, clearH);
      targetCtx.fillStyle = firstColor;
      targetCtx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!p.isLast) {
          targetCtx.rect(p.x + offsetX, p.y + offsetY, p.size, p.size);
        }
      }
      targetCtx.fill();

      targetCtx.fillStyle = lastColor;
      targetCtx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.isLast) {
          targetCtx.rect(p.x + offsetX, p.y + offsetY, p.size, p.size);
        }
      }
      targetCtx.fill();
    };

    const spawnFromEdgeOrCorner = (vw, vh, idx) => {
      const margin = 40 + Math.random() * 120;
      const bucket = idx % 8;
      // Cycle evenly through all 4 corners + all 4 edges for unmistakable full-screen convergence
      switch (bucket) {
        case 0: // Top-left corner
          return { x: -margin + Math.random() * (vw * 0.18), y: -margin + Math.random() * (vh * 0.18) };
        case 1: // Top-right corner
          return { x: vw + margin - Math.random() * (vw * 0.18), y: -margin + Math.random() * (vh * 0.18) };
        case 2: // Bottom-right corner
          return { x: vw + margin - Math.random() * (vw * 0.18), y: vh + margin - Math.random() * (vh * 0.18) };
        case 3: // Bottom-left corner
          return { x: -margin + Math.random() * (vw * 0.18), y: vh + margin - Math.random() * (vh * 0.18) };
        case 4: // Top edge
          return { x: Math.random() * vw, y: -margin };
        case 5: // Right edge
          return { x: vw + margin, y: Math.random() * vh };
        case 6: // Bottom edge
          return { x: Math.random() * vw, y: vh + margin };
        default: // Left edge
          return { x: -margin, y: Math.random() * vh };
      }
    };

    const stepIntro = (now) => {
      rafId = 0;
      if (disposed || document.hidden) return;
      const introCanvas = introCanvasRef.current;
      if (!introCanvas) {
        isIntroRunning = false;
        setIntroActive(false);
        return;
      }
      const ictx = introCanvas.getContext('2d', { alpha: true });
      if (!ictx) return;

      const wrapRect = wrap.getBoundingClientRect();
      const elapsed = now - introStartMs;
      let moving = false;

      ictx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const localT = Math.max(0, Math.min(1, (elapsed - p.delay) / p.dur));
        if (localT < 1) {
          moving = true;
        }
        // Smooth cinematic quintic ease-out (fast launch off-screen, slow graceful lock-in)
        const ease = 1 - Math.pow(1 - localT, 4.2);
        const tx = wrapRect.left + p.gx;
        const ty = wrapRect.top + p.gy;
        // Subtle curved arc drift mid-flight that vanishes cleanly at ease = 1
        const arc = Math.sin(localT * Math.PI) * p.curve;
        p.x = p.sx + (tx - p.sx) * ease + p.arcNx * arc;
        p.y = p.sy + (ty - p.sy) * ease + p.arcNy * arc;
      }

      drawToCtx(ictx, window.innerWidth, window.innerHeight, 0, 0);

      if (moving) {
        rafId = window.requestAnimationFrame(stepIntro);
      } else {
        // Snap every particle to exact local home coordinates and hand off to compact hover canvas
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x = p.ox;
          p.y = p.oy;
          p.vx = 0;
          p.vy = 0;
        }
        isIntroRunning = false;
        drawToCtx(ctx, logicalW, logicalH, 0, 0);
        setIntroActive(false);
      }
    };

    const stepHover = () => {
      rafId = 0;
      if (disposed || document.hidden || isIntroRunning) return;

      const radius = window.innerWidth < 768 ? 76 : 112;
      const rSq = radius * radius;
      let moving = false;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < rSq && dSq > 0.01) {
            const d = Math.sqrt(dSq);
            const force = ((radius - d) / radius) * 7.2;
            const nx = dx / d;
            const ny = dy / d;
            p.vx += (nx - ny * 0.25) * force;
            p.vy += (ny + nx * 0.25) * force;
          }
        }

        const hx = p.ox - p.x;
        const hy = p.oy - p.y;
        p.vx = (p.vx + hx * 0.085) * 0.81;
        p.vy = (p.vy + hy * 0.085) * 0.81;
        p.x += p.vx;
        p.y += p.vy;

        if (Math.abs(hx) < 0.08 && Math.abs(hy) < 0.08 && Math.abs(p.vx) < 0.08 && Math.abs(p.vy) < 0.08) {
          p.x = p.ox;
          p.y = p.oy;
          p.vx = 0;
          p.vy = 0;
        } else {
          moving = true;
        }
      }

      drawToCtx(ctx, logicalW, logicalH, 0, 0);

      if (moving || pointer.active) {
        rafId = window.requestAnimationFrame(stepHover);
      }
    };

    const wakeHover = () => {
      if (!rafId && !disposed && !isIntroRunning) {
        rafId = window.requestAnimationFrame(stepHover);
      }
    };

    const sizeIntroCanvas = () => {
      const introCanvas = introCanvasRef.current;
      if (!introCanvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      introCanvas.width = Math.round(vw * dpr);
      introCanvas.height = Math.round(vh * dpr);
      introCanvas.style.width = `${vw}px`;
      introCanvas.style.height = `${vh}px`;
      const ictx = introCanvas.getContext('2d', { alpha: true });
      if (ictx) ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const buildParticles = (runFullViewportIntro) => {
      readThemeColors();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isSmall = vw < 768;
      const fontSize = isSmall
        ? Math.round(Math.max(54, Math.min(72, vw * 0.165)))
        : Math.round(Math.max(88, Math.min(132, vw * 0.095)));
      const lineHeight = Math.round(fontSize * 0.94);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const off = document.createElement('canvas');
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      const font = `800 ${fontSize}px "Bricolage Grotesque", sans-serif`;
      octx.font = font;
      const w1 = octx.measureText(first).width;
      const w2 = octx.measureText(last).width;
      const textW = Math.ceil(Math.max(w1, w2)) + 20;
      const textH = Math.ceil(lineHeight * 2 + fontSize * 0.24);

      logicalW = textW + PAD_X * 2;
      logicalH = textH + PAD_Y * 2;

      canvas.width = Math.round(logicalW * dpr);
      canvas.height = Math.round(logicalH * dpr);
      canvas.style.width = `${logicalW}px`;
      canvas.style.height = `${logicalH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const sampleStep = 2;
      const dotSize = isSmall ? 1.5 : 1.7;

      const sampleLine = (text, baselineY, isLast, seedOffset) => {
        off.width = textW;
        off.height = textH;
        octx.clearRect(0, 0, textW, textH);
        octx.font = font;
        octx.textBaseline = 'top';
        octx.fillStyle = '#ffffff';
        octx.fillText(text, 2, baselineY);
        const img = octx.getImageData(0, 0, textW, textH).data;
        const pts = [];
        let k = seedOffset;
        for (let y = 0; y < textH; y += sampleStep) {
          for (let x = 0; x < textW; x += sampleStep) {
            const alpha = img[(y * textW + x) * 4 + 3];
            if (alpha > 110) {
              const ox = x + PAD_X;
              const oy = y + PAD_Y;
              const start = spawnFromEdgeOrCorner(vw, vh, k);
              k += 1;
              // Perpendicular curve vector so flight paths gracefully arc inward
              const ddx = (vw * 0.3) - start.x;
              const ddy = (vh * 0.35) - start.y;
              const dlen = Math.hypot(ddx, ddy) || 1;
              const arcSign = k % 2 === 0 ? 1 : -1;
              pts.push({
                gx: x,
                gy: y,
                ox,
                oy,
                x: runFullViewportIntro ? start.x : ox,
                y: runFullViewportIntro ? start.y : oy,
                sx: start.x,
                sy: start.y,
                arcNx: -ddy / dlen,
                arcNy: ddx / dlen,
                curve: arcSign * (24 + Math.random() * 90),
                // Slow, staggered arrival (~1.7s to 2.8s)
                delay: Math.random() * 520,
                dur: 1750 + Math.random() * 950,
                vx: 0,
                vy: 0,
                size: dotSize,
                isLast,
              });
            }
          }
        }
        return pts;
      };

      particles = [
        ...sampleLine(first, 0, false, 0),
        ...sampleLine(last, lineHeight, true, 3),
      ];

      // Measure actual rendered particle bottom so subtitle NEVER overlaps
      let maxOy = 0;
      for (let i = 0; i < particles.length; i++) {
        if (particles[i].oy > maxOy) maxOy = particles[i].oy;
      }
      const exactTextH = Math.ceil(maxOy - PAD_Y) + 12;
      wrap.style.height = `${exactTextH}px`;
      wrap.style.minHeight = `${exactTextH}px`;
      wrap.style.flexShrink = '0';

      if (runFullViewportIntro) {
        isIntroRunning = true;
        sizeIntroCanvas();
        ctx.clearRect(0, 0, logicalW, logicalH);
        clearTimeout(startTimer);
        // Kick off just as the entry curtain lifts so every corner stream is visible
        startTimer = window.setTimeout(() => {
          if (disposed) return;
          sizeIntroCanvas();
          introStartMs = performance.now();
          rafId = window.requestAnimationFrame(stepIntro);
        }, 160);
      } else {
        drawToCtx(ctx, logicalW, logicalH, 0, 0);
      }
    };

    const onPointerMove = (e) => {
      if (isIntroRunning) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      wakeHover();
    };

    const onPointerLeave = () => {
      if (isIntroRunning) return;
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
      wakeHover();
    };

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!disposed) {
          if (isIntroRunning) {
            sizeIntroCanvas();
          } else {
            buildParticles(false);
          }
        }
      }, 150);
    };

    const themeRoot = wrap.closest('.dev-portfolio');
    const rootWrap = wrap.closest('.root-wrapper-theme');
    const mo = new MutationObserver(() => {
      readThemeColors();
      if (!isIntroRunning) {
        drawToCtx(ctx, logicalW, logicalH, 0, 0);
      }
    });
    if (themeRoot) mo.observe(themeRoot, { attributes: true, attributeFilter: ['class'] });
    if (rootWrap && rootWrap !== themeRoot) mo.observe(rootWrap, { attributes: true, attributeFilter: ['class'] });

    const init = () => {
      if (disposed) return;
      const shouldIntro = !assembledOnce;
      assembledOnce = true;
      buildParticles(shouldIntro);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(init);
    } else {
      init();
    }

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('pointercancel', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      clearTimeout(startTimer);
      mo.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointercancel', onPointerLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [first, last, reducedMotion]);

  if (reducedMotion) {
    return (
      <h1 className="hero-heading" aria-label={`${first} ${last}`}>
        <span className="hero-heading-first">{first}</span>
        <span className="hero-heading-last">{last}</span>
      </h1>
    );
  }

  return (
    <div className="hero-particle-wrap" ref={wrapRef}>
      <h1 className="sr-only">
        {first} {last}
      </h1>
      <canvas
        ref={canvasRef}
        className="hero-particle-canvas"
        style={{
          position: 'absolute',
          left: `-${PAD_X}px`,
          top: `-${PAD_Y}px`,
          opacity: introActive ? 0 : 1,
        }}
        aria-hidden="true"
      />
      {introActive &&
        typeof document !== 'undefined' &&
        createPortal(
          <canvas
            ref={introCanvasRef}
            aria-hidden="true"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 45,
              pointerEvents: 'none',
            }}
          />,
          document.body
        )}
    </div>
  );
}
