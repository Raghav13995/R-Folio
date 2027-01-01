import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { profile } from '../data/portfolio';
import { useReducedMotionPref } from '../hooks/useMedia';
import { EASE, Magnetic } from './fx';

/**
 * Awwwards/Codrops-inspired 60fps opening sequence:
 * 1) High-speed 00 -> 100 numeric scroller + SVG "R" monogram stroke draw
 * 2) Dual split-curtain reveal uncovering the studio portrait, giant kinetic watermark, and CTA
 * 3) Fast hardware-accelerated curtain wipe exit (translate3d only — zero drop-shadow/blur lag)
 */
export default function OpeningSequence({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotionPref();
  const [count, setCount] = useState(reduced ? 100 : 0);
  const [ready, setReady] = useState(reduced);
  const [exiting, setExiting] = useState(false);

  // Smooth 00 -> 100 counter over ~1.05s
  useEffect(() => {
    if (reduced) return;
    const duration = 1050;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setReady(true);
      }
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
    window.setTimeout(onDone, 480);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') handleEnter();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <motion.div
      className="fixed inset-0 z-[120] overflow-hidden bg-[#050508]"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      role="dialog"
      aria-label="Opening titles"
    >
      {/* Dual Split-Curtain Panels that part outward on exit */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2 border-r border-white/[0.06] bg-[#07070b]"
        initial={{ x: '0%' }}
        animate={{ x: exiting ? '-100%' : ready ? '-100%' : '0%' }}
        transition={{ duration: 0.65, ease: EASE }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-30 w-1/2 border-l border-white/[0.06] bg-[#07070b]"
        initial={{ x: '0%' }}
        animate={{ x: exiting ? '100%' : ready ? '100%' : '0%' }}
        transition={{ duration: 0.65, ease: EASE }}
      />

      {/* Preloader Seam Overlay (visible while counting 00 -> 100) */}
      {!ready && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-6 text-center">
          <svg viewBox="0 0 64 64" className="mb-6 h-14 w-14" aria-hidden>
            <motion.path
              d="M18 50V14h15c7.5 0 12 4 12 10.5S40.5 35 33 35H18m14 0 14 15"
              fill="none"
              stroke="#ff3d5a"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: EASE }}
            />
          </svg>
          <p className="font-mono text-[11px] font-bold tracking-[0.45em] text-mist">{profile.originalLabel}</p>
          <p className="mt-4 font-display text-6xl tabular-nums leading-none text-bone sm:text-7xl">
            {String(count).padStart(3, '0')}
          </p>
          <div className="mt-4 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-crimson-2 transition-[width] duration-75" style={{ width: `${count}%` }} />
          </div>
        </div>
      )}

      {/* Stage revealed once split curtains slide open */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 50% at 50% 52%, var(--aura-glow), transparent 72%), radial-gradient(40% 40% at 25% 75%, var(--aura-glow-2), transparent 70%)',
        }}
      />

      {/* Overhead spotlight cone */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-full opacity-30"
        style={{
          clipPath: 'polygon(42% 0%, 58% 0%, 82% 100%, 18% 100%)',
          background: 'linear-gradient(180deg, var(--aura-glow) 0%, transparent 85%)',
        }}
      />

      {/* Top metadata bar */}
      <div className="absolute inset-x-0 top-0 z-40 flex items-center justify-between px-5 pt-5 sm:px-8">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-mist">
          <span className="h-2 w-2 rounded-full bg-crimson-2" />
          <span>SCENE 01 · TAKE 2026</span>
        </div>
        <button
          type="button"
          onClick={handleEnter}
          className="rounded-full border border-white/20 bg-black/60 px-4 py-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-mist transition hover:border-white/60 hover:text-bone"
        >
          SKIP →
        </button>
      </div>

      {/* Giant Outlined Watermark behind portrait */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden"
        initial={{ opacity: 0, scale: 1.06 }}
        animate={ready && !exiting ? { opacity: 0.45, scale: 1 } : { opacity: 0 }}
        transition={{ duration: 0.65, ease: EASE }}
      >
        <span className="text-outline select-none font-display leading-none tracking-[0.06em]" style={{ fontSize: 'clamp(7rem, 28vw, 24rem)' }}>
          {profile.firstName}
        </span>
      </motion.div>

      {/* Studio Portrait & Orbital Halo (single crisp <img>, pure GPU transform/opacity) */}
      <motion.div
        className="absolute inset-x-0 bottom-0 z-[2] mx-auto flex h-[66vh] max-w-[920px] items-end justify-center"
        initial={{ opacity: 0, y: 36 }}
        animate={ready && !exiting ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.65, ease: EASE }}
      >
        <div className="relative flex h-full w-full items-end justify-center">
          <div
            aria-hidden
            className="absolute bottom-[10%] left-1/2 h-[68%] w-[min(78vw,460px)] -translate-x-1/2 rounded-full border border-crimson-2/35 shadow-[0_0_80px_var(--aura-glow)]"
          />
          <div
            aria-hidden
            className="absolute bottom-[14%] left-1/2 h-[56%] w-[min(64vw,380px)] -translate-x-1/2 rounded-full border border-dashed border-white/15"
          />
          <img
            src={profile.portrait.src}
            srcSet={profile.portrait.srcSet}
            sizes="(max-width: 768px) 100vw, 900px"
            alt={profile.portrait.alt}
            className="relative h-full w-auto max-w-none object-contain object-bottom [mask-image:linear-gradient(to_bottom,black_64%,transparent_97%)]"
          />
        </div>
      </motion.div>

      <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] bg-[radial-gradient(75%_65%_at_50%_42%,transparent_35%,rgba(5,5,8,0.8)_100%)]" />

      {/* Title Lockup */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-[11vh] z-10 flex flex-col items-center px-4 text-center"
        initial={{ opacity: 0, y: 18 }}
        animate={ready && !exiting ? { opacity: 1, y: 0 } : { opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
      >
        <h1 className="font-display leading-[0.82] tracking-[0.04em] text-bone" style={{ fontSize: 'clamp(4rem, 15vw, 11rem)' }}>
          {profile.firstName}
        </h1>
        <p className="mt-1 font-sans text-xs font-bold tracking-[0.62em] text-crimson-2 sm:text-base">{profile.seriesTag}</p>
      </motion.div>

      {/* Role Chips + Enter CTA */}
      <motion.div
        className="absolute inset-x-0 bottom-[6vh] z-20 flex flex-col items-center gap-4 px-4 text-center"
        initial={{ opacity: 0, y: 18 }}
        animate={ready && !exiting ? { opacity: 1, y: 0 } : { opacity: 0 }}
        transition={{ duration: 0.55, delay: 0.18, ease: EASE }}
      >
        <div className="flex flex-wrap justify-center gap-2">
          {[...profile.tagline, 'Keys & Reels'].map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/20 bg-black/70 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-bone sm:text-xs"
            >
              {tag}
            </span>
          ))}
        </div>

        <Magnetic>
          <button
            type="button"
            data-cursor="play"
            onClick={handleEnter}
            className="sticker-pop group flex items-center gap-3 rounded-full border border-white/25 bg-bone px-8 py-3.5 font-sans text-sm font-bold tracking-wide text-ink transition hover:bg-white sm:px-10 sm:py-4 sm:text-base"
          >
            <span className="text-base text-crimson transition-transform group-hover:scale-125">▶</span>
            <span>WATCH THE SERIES</span>
          </button>
        </Magnetic>
      </motion.div>
    </motion.div>
  );
}
