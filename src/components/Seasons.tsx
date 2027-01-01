import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { education, impetusJourney } from '../data/portfolio';
import { EASE, SectionHeading } from './fx';

type Milestone = {
  id: string;
  index: string;
  heroYear: string;
  heroSub: string;
  date: string;
  org: string;
  place: string;
  role: string;
  badge: string;
  isCurrent?: boolean;
  accent: string;
  summary: string;
  highlights: string[];
  tags: string[];
};

// Ordered latest-first so current Impetus Technologies work leads the story.
const MILESTONES: Milestone[] = [
  {
    id: 'poc',
    index: '01',
    heroYear: 'OCT 26',
    heroSub: 'CURRENT FOCUS · INTERNAL POC',
    date: impetusJourney[0].date,
    org: 'Impetus Technologies',
    place: 'Indore, India',
    role: impetusJourney[0].role,
    badge: impetusJourney[0].badge,
    isCurrent: true,
    accent: '#a855f7',
    summary:
      'Exploring Agentic AI architectures and building internal proof-of-concept workflows for autonomous investigation and reasoning.',
    highlights: impetusJourney[0].points,
    tags: impetusJourney[0].tags,
  },
  {
    id: 'ase',
    index: '02',
    heroYear: 'AUG 26',
    heroSub: 'FULL-TIME CONVERSION',
    date: impetusJourney[1].date,
    org: 'Impetus Technologies',
    place: 'Indore, India',
    role: impetusJourney[1].role,
    badge: impetusJourney[1].badge,
    accent: '#ff3d5a',
    summary:
      'Transitioned into full-time software engineering, strengthening enterprise backend fundamentals and clean architectural patterns.',
    highlights: impetusJourney[1].points,
    tags: impetusJourney[1].tags,
  },
  {
    id: 'trainee',
    index: '03',
    heroYear: 'JAN 26',
    heroSub: 'ENGINEERING ONBOARDING',
    date: impetusJourney[2].date,
    org: 'Impetus Technologies',
    place: 'Indore, India',
    role: impetusJourney[2].role,
    badge: impetusJourney[2].badge,
    accent: '#38bdf8',
    summary:
      'Entered enterprise engineering through structured internal training programs, technical ramp-up, and intensive self-learning.',
    highlights: impetusJourney[2].points,
    tags: impetusJourney[2].tags,
  },
  {
    id: 'sgsits',
    index: '04',
    heroYear: '2022–26',
    heroSub: 'UNDERGRADUATE · 8.08 CGPA',
    date: education[0]?.period ?? '2022 – 2026',
    org: education[0]?.school ?? 'SGSITS Indore',
    place: education[0]?.place ?? 'Indore, MP',
    role: education[0]?.degree ?? 'B.Tech — Information Technology',
    badge: education[0]?.score ?? 'CGPA 8.08',
    accent: '#f59e0b',
    summary:
      'Four years shipping MERN & full-stack platforms, exploring cloud/data pipelines, and solving 1000+ DSA problems.',
    highlights: [
      'Graduated in Information Technology with 8.08 CGPA.',
      'Solved 1000+ algorithmic coding problems across LeetCode, GFG, and CodeChef.',
      'Built Sketcha, DocuSign Clone, Gigly, and StudyNotion end-to-end.',
    ],
    tags: ['B.Tech IT', 'CGPA 8.08', '1000+ DSA', 'Full-Stack Builds'],
  },
  {
    id: 'board-merit',
    index: '05',
    heroYear: '2020–22',
    heroSub: 'MP STATE MERIT LIST',
    date: '2020 & 2022',
    org: 'MP State Board',
    place: 'Madhya Pradesh',
    role: 'State Merit Rank #9 & Foundations',
    badge: 'Rank #9',
    accent: '#22c55e',
    summary:
      'Established disciplined problem-solving early — placing 9th across Madhya Pradesh in the Class 10 State Merit List.',
    highlights: [
      'Secured 9th Rank in Madhya Pradesh State Merit List (Class 10).',
      'Scored 98.6% in Class 10 and 92% in Class 12.',
    ],
    tags: ['State Merit #9', '98.6% Class 10', '92% Class 12'],
  },
];

