import { useCallback, useEffect, useRef, useState } from 'react';
import HIRLogo from './HIRLogo';
import { playHIRIntroSound, type HIRIntroSoundHandle } from './hirIntroSound';

const INTRO_SEEN_KEY = 'hir-ultimate-intro-seen';

function shouldShowIntro() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try { return window.sessionStorage.getItem(INTRO_SEEN_KEY) !== '1'; }
  catch { return true; }
}

const codeLines = [
  'const buildExperience = async () => {',
  '  await initializeSystems();',
  '  const vision = createDigital();',
  '  return vision.transform();',
  '};',
  'import { React } from "react";',
  'function HIRPortfolio() {',
  '  return <Innovation />;',
  '}',
  'git commit -m "build the future"',
  'const precision = true;',
  'export default HIRPortfolio;',
];

export default function HIRIntro() {
  const [visible, setVisible] = useState(shouldShowIntro);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const soundHandle = useRef<HIRIntroSoundHandle | null>(null);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    soundHandle.current?.stop();
    soundHandle.current = null;
    try { window.sessionStorage.setItem(INTRO_SEEN_KEY, '1'); } catch { /* storage may be unavailable */ }
    document.documentElement.classList.remove('hir-intro-active');
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    finished.current = false;
    document.documentElement.classList.add('hir-intro-active');
    const timer = window.setTimeout(finish, 4200);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      soundHandle.current?.stop();
      soundHandle.current = null;
      document.documentElement.classList.remove('hir-intro-active');
    };
  }, [visible, finish]);

  const toggleSound = async () => {
    if (soundEnabled) {
      soundHandle.current?.stop();
      soundHandle.current = null;
      setSoundEnabled(false);
      return;
    }
    setSoundEnabled(true);
    try {
      const handle = await playHIRIntroSound();
      if (!handle || finished.current) {
        handle?.stop();
        setSoundEnabled(false);
        return;
      }
      soundHandle.current = handle;
    } catch {
      setSoundEnabled(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="hir-ultimate-overlay" role="dialog" aria-modal="true" aria-label="HIR brand introduction">
      <div className="hir-ultimate-code-scene" aria-hidden="true">
        <div className="hir-ultimate-code-panel hir-ultimate-code-panel--left">
          <span className="hir-ultimate-code-label">HIR / CORE SYSTEM</span>
          {codeLines.slice(0, 8).map((line, index) => <span className="hir-ultimate-code-line" key={index}>{line}</span>)}
        </div>
        <div className="hir-ultimate-code-panel hir-ultimate-code-panel--right">
          <span className="hir-ultimate-code-label">BUILD / DEPLOY</span>
          {codeLines.slice(4).map((line, index) => <span className="hir-ultimate-code-line" key={index}>{line}</span>)}
        </div>
        <div className="hir-ultimate-grid" />
        <div className="hir-ultimate-scanline" />
      </div>

      <div className="hir-ultimate-vignette" aria-hidden="true" />
      <div className="hir-ultimate-stage">
        <div className="hir-ultimate-orbits" aria-hidden="true">
          <span className="hir-ultimate-ring hir-ultimate-ring--outer" />
          <span className="hir-ultimate-ring hir-ultimate-ring--middle" />
          <span className="hir-ultimate-ring hir-ultimate-ring--inner" />
          <span className="hir-ultimate-orbit-dot hir-ultimate-orbit-dot--gold" />
          <span className="hir-ultimate-orbit-dot hir-ultimate-orbit-dot--cyan" />
        </div>

        <div className="hir-ultimate-logo-wrap">
          <div className="hir-ultimate-logo-glow" />
          <HIRLogo variant="primary" animated={false} title="HIR — Haroon Ibn Rasheed" />
          <span className="hir-ultimate-logo-word">HIR</span>
        </div>

        <div className="hir-ultimate-rocket" aria-hidden="true">
          <svg viewBox="0 0 72 72" fill="none">
            <path d="M48 8C36 10 24 20 19 34L34 49C48 44 58 32 60 20L48 8Z" stroke="url(#hirRocketMetal)" strokeWidth="2.4" />
            <path d="M19 34L10 39L8 52L22 48L34 49" stroke="#63E9E5" strokeWidth="2" strokeLinejoin="round" />
            <path d="M34 49L30 63L43 60L48 49" stroke="#D6AE72" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="43" cy="25" r="5" stroke="#E9F7FF" strokeWidth="2" />
            <path d="M21 54C14 60 13 65 13 65M28 57C23 64 23 68 23 68" stroke="#63E9E5" strokeWidth="2" strokeLinecap="round" />
            <defs><linearGradient id="hirRocketMetal" x1="8" y1="8" x2="60" y2="60"><stop stopColor="#FFFDF5"/><stop offset=".55" stopColor="#8BEDE8"/><stop offset="1" stopColor="#D6AE72"/></linearGradient></defs>
          </svg>
        </div>

        <div className="hir-ultimate-brand">
          <p className="hir-ultimate-name">HAROON IBN RASHEED</p>
          <p className="hir-ultimate-role">FULL-STACK DEVELOPER</p>
          <p className="hir-ultimate-motto">PRECISION <i /> INNOVATION <i /> TECHNOLOGY</p>
        </div>
      </div>

      <div className="hir-ultimate-controls">
        <button className="hir-ultimate-sound" type="button" onClick={() => void toggleSound()} aria-pressed={soundEnabled}>
          <span className={soundEnabled ? 'hir-ultimate-sound-dot is-on' : 'hir-ultimate-sound-dot'} />
          SOUND {soundEnabled ? 'ON' : 'OFF'}
        </button>
        <button className="hir-ultimate-skip" type="button" onClick={finish}>SKIP INTRO <span>↗</span></button>
      </div>
      <span className="hir-ultimate-corner">HIR / DIGITAL IDENTITY <i>—</i> EST. 2026</span>
    </div>
  );
}
