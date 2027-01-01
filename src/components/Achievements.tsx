import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { achievementStats, profile, type AchievementStat } from '../data/portfolio';
import { EASE, SectionHeading } from './fx';

function AnimatedNumber({ stat }: { stat: AchievementStat }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const [val, setVal] = useState<string>(stat.displayValue);

  useEffect(() => {
    if (!inView) return;
    const target = stat.numericTarget;
    const decimals = stat.decimals;
    const duration = 900;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = (target * eased).toFixed(decimals);
      setVal(`${current}${stat.suffix ?? ''}`);
      if (p < 1) raf = requestAnimationFrame(tick);
      else setVal(stat.displayValue);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, stat]);

  return <span ref={ref}>{val}</span>;
}

export default function Achievements() {
  return (
    <>
      <SectionHeading
        kicker="Awards & Proof of Work"
        title="Achievements & Metrics"
        aside={<p className="max-w-xs text-sm text-mist">Academic honors, state merit recognition, and 1000+ algorithmic problem-solving milestones.</p>}
      />

      <div className="gutter grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {achievementStats.map((a, i) => (
          <motion.article
            key={a.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-4% 0px' }}
            transition={{ duration: 0.45, delay: i * 0.05, ease: EASE }}
            className="spotlight-card group relative overflow-hidden rounded-2xl border border-white/10 bg-ink-2 p-6 transition hover:border-white/25"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-15 transition duration-300 group-hover:opacity-30"
              style={{ background: `radial-gradient(circle, ${a.accent}, transparent 70%)` }}
            />
            <p className="font-display text-4xl leading-none tracking-wide sm:text-5xl" style={{ color: a.accent }}>
              <AnimatedNumber stat={a} />
            </p>
            <h3 className="mt-3 text-base font-semibold text-bone">{a.label}</h3>
            <p className="mt-1 font-mono text-xs text-mist">{a.context}</p>
          </motion.article>
        ))}
      </div>

      {/* GitHub & Coding Profiles Strip */}
      <div className="gutter mt-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-ink-2 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-crimson-2">PROFILES &amp; CODE</p>
            <h3 className="mt-1 font-display text-2xl tracking-wide text-bone">GitHub &amp; Competitive Coding</h3>
            <p className="mt-0.5 text-xs text-mist">Explore source repositories and coding profiles.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={profile.links.github}
              target="_blank"
              rel="noreferrer"
              data-cursor="link"
              className="rounded-lg bg-crimson px-4 py-2 text-xs font-bold text-white transition hover:bg-crimson-2"
            >
              GitHub (@Raghav13995) ↗
            </a>
            <a
              href={profile.links.portfolioRepo}
              target="_blank"
              rel="noreferrer"
              data-cursor="link"
              className="rounded-lg border border-white/15 bg-black/40 px-4 py-2 text-xs font-semibold text-bone transition hover:border-crimson-2"
            >
              R-Folio Repo ↗
            </a>
            {profile.links.leetcode ? (
              <a
                href={profile.links.leetcode}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-white/15 bg-black/40 px-4 py-2 text-xs font-semibold text-bone"
              >
                LeetCode ↗
              </a>
            ) : (
              <span className="rounded-lg border border-white/10 bg-black/30 px-3.5 py-2 font-mono text-[11px] text-smoke">
                LeetCode · Link Pending
              </span>
            )}
            {profile.links.codechef ? (
              <a
                href={profile.links.codechef}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-white/15 bg-black/40 px-4 py-2 text-xs font-semibold text-bone"
              >
                CodeChef ↗
              </a>
            ) : (
              <span className="rounded-lg border border-white/10 bg-black/30 px-3.5 py-2 font-mono text-[11px] text-smoke">
                CodeChef · Link Pending
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
