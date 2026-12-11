import { person } from "@/content/profile";

/** Personal monogram: interlocked "SS" in a thin gradient ring, plus the name. */
export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#F6B8E5" /><stop offset=".5" stopColor="#F05BCB" /><stop offset="1" stopColor="#7435B8" /></linearGradient>
        </defs>
        <circle cx="17" cy="17" r="15.5" fill="none" stroke="url(#lg)" strokeWidth="1.2" />
        <text x="17" y="22.2" textAnchor="middle" fontFamily="var(--font-cormorant), serif" fontSize="15" fontStyle="italic" fill="url(#lg)" letterSpacing="-1">SS</text>
      </svg>
      <span className="leading-none">
        <span className="block font-display text-[1.35rem] font-medium tracking-wide">{person.name}</span>
        {!compact && <span className="mt-1 block text-[0.55rem] uppercase tracking-[0.34em] text-mist">{person.title}</span>}
      </span>
    </span>
  );
}
