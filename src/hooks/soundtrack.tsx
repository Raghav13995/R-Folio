import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export type TrackId = 'gta' | 'vice' | 'heist';

export type SoundtrackTrack = {
  id: TrackId;
  name: string;
  stepMs: number;
  steps: {
    bass?: number;
    whistle?: number;
    glideFrom?: number;
    guitar?: number;
    drum?: 'kick' | 'snare' | 'hat';
    accent?: boolean;
  }[];
};

/**
 * 3 GTA-inspired Web Audio tracks defaulting to ON ("GTA San Groove"):
 * Track 1: West-Coast G-Funk synth bass + gliding high whistle lead + funk guitar stabs + 808 drums.
 * Track 2: 80s Vice-City synth-rock drive.
 * Track 3: High-tempo Heist overdrive electric guitar chase.
 */
export const TRACKS: SoundtrackTrack[] = [
  {
    id: 'gta',
    name: 'GTA Groove',
    stepMs: 158, // ~95 BPM 16th-note groove -> classic West-Coast / San Andreas pocket
    steps: [
      { bass: 98.0, whistle: 783.99, glideFrom: 587.33, drum: 'kick', accent: true }, // G2 + D5->G5 glide
      { drum: 'hat' },
      { guitar: 392.0, drum: 'hat' }, // Funk off-beat stab
      { bass: 98.0, drum: 'hat' },
      { bass: 116.54, whistle: 932.33, glideFrom: 783.99, drum: 'snare', accent: true }, // Bb2 + Bb5
      { drum: 'hat' },
      { guitar: 466.16, drum: 'hat' },
      { bass: 130.81, whistle: 1046.5, drum: 'hat' }, // C3 + C6
      { bass: 146.83, whistle: 932.33, glideFrom: 1046.5, drum: 'kick', accent: true }, // D3 + Bb5
      { drum: 'hat' },
      { guitar: 440.0, drum: 'kick' },
      { bass: 130.81, whistle: 783.99, drum: 'hat' }, // G5
      { bass: 116.54, whistle: 698.46, glideFrom: 783.99, drum: 'snare', accent: true }, // F5
      { drum: 'hat' },
      { guitar: 349.23, bass: 110.0, drum: 'hat' },
      { bass: 98.0, drum: 'hat' },
    ],
  },
  {
    id: 'vice',
    name: 'Vice Neon',
    stepMs: 150,
    steps: [
      { bass: 110.0, guitar: 220.0, drum: 'kick', accent: true },
      { guitar: 220.0, drum: 'hat' },
      { bass: 110.0, whistle: 659.25, drum: 'snare' },
      { guitar: 261.63, drum: 'hat' },
      { bass: 130.81, guitar: 329.63, drum: 'kick', accent: true },
      { guitar: 293.66, drum: 'hat' },
      { bass: 146.83, whistle: 783.99, drum: 'snare' },
      { guitar: 246.94, drum: 'hat' },
      { bass: 164.81, guitar: 329.63, drum: 'kick', accent: true },
      { guitar: 392.0, drum: 'hat' },
      { bass: 146.83, whistle: 880.0, drum: 'snare', accent: true },
      { guitar: 392.0, drum: 'hat' },
      { bass: 130.81, guitar: 329.63, drum: 'kick' },
      { guitar: 293.66, drum: 'hat' },
      { bass: 98.0, whistle: 659.25, drum: 'snare' },
      { guitar: 246.94, drum: 'hat' },
    ],
  },
  {
    id: 'heist',
    name: 'Heist Riff',
    stepMs: 165,
    steps: [
      { bass: 82.41, guitar: 164.81, drum: 'kick', accent: true },
      { guitar: 164.81, drum: 'hat' },
      { bass: 82.41, guitar: 196.0, drum: 'snare' },
      { guitar: 220.0, drum: 'hat' },
      { bass: 98.0, guitar: 246.94, drum: 'kick', accent: true },
      { guitar: 220.0, drum: 'hat' },
      { bass: 110.0, guitar: 196.0, drum: 'snare' },
      { guitar: 164.81, drum: 'hat' },
      { bass: 82.41, guitar: 164.81, drum: 'kick', accent: true },
      { guitar: 293.66, drum: 'hat' },
      { bass: 123.47, guitar: 329.63, drum: 'snare', accent: true },
      { guitar: 293.66, drum: 'hat' },
      { bass: 110.0, guitar: 246.94, drum: 'kick' },
      { guitar: 220.0, drum: 'hat' },
      { bass: 98.0, guitar: 196.0, drum: 'snare' },
      { guitar: 146.83, drum: 'hat' },
    ],
  },
];

