"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { journey } from "@/content/profile";
import { SplitHeading } from "@/components/ui/Reveal";
import CompanyLogo from "@/components/ui/CompanyLogo";

gsap.registerPlugin(ScrollTrigger);

/** Career progression as a pinned horizontal scroll on desktop; a vertical stack on small screens. */
export default function Journey() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const dist = () => el.scrollWidth - window.innerWidth + window.innerWidth * 0.06;
      const tween = gsap.to(el, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: ".journey-pin", start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      gsap.fromTo(".journey-bar", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".journey-pin", start: "top top", end: () => `+=${dist()}`, scrub: true } });
      gsap.utils.toArray<HTMLElement>(".j-card").forEach((c) => {
        gsap.fromTo(c.querySelector(".j-year"), { xPercent: 25, opacity: 0.2 }, { xPercent: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: c, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="journey" ref={root} className="relative" aria-labelledby="journey-title">
      <div className="journey-pin relative flex min-h-svh flex-col justify-center overflow-hidden py-24 lg:py-0">
        <div className="bg-light left-1/4 top-1/3 h-[38vw] w-[38vw] bg-royal" />
        <div className="relative mx-auto w-full max-w-[1400px] px-[6vw]">
          <p className="eyebrow">Professional journey</p>
          <SplitHeading className="h-display mt-6 text-[clamp(2.4rem,5vw,4.8rem)]" lines={["From Business Development", <em key="b" className="grad" id="journey-title">to Leadership.</em>]} />
        </div>
        <ol ref={track} className="relative mt-14 flex flex-col gap-5 px-[6vw] lg:w-max lg:flex-row lg:gap-6">
          {journey.map((j, i) => (
            <li key={j.company} className={`j-card group relative flex w-full flex-col justify-between overflow-hidden rounded-3xl border p-7 transition-colors duration-700 lg:h-[54vh] lg:w-[min(30vw,440px)] lg:p-9 ${j.current ? "border-neon/50 bg-gradient-to-b from-royal/30 to-plum" : "border-white/10 bg-white/[0.03] hover:border-neon/35"}`}>
              <span className="j-year pointer-events-none absolute right-5 top-3 font-display text-[6.5rem] font-light leading-none text-white/[0.07] lg:text-[8rem]" aria-hidden="true">{j.start}</span>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-blush">Chapter 0{i + 1}</p>
                <p className="mt-3 font-display text-2xl italic text-white/80">{j.chapter}</p>
              </div>
              <div className="mt-10 lg:mt-0">
                <CompanyLogo logo={j.logo} alt={`${j.company} logo`} height={j.logo.w / j.logo.h > 5 ? 20 : 28} maxWidth={170} className="mb-5" />
                <h3 className="font-display text-3xl leading-tight md:text-4xl">{j.role}</h3>
                <p className="mt-2 text-white/85">{j.company}</p>
                <p className="mt-3 text-sm text-mist">{j.period}</p>
              </div>
              {i < journey.length - 1 && <span className="absolute right-6 top-1/2 hidden text-2xl text-neon/60 lg:block" aria-hidden="true">→</span>}
            </li>
          ))}
        </ol>
        <div className="relative mx-auto mt-12 hidden w-full max-w-[1400px] px-[6vw] lg:block" aria-hidden="true">
          <div className="h-px w-full bg-white/10"><div className="journey-bar h-px origin-left bg-gradient-to-r from-royal to-neon" /></div>
          <div className="mt-3 flex justify-between text-[0.68rem] uppercase tracking-[0.25em] text-mist"><span>Business Development Manager · 2013</span><span>Vice President · today</span></div>
        </div>
      </div>
    </section>
  );
}
