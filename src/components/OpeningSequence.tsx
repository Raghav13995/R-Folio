import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { motion } from 'framer-motion';
import { profile } from '../data/portfolio';
import { useSoundtrack } from '../hooks/soundtrack';
import { useReducedMotionPref } from '../hooks/useMedia';
import { EASE, Magnetic } from './fx';

/**
 * Editorial Mixed-Media Zine Opening Cover:
 * 1) Fast 000 -> 100 preloader + SVG "R" monogram stroke reveal
 * 2) Dual Split-Curtain parting into a large-scale magazine collage cover:
 *    - Large full-presence cutout portrait (68-74vh) with warm paper sticker outline
 *    - Colossal "RAGHAV" overlapping behind cap, italic "Agrawal", torn kraft paper, masking tape
 *    - Architectural blueprint drafts, serrated "ED. 01 / INDORE" seal, centered "▶ WATCH THE SERIES"
 */
export default function OpeningSequence({
  theme,
  onToggleTheme,
  onDone,
}: {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onDone: () => void;
}) {
  const reduced = useReducedMotionPref();
  const [count, setCount] = useState(reduced ? 100 : 0);
  const [ready, setReady] = useState(reduced);
  const [exiting, setExiting] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const soundtrack = useSoundtrack();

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
    soundtrack.enterWithRiff();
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
      className="fixed inset-0 z-[120] overflow-hidden bg-ink"
      style={{ '--ox': '0', '--oy': '0' } as Record<string, string>}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      role="dialog"
      aria-label="Opening titles"
    >
      {/* Dual Split-Curtain Panels + GTA Shutter Flash */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-50 bg-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: exiting ? 0.42 : 0 }}
        transition={{ duration: 0.14 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-40 w-1/2 border-r border-white/[0.06] bg-ink-2"
        initial={{ x: '0%' }}
        animate={{ x: exiting ? '-100%' : ready ? '-100%' : '0%' }}
        transition={{ duration: 0.55, ease: EASE }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-40 w-1/2 border-l border-white/[0.06] bg-ink-2"
        initial={{ x: '0%' }}
        animate={{ x: exiting ? '100%' : ready ? '100%' : '0%' }}
        transition={{ duration: 0.55, ease: EASE }}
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

      {/* Subtle Drafting Backdrop + Architectural Grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            theme === 'light'
              ? 'radial-gradient(64% 60% at 50% 48%, rgba(255,255,255,0.65) 0%, rgba(246,243,236,0.3) 65%, #ebe4d6 100%)'
              : 'radial-gradient(64% 60% at 50% 48%, rgba(255,255,255,0.065) 0%, rgba(12,12,15,0.6) 65%, #08080a 100%)',
        }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-white/[0.08] sm:block" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[44%] hidden h-px bg-white/[0.08] sm:block" />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[48%] h-[min(90vw,780px)] w-[min(90vw,780px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[48%] h-[min(66vw,540px)] w-[min(66vw,540px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/[0.06]"
      />

      {/* Corner Architectural Wireframe Drawings */}
      <svg
        aria-hidden
        viewBox="0 0 260 220"
        className="pointer-events-none absolute right-0 top-0 hidden h-56 w-64 text-bone/[0.07] md:block"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <rect x="40" y="18" width="190" height="170" />
        <line x1="40" y1="88" x2="230" y2="88" />
        <line x1="135" y1="18" x2="135" y2="188" />
        <path d="M135 88 A40 40 0 0 1 175 128" strokeDasharray="3 3" />
        <rect x="160" y="34" width="54" height="38" />
        <line x1="20" y1="18" x2="20" y2="188" strokeDasharray="2 4" />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 260 200"
        className="pointer-events-none absolute bottom-10 left-0 hidden h-52 w-64 text-bone/[0.07] md:block"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <rect x="20" y="20" width="190" height="160" />
        <line x1="115" y1="20" x2="115" y2="180" />
        <line x1="20" y1="110" x2="210" y2="110" />
        <circle cx="70" cy="65" r="24" strokeDasharray="3 3" />
        <rect x="132" y="124" width="60" height="40" />
      </svg>

      {/* Subtle GTA Corner HUD Left ($ 1,000+ DSA + 5 Prestige Stars) & Audio/Theme/Skip Right */}
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={ready && !exiting ? { opacity: 1, x: 0 } : { opacity: 0 }}
        transition={{ duration: 0.45, delay: 0.1, ease: EASE }}
        className="absolute left-5 top-5 z-30 hidden sm:left-8 sm:top-6 sm:block"
      >
        <div className="flex items-center gap-2 font-display text-xl tracking-wider text-emerald-400">
          <span>$ 1,000+ DSA</span>
        </div>
        <div className="mt-0.5 flex items-center gap-1 text-xs text-amber-400" aria-label="5 stars">
          {'★★★★★'.split('').map((s, idx) => (
            <span key={idx}>{s}</span>
          ))}
          <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.22em] text-mist">RESPECT +</span>
        </div>
      </motion.div>
      <div className="absolute right-5 top-5 z-30 flex items-center gap-2 sm:right-8 sm:top-7">
        <button
          type="button"
          onClick={soundtrack.toggle}
          aria-label={soundtrack.playing ? 'Mute GTA soundtrack' : 'Play GTA soundtrack'}
          className="shrink-0 whitespace-nowrap rounded-full border border-white/20 bg-black/55 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-bone transition hover:border-crimson-2"
        >
          {soundtrack.playing ? '🎮 GTA ON' : '🎮 MUSIC'}
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          className="shrink-0 whitespace-nowrap rounded-full border border-white/20 bg-black/55 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-bone transition hover:border-crimson-2"
        >
          {theme === 'dark' ? '☀ LIGHT' : '☾ DARK'}
        </button>
        <button
          type="button"
          onClick={handleEnter}
          className="shrink-0 whitespace-nowrap rounded-full border border-white/20 bg-black/55 px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-mist transition hover:border-bone hover:text-bone"
        >
          SKIP INTRO →
        </button>
      </div>

      {/* Upper Typography Layer ("The Digital Identity of / RAGHAV") */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={ready && !exiting ? { opacity: 1, y: 0 } : { opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.04, ease: EASE }}
        className="pointer-events-none relative z-10 flex flex-col items-center px-4 pt-12 text-center sm:pt-10"
        style={{
          transform: 'translate3d(calc(var(--ox, 0) * -10px), calc(var(--oy, 0) * -6px), 0)',
        }}
      >
        <p className="font-serif text-xl italic tracking-wide text-bone/90 sm:text-2xl md:text-3xl">
          The Digital Identity of
        </p>

        <div className="relative mt-0.5 inline-flex items-center justify-center">
          <h1
            className="select-none font-display leading-[0.82] tracking-[0.04em] text-bone"
            style={{ fontSize: 'clamp(5rem, 17vw, 15rem)' }}
          >
            {profile.firstName}
          </h1>

          {/* Translucent Masking Tape Strip over bottom-left of RAGHAV */}
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-2 -left-4 hidden h-8 w-28 -rotate-6 border-y border-white/15 bg-white/[0.11] sm:block md:w-36"
          />

          {/* Orbit Blueprint Circle upper-left */}
          <div
            aria-hidden
            className="pointer-events-none absolute -left-10 -top-4 hidden h-20 w-20 rounded-full border border-white/15 sm:block"
          />

          {/* Jagged Stamp Seal beside V of RAGHAV */}
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-4 -right-6 hidden h-22 w-22 rotate-6 flex-col items-center justify-center rounded-full border-2 border-dashed border-bone/35 bg-ink-2/95 text-center shadow-lg sm:flex md:-right-14 md:h-24 md:w-24"
          >
            <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-bone">ED. 01</span>
            <span className="my-1 h-px w-10 bg-white/30" />
            <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-mist">INDORE</span>
          </div>
        </div>
      </motion.div>

      {/* Large Full-Presence Studio Portrait Layer anchored to bottom (fills ~70vh cleanly) */}
      <motion.div
        initial={{ opacity: 0, scale: 1.05, y: 28 }}
        animate={ready && !exiting ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0 }}
        transition={{ duration: 0.72, delay: 0.1, ease: EASE }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto flex h-[60vh] w-full max-w-6xl items-end justify-center sm:h-[67vh] md:h-[71vh]"
        style={{
          transform: 'translate3d(calc(var(--ox, 0) * 10px), calc(var(--oy, 0) * 6px), 0)',
        }}
      >
        {/* Subtle Halftone Dot Disc left of torso */}
        <svg
          aria-hidden
          viewBox="0 0 120 120"
          className="absolute bottom-[24%] left-[10%] hidden h-32 w-32 text-bone/[0.14] sm:block md:left-[18%] md:h-40 md:w-40"
        >
          <defs>
            <pattern id="zine-halftone" width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.15" fill="currentColor" />
            </pattern>
          </defs>
          <circle cx="60" cy="60" r="56" fill="url(#zine-halftone)" />
        </svg>

        {/* Warm Torn Kraft Paper Scrap tucked behind right side of white tee */}
        <svg
          aria-hidden
          viewBox="0 0 130 260"
          className="absolute bottom-[8%] right-[18%] hidden h-[64%] w-28 text-[#cbb698]/90 sm:block md:right-[24%] md:w-32"
        >
          <polygon
            fill="currentColor"
            points="14,6 102,0 116,26 106,58 122,94 110,136 120,178 104,220 114,254 8,260 18,208 6,154 20,100 4,50"
          />
          <line x1="28" y1="26" x2="28" y2="236" stroke="#8a7456" strokeOpacity="0.22" strokeWidth="1" />
          <line x1="56" y1="16" x2="56" y2="244" stroke="#8a7456" strokeOpacity="0.16" strokeWidth="1" />
        </svg>

        {/* Sweeping Serif "Agrawal" + Crisp "THE SERIES" */}
        <div className="pointer-events-none absolute right-[4%] top-[20%] z-30 hidden text-left md:block lg:right-[7%]">
          <p className="font-serif text-5xl italic leading-none text-bone lg:text-7xl">
            Agrawal
          </p>
          <div className="mt-2 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-crimson-2" />
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.42em] text-crimson-2">
              {profile.seriesTag}
            </p>
          </div>
        </div>

        {/* Left Side Minimal Collage Note */}
        <div className="pointer-events-none absolute bottom-[34%] left-[4%] z-30 hidden border-l border-white/25 pl-3 text-left lg:block xl:left-[7%]">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-crimson-2">PORTFOLIO CUT</p>
          <p className="mt-0.5 font-serif text-lg italic text-silver">Build · Scale · Express</p>
        </div>

        {/* Large Crisp Portrait + Warm Paper Zine Sticker Outline with GTA Ken-Burns drift */}
        <div className="gta-drift relative flex h-full items-end justify-center">
          <img
            src="/assets/portrait-sticker-720.webp"
            alt=""
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 scale-[1.012] object-contain object-bottom"
          />
          <img
            src={profile.portrait.src}
            srcSet={profile.portrait.srcSet}
            sizes="(max-width: 768px) 98vw, 960px"
            alt={profile.portrait.alt}
            className="relative h-full w-auto max-w-none object-contain object-bottom"
          />
        </div>
      </motion.div>

      {/* Rich Bottom Gradient Scrim + Centered "WATCH THE SERIES" */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-32 bg-gradient-to-t from-ink via-ink/80 to-transparent"
      />

      {/* Mobile Agrawal subtitle cleanly anchored over bottom scrim */}
      <div className="pointer-events-none absolute inset-x-0 bottom-20 z-30 flex justify-center px-4 md:hidden">
        <div className="rounded-2xl border border-white/15 bg-ink-2/90 px-5 py-1.5 text-center shadow-lg">
          <p className="font-serif text-2xl italic leading-tight text-bone">Agrawal</p>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.35em] text-crimson-2">
            {profile.seriesTag}
          </p>
        </div>
      </div>

      {/* Bottom-Right Subtle Four-Point Star Ornament */}
      <svg
        aria-hidden
        viewBox="0 0 32 32"
        className="pointer-events-none absolute bottom-7 right-7 z-30 hidden h-7 w-7 text-bone/30 sm:block"
        fill="currentColor"
      >
        <path d="M16 0 L19 13 L32 16 L19 19 L16 32 L13 19 L0 16 L13 13 Z" />
      </svg>

      {/* Centered "WATCH THE SERIES" Action Button */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={ready && !exiting ? { opacity: 1, y: 0 } : { opacity: 0 }}
        transition={{ duration: 0.55, delay: 0.18, ease: EASE }}
        className="absolute inset-x-0 bottom-5 z-30 flex justify-center px-4 sm:bottom-6"
      >
        <Magnetic>
          <button
            type="button"
            data-cursor="play"
            onClick={handleEnter}
            className="sticker-pop group inline-flex items-center gap-3 rounded-full border border-white/25 bg-bone px-9 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-ink shadow-[0_14px_40px_rgba(0,0,0,0.45)] transition hover:opacity-90 sm:px-11 sm:py-4 sm:text-sm"
          >
            <span className="text-sm text-crimson transition-transform duration-300 group-hover:translate-x-0.5">▶</span>
            <span>WATCH THE SERIES</span>
          </button>
        </Magnetic>
      </motion.div>
    </motion.div>
  );
}
