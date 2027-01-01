import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { profile, projects, sectionMeta, type Project, type SectionId } from '../data/portfolio';
import { useScrollLock, useSmoothScroll } from '../hooks/smoothScroll';
import { EASE } from './fx';

type Command = {
  id: string;
  group: 'Navigation' | 'Projects' | 'Actions';
  label: string;
  hint: string;
  run: () => void;
};

export default function CommandPalette({
  order,
  onClose,
  onOpenProject,
  onOpenResume,
  onCopyEmail,
}: {
  order: SectionId[];
  onClose: () => void;
  onOpenProject: (p: Project) => void;
  onOpenResume: () => void;
  onCopyEmail: () => void;
}) {
  useScrollLock(true);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const commands = useMemo<Command[]>(() => {
    const navCmds: Command[] = [
      {
        id: 'nav-top',
        group: 'Navigation',
        label: 'Go to Top / Hero',
        hint: 'Section',
        run: () => {
          onClose();
          scrollTo(0, { offset: 0 });
        },
      },
      ...order.map((id) => ({
        id: `nav-${id}`,
        group: 'Navigation' as const,
        label: `Jump to ${sectionMeta[id].card}`,
        hint: sectionMeta[id].meta,
        run: () => {
          onClose();
          scrollTo(`#${id}`, { offset: -64 });
        },
      })),
    ];

    const projCmds: Command[] = projects.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      label: p.title,
      hint: `${p.year} · ${p.genre}`,
      run: () => {
        onClose();
        onOpenProject(p);
      },
    }));

    const actionCmds: Command[] = [
      {
        id: 'act-resume',
        group: 'Actions',
        label: 'View Interactive Resume',
        hint: 'Modal',
        run: () => {
          onClose();
          onOpenResume();
        },
      },
      {
        id: 'act-print',
        group: 'Actions',
        label: 'Print / Save Resume as PDF',
        hint: 'A4 PDF',
        run: () => {
          onClose();
          window.setTimeout(() => window.print(), 120);
        },
      },
      {
        id: 'act-email',
        group: 'Actions',
        label: `Copy Email (${profile.email})`,
        hint: 'Clipboard',
        run: () => {
          onCopyEmail();
          onClose();
        },
      },
    ];

    return [...projCmds, ...navCmds, ...actionCmds];
  }, [order, onClose, scrollTo, onOpenProject, onOpenResume, onCopyEmail]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q) || c.group.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selected]) {
        e.preventDefault();
        filtered[selected].run();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtered, selected, onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[160] flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <motion.div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-ink-2 shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
        initial={{ opacity: 0, y: -16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.97 }}
        transition={{ duration: 0.25, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <span className="font-mono text-xs text-crimson-2">⌘K</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, sections, or actions..."
            className="w-full bg-transparent text-sm text-bone placeholder:text-smoke focus:outline-none"
          />
          <button type="button" onClick={onClose} className="rounded border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-mist hover:text-bone">
            ESC
          </button>
        </div>
        <div data-lenis-prevent className="max-h-[55vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-smoke">No matches found.</p>
          ) : (
            filtered.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onMouseEnter={() => setSelected(i)}
                onClick={c.run}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition ${
                  i === selected ? 'bg-white/[0.08] text-bone' : 'text-mist hover:text-bone'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className="w-16 shrink-0 text-[10px] font-bold uppercase tracking-wider text-crimson-2">{c.group}</span>
                  <span className="text-sm font-medium">{c.label}</span>
                </span>
                <span className="text-xs text-smoke">{c.hint}</span>
              </button>
            ))
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
