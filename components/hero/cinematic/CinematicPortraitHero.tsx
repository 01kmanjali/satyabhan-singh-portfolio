"use client";
/**
 * CinematicPortraitHero — a pinned, full-screen, scroll-controlled portrait sequence.
 *
 *   0–20%   full portrait
 *   20–40%  camera moves in to the suit
 *   40–60%  depth parallax: small orbit around the depth-displaced relief, layers defocus
 *   60–80%  face close-up with a purple light sweep
 *   80–100% the portrait dissolves into a night architectural lighting scene
 *
 * One GSAP timeline, pinned and scrubbed by ScrollTrigger and managed by useGSAP, tweens a plain state
 * object (`cam`) that the WebGL frame loop reads. Scrolling up plays everything in reverse; useGSAP
 * reverts the timeline, its ScrollTrigger and the pin on unmount.
 */
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { logos, person } from "@/content/profile";
import CompanyLogo from "@/components/ui/CompanyLogo";
import { useIsMobile, useMedia, useReducedMotion } from "@/lib/useMedia";
import ScrollCue from "@/components/ui/ScrollCue";
import { cam, resetCam } from "./state";

gsap.registerPlugin(ScrollTrigger, useGSAP);
const PortraitStage = dynamic(() => import("./PortraitStage"), { ssr: false });

const STAGES = ["Portrait", "The Suit", "Depth", "The Person", "The Light"];
const HEADLINE = ["Building Relationships.", "Creating Opportunities.", "Leading Growth."];

