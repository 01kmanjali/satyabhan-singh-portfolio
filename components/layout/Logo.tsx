import { company } from "@/content/site";

/** Wordmark: a lantern-shaped "O" monogram plus the company name. */
export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#F6B8E5" /><stop offset=".5" stopColor="#F05BCB" /><stop offset="1" stopColor="#7435B8" /></linearGradient>
        </defs>
        <circle cx="16" cy="16" r="14" fill="none" stroke="url(#lg)" strokeWidth="1.6" />
        <path d="M16 6v20M11 11h10l-2 7h-6z" fill="none" stroke="url(#lg)" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="16" cy="14.5" r="1.8" fill="#F05BCB" />
      </svg>
      <span className="leading-none">
        <span className="block font-display text-[1.45rem] font-medium tracking-wide">{company.short}</span>
        {!compact && <span className="block text-[0.55rem] uppercase tracking-[0.34em] text-mist">Lighting &amp; Poles</span>}
      </span>
    </span>
  );
}
