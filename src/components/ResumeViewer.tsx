import { useState } from 'react';
import { motion } from 'framer-motion';
import { achievements, certifications, education, experience, profile, projects, skillCategories } from '../data/portfolio';
import { EASE, Magnetic, SectionHeading } from './fx';

/** THE FULL STORY — a designed resume preview plus view / download actions. */
export default function ResumeSection({ onView }: { onView: () => void }) {
  return (
    <>
      <SectionHeading kicker="The screenplay" title="The Full Story" />
      <div className="gutter grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
        <motion.div
          initial={{ opacity: 0, y: 60, rotateX: 10 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 1.1, ease: EASE }}
          style={{ transformPerspective: 1600 }}
        >
          <CollapsibleSheet />
        </motion.div>

        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="font-serif text-3xl italic leading-tight text-bone">Every episode, on one page.</p>
          <p className="mt-3 text-sm leading-relaxed text-mist">
            Education, experience, projects, technical skills and achievements — view it here or print a copy.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Magnetic className="w-full">
              <button
                type="button"
                data-cursor="view"
                onClick={onView}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-bone px-6 text-[15px] font-bold text-ink transition hover:bg-white"
              >
                ▶ View Resume
              </button>
            </Magnetic>
            <Magnetic className="w-full">
              {profile.resumePdf ? (
                <a
                  href={profile.resumePdf}
                  download="Raghav_Agrawal_Resume.pdf"
                  data-cursor="link"
                  className="glass flex min-h-12 w-full items-center justify-center gap-2 rounded-md px-6 text-[15px] font-semibold text-bone transition hover:bg-white/15"
                >
                  ⤓ Download Resume
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => window.print()}
                  data-cursor="link"
                  className="glass flex min-h-12 w-full items-center justify-center gap-2 rounded-md px-6 text-[15px] font-semibold text-bone transition hover:bg-white/15"
                >
                  ⤓ Print / Save PDF
                </button>
              )}
            </Magnetic>
          </div>
          <dl className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-xl bg-white/10 text-center">
            {[
              { v: education[0].score.replace('CGPA ', ''), k: 'CGPA' },
              { v: String(projects.length), k: 'Originals' },
              { v: '1000+', k: 'DSA Solved' },
            ].map((s) => (
              <div key={s.k} className="bg-ink-2 px-2 py-4">
                <dd className="font-display text-3xl leading-none text-bone">{s.v}</dd>
                <dt className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-smoke">{s.k}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </>
  );
}

/** On phones the sheet starts as a teaser so the page keeps its pace; desktop shows it in full. */
function CollapsibleSheet() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <div className={`overflow-hidden transition-[max-height] duration-700 ease-[var(--ease-cine)] md:max-h-none ${open ? 'max-h-[4000px]' : 'max-h-[560px]'}`}>
        <ResumeSheet />
      </div>
      {!open && (
        <div className="absolute inset-x-0 bottom-0 flex h-48 items-end justify-center rounded-b-2xl bg-gradient-to-t from-ink via-ink/85 to-transparent pb-4 md:hidden">
          <button type="button" onClick={() => setOpen(true)} className="glass min-h-11 rounded-full px-5 text-sm font-semibold text-bone">
            Read the full story ↓
          </button>
        </div>
      )}
    </div>
  );
}

function H({ children }: { children: string }) {
  return <h4 className="mb-3 mt-7 border-b border-white/10 pb-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-crimson-2 first:mt-0">{children}</h4>;
}

