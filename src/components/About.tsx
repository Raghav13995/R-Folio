import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { education, experience, profile } from '../data/portfolio';
import { useSoundtrack } from '../hooks/soundtrack';
import { EASE, SectionHeading, Tilt } from './fx';

const KEYS = [
  { note: 'C4', freq: 261.63, sharp: false },
  { note: 'C#4', freq: 277.18, sharp: true },
  { note: 'D4', freq: 293.66, sharp: false },
  { note: 'D#4', freq: 311.13, sharp: true },
  { note: 'E4', freq: 329.63, sharp: false },
  { note: 'F4', freq: 349.23, sharp: false },
  { note: 'F#4', freq: 369.99, sharp: true },
  { note: 'G4', freq: 392.0, sharp: false },
  { note: 'G#4', freq: 415.3, sharp: true },
  { note: 'A4', freq: 440.0, sharp: false },
  { note: 'A#4', freq: 466.16, sharp: true },
  { note: 'B4', freq: 493.88, sharp: false },
  { note: 'C5', freq: 523.25, sharp: false },
];

const WHITE_KEYS = KEYS.filter((k) => !k.sharp);
const BLACK_POS: Record<string, string> = {
  'C#4': 'left-[9.5%]',
  'D#4': 'left-[22%]',
  'F#4': 'left-[47%]',
  'G#4': 'left-[59.5%]',
  'A#4': 'left-[72%]',
};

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
              {/* Editorial overhead silver studio spotlight */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-3/4 opacity-45"
                style={{
                  clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)',
                  background: 'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, transparent 90%)',
                }}
              />
              <div aria-hidden className="pointer-events-none absolute inset-4 rounded-xl border border-white/10" />
              <span aria-hidden className="pointer-events-none absolute left-6 top-44 origin-top-left -rotate-90 font-mono text-[9px] uppercase tracking-[0.28em] text-mist/75">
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
              {/* Glossy cover light sweep on hover */}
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
            <div aria-hidden className="absolute bottom-6 left-0 top-6 w-[3px] rounded-full bg-gradient-to-b from-crimson via-crimson-2 to-transparent" />
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-crimson-2">THE ENGINEER · BIO</p>
            <p className="mt-3 font-sans text-lg font-semibold leading-snug tracking-tight text-bone sm:text-xl">
              I am a software engineer passionate about building{' '}
              <span className="text-crimson-2">scalable applications</span>, solving complex problems, and exploring emerging technologies.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-mist">
              My interests include{' '}
              <span className="font-medium text-bone/90">backend engineering</span>,{' '}
              <span className="font-medium text-bone/90">full-stack development</span>,{' '}
              <span className="font-medium text-bone/90">cloud technologies</span>,{' '}
              <span className="font-medium text-bone/90">data engineering</span>, and{' '}
              <span className="font-medium text-bone/90">Agentic AI</span>. I enjoy transforming real-world problems into practical software solutions through clean architecture and modern technologies.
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
                variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
              >
                <dt className="text-[10px] font-bold uppercase tracking-[0.28em] text-smoke">{f.k}</dt>
                <dd className="mt-2 text-base font-semibold text-bone">{f.v}</dd>
                <dd className="mt-0.5 text-xs text-mist">{f.s}</dd>
              </motion.div>
            ))}
          </motion.dl>

          {/* Off-Script Studio: Keyboard Player + Video Editing & Content Creation */}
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

type TuneStep = { note: string; delay: number };
type Tune = { id: string; label: string; featured?: boolean; steps: TuneStep[] };

