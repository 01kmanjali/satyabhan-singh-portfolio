"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { industry, person } from "@/content/profile";
import { SplitHeading } from "@/components/ui/Reveal";

/** Interactive category gallery. Images are real Unsplash photographs representative of each category, not products made by him. */
export default function Industry() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const cur = industry[i];

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((x) => (x + 1) % industry.length), 5200);
    return () => clearTimeout(t);
  }, [i, paused]);

  return (
    <section id="industry" className="relative overflow-hidden" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)}>
      <div className="bg-light left-1/2 top-10 h-[40vw] w-[40vw] bg-royal" />
      <div className="section">
        <p className="eyebrow">Industry expertise</p>
        <SplitHeading className="h-display mt-6 text-[clamp(2.6rem,5vw,4.8rem)]" lines={["Categories across", <em key="b" className="grad">his career.</em>]} />
        <p className="mt-6 max-w-xl text-mist">The kinds of outdoor lighting and poles that his roles in the industry have involved selling, marketing and developing markets for.</p>

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <ul className="order-2 grid grid-cols-1 gap-1 sm:grid-cols-2 lg:order-1 lg:grid-cols-1" role="tablist" aria-label="Lighting categories">
            {industry.map((c, k) => (
              <li key={c.name} role="presentation">
                <button type="button" role="tab" aria-selected={k === i} aria-controls="industry-panel" onClick={() => setI(k)}
                  className={`group flex w-full items-center gap-4 rounded-2xl px-4 py-3.5 text-left transition-all duration-500 ${k === i ? "bg-white/[0.06] text-white" : "text-mist hover:bg-white/[0.03] hover:text-white"}`}>
                  <span className={`text-xs tabular-nums ${k === i ? "text-neon" : "text-white/30"}`}>0{k + 1}</span>
                  <span className="font-display text-xl md:text-2xl">{c.name}</span>
                  <span className={`ml-auto h-px transition-all duration-700 ${k === i ? "w-10 bg-neon" : "w-0 bg-white/30 group-hover:w-5"}`} />
                </button>
              </li>
            ))}
          </ul>

          <div id="industry-panel" role="tabpanel" aria-live="polite" className="order-1 lg:order-2">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-white/10 bg-plum sm:aspect-[16/11] lg:aspect-[4/5]">
              <AnimatePresence initial={false}>
                <motion.div key={cur.image} className="absolute inset-0"
                  initial={{ clipPath: "inset(0 0 0 100%)", scale: 1.12 }} animate={{ clipPath: "inset(0 0 0 0%)", scale: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}>
                  <Image src={cur.image} alt={`Photograph of ${cur.name.toLowerCase()}`} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
                </motion.div>
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent p-7 pt-28">
                <AnimatePresence mode="wait">
                  <motion.div key={cur.name} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5 }}>
                    <h3 className="font-display text-3xl md:text-4xl">{cur.name}</h3>
                    <p className="mt-2 max-w-md text-sm text-white/80">{cur.text}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="absolute inset-x-0 top-0 h-0.5 bg-white/10" aria-hidden="true">
                <motion.div key={i + String(paused)} className="h-full origin-left bg-gradient-to-r from-royal to-neon" initial={{ scaleX: 0 }} animate={{ scaleX: paused ? 0 : 1 }} transition={{ duration: paused ? 0 : 5.2, ease: "linear" }} />
              </div>
            </div>
            <p className="mt-4 text-xs text-mist/70">
              Photo: <a href={cur.credit.url} target="_blank" rel="noopener noreferrer" className="underline decoration-white/20 underline-offset-2 hover:text-white">{cur.credit.author}</a> on Unsplash. Representative photographs of each category, not products made by {person.name}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
