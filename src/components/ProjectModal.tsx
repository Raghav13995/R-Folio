import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { projects, type Project } from '../data/portfolio';
import { useScrollLock } from '../hooks/smoothScroll';
import { EASE, Magnetic } from './fx';
import { ProjectArt } from './Poster';

const block = {
  hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE } },
};

export default function ProjectModal({ project, onClose, onSwitch }: { project: Project; onClose: () => void; onSwitch: (p: Project) => void }) {
  useScrollLock(true);
  const scroller = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [tab, setTab] = useState<'study' | 'arch'>('study');

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  useEffect(() => {
    setTab('study');
    scroller.current?.scrollTo({ top: 0 });
  }, [project.id]);

  const more = projects.filter((p) => p.id !== project.id);

  return (
    <motion.div className="fixed inset-0 z-[140]" role="dialog" aria-modal="true" aria-labelledby={`title-${project.id}-modal`}>
      <motion.div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <div ref={scroller} data-lenis-prevent className="absolute inset-0 overflow-y-auto overscroll-contain" onClick={onClose}>
        <motion.div
          className="relative mx-auto min-h-full max-w-5xl bg-ink-2 shadow-2xl sm:my-10 sm:min-h-0 sm:rounded-2xl"
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: 16, transition: { duration: 0.18 } }}
        >
          {/* billboard */}
          <div className="relative h-[52vh] min-h-[340px] overflow-hidden sm:rounded-t-2xl">
            <motion.div layoutId={`art-${project.id}`} className="absolute inset-0" transition={{ duration: 0.7, ease: EASE }}>
              <ProjectArt project={project} />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink-2/30 to-transparent" />
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              data-cursor="close"
              aria-label="Close project"
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-lg text-bone backdrop-blur transition hover:bg-black"
            >
              ✕
            </button>
            <div className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-10">
              <motion.p className="mb-2 flex items-center gap-2 text-[11px] font-bold tracking-[0.34em] text-bone/80" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                <span className="font-display text-xl tracking-normal text-crimson-2">R</span> ORIGINAL
              </motion.p>
              <motion.h2
                id={`title-${project.id}-modal`}
                layoutId={`title-${project.id}`}
                className="font-display text-[clamp(2.8rem,8vw,6rem)] leading-[0.86] tracking-wide text-bone"
                transition={{ duration: 0.7, ease: EASE }}
              >
                {project.title}
              </motion.h2>
            </div>
          </div>

          <motion.div className="px-5 pb-12 sm:px-10" initial="hidden" animate="show" transition={{ staggerChildren: 0.08, delayChildren: 0.25 }}>
            <motion.div variants={block} className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-mist">
              <span className="font-semibold text-[#46e3a8]">{project.year}</span>
              <span className="h-1 w-1 rounded-full bg-smoke" />
              <span>{project.genre}</span>
            </motion.div>

            <motion.p variants={block} className="mt-4 max-w-3xl text-lg leading-relaxed text-bone sm:text-xl">
              {project.logline}
            </motion.p>

            <motion.div variants={block} className="mt-6 flex flex-wrap gap-3">
              {project.liveDemo ? (
                <Magnetic>
                  <a
                    href={project.liveDemo}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="play"
                    className="flex min-h-12 items-center gap-2 rounded-md bg-bone px-6 text-[15px] font-bold text-ink transition hover:bg-white"
                  >
                    ▶ Live Demo ↗
                  </a>
                </Magnetic>
              ) : (
                <span
                  aria-disabled="true"
                  title="Live demo link placeholder — add liveDemo in portfolio.ts"
                  className="glass flex min-h-12 items-center gap-2 rounded-md px-5 text-sm font-semibold text-mist"
                >
                  ▶ Live Demo (Placeholder)
                </span>
              )}
              {project.github ? (
                <Magnetic>
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="link"
                    className="glass flex min-h-12 items-center gap-2 rounded-md px-6 text-[15px] font-bold text-bone transition hover:bg-white/15"
                  >
                    GitHub ↗
                  </a>
                </Magnetic>
              ) : (
                <span
                  aria-disabled="true"
                  title="GitHub repository placeholder — add github in portfolio.ts"
                  className="glass flex min-h-12 items-center gap-2 rounded-md px-5 text-sm font-semibold text-mist"
                >
                  GitHub (Placeholder)
                </span>
              )}
            </motion.div>

            <div className="mt-10 flex items-center justify-between gap-4 border-b border-white/10 pb-3">
              <div className="inline-flex rounded-full border border-white/10 bg-ink p-1" role="tablist" aria-label="Project details view">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'study'}
                  onClick={() => setTab('study')}
                  className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition ${tab === 'study' ? 'text-ink' : 'text-mist hover:text-bone'}`}
                >
                  {tab === 'study' && <motion.span layoutId="modal-tab" className="absolute inset-0 rounded-full bg-bone" transition={{ duration: 0.3, ease: EASE }} />}
                  <span className="relative">Case Study</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'arch'}
                  onClick={() => setTab('arch')}
                  className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition ${tab === 'arch' ? 'text-ink' : 'text-mist hover:text-bone'}`}
                >
                  {tab === 'arch' && <motion.span layoutId="modal-tab" className="absolute inset-0 rounded-full bg-bone" transition={{ duration: 0.3, ease: EASE }} />}
                  <span className="relative">System Architecture</span>
                </button>
              </div>
              <span className="hidden font-mono text-[11px] text-smoke sm:block">{project.architecture.length}-Stage Pipeline</span>
            </div>

            <AnimatePresence mode="wait">
              {tab === 'arch' ? (
                <motion.section
                  key="arch"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="mt-8"
                >
                  <div className="grid gap-3 md:grid-cols-4">
                    {project.architecture.map((node, idx) => (
                      <div key={node.layer} className="relative flex flex-col justify-between rounded-xl border border-white/10 bg-ink p-4">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: project.palette.accent }}>
                            0{idx + 1} · {node.layer}
                          </span>
                          {idx < project.architecture.length - 1 && <span className="hidden text-xs text-smoke md:inline">→</span>}
                        </div>
                        <p className="mt-3 text-sm font-semibold text-bone">{node.title}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-mist">{node.detail}</p>
                        <div className="mt-4 h-0.5 w-10 rounded-full" style={{ background: project.palette.accent }} />
                      </div>
                    ))}
                  </div>
                </motion.section>
              ) : (
                <motion.div
                  key="study"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {/* impact */}
                  <section className="mt-8">
                    <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.3em] text-crimson-2">Result / Impact</h3>
                    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10 sm:grid-cols-3 lg:grid-cols-4">
                      {project.metrics.map((m) => (
                        <div key={m.label} className="bg-ink p-4 sm:p-5">
                          <p className="font-display text-4xl leading-none text-bone sm:text-5xl" style={{ color: project.palette.accent }}>
                            {m.value}
                          </p>
                          <p className="mt-2 text-xs leading-snug text-mist">{m.label}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <div className="mt-10 grid gap-10 lg:grid-cols-[3fr_2fr]">
                    <section>
                      <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.3em] text-crimson-2">Architecture &amp; Build</h3>
                      <ul className="space-y-4">
                        {project.build.map((b) => (
                          <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-bone/85">
                            <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: project.palette.accent }} />
                            {b}
                          </li>
                        ))}
                      </ul>
                    </section>
                    <div className="space-y-10">
                      <section>
                        <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.3em] text-crimson-2">Tech Stack</h3>
                        <div className="flex flex-wrap gap-2">
                          {project.stack.map((t) => (
                            <span key={t} className="glass rounded-full px-3 py-1.5 text-sm font-medium text-bone">
                              {t}
                            </span>
                          ))}
                        </div>
                      </section>
                      <section>
                        <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.3em] text-crimson-2">Key Features</h3>
                        <ul className="space-y-2.5">
                          {project.features.map((f) => (
                            <li key={f} className="flex items-start gap-3 text-sm text-bone/85">
                              <span className="text-crimson-2">✓</span>
                              {f}
                            </li>
                          ))}
                        </ul>
                      </section>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* more like this */}
            <motion.section variants={block} className="mt-14 border-t border-white/10 pt-8">
              <h3 className="mb-4 font-sans text-lg font-semibold text-bone">More Originals</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {more.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-cursor="view"
                    onClick={() => onSwitch(p)}
                    className="group relative aspect-video overflow-hidden rounded-xl text-left ring-1 ring-white/10 transition hover:ring-white/30"
                  >
                    <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-110">
                      <ProjectArt project={p} />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-mist">{p.genre}</p>
                      <p className="font-display text-3xl leading-none tracking-wide text-bone">{p.title}</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.section>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
