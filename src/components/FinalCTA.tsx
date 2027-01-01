import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { profile } from '../data/portfolio';
import { useSmoothScroll } from '../hooks/smoothScroll';
import { EASE, Magnetic, Particles } from './fx';
import { SeriesMark } from './Poster';

const PITCH_TOPICS = [
  'Agentic AI & LLM Systems',
  'Full-Stack / Backend Role',
  'Cloud & Data Engineering',
  'Cool Side Project',
  'Music & Reels',
] as const;

function useIndoreClock() {
  const format = () =>
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(new Date());

  const [time, setTime] = useState(format);

  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return time;
}

export default function FinalCTA({ onReplay }: { onReplay: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollTo } = useSmoothScroll();
  const indoreTime = useIndoreClock();
  const [copied, setCopied] = useState(false);
  const [topic, setTopic] = useState<(typeof PITCH_TOPICS)[number]>(PITCH_TOPICS[0]);
  const [note, setNote] = useState('');

  // Signature Netflix "TO BE CONTINUED…" scroll-tightening letterSpacing + fade-in animation
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'start 0.2'],
  });
  const spacing = useTransform(scrollYProgress, [0, 1], ['0.36em', '0.02em']);
  const opacity = useTransform(scrollYProgress, [0.1, 0.9], [0, 1]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const mailSubject = `Let's build: ${topic}`;
  const mailBody = note.trim()
    ? `Hey Raghav,\n\nI saw your portfolio and wanted to connect about ${topic}.\n\n${note.trim()}\n`
    : `Hey Raghav,\n\nI saw your portfolio and would love to connect regarding ${topic}.\n`;

  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    mailSubject,
  )}&body=${encodeURIComponent(mailBody)}`;

  const socials = [
    ...(profile.links.linkedin ? [{ label: 'LinkedIn', href: profile.links.linkedin }] : []),
    ...(profile.links.instagram ? [{ label: 'Instagram', href: profile.links.instagram }] : []),
    ...(profile.links.github ? [{ label: 'GitHub', href: profile.links.github }] : []),
    ...(profile.links.portfolioRepo ? [{ label: 'R-Folio', href: profile.links.portfolioRepo }] : []),
  ];

  return (
    <section
      id="contact"
      ref={ref}
      className="relative flex min-h-[100svh] flex-col items-center justify-between overflow-hidden px-4 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-20 text-center"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 45%, var(--aura-glow, rgba(229,19,43,0.18)), transparent 70%)',
        }}
      />
      <Particles count={14} />

      <div className="relative flex w-full flex-1 flex-col items-center justify-center">
        {/* Live Indore Telemetry Pill */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, ease: EASE }}
          className="mb-7 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-white/15 bg-[#0c0c12] px-4 py-1.5 text-xs"
        >
          <span className="inline-flex items-center gap-2 font-medium text-bone">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Open to interesting engineering problems
          </span>
          <span className="hidden text-white/25 sm:inline">|</span>
          <span className="font-mono text-[11px] text-smoke">
            {profile.location} · {indoreTime} IST
          </span>
        </motion.div>

        {/* Netflix-style Eyebrow & Single-Line Scroll-Animated "TO BE CONTINUED…" */}
        <motion.p
          className="relative mb-5 text-[11px] font-bold uppercase tracking-[0.5em] text-crimson-2"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          The Next Episode
        </motion.p>

        <motion.h2
          className="relative whitespace-nowrap font-display leading-[0.85] text-bone"
          style={{
            fontSize: 'clamp(2.25rem, 10.5vw, 11.2rem)',
            letterSpacing: spacing,
            opacity,
          }}
        >
          TO BE CONTINUED…
        </motion.h2>

        <motion.div
          className="relative mt-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.75, ease: EASE, delay: 0.15 }}
        >
          <p className="font-sans text-xl font-semibold tracking-[0.2em] text-bone sm:text-2xl">
            {profile.displayName.toUpperCase()}
          </p>
          <p className="mt-1.5 text-[11px] font-semibold tracking-[0.35em] text-mist sm:text-xs">
            {profile.role.toUpperCase()}
          </p>
        </motion.div>

        {/* Combined Quick Pitch Builder + 1-Click Copy Email */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, ease: EASE, delay: 0.22 }}
          className="relative mt-8 w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0c0c12] p-4 text-left sm:p-6"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <button
              type="button"
              onClick={copyEmail}
              className="group inline-flex items-center gap-2.5 text-left"
              title="Copy email address"
            >
              <span className="font-mono text-xs text-silver transition group-hover:text-bone sm:text-sm">
                {profile.email}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider transition ${
                  copied
                    ? 'bg-emerald-400 text-ink'
                    : 'bg-white/10 text-bone group-hover:bg-white group-hover:text-ink'
                }`}
              >
                {copied ? '✓ Copied!' : 'Copy'}
              </span>
            </button>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-smoke">
              Quick Pitch Builder
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PITCH_TOPICS.map((t) => {
              const active = topic === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopic(t)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-white bg-white text-ink'
                      : 'border-white/12 bg-white/[0.03] text-silver hover:border-white/30 hover:text-bone'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note (e.g. role, collaboration, or project idea)..."
              aria-label="Optional quick note"
              className="flex-1 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2.5 text-sm text-bone placeholder:text-smoke/70 focus:border-white/40 focus:outline-none"
            />
            <Magnetic>
              <a
                href={mailtoHref}
                data-cursor="play"
                className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-crimson px-7 text-xs font-bold tracking-[0.14em] text-white shadow-[0_0_40px_rgba(229,19,43,0.45)] transition hover:bg-crimson-2 sm:text-sm"
              >
                <span>▶</span>
                LET&apos;S BUILD
              </a>
            </Magnetic>
          </div>
        </motion.div>

        {/* Netflix Outline Social Pills */}
        <motion.div
          className="relative mt-6 flex flex-wrap justify-center gap-2.5"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          transition={{ staggerChildren: 0.06, delayChildren: 0.28 }}
        >
          {socials.map((s) => (
            <motion.div
              key={s.label}
              variants={{
                hidden: { opacity: 0, y: 14, scale: 0.94 },
                show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: EASE } },
              }}
            >
              <Magnetic>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="link"
                  className="flex min-h-10 items-center gap-2 rounded-full border border-white/25 px-5 text-xs font-bold tracking-[0.12em] text-bone transition hover:border-bone hover:bg-white/10 sm:min-h-11 sm:px-6 sm:text-sm"
                >
                  {s.label.toUpperCase()}
                  <span className="text-mist">↗</span>
                </a>
              </Magnetic>
            </motion.div>
          ))}
        </motion.div>

        {/* Watch Again / Replay Controls */}
        <div className="relative mt-8 flex flex-wrap justify-center gap-6 text-xs font-semibold tracking-[0.24em] text-smoke">
          <button type="button" onClick={() => scrollTo(0, { offset: 0 })} className="transition hover:text-bone">
            ↺ WATCH AGAIN
          </button>
          <button type="button" onClick={onReplay} className="transition hover:text-bone">
            ▶ REPLAY OPENING
          </button>
        </div>
      </div>

      {/* Clean Non-Overlapping Footer */}
      <footer className="relative mt-10 text-center">
        <div className="mb-1.5 text-base">
          <SeriesMark />
        </div>
        <p className="text-[11px] leading-relaxed text-smoke">
          © {new Date().getFullYear()} {profile.displayName}. A personal, streaming-inspired portfolio — not affiliated with any streaming service.
        </p>
      </footer>
    </section>
  );
}
