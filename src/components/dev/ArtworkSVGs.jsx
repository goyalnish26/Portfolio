// Bespoke authored SVG artwork tailored to Nishchal's dual Backend + Security + ECE identity.

export function EntryDevBackdropSVG() {
  return (
    <svg className="entry-art-svg entry-art-dev" viewBox="0 0 640 800" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="entryDevGrid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" stroke="#E9C46A" strokeWidth="0.6" strokeOpacity="0.14" />
        </pattern>
      </defs>
      <rect width="640" height="800" fill="url(#entryDevGrid)" />
      {/* Concentric editorial drafting arcs */}
      <circle cx="90" cy="700" r="240" stroke="#E9C46A" strokeWidth="0.9" strokeOpacity="0.18" />
      <circle cx="90" cy="700" r="320" stroke="#E9C46A" strokeWidth="0.7" strokeOpacity="0.12" strokeDasharray="6 8" />
      <circle cx="90" cy="700" r="410" stroke="#E9C46A" strokeWidth="0.5" strokeOpacity="0.08" />
      {/* Architectural crosshair marks */}
      <g stroke="#E9C46A" strokeWidth="1" strokeOpacity="0.32">
        <line x1="68" y1="96" x2="104" y2="96" />
        <line x1="86" y1="78" x2="86" y2="114" />
        <circle cx="86" cy="96" r="10" strokeOpacity="0.22" />
      </g>
      {/* Subtle layered schema nodes */}
      <g stroke="#E9C46A" strokeWidth="1" strokeOpacity="0.22">
        <path d="M 420 120 L 490 120 L 520 160 L 590 160" />
        <path d="M 450 185 L 520 185 L 550 225" strokeOpacity="0.16" />
        <circle cx="420" cy="120" r="3.5" fill="#E9C46A" fillOpacity="0.35" />
        <circle cx="590" cy="160" r="3.5" fill="#E9C46A" fillOpacity="0.35" />
        <rect x="488" y="114" width="12" height="12" rx="2" fill="none" />
      </g>
    </svg>
  );
}

