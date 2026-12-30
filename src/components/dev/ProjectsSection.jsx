import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isBloodReady, bloodAegis, bloodCve, bloodDocker } from '../../wasm/bloodPortfolio';
import { WifiWaveIcon } from './EditorialSVGs';

gsap.registerPlugin(ScrollTrigger);

export default function ProjectsSection() {
  const containerRef = useRef(null);
  const cardRefs = useRef([]);
  const aegisTimerRef = useRef(null);

  // AegisGuard attack simulation state
  const [aegisLogs, setAegisLogs] = useState([
    { time: '18:24:01', msg: 'System initialized. Monitoring auth.log...' }
  ]);
  const [aegisStatus, setAegisStatus] = useState('NOMINAL');

  // IntelScope watchlist search state
  const [watchlist, setWatchlist] = useState([
    { cve: 'CVE-2026-3001', score: 9.8, severity: 'CRITICAL', status: 'MONITORED' },
    { cve: 'CVE-2026-1184', score: 7.5, severity: 'HIGH', status: 'PATCHED' },
    { cve: 'CVE-2025-4921', score: 5.3, severity: 'MEDIUM', status: 'MONITORED' }
  ]);
  const [newCve, setNewCve] = useState('');

  // WriteBlog docker terminal state
  const [dockerLogs, setDockerLogs] = useState([
    'Step 1/5 : FROM python:3.9-slim-buster',
    '---> 856fa16b0df4',
    'Step 2/5 : WORKDIR /app',
    '---> Using cache',
    'Step 3/5 : RUN pip3 install -r requirements.txt',
    '---> Installing Flask, SQLAlchemy, Gunicorn...',
    'Step 4/5 : COPY . .',
    'Step 5/5 : CMD ["gunicorn", "-w", "4", "app:app"]',
    'Successfully built writeblog-web-1',
    '[OK] Container started listening on 0.0.0.0:8000'
  ]);

  // Projects stack scroll animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = cardRefs.current;
      if (!cards || !cards.length) return;

      cards.forEach((card, index) => {
        if (!card) return;

        const isLast = index === cards.length - 1;

        if (!isLast) {
          // Shrink & lift card as the next opaque card stacks over it (keep opacity: 1 so cards behind never bleed through)
          gsap.to(card, {
            scale: 0.94,
            yPercent: -6,
            ease: 'none',
            scrollTrigger: {
              trigger: cards[index + 1],
              start: 'top 80%',
              end: 'top 30%',
              scrub: true,
            }
          });
        }
      });
    }, containerRef);

    return () => {
      ctx.revert();
      if (aegisTimerRef.current) clearTimeout(aegisTimerRef.current);
    };
  }, []);

  // Simulates an attack on AegisGuard SIEM sandbox (via Blood WASM)
  const handleAegisAttack = (type) => {
    const time = new Date().toLocaleTimeString();
    if (aegisTimerRef.current) clearTimeout(aegisTimerRef.current);
    if (isBloodReady()) {
      const sim = bloodAegis(type, time);
      setAegisStatus(sim.status || 'THREAT_DETECTED');
      setAegisLogs((prev) => [...prev, ...(sim.logs || [])].slice(-80));
      aegisTimerRef.current = setTimeout(() => setAegisStatus('NOMINAL'), 5000);
      return;
    }
    setAegisStatus('THREAT_DETECTED');
    setAegisLogs((prev) => [...prev, { time, msg: '[INFO] Blood WASM core loading...' }].slice(-80));
    aegisTimerRef.current = setTimeout(() => setAegisStatus('NOMINAL'), 3000);
  };

  // Adds a CVE search watchdog alert in IntelScope (via Blood WASM)
  const handleAddCve = (e) => {
    e.preventDefault();
    if (!newCve.trim()) return;
    const seed = Math.floor(Math.random() * 100000);
    if (isBloodReady()) {
      const entry = bloodCve(newCve, seed);
      if (entry.cve) {
        setWatchlist((prev) => [
          ...prev,
          { cve: entry.cve, score: Number(entry.score), severity: entry.severity, status: entry.status }
        ]);
      }
      setNewCve('');
      return;
    }
    setNewCve('');
  };

  // Simulates rebuild logs in WriteBlog (via Blood WASM)
  const handleDockerRebuild = () => {
    const time = new Date().toLocaleTimeString();
    if (isBloodReady()) {
      const lines = bloodDocker(time);
      setDockerLogs((prev) => [...prev, ...lines].slice(-80));
    }
  };

  return (
    <section ref={containerRef} id="projects" className="dev-section">
      <div className="dev-section-inner">
        <div className="section-label">03 / PROJECTS</div>
        <h2 className="section-headline">Things I&apos;ve built</h2>

        <div className="projects-stacked-deck">
          {/* Project 0: Wireless Network Security Assessment (from latest resume) */}
          <div
            ref={(el) => (cardRefs.current[0] = el)}
            className="project-stack-card p-card-wireless"
          >
            <div className="project-card-glass">
              <div className="project-sec-badge">
                <span className="sec-status-dot" aria-hidden="true" />
                <span>SEC</span>
              </div>
              <div className="project-grid-main">
                <div className="project-info-side">
                  <div className="project-header">
                    <span className="project-category project-category-sec heading-with-icon-sm">
                      <WifiWaveIcon />
                      <span>Wireless Security · 2026</span>
                    </span>
                    <h3 className="project-title">Wireless Network Security Assessment</h3>
                  </div>
                  <p className="project-desc">
                    Authorized WPA2 and WPS attack lab: captured a WPA2 4-way handshake on an owned home
                    network via client reauthentication and recovered the passphrase with a dictionary attack
                    against rockyou.txt. Exploited a WPS-enabled router (authorized family network) to recover
                    its passphrase directly, documenting root-cause analysis and mitigations on GitHub.
                  </p>
                  <div className="project-stack">
                    <span>Kali Linux</span>
                    <span>Aircrack-ng</span>
                    <span>Wifite2</span>
                    <span>WPA2 / WPS</span>
                  </div>
                  <div className="project-links">
                    <a
                      href="https://github.com/goyalnish26"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link-btn interactive"
                    >
                      GitHub
                    </a>
                  </div>
                </div>

                <div className="project-preview-side">
                  <div className="preview-terminal">
                    <div className="preview-terminal-header">
                      <span className="window-title">wireless-lab · writeup summary</span>
                      <span className="status-badge NOMINAL">AUTHORIZED</span>
                    </div>
                    <div className="preview-terminal-body code-body">
                      <div className="docker-log-row">[LAB 01] WPA2 4-way handshake capture</div>
                      <div className="preview-log-row"><span className="log-time">step 1</span><span className="log-text">Forced client reauthentication on owned AP</span></div>
                      <div className="preview-log-row"><span className="log-time">step 2</span><span className="log-text">Dictionary recovery via rockyou.txt</span></div>
                      <div className="docker-log-row" style={{ marginTop: '0.5rem' }}>[LAB 02] WPS PIN attack</div>
                      <div className="preview-log-row"><span className="log-time">step 1</span><span className="log-text">Identified WPS-enabled authorized router</span></div>
                      <div className="preview-log-row"><span className="log-time">step 2</span><span className="log-text">Direct passphrase recovery + mitigation writeup</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Project 1: AegisGuard */}
          <div
            ref={(el) => (cardRefs.current[1] = el)}
            className="project-stack-card p-card-aegis"
          >
            <div className="project-card-glass">
              <div className="project-sec-badge">
                <span className="sec-status-dot" aria-hidden="true" />
                <span>SEC</span>
              </div>
              <div className="project-grid-main">
                <div className="project-info-side">
                  <div className="project-header">
                    <span className="project-category project-category-sec">SIEM Security Platform · 2026</span>
                    <h3 className="project-title">AegisGuard</h3>
                  </div>
                  <p className="project-desc">
                    Extended an AI-scaffolded mini-SIEM by modifying its stateful regex-based rules engine
                    to detect SSH brute-force attempts, and added real-time Discord webhook alerting for
                    triggered detections.
                  </p>
                  <div className="project-stack">
                    <span>FastAPI</span>
                    <span>SQLite</span>
                    <span>Python</span>
                    <span>Discord Webhooks</span>
                  </div>
                  <div className="project-links">
                    <a
                      href="https://github.com/goyalnish26/AegisGuard"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link-btn interactive"
                    >
                      GitHub
                    </a>
                    <a
                      href="https://goyalnish26.github.io/AegisGuard"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link-btn interactive"
                    >
                      Live Demo
                    </a>
                  </div>
                </div>

                {/* AegisGuard Live Sandbox Simulator */}
                <div className="project-preview-side">
                  <div className="preview-terminal">
                    <div className="preview-terminal-header">
                      <span className="window-title">AegisGuard attack sandbox</span>
                      <span className={`status-badge ${aegisStatus}`}>
                        {aegisStatus}
                      </span>
                    </div>
                    <div className="preview-terminal-body">
                      {aegisLogs.map((log, idx) => (
                        <div key={idx} className="preview-log-row">
                          <span className="log-time">{log.time}</span>
                          <span className={`log-text ${log.msg.includes('ALERT') || log.msg.includes('CRITICAL') ? 'danger' : ''}`}>
                            {log.msg}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="preview-terminal-actions">
                      <button
                        type="button"
                        onClick={() => handleAegisAttack('ssh')}
                        className="sandbox-action-btn interactive"
                      >
                        Simulate SSH Brute Force
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAegisAttack('sqli')}
                        className="sandbox-action-btn interactive"
                      >
                        Simulate SQL Injection
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Project 2: IntelScope-Pulse */}
          <div
            ref={(el) => (cardRefs.current[2] = el)}
            className="project-stack-card p-card-intelscope"
          >
            <div className="project-card-glass">
              <div className="project-sec-badge">
                <span className="sec-status-dot" aria-hidden="true" />
                <span>SEC</span>
              </div>
              <div className="project-grid-main">
                <div className="project-info-side">
                  <div className="project-header">
                    <span className="project-category project-category-sec">Threat Intelligence · 2026</span>
                    <h3 className="project-title">IntelScope-Pulse</h3>
                  </div>
                  <p className="project-desc">
                    Built a CVE threat-intelligence dashboard on Lovable that aggregates live data from
                    the NVD API and security news feeds, with custom date-filtering to surface current CVEs.
                  </p>
                  <div className="project-stack">
                    <span>Lovable</span>
                    <span>NVD API</span>
                    <span>News Feeds</span>
                  </div>
                  <div className="project-links">
                    <a
                      href="https://github.com/goyalnish26/IntelScope-Pulse"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link-btn interactive"
                    >
                      GitHub
                    </a>
                  </div>
                </div>

                {/* IntelScope-Pulse Watchdog Simulator */}
                <div className="project-preview-side">
                  <div className="preview-terminal intel-panel">
                    <div className="preview-terminal-header">
                      <span className="window-title">CVE watchlist monitor</span>
                    </div>
                    <div className="preview-terminal-body">
                      <div className="cve-watchlist-header">
                        <span>CVE ID</span>
                        <span>CVSS v3</span>
                        <span>STATUS</span>
                      </div>
                      <div className="cve-watchlist-feed">
                        {watchlist.map((item, idx) => (
                          <div key={idx} className="cve-item-row">
                            <span className="cve-id">{item.cve}</span>
                            <span className={`cve-score ${item.severity.toLowerCase()}`}>
                              {item.score} ({item.severity})
                            </span>
                            <span className="cve-status">{item.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <form onSubmit={handleAddCve} className="preview-terminal-actions flex-actions">
                      <input
                        type="text"
                        aria-label="CVE identifier to monitor"
                        placeholder="CVE-2026-5830"
                        value={newCve}
                        onChange={(e) => setNewCve(e.target.value)}
                        className="sandbox-input interactive"
                      />
                      <button type="submit" className="sandbox-action-btn interactive">
                        Add CVE Alert
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Project 3: WriteBlog */}
          <div
            ref={(el) => (cardRefs.current[3] = el)}
            className="project-stack-card p-card-writeblog"
          >
            <div className="project-card-glass">
              <div className="project-grid-main">
                <div className="project-info-side">
                  <div className="project-header">
                    <span className="project-category">Full-Stack Platform</span>
                    <h3 className="project-title">WriteBlog</h3>
                  </div>
                  <p className="project-desc">
                    Multi-user Flask blogging application with authentication and full CRUD functionality
                    using Flask-Login, SQLAlchemy, and Flask-WTF.
                  </p>
                  <div className="project-stack">
                    <span>Python</span>
                    <span>Flask</span>
                    <span>Flask-Login</span>
                    <span>SQLAlchemy</span>
                    <span>Flask-WTF</span>
                  </div>
                  <div className="project-links">
                    <a
                      href="https://github.com/goyalnish26/writeblog"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link-btn interactive"
                    >
                      GitHub
                    </a>
                  </div>
                </div>

                {/* WriteBlog Docker Console Simulator */}
                <div className="project-preview-side">
                  <div className="preview-terminal docker-panel">
                    <div className="preview-terminal-header">
                      <span className="window-title">docker logs writeblog-web-1</span>
                    </div>
                    <div className="preview-terminal-body code-body">
                      {dockerLogs.map((log, idx) => (
                        <div key={idx} className="docker-log-row">
                          {log}
                        </div>
                      ))}
                    </div>
                    <div className="preview-terminal-actions">
                      <button
                        type="button"
                        onClick={handleDockerRebuild}
                        className="sandbox-action-btn interactive"
                      >
                        Rebuild Container Sandbox
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
