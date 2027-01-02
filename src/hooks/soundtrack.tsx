import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export type TrackId = 'gta-theme' | 'gta' | 'vice' | 'heist';

type SynthStep = {
  bass?: number;
  whistle?: number;
  glideFrom?: number;
  guitar?: number;
  drum?: 'kick' | 'snare' | 'hat';
  accent?: boolean;
};

export type SoundtrackTrack =
  | {
      id: 'gta-theme';
      name: string;
      kind: 'audio';
      src: string;
    }
  | {
      id: 'gta' | 'vice' | 'heist';
      name: string;
      kind: 'synth';
      stepMs: number;
      steps: SynthStep[];
    };

/**
 * Combined Soundtrack Library:
 * Track 1 (Default): User's uploaded GTA MP3 (/assets/gta-theme.mp3).
 * Tracks 2-4: Built-in Web Audio synth grooves (GTA Groove, Vice Neon, Heist Riff).
 */
export const TRACKS: SoundtrackTrack[] = [
  {
    id: 'gta-theme',
    name: 'GTA Theme',
    kind: 'audio',
    src: '/assets/gta-theme.mp3',
  },
  {
    id: 'gta',
    name: 'GTA Groove',
    kind: 'synth',
    stepMs: 158,
    steps: [
      { bass: 98.0, whistle: 783.99, glideFrom: 587.33, drum: 'kick', accent: true },
      { drum: 'hat' },
      { guitar: 392.0, drum: 'hat' },
      { bass: 98.0, drum: 'hat' },
      { bass: 116.54, whistle: 932.33, glideFrom: 783.99, drum: 'snare', accent: true },
      { drum: 'hat' },
      { guitar: 466.16, drum: 'hat' },
      { bass: 130.81, whistle: 1046.5, drum: 'hat' },
      { bass: 146.83, whistle: 932.33, glideFrom: 1046.5, drum: 'kick', accent: true },
      { drum: 'hat' },
      { guitar: 440.0, drum: 'kick' },
      { bass: 130.81, whistle: 783.99, drum: 'hat' },
      { bass: 116.54, whistle: 698.46, glideFrom: 783.99, drum: 'snare', accent: true },
      { drum: 'hat' },
      { guitar: 349.23, bass: 110.0, drum: 'hat' },
      { bass: 98.0, drum: 'hat' },
    ],
  },
  {
    id: 'vice',
    name: 'Vice Neon',
    kind: 'synth',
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
    kind: 'synth',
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

const AUDIO_BASE_VOLUME = 0.45;
const AUDIO_DUCK_VOLUME = 0.08;
const SYNTH_BASE_VOLUME = 0.36;
const SYNTH_DUCK_VOLUME = 0.06;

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
  const [playing, setPlaying] = useState(true);
  const [mutedByUser, setMutedByUser] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);

  // HTML5 Audio element refs (for uploaded GTA Theme MP3)
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioUnlockedRef = useRef(false);

  // Web Audio Synth refs (for GTA Groove, Vice Neon, Heist Riff)
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const driveBusRef = useRef<WaveShaperNode | null>(null);
  const noiseBufRef = useRef<AudioBuffer | null>(null);
  const loopTimerRef = useRef<number | null>(null);
  const duckTimerRef = useRef<number | null>(null);
  const stepIdxRef = useRef(0);

  const track = TRACKS[trackIdx];

  const ensureAudioEl = useCallback(() => {
    if (!audioElRef.current) {
      const el = new Audio('/assets/gta-theme.mp3');
      el.loop = true;
      el.preload = 'auto';
      el.volume = AUDIO_BASE_VOLUME;
      audioElRef.current = el;
    }
    return audioElRef.current;
  }, []);

  const ensureSynth = useCallback(() => {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(SYNTH_BASE_VOLUME, ctx.currentTime);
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

  const triggerBass = useCallback(
    (freq: number, dur: number) => {
      const audio = ensureSynth();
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
    [ensureSynth],
  );

  const triggerWhistle = useCallback(
    (freq: number, dur: number, glideFrom?: number) => {
      const audio = ensureSynth();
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
    [ensureSynth],
  );

  const triggerGuitar = useCallback(
    (freq: number, dur: number, gainLevel: number, delaySec = 0) => {
      const audio = ensureSynth();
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
    [ensureSynth],
  );

  const triggerDrum = useCallback(
    (type: 'kick' | 'snare' | 'hat') => {
      const audio = ensureSynth();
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
    [ensureSynth],
  );

  const fireEntryDrop = useCallback(() => {
    const audio = ensureSynth();
    if (!audio) return;
    const { ctx, master } = audio;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(SYNTH_BASE_VOLUME, ctx.currentTime);
    triggerDrum('kick');
    triggerGuitar(98.0, 0.65, 0.24, 0);
    triggerGuitar(146.83, 0.65, 0.2, 0.01);
    triggerWhistle(783.99, 0.55, 523.25);
  }, [ensureSynth, triggerDrum, triggerGuitar, triggerWhistle]);

  const stopSynthLoop = useCallback(() => {
    if (loopTimerRef.current !== null) {
      window.clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  }, []);

  // Playback controller switching cleanly between uploaded GTA MP3 and Web Audio synth tracks
  useEffect(() => {
    const el = ensureAudioEl();
    if (!playing || mutedByUser) {
      el.pause();
      stopSynthLoop();
      return;
    }

    if (track.kind === 'audio') {
      stopSynthLoop();
      const tryPlay = () => {
        if (mutedByUser) return;
        el.play()
          .then(() => {
            audioUnlockedRef.current = true;
            window.removeEventListener('pointerdown', tryPlay, { capture: true });
            window.removeEventListener('keydown', tryPlay, { capture: true });
          })
          .catch(() => {});
      };
      tryPlay();
      window.addEventListener('pointerdown', tryPlay, { passive: true, capture: true });
      window.addEventListener('keydown', tryPlay, { passive: true, capture: true });
      return () => {
        window.removeEventListener('pointerdown', tryPlay, { capture: true });
        window.removeEventListener('keydown', tryPlay, { capture: true });
      };
    }

    // Synth track mode
    el.pause();
    const audio = ensureSynth();
    if (!audio) return;
    masterRef.current?.gain.setTargetAtTime(SYNTH_BASE_VOLUME, audio.ctx.currentTime, 0.12);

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

    const unlockSynth = () => {
      if (!mutedByUser) ensureSynth();
    };
    window.addEventListener('pointerdown', unlockSynth, { passive: true, capture: true });
    window.addEventListener('keydown', unlockSynth, { passive: true, capture: true });

    runStep();
    loopTimerRef.current = window.setInterval(runStep, track.stepMs);

    return () => {
      stopSynthLoop();
      window.removeEventListener('pointerdown', unlockSynth, { capture: true });
      window.removeEventListener('keydown', unlockSynth, { capture: true });
    };
  }, [playing, mutedByUser, track, ensureAudioEl, ensureSynth, triggerBass, triggerDrum, triggerGuitar, triggerWhistle, stopSynthLoop]);

  useEffect(() => {
    return () => {
      stopSynthLoop();
      if (duckTimerRef.current) clearTimeout(duckTimerRef.current);
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.src = '';
        audioElRef.current = null;
      }
      ctxRef.current?.close().catch(() => {});
    };
  }, [stopSynthLoop]);

  const start = useCallback(() => {
    if (mutedByUser) return;
    setPlaying(true);
    if (track.kind === 'audio') {
      ensureAudioEl()
        .play()
        .then(() => {
          audioUnlockedRef.current = true;
        })
        .catch(() => {});
    } else {
      ensureSynth();
    }
  }, [ensureAudioEl, ensureSynth, mutedByUser, track.kind]);

  const enterWithRiff = useCallback(() => {
    if (mutedByUser) return;
    setPlaying(true);
    if (track.kind === 'audio') {
      ensureAudioEl()
        .play()
        .then(() => {
          audioUnlockedRef.current = true;
        })
        .catch(() => {});
    } else {
      ensureSynth();
      fireEntryDrop();
      stepIdxRef.current = 0;
    }
  }, [ensureAudioEl, ensureSynth, fireEntryDrop, mutedByUser, track.kind]);

  const toggle = useCallback(() => {
    if (track.kind === 'audio') {
      const el = ensureAudioEl();
      if (!audioUnlockedRef.current && playing && el.paused) {
        setMutedByUser(false);
        el.play()
          .then(() => {
            audioUnlockedRef.current = true;
          })
          .catch(() => {});
        return;
      }
      setPlaying((wasPlaying) => {
        const next = !wasPlaying;
        setMutedByUser(!next);
        if (next) {
          el.play()
            .then(() => {
              audioUnlockedRef.current = true;
            })
            .catch(() => {});
        } else {
          el.pause();
        }
        return next;
      });
      return;
    }

    const wasSuspended = ctxRef.current?.state === 'suspended';
    const audio = ensureSynth();
    if (wasSuspended && playing) {
      setMutedByUser(false);
      audio?.ctx.resume().catch(() => {});
      if (audio) {
        audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
        audio.master.gain.setTargetAtTime(SYNTH_BASE_VOLUME, audio.ctx.currentTime, 0.08);
      }
      return;
    }
    setPlaying((wasPlaying) => {
      const next = !wasPlaying;
      setMutedByUser(!next);
      if (audio) {
        const { ctx, master } = audio;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(next ? SYNTH_BASE_VOLUME : 0.0001, ctx.currentTime, 0.12);
      }
      return next;
    });
  }, [ensureAudioEl, ensureSynth, playing, track.kind]);

  const nextTrack = useCallback(() => {
    setMutedByUser(false);
    stepIdxRef.current = 0;
    setTrackIdx((i) => {
      const nextIdx = (i + 1) % TRACKS.length;
      const next = TRACKS[nextIdx];
      if (next.kind === 'audio') {
        const el = ensureAudioEl();
        el.currentTime = 0;
        el.play()
          .then(() => {
            audioUnlockedRef.current = true;
          })
          .catch(() => {});
      } else {
        audioElRef.current?.pause();
        ensureSynth();
      }
      return nextIdx;
    });
    setPlaying(true);
  }, [ensureAudioEl, ensureSynth]);

  const duck = useCallback(
    (durationMs = 1100) => {
      if (!playing) return;
      if (track.kind === 'audio') {
        const el = audioElRef.current;
        if (!el || el.paused) return;
        el.volume = AUDIO_DUCK_VOLUME;
        if (duckTimerRef.current) clearTimeout(duckTimerRef.current);
        duckTimerRef.current = window.setTimeout(() => {
          if (audioElRef.current) audioElRef.current.volume = AUDIO_BASE_VOLUME;
        }, durationMs);
        return;
      }

      if (!ctxRef.current || !masterRef.current) return;
      const ctx = ctxRef.current;
      const master = masterRef.current;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(SYNTH_DUCK_VOLUME, ctx.currentTime, 0.06);
      if (duckTimerRef.current) clearTimeout(duckTimerRef.current);
      duckTimerRef.current = window.setTimeout(() => {
        if (!ctxRef.current || !masterRef.current) return;
        masterRef.current.gain.setTargetAtTime(SYNTH_BASE_VOLUME, ctxRef.current.currentTime, 0.3);
      }, durationMs);
    },
    [playing, track.kind],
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