const TUNES: Tune[] = [
  {
    id: 'motif',
    label: 'Play Motif',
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
];

const FREQ_BY_NOTE = Object.fromEntries(KEYS.map((k) => [k.note, k.freq])) as Record<string, number>;

/** Playable Web Audio mini-keyboard + video editing / content creator card (always dark studio look). */
function OffScriptStudio() {
  const ctxRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<number[]>([]);
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [playingTune, setPlayingTune] = useState<string | null>(null);
  const soundtrack = useSoundtrack();

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  const playNote = useCallback((note: string, freq: number, fromPreset = false) => {
    if (!fromPreset) soundtrack.duck(850);
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.65);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.8);
    osc2.stop(now + 0.8);

    setActiveNote(note);
    const t = window.setTimeout(() => setActiveNote((cur) => (cur === note ? null : cur)), 240);
    timersRef.current.push(t);
  }, [soundtrack]);

  const playTune = (tune: Tune) => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setPlayingTune(tune.id);

    const lastDelay = tune.steps[tune.steps.length - 1]?.delay ?? 0;
    soundtrack.duck(lastDelay + 650);

    tune.steps.forEach((s) => {
      const freq = FREQ_BY_NOTE[s.note];
      if (!freq) return;
      const t = window.setTimeout(() => playNote(s.note, freq, true), s.delay);
      timersRef.current.push(t);
    });

    const endTimer = window.setTimeout(() => setPlayingTune((cur) => (cur === tune.id ? null : cur)), lastDelay + 320);
    timersRef.current.push(endTimer);
  };

  return (
    <div className="dark-surface mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#0e0e13] p-5 text-[#f4f1ec] shadow-[0_20px_50px_rgba(0,0,0,0.28)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#ff3d5a]">OFF-SCRIPT · SOUNDSTAGE &amp; REELS</p>
          <p className="mt-1 text-sm font-semibold text-[#f4f1ec]">Keyboard Player · Video Editing · Content Creation</p>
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

      {/* Built-in Preset Tunes Strip */}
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

      {/* Interactive 1-octave keyboard */}
      <div className="relative mt-4 h-24 select-none overflow-hidden rounded-xl border border-white/10 bg-[#07070a] p-1.5">
        <div className="relative flex h-full gap-1">
          {WHITE_KEYS.map((k) => {
            const active = activeNote === k.note;
            return (
              <button
                key={k.note}
                type="button"
                aria-label={`Play note ${k.note}`}
                onPointerDown={() => playNote(k.note, k.freq)}
                className={`relative flex flex-1 items-end justify-center rounded-b-md pb-1.5 text-[9px] font-bold transition-colors ${
                  active ? 'bg-[#ff3d5a] text-white shadow-[0_0_20px_rgba(255,61,90,0.6)]' : 'bg-[#eae6df] text-[#07070a]/70 hover:bg-white'
                }`}
              >
                {k.note.replace('4', '').replace('5', '')}
              </button>
            );
          })}
          {KEYS.filter((k) => k.sharp).map((k) => {
            const active = activeNote === k.note;
            return (
              <button
                key={k.note}
                type="button"
                aria-label={`Play note ${k.note}`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  playNote(k.note, k.freq);
                }}
                className={`absolute top-0 z-10 h-[58%] w-[8%] rounded-b-md border border-white/15 transition-colors ${BLACK_POS[k.note]} ${
                  active ? 'bg-crimson text-white shadow-[0_0_16px_rgba(229,19,43,0.8)]' : 'bg-[#14141b] hover:bg-[#23232f]'
                }`}
              />
            );
          })}
        </div>
      </div>
      <p className="mt-2.5 flex items-center justify-between text-[11px] text-smoke">
        <span>Tap any key to play live synth audio</span>
        <span className="flex items-center gap-2">
          <span className="inline-flex h-3 items-end gap-0.5" aria-hidden>
            {[45, 85, 60, 100, 70].map((h, i) => (
              <span
                key={i}
                className="w-0.5 rounded-full bg-crimson-2 transition-all duration-150"
                style={{ height: activeNote ? `${h}%` : '20%', opacity: activeNote ? 1 : 0.35 }}
              />
            ))}
          </span>
          <span>{activeNote ? `♪ Playing ${activeNote}` : 'C4 – C5 Synth'}</span>
        </span>
      </p>
    </div>
  );
}
