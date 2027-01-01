import { useState } from 'react';
import { motion } from 'framer-motion';
import { education, experience, profile, projects, type ProfileId } from '../data/portfolio';
import { useSmoothScroll } from '../hooks/smoothScroll';
import { EASE, Magnetic, Particles } from './fx';
import { SeriesMark } from './Poster';

const MARQUEE_STACK = [
  'Java',
  'Spring Boot',
  'Microservices',
  'React.js',
  'Node.js',
  'Python',
  'Agentic AI',
  'Google Cloud Platform',
  'BigQuery',
  'Apache Spark',
  'Apache Airflow',
  'Docker',
  'MongoDB',
  'MySQL',
  'Redis',
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } };
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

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
  const [copied, setCopied] = useState(false);

  const meta = [
    experience[0].period,
    'B.Tech IT · SGSITS',
    `${projects.length} Originals`,
  ];

  const floating = [
    { text: education[0].score, sub: 'B.Tech IT · SGSITS Indore', pos: 'left-[2%] top-[30%]' },
    { text: experience[0].company, sub: experience[0].role, pos: 'right-[0%] top-[18%]' },
  ];

  return (
    <section id="top" className="relative min-h-[100svh] overflow-hidden">
      {/* Static GPU-friendly radial aura atmosphere (reactive to selected Aura theme) */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute right-[-10%] top-[-10%] h-[90vh] w-[80vw] rounded-full lg:right-[-4%] lg:w-[60vw]"
          style={{ background: 'radial-gradient(closest-side, var(--aura-glow), transparent 72%)' }}
        />
        <div
          className="absolute bottom-[-20%] left-[-10%] h-[70vh] w-[60vw] rounded-full"
          style={{ background: 'radial-gradient(closest-side, var(--aura-glow-2), transparent 72%)' }}
        />
      </div>
      <Particles className="z-[1]" />

      {/* Studio Portrait Stage (single crisp cutout, zero expensive filter:drop-shadow repaints) */}
      <motion.div
        className="absolute inset-x-0 top-12 z-[2] flex h-[64svh] items-end justify-center sm:h-[70svh] lg:bottom-0 lg:left-auto lg:right-[3vw] lg:top-20 lg:h-auto lg:w-[54vw] xl:right-[6vw] xl:w-[48vw]"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: EASE }}
      >
        <div className="relative h-full w-full lg:h-[86vh]">
          {/* Studio key-light beam descending from overhead */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-10 left-1/2 h-[92%] w-[92%] -translate-x-1/2 opacity-30"
            style={{
              clipPath: 'polygon(40% 0%, 60% 0%, 96% 100%, 4% 100%)',
              background: 'linear-gradient(180deg, var(--aura-glow) 0%, transparent 88%)',
            }}
          />

          {/* Editorial camera viewfinder corners */}
          <div aria-hidden className="pointer-events-none absolute inset-x-[8%] bottom-[12%] top-[6%] hidden lg:block">
            <span className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-white/25" />
            <span className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-white/25" />
            <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-white/25" />
            <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-white/25" />
            <span className="absolute right-3 top-2.5 flex items-center gap-1.5 font-mono text-[9px] tracking-[0.22em] text-mist/80">
              <span className="h-1.5 w-1.5 rounded-full bg-crimson-2" />
              ISSUE 01 · STUDIO
            </span>
          </div>

          {/* Giant outline watermark + orbital stage rings */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[14%] flex justify-center overflow-hidden opacity-25">
            <span className="text-outline select-none font-display text-[9rem] leading-none tracking-wider sm:text-[13rem]">
              {profile.firstName}
            </span>
          </div>
          <div
            aria-hidden
            className="absolute bottom-[8%] left-1/2 h-[78%] w-[78%] -translate-x-1/2 rounded-full border border-crimson-2/30 shadow-[0_0_90px_var(--aura-glow)]"
          />
          <div
            aria-hidden
            className="absolute bottom-[12%] left-1/2 h-[66%] w-[66%] -translate-x-1/2 rounded-full border border-dashed border-white/20"
          />

          {/* Single hardware-accelerated studio portrait */}
          <img
            src={profile.portrait.src}
            srcSet={profile.portrait.srcSet}
            sizes="(max-width: 1024px) 100vw, 54vw"
            alt={profile.portrait.alt}
            className="relative bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 object-contain object-bottom [mask-image:linear-gradient(to_bottom,black_66%,transparent_97%)]"
          />

          {/* Floating stat cards */}
          {floating.map((f) => (
            <div key={f.text} className={`glass absolute hidden rounded-xl px-4 py-2.5 md:block ${f.pos}`}>
              <p className="font-sans text-xs font-semibold text-bone">{f.text}</p>
              <p className="text-[11px] text-mist">{f.sub}</p>
            </div>
          ))}

          {/* Draggable Gen-Z kinetic sticker */}
          <motion.div
            drag
            dragMomentum={false}
            whileDrag={{ scale: 1.08, rotate: 3 }}
            data-cursor="drag"
            className="sticker-pop absolute bottom-[18%] left-[4%] z-20 hidden -rotate-3 cursor-grab select-none rounded-xl border border-white/25 bg-[#101016] px-3.5 py-2 active:cursor-grabbing md:block"
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-crimson-2">⚡ DRAG ME</p>
            <p className="text-xs font-bold text-bone">1000+ DSA · Keys &amp; Reels</p>
          </motion.div>
        </div>
      </motion.div>

      {/* Readability gradients */}
      <div aria-hidden className="absolute inset-x-0 top-[40svh] z-[3] h-[36svh] bg-gradient-to-b from-transparent via-ink/75 to-ink lg:hidden" />
      <div aria-hidden className="absolute inset-0 z-[3] hidden bg-[linear-gradient(90deg,var(--color-ink)_0%,rgba(7,7,10,0.72)_34%,transparent_58%)] lg:block" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 z-[3] h-44 bg-gradient-to-t from-ink to-transparent" />

      {/* Copy */}
      <motion.div
        className="gutter relative z-[4] flex min-h-[100svh] flex-col justify-end pb-20 pt-[54svh] sm:pb-24 lg:max-w-[52vw] lg:justify-center lg:pb-12 lg:pt-24"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={item} className="mb-4 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[11px] font-medium text-bone">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            {experience[0].role} · {experience[0].company}
          </span>
        </motion.div>
        <motion.div variants={item} className="mb-2 text-lg">
          <SeriesMark />
        </motion.div>
        <motion.h1 variants={item} className="font-display leading-[0.82] tracking-[0.02em] text-bone" style={{ fontSize: 'clamp(4rem, 12vw, 11rem)' }}>
          {profile.firstName}
        </motion.h1>
        <motion.p variants={item} className="mt-1 font-sans text-sm font-bold tracking-[0.62em] text-crimson-2 sm:text-base">
          {profile.seriesTag}
        </motion.p>
        <motion.svg variants={item} viewBox="0 0 220 14" className="mt-1.5 h-3 w-44 text-crimson-2" fill="none" aria-hidden>
          <path d="M2 10C48 2 108 13 158 5c24-3 42-1 60 3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </motion.svg>

        <motion.div variants={item} className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] font-medium text-mist">
          <span className="rounded border border-white/25 px-1.5 py-px text-[10px] font-bold tracking-wider text-bone">SWE·AI</span>
          {meta.map((m, i) => (
            <span key={m} className="flex items-center gap-3">
              {i > 0 && <span className="h-1 w-1 rounded-full bg-smoke" />}
              {m}
            </span>
          ))}
        </motion.div>

        <motion.p variants={item} className="mt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-bone/90 sm:text-xs sm:tracking-[0.34em]">
          {profile.tagline.join(' • ')}
        </motion.p>

        <motion.p variants={item} className="mt-4 max-w-xl text-[15px] leading-relaxed text-bone/80 sm:text-base">
          {profile.heroSummary}
        </motion.p>

        <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
          <Magnetic>
            <button
              type="button"
              data-cursor="play"
              onClick={onPlay}
              className="flex min-h-12 items-center gap-3 rounded-md bg-bone px-6 py-3 text-[15px] font-bold text-ink transition hover:bg-white sm:px-8"
            >
              <span className="text-lg">▶</span> Play Intro
            </button>
          </Magnetic>
          <Magnetic>
            {profileId === 'recruiter' ? (
              <button type="button" onClick={onResume} className="glass flex min-h-12 items-center gap-3 rounded-md px-6 py-3 text-[15px] font-semibold text-bone transition hover:bg-white/15 sm:px-8">
                <span className="text-lg">⤓</span> View Resume
              </button>
            ) : (
              <button
                type="button"
                onClick={() => scrollTo('#originals')}
                className="glass flex min-h-12 items-center gap-3 rounded-md px-6 py-3 text-[15px] font-semibold text-bone transition hover:bg-white/15 sm:px-8"
              >
                <span className="text-xl leading-none">＋</span> My Work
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
            className="flex min-h-12 items-center gap-2 rounded-md border border-white/20 bg-black/50 px-4 text-xs font-medium text-mist transition hover:border-bone hover:text-bone"
          >
            <span className="font-mono text-crimson-2">{copied ? '✓' : '✉'}</span>
            <span>{copied ? 'Copied!' : profile.email}</span>
          </button>
          <button
            type="button"
            onClick={() => scrollTo('#about')}
            aria-label="More info"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-lg text-bone transition hover:border-bone hover:bg-white/10"
          >
            ⓘ
          </button>
        </motion.div>
      </motion.div>

      {/* GPU tech-stack marquee */}
      <div className="marquee-wrap pointer-events-auto absolute inset-x-0 bottom-3 z-[4] overflow-hidden border-y border-white/[0.06] bg-black/40 py-2">
        <div className="marquee-track">
          {[...MARQUEE_STACK, ...MARQUEE_STACK].map((tech, idx) => (
            <span key={`${tech}-${idx}`} className="flex items-center gap-4 px-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-mist/85">
              <span>{tech}</span>
              <span className="h-1 w-1 rounded-full bg-crimson-2/70" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
