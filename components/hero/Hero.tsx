"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { heroState } from "@/lib/heroState";
import { useIsMobile, useMedia, useReducedMotion } from "@/lib/useMedia";
import { person } from "@/content/profile";
import ScrollCue from "@/components/ui/ScrollCue";

gsap.registerPlugin(ScrollTrigger);
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

const SCENES = ["Portrait", "The Suit", "Depth", "The Person", "The Light"];
const HEADLINE = ["Building Relationships.", "Creating Opportunities.", "Leading Growth."];

function Lines({ lines, className = "" }: { lines: React.ReactNode[]; className?: string }) {
  return (
    <span className={className}>
      {lines.map((l, i) => (
        <span className="split-line" key={i}><span>{l}</span></span>
      ))}
    </span>
  );
}

/** Static hero for visitors who prefer reduced motion. */
function StaticHero() {
  return (
    <section id="home" className="relative flex min-h-svh items-end overflow-hidden bg-ink px-[6vw] pb-20 pt-32">
      <div className="bg-light left-1/2 top-10 h-[60vh] w-[60vh] bg-royal" />
      <div className="absolute inset-y-0 right-0 w-full md:w-[55%]">
        <Image src="/images/satyabhan-cutout.png" alt={`Portrait of ${person.name}`} fill priority sizes="(max-width: 768px) 100vw, 55vw" className="object-contain object-bottom opacity-90" />
      </div>
      <div className="relative z-10 max-w-xl">
        <p className="eyebrow mb-6">{person.title} · {person.company}</p>
        <h1 className="h-display text-6xl md:text-8xl">{person.firstName}<br /><span className="grad italic">{person.lastName}</span></h1>
        <p className="mt-6 max-w-md text-lg text-white">{HEADLINE.join(" ")}</p>
        <p className="mt-4 max-w-md text-mist">{person.summary}</p>
        <div className="mt-8 flex flex-wrap gap-3"><a href="#experience" className="btn-primary">Explore My Journey</a><a href="#contact" className="btn-ghost">Let&apos;s Connect</a></div>
      </div>
    </section>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const mobile = useIsMobile();
  const tablet = useMedia("(max-width: 1023px)");
  const tier = mobile ? "low" : tablet ? "mid" : "high";
  const root = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (reduce) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, [reduce]);

  useEffect(() => {
    if (reduce) return;
    const ctx = gsap.context(() => {
      heroState.reveal = 0;
      const intro = gsap.timeline({ delay: 0.35 });
      intro
        .to(heroState, { reveal: 1, duration: 2.4, ease: "power2.inOut" })
        .from(".cap-intro .split-line > span", { yPercent: 115, duration: 1.3, stagger: 0.1, ease: "expo.out" }, 0.9)
        .from(".cap-intro .fade", { opacity: 0, y: 18, duration: 1, stagger: 0.1 }, 1.4);

      const show = (sel: string, at: number, out: number | null, from: gsap.TweenVars) => {
        tl.fromTo(`${sel}`, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, duration: 0.04, ease: "power2.out" }, at)
          .fromTo(`${sel} .split-line > span`, { yPercent: 110 }, { yPercent: 0, duration: 0.05, stagger: 0.006, ease: "power3.out" }, at);
        if (out !== null) tl.to(sel, { opacity: 0, ...from, duration: 0.035, ease: "power2.in" }, out);
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current, start: "top top", end: "bottom bottom", scrub: true,
          onUpdate: (self) => {
            heroState.progress = self.progress;
            const p = self.progress;
            setScene(p < 0.15 ? 0 : p < 0.37 ? 1 : p < 0.61 ? 2 : p < 0.82 ? 3 : 4);
          },
        },
      });
      tl.set({}, {}, 1);
      tl.to(".cap-intro", { opacity: 0, y: -50, duration: 0.06 }, 0.07);
      show(".cap-suit", 0.17, 0.32, { x: 40 });
      show(".cap-turn", 0.41, 0.57, { x: -40 });
      show(".cap-face", 0.65, 0.79, { x: 40 });
      show(".cap-brand", 0.92, null, { y: 40 });
      tl.to(".hud", { opacity: 0, duration: 0.03 }, 0.94);
    }, root);
    return () => ctx.revert();
  }, [reduce, mobile]);

  if (reduce) return <StaticHero />;

  return (
    <section className={`hero ${mobile ? "is-mobile" : ""}`} id="home" ref={root} aria-label={`${person.name}, ${person.title}`}>
      <div className="hero-sticky">
        <HeroScene active={active} tier={tier} />
        <div className="hero-vignette" />

        <div className="pointer-events-none absolute inset-0 px-[6vw]">
          {/* HUD */}
          <div className="hud absolute left-[6vw] top-24 hidden text-[0.68rem] uppercase tracking-[0.25em] text-white/45 md:block">
            Scene 0{scene + 1} / 05 — {SCENES[scene]}
          </div>
          <div className="hud absolute right-[2.2vw] top-1/2 hidden -translate-y-1/2 flex-col gap-3 md:flex" aria-hidden="true">
            {SCENES.map((s, i) => (
              <span key={s} className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${i === scene ? "scale-150 bg-neon shadow-[0_0_14px_#F05BCB]" : "bg-white/20"}`} />
            ))}
          </div>

          {/* Scene 1 — name & designation */}
          <div className="cap-intro absolute inset-x-[6vw] bottom-[8vh] flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <h1 className="h-display text-[clamp(3.4rem,10vw,10.5rem)]">
              <Lines lines={[person.firstName, <em key="l" className="grad not-italic md:italic">{person.lastName}</em>]} />
            </h1>
            <div className="fade max-w-xs pb-3 text-sm leading-relaxed text-mist">
              <p className="mb-1 text-[0.75rem] uppercase tracking-[0.42em] text-blush">{person.title.toUpperCase()}</p>
              <p className="text-white">{person.company}</p>
              <div className="mt-6 flex items-center gap-3"><ScrollCue /><span className="text-[0.68rem] uppercase tracking-[0.3em]">Scroll</span></div>
            </div>
          </div>

          {/* Scene 2 — suit */}
          <div className="hero-cap cap-suit right-[6vw] top-1/2 max-w-md -translate-y-1/2 text-right max-lg:inset-x-[6vw] max-lg:bottom-[9vh] max-lg:top-auto max-lg:translate-y-0 max-lg:text-left max-lg:rounded-2xl max-lg:bg-ink/55 max-lg:p-5 max-lg:backdrop-blur-md">
            <p className="eyebrow mb-5 md:flex-row-reverse">The executive</p>
            <h2 className="h-display text-[clamp(2.4rem,5vw,4.8rem)]"><Lines lines={["Tailored for", <em key="b" className="grad">the boardroom.</em>]} /></h2>
            <p className="mt-5 text-mist">A career that began in 2013, across building materials and the lighting industry.</p>
          </div>

          {/* Scene 3 — perspective */}
          <div className="hero-cap cap-turn left-[6vw] top-1/2 max-w-md -translate-y-1/2 max-lg:inset-x-[6vw] max-lg:bottom-[9vh] max-lg:top-auto max-lg:translate-y-0 max-lg:rounded-2xl max-lg:bg-ink/55 max-lg:p-5 max-lg:backdrop-blur-md">
            <p className="eyebrow mb-5">Perspective</p>
            <h2 className="h-display text-[clamp(2.4rem,5vw,4.8rem)]"><Lines lines={["Sales, marketing", <em key="b" className="grad">and leadership.</em>]} /></h2>
            <p className="mt-5 text-mist">Six roles, one direction: from business development to Vice President.</p>
          </div>

          {/* Scene 4 — face reveal & introduction */}
          <div className="hero-cap cap-face right-[6vw] top-1/2 max-w-lg -translate-y-1/2 max-lg:inset-x-[6vw] max-lg:bottom-[8vh] max-lg:top-auto max-lg:translate-y-0 max-lg:rounded-2xl max-lg:bg-ink/55 max-lg:p-5 max-lg:backdrop-blur-md">
            <p className="eyebrow mb-5">{person.title} · {person.company}</p>
            <h2 className="h-display text-[clamp(2.8rem,6vw,6rem)]"><Lines lines={[person.firstName, <em key="l" className="grad">{person.lastName}</em>]} /></h2>
            <p className="mt-5 leading-relaxed text-mist">{person.summary}</p>
          </div>

          {/* Scene 5 — night lighting scene, statement & CTA */}
          <div className="hero-cap cap-brand inset-x-[6vw] top-[13vh] text-center">
            <div className="absolute left-1/2 top-1/2 -z-10 h-[140%] w-[95%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(8,6,13,0.78),transparent)]" aria-hidden="true" />
            <p className="eyebrow mb-6 justify-center before:hidden">{person.name} · {person.title}</p>
            <h2 className="h-display text-[clamp(2.4rem,6.4vw,6.6rem)]">
              <Lines lines={[HEADLINE[0], <em key="b" className="grad">{HEADLINE[1]}</em>, HEADLINE[2]]} />
            </h2>
            <div className="pointer-events-auto mt-10 flex flex-wrap justify-center gap-3">
              <a href="#experience" className="btn-primary">Explore My Journey</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
