import { type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Lightweight hover lift wrapper without spring physics loops. */
export function Magnetic({ children, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  return <span className={`inline-flex transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 ${className}`}>{children}</span>;
}

/** Clean GPU-composited card hover container without continuous pointermove springs. */
export function Tilt({
  children,
  className = '',
  ...rest
}: { children: ReactNode; max?: number; className?: string; glare?: boolean } & Omit<HTMLMotionProps<'div'>, 'children'>) {
  return (
    <motion.div {...rest} className={`relative transition-transform duration-300 ease-out hover:-translate-y-1 ${className}`}>
      {children}
    </motion.div>
  );
}

/** Crisp GPU-composited reveal for headings (transform + opacity only). */
export function RevealText({ text, className = '', delay = 0, as = 'span' }: { text: string; className?: string; delay?: number; as?: 'span' | 'h2' | 'h3' | 'p' }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-4% 0px' }}
      transition={{ duration: 0.5, delay, ease: EASE }}
    >
      {text}
    </Tag>
  );
}

/** Small kicker + big title used at the top of every section. */
export function SectionHeading({ kicker, title, aside }: { kicker: string; title: string; aside?: ReactNode }) {
  return (
    <div className="gutter mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-9">
      <div>
        <div className="mb-2 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-crimson-2">
          <span className="h-px w-8 bg-crimson-2" />
          {kicker}
        </div>
        <RevealText as="h2" text={title} className="font-display text-[clamp(2.4rem,6vw,5rem)] leading-[0.9] tracking-wide text-bone" />
      </div>
      {aside}
    </div>
  );
}

/** Lightweight ambient CSS dot field — zero requestAnimationFrame loops. */
export function Particles({ className = '' }: { count?: number; color?: string; className?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,90,110,0.45)_1px,transparent_1px)] [background-size:36px_36px] ${className}`}
    />
  );
}
