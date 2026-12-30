import { useEffect, useRef, useState } from 'react';

export function useCustomCursor() {
  const cursorDotRef = useRef(null);
  const cursorRingRef = useRef(null);
  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const ringScale = useRef({ current: 1, target: 1 });

  // Lazy state initialization to avoid synchronous state setter inside useEffect
  const [isTouchDevice] = useState(() => {
    return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  });

  useEffect(() => {
    if (isTouchDevice) return;

    let rAF = null;
    let running = false;

    const updateRing = () => {
      const lerpFactor = 0.14;
      const dx = mousePos.current.x - ringPos.current.x;
      const dy = mousePos.current.y - ringPos.current.y;
      const ds = ringScale.current.target - ringScale.current.current;

      ringPos.current.x += dx * lerpFactor;
      ringPos.current.y += dy * lerpFactor;
      ringScale.current.current += ds * 0.2;

      if (cursorRingRef.current) {
        cursorRingRef.current.style.transform =
          `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%) scale(${ringScale.current.current.toFixed(3)})`;
      }

      if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15 && Math.abs(ds) < 0.005) {
        running = false;
        rAF = null;
        return;
      }
      rAF = requestAnimationFrame(updateRing);
    };

    const wakeLoop = () => {
      if (!running) {
        running = true;
        rAF = requestAnimationFrame(updateRing);
      }
    };

    // Track mouse coordinates (GPU-composited transform only)
    const onMouseMove = (e) => {
      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;

      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform =
          `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
      wakeLoop();
    };

    // Track clickables hover state to scale cursor ring
    const handleMouseOver = (e) => {
      const target = e.target.closest('a, button, select, input, textarea, [role="button"], .interactive');
      if (target) {
        ringScale.current.target = 1.65;
        cursorRingRef.current?.classList.add('cursor-hover');
        wakeLoop();
      }
    };

    const handleMouseOut = (e) => {
      const target = e.target.closest('a, button, select, input, textarea, [role="button"], .interactive');
      if (target) {
        ringScale.current.target = 1;
        cursorRingRef.current?.classList.remove('cursor-hover');
        wakeLoop();
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseover', handleMouseOver, { passive: true });
    window.addEventListener('mouseout', handleMouseOut, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('mouseout', handleMouseOut);
      if (rAF !== null) cancelAnimationFrame(rAF);
    };
  }, [isTouchDevice]);

  return { cursorDotRef, cursorRingRef, isTouchDevice };
}
