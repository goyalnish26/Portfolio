import { useEffect, useRef, useState } from 'react';

const SPIDER_QUIPS = [
  'Thwip! Found a bug yet?',
  'Earth-26 says hi.',
  'Canon event? Skipped.',
  'Still auditing the DOM...',
  'Nah, I\u2019mma hang here.',
  'Try typing "maskon".',
];

export default function LivingSpider() {
  const [active, setActive] = useState(false);
  const [quip, setQuip] = useState(null); // { text, x, y }
  const [spooked, setSpooked] = useState(false);
  const [webBurst, setWebBurst] = useState(null); // { x, y, id }

  const containerRef = useRef(null);
  const spiderRef = useRef(null);
  const threadRef = useRef(null);
  const pupilLRef = useRef(null);
  const pupilRRef = useRef(null);

  const posRef = useRef({ x: 0, y: 0 });
  const anchorRef = useRef({ x: 0, y: 0 });
  const targetPosRef = useRef({ x: 0, y: 0 });
  const angleRef = useRef(180);
  const lastSpawnPos = useRef('');

  const mousePos = useRef({ x: 0, y: 0 });
  const followStartTime = useRef(null);
  const isAvoiding = useRef(false);
  const activeRef = useRef(false);
  const stateRef = useRef('descent');
  const lastThreadRef = useRef({ x1: -1, x2: -1, y2: -1 });
  const quipTimerRef = useRef(null);
  const burstTimerRef = useRef(null);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const handleMouseMove = (e) => {
      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const spawnSpider = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const spawnPoints = [
        { name: 'top-left', x: Math.max(70, vw * 0.14), y: Math.min(200, vh * 0.24) },
        { name: 'top-right', x: Math.min(vw - 80, vw * 0.86), y: Math.min(220, vh * 0.26) },
        { name: 'upper-mid-left', x: Math.max(55, vw * 0.22), y: Math.min(260, vh * 0.3) },
        { name: 'upper-mid-right', x: Math.min(vw - 75, vw * 0.78), y: Math.min(260, vh * 0.3) },
        { name: 'nav-drop', x: vw * 0.52, y: 150 },
      ];

      const validPoints = spawnPoints.filter((pt) => pt.name !== lastSpawnPos.current);
      const chosen = validPoints[Math.floor(Math.random() * validPoints.length)];
      lastSpawnPos.current = chosen.name;

      anchorRef.current = { x: chosen.x, y: 0 };
      posRef.current = { x: chosen.x, y: -56 };
      targetPosRef.current = { x: chosen.x, y: chosen.y };
      angleRef.current = 180;
      isAvoiding.current = false;
      followStartTime.current = null;
      stateRef.current = 'descent';
      setSpooked(false);
      setActive(true);
    };

    // Quick first cameo (6–11s) so visitors actually meet him, then relaxed 38–75s intervals
    let spawnTimeout = setTimeout(
      function firstSpawn() {
        if (!activeRef.current) spawnSpider();
        const nextDelay = Math.floor(Math.random() * (75 - 38 + 1) + 38) * 1000;
        spawnTimeout = setTimeout(firstSpawn, nextDelay);
      },
      Math.floor(Math.random() * 5000) + 6000
    );

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(spawnTimeout);
      if (quipTimerRef.current) clearTimeout(quipTimerRef.current);
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    };
  }, []);

  // Main physics + eye-tracking + behavior state machine
  useEffect(() => {
    if (!active) return;

    let rAF = 0;
    let behaviorTimer = 0;
    const startMs = performance.now();

    const updateSpider = (now) => {
      const spider = spiderRef.current;
      const thread = threadRef.current;
      if (!spider || !thread) return;

      const px = posRef.current.x;
      const py = posRef.current.y;
      const tx = targetPosRef.current.x;
      const ty = targetPosRef.current.y;
      const dx = tx - px;
      const dy = ty - py;
      const dist = Math.hypot(dx, dy);

      const mdx = mousePos.current.x - px;
      const mdy = mousePos.current.y - py;
      const mdist = Math.hypot(mdx, mdy);

      const state = stateRef.current;

      // Track eyes toward the user's cursor
      if (pupilLRef.current && pupilRRef.current) {
        const ang = Math.atan2(mdy, mdx);
        const shift = Math.min(1.6, mdist / 80);
        const ex = Math.cos(ang) * shift;
        const ey = Math.sin(ang) * shift;
        pupilLRef.current.setAttribute('transform', `translate(${ex.toFixed(2)}, ${ey.toFixed(2)})`);
        pupilRRef.current.setAttribute('transform', `translate(${ex.toFixed(2)}, ${ey.toFixed(2)})`);
      }

      // Spider-sense spook state when cursor hovers nearby
      if (mdist < 105 && state !== 'escape') {
        if (!isAvoiding.current) {
          setSpooked(true);
        }
        if (mdist < 58) {
          if (!followStartTime.current) {
            followStartTime.current = now;
          } else if (now - followStartTime.current > 1800) {
            stateRef.current = 'escape';
            targetPosRef.current = { x: anchorRef.current.x, y: -80 };
          }
        }
      } else if (mdist > 130 && state !== 'escape') {
        followStartTime.current = null;
        if (isAvoiding.current) isAvoiding.current = false;
        setSpooked(false);
      }

      // Gentle dodge away when cursor gets close
      if (mdist < 86 && state !== 'escape' && !isAvoiding.current) {
        isAvoiding.current = true;
        stateRef.current = 'crawl';
        const away = Math.atan2(-mdy, -mdx);
        targetPosRef.current = {
          x: Math.max(40, Math.min(window.innerWidth - 40, px + Math.cos(away) * 68)),
          y: Math.max(70, Math.min(window.innerHeight - 90, py + Math.sin(away) * 52)),
        };
      }

      // State machine
      if (stateRef.current === 'descent') {
        const elapsedSec = (now - startMs) / 1000;
        // Subtle silk pendulum sway while dropping in
        posRef.current.x = anchorRef.current.x + Math.sin(elapsedSec * 2.6) * 14 * Math.max(0, 1 - elapsedSec * 0.25);
        posRef.current.y += (ty - py) * 0.055;
        angleRef.current += (180 - angleRef.current) * 0.12;
        if (Math.abs(ty - py) < 2) {
          posRef.current.y = ty;
          stateRef.current = 'lookAround';
          behaviorTimer = now;
        }
      } else if (stateRef.current === 'lookAround') {
        const elapsedSec = (now - startMs) / 1000;
        // Calm idle sway on silk thread
        posRef.current.x = tx + Math.sin(elapsedSec * 1.4) * 5;
        posRef.current.y = ty + Math.sin(elapsedSec * 2.1) * 2.2;
        // Gently peek toward cursor when watching
        const lookAngle = mdist < 320 ? Math.atan2(mdy, mdx) * (180 / Math.PI) + 90 : 180 + Math.sin(elapsedSec * 1.9) * 18;
        let diff = lookAngle - angleRef.current;
        diff = ((((diff + 180) % 360) + 360) % 360) - 180;
        angleRef.current += diff * 0.07;

        if (now - behaviorTimer > 3200) {
          const roll = Math.random();
          if (roll < 0.35) {
            stateRef.current = 'escape';
            targetPosRef.current = { x: anchorRef.current.x, y: -80 };
          } else {
            stateRef.current = 'crawl';
            targetPosRef.current = {
              x: Math.max(45, Math.min(window.innerWidth - 45, px + (Math.random() * 140 - 70))),
              y: Math.max(85, Math.min(window.innerHeight * 0.55, py + (Math.random() * 90 - 45))),
            };
          }
        }
      } else if (stateRef.current === 'crawl' || stateRef.current === 'escape') {
        const speed = stateRef.current === 'escape' ? 0.14 : 0.055;
        posRef.current.x += dx * speed;
        posRef.current.y += dy * speed;

        if (dist > 4) {
          const moveAngle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
          let diff = moveAngle - angleRef.current;
          diff = ((((diff + 180) % 360) + 360) % 360) - 180;
          angleRef.current += diff * 0.14;
        }

        if (dist < 4) {
          posRef.current.x = tx;
          posRef.current.y = ty;
          if (stateRef.current === 'escape') {
            setSpooked(false);
            setActive(false);
            return;
          }
          stateRef.current = 'lookAround';
          behaviorTimer = now;
        }
      }

      const cx = posRef.current.x;
      const cy = posRef.current.y;
      spider.style.transform = `translate3d(${(cx - 24).toFixed(1)}px, ${(cy - 24).toFixed(1)}px, 0) rotate(${angleRef.current.toFixed(1)}deg)`;

      // Diagonal anchored silk line — feels genuinely suspended from top edge
      const ax = anchorRef.current.x;
      if (
        Math.abs(ax - lastThreadRef.current.x1) > 0.5 ||
        Math.abs(cx - lastThreadRef.current.x2) > 0.5 ||
        Math.abs(cy - lastThreadRef.current.y2) > 0.5
      ) {
        thread.setAttribute('x1', ax.toFixed(1));
        thread.setAttribute('y1', '0');
        thread.setAttribute('x2', cx.toFixed(1));
        thread.setAttribute('y2', cy.toFixed(1));
        lastThreadRef.current = { x1: ax, x2: cx, y2: cy };
      }

      rAF = requestAnimationFrame(updateSpider);
    };

    rAF = requestAnimationFrame(updateSpider);
    return () => cancelAnimationFrame(rAF);
  }, [active]);

  const handleSpiderClick = (e) => {
    e.stopPropagation();
    const cx = posRef.current.x;
    const cy = posRef.current.y;
    const text = SPIDER_QUIPS[Math.floor(Math.random() * SPIDER_QUIPS.length)];

    // Show mini web burst SVG + floating Spider-Verse quip, then zip away!
    setWebBurst({ x: cx, y: cy, id: Date.now() });
    setQuip({
      text,
      x: Math.max(24, Math.min(window.innerWidth - 210, cx - 80)),
      y: Math.max(90, cy + 28),
    });
    setSpooked(true);
    stateRef.current = 'escape';
    targetPosRef.current = { x: anchorRef.current.x, y: -80 };

    if (quipTimerRef.current) clearTimeout(quipTimerRef.current);
    if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    quipTimerRef.current = setTimeout(() => setQuip(null), 2600);
    burstTimerRef.current = setTimeout(() => setWebBurst(null), 700);
  };

  return (
    <div ref={containerRef} className="living-spider-container" aria-hidden="true">
      {/* Mini web burst ring on click */}
      {webBurst && (
        <svg
          key={webBurst.id}
          className="spider-web-burst"
          style={{ left: `${webBurst.x}px`, top: `${webBurst.y}px` }}
          viewBox="0 0 80 80"
          fill="none"
        >
          <circle cx="40" cy="40" r="14" stroke="#E9C46A" strokeWidth="1.2" />
          <circle cx="40" cy="40" r="28" stroke="#E9C46A" strokeWidth="0.9" strokeDasharray="4 4" />
          <line x1="40" y1="6" x2="40" y2="74" stroke="#FDF5C0" strokeWidth="0.9" />
          <line x1="6" y1="40" x2="74" y2="40" stroke="#FDF5C0" strokeWidth="0.9" />
          <line x1="16" y1="16" x2="64" y2="64" stroke="#FDF5C0" strokeWidth="0.8" />
          <line x1="64" y1="16" x2="16" y2="64" stroke="#FDF5C0" strokeWidth="0.8" />
        </svg>
      )}

      {/* Floating Spider-Verse quip */}
      {quip && (
        <div
          className="spider-quip-toast"
          style={{ left: `${quip.x}px`, top: `${quip.y}px` }}
        >
          {quip.text}
        </div>
      )}

      {active && (
        <>
          <svg className="spider-thread-svg">
            <line ref={threadRef} x1="0" y1="0" x2="0" y2="0" className="spider-silk-line" />
          </svg>

          <div
            ref={spiderRef}
            className={`spider-creature ${spooked ? 'spider-spooked' : ''}`}
            onClick={handleSpiderClick}
            title="Click me"
          >
            {/* Subtle spider-sense halo ring when cursor gets close */}
            {spooked && <span className="spider-sense-halo" />}

            <svg viewBox="0 0 100 100" className="spider-svg">
              {/* Left articulated legs */}
              <path d="M 41,42 Q 22,22 8,36" fill="none" className="spider-leg leg-l1" />
              <path d="M 40,48 Q 18,42 4,56" fill="none" className="spider-leg leg-l2" />
              <path d="M 40,56 Q 20,62 9,80" fill="none" className="spider-leg leg-l3" />
              <path d="M 42,64 Q 26,78 20,94" fill="none" className="spider-leg leg-l4" />

              {/* Right articulated legs */}
              <path d="M 59,42 Q 78,22 92,36" fill="none" className="spider-leg leg-r1" />
              <path d="M 60,48 Q 82,42 96,56" fill="none" className="spider-leg leg-r2" />
              <path d="M 60,56 Q 80,62 91,80" fill="none" className="spider-leg leg-r3" />
              <path d="M 58,64 Q 74,78 80,94" fill="none" className="spider-leg leg-r4" />

              {/* Sleek Spider-Verse body + gold/crimson diamond mark */}
              <ellipse cx="50" cy="64" rx="13" ry="15" className="spider-body-segment" />
              <polygon
                points="50,55 55,64 50,73 45,64"
                className="spider-back-mark"
              />
              <ellipse cx="50" cy="42" rx="8.5" ry="7.5" className="spider-head-segment" />

              {/* Cursor-tracking glowing eyes */}
              <g ref={pupilLRef}>
                <circle cx="46.5" cy="39" r="2.1" className="spider-eye" />
              </g>
              <g ref={pupilRRef}>
                <circle cx="53.5" cy="39" r="2.1" className="spider-eye" />
              </g>
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
