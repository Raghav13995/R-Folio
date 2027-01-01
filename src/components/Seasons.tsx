import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { seasons } from '../data/portfolio';
import { EASE, SectionHeading } from './fx';
import EpisodeCard from './EpisodeCard';

export default function Seasons() {
  const [active, setActive] = useState(0);
  const season = seasons[active];

  return (
    <>
      <SectionHeading
        kicker={`${seasons.length} Milestones · Latest First`}
        title="Experience & Journey"
        aside={<p className="max-w-xs text-sm text-mist">From Madhya Pradesh merit boards and SGSITS Indore to engineering enterprise systems at Impetus Technologies.</p>}
      />

      <div className="gutter grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
        {/* Vertical Git/Studio Career Timeline */}
        <div className="relative flex flex-col gap-3" role="tablist" aria-label="Career timeline">
          <div aria-hidden className="absolute bottom-6 left-[19px] top-6 hidden w-px bg-white/10 lg:block" />
          {seasons.map((s, i) => {
            const isActive = i === active;
            return (
              <button
                key={s.number}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setActive(i)}
                className={`group relative flex items-start gap-4 rounded-xl border p-4 text-left transition ${
                  isActive ? 'border-crimson-2/50 bg-ink-2' : 'border-white/5 bg-ink-2/40 hover:border-white/15 hover:bg-ink-2/70'
                }`}
              >
                <span
                  className={`relative z-10 mt-1 flex h-3 w-3 shrink-0 rounded-full ring-4 ring-ink transition ${
                    isActive ? 'bg-crimson-2 shadow-[0_0_16px_rgba(255,61,90,0.9)]' : 'bg-white/25 group-hover:bg-white/50'
                  }`}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-crimson-2">
                    <span>{s.period}</span>
                    {i === 0 && <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-[9px] text-emerald-300">Current</span>}
                  </span>
                  <span className="mt-1 block font-display text-2xl leading-none tracking-wide text-bone">{s.title}</span>
                  <span className="mt-1 block text-xs text-mist">{s.subtitle}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Milestone Details & Episodes */}
        <AnimatePresence mode="wait">
          <motion.div
            key={season.number}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="rounded-2xl border border-white/10 bg-ink-2/60 p-5 sm:p-7"
          >
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-crimson-2">Season 0{season.number}</p>
                <h3 className="mt-1 font-display text-3xl tracking-wide text-bone sm:text-4xl">{season.title}</h3>
              </div>
              <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs font-medium text-mist">{season.period}</span>
            </div>
            <p className="mb-6 text-sm leading-relaxed text-bone/80">{season.synopsis}</p>

            <div className="grid gap-4 sm:grid-cols-2">
              {season.episodes.map((e, i) => (
                <EpisodeCard key={e.code} episode={e} index={i} gridMode />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}
