import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { profile } from '../data/portfolio';
import { useSoundtrack } from '../hooks/soundtrack';
import { useReducedMotionPref } from '../hooks/useMedia';
import { EASE, Magnetic } from './fx';

/**
 * Gen-Z Editorial Zine Cover — "Opening Sequence v2" (Netflix cut)
 * - 3D tilt parallax (mouse + device orientation)
 * - Kinetic per-letter display type + chromatic glitch
 * - GTA HUD: animated stars, ticking cash, respect pulse, EQ bars
 * - Sticker/tapes/barcode/halftone collage + grain/scanline
 * - Magnetic shimmer CTA + marquee ticker
 * - NETFLIX: TA-DUM sting, crimson ribbon reveal, brand flash,
 *   cinematic letterbox (preloader-only), Skip Intro pill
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
  const [cash, setCash] = useState(reduced ? 1000 : 0);
  const [brandFlash, setBrandFlash] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const soundtrack = useSoundtrack();

  // 3D tilt motion values (normalized -1..1)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [8, -8]), { stiffness: 140, damping: 18 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-10, 10]), { stiffness: 140, damping: 18 });
  const glareX = useTransform(mx, [-1, 1], ['10%', '90%']);
  const glareY = useTransform(my, [-1, 1], ['10%', '90%']);

  useEffect(() => {
    if (reduced) return;
    const duration = 1050;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * 100));
      setCash(Math.round(eased * 1000));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setReady(true);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const handleEnter = () => {
    if (exiting) return;
    if (!reduced) {
      playTaDum();
      setBrandFlash(true);
      window.setTimeout(() => setBrandFlash(false), 320);
    }
    soundtrack.enterWithRiff();
    if (reduced) {
      onDone();
      return;
    }
    setExiting(true);
    window.setTimeout(onDone, 520);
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
    mx.set(nx);
    my.set(ny);
  };

  const onPointerLeave = () => {
    mx.set(0);
    my.set(0);
    stageRef.current?.style.setProperty('--ox', '0');
    stageRef.current?.style.setProperty('--oy', '0');
  };

  // Device orientation for mobile parallax
  useEffect(() => {
    if (reduced) return;
    const onOrient = (ev: DeviceOrientationEvent) => {
      if (ev.gamma == null || ev.beta == null) return;
      const nx = Math.max(-1, Math.min(1, ev.gamma / 30));
      const ny = Math.max(-1, Math.min(1, (ev.beta - 45) / 30));
      mx.set(nx);
      my.set(ny);
      stageRef.current?.style.setProperty('--ox', nx.toFixed(3));
      stageRef.current?.style.setProperty('--oy', ny.toFixed(3));
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [mx, my, reduced]);

  const firstLetters = profile.firstName.split('');

  return (
    <motion.div
      ref={stageRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="fixed inset-0 z-[120] overflow-hidden bg-ink [perspective:1400px]"
      style={{ '--ox': '0', '--oy': '0' } as Record<string, string>}
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(6px)' }}
      transition={{ duration: 0.4, ease: EASE }}
      role="dialog"
      aria-label="Opening titles"
    >
      {/* NETFLIX: brand flash (crimson + monogram) */}
      <AnimatePresence>
        {brandFlash && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-[#e50914]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
          >
            <motion.span
              className="font-display text-[28vw] leading-none text-black"
              initial={{ scale: 1.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.28, ease: EASE }}
            >
              {profile.firstName?.[0] ?? 'N'}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* White flash */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-50 bg-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: exiting ? 0.5 : 0 }}
        transition={{ duration: 0.14 }}
      />

      {/* NETFLIX: crimson ribbon sweep — retracts as curtains open */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-40 w-full origin-left bg-[#e50914]"
        initial={{ scaleX: 1 }}
        animate={{ scaleX: ready ? 0 : 1 }}
        transition={{ duration: 0.55, ease: EASE, delay: ready ? 0.1 : 0 }}
      />

      {/* Split curtains */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-40 w-1/2 border-r border-white/[0.06] bg-ink-2"
        initial={{ x: '0%' }}
        animate={{ x: ready ? '-100%' : '0%' }}
        transition={{ duration: 0.65, ease: EASE, delay: 0.25 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-40 w-1/2 border-l border-white/[0.06] bg-ink-2"
        initial={{ x: '0%' }}
        animate={{ x: ready ? '100%' : '0%' }}
        transition={{ duration: 0.65, ease: EASE, delay: 0.25 }}
      />

      {/* NETFLIX: letterbox bars — preloader-only, retract to 0% when ready
          so they never cover HUD / CTA / Skip Intro */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-[45] bg-black"
        initial={{ height: '12%' }}
        animate={{ height: ready ? '0%' : '12%' }}
        transition={{ duration: 0.6, ease: EASE }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[45] bg-black"
        initial={{ height: '12%' }}
        animate={{ height: ready ? '0%' : '12%' }}
        transition={{ duration: 0.6, ease: EASE }}
      />

      {/* Preloader */}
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
          <p className="font-mono text-[10px] font-bold tracking-[0.45em] text-mist">
            {profile.originalLabel}
          </p>
          <p className="mt-3 font-display text-6xl tabular-nums leading-none text-bone sm:text-7xl">
            {String(count).padStart(3, '0')}
          </p>
          <div className="mt-4 h-[3px] w-40 overflow-hidden rounded-full bg-white/10">
            <motion.div className="h-full bg-crimson-2" style={{ width: `${count}%` }} />
          </div>
        </div>
      )}

      {/* Backdrop gradients */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            theme === 'light'
              ? 'radial-gradient(64% 60% at 50% 48%, rgba(255,255,255,0.65) 0%, rgba(246,243,236,0.3) 65%, #ebe4d6 100%)'
              : 'radial-gradient(64% 60% at 50% 48%, rgba(255,255,255,0.075) 0%, rgba(12,12,15,0.62) 65%, #08080a 100%)',
        }}
      />

      {/* Blueprint grid + rings */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-white/[0.08] sm:block" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[44%] hidden h-px bg-white/[0.08] sm:block" />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[48%] h-[min(90vw,780px)] w-[min(90vw,780px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08]"
        style={{ transform: 'translate(-50%, -50%) translate3d(calc(var(--ox) * -14px), calc(var(--oy) * -10px), 0)' }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[48%] h-[min(66vw,540px)] w-[min(66vw,540px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/[0.06]"
        style={{ transform: 'translate(-50%, -50%) translate3d(calc(var(--ox) * -22px), calc(var(--oy) * -16px), 0)' }}
      />

      {/* Corner wireframes */}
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

      {/* GTA HUD Left: cash + stars + respect */}
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={ready && !exiting ? { opacity: 1, x: 0 } : { opacity: 0 }}
        transition={{ duration: 0.45, delay: 0.1, ease: EASE }}
        className="absolute left-5 top-5 z-[50] hidden sm:left-8 sm:top-6 sm:block"
      >
        <div className="flex items-center gap-2 font-display text-xl tracking-wider text-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,0.45)]">
          <span>$ {cash.toLocaleString()}+ DSA</span>
        </div>
        <div className="mt-0.5 flex items-center gap-1 text-xs text-amber-400" aria-label="5 stars">
          {'★★★★★'.split('').map((s, idx) => (
            <motion.span
              key={idx}
              animate={{ opacity: [0.55, 1, 0.55], scale: [1, 1.12, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, delay: idx * 0.18, ease: 'easeInOut' }}
            >
              {s}
            </motion.span>
          ))}
          <motion.span
            className="ml-2 font-mono text-[9px] uppercase tracking-[0.22em] text-mist"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.4, repeat: Infinity }}
          >
            RESPECT +
          </motion.span>
        </div>
        {soundtrack.playing && (
          <div className="mt-2 flex items-end gap-[3px]" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.span
                key={i}
                className="w-[3px] rounded-sm bg-crimson-2"
                animate={{ height: [4, 14, 6, 16, 5] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.08, ease: 'easeInOut' }}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* Top-right controls */}
      <div className="absolute right-5 top-5 z-[50] flex items-center gap-2 sm:right-8 sm:top-7">
        <button
          type="button"
          onClick={soundtrack.toggle}
          aria-label={soundtrack.playing ? 'Mute soundtrack' : 'Play soundtrack'}
          className="shrink-0 whitespace-nowrap rounded-full border border-white/20 bg-black/55 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-bone backdrop-blur transition hover:border-crimson-2"
        >
          {soundtrack.playing ? '🔊 SOUND ON' : '🔇 SOUND OFF'}
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          className="shrink-0 whitespace-nowrap rounded-full border border-white/20 bg-black/55 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-bone backdrop-blur transition hover:border-crimson-2"
        >
          {theme === 'dark' ? '☀ LIGHT' : '☾ DARK'}
        </button>
      </div>

      {/* NETFLIX: Skip Intro pill (bottom-right) */}
      <motion.button
        type="button"
        onClick={handleEnter}
        initial={{ opacity: 0, y: 8 }}
        animate={ready && !exiting ? { opacity: 1, y: 0 } : { opacity: 0 }}
        transition={{ duration: 0.4, delay: 0.3, ease: EASE }}
        className="absolute bottom-24 right-5 z-[50] rounded-md border border-white/70 bg-black/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur transition hover:bg-black/90 sm:bottom-28 sm:right-8 sm:text-sm"
      >
        Skip Intro →
      </motion.button>

      {/* 3D Tilt stage */}
      <motion.div
        className="absolute inset-0 [transform-style:preserve-3d]"
        style={{ rotateX: rx, rotateY: ry }}
      >
        {/* Sheen/glare overlay */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 opacity-40 mix-blend-overlay"
          style={{
            background: useTransform(
              [glareX, glareY],
              ([x, y]) =>
                `radial-gradient(40% 40% at ${x} ${y}, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)`
            ),
          }}
        />

        {/* Upper typography */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={ready && !exiting ? { opacity: 1, y: 0 } : { opacity: 0 }}
          transition={{ duration: 0.6, delay: 0.04, ease: EASE }}
          className="pointer-events-none relative z-20 flex flex-col items-center px-4 pt-12 text-center sm:pt-10"
          style={{
            transform: 'translate3d(calc(var(--ox) * -12px), calc(var(--oy) * -8px), 0)',
          }}
        >
          {/* NETFLIX: prestige kicker */}
          <motion.p
            initial={{ opacity: 0, letterSpacing: '0.5em' }}
            animate={ready ? { opacity: 1, letterSpacing: '0.42em' } : {}}
            transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
            className="mb-2 font-mono text-[10px] font-bold uppercase text-bone/70 sm:text-[11px]"
          >
            A {profile.originalLabel} Original Series
          </motion.p>

          <p className="font-serif text-xl italic tracking-wide text-bone/90 sm:text-2xl md:text-3xl">
            The Digital Identity of
          </p>

          <div className="relative mt-0.5 inline-flex items-center justify-center">
            <h1
              className="select-none font-display leading-[0.82] tracking-[0.04em] text-bone"
              style={{ fontSize: 'clamp(5rem, 17vw, 15rem)' }}
            >
              {firstLetters.map((ch, i) => (
                <motion.span
                  key={i}
                  className="inline-block will-change-transform"
                  initial={{ y: 80, opacity: 0, rotateX: -60, scale: 1.4 }}
                  animate={ready ? { y: 0, opacity: 1, rotateX: 0, scale: 1 } : {}}
                  transition={{ delay: 0.15 + i * 0.045, duration: 0.7, ease: EASE }}
                  whileHover={{
                    y: -8,
                    color: '#e50914',
                    textShadow: '4px 0 0 rgba(229,9,20,0.6), -4px 0 0 rgba(0,229,255,0.45)',
                  }}
                >
                  {ch}
                </motion.span>
              ))}
            </h1>

            {/* Masking tape */}
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-2 -left-4 hidden h-8 w-28 -rotate-6 border-y border-white/15 bg-white/[0.11] backdrop-blur-sm sm:block md:w-36"
            />

            {/* Orbit circle */}
            <div
              aria-hidden
              className="pointer-events-none absolute -left-10 -top-4 hidden h-20 w-20 rounded-full border border-white/15 sm:block"
            />

            {/* Stamp seal */}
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

        {/* Portrait layer */}
        <motion.div
          initial={{ opacity: 0, scale: 1.05, y: 28 }}
          animate={ready && !exiting ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0 }}
          transition={{ duration: 0.72, delay: 0.1, ease: EASE }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto flex h-[60vh] w-full max-w-6xl items-end justify-center sm:h-[67vh] md:h-[71vh]"
          style={{
            transform: 'translate3d(calc(var(--ox) * 14px), calc(var(--oy) * 8px), 0)',
          }}
        >
          {/* Halftone disc */}
          <svg
            aria-hidden
            viewBox="0 0 120 120"
            className="absolute bottom-[24%] left-[10%] hidden h-32 w-32 text-bone/[0.14] sm:block md:left-[18%] md:h-40 md:w-40"
            style={{ transform: 'translate3d(calc(var(--ox) * -18px), calc(var(--oy) * -12px), 0)' }}
          >
            <defs>
              <pattern id="zine-halftone" width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.15" fill="currentColor" />
              </pattern>
            </defs>
            <circle cx="60" cy="60" r="56" fill="url(#zine-halftone)" />
          </svg>

          {/* Torn kraft paper */}
          <svg
            aria-hidden
            viewBox="0 0 130 260"
            className="absolute bottom-[8%] right-[18%] hidden h-[64%] w-28 text-[#cbb698]/90 sm:block md:right-[24%] md:w-32"
            style={{ transform: 'translate3d(calc(var(--ox) * 20px), calc(var(--oy) * 14px), 0)' }}
          >
            <polygon
              fill="currentColor"
              points="14,6 102,0 116,26 106,58 122,94 110,136 120,178 104,220 114,254 8,260 18,208 6,154 20,100 4,50"
            />
            <line x1="28" y1="26" x2="28" y2="236" stroke="#8a7456" strokeOpacity="0.22" strokeWidth="1" />
            <line x1="56" y1="16" x2="56" y2="244" stroke="#8a7456" strokeOpacity="0.16" strokeWidth="1" />
          </svg>

          {/* Agrawal + series tag */}
          <div
            className="pointer-events-none absolute right-[4%] top-[20%] z-30 hidden text-left md:block lg:right-[7%]"
            style={{ transform: 'translate3d(calc(var(--ox) * 22px), calc(var(--oy) * 12px), 0)' }}
          >
            <p className="font-serif text-5xl italic leading-none text-bone lg:text-7xl">Agrawal</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="h-[2px] w-7 bg-crimson-2" />
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.42em] text-crimson-2">
                {profile.seriesTag}
              </p>
            </div>
          </div>

          {/* Left collage note */}
          <div
            className="pointer-events-none absolute bottom-[34%] left-[4%] z-30 hidden border-l border-white/25 pl-3 text-left lg:block xl:left-[7%]"
            style={{ transform: 'translate3d(calc(var(--ox) * -24px), calc(var(--oy) * -14px), 0)' }}
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-crimson-2">
              PORTFOLIO CUT
            </p>
            <p className="mt-0.5 font-serif text-lg italic text-silver">Build · Scale · Express</p>
          </div>

          {/* Portrait */}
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
      </motion.div>

      {/* Grain + scanline overlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 opacity-[0.07] mix-blend-overlay"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.4) 0 1px, transparent 1px 3px)',
        }}
      />

      {/* Bottom scrim */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-32 bg-gradient-to-t from-ink via-ink/80 to-transparent"
      />

      {/* Mobile Agrawal */}
      <div className="pointer-events-none absolute inset-x-0 bottom-20 z-30 flex justify-center px-4 md:hidden">
        <div className="rounded-2xl border border-white/15 bg-ink-2/90 px-5 py-1.5 text-center shadow-lg">
          <p className="font-serif text-2xl italic leading-tight text-bone">Agrawal</p>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.35em] text-crimson-2">
            {profile.seriesTag}
          </p>
        </div>
      </div>

      {/* Star ornament */}
      <svg
        aria-hidden
        viewBox="0 0 32 32"
        className="pointer-events-none absolute bottom-7 right-7 z-30 hidden h-7 w-7 text-bone/30 sm:block"
        fill="currentColor"
      >
        <path d="M16 0 L19 13 L32 16 L19 19 L16 32 L13 19 L0 16 L13 13 Z" />
      </svg>

      {/* CTA — Netflix-style red button */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={ready && !exiting ? { opacity: 1, y: 0 } : { opacity: 0 }}
        transition={{ duration: 0.55, delay: 0.18, ease: EASE }}
        className="absolute inset-x-0 bottom-10 z-[50] flex justify-center px-4 sm:bottom-12"
      >
        <Magnetic>
          <button
            type="button"
            data-cursor="play"
            onClick={handleEnter}
            className="sticker-pop group relative inline-flex items-center gap-3 overflow-hidden rounded-md border border-white/25 bg-[#e50914] px-9 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-white shadow-[0_14px_40px_rgba(229,9,20,0.45)] transition hover:bg-[#f6121d] sm:px-11 sm:py-4 sm:text-sm"
          >
            <span className="text-sm transition-transform duration-300 group-hover:translate-x-0.5">▶</span>
            <span>Watch the Series</span>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />
          </button>
        </Magnetic>
      </motion.div>

      {/* Local CSS for marquee + gta drift */}
      <style>{`
        @keyframes marquee-x {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee {
          animation: marquee-x 22s linear infinite;
        }
        @keyframes gta-drift-kf {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(0, -4px, 0) scale(1.015); }
        }
        .gta-drift {
          animation: gta-drift-kf 6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee, .gta-drift { animation: none !important; }
        }
      `}</style>
    </motion.div>
  );
}

// NETFLIX: synthesizes the iconic two-note "TA-DUM" with WebAudio (no asset)
function playTaDum() {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);

    const hit = (freq: number, start: number, dur: number, gain: number) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 220;
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(freq, ctx.currentTime + start);
      o.frequency.exponentialRampToValueAtTime(freq * 0.5, ctx.currentTime + start + dur);
      g.gain.setValueAtTime(0, ctx.currentTime + start);
      g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      o.connect(f).connect(g).connect(master);
      o.start(ctx.currentTime + start);
      o.stop(ctx.currentTime + start + dur + 0.05);
    };

    // TA (low) — DUM (higher, longer)
    hit(70, 0, 0.35, 0.9);
    hit(105, 0.18, 0.9, 1.0);
  } catch {
    /* audio blocked — silently ignore */
  }
}