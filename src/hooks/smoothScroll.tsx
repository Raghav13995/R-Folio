import { createContext, useCallback, useContext, useRef, type ReactNode } from 'react';
import { useReducedMotionPref } from './useMedia';

type ScrollApi = {
  scrollTo: (target: string | HTMLElement | number, opts?: { offset?: number; immediate?: boolean }) => void;
  lock: () => void;
  unlock: () => void;
};

const ScrollCtx = createContext<ScrollApi | null>(null);

/**
 * Uses native browser compositor scrolling (0ms JS wheel overhead, zero scroll-jack lag).
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotionPref();
  const locks = useRef(0);

  const scrollTo = useCallback<ScrollApi['scrollTo']>(
    (target, opts = {}) => {
      const offset = opts.offset ?? -72;
      const behavior: ScrollBehavior = opts.immediate || reduced ? 'auto' : 'smooth';
      if (typeof target === 'number') {
        window.scrollTo({ top: Math.max(0, target + offset), behavior });
        return;
      }
      const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: Math.max(0, top), behavior });
    },
    [reduced],
  );

  const lock = useCallback(() => {
    locks.current += 1;
    document.documentElement.style.overflow = 'hidden';
  }, []);

  const unlock = useCallback(() => {
    locks.current = Math.max(0, locks.current - 1);
    if (locks.current === 0) {
      document.documentElement.style.overflow = '';
    }
  }, []);

  return <ScrollCtx.Provider value={{ scrollTo, lock, unlock }}>{children}</ScrollCtx.Provider>;
}

export function useSmoothScroll() {
  const ctx = useContext(ScrollCtx);
  if (!ctx) throw new Error('useSmoothScroll must be used inside SmoothScrollProvider');
  return ctx;
}

/** Locks page scroll while `active` is true (used by overlays). */
export function useScrollLock(active: boolean) {
  const { lock, unlock } = useSmoothScroll();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  if (typeof window !== 'undefined') {
    // Managed cleanly via effect below
  }
  const lockRef = useRef({ lock, unlock });
  lockRef.current = { lock, unlock };

  // Use standard effect
  useEffectLock(active, lockRef.current);
}

import { useEffect } from 'react';
function useEffectLock(active: boolean, api: { lock: () => void; unlock: () => void }) {
  useEffect(() => {
    if (!active) return;
    api.lock();
    return () => api.unlock();
  }, [active, api]);
}
