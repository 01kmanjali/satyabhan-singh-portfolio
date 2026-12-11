"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { applications } from "@/content/site";
import BeforeAfter from "@/components/ui/BeforeAfter";
import { SplitHeading } from "@/components/ui/Reveal";

gsap.registerPlugin(ScrollTrigger);

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState(0);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const dist = () => el.scrollWidth - window.innerWidth + window.innerWidth * 0.06;
      const tween = gsap.to(el, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: ".h-pin", start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true },
      });
      gsap.utils.toArray<HTMLElement>(".panel-img").forEach((img) => {
        gsap.fromTo(img, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", ease: "none", scrollTrigger: { trigger: img, containerAnimation: tween, start: "left 95%", end: "left 45%", scrub: true } });
        gsap.fromTo(img.querySelector("img"), { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: img, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  const a = applications[sel];
  return (
    <section id="projects" ref={root} className="relative">
      <div className="section pb-16 md:pb-20">
        <div className="grid items-end gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Projects &amp; applications</p>
            <SplitHeading className="h-display mt-6 text-[clamp(2.8rem,6.4vw,6.4rem)]" lines={["Where the light", <em key="b" className="grad">belongs.</em>]} />
          </div>
          <p className="max-w-lg text-lg leading-relaxed text-mist lg:justify-self-end">
            The settings these products are made for, from grand boulevards to quiet garden paths. Scenes are illustrative renders; completed project photography can be added here.
          </p>
        </div>
      </div>

      <div className="h-pin overflow-hidden lg:flex lg:h-svh lg:items-center">
        <div ref={track} className="h-track snap-x snap-mandatory overflow-x-auto px-[6vw] pb-6 max-lg:[scrollbar-width:none] lg:overflow-visible lg:pb-0" tabIndex={0} aria-label="Application gallery">
          {applications.map((p, i) => (
            <article key={p.slug} className="w-[82vw] shrink-0 snap-center md:w-[60vw] lg:w-[52vw]">
              <div className="panel-img relative aspect-[16/10] overflow-hidden rounded-[24px]">
                <Image src={p.image} alt={`Illustrative scene: ${p.name}`} fill sizes="(max-width: 768px) 82vw, 52vw" className="object-cover" />
                <span className="absolute bottom-5 left-5 font-display text-7xl text-white/15 md:text-8xl" aria-hidden="true">0{i + 1}</span>
              </div>
              <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-10">
                <h3 className="font-display text-3xl md:text-4xl">{p.name}</h3>
                <div className="max-w-sm">
                  <p className="text-sm leading-relaxed text-mist">{p.text}</p>
                  <p className="mt-3 text-xs uppercase tracking-[0.2em] text-blush">Typical product · {p.product}</p>
                </div>
              </div>
            </article>
          ))}
          <div className="w-[6vw] shrink-0 max-lg:hidden" />
        </div>
      </div>

      {/* before / after */}
      <div className="section pt-20 md:pt-32">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.6fr] lg:items-center">
          <div>
            <p className="eyebrow">Before &amp; after</p>
            <h3 className="h-display mt-6 text-[clamp(2.2rem,4vw,3.8rem)]">See what light <em className="grad">changes.</em></h3>
            <p className="mt-5 text-mist">Drag the handle to compare each scene unlit at dusk and lit at night.</p>
            <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Choose a scene">
              {applications.map((p, i) => (
                <button key={p.slug} role="tab" aria-selected={i === sel} onClick={() => setSel(i)}
                  className={`min-h-11 rounded-full border px-4 text-sm transition ${i === sel ? "border-neon bg-neon/15 text-white" : "border-white/15 text-mist hover:text-white"}`}>
                  {p.name.split(" &")[0]}
                </button>
              ))}
            </div>
          </div>
          <BeforeAfter key={a.slug} before={a.before} after={a.image} alt={a.name} />
        </div>
      </div>
    </section>
  );
}
