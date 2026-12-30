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

gsap.registerPlugin(ScrollTrigger);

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

    // Smooth GPU-only staggered reveals for section heads & cards
    const ctx = gsap.context(() => {
      const revealEls = rootRef.current?.querySelectorAll(
        '.dev-section .section-headline, .dev-section .bento-card, .dev-section .cert-card, .dev-section .achievement-card'
      );
      revealEls?.forEach((el) => {
        gsap.from(el, {
          opacity: 0.4,
          y: 18,
          duration: 0.52,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 98%',
            once: true,
          },
        });
      });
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
