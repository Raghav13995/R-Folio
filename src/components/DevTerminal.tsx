import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { profile, projects, seasons, skillCategories } from '../data/portfolio';
import { useSmoothScroll } from '../hooks/smoothScroll';
import { EASE } from './fx';

type Line = { cmd?: string; out: string[]; tone?: 'accent' | 'muted' | 'ok' };

const QUICK_CMDS = ['help', 'about', 'projects', 'skills', 'experience', 'contact', 'github', 'vibe', 'clear'] as const;

export default function DevTerminal({ onCycleAura }: { onCycleAura: () => void }) {
  const { scrollTo } = useSmoothScroll();
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<Line[]>([
    {
      cmd: 'about',
      out: [`${profile.fullName} — ${profile.role} · SGSITS '26 (8.08 CGPA) · 1000+ DSA`],
      tone: 'ok',
    },
    {
      out: ['Type a command (help, about, projects, skills, experience, contact, github, vibe, clear) or tap a chip above.'],
      tone: 'muted',
    },
  ]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
      setHistory([{ out: ['Terminal cleared. Type "help" to list supported commands.'], tone: 'muted' }]);
      return;
    }

    let out: string[] = [`Command not found: "${cmd}". Type "help" for supported commands.`];
    let tone: Line['tone'] = 'muted';

    switch (cmd) {
      case 'help':
        out = ['Commands: help | about | projects | skills | experience | contact | github | vibe | clear'];
        tone = 'accent';
        break;
      case 'about':
        out = [`${profile.fullName} | ${profile.role}`, profile.intro];
        tone = 'ok';
        break;
      case 'projects':
        out = projects.map((p, i) => `0${i + 1}. ${p.title} (${p.year}) — ${p.stack.slice(0, 4).join(', ')}`);
        tone = 'accent';
        scrollTo('#originals', { offset: -64 });
        break;
      case 'skills':
        out = skillCategories.map((c) => `${c.title}: ${c.skills.map((s) => s.name).join(', ')}`);
        tone = 'ok';
        scrollTo('#skills', { offset: -64 });
        break;
      case 'experience':
        out = seasons.map((s) => `${s.period} — ${s.title} (${s.subtitle})`);
        tone = 'ok';
        scrollTo('#journey', { offset: -64 });
        break;
      case 'contact':
        out = [
          `Email: ${profile.email}`,
          `LinkedIn: ${profile.links.linkedin}`,
          `GitHub: ${profile.links.github}`,
          `Instagram: ${profile.links.instagram}`,
        ];
        tone = 'accent';
        break;
      case 'github':
        out = [`GitHub: ${profile.links.github}`, `R-Folio Repo: ${profile.links.portfolioRepo}`];
        tone = 'ok';
        break;
      case 'vibe':
        onCycleAura();
        out = ['Switched site Aura theme! Also check Off-Script Soundstage (Keys + Video Editing @raghav.agrawal.25).'];
        tone = 'accent';
        break;
    }

    setHistory((prev) => [...prev.slice(-4), { cmd, out, tone }]);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  return (
    <motion.section
      aria-label="Interactive developer terminal"
      className="gutter py-12 sm:py-16"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <div className="dark-surface overflow-hidden rounded-2xl border border-white/15 bg-[#0a0a0f] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            <span className="ml-2 font-mono text-xs font-semibold text-bone">RAGHAV@PORTFOLIO:~</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {QUICK_CMDS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => runCommand(c)}
                className="rounded-md border border-white/10 bg-black/50 px-2.5 py-1 font-mono text-[10px] font-semibold text-bone transition hover:border-crimson-2 hover:text-crimson-2"
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 px-5 py-5 font-mono text-xs sm:text-[13px]">
          {history.map((l, idx) => (
            <div key={idx} className="space-y-1 leading-relaxed">
              {l.cmd && (
                <p className="text-mist">
                  <span className="text-crimson-2">RAGHAV@PORTFOLIO:~$</span> <span className="text-bone">{l.cmd}</span>
                </p>
              )}
              {l.out.map((line, li) => (
                <p key={li} className={l.tone === 'ok' ? 'text-emerald-300' : l.tone === 'accent' ? 'text-crimson-2' : 'text-smoke'}>
                  {line}
                </p>
              ))}
            </div>
          ))}
          <form onSubmit={onSubmit} className="flex items-center gap-2.5 border-t border-white/10 pt-3.5">
            <label htmlFor="dev-terminal-input" className="shrink-0 text-crimson-2">
              RAGHAV@PORTFOLIO:~$
            </label>
            <input
              id="dev-terminal-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="type help, about, projects, skills, experience, contact, github, vibe, or clear..."
              className="w-full bg-transparent text-xs text-bone placeholder:text-smoke/70 focus:outline-none sm:text-[13px]"
            />
          </form>
        </div>
      </div>
    </motion.section>
  );
}
