import { useRef, useState, type PointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { education, experience, profile, projects, type ProfileId } from '../data/portfolio';
import { useSoundtrack } from '../hooks/soundtrack';
import { useSmoothScroll } from '../hooks/smoothScroll';
import { EASE, Magnetic, Particles } from './fx';
import { SeriesMark } from './Poster';

const LENSES = [
  {
    id: 'fullstack',
    label: 'Full-Stack',
    caption: 'Spring Boot microservices, MERN platforms, Razorpay & Stripe product builds.',
  },
  {
    id: 'ai',
    label: 'Agentic AI',
    caption: 'Multi-agent Fraud & Campaign investigation systems plus Agent Evaluation pipelines.',
  },
  {
    id: 'data',
    label: 'Cloud & Data',
    caption: 'Google Cloud Platform, BigQuery, Apache Spark, Apache Airflow & ETL.',
  },
  {
    id: 'creative',
    label: 'Keys & Reels',
    caption: 'Acoustic/synth keyboard performances, video editing & visual storytelling.',
  },
] as const;

const MARQUEE_STACK = [
  'Java', 'Spring Boot', 'Microservices', 'React.js', 'Node.js', 'Python',
  'Agentic AI', 'Google Cloud Platform', 'BigQuery', 'Apache Spark',
  'Apache Airflow', 'Docker', 'MongoDB', 'MySQL', 'Redis',
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

/* Split-letter kinetic wordmark */
function KineticWord({
  text,
  className,
  delay = 0,
  reduced,
}: {
  text: string;
  className?: string;
  delay?: number;
  reduced: boolean;
}) {
  return (
    <span className={className} aria-label={text}>
      {text.split('').map((ch, i) => (
        <motion.span
          key={`${ch}-${i}`}
          aria-hidden
          className="inline-block will-change-transform"
          initial={reduced ? false : { y: '110%', rotate: 6, opacity: 0 }}
          animate={{ y: '0%', rotate: 0, opacity: 1 }}
          transition={{
            duration: 0.75,
            delay: delay + i * 0.045,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </motion.span>
      ))}
    </span>
  );
}

export default function Hero({
  onPlay,
  onResume,
  onCopyEmail,
  profileId,
}: {
  onPlay: () => void;
  onResume: () => void;
  onCopyEmail: () => void;
  profileId: ProfileId;
}) {
  const { scrollTo } = useSmoothScroll();
  const soundtrack = useSoundtrack();
  const reduced = useReducedMotion() ?? false;
  const [copied, setCopied] = useState(false);
  const [lensIdx, setLensIdx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !stageRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    stageRef.current.style.setProperty('--hx', nx.toFixed(3));
    stageRef.current.style.setProperty('--hy', ny.toFixed(3));
    if (spotRef.current) {
      spotRef.current.style.setProperty('--mx', `${e.clientX}px`);
      spotRef.current.style.setProperty('--my', `${e.clientY}px`);
    }
  };

  const resetParallax = () => {
    if (!stageRef.current) return;
    stageRef.current.style.setProperty('--hx', '0');
    stageRef.current.style.setProperty('--hy', '0');
  };

  const activeLens = LENSES[lensIdx];

  return (
    <section
      id="top"
      onPointerMove={onPointerMove}
      onPointerLeave={resetParallax}
      className="relative min-h-[100svh] overflow-hidden"
    >
      {/* ── Ambient wash + hairline architecture ───────────────────── */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute bottom-[-22%] left-[-12%] h-[65vh] w-[55vw] rounded-full opacity-55"
          style={{ background: 'radial-gradient(closest-side, var(--aura-glow-2), transparent 72%)' }}
        />
        <div className="absolute inset-y-0 left-[50%] hidden w-px bg-white/[0.045] lg:block" />
        <div className="absolute inset-x-0 top-[76px] hidden h-px bg-white/[0.045] lg:block" />
      </div>

      {/* Cursor-following spotlight (desktop) */}
      {!reduced && (
        <div
          ref={spotRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1] hidden lg:block"
          style={{
            background:
              'radial-gradient(340px circle at var(--mx, 50%) var(--my, 40%), rgba(255,255,255,0.055), transparent 62%)',
          }}
        />
      )}

      <Particles className="z-[1]" />

      {/* ── Right studio portrait sculpture stage ──────────────────── */}
      <motion.div
        ref={stageRef}
        className="absolute inset-x-0 top-10 z-[2] flex h-[62svh] items-end justify-center sm:h-[68svh] lg:bottom-6 lg:left-auto lg:right-[1vw] lg:top-14 lg:h-auto lg:w-[58vw] xl:right-[2vw] xl:w-[55vw]"
        style={{ '--hx': '0', '--hy': '0' } as Record<string, string>}
        initial={{ opacity: 0, scale: 1.05, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.85, ease: EASE }}
      >
        {/* 3D tilt wrapper */}
        <div
          className="relative h-full w-full transition-transform duration-200 ease-out lg:h-[90vh]"
          style={{
            transform:
              'perspective(1400px) rotateX(calc(var(--hy,0) * -2.2deg)) rotateY(calc(var(--hx,0) * 2.6deg))',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Cyclorama backlight */}
          <div
            aria-hidden
            className="rim-pulse pointer-events-none absolute bottom-[6%] left-1/2 h-[78%] w-[80%] rounded-full"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.03) 44%, transparent 72%)',
            }}
          />

          {/* Viewfinder brackets + telemetry */}
          <motion.div
            aria-hidden
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12, ease: EASE }}
            className="pointer-events-none absolute inset-x-[6%] bottom-[12%] top-[5%] hidden lg:block"
          >
            {[
              'left-0 top-0 border-l border-t',
              'right-0 top-0 border-r border-t',
              'bottom-0 left-0 border-b border-l',
              'bottom-0 right-0 border-b border-r',
            ].map((cls, i) => (
              <motion.span
                key={i}
                className={`absolute h-5 w-5 border-white/25 ${cls}`}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.25 + i * 0.07, ease: EASE }}
              />
            ))}
            <div className="absolute left-3 top-2.5 flex items-center gap-2 font-mono text-[9px] tracking-[0.22em] text-smoke">
              <span>{profile.location.toUpperCase()}</span>
            </div>
            <div className="absolute right-3 top-2.5 flex items-center gap-1.5 font-mono text-[9px] tracking-[0.22em] text-mist">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/80" />
              <span>CUT · 2026</span>
            </div>
          </motion.div>

          {/* Back parallax — orbital rings */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 transition-transform duration-200 ease-out"
            style={{
              transform: 'translate3d(calc(var(--hx, 0) * -16px), calc(var(--hy, 0) * -10px), 0)',
            }}
          >
            <div className="orbit-cw absolute bottom-[9%] left-1/2 h-[76%] w-[76%] rounded-full border border-dashed border-white/18" />
            <div className="orbit-ccw absolute bottom-[14%] left-1/2 h-[64%] w-[64%] rounded-full border border-dotted border-white/18" />
          </div>

          {/* Mid parallax — portrait */}
          <div
            className="relative h-full w-full transition-transform duration-200 ease-out"
            style={{
              transform: 'translate3d(calc(var(--hx, 0) * 10px), calc(var(--hy, 0) * 6px), 0)',
            }}
          >
            <img
              src={profile.portrait.src}
              srcSet={profile.portrait.srcSet}
              sizes="(max-width: 1024px) 100vw, 54vw"
              alt={profile.portrait.alt}
              className="relative bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 object-contain object-bottom [mask-image:linear-gradient(to_bottom,black_68%,transparent_98%)]"
            />
            <div
              aria-hidden
              className="hero-scan pointer-events-none absolute inset-x-[20%] top-[8%] h-[2px]"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(255,255,255,0.75), #ffffff, rgba(255,255,255,0.75), transparent)',
              }}
            />
          </div>

          {/* Foreground parallax — callouts + floating chips */}
          <div
            className="pointer-events-none absolute inset-0 transition-transform duration-200 ease-out"
            style={{
              transform: 'translate3d(calc(var(--hx, 0) * 18px), calc(var(--hy, 0) * 10px), 0)',
            }}
          >
            {/* Upper-left spec */}
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.35, ease: EASE }}
              className="hero-float absolute left-[-3%] top-[16%] hidden border-l-2 border-crimson-2 pl-3 md:block xl:left-[-5%]"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-crimson-2">01 · Academic</p>
              <p className="text-xs font-semibold text-bone">{education[0].score}</p>
              <p className="text-[11px] text-smoke">SGSITS Indore &apos;26</p>
            </motion.div>

            {/* Upper-right spec */}
            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.45, ease: EASE }}
              className="hero-float-delay absolute right-[1%] top-[14%] hidden border-r-2 border-white/40 pr-3 text-right md:block"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-mist">02 · Current Role</p>
              <p className="text-xs font-semibold text-bone">{experience[0].company}</p>
              <p className="text-[11px] text-smoke">{experience[0].role}</p>
            </motion.div>

            {/* Floating glass stat chips */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7, ease: EASE }}
              className="hero-float absolute right-[6%] top-[46%] hidden lg:block"
            >
              <div className="glass rounded-2xl px-3 py-2 text-right">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-smoke">Stack depth</p>
                <p className="text-sm font-bold text-bone">15+ tools</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.8, ease: EASE }}
              className="hero-float-delay absolute left-[4%] top-[54%] hidden lg:block"
            >
              <div className="glass rounded-2xl px-3 py-2">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-smoke">DSA</p>
                <p className="text-sm font-bold text-bone">1000+</p>
              </div>
            </motion.div>

            {/* Draggable kinetic stamp */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{
                opacity: 1,
                y: 0,
                rotate: dragging ? 2 : [-2, 1.5, -2],
              }}
              transition={
                dragging
                  ? { duration: 0.2 }
                  : { opacity: { duration: 0.55, delay: 0.55 }, y: { duration: 0.55, delay: 0.55 }, rotate: { duration: 4, repeat: Infinity, ease: 'easeInOut' } }
              }
              drag
              dragMomentum={false}
              whileDrag={{ scale: 1.08 }}
              onDragStart={() => setDragging(true)}
              onDragEnd={() => setDragging(false)}
              data-cursor="drag"
              className="sticker-pop pointer-events-auto absolute bottom-[12%] left-[-2%] z-20 hidden cursor-grab select-none rounded-xl border border-white/25 bg-ink-2 px-3.5 py-2 active:cursor-grabbing md:block"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-crimson-2">⚡ DRAG ME</p>
              <p className="text-xs font-bold text-bone">1000+ DSA · Keys &amp; Reels</p>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* ── Readability scrims ─────────────────────────────────────── */}
      <div aria-hidden className="absolute inset-x-0 top-[36svh] z-[3] h-[38svh] bg-gradient-to-b from-transparent via-ink/80 to-ink lg:hidden" />
      <div
        aria-hidden
        className="absolute inset-0 z-[3] hidden lg:block"
        style={{
          background:
            'linear-gradient(90deg, var(--color-ink) 0%, color-mix(in srgb, var(--color-ink) 78%, transparent) 24%, transparent 44%)',
        }}
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 z-[3] h-44 bg-gradient-to-t from-ink to-transparent" />

      {/* ── Left editorial typography & identity console ───────────── */}
      <motion.div
        className="gutter relative z-[4] flex min-h-[100svh] flex-col justify-end pb-20 pt-[48svh] sm:pb-24 lg:max-w-[54vw] lg:justify-center lg:pb-16 lg:pt-24"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* Live status + series mark */}
        <motion.div variants={item} className="mb-4 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink-2 px-3.5 py-1 text-[11px] font-medium text-bone">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {experience[0].role} · Agentic AI &amp; Full-Stack
          </span>
          <span className="hidden font-mono text-[10px] tracking-[0.22em] text-smoke sm:inline">
            {projects.length} ORIGINALS
          </span>
        </motion.div>

        <motion.div variants={item} className="mb-1.5 text-base">
          <SeriesMark />
        </motion.div>

        {/* Sculptural display + italic serif lockup (kinetic split-letter) */}
        <motion.div variants={item} className="flex flex-wrap items-baseline gap-x-4 sm:gap-x-5">
          <h1
            className="overflow-hidden font-display leading-[0.82] tracking-[0.02em] text-bone"
            style={{ fontSize: 'clamp(4rem, 11vw, 9.5rem)' }}
          >
            <KineticWord text={profile.firstName} reduced={reduced} delay={0.15} />
          </h1>
          <span
            className="overflow-hidden font-serif italic leading-[0.9] text-bone/90"
            style={{ fontSize: 'clamp(2.8rem, 6.2vw, 5.2rem)' }}
          >
            <KineticWord text="Agrawal." reduced={reduced} delay={0.32} />
          </span>
        </motion.div>

        {/* Crimson accent + self-drawing underline */}
        <div className="mt-1.5 flex items-center gap-4">
          <motion.p
            initial={reduced ? false : { opacity: 0, letterSpacing: '0.36em' }}
            animate={{ opacity: 1, letterSpacing: '0.52em' }}
            transition={{ duration: 0.75, delay: 0.2, ease: EASE }}
            className="font-sans text-xs font-bold text-crimson-2 sm:text-sm"
          >
            {profile.seriesTag}
          </motion.p>
          <svg viewBox="0 0 180 12" className="h-2.5 w-32 text-crimson-2" fill="none" aria-hidden>
            <motion.path
              d="M2 8C42 2 92 11 134 4c18-2 32-1 44 2"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.3, ease: EASE }}
            />
          </svg>
        </div>

        {/* Statement */}
        <motion.p variants={item} className="mt-5 max-w-xl text-base font-normal leading-relaxed text-silver sm:text-lg">
          Architecting <span className="font-semibold text-bone">scalable backend systems</span>,{' '}
          <span className="font-serif text-xl italic text-bone">Agentic AI</span> workflows &amp; expressive
          full-stack digital products.
        </motion.p>

        {/* Interactive lens switcher — sliding pill */}
        <motion.div variants={item} className="mt-5 max-w-md">
          <div className="flex flex-wrap gap-1.5">
            {LENSES.map((l, idx) => {
              const active = idx === lensIdx;
              return (
                <button
                  key={l.id}
                  type="button"
                  onMouseEnter={() => setLensIdx(idx)}
                  onClick={() => setLensIdx(idx)}
                  className={`relative rounded-full border px-3 py-1 font-mono text-[11px] font-medium transition-colors ${
                    active
                      ? 'border-transparent text-ink'
                      : 'border-white/15 bg-white/[0.03] text-mist hover:border-white/35 hover:text-bone'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lens-pill"
                      className="absolute inset-0 rounded-full bg-bone"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative z-10">{l.label}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-2.5 min-h-[1.5rem]">
            <AnimatePresence mode="wait">
              <motion.p
                key={activeLens.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE }}
                className="font-mono text-xs text-smoke"
              >
                <span className="text-crimson-2">→</span> {activeLens.caption}
              </motion.p>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Primary CTA row */}
        <motion.div variants={item} className="mt-7 flex flex-wrap items-center gap-3">
          <Magnetic>
            <button
              type="button"
              data-cursor="play"
              onClick={() => {
                soundtrack.start();
                onPlay();
              }}
              className="group relative flex min-h-12 items-center gap-3 overflow-hidden rounded-full bg-bone px-7 py-3 text-sm font-bold tracking-wide text-ink shadow-[0_0_32px_rgba(244,241,236,0.18)] transition hover:shadow-[0_0_48px_rgba(244,241,236,0.32)] sm:px-8"
            >
              {/* shimmer sweep */}
              <span
                aria-hidden
                className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/70 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />
              <span className="relative text-base text-crimson transition-transform group-hover:scale-110">▶</span>
              <span className="relative">Play Intro</span>
            </button>
          </Magnetic>

          <Magnetic>
            {profileId === 'recruiter' ? (
              <button
                type="button"
                onClick={onResume}
                className="group glass flex min-h-12 items-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold text-bone transition hover:border-white/35 hover:bg-white/10 sm:px-7"
              >
                <span className="transition-transform group-hover:-translate-y-0.5">⤓</span> View Resume
              </button>
            ) : (
              <button
                type="button"
                onClick={() => scrollTo('#originals')}
                className="group glass flex min-h-12 items-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold text-bone transition hover:border-white/35 hover:bg-white/10 sm:px-7"
              >
                <span>Explore Projects</span>
                <span className="text-crimson-2 transition-transform group-hover:translate-x-1">→</span>
              </button>
            )}
          </Magnetic>

          <button
            type="button"
            onClick={() => {
              onCopyEmail();
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            }}
            className="group flex min-h-12 items-center gap-2 rounded-full border border-white/18 bg-black/55 px-4 text-xs font-medium text-mist transition hover:border-bone hover:text-bone"
          >
            <span className="font-mono text-crimson-2">
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="check"
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 90 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                    className="inline-block"
                  >
                    ✓
                  </motion.span>
                ) : (
                  <motion.span
                    key="mail"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="inline-block"
                  >
                    ✉
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span>{copied ? 'Copied!' : profile.email}</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo('#about')}
            aria-label="Scroll to About"
            className="group flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-sm text-bone transition hover:border-bone hover:bg-white/10"
            title="Scroll to explore"
          >
            <motion.span
              animate={reduced ? undefined : { y: [0, 4, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              ↓
            </motion.span>
          </button>
        </motion.div>
      </motion.div>

      {/* ── Dual-row GPU tech-stack marquee ────────────────────────── */}
      <div className="marquee-wrap pointer-events-auto absolute inset-x-0 bottom-3 z-[4] overflow-hidden border-y border-white/[0.06] bg-black/50 py-2 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] hover:[animation-play-state:paused]">
        <div className="marquee-track">
          {[...MARQUEE_STACK, ...MARQUEE_STACK].map((tech, idx) => (
            <span
              key={`${tech}-${idx}`}
              className="flex items-center gap-4 px-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-mist/85"
            >
              <span>{tech}</span>
              <span className="h-1 w-1 rounded-full bg-crimson-2/70" />
            </span>
          ))}
        </div>
        <div className="marquee-track marquee-reverse mt-1.5 opacity-40">
          {[...MARQUEE_STACK.slice().reverse(), ...MARQUEE_STACK.slice().reverse()].map((tech, idx) => (
            <span
              key={`rev-${tech}-${idx}`}
              className="flex items-center gap-4 px-4 text-[9px] font-medium uppercase tracking-[0.3em] text-smoke"
            >
              <span>{tech}</span>
              <span className="h-0.5 w-0.5 rounded-full bg-white/40" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}