import { useEffect } from 'react';

/**
 * Delegated 60fps 3D perspective tilt + cursor-tracking specular glare for cards.
 * Zero React re-renders: mutates CSS custom properties and `transform` directly inside rAF.
 * Automatically disabled on touch/coarse pointers and `prefers-reduced-motion: reduce`.
 */
export function useCardTilt3D(containerRef, targets) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCoarse || prefersReduced) return;

    let activeEl = null;
    let activeCfg = null;
    let activeRect = null;
    let rafId = 0;
    let nextX = 0;
    let nextY = 0;

    const findMatch = (target) => {
      if (!(target instanceof Element)) return null;
      for (let i = 0; i < targets.length; i++) {
        const cfg = targets[i];
        const el = target.closest(cfg.selector);
        if (el && container.contains(el)) {
          return { el, cfg };
        }
      }
      return null;
    };

    const resetCard = (el) => {
      if (!el) return;
      el.classList.remove('tilt3d-active');
      el.style.removeProperty('--tilt-rx');
      el.style.removeProperty('--tilt-ry');
      el.style.removeProperty('--tilt-scale');
      el.style.removeProperty('--glare-x');
      el.style.removeProperty('--glare-y');
    };

    const applyTilt = () => {
      rafId = 0;
      if (!activeEl || !activeCfg || !activeRect) return;
      const x = nextX - activeRect.left;
      const y = nextY - activeRect.top;
      const px = Math.max(0, Math.min(1, x / (activeRect.width || 1)));
      const py = Math.max(0, Math.min(1, y / (activeRect.height || 1)));
      const rx = (0.5 - py) * activeCfg.maxDeg * 2;
      const ry = (px - 0.5) * activeCfg.maxDeg * 2;
      const sc = activeCfg.scale ?? 1.018;

      activeEl.style.setProperty('--tilt-rx', `${rx.toFixed(2)}deg`);
      activeEl.style.setProperty('--tilt-ry', `${ry.toFixed(2)}deg`);
      activeEl.style.setProperty('--tilt-scale', `${sc}`);
      activeEl.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
      activeEl.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    };

    const onPointerMove = (e) => {
      const match = findMatch(e.target);
      if (!match) {
        if (activeEl) {
          resetCard(activeEl);
          activeEl = null;
          activeCfg = null;
          activeRect = null;
        }
        return;
      }

      if (match.el !== activeEl) {
        if (activeEl) resetCard(activeEl);
        activeEl = match.el;
        activeCfg = match.cfg;
        activeEl.classList.add('tilt3d-active');
      }

      // Refresh rect cheaply while pointer moves (scroll can shift sticky/flow cards)
      activeRect = activeEl.getBoundingClientRect();
      nextX = e.clientX;
      nextY = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(applyTilt);
    };

    const onPointerLeave = () => {
      if (activeEl) {
        resetCard(activeEl);
        activeEl = null;
        activeCfg = null;
        activeRect = null;
      }
    };

    const onScroll = () => {
      if (activeEl) {
        activeRect = activeEl.getBoundingClientRect();
      }
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (activeEl) resetCard(activeEl);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, [containerRef, targets]);
}