export function EntryPentestBackdropSVG() {
  return (
    <svg className="entry-art-svg entry-art-pentest" viewBox="0 0 640 800" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {/* Subtle radar reticle centered behind right panel */}
      <g transform="translate(510 175)">
        <circle r="190" stroke="#e05a52" strokeWidth="0.7" strokeOpacity="0.16" />
        <circle r="130" stroke="#e05a52" strokeWidth="0.7" strokeOpacity="0.2" strokeDasharray="4 6" />
        <circle r="72" stroke="#ffffff" strokeWidth="0.6" strokeOpacity="0.14" />
        <line x1="-215" y1="0" x2="215" y2="0" stroke="#e05a52" strokeWidth="0.6" strokeOpacity="0.14" />
        <line x1="0" y1="-215" x2="0" y2="215" stroke="#e05a52" strokeWidth="0.6" strokeOpacity="0.14" />
        <path d="M 0 0 L 135 -135" stroke="#e05a52" strokeWidth="1.2" strokeOpacity="0.36" />
        <circle cx="96" cy="-96" r="4" fill="#e05a52" fillOpacity="0.6" />
        <circle cx="-54" cy="48" r="2.5" fill="#ffffff" fillOpacity="0.4" />
      </g>
      {/* Signal trace waveform along lower edge */}
      <path
        d="M 40 690 L 140 690 L 160 662 L 178 712 L 198 640 L 216 704 L 236 690 L 360 690 L 382 674 L 398 704 L 414 690 L 600 690"
        stroke="#e05a52"
        strokeWidth="1.2"
        strokeOpacity="0.24"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 40 718 L 280 718 L 296 702 L 310 730 L 326 718 L 600 718"
        stroke="#ffffff"
        strokeWidth="0.8"
        strokeOpacity="0.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeroReticleSVG() {
  return (
    <svg className="hero-reticle-svg" viewBox="0 0 220 220" fill="none" aria-hidden="true">
      <circle cx="110" cy="110" r="96" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.22" strokeDasharray="3 7" />
      <circle cx="110" cy="110" r="68" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.18" />
      <line x1="110" y1="0" x2="110" y2="24" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
      <line x1="110" y1="196" x2="110" y2="220" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
      <line x1="0" y1="110" x2="24" y2="110" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
      <line x1="196" y1="110" x2="220" y2="110" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
      <path d="M 110 110 L 178 42" stroke="#E9C46A" strokeWidth="1" strokeOpacity="0.4" />
      <circle cx="178" cy="42" r="3" fill="#E9C46A" fillOpacity="0.65" />
      <circle cx="110" cy="110" r="2.5" fill="currentColor" fillOpacity="0.45" />
    </svg>
  );
}

export function DualCraftDiagramSVG() {
  return (
    <div className="dual-craft-svg-wrap" aria-label="Build and Break engineering loop">
      <svg viewBox="0 0 760 110" className="dual-craft-svg" fill="none">
        {/* Left: BUILD node cluster */}
        <g>
          <rect x="16" y="24" width="102" height="44" rx="8" fill="none" stroke="var(--dev-accent, #E9C46A)" strokeWidth="1.2" strokeOpacity="0.65" />
          <text x="67" y="43" textAnchor="middle" fill="var(--dev-accent, #E9C46A)" fontSize="9.5" fontFamily="DM Mono, monospace" letterSpacing="1.2">BUILD</text>
          <text x="67" y="58" textAnchor="middle" fill="var(--dev-text-heading, #FDF5C0)" fontSize="11" fontFamily="DM Sans, sans-serif">REST APIs</text>
        </g>
        <path d="M 118 46 L 154 46" stroke="var(--dev-accent, #E9C46A)" strokeWidth="1.2" strokeOpacity="0.55" />
        <polygon points="154,42 162,46 154,50" fill="var(--dev-accent, #E9C46A)" fillOpacity="0.7" />
        <g>
          <rect x="162" y="24" width="102" height="44" rx="8" fill="none" stroke="var(--dev-accent, #E9C46A)" strokeWidth="1.2" strokeOpacity="0.45" />
          <text x="213" y="43" textAnchor="middle" fill="var(--dev-text-dim, #C2B094)" fontSize="9.5" fontFamily="DM Mono, monospace" letterSpacing="1.2">ORM</text>
          <text x="213" y="58" textAnchor="middle" fill="var(--dev-text-heading, #FDF5C0)" fontSize="11" fontFamily="DM Sans, sans-serif">Isolation</text>
        </g>
        <path d="M 264 46 L 300 46" stroke="var(--dev-accent, #E9C46A)" strokeWidth="1.2" strokeOpacity="0.55" />
        <polygon points="300,42 308,46 300,50" fill="var(--dev-accent, #E9C46A)" fillOpacity="0.7" />

        {/* Center diamond pivot */}
        <g>
          <polygon points="380,14 416,46 380,78 344,46" fill="none" stroke="var(--dev-accent, #E9C46A)" strokeWidth="1.35" strokeOpacity="0.85" />
          <circle cx="380" cy="46" r="10" fill="none" stroke="#e05a52" strokeWidth="1.2" strokeOpacity="0.75" />
          <circle cx="380" cy="46" r="3" fill="#e05a52" />
          <path d="M 308 46 L 344 46" stroke="var(--dev-accent, #E9C46A)" strokeWidth="1.2" strokeOpacity="0.4" strokeDasharray="3 4" />
          <path d="M 416 46 L 452 46" stroke="#e05a52" strokeWidth="1.2" strokeOpacity="0.4" strokeDasharray="3 4" />
        </g>

        {/* Right: BREAK node cluster */}
        <g>
          <rect x="452" y="24" width="102" height="44" rx="8" fill="none" stroke="#e05a52" strokeWidth="1.2" strokeOpacity="0.6" />
          <text x="503" y="43" textAnchor="middle" fill="#e05a52" fontSize="9.5" fontFamily="DM Mono, monospace" letterSpacing="1.2">BREAK</text>
          <text x="503" y="58" textAnchor="middle" fill="var(--dev-text-heading, #FDF5C0)" fontSize="11" fontFamily="DM Sans, sans-serif">VAPT / PoC</text>
        </g>
        <path d="M 554 46 L 590 46" stroke="#e05a52" strokeWidth="1.2" strokeOpacity="0.55" />
        <polygon points="590,42 598,46 590,50" fill="#e05a52" fillOpacity="0.75" />
        <g>
          <rect x="598" y="24" width="144" height="44" rx="8" fill="none" stroke="#e05a52" strokeWidth="1.2" strokeOpacity="0.45" />
          <text x="670" y="43" textAnchor="middle" fill="var(--dev-text-dim, #C2B094)" fontSize="9.5" fontFamily="DM Mono, monospace" letterSpacing="1.2">SHIP</text>
          <text x="670" y="58" textAnchor="middle" fill="var(--dev-text-heading, #FDF5C0)" fontSize="11" fontFamily="DM Sans, sans-serif">Hardened Systems</text>
        </g>

        {/* Return feedback arc */}
        <path d="M 670 68 C 670 100, 67 100, 67 68" stroke="var(--dev-accent, #E9C46A)" strokeWidth="0.9" strokeOpacity="0.32" strokeDasharray="5 6" />
      </svg>
    </div>
  );
}

export function SignalWaveDividerSVG() {
  return (
    <div className="editorial-divider-wrap" aria-hidden="true">
      <svg viewBox="0 0 1200 32" className="editorial-divider-svg" preserveAspectRatio="xMidYMid meet">
        <line x1="0" y1="16" x2="490" y2="16" stroke="currentColor" strokeWidth="1" opacity="0.2" />
        <path
          d="M 490 16 L 520 16 L 534 6 L 548 26 L 562 11 L 576 21 L 590 16 L 600 16 L 610 16 L 624 21 L 638 11 L 652 26 L 666 6 L 680 16 L 710 16"
          stroke="var(--dev-accent, #E9C46A)"
          strokeWidth="1.3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.72"
        />
        <circle cx="600" cy="16" r="2.6" fill="var(--dev-accent, #E9C46A)" />
        <line x1="710" y1="16" x2="1200" y2="16" stroke="currentColor" strokeWidth="1" opacity="0.2" />
      </svg>
    </div>
  );
}

export function ArrowRightSVG({ className = '' }) {
  return (
    <svg className={className} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}
