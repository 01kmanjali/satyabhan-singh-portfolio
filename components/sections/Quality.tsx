"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { quality } from "@/content/site";
import { Reveal, RevealItem, SplitHeading } from "@/components/ui/Reveal";

gsap.registerPlugin(ScrollTrigger);

export default function Quality() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".q-img", { clipPath: "inset(0 0 100% 0 round 28px)" }, { clipPath: "inset(0 0 0% 0 round 28px)", duration: 1.6, ease: "power4.inOut", scrollTrigger: { trigger: ".q-img", start: "top 80%" } });
      gsap.fromTo(".q-img img", { yPercent: -8, scale: 1.15 }, { yPercent: 8, scale: 1.05, ease: "none", scrollTrigger: { trigger: ".q-img", start: "top bottom", end: "bottom top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="quality" ref={root} className="relative overflow-hidden bg-gradient-to-b from-ink via-plum/60 to-ink">
      <div className="section">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-24">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">Manufacturing &amp; quality</p>
            <SplitHeading className="h-display mt-6 text-[clamp(2.6rem,5.6vw,5.6rem)]" lines={["Built to stand", <em key="b" className="grad">for years.</em>]} />
            <p className="mt-6 max-w-md text-lg text-mist">An outdoor pole lives through sun, monsoon and traffic. These are the four things every specification gets right first.</p>
            <div className="q-img relative mt-12 aspect-[4/5] max-w-md overflow-hidden rounded-[28px]">
              <Image src="/images/renders/product-custom.jpg" alt="Illustrative render of a bronze-finish four-arm decorative pole" fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
            </div>
          </div>
          <Reveal as="ul" className="divide-y divide-white/10 border-y border-white/10 self-center">
            {quality.map((q, i) => (
              <RevealItem as="li" key={q.title} className="group grid grid-cols-[4rem_1fr] gap-6 py-12">
                <span className="font-display text-5xl text-white/20 transition-colors duration-700 group-hover:text-neon">0{i + 1}</span>
                <div>
                  <h3 className="font-display text-4xl">{q.title}</h3>
                  <p className="mt-4 max-w-md leading-relaxed text-mist">{q.text}</p>
                </div>
              </RevealItem>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
