import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { profile } from '../data/portfolio';
import { useFinePointer, useReducedMotionPref } from '../hooks/useMedia';
import { EASE, Magnetic } from './fx';

/**
 * Punchy cinematic opening sequence with 3D portrait parallax,
 * layered watermark typography, orbital rim light, and fast reveal.
 */
const TIMELINE = [
  { at: 180, beat: 1 }, // studio slate & laser sweep
  { at: 1050, beat: 2 }, // giant title reveal
  { at: 1650, beat: 3 }, // THE SERIES + watermark
  { at: 2150, beat: 4 }, // 3D portrait rise + rim halo
  { at: 2800, beat: 5 }, // tagline chips
  { at: 3250, beat: 6 }, // ▶ ENTER CTA
];

export default function OpeningSequence({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotionPref();
  const fine = useFinePointer();
  const [beat, setBeat] = useState(reduced ? 6 : 0);

  // Smooth 3D pointer parallax on the portrait
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 75, damping: 20 });
  const py = useSpring(my, { stiffness: 75, damping: 20 });
  const imgX = useTransform(px, [-1, 1], [-14, 14]);
  const imgY = useTransform(py, [-1, 1], [-8, 8]);
  const rotY = useTransform(px, [-1, 1], [-5, 5]);
  const rotX = useTransform(py, [-1, 1], [4, -4]);
  const bgTextX = useTransform(px, [-1, 1], [18, -18]);

  useEffect(() => {
    if (reduced) return;
    const timers = TIMELINE.map(({ at, beat }) => window.setTimeout(() => setBeat(beat), at));
    return () => timers.forEach(clearTimeout);
  }, [reduced]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[120] overflow-hidden bg-[#050508]"
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.65, ease: EASE }}
      role="dialog"
      aria-label="Opening titles"
      onPointerMove={(e) => {
        if (!fine) return;
        mx.set((e.clientX / window.innerWidth) * 2 - 1);
        my.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
    >
      {/* Letterbox bars */}
      <motion.div className="absolute inset-x-0 top-0 z-30 h-[5.5vh] bg-black" initial={{ y: 0 }} animate={{ y: beat >= 6 ? '-100%' : 0 }} transition={{ duration: 0.9, ease: EASE }} />
      <motion.div className="absolute inset-x-0 bottom-0 z-30 h-[5.5vh] bg-black" initial={{ y: 0 }} animate={{ y: beat >= 6 ? '100%' : 0 }} transition={{ duration: 0.9, ease: EASE }} />

      {/* Dual-tone Aura Backdrop */}
      <motion.div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 50% at 50% 52%, var(--aura-glow), transparent 72%), radial-gradient(40% 40% at 25% 75%, var(--aura-glow-2), transparent 70%)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: beat >= 2 ? 1 : 0 }}
        transition={{ duration: 1 }}
      />

      {/* Film Slate Corner Metadata */}
      <div className="absolute left-4 top-[calc(5.5vh+12px)] z-40 hidden items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-smoke sm:flex">
        <span className="h-2 w-2 animate-pulse rounded-full bg-crimson-2" />
        <span>SCENE 01 · TAKE 2026</span>
      </div>

      {/* Studio Slate (Beat 1) */}
      <AnimatePresence>
        {beat === 1 && (
          <motion.div
            key="studio"
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 px-4 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.35 }}
          >
            <motion.p
              className="font-mono text-xs font-bold text-bone sm:text-sm"
              initial={{ letterSpacing: '0.2em', opacity: 0 }}
              animate={{ letterSpacing: '0.55em', opacity: 1 }}
              transition={{ duration: 0.75, ease: EASE }}
            >
              {profile.originalLabel}
            </motion.p>
            <motion.span
              className="h-[2px] w-48 rounded-full bg-gradient-to-r from-transparent via-crimson-2 to-transparent"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, ease: EASE }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Layer 1 (Behind Portrait): Giant Outlined Kinetic Watermark */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden"
        style={{ x: bgTextX }}
        initial={{ opacity: 0 }}
        animate={beat >= 3 ? { opacity: 0.55 } : { opacity: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <span className="text-outline select-none font-display leading-none tracking-[0.06em]" style={{ fontSize: 'clamp(7rem, 28vw, 24rem)' }}>
          {profile.firstName}
        </span>
      </motion.div>

      {/* Layer 2: 3D Parallax Portrait + Orbital Halo */}
      <motion.div
        className="absolute inset-x-0 bottom-0 z-[2] mx-auto flex h-[66vh] max-w-[920px] items-end justify-center"
        initial={{ opacity: 0, y: 50, scale: 0.92 }}
        animate={beat >= 4 ? { opacity: 1, y: 0, scale: 1 } : {}}
        transition={{ duration: 1.0, ease: EASE }}
      >
        <motion.div
          className="relative flex h-full w-full items-end justify-center"
          style={{ x: imgX, y: imgY, rotateY: rotY, rotateX: rotX, transformPerspective: 1200 }}
        >
          {/* Glowing orbital ring behind portrait */}
          <div
            aria-hidden
            className="absolute bottom-[10%] left-1/2 h-[68%] w-[min(78vw,460px)] -translate-x-1/2 rounded-full border border-crimson-2/35 shadow-[0_0_90px_var(--aura-glow),inset_0_0_50px_var(--aura-glow-2)]"
          />
          <div
            aria-hidden
            className="absolute bottom-[14%] left-1/2 h-[56%] w-[min(64vw,380px)] -translate-x-1/2 rounded-full border border-dashed border-white/15"
          />

          {/* Chromatic echo silhouette behind main cutout */}
          <img
            src={profile.portrait.src}
            alt=""
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-[48%] object-contain object-bottom opacity-25 blur-[2px] brightness-0 invert [mask-image:linear-gradient(to_bottom,black_55%,transparent_96%)]"
            style={{ filter: 'drop-shadow(0 0 28px var(--aura-primary))' }}
          />

          {/* Crisp main studio cutout */}
          <img
            src={profile.portrait.src}
            srcSet={profile.portrait.srcSet}
            sizes="(max-width: 768px) 100vw, 900px"
            alt={profile.portrait.alt}
            className="relative h-full w-auto max-w-none object-contain object-bottom drop-shadow-[0_24px_50px_rgba(0,0,0,0.85)] [mask-image:linear-gradient(to_bottom,black_62%,transparent_97%)]"
          />
        </motion.div>
      </motion.div>

      <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] bg-[radial-gradient(75%_65%_at_50%_42%,transparent_35%,rgba(5,5,8,0.82)_100%)]" />

      {/* Layer 3: Foreground Title Stack */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center">
        <motion.h1
          className="font-display leading-[0.82] text-bone drop-shadow-[0_10px_40px_rgba(0,0,0,0.9)]"
          style={{ fontSize: 'clamp(4.4rem, 17vw, 13.5rem)' }}
          initial={{ opacity: 0, scale: 1.22, letterSpacing: '0.35em' }}
          animate={beat >= 2 ? { opacity: 1, scale: 1, letterSpacing: '0.04em', y: beat >= 4 ? '-29vh' : 0 } : {}}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <span className="shimmer-text">{profile.firstName}</span>
        </motion.h1>
        <motion.p
          className="mt-1 font-sans text-xs font-bold text-crimson-2 [text-shadow:0_2px_20px_rgba(0,0,0,0.95)] sm:text-base"
          initial={{ opacity: 0, letterSpacing: '1.1em' }}
          animate={beat >= 3 ? { opacity: 1, letterSpacing: '0.62em', y: beat >= 4 ? '-29vh' : 0 } : {}}
          transition={{ duration: 0.8, ease: EASE }}
        >
          {profile.seriesTag}
        </motion.p>
      </div>

      {/* Role Chips + Enter CTA */}
      <div className="absolute inset-x-0 bottom-[7vh] z-20 flex flex-col items-center gap-5 px-4 text-center">
        <motion.div
          className="flex flex-wrap justify-center gap-2"
          initial={{ opacity: 0, y: 12 }}
          animate={beat >= 5 ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, ease: EASE }}
        >
          {[...profile.tagline, 'Keys & Reels'].map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/20 bg-black/65 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-bone backdrop-blur-sm sm:text-xs"
            >
              {tag}
            </span>
          ))}
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.88 }} animate={beat >= 6 ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 0.5, ease: EASE }}>
          <Magnetic>
            <button
              type="button"
              data-cursor="play"
              onClick={onDone}
              tabIndex={beat >= 6 ? 0 : -1}
              className="sticker-pop group flex items-center gap-3 rounded-full border border-white/25 bg-bone px-8 py-3.5 font-sans text-sm font-bold tracking-wide text-ink transition hover:bg-white sm:px-10 sm:py-4 sm:text-base"
            >
              <span className="text-base text-crimson transition-transform group-hover:scale-125">▶</span>
              <span>WATCH THE SERIES</span>
            </button>
          </Magnetic>
        </motion.div>
      </div>

      <button
        type="button"
        onClick={onDone}
        className="absolute right-4 top-[calc(5.5vh+12px)] z-40 rounded-full border border-white/20 bg-black/50 px-4 py-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-mist transition hover:border-white/60 hover:text-bone"
      >
        SKIP INTRO →
      </button>
    </motion.div>
  );
}
