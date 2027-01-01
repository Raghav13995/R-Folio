import type { PointerEvent } from 'react';
import { motion } from 'framer-motion';
import type { Project } from '../data/portfolio';
import { EASE, Tilt } from './fx';
import { ProjectArt } from './Poster';

function trackSpotlight(e: PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
}

export default function ProjectCard({
  project,
  index,
  featured = false,
  onOpen,
}: {
  project: Project;
  index: number;
  featured?: boolean;
  onOpen: () => void;
}) {
  return (
    <motion.article
      layout
      className={featured ? 'lg:col-span-2' : ''}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-4% 0px' }}
      transition={{ duration: 0.55, delay: Math.min(index, 3) * 0.05, ease: EASE }}
    >
      <Tilt max={featured ? 2.5 : 4} className="group rounded-2xl">
        <div
          role="button"
          tabIndex={0}
          data-cursor="view"
          onClick={onOpen}
          onPointerMove={trackSpotlight}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpen();
            }
          }}
          aria-label={`Open ${project.title}`}
          className={`dark-surface spotlight-card focus-ring relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-ink-2 transition duration-500 group-hover:border-white/25 group-hover:shadow-[0_32px_70px_-20px_rgba(0,0,0,0.85)] ${
            featured ? 'min-h-[440px] sm:min-h-[470px]' : 'min-h-[400px] sm:min-h-[430px]'
          }`}
        >
          <motion.div layoutId={`art-${project.id}`} className="absolute inset-0 overflow-hidden rounded-2xl">
            <ProjectArt project={project} />
          </motion.div>

          {/* Top bar */}
          <div className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-8 sm:pt-7">
            <div className="flex items-center gap-2">
              <span className="font-display text-xl leading-none text-crimson-2">R</span>
              <span className="text-[10px] font-bold tracking-[0.34em] text-bone/85">
                {featured ? 'FEATURED ORIGINAL' : `ORIGINAL · ${String(index + 1).padStart(2, '0')}`}
              </span>
            </div>
            <span className="rounded-full border border-white/25 bg-black/50 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-bone">
              {project.year}
            </span>
          </div>

          {/* Bottom content */}
          <div className={`relative z-10 mt-20 flex flex-col justify-end p-6 sm:mt-24 sm:p-8 ${featured ? 'lg:max-w-[65%]' : ''}`}>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-mist">{project.genre}</p>
            <motion.h3
              layoutId={`title-${project.id}`}
              className={`font-display leading-[0.88] tracking-wide text-bone ${
                featured ? 'text-[clamp(2.6rem,5.2vw,4.5rem)]' : 'text-[clamp(2rem,3.6vw,3.1rem)]'
              }`}
            >
              {project.title}
            </motion.h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-bone/80 sm:text-[15px]">{project.logline}</p>

            {featured && (
              <ul className="mt-4 hidden flex-wrap gap-x-5 gap-y-1.5 text-xs text-mist sm:flex">
                {project.features.slice(0, 3).map((f) => (
                  <li key={f} className="flex items-center gap-1.5">
                    <span className="text-crimson-2">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.stack.slice(0, featured ? 9 : 6).map((t) => (
                <span key={t} className="rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-[11px] font-medium text-bone/90">
                  {t}
                </span>
              ))}
              {!featured && project.stack.length > 6 && (
                <span className="rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-[11px] font-medium text-mist">
                  +{project.stack.length - 6}
                </span>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="flex min-h-10 items-center gap-2 rounded-md bg-bone px-4 text-xs font-bold text-ink transition group-hover:bg-white sm:text-sm">
                ▶ View Case Study
              </span>
              {project.liveDemo ? (
                <a
                  href={project.liveDemo}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="link"
                  onClick={(e) => e.stopPropagation()}
                  className="flex min-h-10 items-center gap-1.5 rounded-md border border-white/25 bg-black/60 px-3.5 text-xs font-semibold text-bone transition hover:border-bone"
                >
                  Live Demo ↗
                </a>
              ) : (
                <span className="flex min-h-10 items-center rounded-md border border-white/15 bg-black/50 px-3 text-[11px] font-medium text-mist">
                  Live Demo · Soon
                </span>
              )}
              {project.github ? (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="link"
                  onClick={(e) => e.stopPropagation()}
                  className="flex min-h-10 items-center gap-1.5 rounded-md border border-white/25 bg-black/60 px-3.5 text-xs font-semibold text-bone transition hover:border-bone"
                >
                  GitHub ↗
                </a>
              ) : (
                <span className="flex min-h-10 items-center rounded-md border border-white/15 bg-black/50 px-3 text-[11px] font-medium text-mist">
                  GitHub · Soon
                </span>
              )}
            </div>
          </div>
        </div>
      </Tilt>
    </motion.article>
  );
}
