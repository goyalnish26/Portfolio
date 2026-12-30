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
