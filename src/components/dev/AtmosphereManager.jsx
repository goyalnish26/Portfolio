import { useEffect, useRef, useState } from 'react';
export default function AtmosphereManager({ devNightMode }) {
  const timeClass = devNightMode ? 'time-night' : 'time-afternoon';
  const [isIdle, setIsIdle] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [lightningActive, setLightningActive] = useState(false);
  const [rainDroplets, setRainDroplets] = useState([]);
  const [shootingStar, setShootingStar] = useState(null); // null or { x, y }

  const isIdleRef = useRef(false);
  const idleTimer = useRef(null);
  const promptHideTimer = useRef(null);
  const lightningInterval = useRef(null);
  const lightningOffTimer = useRef(null);
  const starInterval = useRef(null);
  const starOffTimer = useRef(null);
  const rainInterval = useRef(null);
  const rainStartTimer = useRef(null);
  const promptShownThisCycle = useRef(false);

  // Sync class name to root-wrapper element
  useEffect(() => {
    const wrapper = document.querySelector('.dev-portfolio');
    if (wrapper) {
      // Remove all time classes first
      wrapper.classList.remove('time-morning', 'time-afternoon', 'time-evening', 'time-night');
      wrapper.classList.add(timeClass);
    }
  }, [timeClass]);

  // Activity tracking and idle state manager (stable ref avoids self-resetting effect)
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resetIdleTimer = () => {
      if (isIdleRef.current) {
        isIdleRef.current = false;
        setIsIdle(false);
        setRainDroplets([]);
        promptShownThisCycle.current = false;
        setShowPrompt(false);
      }

      if (idleTimer.current) clearTimeout(idleTimer.current);

      idleTimer.current = setTimeout(() => {
        isIdleRef.current = true;
        setIsIdle(true);
        if (!prefersReducedMotion && !promptShownThisCycle.current) {
          setShowPrompt(true);
          promptShownThisCycle.current = true;
          // Hide alert prompt after 5 seconds
          if (promptHideTimer.current) clearTimeout(promptHideTimer.current);
          promptHideTimer.current = setTimeout(() => setShowPrompt(false), 5000);
        }
      }, 120000); // 120 seconds of inactivity
    };

    // Listeners for user activity
    window.addEventListener('mousemove', resetIdleTimer, { passive: true });
    window.addEventListener('keydown', resetIdleTimer, { passive: true });
    window.addEventListener('scroll', resetIdleTimer, { passive: true });
    window.addEventListener('click', resetIdleTimer, { passive: true });

    resetIdleTimer();

    return () => {
      window.removeEventListener('mousemove', resetIdleTimer);
      window.removeEventListener('keydown', resetIdleTimer);
      window.removeEventListener('scroll', resetIdleTimer);
      window.removeEventListener('click', resetIdleTimer);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      if (promptHideTimer.current) clearTimeout(promptHideTimer.current);
    };
  }, []);

  // Sync idle class name to wrapper element
  useEffect(() => {
    const wrapper = document.querySelector('.dev-portfolio');
    if (wrapper) {
      if (isIdle) {
        wrapper.classList.add('atmosphere-idle');
      } else {
        wrapper.classList.remove('atmosphere-idle');
      }
    }
  }, [isIdle]);

  // Lightning, Shooting Stars, and Rain Events loops (Active only in Night + Idle)
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const isNight = timeClass === 'time-night';

    // 1. Silent Lightning Flash loop
    if (isIdle) {
      const triggerLightning = () => {
        setLightningActive(true);
        if (lightningOffTimer.current) clearTimeout(lightningOffTimer.current);
        lightningOffTimer.current = setTimeout(() => setLightningActive(false), 300);

        // Schedule next flash: every 60s - 180s randomly
        const nextDelay = Math.random() * (180 - 60) + 60;
        lightningInterval.current = setTimeout(triggerLightning, nextDelay * 1000);
      };

      lightningInterval.current = setTimeout(triggerLightning, 30000); // start after 30s idle
    }

    // 2. Shooting Star Event (Night + Idle only, extremely rare)
    if (isIdle && isNight) {
      const triggerShootingStar = () => {
        setShootingStar({
          x: Math.random() * (window.innerWidth - 300) + 50,
          y: Math.random() * 200 + 50
        });

        if (starOffTimer.current) clearTimeout(starOffTimer.current);
        starOffTimer.current = setTimeout(() => setShootingStar(null), 1000);

        const nextDelay = Math.random() * (300 - 120) + 120; // 2-5 minutes
        starInterval.current = setTimeout(triggerShootingStar, nextDelay * 1000);
      };

      starInterval.current = setTimeout(triggerShootingStar, 15000); // start after 15s idle
    }

    // 3. Rare Rain Droplets Condensation (Night + Idle only, starts after 30s idle)
    if (isIdle && isNight) {
      const triggerRain = () => {
        // Add random droplets periodically
        rainInterval.current = setInterval(() => {
          setRainDroplets((prev) => {
            if (prev.length > 25) return prev; // Limit max droplets
            const newDrop = {
              id: Math.random(),
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              size: Math.random() * 3 + 1,
              opacity: Math.random() * 0.4 + 0.1
            };
            return [...prev, newDrop];
          });
        }, 15000);
      };

      rainStartTimer.current = setTimeout(triggerRain, 30000);
    }

    return () => {
      clearTimeout(lightningInterval.current);
      clearTimeout(lightningOffTimer.current);
      clearTimeout(starInterval.current);
      clearTimeout(starOffTimer.current);
      clearTimeout(rainStartTimer.current);
      clearInterval(rainInterval.current);
    };
  }, [isIdle, timeClass]);

  return (
    <div className="atmosphere-container" aria-hidden="true">
      {/* Distant Lightning Flash Overlay */}
      {lightningActive && <div className="lightning-flash-overlay" />}

      {/* Rare Shooting Star Event */}
      {shootingStar && (
        <div
          className="shooting-star"
          style={{
            left: `${shootingStar.x}px`,
            top: `${shootingStar.y}px`
          }}
        />
      )}

      {/* Rain Droplets Overlay */}
      {rainDroplets.length > 0 && (
        <div className="rain-droplets-pane">
          {rainDroplets.map((drop) => (
            <div
              key={drop.id}
              className="rain-drop"
              style={{
                left: `${drop.x}px`,
                top: `${drop.y}px`,
                width: `${drop.size}px`,
                height: `${drop.size * 2}px`,
                opacity: drop.opacity
              }}
            />
          ))}
        </div>
      )}

      {/* Bottom Right Corner Message alert prompt */}
      {showPrompt && (
        <div className="atmosphere-prompt">
          It gets interesting after dark.
        </div>
      )}
    </div>
  );
}
