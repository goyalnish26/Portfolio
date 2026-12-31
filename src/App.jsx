import { useState, useEffect, useRef, useCallback } from 'react';
import { inject, track } from '@vercel/analytics';

// Import CSS Stylesheets
import './styles/global.css';
import './styles/Entry.css';
import './styles/DevMode.css';
import './styles/HackerMode.css';

// Import Custom Hooks
import { useCustomCursor } from './hooks/useCustomCursor';

// Import Components
import CustomCursor from './components/common/CustomCursor';
import GlitchTransition from './components/common/GlitchTransition';
import EntryScreen from './components/entry/EntryScreen';
import DevMode from './components/dev/DevMode';
import HackerTerminal from './components/hacker/HackerTerminal';

import {
  initBloodPortfolio,
  isBloodReady,
  getBloodWasmSizeBytes,
  bloodShell,
  bloodTabShell,
  bloodCheckMaskon,
  bloodData
} from './wasm/bloodPortfolio';

import { TerminalGlyphIcon, CodeGlyphIcon } from './components/dev/EditorialSVGs';

// Import Constants & Utilities
import {
  CONTACT_TEXT_JSX,
  getGreetingOutput
} from './config/portfolioData';

const TerminalText = ({ children }) => (
  <pre className="terminal-output-text">{children}</pre>
);

function safeGetStorage(storage, key, fallback = null) {
  try {
    const val = storage?.getItem(key);
    return val !== null && val !== undefined ? val : fallback;
  } catch {
    return fallback;
  }
}

function safeSetStorage(storage, key, value) {
  try {
    storage?.setItem(key, value);
  } catch {
    // Ignore storage access errors in restricted/private contexts
  }
}

function formatWasmGreeting() {
  if (!isBloodReady()) return getGreetingOutput();
  const nameArt = bloodData('greeting_name');
  const figureArt = bloodData('greeting_figure');
  if (!nameArt || !figureArt) return getGreetingOutput();
  return (
    <div className="terminal-system-greeting">
      <div className="terminal-hero-row">
        <div className="terminal-hero-left">
          <pre className="terminal-ascii-art">{nameArt}</pre>
          <div className="terminal-welcome-msg" style={{ marginTop: '1rem' }}>Welcome back.</div>
          <div className="terminal-welcome-sub" style={{ fontStyle: 'italic', margin: '0.4rem 0', color: 'var(--hacker-secondary)' }}>
            building systems by day<br />
            breaking them by night
          </div>
          <div className="terminal-welcome-sub">Type &apos;help&apos; to begin · Powered by Blood WASM (&apos;blood&apos; for info).</div>
        </div>
        <div className="terminal-hero-right">
          <pre className="terminal-ascii-figure">{figureArt}</pre>
        </div>
      </div>
    </div>
  );
}

