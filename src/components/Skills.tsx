import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { projects, skillCategories, skillEvidence, type Project, type Skill, type SkillCategory } from '../data/portfolio';
import { EASE, SectionHeading } from './fx';

const DOMAIN_HUES: Record<string, string> = {
  languages: '#ff3d5a',
  backend: '#38bdf8',
  frontend: '#34d399',
  databases: '#f59e0b',
  'cloud-data': '#a855f7',
  tools: '#fb7185',
};

function matchProjects(skillName: string): Project[] {
  const norm = skillName.toLowerCase().replace('.js', '').replace('google cloud platform', 'gcp');
  return projects.filter((p) =>
    p.stack.some((t) => {
      const tl = t.toLowerCase().replace('.js', '');
      return tl === norm || tl.includes(norm) || norm.includes(tl);
    }),
  );
}

export default function Skills({ onOpenProject }: { onOpenProject: (p: Project) => void }) {
  const defaultSkill = skillCategories[1].skills[0]; // Spring Boot
  const [selected, setSelected] = useState<{ skill: Skill; cat: SkillCategory }>({
    skill: defaultSkill,
    cat: skillCategories[1],
  });
  const [activeLayer, setActiveLayer] = useState<string>('all');
  const [resetTick, setResetTick] = useState(0);

  const activeHue = DOMAIN_HUES[selected.cat.id] ?? '#ff3d5a';
  const evidence = skillEvidence[selected.skill.name];
  const relatedProjects = useMemo(() => matchProjects(selected.skill.name), [selected.skill.name]);
  const totalSkills = useMemo(() => skillCategories.reduce((sum, c) => sum + c.skills.length, 0), []);

  return (
    <>
      <SectionHeading
        kicker={`${totalSkills} Interactive Stickers · Grab & Toss`}
        title="My Skill Universe"
        aside={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1 rounded-full border border-white/10 bg-ink-2 p-1" role="tablist" aria-label="Highlight skill domain">
              <button
                type="button"
                role="tab"
                aria-selected={activeLayer === 'all'}
                onClick={() => setActiveLayer('all')}
                className={`relative rounded-full px-3 py-1 text-xs font-semibold transition ${activeLayer === 'all' ? 'text-ink' : 'text-mist hover:text-bone'}`}
              >
                {activeLayer === 'all' && <motion.span layoutId="skill-layer-tab" className="absolute inset-0 rounded-full bg-bone" transition={{ duration: 0.25, ease: EASE }} />}
                <span className="relative">All ({totalSkills})</span>
              </button>
              {skillCategories.map((c) => {
                const active = activeLayer === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveLayer(c.id)}
                    className={`relative rounded-full px-3 py-1 text-xs font-semibold transition ${active ? 'text-ink' : 'text-mist hover:text-bone'}`}
                  >
                    {active && <motion.span layoutId="skill-layer-tab" className="absolute inset-0 rounded-full bg-bone" transition={{ duration: 0.25, ease: EASE }} />}
                    <span className="relative">{c.title.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setResetTick((t) => t + 1)}
              className="rounded-full border border-white/15 bg-black/50 px-3 py-1.5 font-mono text-[11px] font-semibold text-mist transition hover:border-crimson-2 hover:text-bone"
            >
              ↺ Reset Pit
            </button>
          </div>
        }
      />

      {/* Live Skill Inspector Dock */}
      <div className="gutter mb-5">
        <div
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink-2/95 p-5 sm:p-6"
          style={{ boxShadow: `inset 0 1px 0 0 ${activeHue}55` }}
        >
          <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl font-display text-3xl tracking-wide"
                style={{ background: `${activeHue}1f`, color: activeHue, boxShadow: `inset 0 0 0 1px ${activeHue}55` }}
              >
                {selected.skill.mono}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: activeHue }}>
                    {selected.cat.title}
                  </span>
                  {selected.skill.note && (
                    <span className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink" style={{ background: activeHue }}>
                      {selected.skill.note}
                    </span>
                  )}
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selected.skill.name}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                  >
                    <h3 className="mt-1 font-display text-3xl leading-none tracking-wide text-bone sm:text-4xl">{selected.skill.name}</h3>
                    <p className="mt-1.5 text-xs text-mist sm:text-sm">
                      {evidence ? evidence.join(' · ') : `${selected.cat.subtitle} — core component of my engineering stack.`}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
              {relatedProjects.length > 0 ? (
                <>
                  <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.2em] text-smoke">Used In:</span>
                  {relatedProjects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onOpenProject(p)}
                      data-cursor="view"
                      className="rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-xs font-semibold text-bone transition hover:border-crimson-2 hover:text-crimson-2"
                    >
                      {p.title} ↗
                    </button>
                  ))}
                </>
              ) : (
                <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-smoke">
                  Drag or tap any sticker below to inspect project links
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Sticker Pit */}
      <div className="gutter">
        <div
          key={resetTick}
          className="relative overflow-hidden rounded-2xl border border-dashed border-white/15 bg-[#0a0a10] p-6 sm:p-9"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:24px_24px]"
          />
          <div className="relative mb-6 flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-crimson-2">
              ⚡ Interactive Sticker Pit — Grab, drag, or tap any tech sticker
            </p>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-smoke">
              {skillCategories.map((c) => (
                <span key={c.id} className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ background: DOMAIN_HUES[c.id] }} />
                  {c.title.split(' ')[0]}
                </span>
              ))}
            </div>
          </div>

          <div className="relative flex flex-wrap items-center justify-center gap-3 sm:gap-3.5">
            {skillCategories.flatMap((c) => {
              const hue = DOMAIN_HUES[c.id] ?? '#ff3d5a';
              const dimmed = activeLayer !== 'all' && activeLayer !== c.id;
              return c.skills.map((s, si) => {
                const isActive = selected.skill.name === s.name && selected.cat.id === c.id;
                const rot = ((si % 5) - 2) * 1.6;
                const projectCount = matchProjects(s.name).length;
                return (
                  <motion.button
                    key={`${c.id}-${s.name}`}
                    type="button"
                    drag
                    dragMomentum={false}
                    whileDrag={{ scale: 1.12, rotate: 0, zIndex: 30 }}
                    whileHover={{ scale: 1.06, rotate: 0 }}
                    data-cursor="drag"
                    onMouseEnter={() => setSelected({ skill: s, cat: c })}
                    onClick={() => setSelected({ skill: s, cat: c })}
                    style={{
                      rotate: rot,
                      opacity: dimmed ? 0.25 : 1,
                      borderColor: isActive ? hue : `${hue}44`,
                      boxShadow: isActive ? `4px 4px 0px ${hue}` : `3px 3px 0px ${hue}33`,
                    }}
                    className="flex cursor-grab items-center gap-2.5 rounded-xl border bg-ink-2 px-4 py-2.5 text-xs font-bold text-bone transition-opacity duration-200 active:cursor-grabbing sm:text-sm"
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold"
                      style={{ background: `${hue}22`, color: hue }}
                    >
                      {s.mono}
                    </span>
                    <span>{s.name}</span>
                    {projectCount > 0 && (
                      <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-mist">{projectCount}</span>
                    )}
                  </motion.button>
                );
              });
            })}
          </div>
        </div>
      </div>
    </>
  );
}
