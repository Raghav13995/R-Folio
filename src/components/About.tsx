import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { motion } from 'framer-motion';
import { education, experience, profile } from '../data/portfolio';
import { useSoundtrack } from '../hooks/soundtrack';
import { EASE, SectionHeading, Tilt } from './fx';

/* ------------------------------------------------------------------ */
/*  Note table — 2 octaves (C3 → C5)                                   */
/* ------------------------------------------------------------------ */

type NoteDef = { note: string; freq: number; sharp: boolean; pc: number };

const SEMITONE = 1.0594630943592953;

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const WHITE_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);

function buildKeys(): NoteDef[] {
  const keys: NoteDef[] = [];
  const c3 = 130.81;
  for (let i = 0; i < 25; i++) {
    const octave = 3 + Math.floor(i / 12);
    const pc = i % 12;
    const name = `${NOTE_NAMES[pc]}${octave}`;
    keys.push({
      note: name,
      freq: c3 * Math.pow(SEMITONE, i),
      sharp: !WHITE_PCS.has(pc),
      pc,
    });
  }
  return keys;
}

const KEYS = buildKeys();
const WHITE_KEYS = KEYS.filter((k) => !k.sharp);
const BLACK_KEYS = KEYS.filter((k) => k.sharp);

function blackKeyLeft(indexAmongBlacks: number): number {
  const black = BLACK_KEYS[indexAmongBlacks];
  const whiteCount = WHITE_KEYS.length;
  let whiteBefore = 0;
  for (let i = 0; i < KEYS.length; i++) {
    if (KEYS[i].note === black.note) break;
    if (!KEYS[i].sharp) whiteBefore++;
  }
  const whiteW = 100 / whiteCount;
  const blackW = whiteW * 0.62;
  const boundary = whiteBefore * whiteW;
  return boundary - blackW / 2 - whiteW * 0.04;
}

const BLACK_LEFT = BLACK_KEYS.map((_, i) => blackKeyLeft(i));

/* ------------------------------------------------------------------ */
/*  Preset tunes                                                       */
/* ------------------------------------------------------------------ */

type TuneStep = { note: string; delay: number };
type Tune = { id: string; label: string; featured?: boolean; steps: TuneStep[] };

const TUNES: Tune[] = [
  {
    id: 'motif',
    label: 'Motif',
    featured: true,
    steps: [
      { note: 'C4', delay: 0 },
      { note: 'E4', delay: 170 },
      { note: 'G4', delay: 340 },
      { note: 'B4', delay: 510 },
      { note: 'C5', delay: 680 },
    ],
  },
  {
    id: 'maj7',
    label: 'Maj7 Chord',
    steps: [
      { note: 'C4', delay: 0 },
      { note: 'E4', delay: 45 },
      { note: 'G4', delay: 90 },
      { note: 'B4', delay: 135 },
    ],
  },
  {
    id: 'interstellar',
    label: 'Interstellar',
    steps: [
      { note: 'A4', delay: 0 },
      { note: 'E4', delay: 220 },
      { note: 'A4', delay: 440 },
      { note: 'E4', delay: 660 },
      { note: 'B4', delay: 880 },
      { note: 'E4', delay: 1100 },
      { note: 'C5', delay: 1320 },
      { note: 'B4', delay: 1540 },
      { note: 'A4', delay: 1760 },
    ],
  },
  {
    id: 'lofi',
    label: 'Lo-Fi Chill',
    steps: [
      { note: 'D4', delay: 0 },
      { note: 'F4', delay: 210 },
      { note: 'A4', delay: 420 },
      { note: 'C5', delay: 630 },
      { note: 'G4', delay: 900 },
      { note: 'B4', delay: 1110 },
      { note: 'A4', delay: 1320 },
      { note: 'E4', delay: 1560 },
    ],
  },
  {
    id: 'ode',
    label: 'Ode to Joy',
    steps: [
      { note: 'E4', delay: 0 },
      { note: 'E4', delay: 220 },
      { note: 'F4', delay: 440 },
      { note: 'G4', delay: 660 },
      { note: 'G4', delay: 880 },
      { note: 'F4', delay: 1100 },
      { note: 'E4', delay: 1320 },
      { note: 'D4', delay: 1540 },
      { note: 'C4', delay: 1760 },
      { note: 'C4', delay: 1980 },
      { note: 'D4', delay: 2200 },
      { note: 'E4', delay: 2420 },
      { note: 'E4', delay: 2640 },
      { note: 'D4', delay: 2920 },
      { note: 'D4', delay: 3140 },
    ],
  },
  {
    id: 'blues',
    label: 'Blues Lick',
    steps: [
      { note: 'C4', delay: 0 },
      { note: 'D#4', delay: 180 },
      { note: 'F4', delay: 360 },
      { note: 'F#4', delay: 540 },
      { note: 'G4', delay: 720 },
      { note: 'A#4', delay: 900 },
      { note: 'G4', delay: 1080 },
      { note: 'F4', delay: 1260 },
      { note: 'C4', delay: 1440 },
    ],
  },
  {
    id: 'arp',
    label: 'Arpeggio',
    steps: [
      { note: 'C3', delay: 0 },
      { note: 'E3', delay: 120 },
      { note: 'G3', delay: 240 },
      { note: 'C4', delay: 360 },
      { note: 'E4', delay: 480 },
      { note: 'G4', delay: 600 },
      { note: 'C5', delay: 720 },
    ],
  },
];

