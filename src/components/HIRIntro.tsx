import { useCallback, useEffect, useRef, useState } from 'react';
import HIRLogo from './HIRLogo';

const INTRO_SEEN_KEY = 'hir-digital-ignition-seen';
const INTRO_DURATION = 4704;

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
  const [started, setStarted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const finished = useRef(false);
  const startedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const onAudioStartedRef = useRef<(() => void) | null>(null);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.removeEventListener('ended', finish);
      audioRef.current.src = '';
      audioRef.current = null;
    }
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // Storage can be unavailable in private browsing.
    }
    document.documentElement.classList.remove('hir-intro-active');
    setVisible(false);
  }, []);

  const beginIntro = useCallback(() => {
    if (finished.current || startedRef.current) return;
    startedRef.current = true;
    setStarted(true);
    // Reset the timer from the moment the visual intro actually begins.
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(finish, INTRO_DURATION);
  }, [finish]);

  const startIntro = useCallback(() => {
    if (finished.current || startedRef.current) return;
    // Start the visual timeline immediately; audio playback must never control
    // whether the intro can finish.
    beginIntro();
    const audio = audioRef.current;
    if (audio) {
      // Invoke play() directly from the user's gesture for browser autoplay policies.
      void audio.play().catch(() => undefined);
    }
  }, [beginIntro]);

  useEffect(() => {
    if (!visible) return;
    finished.current = false;
    startedRef.current = false;
    document.documentElement.classList.add('hir-intro-active');

    const audio = new Audio(import.meta.env.BASE_URL + 'audio/hir-logo-intro.mp3');
    audio.preload = 'auto';
    audio.volume = 0.88;
    audioRef.current = audio;

    onAudioStartedRef.current = beginIntro;
    audio.addEventListener('ended', finish);

    // Independent watchdog: even a blocked or stalled audio.play() promise
    // cannot leave the intro covering the website indefinitely.
    timerRef.current = window.setTimeout(finish, INTRO_DURATION + 1800);

    // Play automatically where allowed. If blocked, wait for a click/tap.
    // Once started, the visual timer runs independently of audio playback.
    void audio.play()
      .then(() => onAudioStartedRef.current?.())
      .catch(() => undefined);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish();
      else if (event.key === 'Enter' || event.key === ' ') startIntro();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      window.removeEventListener('keydown', onKeyDown);
      audio.removeEventListener('ended', finish);
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
      if (audioRef.current === audio) audioRef.current = null;
      onAudioStartedRef.current = null;
      document.documentElement.classList.remove('hir-intro-active');
    };
  }, [visible, finish, beginIntro, startIntro]);

  if (!visible) return null;

  return (
    <div
      className={`hir-ignition${started ? ' is-playing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="HIR cinematic introduction"
      onPointerDown={(event) => {
        if ((event.target as Element).closest('.hir-ignition-skip')) return;
        startIntro();
      }}
    >
      {!started ? (
        <div className="hir-ignition-waiting">
          <div className="hir-ignition-waiting-logo">
            <HIRLogo variant="primary" animated={false} title="HIR — Haroon Ibn Rasheed" />
          </div>
          <p className="hir-ignition-name">HAROON IBN RASHEED</p>
          <p className="hir-ignition-role">FULL-STACK DEVELOPER</p>
          <span>CLICK OR TAP ANYWHERE TO BEGIN</span>
        </div>
      ) : (
        <>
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
          <span className="hir-ignition-corner" aria-hidden="true">HIR / DIGITAL IGNITION — EST. 2026</span>
        </>
      )}

      <div className="hir-ignition-controls">
        <button className="hir-ignition-skip" type="button" onClick={finish}>
          SKIP INTRO <span aria-hidden="true">↗</span>
        </button>
      </div>
    </div>
  );
}
