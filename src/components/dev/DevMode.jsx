import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Import Refactored Sections
import BackgroundDepth from './BackgroundDepth';
import AtmosphereManager from './AtmosphereManager';
import LivingSpider from './LivingSpider';
import DevNav from './DevNav';
import HeroSection from './HeroSection';
import AboutSection from './AboutSection';
import SkillsSection from './SkillsSection';
import ProjectsSection from './ProjectsSection';
import ExperienceSection from './ExperienceSection';
import ContactSection from './ContactSection';
import ScrollProgressBar from './ScrollProgressBar';
import { SectionDividerSVG } from './EditorialSVGs';
import { SignalWaveDividerSVG } from './ArtworkSVGs';
import { useCardTilt3D } from '../../hooks/useCardTilt3D';

gsap.registerPlugin(ScrollTrigger);

const TILT_TARGETS = [
  { selector: '.bento-card', maxDeg: 7.5, scale: 1.022 },
  { selector: '.timeline-content', maxDeg: 4.5, scale: 1.012 },
  { selector: '.achievement-card', maxDeg: 8, scale: 1.026 },
  { selector: '.cert-card', maxDeg: 7, scale: 1.024 },
  { selector: '.contact-box-glass', maxDeg: 3.5, scale: 1.01 },
  { selector: '.project-card-glass', maxDeg: 2.2, scale: 1.006 },
];

