import { useCallback, useEffect, useRef, useState } from 'react';
import HIRLogo from './HIRLogo';
import { playHIRIntroSound, type HIRIntroSoundHandle } from './hirIntroSound';

const INTRO_SEEN_KEY = 'hir-digital-ignition-seen';
const INTRO_DURATION = 4500;

function shouldShowIntro() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) !== '1';
  } catch {
    return true;
  }
}

const codeLines = [
  'const vision = initializeHIR();',
  'await systems.connect();',
  'const experience = buildFuture();',
  'return experience.launch();',
  'import { precision } from "hir-core";',
  'function createSomethingExtraordinary() {',
  '  return <DigitalExperience />;',
  '}',
  'const creativity = true;',
  'export default HIR;',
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
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // Storage can be unavailable in private browsing.
    }
    document.documentElement.classList.remove('hir-intro-active');
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    finished.current = false;
    document.documentElement.classList.add('hir-intro-active');

    const timer = window.setTimeout(finish, INTRO_DURATION);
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
    <div className="hir-ignition" role="dialog" aria-modal="true" aria-label="HIR cinematic introduction">
      <div className="hir-ignition-atmosphere" aria-hidden="true">
        <div className="hir-ignition-code hir-ignition-code--left">
          <span className="hir-ignition-code-label">HIR / CORE INITIALIZATION</span>
          {codeLines.slice(0, 6).map((line, index) => (
            <span className="hir-ignition-code-line" key={index}>{line}</span>
          ))}
        </div>
        <div className="hir-ignition-code hir-ignition-code--right">
          <span className="hir-ignition-code-label">SYSTEM / ONLINE</span>
          {codeLines.slice(4).map((line, index) => (
            <span className="hir-ignition-code-line" key={index}>{line}</span>
          ))}
        </div>
        <div className="hir-ignition-data-stream" />
        <div className="hir-ignition-particles" />
        <div className="hir-ignition-horizon" />
      </div>

      <div className="hir-ignition-stage">
        <div className="hir-ignition-energy-ring" aria-hidden="true">
          <span />
        </div>
        <div className="hir-ignition-logo">
          <div className="hir-ignition-logo-light" />
          <HIRLogo variant="primary" animated={false} title="HIR — Haroon Ibn Rasheed" />
        </div>
        <div className="hir-ignition-signature">
          <p className="hir-ignition-name">HAROON IBN RASHEED</p>
          <p className="hir-ignition-role">FULL-STACK DEVELOPER</p>
        </div>
      </div>

      <div className="hir-ignition-controls">
        <button
          className="hir-ignition-sound"
          type="button"
          onClick={() => void toggleSound()}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Turn intro sound off' : 'Turn intro sound on'}
        >
          <span className={soundEnabled ? 'hir-ignition-sound-dot is-on' : 'hir-ignition-sound-dot'} />
          SOUND {soundEnabled ? 'ON' : 'OFF'}
        </button>
        <button className="hir-ignition-skip" type="button" onClick={finish}>
          SKIP INTRO <span aria-hidden="true">↗</span>
        </button>
      </div>
      <span className="hir-ignition-corner" aria-hidden="true">HIR / DIGITAL IGNITION — EST. 2026</span>
    </div>
  );
}
