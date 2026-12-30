// Crisp, single-stroke (1.5px) editorial SVG icons and dividers matching the portfolio palette.

export function SectionDividerSVG() {
  return (
    <div className="editorial-divider-wrap" aria-hidden="true">
      <svg viewBox="0 0 1200 24" className="editorial-divider-svg" preserveAspectRatio="xMidYMid meet">
        <line x1="0" y1="12" x2="540" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.22" />
        <line x1="660" y1="12" x2="1200" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.22" />
        <circle cx="556" cy="12" r="2.5" fill="none" stroke="var(--dev-accent, #E9C46A)" strokeWidth="1.2" opacity="0.65" />
        <line x1="564" y1="12" x2="588" y2="12" stroke="var(--dev-accent, #E9C46A)" strokeWidth="1" opacity="0.45" />
        <polygon points="600,5 607,12 600,19 593,12" fill="none" stroke="var(--dev-accent, #E9C46A)" strokeWidth="1.25" opacity="0.85" />
        <circle cx="600" cy="12" r="1.5" fill="var(--dev-accent, #E9C46A)" />
        <line x1="612" y1="12" x2="636" y2="12" stroke="var(--dev-accent, #E9C46A)" strokeWidth="1" opacity="0.45" />
        <circle cx="644" cy="12" r="2.5" fill="none" stroke="var(--dev-accent, #E9C46A)" strokeWidth="1.2" opacity="0.65" />
      </svg>
    </div>
  );
}

export function ServerIcon({ className = '' }) {
  return (
    <svg className={`ed-icon ${className}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="6" rx="1.5" />
      <rect x="3" y="14" width="18" height="6" rx="1.5" />
      <circle cx="7" cy="7" r="0.8" fill="currentColor" />
      <circle cx="7" cy="17" r="0.8" fill="currentColor" />
      <line x1="11" y1="7" x2="17" y2="7" />
      <line x1="11" y1="17" x2="17" y2="17" />
    </svg>
  );
}

export function ShieldIcon({ className = '' }) {
  return (
    <svg className={`ed-icon ${className}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.8-3 8.6-7 10-4-1.4-7-5.2-7-10V6l7-3z" />
      <path d="M9.5 12l1.8 1.8 3.5-3.8" />
    </svg>
  );
}

export function WifiWaveIcon({ className = '' }) {
  return (
    <svg className={`ed-icon ${className}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 9.5a15 15 0 0 1 19 0" />
      <path d="M6 13a10 10 0 0 1 12 0" />
      <path d="M9.5 16.5a5 5 0 0 1 5 0" />
      <circle cx="12" cy="19.5" r="1" fill="currentColor" />
    </svg>
  );
}

export function TerminalGlyphIcon({ className = '' }) {
  return (
    <svg className={`ed-icon ${className}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="5 8 10 12 5 16" />
      <line x1="12" y1="16" x2="19" y2="16" />
    </svg>
  );
}

export function CodeGlyphIcon({ className = '' }) {
  return (
    <svg className={`ed-icon ${className}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="8 7 3 12 8 17" />
      <polyline points="16 7 21 12 16 17" />
      <line x1="13.5" y1="5" x2="10.5" y2="19" />
    </svg>
  );
}

export function VerifiedSealSVG({ className = '' }) {
  return (
    <svg className={`ed-icon ${className}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.5l2.6 2 3.3-.2 1.2 3.1 2.7 1.9-.9 3.2.9 3.2-2.7 1.9-1.2 3.1-3.3-.2-2.6 2-2.6-2-3.3.2-1.2-3.1-2.7-1.9.9-3.2-.9-3.2 2.7-1.9 1.2-3.1 3.3.2z" />
      <path d="M8.8 12.2l2.1 2.1 4.4-4.5" />
    </svg>
  );
}

export function TrophyMarkSVG({ className = '' }) {
  return (
    <svg className={`ed-icon ${className}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
      <path d="M7 6H4v2a3 3 0 0 0 3 3" />
      <path d="M17 6h3v2a3 3 0 0 1-3 3" />
      <line x1="12" y1="14" x2="12" y2="18" />
      <line x1="8" y1="19.5" x2="16" y2="19.5" />
    </svg>
  );
}

export function CornerRegisterSVG() {
  return (
    <svg className="corner-register-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <line x1="0" y1="12" x2="24" y2="12" />
      <line x1="12" y1="0" x2="12" y2="24" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}
