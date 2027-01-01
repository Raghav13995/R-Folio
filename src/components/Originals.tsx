import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { projects, type Project } from '../data/portfolio';
import { EASE, SectionHeading } from './fx';
import ProjectCard from './ProjectCard';

type Filter = 'all' | 'ai' | 'fullstack';

const TABS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All Productions' },
  { id: 'ai', label: 'Agentic AI' },
  { id: 'fullstack', label: 'Full-Stack & ML' },
];

/**
 * ORIGINALS — Spotlight Bento Showcase ordered newest-first with smooth category filtering.
 */
export default function Originals({ onOpen }: { onOpen: (p: Project) => void }) {
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(() => {
    if (filter === 'ai') return projects.filter((p) => p.genre.includes('Agentic AI'));
    if (filter === 'fullstack') return projects.filter((p) => !p.genre.includes('Agentic AI'));
    return projects;
  }, [filter]);

  return (
    <>
      <SectionHeading
        kicker={`${projects.length} Originals · Newest First`}
        title="Featured Projects"
        aside={
          <div className="flex flex-wrap gap-1.5 rounded-full border border-white/10 bg-ink-2 p-1" role="tablist" aria-label="Filter projects">
            {TABS.map((t) => {
              const active = filter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(t.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${active ? 'text-ink' : 'text-mist hover:text-bone'}`}
                >
                  {active && <motion.span layoutId="orig-filter" className="absolute inset-0 rounded-full bg-bone" transition={{ duration: 0.35, ease: EASE }} />}
                  <span className="relative">{t.label}</span>
                </button>
              );
            })}
          </div>
        }
      />

      <div className="gutter grid gap-6 lg:grid-cols-2 lg:gap-7">
        {filtered.map((p, i) => (
          <ProjectCard key={p.id} project={p} index={i} featured={i === 0} onOpen={() => onOpen(p)} />
        ))}
      </div>
    </>
  );
}