const FREQ_BY_NOTE = Object.fromEntries(KEYS.map((k) => [k.note, k.freq])) as Record<string, number>;

/* ------------------------------------------------------------------ */
/*  Computer-keyboard mapping                                          */
/* ------------------------------------------------------------------ */

const KEY_MAP: Record<string, string> = {
  KeyA: 'C3', KeyW: 'C#3', KeyS: 'D3', KeyE: 'D#3', KeyD: 'E3',
  KeyF: 'F3', KeyT: 'F#3', KeyG: 'G3', KeyY: 'G#3', KeyH: 'A3',
  KeyU: 'A#3', KeyJ: 'B3', KeyK: 'C4', KeyO: 'C#4', KeyL: 'D4',
  KeyP: 'D#4', Semicolon: 'E4',
};

const KEY_HINTS: Record<string, string> = {
  C3: 'A', 'C#3': 'W', D3: 'S', 'D#3': 'E', E3: 'D',
  F3: 'F', 'F#3': 'T', G3: 'G', 'G#3': 'Y', A3: 'H',
  'A#3': 'U', B3: 'J', C4: 'K', 'C#4': 'O', D4: 'L',
  'D#4': 'P', E4: ';',
};

/* ------------------------------------------------------------------ */
/*  Synth hook — Web Audio engine with a warm piano voice             */
/* ------------------------------------------------------------------ */

type Waveform = 'piano' | 'triangle' | 'sawtooth' | 'sine' | 'square';

