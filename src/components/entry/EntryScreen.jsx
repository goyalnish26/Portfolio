import { EntryDevBackdropSVG, EntryPentestBackdropSVG, ArrowRightSVG } from '../dev/ArtworkSVGs';
import { ServerIcon, ShieldIcon } from '../dev/EditorialSVGs';

export default function EntryScreen({ entryExpandingSide, entryTransition }) {
  const handleSideKey = (side) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      entryTransition(side);
    }
  };

  return (
    <div className={`entry-container ${entryExpandingSide ? 'entry-expanding' : ''}`}>
      {/* Quiet top identity mark */}
      <div className={`entry-top-brand ${entryExpandingSide ? 'entry-chrome-fade' : ''}`} aria-hidden="true">
        <span>Nishchal Goyal</span>
        <span className="entry-brand-dot" />
        <span>Jaipur · ECE &apos;27</span>
      </div>

      {/* Left: The Developer */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Enter Developer Mode"
        className={`entry-side dev-side ${entryExpandingSide === 'dev' ? 'entry-side-chosen' : ''} ${entryExpandingSide === 'hacker' ? 'entry-side-dismissed' : ''}`}
        onClick={() => entryTransition('dev')}
        onKeyDown={handleSideKey('dev')}
      >
        <EntryDevBackdropSVG />
        <div className="entry-side-content">
          <div className="entry-icon-badge entry-icon-dev">
            <ServerIcon />
            <span>Mode 01</span>
          </div>
          <h1 className="side-title">The Developer</h1>
          <p className="side-desc">
            Backend APIs, Odoo 15 modules, multi-company database architecture, and shipped full-stack systems.
          </p>
          <div className="entry-tags" aria-hidden="true">
            <span>Python</span>
            <span>FastAPI</span>
            <span>PostgreSQL</span>
          </div>
          <span className="entry-btn dev-btn">
            <kbd>D</kbd>
            <span>Enter workspace</span>
            <ArrowRightSVG className="entry-btn-arrow" />
          </span>
        </div>
      </div>

      {/* Seam divider with diamond emblem */}
      <div className={`entry-split-seam ${entryExpandingSide ? 'entry-split-hidden' : ''}`} aria-hidden="true">
        <div className="entry-split-line" />
        <div className="entry-seam-diamond" />
      </div>

      {/* Right: Penetration Tester */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Enter Penetration Tester Mode"
        className={`entry-side hacker-side ${entryExpandingSide === 'hacker' ? 'entry-side-chosen' : ''} ${entryExpandingSide === 'dev' ? 'entry-side-dismissed' : ''}`}
        onClick={() => entryTransition('hacker')}
        onKeyDown={handleSideKey('hacker')}
      >
        <EntryPentestBackdropSVG />
        <div className="entry-side-content">
          <div className="entry-icon-badge entry-icon-pentest">
            <ShieldIcon />
            <span>Mode 02</span>
          </div>
          <h2 className="side-title">Penetration Tester</h2>
          <p className="side-desc">
            Web application VAPT, wireless security labs, and an interactive bash shell powered by Blood WebAssembly.
          </p>
          <div className="entry-tags entry-tags-right" aria-hidden="true">
            <span>Burp Suite</span>
            <span>WPA2/WPS</span>
            <span>Blood WASM</span>
          </div>
          <span className="entry-btn hacker-btn">
            <kbd>H</kbd>
            <span>Launch shell</span>
            <ArrowRightSVG className="entry-btn-arrow" />
          </span>
        </div>
      </div>

      {/* Bottom quote bar — clear of both panels on desktop & mobile */}
      <div className={`entry-footer-quote ${entryExpandingSide ? 'entry-chrome-fade' : ''}`}>
        <span className="entry-question">Who are you looking for?</span>
        <span className="entry-quote-sep" aria-hidden="true">—</span>
        <span className="entry-subtext">&ldquo;I am both. Always have been.&rdquo;</span>
      </div>
    </div>
  );
}
