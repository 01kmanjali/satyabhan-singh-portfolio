"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience } from "@/content/profile";
import { SplitHeading } from "@/components/ui/Reveal";
import CompanyLogo from "@/components/ui/CompanyLogo";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".tl-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 60%", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".tl-item").forEach((el) => {
        gsap.fromTo(el, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none reverse" } });
        ScrollTrigger.create({ trigger: el, start: "top 60%", end: "bottom 40%", toggleClass: { targets: el, className: "is-active" } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" ref={root} className="relative overflow-hidden">
      <div className="bg-light right-[-20vw] top-1/4 h-[45vw] w-[45vw] bg-neon/60" />
      <div className="section">
        <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="eyebrow">Experience</p>
            <SplitHeading className="h-display mt-6 text-[clamp(2.6rem,5vw,4.8rem)]" lines={["Six roles,", <em key="b" className="grad">since 2013.</em>]} />
            <p className="mt-6 max-w-sm text-mist">From building materials to lighting and decorative poles. Most recent first.</p>
          </div>

          <ol className="timeline relative space-y-5 md:space-y-0 md:pl-12">
            <span className="absolute left-[11px] top-3 hidden h-[calc(100%-1.5rem)] w-px bg-white/10 md:block" aria-hidden="true" />
            <span className="tl-fill absolute left-[11px] top-3 hidden h-[calc(100%-1.5rem)] w-px origin-top bg-gradient-to-b from-neon to-royal shadow-[0_0_12px_#F05BCB] md:block" aria-hidden="true" />
            {experience.map((r) => (
              <li key={r.company} className="tl-item group relative md:py-5">
                <span aria-hidden="true" className={`absolute -left-[45px] top-12 hidden h-3.5 w-3.5 rounded-full border-2 bg-ink transition-all duration-500 md:block ${r.current ? "border-neon shadow-[0_0_18px_#F05BCB]" : "border-white/30 group-[.is-active]:border-neon group-[.is-active]:shadow-[0_0_14px_#F05BCB]"}`} />
                <article className={`relative overflow-hidden rounded-3xl border p-7 transition-all duration-700 ease-luxe hover:-translate-y-1 md:p-9 ${r.current ? "border-neon/45 bg-gradient-to-br from-royal/25 via-plum to-ink shadow-[0_30px_80px_-40px_rgba(240,91,203,0.8)]" : "border-white/10 bg-white/[0.025] hover:border-neon/35 hover:bg-white/[0.045]"}`}>
                  <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-neon/20 opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100" aria-hidden="true" />
                  <CompanyLogo logo={r.logo} alt={`${r.company} logo`} height={r.logo.w / r.logo.h > 5 ? 24 : 36} maxWidth={200} className="mb-6 transition-transform duration-500 group-hover:scale-[1.04]" />
                  <p className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.22em] text-blush">
                    {r.period}
                    {r.current && <span className="rounded-full border border-neon/50 bg-neon/15 px-2.5 py-0.5 text-[0.6rem] tracking-[0.2em] text-white">Current</span>}
                  </p>
                  <h3 className="mt-4 font-display text-3xl leading-tight md:text-[2.6rem]">{r.role}</h3>
                  <p className="mt-1 text-lg text-white/85">{r.company}</p>
                  <p className="mt-4 text-sm text-mist">{r.area}</p>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