export default function DevMode({
  scrolled,
  menuOpen,
  setMenuOpen,
  spiderWebTooltip,
  setSpiderWebTooltip,
  devPostCreditsState,
  devPostCreditsSentinelRef,
  triggerBikeRide,
  devNightMode,
  toggleDevNightMode
}) {
  const rootRef = useRef(null);
  const menuScrollTimerRef = useRef(null);

  // Zero-lag 3D perspective tilt + moving specular glare across ALL Dev Mode cards
  useCardTilt3D(rootRef, TILT_TARGETS);

  // Sync Lenis smooth scroll with GSAP ScrollTrigger ticker
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });
    window.lenis = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Awwwards-level GPU-only scroll choreography
    const ctx = gsap.context(() => {
      // 1. Editorial masked headline reveals
      const headlines = rootRef.current?.querySelectorAll('.dev-section .section-headline');
      headlines?.forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.78,
          ease: 'power4.out',
          clearProps: 'transform,opacity,clipPath',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        });
      });

      // 2. Staggered Bento / Achievement / Cert card entrances
      const cardGroups = ['.skills-bento-row-3 .bento-card', '.skills-bento-row-2 .bento-card', '.achievements-grid .achievement-card', '.certs-grid .cert-card'];
      cardGroups.forEach((sel) => {
        const els = rootRef.current?.querySelectorAll(sel);
        if (!els || !els.length) return;
        gsap.from(els, {
          y: 24,
          opacity: 0.25,
          scale: 0.97,
          duration: 0.62,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity,scale',
          scrollTrigger: {
            trigger: els[0],
            start: 'top 96%',
            once: true,
          },
        });
      });

      // 3. Micro-stagger wave on Skills pills & concepts
      const bentoCards = rootRef.current?.querySelectorAll('.bento-card');
      bentoCards?.forEach((card) => {
        const chips = card.querySelectorAll('.pill, .bento-concept-item');
        if (!chips.length) return;
        gsap.from(chips, {
          y: 10,
          opacity: 0,
          duration: 0.42,
          stagger: 0.025,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 92%',
            once: true,
          },
        });
      });

      // 4. Scrubbed oscilloscope waveform trace draw on SVG dividers
      const wavePaths = rootRef.current?.querySelectorAll('.editorial-divider-svg path');
      wavePaths?.forEach((path) => {
        if (typeof path.getTotalLength !== 'function') return;
        const len = path.getTotalLength();
        path.style.strokeDasharray = `${len}`;
        path.style.strokeDashoffset = `${len}`;
        gsap.to(path, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: path.closest('.editorial-divider-wrap') || path,
            start: 'top 92%',
            end: 'top 42%',
            scrub: true,
          },
        });
      });

      // 5. DualCraft diagram subtle reveal
      const dualSvg = rootRef.current?.querySelector('.dual-craft-svg-wrap');
      if (dualSvg) {
        gsap.from(dualSvg, {
          y: 18,
          opacity: 0,
          scale: 0.98,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity,scale',
          scrollTrigger: {
            trigger: dualSvg,
            start: 'top 92%',
            once: true,
          },
        });
      }
    }, rootRef);

    // Ensure ScrollTrigger measures after fonts & ParticleName resize settle
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 320);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      clearTimeout(refreshTimer);
      ctx.revert();
      lenis.destroy();
      if (window.lenis === lenis) delete window.lenis;
      gsap.ticker.remove(tick);
      if (menuScrollTimerRef.current) clearTimeout(menuScrollTimerRef.current);
    };
  }, []);

  // Mobile menu Escape key + body scroll lock
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen, setMenuOpen]);

  const handleMenuNav = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    if (menuScrollTimerRef.current) clearTimeout(menuScrollTimerRef.current);
    menuScrollTimerRef.current = setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) return;
      const offsetPosition = el.getBoundingClientRect().top + window.scrollY - 64;
      if (window.lenis) {
        window.lenis.scrollTo(offsetPosition);
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 280);
  };

  return (
    <div ref={rootRef} className={`dev-portfolio ${devNightMode ? 'night-mode' : ''}`}>
      {/* GPU-only scroll reading progress bar */}
      <ScrollProgressBar />

      {/* Layered Parallax Background */}
      <BackgroundDepth />

      {/* Dynamic Time & Inactivity Atmosphere Manager */}
      <AtmosphereManager devNightMode={devNightMode} />

      {/* Living Spider System */}
      <LivingSpider />

      {/* Floating Capsule Nav */}
      <DevNav scrolled={scrolled} setMenuOpen={setMenuOpen} devNightMode={devNightMode} toggleDevNightMode={toggleDevNightMode} />

      {/* Mobile Drawer Navigation (Frosted Glass Overlay) */}
      {menuOpen && (
        <div className="dev-menu-overlay" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button className="dev-menu-close interactive" onClick={() => setMenuOpen(false)}>
            [ close ]
          </button>
          <div className="dev-menu-links">
            <a href="#about" className="interactive" onClick={(e) => handleMenuNav(e, 'about')}>
              01. LORE
            </a>
            <a href="#skills" className="interactive" onClick={(e) => handleMenuNav(e, 'skills')}>
              02. SKILLS
            </a>
            <a href="#projects" className="interactive" onClick={(e) => handleMenuNav(e, 'projects')}>
              03. PROJECTS
            </a>
            <a href="#experience" className="interactive" onClick={(e) => handleMenuNav(e, 'experience')}>
              04. EXPERIENCE
            </a>
            <a href="#contact" className="interactive" onClick={(e) => handleMenuNav(e, 'contact')}>
              05. CONTACT
            </a>
            <a href="https://drive.google.com/file/d/1wUdacEusDCz0rU0xPIZAj25vImhFiyqu/view?usp=drive_link" target="_blank" rel="noopener noreferrer" className="dev-menu-resume">RESUME ↗</a>
          </div>
          <button className="nav-night-toggle mobile" onClick={toggleDevNightMode} aria-label="Toggle night mode">
            {devNightMode ? '☼ Day Mode' : '☾ Night Mode'}
          </button>
        </div>
      )}

      {/* Main Dev Mode Section Nodes */}
      <HeroSection
        spiderWebTooltip={spiderWebTooltip}
        setSpiderWebTooltip={setSpiderWebTooltip}
      />

      <AboutSection triggerBikeRide={triggerBikeRide} />

      <SignalWaveDividerSVG />

      <SkillsSection />

      <SectionDividerSVG />

      <ProjectsSection />

      <SignalWaveDividerSVG />

      <ExperienceSection />

      <SectionDividerSVG />

      <ContactSection
        devPostCreditsSentinelRef={devPostCreditsSentinelRef}
        devPostCreditsState={devPostCreditsState}
      />
    </div>
  );
}
