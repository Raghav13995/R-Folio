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
      kind: 'buffer';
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
 * Combined Web Audio Engine (no background OS media-player persistence):
 * Track 1 (Default): Uploaded GTA MP3 (/assets/gta-theme.mp3) decoded into AudioBufferSourceNode.
 * Tracks 2-4: Built-in Web Audio synth grooves (GTA Groove, Vice Neon, Heist Riff).
 */
export const TRACKS: SoundtrackTrack[] = [
  {
    id: 'gta-theme',
    name: 'GTA Theme',
    kind: 'buffer',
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

const BUFFER_VOLUME = 0.45;
const SYNTH_VOLUME = 0.36;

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
  const [soloPaused, setSoloPaused] = useState(false);
  const [pageHidden, setPageHidden] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState !== 'visible' : false,
  );
  const [trackIdx, setTrackIdx] = useState(0);

  // Unified AudioContext (runs inside active browser tab only — automatically freezes & suspends cleanly on screen lock / tab switch / Recents)
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const driveBusRef = useRef<WaveShaperNode | null>(null);
  const noiseBufRef = useRef<AudioBuffer | null>(null);

  // Decoded MP3 buffer playback state
  const mp3BufferRef = useRef<AudioBuffer | null>(null);
  const mp3LoadingRef = useRef<Promise<AudioBuffer | null> | null>(null);
  const mp3SourceRef = useRef<AudioBufferSourceNode | null>(null);
  const mp3OffsetRef = useRef(0);
  const mp3StartTimeRef = useRef(0);

  const loopTimerRef = useRef<number | null>(null);
  const duckTimerRef = useRef<number | null>(null);
  const stepIdxRef = useRef(0);

  const track = TRACKS[trackIdx];

  const ensureCtx = useCallback((allowResume = true) => {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(BUFFER_VOLUME, ctx.currentTime);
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
    if (allowResume && ctxRef.current.state === 'suspended' && document.visibilityState === 'visible') {
      ctxRef.current.resume().catch(() => {});
    }
    return { ctx: ctxRef.current, master: masterRef.current!, drive: driveBusRef.current! };
  }, []);

  const stopBufferSource = useCallback(() => {
    const src = mp3SourceRef.current;
    const ctx = ctxRef.current;
    const buf = mp3BufferRef.current;
    if (src) {
      if (ctx && buf && buf.duration > 0) {
        const elapsed = Math.max(0, ctx.currentTime - mp3StartTimeRef.current);
        mp3OffsetRef.current = (mp3OffsetRef.current + elapsed) % buf.duration;
      }
      try {
        src.stop();
      } catch {
        /* already stopped */
      }
      src.disconnect();
      mp3SourceRef.current = null;
    }
  }, []);

  const stopSynthLoop = useCallback(() => {
    if (loopTimerRef.current !== null) {
      window.clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  }, []);

  const loadMp3Buffer = useCallback(async () => {
    if (mp3BufferRef.current) return mp3BufferRef.current;
    if (mp3LoadingRef.current) return mp3LoadingRef.current;
    const audio = ensureCtx(false);
    if (!audio) return null;

    mp3LoadingRef.current = fetch('/assets/gta-theme.mp3')
      .then((res) => res.arrayBuffer())
      .then((arr) => audio.ctx.decodeAudioData(arr))
      .then((decoded) => {
        mp3BufferRef.current = decoded;
        return decoded;
      })
      .catch(() => null);

    return mp3LoadingRef.current;
  }, [ensureCtx]);

  const startBufferSource = useCallback(
    async (resetOffset = false) => {
      if (document.visibilityState !== 'visible') return;
      const audio = ensureCtx(true);
      if (!audio) return;
      const buf = await loadMp3Buffer();
      if (!buf || document.visibilityState !== 'visible' || mp3SourceRef.current) return;

      if (resetOffset) mp3OffsetRef.current = 0;
      const src = audio.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(audio.master);

      audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
      audio.master.gain.setTargetAtTime(BUFFER_VOLUME, audio.ctx.currentTime, 0.06);

      const offset = mp3OffsetRef.current % buf.duration;
      mp3StartTimeRef.current = audio.ctx.currentTime;
      src.start(0, offset);
      mp3SourceRef.current = src;
    },
    [ensureCtx, loadMp3Buffer],
  );

  // Immediately silence & suspend AudioContext synchronously on tab switch, screen lock, freeze, or mobile Recents
  useEffect(() => {
    const pauseImmediately = () => {
      setPageHidden(true);
      stopBufferSource();
      stopSynthLoop();
      if (ctxRef.current?.state === 'running') {
        ctxRef.current.suspend().catch(() => {});
      }
    };

    const syncVisibility = () => {
      if (document.visibilityState !== 'visible') {
        pauseImmediately();
      } else {
        setPageHidden(false);
      }
    };

    const isMobile =
      window.matchMedia?.('(pointer: coarse)').matches ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    const onMobileFocus = () => {
      if (document.visibilityState === 'visible') setPageHidden(false);
    };

    document.addEventListener('visibilitychange', syncVisibility);
    document.addEventListener('freeze', pauseImmediately);
    window.addEventListener('pagehide', pauseImmediately);
    window.addEventListener('pageshow', syncVisibility);
    if (isMobile) {
      window.addEventListener('blur', pauseImmediately);
      window.addEventListener('focus', onMobileFocus);
    }

    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      document.removeEventListener('freeze', pauseImmediately);
      window.removeEventListener('pagehide', pauseImmediately);
      window.removeEventListener('pageshow', syncVisibility);
      if (isMobile) {
        window.removeEventListener('blur', pauseImmediately);
        window.removeEventListener('focus', onMobileFocus);
      }
    };
  }, [stopBufferSource, stopSynthLoop]);

  const triggerBass = useCallback(
    (freq: number, dur: number) => {
      const audio = ensureCtx(false);
      if (!audio || audio.ctx.state !== 'running') return;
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
    [ensureCtx],
  );

  const triggerWhistle = useCallback(
    (freq: number, dur: number, glideFrom?: number) => {
      const audio = ensureCtx(false);
      if (!audio || audio.ctx.state !== 'running') return;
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
    [ensureCtx],
  );

  const triggerGuitar = useCallback(
    (freq: number, dur: number, gainLevel: number, delaySec = 0) => {
      const audio = ensureCtx(false);
      if (!audio || audio.ctx.state !== 'running') return;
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
    [ensureCtx],
  );

  const triggerDrum = useCallback(
    (type: 'kick' | 'snare' | 'hat') => {
      const audio = ensureCtx(false);
      if (!audio || audio.ctx.state !== 'running') return;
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
    [ensureCtx],
  );

  // Unified foreground playback controller for both decoded GTA Theme MP3 buffer and Web Audio synth loops
  useEffect(() => {
    if (!playing || mutedByUser || soloPaused || pageHidden) {
      stopBufferSource();
      stopSynthLoop();
      if (pageHidden && ctxRef.current?.state === 'running') {
        ctxRef.current.suspend().catch(() => {});
      }
      return;
    }

    const audio = ensureCtx(true);
    if (!audio) return;

    const unlockOnGesture = () => {
      if (document.visibilityState !== 'visible' || mutedByUser || soloPaused) return;
      const ctxAudio = ensureCtx(true);
      if (track.kind === 'buffer' && !mp3SourceRef.current) {
        void startBufferSource(false);
      }
      if (ctxAudio?.ctx.state === 'running') {
        window.removeEventListener('pointerdown', unlockOnGesture, { capture: true });
        window.removeEventListener('keydown', unlockOnGesture, { capture: true });
      }
    };
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true, capture: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true, capture: true });

    if (track.kind === 'buffer') {
      stopSynthLoop();
      void startBufferSource(false);
      return () => {
        stopBufferSource();
        window.removeEventListener('pointerdown', unlockOnGesture, { capture: true });
        window.removeEventListener('keydown', unlockOnGesture, { capture: true });
      };
    }

    // Synth track mode
    stopBufferSource();
    audio.master.gain.setTargetAtTime(SYNTH_VOLUME, audio.ctx.currentTime, 0.1);

    const runStep = () => {
      if (document.visibilityState !== 'visible' || !ctxRef.current || ctxRef.current.state !== 'running') return;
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
      stopSynthLoop();
      window.removeEventListener('pointerdown', unlockOnGesture, { capture: true });
      window.removeEventListener('keydown', unlockOnGesture, { capture: true });
    };
  }, [
    playing,
    mutedByUser,
    soloPaused,
    pageHidden,
    track,
    ensureCtx,
    startBufferSource,
    stopBufferSource,
    stopSynthLoop,
    triggerBass,
    triggerDrum,
    triggerGuitar,
    triggerWhistle,
  ]);

  useEffect(() => {
    return () => {
      stopBufferSource();
      stopSynthLoop();
      if (duckTimerRef.current) clearTimeout(duckTimerRef.current);
      ctxRef.current?.close().catch(() => {});
    };
  }, [stopBufferSource, stopSynthLoop]);

  const start = useCallback(() => {
    if (mutedByUser) return;
    ensureCtx(true);
    setPlaying(true);
  }, [ensureCtx, mutedByUser]);

  const enterWithRiff = useCallback(() => {
    if (mutedByUser) return;
    ensureCtx(true);
    setPlaying(true);
    if (track.kind === 'buffer' && !mp3SourceRef.current) {
      void startBufferSource(false);
    } else {
      stepIdxRef.current = 0;
    }
  }, [ensureCtx, mutedByUser, startBufferSource, track.kind]);

  const toggle = useCallback(() => {
    setSoloPaused(false);
    if (duckTimerRef.current) clearTimeout(duckTimerRef.current);

    const wasSuspended = ctxRef.current?.state === 'suspended';
    const audio = ensureCtx(true);
    if (wasSuspended && playing) {
      setMutedByUser(false);
      if (track.kind === 'buffer' && !mp3SourceRef.current) {
        void startBufferSource(false);
      }
      return;
    }

    setPlaying((wasPlaying) => {
      const next = !wasPlaying;
      setMutedByUser(!next);
      if (!next) {
        stopBufferSource();
        stopSynthLoop();
        if (audio) {
          audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
          audio.master.gain.setTargetAtTime(0.0001, audio.ctx.currentTime, 0.08);
        }
      }
      return next;
    });
  }, [ensureCtx, playing, startBufferSource, stopBufferSource, stopSynthLoop, track.kind]);

  const nextTrack = useCallback(() => {
    setMutedByUser(false);
    setSoloPaused(false);
    ensureCtx(true);
    stepIdxRef.current = 0;
    setTrackIdx((i) => (i + 1) % TRACKS.length);
    setPlaying(true);
  }, [ensureCtx]);

  // Pause background soundtrack completely while solo keyboard/tunes play, then resume automatically
  const duck = useCallback(
    (durationMs = 1100) => {
      if (!playing || mutedByUser) return;
      setSoloPaused(true);
      stopBufferSource();
      stopSynthLoop();
      if (duckTimerRef.current) clearTimeout(duckTimerRef.current);
      duckTimerRef.current = window.setTimeout(() => {
        setSoloPaused(false);
      }, durationMs);
    },
    [mutedByUser, playing, stopBufferSource, stopSynthLoop],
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
