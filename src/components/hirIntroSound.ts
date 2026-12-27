/**
 * Original HIR logo sting synthesized with Web Audio API.
 * No external audio assets, music tracks, or network requests.
 * Audio sources are scheduled for a hard 3.34-second maximum duration.
 */
export const HIR_INTRO_SOUND_DURATION = 3.46;

export type HIRIntroSoundHandle = {
  stop: () => void;
  setMuted: (muted: boolean) => void;
};

export async function playHIRIntroSound(): Promise<HIRIntroSoundHandle | null> {
  const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;

  let context: AudioContext;
  try {
    context = new AudioContextClass();
    await Promise.race([context.resume(), new Promise((resolve) => window.setTimeout(resolve, 350))]);
    if (context.state !== 'running') {
      await context.close();
      return null;
    }
  } catch {
    return null;
  }

  const start = context.currentTime + 0.005;
  const duration = HIR_INTRO_SOUND_DURATION;
  const master = context.createGain();
  const userGain = context.createGain();
  master.gain.setValueAtTime(0.0001, start);
  master.gain.exponentialRampToValueAtTime(0.72, start + 0.075);
  master.gain.setValueAtTime(0.72, start + duration - 0.28);
  master.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  userGain.gain.setValueAtTime(1, start);
  master.connect(userGain).connect(context.destination);

  const nodes: AudioScheduledSourceNode[] = [];

  // Deep cinematic bass foundation.
  const bass = context.createOscillator();
  const bassFilter = context.createBiquadFilter();
  const bassGain = context.createGain();
  bass.type = 'sine';
  bass.frequency.setValueAtTime(58, start);
  bass.frequency.exponentialRampToValueAtTime(34, start + 2.55);
  bassFilter.type = 'lowpass';
  bassFilter.frequency.setValueAtTime(125, start);
  bassFilter.frequency.exponentialRampToValueAtTime(68, start + 2.9);
  bassGain.gain.setValueAtTime(0.0001, start);
  bassGain.gain.exponentialRampToValueAtTime(0.48, start + 0.18);
  bassGain.gain.setValueAtTime(0.32, start + 2.55);
  bassGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  bass.connect(bassFilter).connect(bassGain).connect(master);
  bass.start(start);
  bass.stop(start + duration);
  nodes.push(bass);

  // Filtered noise creates a rising futuristic whoosh.
  const noiseLength = Math.ceil(context.sampleRate * 2.65);
  const noiseBuffer = context.createBuffer(1, noiseLength, context.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseLength; i++) {
    const fade = Math.sin(Math.PI * (i / noiseLength)) ** 1.4;
    noiseData[i] = (Math.random() * 2 - 1) * fade;
  }
  const noise = context.createBufferSource();
  const sweepFilter = context.createBiquadFilter();
  const sweepGain = context.createGain();
  noise.buffer = noiseBuffer;
  sweepFilter.type = 'bandpass';
  sweepFilter.Q.setValueAtTime(0.7, start);
  sweepFilter.frequency.setValueAtTime(260, start);
  sweepFilter.frequency.exponentialRampToValueAtTime(2450, start + 2.35);
  sweepGain.gain.setValueAtTime(0.0001, start);
  sweepGain.gain.linearRampToValueAtTime(0.2, start + 1.75);
  sweepGain.gain.exponentialRampToValueAtTime(0.0001, start + 2.65);
  noise.connect(sweepFilter).connect(sweepGain).connect(master);
  noise.start(start);
  noise.stop(start + 2.66);
  nodes.push(noise);

  // Inharmonic metallic strike and short resonant tail.
  [196, 293.7, 442, 659.3, 987.8].forEach((frequency, index) => {
    const tone = context.createOscillator();
    const toneGain = context.createGain();
    tone.type = index % 2 ? 'triangle' : 'sine';
    tone.frequency.setValueAtTime(frequency, start + 2.48);
    toneGain.gain.setValueAtTime(0.0001, start + 2.48);
    toneGain.gain.exponentialRampToValueAtTime(index === 0 ? 0.2 : 0.075, start + 2.495);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    tone.connect(toneGain).connect(master);
    tone.start(start + 2.48);
    tone.stop(start + duration);
    nodes.push(tone);
  });

  let stopped = false;
  return {
    setMuted: (muted: boolean) => {
      if (!stopped) userGain.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, 0.012);
    },
    stop: () => {
      if (stopped) return;
      stopped = true;
      const now = context.currentTime;
      try {
        userGain.gain.cancelScheduledValues(now);
        userGain.gain.setValueAtTime(userGain.gain.value, now);
        userGain.gain.linearRampToValueAtTime(0, now + 0.015);
        nodes.forEach((node) => {
          try { node.stop(now + 0.02); } catch { /* already stopped */ }
        });
        window.setTimeout(() => { void context.close().catch(() => undefined); }, 40);
      } catch {
        void context.close().catch(() => undefined);
      }
    }
  };
}
