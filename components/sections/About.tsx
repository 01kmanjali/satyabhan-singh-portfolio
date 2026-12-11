"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { company, experience, expertise, highlights, person } from "@/content/site";
import { Reveal, RevealItem, SplitHeading } from "@/components/ui/Reveal";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      // portrait mask reveal + parallax
      gsap.fromTo(".about-photo", { clipPath: "inset(18% 12% 18% 12% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none", scrollTrigger: { trigger: ".about-photo", start: "top 90%", end: "center 55%", scrub: true } });
      gsap.fromTo(".about-photo img", { scale: 1.25, yPercent: 6 }, { scale: 1, yPercent: -4, ease: "none", scrollTrigger: { trigger: ".about-photo", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".tl-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 75%", end: "bottom 60%", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".count").forEach((el) => {
        const end = Number(el.dataset.to);
        if (!end) return;
        const o = { v: end > 1000 ? end - 40 : 0 };
        gsap.to(o, { v: end, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" }, onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={root} className="relative overflow-hidden">
      <div className="bg-light -left-40 top-40 h-[50vw] w-[50vw] bg-royal" />
      <div className="section">
        <div className="grid gap-16 lg:grid-cols-[1.15fr_1fr] lg:gap-24">
          <div>
            <p className="eyebrow">About</p>
            <SplitHeading className="h-display mt-6 text-[clamp(2.8rem,6.4vw,6.4rem)]" lines={["Where product", <em key="a" className="grad">meets people.</em>]} />
            <Reveal className="mt-10 max-w-xl space-y-6 text-lg leading-relaxed text-mist">
              <RevealItem as="p" className="text-white/90">{person.intro}</RevealItem>
              <RevealItem as="p">{company.intro}</RevealItem>
            </Reveal>
            <Reveal className="mt-10 flex flex-wrap gap-2.5" as="ul">
              {expertise.map((e) => <RevealItem as="li" key={e} className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white/85">{e}</RevealItem>)}
            </Reveal>
          </div>

          <div className="about-photo relative aspect-[4/5] overflow-hidden rounded-[28px] bg-gradient-to-b from-plum to-ink">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_30%,rgba(240,91,203,0.35),transparent_55%)]" />
            <Image src="/images/satyabhan-cutout.png" alt={`${person.name}, ${person.title} at ${company.name}`} fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-contain object-bottom" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent p-7 pt-24">
              <p className="font-display text-3xl">{person.name}</p>
              <p className="text-sm text-blush">{person.title}, {company.name}</p>
            </div>
          </div>
        </div>

        {/* vision */}
        <Reveal className="mx-auto mt-32 max-w-5xl text-center">
          <RevealItem as="p" className="eyebrow justify-center">Vision</RevealItem>
          <RevealItem as="p" className="h-display mt-8 text-[clamp(1.9rem,3.6vw,3.4rem)] italic text-white/90">&ldquo;{company.vision}&rdquo;</RevealItem>
        </Reveal>

        {/* highlights (derived only from the supplied career history) */}
        <Reveal className="mt-28 grid grid-cols-2 border-t border-white/10 lg:grid-cols-4" as="ul">
          {highlights.map((h) => {
            const num = parseInt(h.value, 10);
            const rest = h.value.replace(String(num), "");
            return (
              <RevealItem as="li" key={h.label} className="border-b border-white/10 py-10 pr-6 lg:border-b-0">
                <p className="h-display text-[clamp(2.6rem,5vw,4.6rem)] grad"><span className="count" data-to={num}>{num}</span>{rest}</p>
                <p className="mt-2 max-w-[14rem] text-sm text-mist">{h.label}</p>
              </RevealItem>
            );
          })}
        </Reveal>

        {/* experience */}
        <div className="mt-32 grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="eyebrow">Experience</p>
            <SplitHeading className="h-display mt-6 text-[clamp(2.4rem,4.6vw,4.4rem)]" lines={["Thirteen years,", <em key="b" className="grad">six companies.</em>]} />
            <p className="mt-6 max-w-sm text-mist">From building materials to decorative lighting, each role added a side of the business: sales, channels, marketing, then leadership.</p>
          </div>
          <ol className="timeline relative pl-8">
            <span className="absolute left-0 top-2 h-full w-px bg-white/10" />
            <span className="tl-fill absolute left-0 top-2 h-full w-px origin-top bg-gradient-to-b from-neon to-royal shadow-[0_0_12px_#F05BCB]" />
            {experience.map((r) => (
              <Reveal as="li" key={r.company} className="relative border-b border-white/10 py-8">
                <span className="absolute -left-[37px] top-10 h-3 w-3 rounded-full border-2 border-neon bg-ink shadow-[0_0_14px_#F05BCB]" />
                <RevealItem as="p" className="text-xs uppercase tracking-[0.2em] text-blush">{r.period}{r.current && <span className="ml-3 rounded-full border border-neon/50 bg-neon/10 px-2 py-0.5 text-[0.6rem] text-white">Current</span>}</RevealItem>
                <RevealItem as="h3" className="mt-3 font-display text-3xl md:text-4xl">{r.role}</RevealItem>
                <RevealItem as="p" className="mt-1 text-white/80">{r.company}</RevealItem>
                <RevealItem as="p" className="mt-3 text-sm text-mist">{r.note}</RevealItem>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