export default function Seasons() {
  const [activeIdx, setActiveIdx] = useState(0);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);

  // Lightweight IntersectionObserver updates the sticky year counter as you scroll past chapters.
  useEffect(() => {
    const nodes = itemRefs.current.filter(Boolean) as HTMLElement[];
    if (!nodes.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const idx = nodes.indexOf(visible[0].target as HTMLElement);
          if (idx !== -1) setActiveIdx(idx);
        }
      },
      { rootMargin: '-28% 0px -48% 0px', threshold: 0.05 },
    );

    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  const jumpTo = (idx: number) => {
    setActiveIdx(idx);
    itemRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const active = MILESTONES[activeIdx];

  return (
    <>
      <SectionHeading
        kicker="Experience & Journey"
        title="The Story So Far"
        aside={
          <p className="max-w-xs text-sm text-mist">
            Chronology from Madhya Pradesh State Merit and SGSITS Indore to Impetus Technologies.
          </p>
        }
      />

      <div className="gutter relative grid gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left Sticky Editorial Year Counter (desktop) */}
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <div className="relative overflow-hidden py-2">
              {/* Subtle Aura wash behind counter */}
              <div
                aria-hidden
                className="pointer-events-none -left-8 -top-6 h-52 w-52 rounded-full opacity-20 transition-colors duration-500 lg:absolute"
                style={{
                  background: `radial-gradient(circle, ${active.accent}, transparent 70%)`,
                }}
              />

              <p className="relative font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-smoke">
                Chapter {active.index} / 0{MILESTONES.length}
              </p>

              {/* Animated Rolling Display Year */}
              <div className="relative mt-2 h-[4.5rem] overflow-hidden sm:h-[6rem] lg:h-[7.2rem]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -28 }}
                    transition={{ duration: 0.28, ease: EASE }}
                    className="font-display leading-[0.88] tracking-tight"
                    style={{
                      fontSize: 'clamp(4rem, 7.8vw, 7rem)',
                      color: active.accent,
                    }}
                  >
                    {active.heroYear}
                  </motion.div>
                </AnimatePresence>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${active.id}-meta`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  className="relative mt-3"
                >
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-bone">
                    {active.heroSub}
                  </p>
                  <p className="mt-1 text-sm text-mist">
                    {active.org} · <span className="text-smoke">{active.date}</span>
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Interactive Chapter Index Rail */}
              <nav aria-label="Jump to career milestone" className="relative mt-8 space-y-1.5">
                {MILESTONES.map((m, idx) => {
                  const isCurrent = idx === activeIdx;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => jumpTo(idx)}
                      className={`group flex w-full items-center justify-between border-l-2 py-2 pl-4 pr-2 text-left transition ${
                        isCurrent
                          ? 'border-white text-bone'
                          : 'border-white/10 text-smoke hover:border-white/35 hover:text-silver'
                      }`}
                      style={isCurrent ? { borderColor: m.accent } : undefined}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="font-mono text-[11px] font-bold"
                          style={{ color: isCurrent ? m.accent : undefined }}
                        >
                          {m.index}
                        </span>
                        <span className="text-xs font-semibold tracking-wide sm:text-sm">
                          {m.role}
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-smoke">
                        {m.heroYear}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </aside>

        {/* Right Editorial Spine & Borderless Milestones */}
        <div className="relative pl-6 sm:pl-9 lg:col-span-7">
          {/* Continuous Vertical Hairline Spine */}
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-6 left-[7px] top-3 w-px bg-white/12"
          />

          <div className="divide-y divide-white/[0.08]">
            {MILESTONES.map((m, idx) => {
              const isActive = idx === activeIdx;
              return (
                <article
                  key={m.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  className="group relative cursor-pointer py-8 first:pt-1 last:pb-2 sm:py-10"
                >
                  {/* Spine Node Dot */}
                  <span
                    aria-hidden
                    className="absolute -left-6 flex h-4 w-4 items-center justify-center rounded-full border transition duration-300 sm:-left-9"
                    style={{
                      top: idx === 0 ? '0.6rem' : '2.35rem',
                      borderColor: isActive ? m.accent : 'var(--color-smoke)',
                      backgroundColor: 'var(--color-ink)',
                      boxShadow: isActive ? `0 0 0 4px ${m.accent}26` : 'none',
                    }}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition ${
                        m.isCurrent ? 'animate-pulse' : ''
                      }`}
                      style={{
                        backgroundColor: isActive ? m.accent : 'var(--color-smoke)',
                      }}
                    />
                  </span>

                  {/* Top Date + Badge Line */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="font-mono text-xs font-bold uppercase tracking-[0.22em] transition"
                      style={{ color: isActive ? m.accent : 'var(--color-smoke)' }}
                    >
                      {m.index} · {m.date}
                    </span>
                    <span
                      className="rounded-full border px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition"
                      style={{
                        borderColor: isActive ? `${m.accent}66` : 'var(--color-smoke)',
                        color: isActive ? 'var(--color-bone)' : 'var(--color-mist)',
                        backgroundColor: isActive ? `${m.accent}18` : 'transparent',
                      }}
                    >
                      {m.badge}
                    </span>
                  </div>

                  {/* Role & Organization */}
                  <h3
                    className={`mt-3 font-display text-3xl leading-[0.95] tracking-wide transition sm:text-4xl ${
                      isActive ? 'text-bone' : 'text-bone/80 group-hover:text-bone'
                    }`}
                  >
                    {m.role}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-silver">
                    {m.org} <span className="text-smoke">· {m.place}</span>
                  </p>

                  {/* Concise Narrative + Points */}
                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-mist sm:text-[15px]">
                    {m.summary}
                  </p>

                  <ul className="mt-4 space-y-1.5">
                    {m.highlights.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-xs leading-relaxed text-silver sm:text-sm">
                        <span style={{ color: m.accent }} className="mt-0.5 shrink-0 font-mono">
                          →
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Minimal Editorial Inline Stack Tags */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {m.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-white/10 bg-white/[0.02] px-2.5 py-1 font-mono text-[11px] text-silver transition group-hover:border-white/20"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
