import type { ReactNode } from 'react';
import type { Palette, Project } from '../data/portfolio';

/**
 * Layered atmospheric backdrop for cards & thumbnails.
 */
export function PosterBackdrop({ palette, children, className = '' }: { palette: Palette; children?: ReactNode; className?: string }) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(120% 90% at 85% 10%, ${palette.via} 0%, transparent 60%),
          radial-gradient(90% 80% at 0% 100%, ${palette.from} 0%, transparent 70%),
          linear-gradient(160deg, ${palette.from} 0%, ${palette.to} 100%)`,
      }}
    >
      <div
        aria-hidden
        className="absolute -right-1/4 -top-1/3 h-[140%] w-[70%] rotate-[18deg] opacity-40"
        style={{ background: `linear-gradient(90deg, transparent, ${palette.accent}44, transparent)` }}
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.14] [background-image:radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1px)] [background-size:20px_20px]"
      />
      {children}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-[#09090d]/35 to-transparent" />
    </div>
  );
}

/**
 * Bespoke UI mockup cover art tailored to each project's actual domain & features.
 */
export function ProjectArt({ project, className = '' }: { project: Project; className?: string }) {
  const a = project.palette.accent;
  return (
    <PosterBackdrop palette={project.palette} className={className}>
      {/* Floating glass UI window preview positioned in the upper-right stage */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-4 top-11 w-[72%] max-w-[330px] rounded-xl border border-white/15 bg-[#0b0b10]/88 p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-transform duration-700 group-hover:-translate-y-1.5 group-hover:scale-[1.03] sm:right-6 sm:top-13 sm:w-[60%] sm:p-3.5"
      >
        <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white/25" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
            <span className="h-2 w-2 rounded-full" style={{ background: a }} />
          </div>
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-mist">{project.id}</span>
        </div>

        {project.id === 'agent-evaluation-platform' && (
          <div className="space-y-2">
            <div className="flex items-end justify-between">
              <span className="text-[10px] font-semibold text-mist">Trajectory Eval Score</span>
              <span className="font-mono text-sm font-bold" style={{ color: a }}>PASS · Rubric</span>
            </div>
            <div className="flex h-10 items-end gap-1.5">
              {[58, 72, 68, 86, 94].map((h, i) => (
                <div key={i} className="flex-1 rounded-t bg-white/10">
                  <div className="w-full rounded-t" style={{ height: `${h}%`, background: i === 4 ? a : `${a}88` }} />
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[9px] text-smoke">
              <span>Tool Accuracy</span>
              <span>Step Trace</span>
              <span>Benchmark</span>
            </div>
          </div>
        )}

        {project.id === 'fraud-investigation-agent' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-md bg-white/[0.04] px-2 py-1.5">
              <span className="text-[10px] font-semibold text-bone">Case Triage Pipeline</span>
              <span className="rounded px-1.5 py-0.5 text-[8px] font-bold uppercase text-ink" style={{ background: a }}>Active</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-center text-[8px] text-mist">
              <div className="rounded border border-white/10 bg-black/40 py-1.5">Signal Scan</div>
              <div className="rounded border border-white/10 bg-black/40 py-1.5">Tool Query</div>
              <div className="rounded border border-white/10 bg-black/40 py-1.5">Audit Brief</div>
            </div>
          </div>
        )}

        {project.id === 'campaign-investigation-agent' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-semibold text-bone">Anomaly Diagnostics</span>
              <span className="font-mono text-[9px]" style={{ color: a }}>SQL + LLM</span>
            </div>
            <svg viewBox="0 0 180 42" className="h-10 w-full">
              <path d="M4 34 L38 28 L72 30 L106 12 L138 20 L176 6" fill="none" stroke={a} strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="106" cy="12" r="3.5" fill={a} />
              <circle cx="176" cy="6" r="3.5" fill="#fff" />
            </svg>
            <div className="flex justify-between text-[8px] text-smoke">
              <span>Channel Drift</span>
              <span>Root-Cause Summary</span>
            </div>
          </div>
        )}

        {project.id === 'sketcha' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-bone">360° Panolens Tour</span>
              <span className="rounded px-1.5 py-0.5 text-[8px] font-bold text-ink" style={{ background: a }}>ML Price</span>
            </div>
            <div className="relative h-10 overflow-hidden rounded-md border border-white/10 bg-gradient-to-r from-white/5 via-white/10 to-white/5">
              <div className="absolute inset-x-3 top-1/2 h-px -translate-y-1/2 bg-white/20" />
              <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2" style={{ borderColor: a }} />
            </div>
            <div className="flex justify-between text-[8px] text-smoke">
              <span>Voice AI Bot</span>
              <span>Geoapify</span>
              <span>Razorpay</span>
            </div>
          </div>
        )}

        {project.id === 'docusign-clone' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-semibold text-bone">Agreement.pdf</span>
              <span className="font-mono text-[8px]" style={{ color: a }}>JWT Verified</span>
            </div>
            <div className="space-y-1.5 rounded border border-white/10 bg-black/40 p-2">
              <div className="h-1.5 w-4/5 rounded bg-white/20" />
              <div className="h-1.5 w-3/5 rounded bg-white/15" />
              <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-1.5">
                <span className="font-serif text-xs italic" style={{ color: a }}>R. Agrawal</span>
                <span className="rounded border px-1 text-[7px] uppercase" style={{ borderColor: a, color: a }}>Signed</span>
              </div>
            </div>
          </div>
        )}

        {project.id === 'gigly' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-semibold text-bone">Marketplace Workspace</span>
              <span className="font-mono text-[8px]" style={{ color: a }}>Stripe</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[8px]">
              <div className="rounded border border-white/10 bg-black/40 p-1.5 text-mist">Client Orders</div>
              <div className="rounded border border-white/10 bg-black/40 p-1.5 text-mist">Freelancer Chat</div>
            </div>
            <div className="flex justify-between text-[8px] text-smoke">
              <span>Gig Catalog</span>
              <span>Earnings</span>
              <span>Ratings</span>
            </div>
          </div>
        )}

        {project.id === 'studynotion' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-semibold text-bone">EdTech Course Studio</span>
              <span className="font-mono text-[8px]" style={{ color: a }}>Cloudinary</span>
            </div>
            <div className="flex items-center gap-2 rounded border border-white/10 bg-black/40 p-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold text-ink" style={{ background: a }}>▶</span>
              <div className="flex-1 space-y-1">
                <div className="h-1.5 w-3/4 rounded bg-white/25" />
                <div className="h-1 w-1/2 rounded bg-white/15" />
              </div>
            </div>
          </div>
        )}
      </div>
    </PosterBackdrop>
  );
}

/** Small platform mark used in the nav and on cards. */
export function SeriesMark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <svg viewBox="0 0 24 32" className="h-[1.1em] w-auto" aria-hidden>
        <path d="M6 27V5h7.5c4 0 6.5 2.2 6.5 5.8s-2.5 5.8-6.5 5.8H6m7 0L20 27" fill="none" stroke="#e5132b" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="font-sans text-[0.62em] font-bold tracking-[0.36em] text-mist">SERIES</span>
    </span>
  );
}
