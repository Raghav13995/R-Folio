import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion';
import { introSlides, profile } from '../data/portfolio';
import { useScrollLock } from '../hooks/smoothScroll';
import { useReducedMotionPref } from '../hooks/useMedia';
import { EASE } from './fx';

const SLIDE_MS = 3600;
const ZOOM_MS = 1500;
const END_MS = 2200;
const RING_R = 22;
const RING_C = 2 * Math.PI * RING_R;

type Phase = 'zoom' | 'reel' | 'end';

export default function PlayIntro({ onClose }: { onClose: () => void }) {
  useScrollLock(true);
  const reduced = useReducedMotionPref();
  const [phase, setPhase] = useState<Phase>(reduced ? 'reel' : 'zoom');
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  const progress = useMotionValue(0);
  const dialogRef = useRef<HTMLDivElement>(null);

  // parallax: same clock, no extra timers
  const portraitY = useTransform(progress, [0, 1], ['0%', '-6%']);
  const portraitScale = useTransform(progress, [0, 1], [1.04, 1.12]);

  useEffect(() => {
    if (phase !== 'zoom') return;
    const t = window.setTimeout(() => setPhase('reel'), ZOOM_MS);
    return () => clearTimeout(t);
  }, [phase]);

  const goTo = useCallback((i: number) => {
    setIndex((prev) => {
      const clamped = Math.max(0, Math.min(introSlides.length - 1, i));
      return clamped;
    });
    progress.set(0);
  }, [progress]);

  const next = useCallback(() => {
    setIndex((i) => {
      if (i >= introSlides.length - 1) {
        setPhase('end');
        return i;
      }
      return i + 1;
    });
    progress.set(0);
  }, [progress]);

  const prev = useCallback(() => {
    setIndex((i) => Math.max(0, i - 1));
    progress.set(0);
  }, [progress]);

  const skip = useCallback(() => {
    setPhase('end');
    progress.set(1);
  }, [progress]);

  // one rAF clock drives progress + auto-advance + parallax
  useEffect(() => {
    if (phase !== 'reel' || paused || scrubbing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const v = progress.get() + (now - last) / SLIDE_MS;
      last = now;
      if (v >= 1) {
        next();
        return;
      }
      progress.set(v);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, paused, scrubbing, index, next, progress]);

  useEffect(() => {
    if (phase !== 'end') return;
    const t = window.setTimeout(onClose, END_MS);
    return () => clearTimeout(t);
  }, [phase, onClose]);

  // keyboard map
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
      if (e.key === 's' || e.key === 'S') skip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, next, prev, skip]);

  // focus trap for a11y
  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const focusables = el.querySelectorAll<HTMLElement>(
      'button, [href], input, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    first?.focus();
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || focusables.length === 0) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    el.addEventListener('keydown', onTab);
    return () => el.removeEventListener('keydown', onTab);
  }, []);

  const slide = introSlides[index];
  const ringDash = useTransform(progress, [0, 1], [RING_C, 0]);
  const ringOpacity = useTransform(progress, [0, 0.02, 0.98, 1], [0, 1, 1, 0]);

  // scrub handler on the ring
  const onRingPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    let angle = Math.atan2(y - cy, x - cx);
    if (angle < 0) angle += Math.PI * 2;
    progress.set(angle / (Math.PI * 2));
  };

  const chapterLabel = useMemo(
    () => `Episode ${String(index + 1).padStart(2, '0')} of ${String(introSlides.length).padStart(2, '0')}`,
    [index]
  );

  return (
    <motion.div
      ref={dialogRef}
      className="fixed inset-0 z-[130] overflow-hidden bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      role="dialog"
      aria-modal="true"
      aria-label="Intro highlight reel"
    >
      {/* film grain + vignette + scanlines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2] opacity-[0.07] mix-blend-overlay"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.6) 0px, rgba(255,255,255,0.6) 1px, transparent 1px, transparent 3px)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            'radial-gradient(120% 90% at 50% 50%, transparent 40%, rgba(0,0,0,0.75) 100%)',
        }}
      />

      {/* portrait — shared element between zoom and reel */}
      <motion.div
        layoutId="intro-portrait"
        className="absolute inset-0 flex items-end justify-center"
        initial={{ scale: 1, opacity: 1 }}
        animate={
          phase === 'zoom'
            ? { scale: [1, 1.08, 2.2], opacity: [0.9, 1, 0] }
            : { opacity: 0.12, scale: 1.15 }
        }
        transition={{
          duration: phase === 'zoom' ? ZOOM_MS / 1000 : 0.8,
          ease: [0.7, 0, 0.2, 1],
          times: phase === 'zoom' ? [0, 0.3, 1] : undefined,
        }}
        style={{ transformOrigin: '50% 30%' }}
      >
        <motion.img
          src={profile.portrait.src}
          srcSet={profile.portrait.srcSet}
          sizes="100vw"
          alt=""
          style={{ y: portraitY, scale: portraitScale }}
          className="h-[88vh] w-auto max-w-none object-contain [mask-image:linear-gradient(to_bottom,black_60%,transparent)]"
        />
      </motion.div>

      <div
        aria-hidden
        className="absolute inset-0 z-[1] bg-[radial-gradient(60%_60%_at_50%_45%,rgba(120,10,25,0.35),transparent_70%)]"
      />

      {/* segmented timeline */}
      {phase !== 'zoom' && (
        <div className="absolute inset-x-0 top-0 z-20 flex gap-1.5 px-4 pt-4 sm:px-10 sm:pt-6">
          {introSlides.map((s, i) => (
            <button
              key={s.kicker}
              type="button"
              aria-label={`Jump to episode ${i + 1}: ${s.kicker}`}
              onClick={() => goTo(i)}
              className="group h-[3px] flex-1 overflow-hidden rounded bg-white/15"
            >
              <motion.div
                className="h-full origin-left bg-bone transition-colors group-hover:bg-crimson-2"
                style={{
                  scaleX:
                    i === index && phase === 'reel'
                      ? progress
                      : i < index || phase === 'end'
                        ? 1
                        : 0,
                }}
              />
            </button>
          ))}
        </div>
      )}

      {/* reel */}
      <div className="relative z-10 flex h-full items-center justify-center px-6 text-center">
        <AnimatePresence mode="wait">
          {phase === 'reel' && (
            <motion.div
              key={index}
              className="max-w-4xl"
              initial={{ opacity: 0, scale: reduced ? 1 : 1.03, y: reduced ? 0 : 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
              transition={{ duration: 0.45, ease: EASE }}
              aria-live="polite"
            >
              <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.5em] text-crimson-2 sm:text-xs">
                {chapterLabel} · {slide.kicker}
              </p>
              <h2
                className="font-display leading-[0.88] text-bone"
                style={{ fontSize: 'clamp(3rem, 10vw, 8.5rem)' }}
              >
                {slide.title}
              </h2>
              <div className="mt-6 space-y-2">
                {slide.lines.map((l, i) => (
                  <motion.p
                    key={l}
                    className="text-base text-bone/80 sm:text-xl"
                    initial={{ opacity: 0, y: reduced ? 0 : 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 + i * 0.15, duration: 0.6, ease: EASE }}
                  >
                    {l}
                  </motion.p>
                ))}
              </div>
              {slide.chips && (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {slide.chips.map((c, i) => (
                    <motion.span
                      key={c}
                      className="glass rounded-full px-3 py-1 text-xs font-semibold tracking-wide text-bone"
                      initial={{ opacity: 0, scale: reduced ? 1 : 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.6 + i * 0.06 }}
                    >
                      {c}
                    </motion.span>
                  ))}
                </div>
              )}
            </motion.div>
          )}
          {phase === 'end' && (
            <motion.div
              key="end"
              initial={{ opacity: 0, letterSpacing: '0.6em' }}
              animate={{ opacity: 1, letterSpacing: '0.2em' }}
              transition={{ duration: 1.2, ease: EASE }}
            >
              <p className="font-display text-5xl text-bone sm:text-7xl">NOW STREAMING</p>
              <p className="mt-3 text-xs font-semibold tracking-[0.4em] text-mist">
                {profile.displayName.toUpperCase()}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* tap zones */}
      {phase === 'reel' && (
        <>
          <button
            type="button"
            aria-label="Previous highlight"
            className="absolute inset-y-0 left-0 z-[5] w-1/4"
            onClick={prev}
          />
          <button
            type="button"
            aria-label="Next highlight"
            data-cursor="play"
            className="absolute inset-y-0 right-0 z-[5] w-1/4"
            onClick={next}
          />
        </>
      )}

      {/* controls */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-10 sm:pb-8">
        <div className="flex items-center gap-3">
          {phase === 'reel' && (
            <>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume' : 'Pause'}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-bone transition hover:bg-white/10"
              >
                {paused ? '▶' : '❚❚'}
              </button>

              {/* scrubbable progress ring */}
              <svg
                width="52"
                height="52"
                viewBox="0 0 52 52"
                className="cursor-pointer touch-none"
                role="slider"
                aria-label="Scrub highlight progress"
                aria-valuemin={0}
                aria-valuemax={1}
                aria-valuenow={progress.get()}
                tabIndex={-1}
                onPointerDown={(e) => {
                  setScrubbing(true);
                  (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
                  onRingPointer(e);
                }}
                onPointerMove={(e) => {
                  if (!scrubbing) return;
                  onRingPointer(e);
                }}
                onPointerUp={() => setScrubbing(false)}
                onPointerCancel={() => setScrubbing(false)}
              >
                <circle
                  cx="26"
                  cy="26"
                  r={RING_R}
                  fill="none"
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="2"
                />
                <motion.circle
                  cx="26"
                  cy="26"
                  r={RING_R}
                  fill="none"
                  stroke="currentColor"
                  className="text-bone"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={RING_C}
                  style={{ strokeDashoffset: ringDash, opacity: ringOpacity }}
                  transform="rotate(-90 26 26)"
                />
              </svg>

              <button
                type="button"
                onClick={skip}
                className="rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] text-bone/80 transition hover:bg-white/10 hover:text-bone"
              >
                SKIP
              </button>
            </>
          )}
        </div>

        <div className="hidden items-center gap-2 text-[11px] tracking-[0.2em] text-smoke sm:flex">
          <kbd className="rounded border border-white/20 px-1.5 py-0.5">SPACE</kbd>
          <kbd className="rounded border border-white/20 px-1.5 py-0.5">←</kbd>
          <kbd className="rounded border border-white/20 px-1.5 py-0.5">→</kbd>
          <kbd className="rounded border border-white/20 px-1.5 py-0.5">S</kbd>
          <kbd className="rounded border border-white/20 px-1.5 py-0.5">ESC</kbd>
        </div>

        <button
          type="button"
          onClick={onClose}
          data-cursor="close"
          className="rounded-full bg-bone px-5 py-2.5 text-xs font-bold tracking-[0.18em] text-ink transition hover:bg-white"
        >
          BACK TO BROWSE
        </button>
      </div>
    </motion.div>
  );
}