import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export type TrackId = 'gta';

export type SoundtrackTrack = {
  id: TrackId;
  name: string;
  src: string;
};

export const TRACKS: SoundtrackTrack[] = [
  {
    id: 'gta',
    name: 'GTA Theme',
    src: '/assets/gta-theme.mp3',
  },
];

type SoundtrackContextValue = {
  playing: boolean;
  mutedByUser: boolean;
  track: SoundtrackTrack;
  start: () => void;
  enterWithRiff: () => void;
  toggle: () => void;
  nextTrack: () => void;
  duck: (durationMs?: number) => void;
};

const SoundtrackContext = createContext<SoundtrackContextValue | null>(null);

const BASE_VOLUME = 0.45;
const DUCK_VOLUME = 0.08;

export function SoundtrackProvider({ children }: { children: ReactNode }) {
  const [playing, setPlaying] = useState(true);
  const [mutedByUser, setMutedByUser] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const unlockedRef = useRef(false);
  const duckTimerRef = useRef<number | null>(null);
  const track = TRACKS[0];

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      const el = new Audio(track.src);
      el.loop = true;
      el.preload = 'auto';
      el.volume = BASE_VOLUME;
      audioRef.current = el;
    }
    return audioRef.current;
  }, [track.src]);

  // Try playing immediately on mount; if browser blocks autoplay, unlock on first gesture
  useEffect(() => {
    const el = ensureAudio();
    if (!playing || mutedByUser) {
      el.pause();
      return;
    }

    const tryPlay = () => {
      if (mutedByUser) return;
      el.play()
        .then(() => {
          unlockedRef.current = true;
          window.removeEventListener('pointerdown', tryPlay, { capture: true });
          window.removeEventListener('keydown', tryPlay, { capture: true });
        })
        .catch(() => {
          // Browser blocked autoplay until user gesture — listener stays active
        });
    };

    tryPlay();
    window.addEventListener('pointerdown', tryPlay, { passive: true, capture: true });
    window.addEventListener('keydown', tryPlay, { passive: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', tryPlay, { capture: true });
      window.removeEventListener('keydown', tryPlay, { capture: true });
    };
  }, [ensureAudio, playing, mutedByUser]);

  useEffect(() => {
    return () => {
      if (duckTimerRef.current) clearTimeout(duckTimerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  const start = useCallback(() => {
    if (mutedByUser) return;
    const el = ensureAudio();
    setPlaying(true);
    el.play()
      .then(() => {
        unlockedRef.current = true;
      })
      .catch(() => {});
  }, [ensureAudio, mutedByUser]);

  const enterWithRiff = useCallback(() => {
    if (mutedByUser) return;
    const el = ensureAudio();
    setPlaying(true);
    el.play()
      .then(() => {
        unlockedRef.current = true;
      })
      .catch(() => {});
  }, [ensureAudio, mutedByUser]);

  const toggle = useCallback(() => {
    const el = ensureAudio();
    // If browser blocked autoplay and user clicks the music button, start playing instead of muting
    if (!unlockedRef.current && playing && el.paused) {
      setMutedByUser(false);
      el.play()
        .then(() => {
          unlockedRef.current = true;
        })
        .catch(() => {});
      return;
    }

    setPlaying((wasPlaying) => {
      const next = !wasPlaying;
      setMutedByUser(!next);
      if (next) {
        el.play()
          .then(() => {
            unlockedRef.current = true;
          })
          .catch(() => {});
      } else {
        el.pause();
      }
      return next;
    });
  }, [ensureAudio, playing]);

  const nextTrack = useCallback(() => {
    const el = ensureAudio();
    el.currentTime = 0;
    setMutedByUser(false);
    setPlaying(true);
    el.play()
      .then(() => {
        unlockedRef.current = true;
      })
      .catch(() => {});
  }, [ensureAudio]);

  const duck = useCallback(
    (durationMs = 1100) => {
      const el = audioRef.current;
      if (!playing || !el || el.paused) return;
      el.volume = DUCK_VOLUME;
      if (duckTimerRef.current) clearTimeout(duckTimerRef.current);
      duckTimerRef.current = window.setTimeout(() => {
        if (audioRef.current) audioRef.current.volume = BASE_VOLUME;
      }, durationMs);
    },
    [playing],
  );

  return (
    <SoundtrackContext.Provider value={{ playing, mutedByUser, track, start, enterWithRiff, toggle, nextTrack, duck }}>
      {children}
    </SoundtrackContext.Provider>
  );
}

export function useSoundtrack() {
  const ctx = useContext(SoundtrackContext);
  if (!ctx) throw new Error('useSoundtrack must be used inside SoundtrackProvider');
  return ctx;
}
