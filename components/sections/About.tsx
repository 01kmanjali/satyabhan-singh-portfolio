"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { person } from "@/content/profile";
import { Reveal, RevealItem, SplitHeading } from "@/components/ui/Reveal";

gsap.registerPlugin(ScrollTrigger);

const FOCUS = [
  "Business development",
  "Sales strategy",
  "Marketing management",
  "Client relationships",
  "Market development",
  "Lighting industry knowledge",
  "Leadership and business growth",
];

export default function About() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".about-photo", { clipPath: "inset(16% 14% 16% 14% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none", scrollTrigger: { trigger: ".about-photo", start: "top 90%", end: "center 55%", scrub: true } });
      gsap.fromTo(".about-photo img", { scale: 1.2, yPercent: 5 }, { scale: 1, yPercent: -3, ease: "none", scrollTrigger: { trigger: ".about-photo", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".about-sweep", { xPercent: -120 }, { xPercent: 120, ease: "none", scrollTrigger: { trigger: ".about-photo", start: "top 70%", end: "bottom 30%", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={root} className="relative overflow-hidden">
      <div className="bg-light -left-40 top-40 h-[50vw] w-[50vw] bg-royal" />
      <div className="section">
        <div className="grid items-center gap-16 lg:grid-cols-[1.15fr_1fr] lg:gap-24">
          <div>
            <p className="eyebrow">About</p>
            <SplitHeading className="h-display mt-6 text-[clamp(2.8rem,6vw,6rem)]" lines={["Experience That", <em key="a" className="grad">Builds Relationships.</em>]} />
            <Reveal className="mt-10 max-w-xl space-y-6 text-lg leading-relaxed text-mist">
              {person.about.map((p, i) => <RevealItem as="p" key={i} className={i === 0 ? "text-white/90" : ""}>{p}</RevealItem>)}
            </Reveal>
            <p className="mt-12 text-xs uppercase tracking-[0.28em] text-blush">Focus areas</p>
            <Reveal className="mt-5 flex flex-wrap gap-2.5" as="ul">
              {FOCUS.map((e) => (
                <RevealItem as="li" key={e} className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white/85 transition-colors duration-500 hover:border-neon/50 hover:bg-neon/10">{e}</RevealItem>
              ))}
            </Reveal>
          </div>

          <div className="about-photo relative aspect-[4/5] overflow-hidden rounded-[28px] bg-gradient-to-b from-plum to-ink">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_62%_28%,rgba(240,91,203,0.38),transparent_55%),radial-gradient(circle_at_20%_80%,rgba(116,53,184,0.45),transparent_60%)]" />
            <Image src="/images/satyabhan-cutout.png" alt={`${person.name}, ${person.title} at ${person.company}`} fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-contain object-bottom" />
            <div className="about-sweep pointer-events-none absolute inset-y-0 w-1/2 bg-[linear-gradient(100deg,transparent,rgba(246,184,229,0.16),transparent)] mix-blend-screen" aria-hidden="true" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent p-7 pt-24">
              <p className="font-display text-3xl">{person.name}</p>
              <p className="text-sm text-blush">{person.title}, {person.company}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