type SoundtrackContextValue = {
  playing: boolean;
  mutedByUser: boolean;
  track: SoundtrackTrack;
  start: () => void;
  enterWithRiff: () => void;
  toggle: () => void;
  nextTrack: () => void;
  duck: (durationMs?: number) => void;
};

const SoundtrackContext = createContext<SoundtrackContextValue | null>(null);

const BASE_VOLUME = 0.36;
const DUCK_VOLUME = 0.06;

function makeOverdriveCurve(amount = 20) {
  const n = 512;
  const curve = new Float32Array(n);
  const deg = Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
  }
  return curve as Float32Array<ArrayBuffer>;
}

export function SoundtrackProvider({ children }: { children: ReactNode }) {
  // GTA music ON by default; unlocks silently on mount or first gesture
  const [playing, setPlaying] = useState(true);
  const [mutedByUser, setMutedByUser] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const driveBusRef = useRef<WaveShaperNode | null>(null);
  const noiseBufRef = useRef<AudioBuffer | null>(null);
  const loopTimerRef = useRef<number | null>(null);
  const duckTimerRef = useRef<number | null>(null);
  const stepIdxRef = useRef(0);

  const track = TRACKS[trackIdx];

  // Shared audio graph (reuses ONE shared overdrive + cab filter bus to avoid GC/stutter)
  const ensureAudio = useCallback(() => {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(BASE_VOLUME, ctx.currentTime);
      master.connect(ctx.destination);

      const drive = ctx.createWaveShaper();
      drive.curve = makeOverdriveCurve(22);
      const cab = ctx.createBiquadFilter();
      cab.type = 'lowpass';
      cab.frequency.setValueAtTime(2200, ctx.currentTime);
      drive.connect(cab);
      cab.connect(master);

      const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.14), ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;

      ctxRef.current = ctx;
      masterRef.current = master;
      driveBusRef.current = drive;
      noiseBufRef.current = noiseBuf;
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return { ctx: ctxRef.current, master: masterRef.current!, drive: driveBusRef.current! };
  }, []);

  // Keep unlocking on any user gesture until AudioContext is genuinely running
  useEffect(() => {
    if (mutedByUser) return;
    ensureAudio();
    const unlock = () => {
      if (mutedByUser) return;
      const audio = ensureAudio();
      if (audio?.ctx.state === 'running') {
        window.removeEventListener('pointerdown', unlock, { capture: true });
        window.removeEventListener('keydown', unlock, { capture: true });
      } else {
        audio?.ctx.resume().then(() => {
          window.removeEventListener('pointerdown', unlock, { capture: true });
          window.removeEventListener('keydown', unlock, { capture: true });
        }).catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true, capture: true });
    window.addEventListener('keydown', unlock, { passive: true, capture: true });
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
    };
  }, [ensureAudio, mutedByUser]);

  const triggerBass = useCallback(
    (freq: number, dur: number) => {
      const audio = ensureAudio();
      if (!audio) return;
      const { ctx, master } = audio;
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.36, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    },
    [ensureAudio],
  );

  // Classic GTA West-Coast sine whistle lead with pitch glide
  const triggerWhistle = useCallback(
    (freq: number, dur: number, glideFrom?: number) => {
      const audio = ensureAudio();
      if (!audio) return;
      const { ctx, master } = audio;
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(glideFrom ?? freq, t0);
      if (glideFrom) osc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.065);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.24, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
    },
    [ensureAudio],
  );

  const triggerGuitar = useCallback(
    (freq: number, dur: number, gainLevel: number, delaySec = 0) => {
      const audio = ensureAudio();
      if (!audio) return;
      const { ctx, drive } = audio;
      const t0 = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gainLevel * 1.8, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g);
      g.connect(drive);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
    },
    [ensureAudio],
  );

  const triggerDrum = useCallback(
    (type: 'kick' | 'snare' | 'hat') => {
      const audio = ensureAudio();
      if (!audio) return;
      const { ctx, master } = audio;
      const t0 = ctx.currentTime;
      if (type === 'kick') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(128, t0);
        osc.frequency.exponentialRampToValueAtTime(42, t0 + 0.11);
        g.gain.setValueAtTime(0.42, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
        osc.connect(g);
        g.connect(master);
        osc.start(t0);
        osc.stop(t0 + 0.18);
        return;
      }
      if (!noiseBufRef.current) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBufRef.current;
      const g = ctx.createGain();
      g.gain.setValueAtTime(type === 'snare' ? 0.18 : 0.05, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + (type === 'snare' ? 0.11 : 0.035));
      src.connect(g);
      g.connect(master);
      src.start(t0);
      src.stop(t0 + (type === 'snare' ? 0.12 : 0.045));
    },
    [ensureAudio],
  );

  // GTA "Mission Start" power chord + West-Coast drop sting
  const fireEntryDrop = useCallback(() => {
    const audio = ensureAudio();
    if (!audio) return;
    const { ctx, master } = audio;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(BASE_VOLUME, ctx.currentTime);
    triggerDrum('kick');
    triggerGuitar(98.0, 0.65, 0.24, 0);
    triggerGuitar(146.83, 0.65, 0.2, 0.01);
    triggerWhistle(783.99, 0.55, 523.25);
  }, [ensureAudio, triggerDrum, triggerGuitar, triggerWhistle]);

  const stopLoop = useCallback(() => {
    if (loopTimerRef.current !== null) {
      window.clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!playing) {
      stopLoop();
      return;
    }
    const audio = ensureAudio();
    if (!audio) return;
    masterRef.current?.gain.setTargetAtTime(BASE_VOLUME, audio.ctx.currentTime, 0.12);

    const runStep = () => {
      if (!ctxRef.current) return;
      if (ctxRef.current.state === 'suspended') {
        ctxRef.current.resume().catch(() => {});
        return;
      }
      const step = track.steps[stepIdxRef.current % track.steps.length];
      stepIdxRef.current += 1;
      const len = track.stepMs / 1000;
      if (step.drum) triggerDrum(step.drum);
      if (step.bass) triggerBass(step.bass, len * 1.35);
      if (step.whistle) triggerWhistle(step.whistle, len * 1.9, step.glideFrom);
      if (step.guitar) triggerGuitar(step.guitar, step.accent ? len * 1.3 : len * 0.75, step.accent ? 0.16 : 0.11);
    };

    runStep();
    loopTimerRef.current = window.setInterval(runStep, track.stepMs);

    return () => {
      stopLoop();
    };
  }, [playing, track, ensureAudio, triggerBass, triggerDrum, triggerGuitar, triggerWhistle, stopLoop]);

  useEffect(() => {
    return () => {
      stopLoop();
      if (duckTimerRef.current) clearTimeout(duckTimerRef.current);
      ctxRef.current?.close().catch(() => {});
    };
  }, [stopLoop]);

  const start = useCallback(() => {
    if (mutedByUser) return;
    ensureAudio();
    setPlaying(true);
  }, [ensureAudio, mutedByUser]);

  const enterWithRiff = useCallback(() => {
    if (mutedByUser) return;
    ensureAudio();
    fireEntryDrop();
    stepIdxRef.current = 0;
    setPlaying(true);
  }, [ensureAudio, fireEntryDrop, mutedByUser]);

  const toggle = useCallback(() => {
    const wasSuspended = ctxRef.current?.state === 'suspended';
    const audio = ensureAudio();
    if (wasSuspended && playing) {
      // First click while browser suspended autoplay: unlock audio instead of muting
      setMutedByUser(false);
      audio?.ctx.resume().catch(() => {});
      if (audio) {
        audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
        audio.master.gain.setTargetAtTime(BASE_VOLUME, audio.ctx.currentTime, 0.08);
      }
      return;
    }
    setPlaying((wasPlaying) => {
      const next = !wasPlaying;
      setMutedByUser(!next);
      if (audio) {
        const { ctx, master } = audio;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(next ? BASE_VOLUME : 0.0001, ctx.currentTime, 0.12);
      }
      return next;
    });
  }, [ensureAudio, playing]);

  const nextTrack = useCallback(() => {
    setMutedByUser(false);
    ensureAudio();
    stepIdxRef.current = 0;
    setTrackIdx((i) => (i + 1) % TRACKS.length);
    setPlaying(true);
  }, [ensureAudio]);

  const duck = useCallback(
    (durationMs = 1100) => {
      if (!playing || !ctxRef.current || !masterRef.current) return;
      const ctx = ctxRef.current;
      const master = masterRef.current;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(DUCK_VOLUME, ctx.currentTime, 0.06);
      if (duckTimerRef.current) clearTimeout(duckTimerRef.current);
      duckTimerRef.current = window.setTimeout(() => {
        if (!ctxRef.current || !masterRef.current) return;
        masterRef.current.gain.setTargetAtTime(BASE_VOLUME, ctxRef.current.currentTime, 0.3);
      }, durationMs);
    },
    [playing],
  );

  return (
    <SoundtrackContext.Provider value={{ playing, mutedByUser, track, start, enterWithRiff, toggle, nextTrack, duck }}>
      {children}
    </SoundtrackContext.Provider>
  );
}

export function useSoundtrack() {
  const ctx = useContext(SoundtrackContext);
  if (!ctx) throw new Error('useSoundtrack must be used inside SoundtrackProvider');
  return ctx;
}
