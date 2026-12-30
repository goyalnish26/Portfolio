import { useEffect, useRef, useState } from 'react';

const PAD_X = 72;
const PAD_Y = 56;

export default function ParticleName({ first = 'Nishchal', last = 'Goyal' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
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
    let disposed = false;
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

    const drawStatic = () => {
      ctx.clearRect(0, 0, logicalW, logicalH);
      ctx.fillStyle = firstColor;
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!p.isLast) ctx.rect(p.x, p.y, p.size, p.size);
      }
      ctx.fill();

      ctx.fillStyle = lastColor;
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.isLast) ctx.rect(p.x, p.y, p.size, p.size);
      }
      ctx.fill();
    };

    const step = () => {
      rafId = 0;
      if (disposed || document.hidden) return;

      ctx.clearRect(0, 0, logicalW, logicalH);
      const radius = window.innerWidth < 768 ? 76 : 112;
      const rSq = radius * radius;
      let moving = false;

      // Batch by color (only 2 fill() calls per frame even with 4,000+ particles!)
      ctx.fillStyle = firstColor;
      ctx.beginPath();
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
        p.vx = (p.vx + hx * 0.08) * 0.81;
        p.vy = (p.vy + hy * 0.08) * 0.81;
        p.x += p.vx;
        p.y += p.vy;

        if (Math.abs(hx) < 0.06 && Math.abs(hy) < 0.06 && Math.abs(p.vx) < 0.06 && Math.abs(p.vy) < 0.06) {
          p.x = p.ox;
          p.y = p.oy;
          p.vx = 0;
          p.vy = 0;
        } else {
          moving = true;
        }

        if (!p.isLast) {
          ctx.rect(p.x, p.y, p.size, p.size);
        }
      }
      ctx.fill();

      ctx.fillStyle = lastColor;
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.isLast) {
          ctx.rect(p.x, p.y, p.size, p.size);
        }
      }
      ctx.fill();

      if (moving || pointer.active) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const wake = () => {
      if (!rafId && !disposed) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const buildParticles = () => {
      readThemeColors();
      const vw = window.innerWidth;
      const isSmall = vw < 768;
      // Significantly bigger display heading!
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
      wrap.style.height = `${textH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Denser sampling (step = 2 -> ~2.25x more particles than before!)
      const sampleStep = isSmall ? 2 : 2;
      const dotSize = isSmall ? 1.5 : 1.7;

      const sampleLine = (text, baselineY, isLast) => {
        off.width = textW;
        off.height = textH;
        octx.clearRect(0, 0, textW, textH);
        octx.font = font;
        octx.textBaseline = 'top';
        octx.fillStyle = '#ffffff';
        octx.fillText(text, 2, baselineY);
        const img = octx.getImageData(0, 0, textW, textH).data;
        const pts = [];
        for (let y = 0; y < textH; y += sampleStep) {
          for (let x = 0; x < textW; x += sampleStep) {
            const alpha = img[(y * textW + x) * 4 + 3];
            if (alpha > 110) {
              pts.push({
                ox: x + PAD_X,
                oy: y + PAD_Y,
                x: x + PAD_X,
                y: y + PAD_Y,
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
        ...sampleLine(first, 0, false),
        ...sampleLine(last, lineHeight, true),
      ];

      drawStatic();
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      wake();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
      wake();
    };

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!disposed) buildParticles();
      }, 150);
    };

    const themeRoot = wrap.closest('.dev-portfolio');
    const rootWrap = wrap.closest('.root-wrapper-theme');
    const mo = new MutationObserver(() => {
      readThemeColors();
      drawStatic();
    });
    if (themeRoot) mo.observe(themeRoot, { attributes: true, attributeFilter: ['class'] });
    if (rootWrap && rootWrap !== themeRoot) mo.observe(rootWrap, { attributes: true, attributeFilter: ['class'] });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) buildParticles();
      });
    } else {
      buildParticles();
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
        style={{ marginLeft: `-${PAD_X}px`, marginTop: `-${PAD_Y}px` }}
        aria-hidden="true"
      />
    </div>
  );
}
