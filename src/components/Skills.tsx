import { useMemo, useState, type PointerEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { projects, skillCategories, skillEvidence, type Project, type Skill, type SkillCategory } from '../data/portfolio';
import { EASE, SectionHeading } from './fx';

const DOMAIN_THEMES: Record<string, { hue: string; layer: string; span: string }> = {
  languages: { hue: '#ff3d5a', layer: '01 · Core Languages', span: 'lg:col-span-2' },
  backend: { hue: '#38bdf8', layer: '02 · Server & Microservices', span: 'lg:col-span-4' },
  frontend: { hue: '#34d399', layer: '03 · Client & UI', span: 'lg:col-span-3' },
  databases: { hue: '#f59e0b', layer: '04 · Data Stores', span: 'lg:col-span-3' },
  'cloud-data': { hue: '#a855f7', layer: '05 · Cloud & Data Pipelines', span: 'lg:col-span-4' },
  tools: { hue: '#fb7185', layer: '06 · Engineering Workflow', span: 'lg:col-span-2' },
};

function trackSpot(e: PointerEvent<HTMLDivElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
}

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
  const [mode, setMode] = useState<'bento' | 'pit'>('bento');

  const visibleCategories = useMemo(() => {
    if (activeLayer === 'all') return skillCategories;
    return skillCategories.filter((c) => c.id === activeLayer);
  }, [activeLayer]);

  const activeHue = DOMAIN_THEMES[selected.cat.id]?.hue ?? '#ff3d5a';
  const evidence = skillEvidence[selected.skill.name];
  const relatedProjects = useMemo(() => matchProjects(selected.skill.name), [selected.skill.name]);
  const totalSkills = useMemo(() => skillCategories.reduce((sum, c) => sum + c.skills.length, 0), []);

  return (
    <>
      <SectionHeading
        kicker={`${totalSkills} Technologies · ${skillCategories.length} Engineering Layers`}
        title="My Skill Universe"
        aside={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-white/15 bg-ink-2 p-1" role="group" aria-label="Skills view mode">
              <button
                type="button"
                onClick={() => setMode('bento')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${mode === 'bento' ? 'bg-crimson text-white' : 'text-mist hover:text-bone'}`}
              >
                Bento Grid
              </button>
              <button
                type="button"
                onClick={() => setMode('pit')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${mode === 'pit' ? 'bg-crimson text-white' : 'text-mist hover:text-bone'}`}
              >
                ⚡ Sticker Pit
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 rounded-full border border-white/10 bg-ink-2 p-1" role="tablist" aria-label="Filter skill layers">
            <button
              type="button"
              role="tab"
              aria-selected={activeLayer === 'all'}
              onClick={() => setActiveLayer('all')}
              className={`relative rounded-full px-3 py-1 text-xs font-semibold transition ${activeLayer === 'all' ? 'text-ink' : 'text-mist hover:text-bone'}`}
            >
              {activeLayer === 'all' && <motion.span layoutId="skill-layer-tab" className="absolute inset-0 rounded-full bg-bone" transition={{ duration: 0.3, ease: EASE }} />}
              <span className="relative">All Layers</span>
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
                  {active && <motion.span layoutId="skill-layer-tab" className="absolute inset-0 rounded-full bg-bone" transition={{ duration: 0.3, ease: EASE }} />}
                  <span className="relative">{c.title.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
          </div>
        }
      />

      {/* Live Skill Inspector Dock */}
      <div className="gutter mb-6">
        <div
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink-2/90 p-5 sm:p-6"
          style={{ boxShadow: `inset 0 1px 0 0 ${activeHue}44` }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-20 blur-2xl"
            style={{ background: activeHue }}
          />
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
                    transition={{ duration: 0.2 }}
                  >
                    <h3 className="mt-1 font-display text-3xl leading-none tracking-wide text-bone sm:text-4xl">{selected.skill.name}</h3>
                    <p className="mt-1.5 text-xs text-mist sm:text-sm">
                      {evidence ? evidence.join(' · ') : `${selected.cat.subtitle} — core component of my engineering stack.`}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Connected Projects */}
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
                  Select any technology below to inspect project links
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {mode === 'pit' ? (
        <div className="gutter">
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#0a0a10] p-6 sm:p-8">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.22em] text-crimson-2">
              ⚡ Interactive Sticker Pit — Grab, drag, or tap any tech sticker
            </p>
            <div className="flex flex-wrap gap-3">
              {visibleCategories.flatMap((c) => {
                const theme = DOMAIN_THEMES[c.id] ?? { hue: '#ff3d5a', layer: c.title, span: '' };
                return c.skills.map((s, si) => {
                  const isActive = selected.skill.name === s.name && selected.cat.id === c.id;
                  const rot = ((si % 5) - 2) * 1.5;
                  return (
                    <motion.button
                      key={`${c.id}-${s.name}`}
                      type="button"
                      drag
                      dragMomentum={false}
                      whileDrag={{ scale: 1.12, rotate: 0, zIndex: 20 }}
                      whileHover={{ scale: 1.06, rotate: 0 }}
                      data-cursor="drag"
                      onClick={() => setSelected({ skill: s, cat: c })}
                      style={{
                        rotate: rot,
                        borderColor: isActive ? theme.hue : 'rgba(255,255,255,0.16)',
                        boxShadow: isActive ? `4px 4px 0px ${theme.hue}` : '3px 3px 0px rgba(255,255,255,0.12)',
                      }}
                      className="flex cursor-grab items-center gap-2 rounded-xl border bg-ink-2 px-3.5 py-2.5 text-xs font-bold text-bone active:cursor-grabbing sm:text-sm"
                    >
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-md font-mono text-[10px]"
                        style={{ background: `${theme.hue}25`, color: theme.hue }}
                      >
                        {s.mono}
                      </span>
                      <span>{s.name}</span>
                    </motion.button>
                  );
                });
              })}
            </div>
          </div>
        </div>
      ) : (
      /* 6-Domain Bento Architecture Grid (2+4, 3+3, 4+2 across 6 cols) */
      <div className="gutter grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        {visibleCategories.map((c, idx) => {
          const theme = DOMAIN_THEMES[c.id] ?? { hue: '#ff3d5a', layer: c.title, span: 'lg:col-span-2' };
          const spanClass = activeLayer === 'all' ? theme.span : 'md:col-span-2 lg:col-span-6';
          return (
            <motion.section
              key={c.id}
              layout
              onPointerMove={trackSpot}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-4% 0px' }}
              transition={{ duration: 0.45, delay: Math.min(idx, 3) * 0.05, ease: EASE }}
              className={`spotlight-card group relative overflow-hidden rounded-2xl border border-white/10 bg-ink-2 p-5 sm:p-6 ${spanClass}`}
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-15 transition duration-500 group-hover:opacity-30"
                style={{ background: `radial-gradient(circle, ${theme.hue}, transparent 70%)` }}
              />
              <div className="relative flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: theme.hue }}>
                    {theme.layer}
                  </p>
                  <h3 className="mt-1 font-display text-2xl leading-none tracking-wide text-bone sm:text-3xl">{c.title}</h3>
                  <p className="mt-1 text-xs text-mist">{c.subtitle}</p>
                </div>
                <span className="shrink-0 rounded-full border border-white/10 bg-black/50 px-2.5 py-0.5 font-mono text-[11px] text-mist">
                  {c.skills.length}
                </span>
              </div>

              <div className="relative mt-4 flex flex-wrap gap-2">
                {c.skills.map((s) => {
                  const isActive = selected.skill.name === s.name && selected.cat.id === c.id;
                  const projectCount = matchProjects(s.name).length;
                  return (
                    <button
                      key={s.name}
                      type="button"
                      onMouseEnter={() => setSelected({ skill: s, cat: c })}
                      onClick={() => setSelected({ skill: s, cat: c })}
                      className={`group/chip flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition duration-200 ${
                        isActive
                          ? 'bg-white/[0.11] text-bone'
                          : 'border-white/10 bg-black/45 text-bone/85 hover:border-white/25 hover:bg-white/[0.07]'
                      }`}
                      style={isActive ? { borderColor: theme.hue, boxShadow: `0 0 22px -6px ${theme.hue}88` } : undefined}
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-bold"
                        style={{ background: `${theme.hue}22`, color: theme.hue }}
                      >
                        {s.mono}
                      </span>
                      <span className="text-xs font-semibold sm:text-[13px]">{s.name}</span>
                      {projectCount > 0 && (
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-mist">
                          {projectCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.section>
          );
        })}
      </div>
      )}
    </>
  );
}
