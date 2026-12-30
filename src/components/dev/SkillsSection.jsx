import { ServerIcon, ShieldIcon, WifiWaveIcon, CodeGlyphIcon, TerminalGlyphIcon } from './EditorialSVGs';

const LANGUAGES = ['Python', 'C++', 'Bash'];

const BACKEND_APIS = [
  'FastAPI',
  'Flask',
  'REST APIs',
  'Odoo 15',
  'ORM & HTTP Controllers',
  'SQLAlchemy',
  'Flask-Login',
  'Flask-WTF',
];

const DATABASES_PLATFORMS = [
  'PostgreSQL',
  'SQLite',
  'Ubuntu',
  'Git',
  'GitHub',
  'Postman',
  'OverTheWire Bandit (Lvl 12+)',
];

const SECURITY_TOOLS = [
  'Burp Suite',
  'nmap',
  'Wireshark',
  'Metasploit',
  'Kali Linux',
  'Aircrack-ng',
  'Wifite2',
  'Discord Webhooks',
];

const CONCEPTS = [
  'Web App Penetration Testing',
  'SQL Injection (SQLi) Testing',
  'Stored XSS Testing',
  'Multi-Company / Token Isolation',
  'Vulnerability Reporting',
  'WPA2 Handshake Capture',
  'WPS PIN Attacks',
  'Dictionary Attacks',
  'Input Validation',
  'Parameterized Queries',
  'Regex Rules Engines',
];

export default function SkillsSection() {
  return (
    <section id="skills" className="dev-section bg-deep-section">
      <div className="dev-section-inner">
        <div className="skills-header">
          <span className="section-label">02 / Skills</span>
          <h2 className="section-headline">Technical stack &amp; security craft</h2>
        </div>

        {/* Balanced Bento Grid — zero empty gaps on desktop, tablet, and mobile */}
        <div className="skills-bento">
          {/* Top Row: 3 equal-height core engineering cards */}
          <div className="skills-bento-row-3">
            <article className="bento-card interactive">
              <div className="bento-card-head">
                <span className="bento-card-title heading-with-icon-sm">
                  <CodeGlyphIcon />
                  <span>Languages</span>
                </span>
                <span className="bento-count">{LANGUAGES.length}</span>
              </div>
              <div className="bento-pills">
                {LANGUAGES.map((item) => (
                  <span key={item} className="pill">{item}</span>
                ))}
              </div>
              <p className="bento-note">
                Daily drivers for backend APIs, offensive scripting, and Linux automation.
              </p>
            </article>

            <article className="bento-card interactive">
              <div className="bento-card-head">
                <span className="bento-card-title heading-with-icon-sm">
                  <ServerIcon />
                  <span>Backend &amp; APIs</span>
                </span>
                <span className="bento-count">{BACKEND_APIS.length}</span>
              </div>
              <div className="bento-pills">
                {BACKEND_APIS.map((item) => (
                  <span key={item} className="pill">{item}</span>
                ))}
              </div>
              <p className="bento-note">
                Production Odoo 15 modules, multi-company isolation, and Flask CRUD/auth apps.
              </p>
            </article>

            <article className="bento-card interactive">
              <div className="bento-card-head">
                <span className="bento-card-title heading-with-icon-sm">
                  <TerminalGlyphIcon />
                  <span>Databases &amp; Platforms</span>
                </span>
                <span className="bento-count">{DATABASES_PLATFORMS.length}</span>
              </div>
              <div className="bento-pills">
                {DATABASES_PLATFORMS.map((item) => (
                  <span key={item} className="pill">{item}</span>
                ))}
              </div>
              <p className="bento-note">
                Relational schema design, parameterized queries, and Linux workflows.
              </p>
            </article>
          </div>

          {/* Bottom Row: 2 wide balanced security cards */}
          <div className="skills-bento-row-2">
            <article className="bento-card bento-card-security interactive">
              <div className="bento-card-head">
                <span className="bento-card-title heading-with-icon-sm">
                  <WifiWaveIcon />
                  <span>Security &amp; Wireless Tools</span>
                </span>
                <span className="bento-count">{SECURITY_TOOLS.length}</span>
              </div>
              <div className="bento-pills">
                {SECURITY_TOOLS.map((item) => (
                  <span key={item} className="pill bento-pill-sec">{item}</span>
                ))}
              </div>
              <p className="bento-note">
                Hands-on web VAPT, packet inspection, authorized WPA2/WPS wireless labs, and real-time SIEM alerting.
              </p>
            </article>

            <article className="bento-card bento-card-concepts interactive">
              <div className="bento-card-head">
                <span className="bento-card-title heading-with-icon-sm">
                  <ShieldIcon />
                  <span>Core Concepts</span>
                </span>
                <span className="bento-count">{CONCEPTS.length}</span>
              </div>
              <div className="bento-concept-grid">
                {CONCEPTS.map((concept) => (
                  <span key={concept} className="bento-concept-item">
                    {concept}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