function formatProjectOutput(targetProj, fallbackText) {
  if (targetProj === 'aegisguard') {
    return (
      <pre className="terminal-output-text">
        {`AegisGuard — Real-time Security Monitoring Platform\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nReal-time log monitoring tailing auth.log and\nweb_access.log streams. Detects:\n\n  • SSH Brute Force (5+ failed attempts per 60s window)\n  • SQL Injection patterns\n  • Cross-Site Scripting (XSS) vectors\n  • Path Traversal attempts\n  • Sensitive directory discovery\n\nCustom regex rules engine. Zero dependencies.\nLive attack simulator sandbox for testing.\nDiscord webhook alerts for High + Critical severity events.\n\nStack: Python · FastAPI · SQLite · JavaScript\n\nRepository: `}<a href="https://github.com/goyalnish26/AegisGuard" target="_blank" rel="noopener noreferrer" className="terminal-link">github.com/goyalnish26/AegisGuard</a>{`\nLive Demo: `}<a href="https://goyalnish26.github.io/AegisGuard" target="_blank" rel="noopener noreferrer" className="terminal-link">goyalnish26.github.io/AegisGuard</a>
      </pre>
    );
  }
  if (targetProj === 'intelscope' || targetProj === 'intelscope-pulse') {
    return (
      <pre className="terminal-output-text">
        {`IntelScope-Pulse — CVE Threat Intelligence Dashboard\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nLive threat intelligence dashboard pulling CVE data\nfrom the NVD API. Features:\n\n  • Dynamic 90-day rolling window queries\n  • Real-time severity breakdown charts\n  • Persistent CVE watchlist\n  • Actionable threat classification\n\nBuilt for analysts who want signal, not noise.\n\nStack: React · NVD API · Chart.js\n\nRepository: `}<a href="https://github.com/goyalnish26/IntelScope-Pulse" target="_blank" rel="noopener noreferrer" className="terminal-link">github.com/goyalnish26/IntelScope-Pulse</a>
      </pre>
    );
  }
  if (targetProj === 'writeblog') {
    return (
      <pre className="terminal-output-text">
        {`WriteBlog — Full-Stack Blogging Platform\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nPolished Flask blogging application with:\n\n  • Role-based authentication (reader/author/admin)\n  • Markdown editor with live preview\n  • Nested comments system\n  • Likes and bookmarks\n  • Image uploads\n  • Admin analytics dashboard\n  • Rate-limited auth routes\n  • Full Docker + CI/CD pipeline\n\nStack: Python · Flask · SQLAlchemy · Bootstrap 5 ·\n       Chart.js · Docker · GitHub Actions\n\nRepository: `}<a href="https://github.com/goyalnish26/writeblog" target="_blank" rel="noopener noreferrer" className="terminal-link">github.com/goyalnish26/writeblog</a>
      </pre>
    );
  }
  return <TerminalText>{fallbackText}</TerminalText>;
}

