import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { profile, projects, skillCategories } from '../data/portfolio';
import { useSmoothScroll } from '../hooks/smoothScroll';
import { EASE } from './fx';

type Line = { cmd?: string; out: string; tone?: 'accent' | 'muted' | 'ok' };

const QUICK_CMDS = ['whoami', 'projects', 'skills', 'vibe', 'clear'] as const;

export default function DevTerminal({ onCycleAura }: { onCycleAura: () => void }) {
  const { scrollTo } = useSmoothScroll();
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<Line[]>([
    { cmd: 'whoami', out: `${profile.fullName} — ${profile.role} · SGSITS '26 (8.08 CGPA) · 1000+ DSA`, tone: 'ok' },
    { out: 'Type a command (help, projects, skills, vibe, contact, clear) or tap a chip below.', tone: 'muted' },
  ]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
      setHistory([{ out: 'Terminal cleared. Try: whoami, projects, skills, vibe, contact', tone: 'muted' }]);
      return;
    }

    let out = `command not found: ${cmd}. Try: help, whoami, projects, skills, vibe, contact`;
    let tone: Line['tone'] = 'muted';

    if (cmd === 'help') {
      out = 'Available: whoami | projects | skills | vibe | contact | clear';
      tone = 'accent';
    } else if (cmd === 'whoami') {
      out = `${profile.fullName} | ${profile.role} | Java, Spring Boot, React, Node.js, GCP & Agentic AI`;
      tone = 'ok';
    } else if (cmd === 'projects') {
      out = `Latest 7 Originals: ${projects.map((p) => `${p.title} (${p.year})`).join(' · ')}`;
      tone = 'accent';
      scrollTo('#originals', { offset: -64 });
    } else if (cmd === 'skills') {
      out = skillCategories.map((c) => `${c.title}: ${c.skills.length}`).join(' | ');
      tone = 'ok';
      scrollTo('#skills', { offset: -64 });
    } else if (cmd === 'vibe') {
      onCycleAura();
      out = 'Switched site Aura theme! Also check Off-Script Soundstage (Keys + Video Editing @raghav.agrawal.25).';
      tone = 'accent';
    } else if (cmd === 'contact') {
      out = `Email: ${profile.email} | LinkedIn: /in/raghav-agrawal-7a72a6250 | IG: @raghav.agrawal.25`;
      tone = 'ok';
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
      className="gutter py-6"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55, ease: EASE }}
    >
      <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0a0a0f] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            <span className="ml-2 font-mono text-[11px] font-semibold text-mist">raghav@impetus: ~/portfolio</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_CMDS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => runCommand(c)}
                className="rounded-md border border-white/10 bg-black/50 px-2 py-0.5 font-mono text-[10px] font-semibold text-bone transition hover:border-crimson-2 hover:text-crimson-2"
              >
                $ {c}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 px-4 py-3 font-mono text-xs">
          {history.map((l, idx) => (
            <div key={idx} className="leading-relaxed">
              {l.cmd && (
                <p className="text-mist">
                  <span className="text-crimson-2">❯</span> <span className="text-bone">{l.cmd}</span>
                </p>
              )}
              <p className={l.tone === 'ok' ? 'text-emerald-300' : l.tone === 'accent' ? 'text-crimson-2' : 'text-smoke'}>
                {l.out}
              </p>
            </div>
          ))}
          <form onSubmit={onSubmit} className="flex items-center gap-2 pt-1">
            <span className="text-crimson-2">❯</span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="type help, vibe, projects, or skills..."
              aria-label="Terminal command input"
              className="w-full bg-transparent text-xs text-bone placeholder:text-smoke/70 focus:outline-none"
            />
          </form>
        </div>
      </div>
    </motion.section>
  );
}
