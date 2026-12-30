import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DualCraftDiagramSVG } from './ArtworkSVGs';
import profileImage from '../../assets/profile.jpg';

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection({ triggerBikeRide }) {
  const sectionRef = useRef(null);
  const textRef = useRef(null);
  const cardRef = useRef(null);
  const pcbPathRef = useRef(null);
  const cardRectRef = useRef(null);
  const tiltRafRef = useRef(null);
  const tiltTargetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Word-by-word scroll fade-in for text
      const textEl = textRef.current;
      if (textEl) {
        const paragraphs = textEl.querySelectorAll('p');
        paragraphs.forEach((p) => {
          const words = p.innerText.split(' ');
          p.innerHTML = words.map((word) => `<span class="scroll-word">${word}</span>`).join(' ');

          const wordElements = p.querySelectorAll('.scroll-word');
          gsap.fromTo(
            wordElements,
            { opacity: 0.12, y: 5 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.02,
              scrollTrigger: {
                trigger: p,
                start: 'top 85%',
                end: 'bottom 60%',
                scrub: true,
              }
            }
          );
        });
      }

      // SVG PCB path trace draw on scroll
      const pcbPath = pcbPathRef.current;
      if (pcbPath) {
        const length = pcbPath.getTotalLength();
        pcbPath.style.strokeDasharray = length;
        pcbPath.style.strokeDashoffset = length;

        gsap.to(pcbPath, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            end: 'bottom 40%',
            scrub: true,
          }
        });
      }
    }, sectionRef);

    const handleResize = () => {
      cardRectRef.current = null;
    };
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      ctx.revert();
      window.removeEventListener('resize', handleResize);
      if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
    };
  }, []);

  // Handle 3D Tilt directly on DOM ref inside rAF (zero React re-renders)
  const applyTilt = () => {
    tiltRafRef.current = null;
    const card = cardRef.current;
    if (!card) return;
    const { x, y } = tiltTargetRef.current;
    card.style.transition = 'none';
    card.style.transform = `perspective(1000px) rotateX(${x}deg) rotateY(${y}deg) scale3d(1.02, 1.02, 1.02)`;
  };

  const handleMouseEnter = () => {
    if (cardRef.current) {
      cardRectRef.current = cardRef.current.getBoundingClientRect();
    }
  };

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = cardRectRef.current || card.getBoundingClientRect();
    cardRectRef.current = rect;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    tiltTargetRef.current.x = (centerY - y) / 10;
    tiltTargetRef.current.y = (x - centerX) / 10;

    if (!tiltRafRef.current) {
      tiltRafRef.current = requestAnimationFrame(applyTilt);
    }
  };

  const handleMouseLeave = () => {
    if (tiltRafRef.current) {
      cancelAnimationFrame(tiltRafRef.current);
      tiltRafRef.current = null;
    }
    cardRectRef.current = null;
    const card = cardRef.current;
    if (card) {
      card.style.transition = 'transform 0.5s ease';
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }
  };

  return (
    <section ref={sectionRef} id="about" className="dev-section">
      {/* Background SVG PCB Traces */}
      <div className="about-pcb-background" aria-hidden="true">
        <svg viewBox="0 0 800 600" className="pcb-svg">
          <path
            ref={pcbPathRef}
            d="M 100,50 L 100,200 L 250,280 L 250,450 L 400,520 L 700,520"
            fill="none"
            className="pcb-trace-path"
          />
          <circle cx="100" cy="50" r="4" fill="var(--dev-accent, #E9C46A)" className="pcb-node" />
          <circle cx="250" cy="280" r="4" fill="var(--dev-accent, #E9C46A)" className="pcb-node" />
          <circle cx="400" cy="520" r="4" fill="var(--dev-accent, #E9C46A)" className="pcb-node" />
        </svg>
      </div>

      <div className="dev-section-inner">
        <div className="about-grid">
          <div className="about-left-col">
            {/* Gwen Stacy Editorial Magazine Title Number */}
            <div className="decor-num">01</div>

            {/* Interactive 3D Tilt Profile Card */}
            <div
              ref={cardRef}
              className="about-profile-card interactive"
              onMouseEnter={handleMouseEnter}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <div className="profile-card-glow" />
              <div className="profile-image-wrap">
                <img src={profileImage} alt="Nishchal Goyal Profile Card" className="profile-image" decoding="async" />
              </div>
              <div className="profile-card-details">
                <span className="profile-tag">ECE</span>
                <h4 className="profile-name">NISHCHAL GOYAL</h4>
                <span className="profile-role">Jaipur, IN</span>
              </div>
            </div>
          </div>

          <div className="about-right-col">
            <div className="section-label">01 / LORE</div>
            <h2 className="section-headline">Final-year ECE student who actually ships.</h2>
            <div className="section-body-text" ref={textRef}>
              <p>
                I build backend systems that actually work and break into systems to make them harder
                to compromise. Currently a Junior Penetration Tester at CNV Consulting (remote from Jaipur),
                performing web application VAPT (SQL injection, stored XSS) with proof-of-concept payloads
                and remediation reports.
              </p>
              <p>
                Previously interned at Dreamsoft4u (Odoo 15 REST APIs, multi-company security) and True Value
                Infosoft (Flask WriteBlog). Final-year ECE student at SKIT Jaipur, Top 15% global on
                TryHackMe (132-day streak), and certified in Ethical Hacking (NPTEL, IIT Kharagpur — Elite)
                and Google Cybersecurity.
              </p>
            </div>
            <div className="about-pills-container">
              <span className="about-pill">ECE · SKIT Jaipur</span>
              <span className="about-pill">7.5 CGPA · No Backlogs</span>
              <span className="about-pill">Batch 2027</span>
              <span className="about-pill">Jaipur, Rajasthan</span>
              <button
                type="button"
                className="about-pill spider-sense-trigger interactive"
                style={{ cursor: 'pointer', font: 'inherit' }}
                onClick={triggerBikeRide}
              >
                Honda CB350 · 2024
              </button>
            </div>
            <DualCraftDiagramSVG />
          </div>
        </div>
      </div>
    </section>
  );
}
