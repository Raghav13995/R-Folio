import { useEffect, useRef, useState } from 'react';
import { useFinePointer, useReducedMotionPref } from '../hooks/useMedia';

const LABELS: Record<string, string> = { view: 'VIEW', play: '▶', link: '↗', drag: '↔', close: '✕' };

/**
 * Zero-overhead custom cursor: updates transform directly on DOM via ref (no Framer Motion springs
 * or React re-renders during pointer motion).
 */
export default function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const enabled = fine && !reduced;

  const elRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<string | null>(null);
  const [hoverLink, setHoverLink] = useState(false);
  const [visible, setVisible] = useState(false);

  const modeRef = useRef<string | null>(null);
  const linkRef = useRef(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-custom-cursor');

    const move = (e: PointerEvent) => {
      if (elRef.current) {
        elRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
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

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
    };
  }, [enabled]);

  if (!enabled) return null;
  const label = mode ? LABELS[mode] : null;
  const scaleClass = label ? (mode === 'view' ? 'h-16 w-16' : 'h-12 w-12') : hoverLink ? 'h-8 w-8' : 'h-2.5 w-2.5';

  return (
    <div
      ref={elRef}
      aria-hidden
      className={`pointer-events-none fixed left-0 top-0 z-[200] flex items-center justify-center rounded-full transition-[width,height,background-color,opacity] duration-150 ease-out will-change-transform ${scaleClass}`}
      style={{
        opacity: visible ? 1 : 0,
        backgroundColor: label ? 'rgba(229,19,43,0.92)' : hoverLink ? 'rgba(244,241,236,0.16)' : 'rgba(244,241,236,1)',
        border: hoverLink && !label ? '1px solid rgba(244,241,236,0.7)' : 'none',
      }}
    >
      {label && <span className="font-sans text-[11px] font-bold tracking-[0.18em] text-white">{label}</span>}
    </div>
  );
}
