import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { VerifiedSealSVG, TrophyMarkSVG, CornerRegisterSVG } from './EditorialSVGs';

gsap.registerPlugin(ScrollTrigger);

export default function ExperienceSection() {
  const containerRef = useRef(null);
  const lineRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // ScrollTrigger timeline for center progress line growth + EXACT dot fill when line reaches each circle
      const line = lineRef.current;
      const items = containerRef.current?.querySelectorAll('.timeline-item');
      const dots = containerRef.current?.querySelectorAll('.timeline-dot');
      if (line) {
        const syncDotsWithLine = () => {
          if (!dots || !dots.length) return;
          const lineRect = line.getBoundingClientRect();
          const lineTipY = lineRect.bottom;
          dots.forEach((dot) => {
            const dotRect = dot.getBoundingClientRect();
            const dotCenterY = dotRect.top + dotRect.height / 2;
            if (lineTipY >= dotCenterY - 2) {
              dot.classList.add('dot-filled');
            } else {
              dot.classList.remove('dot-filled');
            }
          });
        };

        gsap.fromTo(
          line,
          { xPercent: -50, scaleY: 0 },
          {
            xPercent: -50,
            scaleY: 1,
            transformOrigin: 'top center',
            ease: 'none',
            onUpdate: syncDotsWithLine,
            scrollTrigger: {
              trigger: '.experience-timeline',
              start: 'top 76%',
              end: 'bottom 58%',
              scrub: true,
              onRefresh: syncDotsWithLine,
            }
          }
        );
      }

      // Focus state + directional entrance on each milestone card
      if (items && items.length) {
        items.forEach((item) => {
          ScrollTrigger.create({
            trigger: item,
            start: 'top 62%',
            end: 'bottom 38%',
            toggleClass: 'timeline-focused',
          });
          const card = item.querySelector('.timeline-content');
          if (card) {
            gsap.from(card, {
              x: -22,
              opacity: 0.3,
              duration: 0.65,
              ease: 'power3.out',
              clearProps: 'x,opacity',
              scrollTrigger: {
                trigger: item,
                start: 'top 88%',
                once: true,
              }
            });
          }
        });
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} id="experience" className="dev-section bg-deep-section">
      <div className="dev-section-inner">
        <div className="section-label">04 / EXPERIENCE</div>
        <h2 className="section-headline">Where I&apos;ve worked</h2>

        <div className="experience-timeline">
          {/* Dim background rail + bright growing progress line share exact 16px centerline */}
          <div className="timeline-rail" aria-hidden="true" />
          <div className="timeline-line" ref={lineRef} style={{ transform: 'translateX(-50%) scaleY(0)' }} aria-hidden="true" />

          <div className="timeline-item">
            <div className="timeline-dot"></div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h3 className="timeline-title">Junior Penetration Tester</h3>
                <span className="timeline-date">Dec 2026 – Present</span>
              </div>
              <h4 className="timeline-org">CNV Consulting | Pune, India · Remote from Jaipur</h4>
              <p className="timeline-desc">
                Performed web application vulnerability assessments and penetration testing (including SQL
                injection and stored XSS testing on gate management endpoints). Verified findings with
                proof-of-concept payloads and delivered structured technical reports with remediation steps.
              </p>
              <div className="timeline-stack">
                <span>Web Pentesting</span>
                <span>SQLi</span>
                <span>Stored XSS</span>
                <span>PoC Payloads</span>
                <span>Remediation Reports</span>
              </div>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-dot"></div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h3 className="timeline-title">Backend Developer Intern</h3>
                <span className="timeline-date">May 2026 – July 2026</span>
              </div>
              <h4 className="timeline-org">Dreamsoft4u Pvt. Ltd. | Jaipur, India</h4>
              <p className="timeline-desc">
                Delivered REST API endpoints for Odoo 15&apos;s Sales module powering a companion mobile
                application, in Python on PostgreSQL and Ubuntu. Wrote HTTP controllers and ORM queries
                with input validation, parameterized query construction, and token and company isolation
                logic (multi-company security) to prevent SQL injection.
              </p>
              <div className="timeline-stack">
                <span>Python</span>
                <span>Odoo 15</span>
                <span>PostgreSQL</span>
                <span>Ubuntu</span>
                <span>Multi-Company Security</span>
              </div>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-dot"></div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h3 className="timeline-title">Python Developer Intern</h3>
                <span className="timeline-date">Jun 2025 – Aug 2025</span>
              </div>
              <h4 className="timeline-org">True Value Infosoft Pvt. Ltd. | Jaipur, India</h4>
              <p className="timeline-desc">
                Shipped WriteBlog, a multi-user Flask blog application with authentication and full CRUD
                functionality using Flask-Login, SQLAlchemy, and Flask-WTF.
              </p>
              <div className="timeline-stack">
                <span>Python</span>
                <span>Flask</span>
                <span>Flask-Login</span>
                <span>SQLAlchemy</span>
                <span>Flask-WTF</span>
              </div>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-dot"></div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h3 className="timeline-title">Volunteer — Local Member</h3>
                <span className="timeline-date">2023</span>
              </div>
              <h4 className="timeline-org">AIESEC in Jaipur</h4>
              <p className="timeline-desc">
                Led initiatives for youth leadership development, cross-cultural project coordination,
                and international youth exchange event management.
              </p>
            </div>
          </div>
        </div>

        {/* Achievements Sub-grid */}
        <div className="achievements-section">
          <h3 className="certs-headline heading-with-icon">
            <TrophyMarkSVG />
            <span>Achievements</span>
          </h3>
          <div className="achievements-grid">
            <div className="achievement-card interactive">
              <CornerRegisterSVG />
              <div className="achievement-rank">Top 15% Global</div>
              <h4 className="cert-title-playfair">TryHackMe</h4>
              <div className="cert-meta">38 rooms completed · 5 badges · 132-day highest streak</div>
            </div>
            <div className="achievement-card interactive">
              <CornerRegisterSVG />
              <div className="achievement-rank">Level 12+</div>
              <h4 className="cert-title-playfair">OverTheWire Bandit</h4>
              <div className="cert-meta">Completed through Level 12 with documented solves</div>
            </div>
          </div>
        </div>

        {/* Certifications Sub-grid */}
        <div className="certs-section">
          <h3 className="certs-headline">Certifications</h3>
          <div className="certs-grid">
            <div className="cert-card cert-card-featured interactive">
              <div className="cert-verified cert-verified-red heading-with-icon-sm">
                <VerifiedSealSVG />
                <span>Verified · Elite (62%)</span>
              </div>
              <h4 className="cert-title-playfair">Ethical Hacking</h4>
              <div className="cert-meta">NPTEL, IIT Kharagpur · October 2026</div>
            </div>

            <div className="cert-card cert-card-featured interactive">
              <div className="cert-verified cert-verified-red heading-with-icon-sm">
                <VerifiedSealSVG />
                <span>Verified</span>
              </div>
              <h4 className="cert-title-playfair">Google Cybersecurity Certificate</h4>
              <div className="cert-meta">Google / Coursera · August 2025</div>
              <div className="cert-cred">Credential ID: LGYP4646QM36</div>
            </div>

            <div className="cert-card cert-card-featured interactive">
              <div className="cert-verified cert-verified-red heading-with-icon-sm">
                <VerifiedSealSVG />
                <span>Verified</span>
              </div>
              <h4 className="cert-title-playfair">Deloitte Australia — Cyber Job Simulation</h4>
              <div className="cert-meta">Forage · October 2025</div>
              <div className="cert-cred">Credential ID: 2LN74jKozspnmt3kh</div>
              <div className="cert-desc-small">Threat analysis · Incident response · Security assessment</div>
            </div>

            <div className="cert-card interactive">
              <div className="cert-verified cert-verified-gold heading-with-icon-sm">
                <VerifiedSealSVG />
                <span>Verified</span>
              </div>
              <h4 className="cert-title-playfair">J.P. Morgan Chase — Software Engineering</h4>
              <div className="cert-meta">Forage · October 2025</div>
              <div className="cert-cred">Credential ID: BvwC2Ge8oKbGSzgfr</div>
              <div className="cert-desc-small">Project Setup · Kafka · H2 · REST API · Controllers</div>
            </div>

            <div className="cert-card interactive">
              <div className="cert-verified cert-verified-gold heading-with-icon-sm">
                <VerifiedSealSVG />
                <span>Verified</span>
              </div>
              <h4 className="cert-title-playfair">PLC Programming &amp; Applications</h4>
              <div className="cert-meta">CSIR-CEERI · November 2024</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
