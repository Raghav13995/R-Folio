import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { motion } from 'framer-motion';
import { experience, profile } from '../data/portfolio';
import { useReducedMotionPref } from '../hooks/useMedia';
import { EASE, Magnetic } from './fx';

const DISCIPLINES = [
  { num: '01', label: 'Backend & Systems' },
  { num: '02', label: 'Agentic AI' },
  { num: '03', label: 'Full-Stack' },
  { num: '04', label: 'Keys & Reels' },
];

/**
 * Editorial Cinema Opening Cover:
 * 1) Fast 000 -> 100 preloader + SVG "R" stroke reveal
 * 2) Dual Split-Curtain parting into an A24-inspired studio portrait monolith
 * 3) Hairline Swiss editorial frame, Instrument Serif + Bebas Neue lockup, and clean bottom dock
 */
export default function OpeningSequence({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotionPref();
  const [count, setCount] = useState(reduced ? 100 : 0);
  const [ready, setReady] = useState(reduced);
  const [exiting, setExiting] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    const duration = 950;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setReady(true);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const handleEnter = () => {
    if (exiting) return;
    if (reduced) {
      onDone();
      return;
    }
    setExiting(true);
    window.setTimeout(onDone, 460);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') handleEnter();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !stageRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    stageRef.current.style.setProperty('--ox', nx.toFixed(3));
    stageRef.current.style.setProperty('--oy', ny.toFixed(3));
  };

  return (
    <motion.div
      ref={stageRef}
      onPointerMove={onPointerMove}
      className="fixed inset-0 z-[120] overflow-hidden bg-[#060609]"
      style={{ '--ox': '0', '--oy': '0' } as Record<string, string>}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      role="dialog"
      aria-label="Opening titles"
    >
      {/* Dual Split-Curtain Panels */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-40 w-1/2 border-r border-white/[0.06] bg-[#07070b]"
        initial={{ x: '0%' }}
        animate={{ x: exiting ? '-100%' : ready ? '-100%' : '0%' }}
        transition={{ duration: 0.65, ease: EASE }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-40 w-1/2 border-l border-white/[0.06] bg-[#07070b]"
        initial={{ x: '0%' }}
        animate={{ x: exiting ? '100%' : ready ? '100%' : '0%' }}
        transition={{ duration: 0.65, ease: EASE }}
      />

      {/* Seam Preloader */}
      {!ready && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6 text-center">
          <svg viewBox="0 0 64 64" className="mb-5 h-12 w-12" aria-hidden>
            <motion.path
              d="M18 50V14h15c7.5 0 12 4 12 10.5S40.5 35 33 35H18m14 0 14 15"
              fill="none"
              stroke="#ff3d5a"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.85, ease: EASE }}
            />
          </svg>
          <p className="font-mono text-[10px] font-bold tracking-[0.45em] text-mist">{profile.originalLabel}</p>
          <p className="mt-3 font-display text-6xl tabular-nums leading-none text-bone sm:text-7xl">
            {String(count).padStart(3, '0')}
          </p>
        </div>
      )}

      {/* Subtle Architectural Swiss Frame & Radial Cyclorama Backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(46% 50% at 50% 54%, rgba(255,255,255,0.075), rgba(255,255,255,0.015) 48%, transparent 74%)',
        }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-3 hidden rounded-2xl border border-white/[0.07] sm:inset-5 sm:block" />
      <div aria-hidden className="pointer-events-none absolute inset-y-5 left-1/2 hidden w-px bg-white/[0.04] lg:block" />

      {/* Top Editorial Telemetry Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={ready && !exiting ? { opacity: 1, y: 0 } : { opacity: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-9"
      >
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-mist">
          <span className="h-2 w-2 animate-pulse rounded-full bg-crimson-2" />
          <span>EDITION 01 · {profile.location}</span>
          <span className="hidden text-white/25 md:inline">|</span>
          <span className="hidden text-smoke md:inline">22.7196° N · 75.8577° E</span>
        </div>
        <button
          type="button"
          onClick={handleEnter}
          className="shrink-0 whitespace-nowrap rounded-full border border-white/20 bg-black/50 px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-mist transition hover:border-bone hover:text-bone"
        >
          SKIP INTRO →
        </button>
      </motion.div>

      {/* Split Editorial Title Header (cleanly anchored above the portrait) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={ready && !exiting ? { opacity: 1, y: 0 } : { opacity: 0 }}
        transition={{ duration: 0.65, delay: 0.08, ease: EASE }}
        className="pointer-events-none relative z-20 flex flex-col items-center px-6 pt-16 text-center sm:pt-20"
      >
        <p className="font-serif text-lg italic tracking-wide text-mist sm:text-2xl">
          The Digital Identity of
        </p>
        <div className="mt-1 flex flex-wrap items-baseline justify-center gap-x-4 sm:gap-x-6">
          <h1
            className="font-display leading-[0.82] tracking-[0.04em] text-bone"
            style={{ fontSize: 'clamp(3.8rem, 11vw, 8.6rem)' }}
          >
            {profile.firstName}
          </h1>
          <span
            className="font-serif italic leading-none text-bone/90"
            style={{ fontSize: 'clamp(2.8rem, 7.5vw, 6.2rem)' }}
          >
            Agrawal
          </span>
        </div>
        <p className="mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.42em] text-crimson-2 sm:text-xs">
          {profile.seriesTag} · {experience[0].company}
        </p>
      </motion.div>

      {/* Center Studio Portrait Cutout (clean bottom dock below, zero shirt overlap) */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-[76px] z-10 mx-auto flex h-[54vh] max-w-[920px] items-end justify-center sm:bottom-[86px] sm:h-[58vh]"
        initial={{ opacity: 0, scale: 1.07, y: 36 }}
        animate={ready && !exiting ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.72, delay: 0.06, ease: EASE }}
      >
        <div
          className="relative flex h-full w-full items-end justify-center transition-transform duration-200 ease-out"
          style={{
            transform: 'translate3d(calc(var(--ox, 0) * 10px), calc(var(--oy, 0) * 6px), 0)',
          }}
        >
          <div
            aria-hidden
            className="orbit-cw absolute bottom-[6%] left-1/2 h-[74%] w-[min(78vw,460px)] rounded-full border border-dashed border-white/15"
          />
          <div
            aria-hidden
            className="orbit-ccw absolute bottom-[11%] left-1/2 h-[60%] w-[min(64vw,370px)] rounded-full border border-dotted border-white/15"
          />
          <img
            src={profile.portrait.src}
            srcSet={profile.portrait.srcSet}
            sizes="(max-width: 768px) 100vw, 880px"
            alt={profile.portrait.alt}
            className="relative h-full w-auto max-w-none object-contain object-bottom [mask-image:linear-gradient(to_bottom,black_70%,transparent_98%)]"
          />
          {ready && !exiting && (
            <div
              aria-hidden
              className="hero-scan pointer-events-none absolute inset-x-[26%] top-[6%] h-[2px]"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(255,255,255,0.75), #ffffff, rgba(255,255,255,0.75), transparent)',
              }}
            />
          )}
        </div>
      </motion.div>

      {/* Bottom Editorial Action Dock (never collides with shirt/portrait) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={ready && !exiting ? { opacity: 1, y: 0 } : { opacity: 0 }}
        transition={{ duration: 0.55, delay: 0.16, ease: EASE }}
        className="absolute inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#07070c]/90 px-5 py-4 sm:px-10 sm:py-5"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          {/* Discipline Index */}
          <div className="hidden flex-wrap items-center gap-6 md:flex">
            {DISCIPLINES.map((d) => (
              <span key={d.num} className="flex items-center gap-2 text-xs">
                <span className="font-mono text-[10px] font-bold text-crimson-2">{d.num}</span>
                <span className="font-medium tracking-wide text-silver">{d.label}</span>
              </span>
            ))}
          </div>

          <p className="text-xs font-medium tracking-wide text-silver md:hidden">
            Full-Stack · Agentic AI · Keys
          </p>

          <Magnetic>
            <button
              type="button"
              data-cursor="play"
              onClick={handleEnter}
              className="group inline-flex items-center gap-3 rounded-full bg-bone px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-ink shadow-[0_0_32px_rgba(244,241,236,0.18)] transition hover:bg-white sm:px-8 sm:text-sm"
            >
              <span className="text-sm text-crimson transition-transform duration-300 group-hover:translate-x-0.5">▶</span>
              <span>WATCH THE SERIES</span>
            </button>
          </Magnetic>
        </div>
      </motion.div>
    </motion.div>
  );
}