export function ResumeSheet() {
  return (
    <article className="relative overflow-hidden rounded-2xl bg-[linear-gradient(180deg,#121218,#0c0c11)] p-6 ring-1 ring-white/10 sm:p-10">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-crimson-2/70 to-transparent" />
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-[10px] font-bold tracking-[0.34em] text-smoke">STARRING</p>
          <h3 className="mt-1 font-display text-[clamp(1.9rem,4.4vw,3.2rem)] leading-[0.9] tracking-wide text-bone">{profile.fullName}</h3>
        </div>
        <div className="text-xs leading-relaxed text-mist sm:text-right">
          <p className="text-bone">{profile.role}</p>
          <a href={`mailto:${profile.email}`} className="mt-0.5 block hover:text-bone">
            {profile.email}
          </a>
          <p className="mt-1">
            {profile.links.linkedin && (
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="hover:text-bone">
                LinkedIn ↗
              </a>
            )}
            {profile.links.linkedin && profile.links.instagram && ' · '}
            {profile.links.instagram && (
              <a href={profile.links.instagram} target="_blank" rel="noreferrer" className="hover:text-bone">
                Instagram ↗
              </a>
            )}
          </p>
        </div>
      </header>

      <div className="grid gap-x-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <H>Education</H>
          {education.map((e) => (
            <div key={e.school} className="mb-4">
              <div className="flex flex-wrap justify-between gap-x-3">
                <p className="text-sm font-semibold text-bone">
                  {e.school}, {e.place}
                </p>
                <p className="text-xs text-smoke">{e.period}</p>
              </div>
              <p className="text-xs text-mist">
                {e.degree} · <span className="text-bone/80">{e.score}</span>
              </p>
            </div>
          ))}

          <H>Work Experience</H>
          {experience.map((x) => (
            <div key={x.company}>
              <div className="flex flex-wrap justify-between gap-x-3">
                <p className="text-sm font-semibold text-bone">
                  {x.company} — {x.role}
                </p>
                <p className="text-xs text-smoke">{x.period}</p>
              </div>
              <ul className="mt-2 space-y-1.5">
                {x.points.map((p) => (
                  <li key={p} className="flex gap-2 text-xs leading-relaxed text-mist">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-crimson-2" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <H>Projects</H>
          {projects.map((p) => (
            <div key={p.id} className="mb-3">
              <div className="flex flex-wrap justify-between gap-x-3">
                <p className="text-sm font-semibold text-bone">{p.title}</p>
                <p className="text-xs text-smoke">{p.year}</p>
              </div>
              <p className="text-xs text-mist">{p.stack.join(', ')}</p>
            </div>
          ))}
        </div>

        <div>
          <H>Skills</H>
          <div className="space-y-2">
            {skillCategories.map((c) => (
              <p key={c.id} className="text-xs leading-relaxed text-mist">
                <span className="font-semibold text-bone">{c.title}: </span>
                {c.skills.map((s) => s.name).join(', ')}
              </p>
            ))}
          </div>

          <H>Achievements</H>
          <ul className="space-y-2">
            {achievements.map((a) => (
              <li key={a.id} className="text-xs leading-relaxed text-mist">
                <span className="font-semibold text-bone">
                  {a.title} — {a.org}.
                </span>{' '}
                {a.detail}
              </li>
            ))}
          </ul>

          {certifications.length > 0 ? (
            <>
              <H>Certifications</H>
              <p className="text-xs leading-relaxed text-mist">
                {Array.from(new Set(certifications.map((c) => c.issuer)))
                  .map((iss) => `${iss}: ${certifications.filter((c) => c.issuer === iss).map((c) => c.name).join(', ')}`)
                  .join(' · ')}
              </p>
            </>
          ) : (
            <>
              <H>Focus Areas</H>
              <p className="text-xs leading-relaxed text-mist">{profile.interests.join(' · ')}</p>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

/** Clean, white-paper A4 resume rendered exclusively during browser Print / Save as PDF. */
export function PrintResume() {
  return (
    <div className="print-only bg-white text-[#111827]" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <header className="border-b-2 border-[#111827] pb-3">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h1 className="text-[22pt] font-bold tracking-tight text-[#09090b]">{profile.fullName}</h1>
            <p className="text-[10pt] font-semibold text-[#b91c1c]">{profile.role}</p>
          </div>
          <div className="text-right text-[8.5pt] leading-snug text-[#374151]">
            <p>{profile.location}</p>
            <p>{profile.email}</p>
            <p>
              {profile.links.linkedin && <span>linkedin.com/in/raghav-agrawal-7a72a6250</span>}
              {profile.links.linkedin && profile.links.instagram && ' · '}
              {profile.links.instagram && <span>@raghav.agrawal.25</span>}
            </p>
          </div>
        </div>
        <p className="mt-2 text-[8.5pt] leading-relaxed text-[#374151]">{profile.intro}</p>
      </header>

      <div className="mt-3.5 space-y-3">
        <section className="break-inside-avoid">
          <h2 className="mb-1.5 border-b border-[#d1d5db] pb-0.5 text-[9pt] font-bold uppercase tracking-[0.14em] text-[#b91c1c]">
            Experience
          </h2>
          {experience.map((x) => (
            <div key={x.company} className="mb-1.5">
              <div className="flex justify-between text-[9.5pt] font-bold text-[#111827]">
                <span>
                  {x.company} — {x.role}
                </span>
                <span className="font-medium text-[#4b5563]">{x.period}</span>
              </div>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[8.5pt] leading-snug text-[#374151]">
                {x.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="break-inside-avoid">
          <h2 className="mb-1.5 border-b border-[#d1d5db] pb-0.5 text-[9pt] font-bold uppercase tracking-[0.14em] text-[#b91c1c]">
            Education
          </h2>
          {education.map((e) => (
            <div key={e.school} className="flex justify-between text-[9pt]">
              <div>
                <span className="font-bold text-[#111827]">{e.school}</span>
                <span className="text-[#374151]"> — {e.degree}</span>
                <span className="font-semibold text-[#111827]"> ({e.score})</span>
              </div>
              <span className="text-[#4b5563]">{e.period}</span>
            </div>
          ))}
        </section>

        <section>
          <h2 className="mb-1.5 border-b border-[#d1d5db] pb-0.5 text-[9pt] font-bold uppercase tracking-[0.14em] text-[#b91c1c]">
            Featured Projects
          </h2>
          <div className="space-y-1.5">
            {projects.map((p) => (
              <div key={p.id} className="break-inside-avoid">
                <div className="flex items-baseline justify-between gap-2 text-[9pt]">
                  <span>
                    <strong className="text-[#111827]">{p.title}</strong>
                    <span className="text-[#4b5563]"> · {p.stack.join(', ')}</span>
                  </span>
                  <span className="shrink-0 text-[8pt] text-[#4b5563]">{p.year}</span>
                </div>
                <p className="text-[8.2pt] leading-snug text-[#374151]">{p.logline}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="break-inside-avoid">
          <h2 className="mb-1.5 border-b border-[#d1d5db] pb-0.5 text-[9pt] font-bold uppercase tracking-[0.14em] text-[#b91c1c]">
            Technical Skills
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-[8.3pt] leading-snug text-[#374151]">
            {skillCategories.map((c) => (
              <p key={c.id}>
                <strong className="text-[#111827]">{c.title}: </strong>
                {c.skills.map((s) => s.name).join(', ')}
              </p>
            ))}
          </div>
        </section>

        <section className="break-inside-avoid">
          <h2 className="mb-1.5 border-b border-[#d1d5db] pb-0.5 text-[9pt] font-bold uppercase tracking-[0.14em] text-[#b91c1c]">
            Achievements &amp; Beyond Code
          </h2>
          <ul className="list-disc space-y-0.5 pl-4 text-[8.3pt] leading-snug text-[#374151]">
            {achievements.map((a) => (
              <li key={a.id}>
                <strong className="text-[#111827]">{a.title}:</strong> {a.detail}
              </li>
            ))}
            <li>
              <strong className="text-[#111827]">Creative &amp; Music:</strong> Keyboard Player, Video Editing, and Content Creation (@raghav.agrawal.25).
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