function Lines({ lines }: { lines: React.ReactNode[] }) {
  return <>{lines.map((l, i) => <span className="split-line" key={i}><span>{l}</span></span>)}</>;
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

/** Shown for reduced motion or when WebGL is unavailable: the same story, without animation. */
function StaticHero() {
  return (
    <section id="home" className="relative flex min-h-svh items-end overflow-hidden bg-ink px-[6vw] pb-20 pt-32">
      <div className="bg-light left-1/2 top-10 h-[60vh] w-[60vh] bg-royal" />
      <div className="absolute inset-y-0 right-0 w-full md:w-[55%]">
        <Image src="/images/satyabhan-cutout.png" alt={`Portrait of ${person.name}`} fill priority sizes="(max-width: 768px) 100vw, 55vw" className="object-contain object-bottom opacity-90" />
      </div>
      <div className="relative z-10 max-w-xl">
        <CompanyLogo logo={logos.orentOnDark} alt={person.company} height={40} maxWidth={160} chip={false} className="mb-6" />
        <p className="eyebrow mb-6">{person.title} · {person.company}</p>
        <h1 className="h-display text-6xl md:text-8xl">{person.firstName}<br /><span className="grad italic">{person.lastName}</span></h1>
        <p className="mt-6 max-w-md text-lg text-white">{HEADLINE.join(" ")}</p>
        <div className="mt-8 flex flex-wrap gap-3"><a href="#experience" className="btn-primary">Explore My Journey</a><a href="#contact" className="btn-ghost">Let&apos;s Connect</a></div>
      </div>
    </section>
  );
}

export default function CinematicPortraitHero() {
  const reduce = useReducedMotion();
  const mobile = useIsMobile();
  // phones and portrait tablets: captions become cards at the bottom and the subject is framed above them
  const stacked = useMedia("(max-aspect-ratio: 9/10)") || mobile;
  const root = useRef<HTMLElement>(null);
  const [gl, setGl] = useState(true);
  const [active, setActive] = useState(true);
  const [stage, setStage] = useState(0);

  useEffect(() => setGl(hasWebGL()), []);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [reduce, gl]);

  useGSAP(() => {
    if (reduce || !gl) return;
    resetCam();
    cam.reveal = 0;
    const desk = !stacked;

    // load-in (time based, not scroll based)
    gsap.timeline({ delay: 0.3 })
      .to(cam, { reveal: 1, duration: 2.4, ease: "power2.inOut" })
      .from(".cp-intro .split-line > span", { yPercent: 115, duration: 1.3, stagger: 0.1, ease: "expo.out" }, 0.9)
      .from(".cp-intro .fade", { opacity: 0, y: 18, duration: 1, stagger: 0.1 }, 1.4);

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: root.current,
        start: "top top",
        end: () => `+=${window.innerHeight * (desk ? 5 : 3.6)}`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => setStage(Math.min(4, Math.floor(self.progress * 5))),
      },
    });
    tl.to(cam, { p: 1, duration: 1 }, 0);

    // 0–20%: full portrait, a slow breath in
    tl.to(cam, { zoom: 0.93, duration: 0.2, ease: "sine.inOut" }, 0);
    // 20–40%: to the suit
    tl.to(cam, { zoom: desk ? 0.42 : 0.5, tx: 0.05, ty: -0.42, shift: -0.2, depth: 0.6, duration: 0.17, ease: "power2.inOut" }, 0.2);
    // 40–60%: depth parallax — pull back to the upper body and orbit a few degrees around the relief
    tl.to(cam, { zoom: desk ? 0.74 : 0.8, tx: 0, ty: 0.3, shift: 0.17, depth: 1.05, focus: 1, duration: 0.07, ease: "power2.inOut" }, 0.4)
      .to(cam, { orbit: -0.26, lift: 0.05, duration: 0.05, ease: "sine.inOut" }, 0.41)
      .to(cam, { orbit: 0.26, lift: -0.04, duration: 0.11, ease: "sine.inOut" }, 0.46)
      .to(cam, { orbit: 0, lift: 0, duration: 0.05, ease: "sine.inOut" }, 0.57);
    // 60–80%: face close-up, purple key light and a light sweep
    tl.to(cam, { zoom: desk ? 0.36 : 0.52, tx: 0.13, ty: desk ? 0.98 : 0.85, shift: -0.24, depth: 0.65, focus: 0.35, fov: 28, duration: 0.13, ease: "power2.inOut" }, 0.6)
      .to(cam, { light: 1, duration: 0.1, ease: "sine.inOut" }, 0.62)
      .to(cam, { sweep: 1, duration: 0.13, ease: "sine.inOut" }, 0.65);
    // 80–100%: dissolve into the architectural lighting scene
    tl.to(cam, { dissolve: 1, duration: 0.08, ease: "power1.in" }, 0.8)
      .to(cam, { env: 1, shift: 0, light: 0, fov: 32, duration: 0.14, ease: "power2.inOut" }, 0.82);

    // captions
    const show = (sel: string, at: number, out: number | null, from: gsap.TweenVars) => {
      tl.fromTo(sel, { autoAlpha: 0, ...from }, { autoAlpha: 1, x: 0, y: 0, duration: 0.04, ease: "power2.out" }, at)
        .fromTo(`${sel} .split-line > span`, { yPercent: 110 }, { yPercent: 0, duration: 0.05, stagger: 0.006, ease: "power3.out" }, at);
      if (out !== null) tl.to(sel, { autoAlpha: 0, ...from, duration: 0.035, ease: "power2.in" }, out);
    };
    tl.to(".cp-intro", { autoAlpha: 0, y: -50, duration: 0.06 }, 0.12);
    show(".cp-suit", 0.25, 0.37, { x: desk ? 40 : 0, y: desk ? 0 : 30 });
    show(".cp-depth", 0.44, 0.57, { x: desk ? -40 : 0, y: desk ? 0 : 30 });
    show(".cp-face", 0.66, 0.78, { x: desk ? 40 : 0, y: desk ? 0 : 30 });
    show(".cp-final", 0.92, null, { y: 40 });
    tl.to(".cp-hud", { autoAlpha: 0, duration: 0.03 }, 0.93);
  }, { scope: root, dependencies: [reduce, gl, mobile, stacked], revertOnUpdate: true });

  if (reduce || !gl) return <StaticHero />;

  const side = stacked
    ? "absolute inset-x-[6vw] bottom-[8vh] rounded-2xl bg-ink/55 p-5 backdrop-blur-md md:p-8"
    : "absolute top-1/2 max-w-md -translate-y-1/2";
  const right = stacked ? "" : "right-[6vw] text-right";
  const rightL = stacked ? "" : "right-[6vw] max-w-lg";
  const left = stacked ? "" : "left-[6vw]";
  return (
    // React owns this wrapper; GSAP's pin-spacer is created inside it, so switching to the static hero
    // (e.g. when reduced motion is detected after hydration) never asks React to remove a moved node.
    <div className="cp-wrap">
    <section id="home" ref={root} className="relative h-svh w-full overflow-hidden bg-ink" aria-label={`${person.name}, ${person.title}`}>
      <PortraitStage active={active} tier={mobile ? "low" : "high"} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_45%,rgba(8,6,13,0.85)_100%)]" />

      <div className="pointer-events-none absolute inset-0">
        <div className="cp-hud absolute left-[6vw] top-24 hidden text-[0.68rem] uppercase tracking-[0.25em] text-white/45 md:block" aria-hidden="true">
          0{stage + 1} / 05 — {STAGES[stage]}
        </div>
        <div className="cp-hud absolute right-[2.2vw] top-1/2 hidden -translate-y-1/2 flex-col gap-3 md:flex" aria-hidden="true">
          {STAGES.map((s, i) => <span key={s} className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${i === stage ? "scale-150 bg-neon shadow-[0_0_14px_#F05BCB]" : "bg-white/20"}`} />)}
        </div>

        {/* 0–20% */}
        <div className="cp-intro absolute inset-x-[6vw] bottom-[8vh] flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <h1 className="h-display text-[clamp(3.4rem,10vw,10.5rem)]"><Lines lines={[person.firstName, <em key="l" className="grad">{person.lastName}</em>]} /></h1>
          <div className="fade max-w-xs pb-3 text-sm leading-relaxed text-mist">
            <p className="mb-1 text-[0.75rem] uppercase tracking-[0.42em] text-blush">{person.title.toUpperCase()}</p>
            <CompanyLogo logo={logos.orentOnDark} alt={person.company} height={46} maxWidth={180} chip={false} className="mt-3" />
            <div className="mt-6 flex items-center gap-3"><ScrollCue /><span className="text-[0.68rem] uppercase tracking-[0.3em]">Scroll</span></div>
          </div>
        </div>
        {/* 20–40% */}
        <div className={`cp-suit invisible ${side} ${right}`}>
          <p className="eyebrow mb-5">The executive</p>
          <h2 className="h-display text-[clamp(2.3rem,5vw,4.8rem)]"><Lines lines={["Tailored for", <em key="b" className="grad">the boardroom.</em>]} /></h2>
          <p className="mt-5 text-mist">A career that began in 2013, across building materials and the lighting industry.</p>
        </div>
        {/* 40–60% */}
        <div className={`cp-depth invisible ${side} ${left}`}>
          <p className="eyebrow mb-5">Perspective</p>
          <h2 className="h-display text-[clamp(2.3rem,5vw,4.8rem)]"><Lines lines={["Sales, marketing", <em key="b" className="grad">and leadership.</em>]} /></h2>
          <p className="mt-5 text-mist">Six roles, one direction: from business development to Vice President.</p>
        </div>
        {/* 60–80% */}
        <div className={`cp-face invisible ${side} ${rightL}`}>
          <p className="eyebrow mb-5">{person.title} · {person.company}</p>
          <h2 className="h-display text-[clamp(2.6rem,6vw,6rem)]"><Lines lines={[person.firstName, <em key="l" className="grad">{person.lastName}</em>]} /></h2>
          <p className="mt-5 leading-relaxed text-mist">{person.summary}</p>
        </div>
        {/* 80–100% */}
        <div className="cp-final invisible absolute inset-x-[6vw] top-[13vh] text-center">
          <div className="absolute left-1/2 top-1/2 -z-10 h-[140%] w-[95%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(8,6,13,0.78),transparent)]" aria-hidden="true" />
          <p className="eyebrow mb-6 justify-center before:hidden">{person.name} · {person.title}</p>
          <h2 className="h-display text-[clamp(2.4rem,6.4vw,6.6rem)]"><Lines lines={[HEADLINE[0], <em key="b" className="grad">{HEADLINE[1]}</em>, HEADLINE[2]]} /></h2>
          <div className="pointer-events-auto mt-10 flex justify-center"><a href="#experience" className="btn-primary">Explore My Journey</a></div>
        </div>
      </div>
    </section>
    </div>
  );
}