function useSynth() {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const timersRef = useRef<number[]>([]);
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [waveform, setWaveform] = useState<Waveform>('piano');
  const [volume, setVolume] = useState(0.35);

  const ensureContext = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = volume;

    const delay = ctx.createDelay(0.6);
    delay.delayTime.value = 0.18;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.22;
    const wet = ctx.createGain();
    wet.gain.value = 0.18;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.75;

    master.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(ctx.destination);
    master.connect(ctx.destination);
    master.connect(analyser);

    ctxRef.current = ctx;
    masterRef.current = master;
    analyserRef.current = analyser;
    return ctx;
  }, [volume]);

  useEffect(() => {
    if (masterRef.current && ctxRef.current) {
      masterRef.current.gain.setTargetAtTime(volume, ctxRef.current.currentTime, 0.03);
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  const playPiano = useCallback((ctx: AudioContext, freq: number, velocity: number) => {
    const now = ctx.currentTime;
    const master = masterRef.current!;

    const noiseLen = Math.floor(ctx.sampleRate * 0.03);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      nd[i] = (Math.random() * 2 - 1) * (1 - i / noiseLen);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = Math.min(4000, freq * 4);
    noiseFilter.Q.value = 1.2;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.08 * velocity, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start(now);
    noise.stop(now + 0.04);

    const partials: Array<{ mult: number; detune: number; gain: number; type: OscillatorType }> = [
      { mult: 1, detune: 0, gain: 0.55, type: 'triangle' },
      { mult: 2, detune: 3, gain: 0.22, type: 'sine' },
      { mult: 3, detune: -4, gain: 0.10, type: 'sine' },
      { mult: 1.002, detune: 7, gain: 0.18, type: 'triangle' },
    ];

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(Math.min(6000, freq * 8), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 2.2), now + 1.4);

    const env = ctx.createGain();
    const peak = 0.22 * velocity;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(peak, now + 0.008);
    env.gain.exponentialRampToValueAtTime(peak * 0.35, now + 0.18);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      osc.type = p.type;
      osc.frequency.setValueAtTime(freq * p.mult, now);
      osc.detune.setValueAtTime(p.detune, now);
      osc.frequency.setValueAtTime(freq * p.mult * 1.006, now);
      osc.frequency.exponentialRampToValueAtTime(freq * p.mult, now + 0.05);

      const g = ctx.createGain();
      g.gain.value = p.gain;
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      osc.stop(now + 2.4);
    });

    filter.connect(env);
    env.connect(master);
  }, []);

  const playSynth = useCallback(
    (ctx: AudioContext, freq: number, velocity: number, wave: OscillatorType) => {
      const now = ctx.currentTime;
      const master = masterRef.current!;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = wave;
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = wave === 'sine' ? 'triangle' : wave;
      osc2.frequency.setValueAtTime(freq * 1.003, now);
      osc2.detune.setValueAtTime(6, now);

      filter.type = 'lowpass';
      filter.Q.setValueAtTime(1.2, now);
      filter.frequency.setValueAtTime(2400, now);
      filter.frequency.exponentialRampToValueAtTime(600, now + 0.7);

      const peak = 0.18 * velocity;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(master);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.9);
      osc2.stop(now + 0.9);
    },
    []
  );

  const playNote = useCallback(
    (note: string, freq: number, velocity = 0.8) => {
      const ctx = ensureContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});

      if (waveform === 'piano') {
        playPiano(ctx, freq, velocity);
      } else {
        playSynth(ctx, freq, velocity, waveform as OscillatorType);
      }

      setActiveNote(note);
      const t = window.setTimeout(
        () => setActiveNote((cur) => (cur === note ? null : cur)),
        260
      );
      timersRef.current.push(t);
    },
    [ensureContext, waveform, playPiano, playSynth]
  );

  return { playNote, activeNote, waveform, setWaveform, volume, setVolume, timersRef, analyserRef, ctxRef };
}

/* ------------------------------------------------------------------ */
/*  Visualizer — reads the AnalyserNode via ref (always fresh)         */
/* ------------------------------------------------------------------ */

