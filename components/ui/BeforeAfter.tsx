"use client";
import Image from "next/image";
import { useState } from "react";

/** Drag (or use arrow keys) to compare the unlit and lit versions of a scene. */
export default function BeforeAfter({ before, after, alt }: { before: string; after: string; alt: string }) {
  const [v, setV] = useState(52);
  return (
    <div className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-[24px] border border-white/10">
      <Image src={after} alt={`${alt}, lit`} fill sizes="(max-width: 1024px) 100vw, 70vw" className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}>
        <Image src={before} alt={`${alt}, unlit at dusk`} fill sizes="(max-width: 1024px) 100vw, 70vw" className="object-cover" />
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-px bg-white/80 shadow-[0_0_20px_#F05BCB]" style={{ left: `${v}%` }}>
        <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-ink/60 text-sm backdrop-blur">⇆</span>
      </div>
      <span className="absolute left-4 top-4 rounded-full bg-ink/60 px-3 py-1 text-xs uppercase tracking-widest backdrop-blur">Before · unlit</span>
      <span className="absolute right-4 top-4 rounded-full bg-neon/80 px-3 py-1 text-xs uppercase tracking-widest">After · lit</span>
      <input type="range" min={0} max={100} value={v} onChange={(e) => setV(+e.target.value)} className="ba-range" aria-label={`Compare ${alt} before and after lighting`} />
    </div>
  );
}
