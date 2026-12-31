import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SpiderWebSVG from './SpiderWebSVG';
import ParticleName from './ParticleName';
import { HeroReticleSVG } from './ArtworkSVGs';
import heroImage from '../../assets/hero.png';

gsap.registerPlugin(ScrollTrigger);
export default function HeroSection({
  spiderWebTooltip,
  setSpiderWebTooltip
}) {
  const heroRef = useRef(null);
  const containerRef = useRef(null);
  const parallaxRef = useRef(null);
  const tooltipTimerRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    const buildTimeline = (shouldPin) => {
      const particleTitle = containerRef.current?.querySelector('.hero-particle-wrap');
      const lettersFirst = containerRef.current?.querySelectorAll('.hero-heading-first .hero-letter');
      const lettersLast = containerRef.current?.querySelectorAll('.hero-heading-last .hero-letter');
      const illustration = containerRef.current?.querySelector('.hero-illustration-img');
      const taglines = containerRef.current?.querySelectorAll('.hero-tagline');
      const details = containerRef.current?.querySelectorAll('.hero-bottom-left, .hero-bottom-center, .hero-bottom-right');

      // Scroll-triggered cinematic zoom & splitting timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          pin: shouldPin,
          pinSpacing: shouldPin,
        }
      });

      if (particleTitle) {
        tl.to(particleTitle, {
          y: -28,
          opacity: 0,
          scale: 0.94,
          duration: 0.85,
          ease: 'power1.out',
        }, 0);
      }

      if (lettersFirst && lettersFirst.length) {
        tl.to(lettersFirst, {
          x: (i) => (i - lettersFirst.length / 2) * 15,
          opacity: 0,
          scale: 0.9,
          duration: 0.85,
          ease: 'power1.out',
        }, 0);
      }

      if (lettersLast && lettersLast.length) {
        tl.to(lettersLast, {
          x: (i) => (i - lettersLast.length / 2) * 15,
          opacity: 0,
          scale: 0.9,
          duration: 0.85,
          ease: 'power1.out',
        }, 0);
      }

      if (illustration) {
        tl.to(illustration, {
          scale: 1.16,
          y: -15,
          duration: 1,
          ease: 'power1.out',
        }, 0);
      }

      if (taglines && taglines.length) {
        tl.to(taglines, {
          y: -30,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'none',
        }, 0);
      }

      if (details && details.length) {
        tl.to(details, {
          y: 20,
          opacity: 0,
          duration: 0.7,
          stagger: 0.04,
          ease: 'none',
        }, 0);
      }
    };

    mm.add('(min-width: 769px)', () => buildTimeline(true));
    mm.add('(max-width: 768px)', () => buildTimeline(false));

    return () => {
      mm.revert();
      if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
    };
  }, []);

  // Zero-lag pointer parallax on the Hero illustration (pure rAF DOM transform, no re-renders)
  useEffect(() => {
    const hero = heroRef.current;
    const target = parallaxRef.current;
    if (!hero || !target) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let tx = 0;
    let ty = 0;
    let rx = 0;
    let ry = 0;
    let cx = 0;
    let cy = 0;
    let crx = 0;
    let cry = 0;

    const tick = () => {
      rafId = 0;
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      crx += (rx - crx) * 0.08;
      cry += (ry - cry) * 0.08;
      target.style.transform = `perspective(900px) translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) rotateX(${crx.toFixed(2)}deg) rotateY(${cry.toFixed(2)}deg)`;
      if (
        Math.abs(tx - cx) > 0.08 ||
        Math.abs(ty - cy) > 0.08 ||
        Math.abs(rx - crx) > 0.03 ||
        Math.abs(ry - cry) > 0.03
      ) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      const rect = hero.getBoundingClientRect();
      const px = (e.clientX - rect.left) / (rect.width || 1) - 0.5;
      const py = (e.clientY - rect.top) / (rect.height || 1) - 0.5;
      tx = px * 22;
      ty = py * 14;
      rx = -py * 5;
      ry = px * 6;
      wake();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      rx = 0;
      ry = 0;
      wake();
    };

    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const triggerSpiderTooltip = () => {
    setSpiderWebTooltip(true);
    if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
    tooltipTimerRef.current = setTimeout(() => setSpiderWebTooltip(false), 6000);
  };

  return (
    <header ref={heroRef} className="dev-hero">
      <div className="hero-section-wrapper-inner" ref={containerRef}>
        {/* Spider Web Easter Egg */}
        <div
          className="spider-web-wrapper spider-sense-trigger interactive"
          role="button"
          tabIndex={0}
          aria-label="Inspect hidden spider web"
          onClick={triggerSpiderTooltip}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerSpiderTooltip();
            }
          }}
        >
          <SpiderWebSVG />
        </div>
        {spiderWebTooltip && (
          <div className="spider-tooltip">
            <button
              className="spider-tooltip-close"
              onClick={(e) => {
                e.stopPropagation();
                setSpiderWebTooltip(false);
              }}
            >
              ✕
            </button>
            <div>You found it. Most people don&apos;t observe this carefully.</div>
            <div className="spider-tooltip-bold">That&apos;s exactly the kind of attention to detail I bring.</div>
          </div>
        )}

        <div className="hero-grid-container">
          <div className="hero-left-column">
            <HeroReticleSVG />
            <div className="hero-content">
              <ParticleName first="Nishchal" last="Goyal" />
              <p className="hero-tagline">&quot;Behind the IDE, just a student from Jaipur.&quot;</p>
              <p className="hero-tagline hero-tagline-dim">&quot;Behind the terminal, you won&apos;t know I was there.&quot;</p>
            </div>
          </div>
          <div className="hero-right-column">
            <div className="hero-illustration-wrapper">
              <div className="hero-parallax-layer" ref={parallaxRef}>
                <div className="hero-float-layer">
                  <img
                    src={heroImage}
                    alt="Nishchal Goyal Illustration"
                    className="hero-illustration-img"
                    decoding="async"
                    fetchPriority="high"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-bottom-left">
          ECE &apos;27 · SKIT Jaipur · Jaipur, IN
        </div>
        <div className="hero-bottom-center">
          // breaking the canon since 2021
        </div>
        <div className="hero-bottom-right">
          <div className="bouncing-arrow">↓</div>
        </div>
      </div>
    </header>
  );
}