function App() {
  const [mode, setMode] = useState('entry'); // 'entry', 'dev', 'hacker'
  const [transitioning, setTransitioning] = useState(false);
  const [entryExpandingSide, setEntryExpandingSide] = useState(null); // 'dev' or 'hacker'
  const [curtainPhase, setCurtainPhase] = useState(null); // null | 'enter' | 'exit'

  // Developer Menu state
  const [menuOpen, setMenuOpen] = useState(false);

  // Hacker Mode state variables & refs
  const [hackerState, setHackerState] = useState('terminal'); // starts directly in terminal
  const [hackerInput, setHackerInput] = useState('');
  const [hackerHistory, setHackerHistory] = useState([
    { command: null, output: getGreetingOutput() }
  ]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [cursorPos, setCursorPos] = useState(0);
  const [isGlitching, setIsGlitching] = useState(false);
  const [hackerTheme, setHackerTheme] = useState(() => {
    return safeGetStorage(typeof window !== 'undefined' ? window.localStorage : null, 'hackerModeTheme', 'dark');
  });
  const [canonRejectedActive, setCanonRejectedActive] = useState(false);
  const [exitingTerminal, setExitingTerminal] = useState(false);
  const [tabSuggestions, setTabSuggestions] = useState([]);
  const [unmaskProtocolState, setUnmaskProtocolState] = useState(null); // null, 'exit', 'sync', 'off'
  const [bloodStatus, setBloodStatus] = useState('BLOOD WASM LOADING...');
  const [shellCwd, setShellCwd] = useState('/home/nishchal');
  const [shellPrevCwd, setShellPrevCwd] = useState('/home/nishchal');
  const [shellIsRoot, setShellIsRoot] = useState(false);
  const [shellPrompt, setShellPrompt] = useState('nishchal@canon-breaker:~$ ');

  const terminalInputRef = useRef(null);
  const terminalHistoryRef = useRef(null);
  const isMaskProtocolRunning = useRef(false);
  const isUnmaskProtocolRunning = useRef(false);

  // Navbar blur background state
  const [scrolled, setScrolled] = useState(false);

  // Custom cursor hook
  const { cursorDotRef, cursorRingRef, isTouchDevice } = useCustomCursor();

  // === DEV MODE EASTER EGG STATES ===
  const [spiderWebTooltip, setSpiderWebTooltip] = useState(false);
  const [maskProtocolState, setMaskProtocolState] = useState(null); // null, 'init', 'sync', 'ready'
  const [bikeRides, setBikeRides] = useState([]);
  const [devPostCreditsState, setDevPostCreditsState] = useState(null); // null, 'wait', 'rejected', 'loading', 'cursor'
  const [spiderSenseNear, setSpiderSenseNear] = useState(false);
  const [devNightMode, setDevNightMode] = useState(() => {
    const saved = safeGetStorage(typeof window !== 'undefined' ? window.localStorage : null, 'devModeNightMode', null);
    return saved !== null ? saved === 'true' : true;
  });
  const devPostCreditsSentinelRef = useRef(null);

  const toggleDevNightMode = () => {
    setDevNightMode(prev => {
      const next = !prev;
      safeSetStorage(window.localStorage, 'devModeNightMode', String(next));
      return next;
    });
  };

  // Cinematic expand + curtain transition (zero wrapper transform around DevMode so fixed/sticky/ScrollTrigger stay 100% accurate!)
  const entryTransition = useCallback((targetMode) => {
    if (entryExpandingSide) return;
    setEntryExpandingSide(targetMode);
    setCurtainPhase('enter');
    track('Entry Choice Selected', { selection: targetMode });

    // Mount target mode underneath the opaque curtain (no wrapper transform!)
    setTimeout(() => {
      setMode(targetMode);
      if (targetMode === 'hacker') {
        setHackerState('terminal');
        setHackerInput('');
        setCursorPos(0);
        setHistoryIndex(-1);
        setHackerHistory([{ command: null, output: formatWasmGreeting(), prompt: 'nishchal@canon-breaker:~$ ' }]);
        setTabSuggestions([]);
        setCanonRejectedActive(false);
        setExitingTerminal(false);
        setShellCwd('/home/nishchal');
        setShellPrevCwd('/home/nishchal');
        setShellIsRoot(false);
        setShellPrompt('nishchal@canon-breaker:~$ ');
      }
      // Wait 2 frames so DevMode / ScrollTrigger measure cleanly underneath, then smoothly lift curtain
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setCurtainPhase('exit');
          setTimeout(() => {
            setEntryExpandingSide(null);
            setCurtainPhase(null);
          }, 620);
        });
      });
    }, 520);
  }, [entryExpandingSide]);

  // Canon Shift glitch transition — ONLY for switching between dev <-> hacker
  const triggerTransition = useCallback((targetMode) => {
    if (transitioning) return;
    setTransitioning(true);
    track('Transition Started', { to: targetMode });

    // Switch underlying content at the visual peak (400ms)
    setTimeout(() => {
      setMode(targetMode);
      if (targetMode === 'hacker') {
        setHackerState('terminal');
        setHackerInput('');
        setCursorPos(0);
        setHistoryIndex(-1);
        setHackerHistory([{ command: null, output: formatWasmGreeting(), prompt: 'nishchal@canon-breaker:~$ ' }]);
        setTabSuggestions([]);
        setCanonRejectedActive(false);
        setExitingTerminal(false);
        setShellCwd('/home/nishchal');
        setShellPrevCwd('/home/nishchal');
        setShellIsRoot(false);
        setShellPrompt('nishchal@canon-breaker:~$ ');
      } else if (targetMode === 'dev') {
        isMaskProtocolRunning.current = false;
        isUnmaskProtocolRunning.current = false;
      }
    }, 400);

    // Complete transition (800ms)
    setTimeout(() => {
      setTransitioning(false);
    }, 800);
  }, [transitioning]);

  const triggerMaskProtocol = useCallback(() => {
    if (isMaskProtocolRunning.current) return;
    isMaskProtocolRunning.current = true;
    setMaskProtocolState('init');
    track('Mask Protocol Started');

    setTimeout(() => {
      setMaskProtocolState('sync');
    }, 1000);
    setTimeout(() => {
      setMaskProtocolState('ready');
    }, 2000);
    setTimeout(() => {
      triggerTransition('hacker');
      setTimeout(() => {
        setMaskProtocolState(null);
        isMaskProtocolRunning.current = false;
      }, 1000);
    }, 2600);
  }, [triggerTransition]);

  const triggerUnmaskProtocol = useCallback(() => {
    if (isUnmaskProtocolRunning.current) return;
    isUnmaskProtocolRunning.current = true;
    setUnmaskProtocolState('exit');
    track('Unmask Protocol Started');

    setTimeout(() => setUnmaskProtocolState('sync'), 800);
    setTimeout(() => setUnmaskProtocolState('off'), 1600);
    setTimeout(() => {
      triggerTransition('dev');
      setTimeout(() => {
        setUnmaskProtocolState(null);
        isUnmaskProtocolRunning.current = false;
      }, 1000);
    }, 2200);
  }, [triggerTransition]);

  const triggerBikeRide = () => {
    const newRide = { id: Date.now() + Math.random() };
    setBikeRides(prev => [...prev.slice(-2), newRide]);
    track('Bike Ride Triggered');
  };

  // Dev mode keydown buffer for "maskon"
  const devKeyBuffer = useRef('');
  useEffect(() => {
    if (mode !== 'dev') return;
    const handleDevKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target?.isContentEditable || e.target?.closest?.('input, textarea, select')) return;
      if (e.key.length === 1) {
        devKeyBuffer.current = (devKeyBuffer.current + e.key.toLowerCase()).slice(-10);
        if (devKeyBuffer.current.endsWith('maskon') || (isBloodReady() && bloodCheckMaskon(devKeyBuffer.current))) {
          triggerMaskProtocol();
          devKeyBuffer.current = '';
        }
      }
    };
    window.addEventListener('keydown', handleDevKeyDown);
    return () => window.removeEventListener('keydown', handleDevKeyDown);
  }, [mode, triggerMaskProtocol]);

  // Dev post-credits observer with 4s delay and state transitions
  const isSentinelIntersecting = useRef(false);
  const postCreditsTimer = useRef(null);

  useEffect(() => {
    if (mode !== 'dev' || !devPostCreditsSentinelRef.current) return;
    if (safeGetStorage(window.sessionStorage, 'devPostCreditsSeen', null)) return;

    const observer = new IntersectionObserver(([entry]) => {
      isSentinelIntersecting.current = entry.isIntersecting;

      if (entry.isIntersecting) {
        if (postCreditsTimer.current) clearTimeout(postCreditsTimer.current);

        postCreditsTimer.current = setTimeout(() => {
          if (isSentinelIntersecting.current) {
            safeSetStorage(window.sessionStorage, 'devPostCreditsSeen', 'true');
            setDevPostCreditsState('wait');
            track('Dev Post Credits Triggered');

            setTimeout(() => {
              setDevPostCreditsState('rejected');
            }, 2000);

            setTimeout(() => {
              setDevPostCreditsState('loading');
            }, 3500);

            setTimeout(() => {
              setDevPostCreditsState('cursor');
            }, 4500);
          }
        }, 4000);
      } else {
        if (postCreditsTimer.current) {
          clearTimeout(postCreditsTimer.current);
          postCreditsTimer.current = null;
        }
      }
    }, { threshold: 0.1 });

    observer.observe(devPostCreditsSentinelRef.current);
    return () => {
      observer.disconnect();
      if (postCreditsTimer.current) clearTimeout(postCreditsTimer.current);
    };
  }, [mode]);

  // Initialize Vercel Analytics + Blood WASM Core
  useEffect(() => {
    inject();
    initBloodPortfolio()
      .then(() => {
        const kb = (getBloodWasmSizeBytes() / 1024).toFixed(1);
        setBloodStatus(`BLOOD v0.0.28 · WASM (${kb} KB)`);
      })
      .catch((err) => {
        console.error('Blood WASM init failed:', err);
        setBloodStatus('BLOOD WASM ERROR');
      });
  }, []);

  // Sync Titles and Meta Tags dynamically for SEO
  useEffect(() => {
    if (mode === 'dev') {
      document.title = "Nishchal Goyal | Backend Developer";
      document.querySelector('meta[name="description"]')?.setAttribute("content", "Nishchal Goyal - Final-year ECE student at SKIT Jaipur. Backend developer building production systems with Python, FastAPI, Flask, and Odoo ERP.");
    } else if (mode === 'hacker') {
      document.title = "nishchal@canon-breaker:~$";
      document.querySelector('meta[name="description"]')?.setAttribute("content", "Nishchal OS v2.1.0. Offensive security research environment. CVE tracking, Bandit, TryHackMe, and SIEM modules.");
    } else {
      document.title = "Nishchal Goyal | Developer & Offensive Security Learner";
      document.querySelector('meta[name="description"]')?.setAttribute("content", "Nishchal Goyal - Final-year ECE student at SKIT Jaipur. Dual-identity portfolio featuring a warm magazine developer log and a retro phosphor terminal security learning environment.");
    }
  }, [mode]);

  // Keyboard input for selection
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      const key = e.key.toLowerCase();

      // Mode entry choice — smooth expand (no glitch)
      if (mode === 'entry' && !entryExpandingSide) {
        if (key === 'd') {
          entryTransition('dev');
        } else if (key === 'h') {
          entryTransition('hacker');
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [mode, entryExpandingSide, entryTransition]);

  // Navbar scroll tracking
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Performance-Optimized Spider-Sense Proximity Detection Cache
  const triggerRects = useRef([]);

  const updateTriggerRects = useCallback(() => {
    if (mode !== 'dev') {
      triggerRects.current = [];
      return;
    }
    const elements = document.querySelectorAll('.spider-sense-trigger');
    const rects = [];
    elements.forEach(el => {
      const rect = el.getBoundingClientRect();
      rects.push({
        left: rect.left + window.scrollX,
        top: rect.top + window.scrollY,
        right: rect.right + window.scrollX,
        bottom: rect.bottom + window.scrollY
      });
    });
    triggerRects.current = rects;
  }, [mode]);

  // Update layout bounding cache on load and resize (no scroll listener to prevent layout thrashing and thread freezes)
  useEffect(() => {
    if (mode === 'dev') {
      const timer = setTimeout(updateTriggerRects, 300);
      window.addEventListener('resize', updateTriggerRects);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('resize', updateTriggerRects);
      };
    }
  }, [mode, updateTriggerRects]);

  // Proximity handler using cached offsets (squared distance + edge-triggered state)
  const spiderSenseRef = useRef(false);
  useEffect(() => {
    if (isTouchDevice || mode !== 'dev') {
      if (spiderSenseRef.current) {
        spiderSenseRef.current = false;
        setSpiderSenseNear(false);
      }
      return;
    }

    const onMouseMove = (e) => {
      const rects = triggerRects.current;
      let near = false;

      if (rects.length > 0) {
        const mousePageX = e.clientX + window.scrollX;
        const mousePageY = e.clientY + window.scrollY;
        const radius = window.innerWidth < 768 ? 60 : 40;
        const radiusSq = radius * radius;

        for (let i = 0; i < rects.length; i++) {
          const rect = rects[i];
          const dx = Math.max(rect.left - mousePageX, 0, mousePageX - rect.right);
          const dy = Math.max(rect.top - mousePageY, 0, mousePageY - rect.bottom);
          if (dx * dx + dy * dy < radiusSq) {
            near = true;
            break;
          }
        }
      }

      if (near !== spiderSenseRef.current) {
        spiderSenseRef.current = near;
        setSpiderSenseNear(near);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [mode, isTouchDevice]);

  // Scroll terminal history to bottom
  useEffect(() => {
    if (mode === 'hacker' && hackerState === 'terminal' && terminalHistoryRef.current) {
      terminalHistoryRef.current.scrollTop = terminalHistoryRef.current.scrollHeight;
    }
  }, [hackerHistory, hackerState, mode]);

  // Focus terminal input
  useEffect(() => {
    if (mode === 'hacker' && hackerState === 'terminal') {
      terminalInputRef.current?.focus();
    }
  }, [mode, hackerState]);

  // Handle terminal command execution (full bash VFS powered by Blood WASM)
  const handleTerminalKeyDown = (e) => {
    // Smart Tab autocomplete (commands AND file/dir paths via Blood WASM)
    if (e.key === 'Tab') {
      e.preventDefault();
      if (!hackerInput || !isBloodReady()) return;

      const matches = bloodTabShell(shellCwd, hackerInput, shellIsRoot);
      if (matches.length === 1) {
        setHackerInput(matches[0]);
        setCursorPos(matches[0].length);
        setTabSuggestions([]);
      } else if (matches.length > 1) {
        setTabSuggestions(matches);
      }
      return;
    }
    // Clear suggestions on any other key
    if (tabSuggestions.length > 0 && e.key !== 'Shift') {
      setTabSuggestions([]);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const historyCmds = hackerHistory
        .map(h => h.command)
        .filter(cmd => cmd !== null && cmd !== undefined && cmd.trim() !== '');
      if (historyCmds.length > 0) {
        let newIndex = historyIndex;
        if (historyIndex === -1) {
          newIndex = historyCmds.length - 1;
        } else if (historyIndex > 0) {
          newIndex = historyIndex - 1;
        }
        setHistoryIndex(newIndex);
        setHackerInput(historyCmds[newIndex]);
        setCursorPos(historyCmds[newIndex].length);
      }
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const historyCmds = hackerHistory
        .map(h => h.command)
        .filter(cmd => cmd !== null && cmd !== undefined && cmd.trim() !== '');
      if (historyCmds.length > 0 && historyIndex !== -1) {
        if (historyIndex < historyCmds.length - 1) {
          const newIndex = historyIndex + 1;
          setHistoryIndex(newIndex);
          setHackerInput(historyCmds[newIndex]);
          setCursorPos(historyCmds[newIndex].length);
        } else {
          setHistoryIndex(-1);
          setHackerInput('');
          setCursorPos(0);
        }
      }
    }
    if (e.key === 'Enter') {
      const rawCmd = hackerInput;
      const usedPrompt = shellPrompt;
      setHackerInput('');
      setCursorPos(0);
      setHistoryIndex(-1);

      if (!isBloodReady()) {
        setHackerHistory(prev => [
          ...prev,
          { command: rawCmd, prompt: usedPrompt, output: <TerminalText>Blood WASM runtime is still loading...</TerminalText> }
        ]);
        return;
      }

      const seed = Math.floor(Math.random() * 100000);
      const res = bloodShell(rawCmd, shellCwd, shellPrevCwd, shellIsRoot, seed);

      if (res.cwd) setShellCwd(res.cwd);
      if (res.prevCwd) setShellPrevCwd(res.prevCwd);
      if (typeof res.isRoot === 'boolean') setShellIsRoot(res.isRoot);
      if (res.prompt) setShellPrompt(res.prompt);

      if (res.action === 'empty') {
        setHackerHistory(prev => [...prev, { command: '', prompt: usedPrompt, output: null }]);
        return;
      }

      track('Terminal Command Executed', { command: res.command, raw: rawCmd.trim() });

      let output = null;
      switch (res.action) {
        case 'clear':
          setHackerHistory([]);
          return;
        case 'maskoff':
          triggerUnmaskProtocol();
          return;
        case 'glitch':
          setIsGlitching(true);
          setTimeout(() => setIsGlitching(false), 250);
          output = null;
          break;
        case 'hero':
          output = formatWasmGreeting();
          break;
        case 'contact':
          output = <CONTACT_TEXT_JSX />;
          break;
        case 'project':
          output = formatProjectOutput(res.value, res.output);
          break;
        case 'history': {
          const histLines = hackerHistory
            .map(h => h.command)
            .filter(c => c !== null && c !== undefined && c.trim() !== '')
            .map((c, idx) => `${String(idx + 1).padStart(4, ' ')}  ${c}`)
            .join('\n');
          output = <TerminalText>{histLines || '  (no commands yet)'}</TerminalText>;
          break;
        }
        case 'date':
          output = <TerminalText>{new Date().toString()}</TerminalText>;
          break;
        case 'theme':
          setHackerTheme(res.value);
          safeSetStorage(window.localStorage, 'hackerModeTheme', res.value);
          output = <TerminalText>{res.output}</TerminalText>;
          track('Hacker Theme Switched', { theme: res.value });
          break;
        default:
          output = res.output ? <TerminalText>{res.output}</TerminalText> : null;
      }

      setHackerHistory(prev => [...prev, { command: rawCmd, prompt: usedPrompt, output }]);
    }
  };

  return (
    <div className={`root-wrapper-theme ${mode}-mode-active ${mode === 'dev' && devNightMode ? 'night-mode' : ''}`}>
      {/* Custom Cursor System */}
      <CustomCursor
        cursorDotRef={cursorDotRef}
        cursorRingRef={cursorRingRef}
        mode={mode}
        isTouchDevice={isTouchDevice}
        spiderSenseNear={spiderSenseNear}
      />

      {/* Glitch Transition */}
      <GlitchTransition transitioning={transitioning} />

      {/* Floating Toggle Button */}
      {mode !== 'entry' && (
        <button
          className={`mode-toggle-button ${mode === 'dev' ? 'dev-toggle' : 'hacker-toggle'}`}
          aria-label={mode === 'dev' ? 'Switch to terminal mode' : 'Switch to developer mode'}
          onClick={() => {
            if (mode === 'dev') {
              triggerMaskProtocol();
            } else {
              triggerUnmaskProtocol();
            }
          }}
        >
          <span className="mode-toggle-inner">
            {mode === 'dev' ? (
              <>
                <TerminalGlyphIcon className="mode-toggle-icon" />
                <span>Terminal</span>
              </>
            ) : (
              <>
                <CodeGlyphIcon className="mode-toggle-icon" />
                <span>Dev</span>
              </>
            )}
          </span>
        </button>
      )}

      {/* Screen 1: Entry Screen */}
      {mode === 'entry' && (
        <EntryScreen
          entryExpandingSide={entryExpandingSide}
          entryTransition={entryTransition}
        />
      )}

      {/* Standalone reveal curtain — never wraps DevMode so fixed/sticky/ScrollTrigger never shift */}
      {curtainPhase && entryExpandingSide && (
        <div
          className={`entry-reveal-curtain ${entryExpandingSide === 'dev' ? 'curtain-dev' : 'curtain-pentest'} ${curtainPhase === 'exit' ? 'curtain-exit' : ''}`}
          aria-hidden="true"
        >
          <div className="curtain-mark">
            {entryExpandingSide === 'dev' ? (
              <svg className="curtain-emblem" width="76" height="76" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                <circle className="curtain-ring" cx="40" cy="40" r="34" stroke="#E9C46A" strokeWidth="1.2" strokeDasharray="6 6" />
                <polygon className="curtain-diamond" points="40,14 66,40 40,66 14,40" stroke="#FDF5C0" strokeWidth="1.2" strokeOpacity="0.65" />
                <polyline points="32,33 25,40 32,47" stroke="#E9C46A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="48,33 55,40 48,47" stroke="#E9C46A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="43" y1="30" x2="37" y2="50" stroke="#FDF5C0" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            ) : (
              <span className="curtain-glyph">&gt;_</span>
            )}
            <span className="curtain-label">
              {entryExpandingSide === 'dev' ? 'Assembling workspace' : 'Initializing Earth-26 shell'}
            </span>
          </div>
        </div>
      )}

      {/* Screen 2: Developer Mode */}
      {mode === 'dev' && (
        <DevMode
          scrolled={scrolled}
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          spiderWebTooltip={spiderWebTooltip}
          setSpiderWebTooltip={setSpiderWebTooltip}
          devPostCreditsState={devPostCreditsState}
          devPostCreditsSentinelRef={devPostCreditsSentinelRef}
          triggerBikeRide={triggerBikeRide}
          devNightMode={devNightMode}
          toggleDevNightMode={toggleDevNightMode}
        />
      )}

      {/* Screen 3: Penetration Tester Mode */}
      {mode === 'hacker' && (
        <HackerTerminal
          hackerTheme={hackerTheme}
          isGlitching={isGlitching}
          terminalHistoryRef={terminalHistoryRef}
          hackerHistory={hackerHistory}
          exitingTerminal={exitingTerminal}
          hackerInput={hackerInput}
          setHackerInput={setHackerInput}
          cursorPos={cursorPos}
          setCursorPos={setCursorPos}
          tabSuggestions={tabSuggestions}
          setTabSuggestions={setTabSuggestions}
          terminalInputRef={terminalInputRef}
          handleTerminalKeyDown={handleTerminalKeyDown}
          bloodStatus={bloodStatus}
          shellPrompt={shellPrompt}
          shellIsRoot={shellIsRoot}
        />
      )}

      {/* Mask Protocol Phased Overlay */}
      {maskProtocolState !== null && (
        <div className="mask-protocol-overlay">
          <div className="mask-protocol-content">
            {maskProtocolState === 'init' && (
              <div className="mask-phase-text">Initializing Mask Protocol...</div>
            )}
            {maskProtocolState === 'sync' && (
              <div className="mask-phase-text">Synchronizing dimensions...</div>
            )}
            {maskProtocolState === 'ready' && (
              <div className="mask-phase-text">Mask on.</div>
            )}
          </div>
        </div>
      )}

      {/* Unmask Protocol Overlay */}
      {unmaskProtocolState !== null && (
        <div className="unmask-protocol-overlay">
          <div className="unmask-protocol-content">
            {unmaskProtocolState === 'exit' && (
              <div className="unmask-phase-text">Exiting Terminal Session...</div>
            )}
            {unmaskProtocolState === 'sync' && (
              <div className="unmask-phase-text">Synchronizing Dimensions...</div>
            )}
            {unmaskProtocolState === 'off' && (
              <div className="unmask-phase-text">Mask Off.</div>
            )}
          </div>
        </div>
      )}

      {/* Dynamic motorcycle runs */}
      {bikeRides.map(ride => (
        <div
          key={ride.id}
          className="cb350-bike"
          style={{ animationDuration: window.innerWidth < 768 ? '1.8s' : '2.5s' }}
          onAnimationEnd={() => {
            setBikeRides(prev => prev.filter(b => b.id !== ride.id));
          }}
        >
          🏍️
        </div>
      ))}

      {/* Canon Rejected Ending Noir Overlay */}
      {canonRejectedActive && (
        <div className="canon-rejected-overlay" onClick={() => setCanonRejectedActive(false)}>
          <div className="aot-crack" />
          <div className="sv-panels-noir">
            <div className="sv-panel-noir sv-panel-noir-1">
              <div className="sv-halftone" />
              <div className="sv-panel-noir-title">ANOMALY DETECTED</div>
              <div className="sv-panel-noir-desc">Subject: Nishchal Goyal, ECE &apos;27. Diverging from the prescribed syllabus pathway.</div>
            </div>
            <div className="sv-panel-noir sv-panel-noir-2">
              <div className="sv-halftone" />
              <div className="sv-panel-noir-title">THE SHIFT</div>
              <div className="sv-panel-noir-desc">Writing high-performance API layers, structuring PostgreSQL queries, building log parsers in the dark.</div>
            </div>
            <div className="sv-panel-noir sv-panel-noir-3">
              <div className="sv-halftone" />
              <div className="sv-panel-noir-title">CANON BROKEN</div>
              <div className="sv-panel-noir-desc">Standard curriculum expectations rejected. Operating outside standard dimensions.</div>
            </div>
            <div className="sv-panel-noir sv-panel-noir-4">
              <div className="sv-halftone-multi" />
              <div className="sv-panel-noir-large-splash">REJECTED.</div>
              <div className="sv-panel-noir-splash-sub">NAH, I&apos;MMA DO MY OWN THING.</div>
              <div className="sv-panel-noir-splash-sig">— Nishchal Goyal, ECE &apos;27</div>
            </div>
          </div>
          <div className="sv-to-be-continued">
            <span className="sv-typewriter">// ending verified.</span>
            <span className="terminal-cursor" />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
