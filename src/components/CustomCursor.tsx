import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useFinePointer, useReducedMotionPref } from '../hooks/useMedia';

const LABELS: Record<string, string> = { view: 'VIEW', play: '▶', link: '↗', drag: '↔', close: '✕' };

/**
 * High-FPS custom cursor: pure transform + opacity animation, zero layout reflow,
 * and state updates only when hover target mode changes.
 */
export default function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const enabled = fine && !reduced;

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 700, damping: 42, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 700, damping: 42, mass: 0.3 });

  const [mode, setMode] = useState<string | null>(null);
  const [hoverLink, setHoverLink] = useState(false);
  const [visible, setVisible] = useState(false);
  const [down, setDown] = useState(false);

  const modeRef = useRef<string | null>(null);
  const linkRef = useRef(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-custom-cursor');

    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      const t = e.target as HTMLElement | null;
      const nextMode = t?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? null;
      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
      const nextLink = !nextMode && Boolean(t?.closest('a,button,[role="button"]'));
      if (nextLink !== linkRef.current) {
        linkRef.current = nextLink;
        setHoverLink(nextLink);
      }
    };
    const leave = () => {
      visibleRef.current = false;
      setVisible(false);
    };
    const press = () => setDown(true);
    const release = () => setDown(false);

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', press, { passive: true });
    window.addEventListener('pointerup', release, { passive: true });
    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const label = mode ? LABELS[mode] : null;
  const targetScale = label ? (mode === 'view' ? 1 : 0.72) : hoverLink ? 0.48 : 0.14;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[200] flex h-[72px] w-[72px] items-center justify-center rounded-full will-change-transform"
      style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
      animate={{
        scale: down ? targetScale * 0.85 : targetScale,
        opacity: visible ? 1 : 0,
        backgroundColor: label ? 'rgba(229,19,43,0.92)' : hoverLink ? 'rgba(244,241,236,0.12)' : 'rgba(244,241,236,1)',
      }}
      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
    >
      {label && <span className="font-sans text-[12px] font-bold tracking-[0.18em] text-white">{label}</span>}
    </motion.div>
  );
}
