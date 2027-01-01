import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { sectionMeta, viewerProfiles, type ProfileId, type SectionId } from '../data/portfolio';
import { useSoundtrack } from '../hooks/soundtrack';
import { useSmoothScroll } from '../hooks/smoothScroll';
import { SeriesMark } from './Poster';
import { ProfileAvatar } from './ProfileSelector';
import { EASE } from './fx';

type AuraId = 'cinema' | 'acid' | 'vapor';

const AURAS: { id: AuraId; label: string; dot: string }[] = [
  { id: 'cinema', label: 'Crimson', dot: '#ff3d5a' },
  { id: 'acid', label: 'Acid', dot: '#c8ff00' },
  { id: 'vapor', label: 'Vapor', dot: '#22d3ee' },
];

export default function Navbar({
  order,
  profileId,
  aura,
  theme,
  onToggleTheme,
  onAura,
  onSwitch,
  onOpenCmd,
}: {
  order: SectionId[];
  profileId: ProfileId;
  aura: AuraId;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onAura: (a: AuraId) => void;
  onSwitch: (id: ProfileId) => void;
  onOpenCmd: () => void;
}) {
  const { scrollY, scrollYProgress } = useScroll();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [active, setActive] = useState<string>('top');
  const { scrollTo } = useSmoothScroll();
  const soundtrack = useSoundtrack();
  const menuRef = useRef<HTMLDivElement>(null);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 40);
    setHidden(y > 400 && y > prev && !menu && !mobileNav);
  });

  useEffect(() => {
    const ids = ['top', ...order];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [order]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [menu]);

  const go = (id: string) => {
    setMobileNav(false);
    scrollTo(`#${id}`, { offset: id === 'top' ? 0 : -64 });
  };

  const current = viewerProfiles.find((p) => p.id === profileId)!;

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-[60]"
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <div
        className={`gutter flex h-16 items-center justify-between gap-6 transition-colors duration-300 md:h-[72px] ${
          solid || mobileNav ? 'bg-ink/95 border-b border-white/[0.08]' : 'bg-gradient-to-b from-ink/85 to-transparent'
        }`}
      >
        <div className="flex items-center gap-5 xl:gap-8">
          <button type="button" onClick={() => go('top')} className="text-[22px]" aria-label="Back to top">
            <SeriesMark />
          </button>
          <nav className="hidden items-center gap-4 lg:flex xl:gap-6" aria-label="Sections">
            <NavLink label="Home" active={active === 'top'} onClick={() => go('top')} />
            {order.map((id) => (
              <NavLink key={id} label={sectionMeta[id].nav} active={active === id} onClick={() => go(id)} />
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="flex shrink-0 items-center overflow-hidden rounded-full border border-white/15 bg-white/[0.04]" role="group" aria-label="Ambient soundtrack">
            <button
              type="button"
              onClick={soundtrack.toggle}
              aria-label={soundtrack.playing ? `Pause music (${soundtrack.track.name})` : `Play ambient music (${soundtrack.track.name})`}
              title={soundtrack.playing ? `Playing: ${soundtrack.track.name} (click to mute)` : `Play ambient soundtrack (${soundtrack.track.name})`}
              className="flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-[11px] font-semibold text-bone transition hover:text-crimson-2"
            >
              {soundtrack.playing ? (
                <span className="inline-flex h-3 items-end gap-[2px]" aria-hidden>
                  <span className="eq-bar h-full w-[2px] rounded-full bg-crimson-2" style={{ animationDelay: '0s' }} />
                  <span className="eq-bar h-full w-[2px] rounded-full bg-crimson-2" style={{ animationDelay: '0.2s' }} />
                  <span className="eq-bar h-full w-[2px] rounded-full bg-crimson-2" style={{ animationDelay: '0.4s' }} />
                </span>
              ) : (
                <span className="text-mist" aria-hidden>♪</span>
              )}
              <span className="hidden 2xl:inline">{soundtrack.playing ? soundtrack.track.name : 'Rock'}</span>
            </button>
            <button
              type="button"
              onClick={soundtrack.nextTrack}
              aria-label="Next rock guitar track"
              title={`Switch track (current: ${soundtrack.track.name})`}
              className="hidden border-l border-white/15 px-2 py-1.5 text-[10px] text-mist transition hover:text-bone sm:block"
            >
              ⏭
            </button>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-bone transition hover:border-crimson-2 hover:text-crimson-2"
          >
            <span aria-hidden>{theme === 'dark' ? '☀' : '☾'}</span>
            <span className="hidden xl:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <div className="hidden shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] p-1 sm:flex" role="group" aria-label="Theme aura">
            {AURAS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onAura(a.id)}
                title={`Switch to ${a.label} Aura`}
                aria-label={`${a.label} aura`}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-bold tracking-wide transition ${
                  aura === a.id ? 'bg-white/15 text-bone' : 'text-smoke hover:text-bone'
                }`}
              >
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: a.dot }} />
                <span className="hidden 2xl:inline">{a.label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onOpenCmd}
            aria-label="Open quick command menu"
            className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-mist transition hover:border-white/30 hover:text-bone md:flex 2xl:px-3"
          >
            <span className="hidden 2xl:inline">Quick Jump</span>
            <kbd className="rounded border border-white/15 bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-bone">⌘K</kbd>
          </button>
          <button
            type="button"
            onClick={() => go('contact')}
            className="hidden shrink-0 whitespace-nowrap rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold tracking-[0.14em] text-bone transition hover:border-crimson-2 hover:text-crimson-2 sm:block"
          >
            LET&apos;S BUILD
          </button>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenu((m) => !m)}
              aria-haspopup="menu"
              aria-expanded={menu}
              aria-label={`Viewing as ${current.name}. Switch profile`}
              className="flex items-center gap-2 rounded-md p-1"
            >
              <ProfileAvatar id={profileId} size="sm" />
              <motion.span animate={{ rotate: menu ? 180 : 0 }} className="text-[10px] text-mist">
                ▼
              </motion.span>
            </button>
            <AnimatePresence>
              {menu && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="absolute right-0 top-12 w-60 origin-top-right rounded-xl border border-white/10 bg-ink-2 p-2 shadow-2xl"
                >
                  <p className="px-3 pb-2 pt-1 text-[10px] font-semibold tracking-[0.24em] text-smoke">WHO&apos;S WATCHING?</p>
                  {viewerProfiles.map((p) => (
                    <button
                      key={p.id}
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        onSwitch(p.id);
                        setMenu(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-white/5 ${p.id === profileId ? 'bg-white/[0.06]' : ''}`}
                    >
                      <ProfileAvatar id={p.id} size="sm" />
                      <span>
                        <span className="block text-sm text-bone">{p.name}</span>
                        <span className="block text-[11px] text-smoke">{p.blurb}</span>
                      </span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button
            type="button"
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 lg:hidden"
            aria-label={mobileNav ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileNav}
            onClick={() => setMobileNav((v) => !v)}
          >
            <motion.span className="block h-0.5 w-5 bg-bone" animate={{ rotate: mobileNav ? 45 : 0, y: mobileNav ? 4 : 0 }} />
            <motion.span className="block h-0.5 w-5 bg-bone" animate={{ rotate: mobileNav ? -45 : 0, y: mobileNav ? -4 : 0 }} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileNav && (
          <motion.nav
            aria-label="Sections"
            className="gutter border-b border-white/5 bg-ink pb-6 pt-2 lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            {[{ id: 'top', label: 'Home' }, ...order.map((id) => ({ id, label: sectionMeta[id].nav })), { id: 'contact', label: "Let's Build" }].map((l, i) => (
              <motion.button
                key={l.id}
                type="button"
                onClick={() => go(l.id)}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * i }}
                className={`block w-full py-3 text-left font-display text-3xl tracking-wide ${active === l.id ? 'text-crimson-2' : 'text-bone'}`}
              >
                {l.label}
              </motion.button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
      {/* Live reading progress bar */}
      <motion.div aria-hidden className="h-[2px] origin-left bg-gradient-to-r from-crimson via-crimson-2 to-white/70" style={{ scaleX: scrollYProgress }} />
    </motion.header>
  );
}

function NavLink({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`relative text-[13px] font-medium transition ${active ? 'text-bone' : 'text-mist hover:text-bone'}`}>
      {label}
      {active && <motion.span layoutId="nav-underline" className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded bg-crimson" />}
    </button>
  );
}
