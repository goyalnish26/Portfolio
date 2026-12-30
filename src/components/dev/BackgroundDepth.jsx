import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function BackgroundDepth() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  // Parallax scrolling layer refs
  const layerGridRef = useRef(null);
  const layerGlowRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const gridEl = layerGridRef.current;
      const glowEl = layerGlowRef.current;

      if (gridEl && glowEl) {
        gsap.to(gridEl, {
          y: '-10vh',
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.5,
          }
        });

        gsap.to(glowEl, {
          y: '-18vh',
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 2,
          }
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let particles = [];
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse coordinates tracker
    const mouse = { x: null, y: null, radius: 150 };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    // Cache theme color & light-mode flag via MutationObserver instead of polling per frame
    let themeColor = '#E9C46A';
    let lightTheme = true;
    const syncTheme = () => {
      const el = document.querySelector('.hacker-portfolio-wrapper') || document.querySelector('.root-wrapper-theme');
      if (el) {
        const styles = getComputedStyle(el);
        const primary = styles.getPropertyValue('--hacker-accent') || styles.getPropertyValue('--dev-accent');
        themeColor = primary.trim() || '#E9C46A';
      } else {
        themeColor = '#E9C46A';
      }
      const isDev = document.querySelector('.dev-mode-active') !== null;
      lightTheme = isDev ? document.querySelector('.night-mode') === null : document.querySelector('.theme-light') !== null;
    };
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    const rootEl = document.querySelector('.root-wrapper-theme');
    if (rootEl) {
      observer.observe(rootEl, { attributes: true, attributeFilter: ['class'] });
    }
    const devEl = document.querySelector('.dev-portfolio');
    if (devEl) {
      observer.observe(devEl, { attributes: true, attributeFilter: ['class'] });
    }

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = Math.random() * 0.4 - 0.2;
        this.speedY = Math.random() * 0.4 - 0.2;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Bounce back from boundaries
        if (this.x < 0 || this.x > width) this.speedX *= -1;
        if (this.y < 0 || this.y > height) this.speedY *= -1;
      }
    }

    // Initialize particle pool based on screen size
    const particleCount = Math.min(48, Math.floor((width * height) / 28000));
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    const linkDistSq = 110 * 110;
    const mouseDistSq = mouse.radius * mouse.radius;

    const animate = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);

        // Batch all particle fills into one path
        ctx.fillStyle = themeColor;
        ctx.globalAlpha = lightTheme ? 0.45 : 0.65;
        ctx.beginPath();
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.update();
          ctx.moveTo(p.x + p.size, p.y);
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        }
        ctx.fill();

        // Batch particle proximity connections into a single stroke
        ctx.strokeStyle = themeColor;
        ctx.lineWidth = 0.5;
        ctx.globalAlpha = lightTheme ? 0.06 : 0.12;
        ctx.beginPath();
        for (let i = 0; i < particles.length; i++) {
          const pi = particles[i];
          for (let j = i + 1; j < particles.length; j++) {
            const pj = particles[j];
            const dx = pi.x - pj.x;
            const dy = pi.y - pj.y;
            if (dx * dx + dy * dy < linkDistSq) {
              ctx.moveTo(pi.x, pi.y);
              ctx.lineTo(pj.x, pj.y);
            }
          }
        }
        ctx.stroke();

        // Batch cursor connections into a single stroke
        if (mouse.x !== null && mouse.y !== null) {
          ctx.lineWidth = 0.8;
          ctx.globalAlpha = lightTheme ? 0.14 : 0.22;
          ctx.beginPath();
          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            if (dx * dx + dy * dy < mouseDistSq) {
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(mouse.x, mouse.y);
            }
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1.0;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      observer.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div ref={containerRef} className="bg-depth-container" aria-hidden="true">
      {/* Layer 1: Glowing soft blur background blobs */}
      <div ref={layerGlowRef} className="parallax-layer bg-layer-glow">
        <div className="glow-orb orb-1"></div>
        <div className="glow-orb orb-2"></div>
      </div>

      {/* Layer 2: Subtle SVG grid pattern */}
      <div ref={layerGridRef} className="parallax-layer bg-layer-grid">
        <svg width="100%" height="100%" className="grid-mesh-svg">
          <defs>
            <pattern id="gridPattern" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" className="grid-pattern-path" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#gridPattern)" />
        </svg>
      </div>

      {/* Layer 3: Particle connection network */}
      <canvas ref={canvasRef} className="bg-depth-canvas" />

      {/* Layer 4: Static editorial grain noise */}
      <div className="bg-layer-noise" />
    </div>
  );
}