function Visualizer({ analyserRef }: { analyserRef: RefObject<AnalyserNode | null> }) {
  const [levels, setLevels] = useState<number[]>(() => Array(20).fill(0.1));
  const rafRef = useRef<number>(0);

  useEffect(() => {
    let cancelled = false;
    const data = new Uint8Array(64);

    const loop = () => {
      if (cancelled) return;
      const analyser = analyserRef.current;
      if (analyser) {
        analyser.getByteFrequencyData(data);
        const bars = Array.from({ length: 20 }, (_, i) => {
          const idx = Math.floor((i / 20) * data.length);
          return Math.max(0.08, data[idx] / 255);
        });
        setLevels(bars);
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
    };
  }, [analyserRef]);

  return (
    <div className="flex h-8 items-end gap-[3px]" aria-hidden>
      {levels.map((v, i) => (
        <span
          key={i}
          className="w-[3px] rounded-full bg-gradient-to-t from-[#e5132b] to-[#ff8a9b] transition-[height] duration-75"
          style={{ height: `${Math.min(100, v * 130)}%` }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export default function About() {
  const facts = [
    { k: 'Current Role', v: experience[0].role, s: `${experience[0].company} · ${experience[0].period}` },
    { k: 'Education', v: 'B.Tech, Information Technology', s: `${education[0].school} · ${education[0].score}` },
    { k: 'Primary Stack', v: 'Java · Spring Boot · React', s: 'with Python, C++, Node.js, GCP' },
    { k: 'Based in', v: profile.location, s: '1000+ DSA Problems Solved' },
  ];

  return (
    <>
      <SectionHeading kicker="The Pilot" title="About Me" />
      <div className="gutter grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <motion.div
          className="mx-auto w-full max-w-md lg:max-w-none"
          initial={{ opacity: 0, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.85, ease: EASE }}
        >
          <Tilt max={6} className="group rounded-2xl">
            <div className="dark-surface relative aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-white/15">
              <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_30%,#1b1b24,#0d0d12_60%,#07070a)]" />
              <div className="absolute inset-0 opacity-45 [background-image:repeating-linear-gradient(90deg,rgba(255,255,255,0.03)_0px,rgba(255,255,255,0.03)_1px,transparent_1px,transparent_28px)]" />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-3/4 opacity-45"
                style={{
                  clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)',
                  background: 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, transparent 90%)',
                }}
              />
              <div aria-hidden className="pointer-events-none absolute inset-4 rounded-xl border border-white/10" />
              <span
                aria-hidden
                className="pointer-events-none absolute left-6 top-44 origin-top-left -rotate-90 font-mono text-[9px] uppercase tracking-[0.28em] text-mist/75"
              >
                EDITORIAL · EDITION 2026
              </span>
              <img
                src={profile.portrait.src}
                srcSet={profile.portrait.srcSet}
                sizes="(max-width: 1024px) 90vw, 40vw"
                alt={profile.portrait.alt}
                loading="lazy"
                className="absolute bottom-0 left-1/2 h-[92%] w-auto max-w-none -translate-x-1/2 object-contain object-bottom transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000 group-hover:translate-x-full"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/90 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.3em] text-crimson-2">STARRING</p>
                  <p className="font-display text-3xl leading-none text-bone">{profile.displayName}</p>
                </div>
                <span className="rounded border border-white/30 px-1.5 text-[10px] font-bold text-bone">S01–S03</span>
              </div>
            </div>
          </Tilt>
        </motion.div>

        <div>
          <motion.div
            className="relative rounded-2xl border border-white/10 bg-ink-2/70 p-6 sm:p-7"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <div
              aria-hidden
              className="absolute bottom-6 left-0 top-6 w-[3px] rounded-full bg-gradient-to-b from-crimson via-crimson-2 to-transparent"
            />
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-crimson-2">THE ENGINEER · BIO</p>
            <p className="mt-3 font-sans text-lg font-semibold leading-snug tracking-tight text-bone sm:text-xl">
              I am a software engineer passionate about building{' '}
              <span className="text-crimson-2">scalable applications</span>, solving complex problems, and exploring emerging
              technologies.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-mist">
              My interests include <span className="font-medium text-bone/90">backend engineering</span>,{' '}
              <span className="font-medium text-bone/90">full-stack development</span>,{' '}
              <span className="font-medium text-bone/90">cloud technologies</span>,{' '}
              <span className="font-medium text-bone/90">data engineering</span>, and{' '}
              <span className="font-medium text-bone/90">Agentic AI</span>. I enjoy transforming real-world problems into
              practical software solutions through clean architecture and modern technologies.
            </p>
            <p className="mt-4 font-mono text-xs text-smoke">— {profile.fullName}</p>
          </motion.div>

          <motion.dl
            className="mt-8 grid gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-2"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            transition={{ staggerChildren: 0.08 }}
          >
            {facts.map((f) => (
              <motion.div
                key={f.k}
                className="bg-ink-2 p-5"
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
                }}
              >
                <dt className="text-[10px] font-bold uppercase tracking-[0.28em] text-smoke">{f.k}</dt>
                <dd className="mt-2 text-base font-semibold text-bone">{f.v}</dd>
                <dd className="mt-0.5 text-xs text-mist">{f.s}</dd>
              </motion.div>
            ))}
          </motion.dl>

          <OffScriptStudio />

          <div className="mt-7">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.28em] text-smoke">Interests</p>
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((i) => (
                <span key={i} className="glass rounded-full px-3 py-1.5 text-xs font-medium text-bone">
                  {i}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Off-Script Studio                                                  */
/* ------------------------------------------------------------------ */

function OffScriptStudio() {
  const soundtrack = useSoundtrack();
  const { playNote, activeNote, waveform, setWaveform, volume, setVolume, timersRef, analyserRef, ctxRef } = useSynth();
  const [playingTune, setPlayingTune] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recorded, setRecorded] = useState<TuneStep[] | null>(null);
  const recordStartRef = useRef<number>(0);
  const recordBufferRef = useRef<TuneStep[]>([]);

  const duckFor = useCallback(
    (ms: number) => {
      soundtrack.duck(ms);
    },
    [soundtrack]
  );

  const playTune = useCallback(
    (tune: Tune) => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      setPlayingTune(tune.id);

      const lastDelay = tune.steps[tune.steps.length - 1]?.delay ?? 0;
      duckFor(lastDelay + 650);

      tune.steps.forEach((s) => {
        const freq = FREQ_BY_NOTE[s.note];
        if (!freq) return;
        const t = window.setTimeout(() => playNote(s.note, freq), s.delay);
        timersRef.current.push(t);
      });

      const endTimer = window.setTimeout(
        () => setPlayingTune((cur) => (cur === tune.id ? null : cur)),
        lastDelay + 320
      );
      timersRef.current.push(endTimer);
    },
    [playNote, duckFor, timersRef]
  );

  const triggerNote = useCallback(
    (note: string, freq: number, velocity = 0.8) => {
      duckFor(500);
      playNote(note, freq, velocity);
      if (recording) {
        const t = performance.now() - recordStartRef.current;
        recordBufferRef.current.push({ note, delay: Math.round(t) });
      }
    },
    [playNote, recording, duckFor]
  );

  const toggleRecord = () => {
    if (recording) {
      setRecording(false);
      const steps = [...recordBufferRef.current];
      const min = steps.reduce((m, s) => Math.min(m, s.delay), Infinity);
      const normalized = steps.map((s) => ({ ...s, delay: s.delay - (isFinite(min) ? min : 0) }));
      setRecorded(normalized.length ? normalized : null);
    } else {
      recordBufferRef.current = [];
      recordStartRef.current = performance.now();
      setRecorded(null);
      setRecording(true);
    }
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      const note = KEY_MAP[e.code];
      if (!note) return;
      const freq = FREQ_BY_NOTE[note];
      if (!freq) return;
      e.preventDefault();
      triggerNote(note, freq);
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [triggerNote]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      ctxRef.current?.close().catch(() => {});
    };
  }, [timersRef, ctxRef]);

  return (
    <div className="dark-surface mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#0e0e13] p-5 text-[#f4f1ec] shadow-[0_20px_50px_rgba(0,0,0,0.28)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#ff3d5a]">
            OFF-SCRIPT · SOUNDSTAGE &amp; REELS
          </p>
          <p className="mt-1 text-sm font-semibold text-[#f4f1ec]">
            Keyboard Player · Video Editing · Content Creation
          </p>
        </div>
        {profile.links.instagram && (
          <a
            href={profile.links.instagram}
            target="_blank"
            rel="noreferrer"
            data-cursor="link"
            className="rounded-full border border-white/15 px-3.5 py-1.5 text-[11px] font-semibold text-[#a7a6ad] transition hover:border-white hover:text-[#f4f1ec]"
          >
            @raghav.agrawal.25 ↗
          </a>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        {TUNES.map((tune) => {
          const isPlaying = playingTune === tune.id;
          return (
            <button
              key={tune.id}
              type="button"
              onClick={() => playTune(tune)}
              data-cursor="play"
              className={`rounded-full border px-3.5 py-1.5 text-[11px] font-semibold tracking-wide transition ${
                isPlaying || tune.featured
                  ? 'border-[#ff3d5a]/60 bg-[#e5132b]/20 text-[#f4f1ec] hover:bg-[#e5132b] hover:text-white'
                  : 'border-white/15 bg-white/[0.04] text-[#f4f1ec] hover:border-[#ff3d5a]/50 hover:text-[#ff3d5a]'
              }`}
            >
              {isPlaying ? `▶ Playing ${tune.label}` : `♪ ${tune.label}`}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px]">
        <label className="flex items-center gap-2">
          <span className="text-[#a7a6ad]">Tone</span>
          <select
            value={waveform}
            onChange={(e) => setWaveform(e.target.value as Waveform)}
            className="rounded-md border border-white/15 bg-[#14141b] px-2 py-1 text-[#f4f1ec] outline-none focus:border-[#ff3d5a]"
          >
            <option value="piano">Piano</option>
            <option value="triangle">Triangle</option>
            <option value="sawtooth">Saw</option>
            <option value="sine">Sine</option>
            <option value="square">Square</option>
          </select>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-[#a7a6ad]">Vol</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="h-1 w-20 accent-[#ff3d5a]"
          />
        </label>

        <button
          type="button"
          onClick={toggleRecord}
          data-cursor="play"
          className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
            recording
              ? 'border-[#ff3d5a] bg-[#e5132b] text-white'
              : 'border-white/15 bg-white/[0.04] text-[#f4f1ec] hover:border-[#ff3d5a]/50 hover:text-[#ff3d5a]'
          }`}
        >
          {recording ? '● Stop & Save' : '● Record'}
        </button>

        {recorded && !recording && (
          <button
            type="button"
            onClick={() => playTune({ id: 'custom', label: 'Your Riff', steps: recorded })}
            data-cursor="play"
            className="rounded-full border border-[#ff3d5a]/60 bg-[#e5132b]/20 px-3 py-1 text-[11px] font-semibold text-[#f4f1ec] transition hover:bg-[#e5132b] hover:text-white"
          >
            ▶ Replay Your Riff ({recorded.length} notes)
          </button>
        )}
      </div>

      <div className="relative mt-4 h-28 select-none overflow-hidden rounded-xl border border-white/10 bg-[#07070a] p-1.5">
        <div className="relative flex h-full gap-1">
          {WHITE_KEYS.map((k) => {
            const active = activeNote === k.note;
            const hint = KEY_HINTS[k.note];
            return (
              <button
                key={k.note}
                type="button"
                aria-label={`Play note ${k.note}`}
                onPointerDown={(e) => {
                  const pressure = (e.nativeEvent as PointerEvent).pressure;
                  const vel = pressure > 0 ? 0.5 + pressure * 0.5 : 0.8;
                  triggerNote(k.note, k.freq, vel);
                }}
                className={`relative flex flex-1 flex-col items-center justify-end rounded-b-md pb-1 text-[9px] font-bold transition-colors ${
                  active
                    ? 'bg-[#ff3d5a] text-white shadow-[0_0_20px_rgba(255,61,90,0.6)]'
                    : 'bg-[#eae6df] text-[#07070a]/70 hover:bg-white'
                }`}
              >
                {hint && <span className="mb-0.5 text-[8px] font-semibold opacity-50">{hint}</span>}
                <span>{k.note.replace(/\d/, '')}</span>
              </button>
            );
          })}
          {BLACK_KEYS.map((k, i) => {
            const active = activeNote === k.note;
            const hint = KEY_HINTS[k.note];
            return (
              <button
                key={k.note}
                type="button"
                aria-label={`Play note ${k.note}`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  const pressure = (e.nativeEvent as PointerEvent).pressure;
                  const vel = pressure > 0 ? 0.5 + pressure * 0.5 : 0.8;
                  triggerNote(k.note, k.freq, vel);
                }}
                className={`absolute top-0 z-10 flex h-[58%] items-end justify-center rounded-b-md border border-white/15 pb-0.5 text-[8px] font-bold transition-colors ${
                  active
                    ? 'bg-crimson text-white shadow-[0_0_16px_rgba(229,19,43,0.8)]'
                    : 'bg-[#14141b] text-white/40 hover:bg-[#23232f]'
                }`}
                style={{
                  left: `${BLACK_LEFT[i]}%`,
                  width: `${(100 / WHITE_KEYS.length) * 0.62}%`,
                }}
              >
                {hint}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-smoke">
        <span>
          Tap keys or use your keyboard{' '}
          <kbd className="rounded border border-white/15 bg-white/5 px-1 font-mono text-[10px]">A</kbd>–
          <kbd className="rounded border border-white/15 bg-white/5 px-1 font-mono text-[10px]">;</kbd>
        </span>
        <div className="flex items-center gap-3">
          <Visualizer analyserRef={analyserRef} />
          <span className="min-w-[90px] text-right" aria-live="polite">
            {activeNote ? `♪ ${activeNote}` : 'C3 – C5 Piano'}
          </span>
        </div>
      </div>
    </div>
  );
}