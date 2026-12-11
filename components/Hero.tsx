"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { heroState } from "@/lib/heroState";
import { profile } from "@/content/profile";

gsap.registerPlugin(ScrollTrigger);

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

const SCENES = ["Portrait", "The Suit", "360° Turn", "The Face", "The Leader"];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);
  const pctRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(true);

  useEffect(() => {
    // pause the WebGL loop when the hero is off screen
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // intro: hologram reveal + name rise
      const intro = gsap.timeline({ delay: 0.2 });
      intro
        .to(heroState, { reveal: 1, duration: 2.4, ease: "power2.inOut" })
        .from(".hero-name .line > span", { yPercent: 110, duration: 1.2, stagger: 0.12, ease: "power4.out" }, 0.9)
        .from(".hero-meta, .scroll-hint, .hud", { opacity: 0, y: 20, duration: 1, stagger: 0.1 }, 1.4);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            heroState.progress = self.progress;
            const p = self.progress;
            setScene(p < 0.17 ? 0 : p < 0.39 ? 1 : p < 0.67 ? 2 : p < 0.9 ? 3 : 4);
            if (pctRef.current) pctRef.current.textContent = String(Math.round(p * 100)).padStart(3, "0");
          },
        },
      });
      // timeline runs 0 → 1 so positions equal scroll progress
      tl.set({}, {}, 1)
        .to(".hero-name", { opacity: 0, y: -60, duration: 0.07 }, 0.08)
        .fromTo(".cap-suit", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.05 }, 0.21)
        .to(".cap-suit", { opacity: 0, x: 40, duration: 0.04 }, 0.35)
        .fromTo(".cap-turn", { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.05 }, 0.44)
        .to(".cap-turn", { opacity: 0, x: -40, duration: 0.04 }, 0.6)
        .fromTo(".cap-face", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.05 }, 0.75)
        .to(".cap-face", { opacity: 0, y: -30, duration: 0.04 }, 0.86)
        .fromTo(".cap-final", { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.05 }, 0.92)
        .to(".scroll-hint", { opacity: 0, duration: 0.04 }, 0.05);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero-sticky">
        <HeroScene active={active} />
        <div className="hero-vignette" />

        <div className="hero-layer">
          <div className="hud hud-tl">
            Scene 0{scene + 1} / 05 — {SCENES[scene]}
          </div>
          <div className="hud hud-tr">
            Scroll <span ref={pctRef}>000</span>%
          </div>

          <div className="hero-name">
            <h1 className="display">
              <span className="line"><span>{profile.firstName}</span></span>
              <span className="line"><span className="grad-text">{profile.lastName}</span></span>
            </h1>
            <p className="hero-meta">
              <strong>{profile.title}</strong>, {profile.company}.<br />
              {profile.tagline}
            </p>
          </div>

          <div className="hero-caption cap-right cap-suit">
            <span className="eyebrow">01 — The Executive</span>
            <h2 className="display">Tailored for the <span className="grad-text">boardroom.</span></h2>
            <p>Business development and marketing across building materials and lighting since 2013.</p>
          </div>

          <div className="hero-caption cap-left cap-turn">
            <span className="eyebrow">02 — Every angle</span>
            <h2 className="display">A 360° view of <span className="grad-text">the business.</span></h2>
            <p>Product, marketing, channel and client: the whole picture, from factory floor to finished streetscape.</p>
          </div>

          <div className="hero-caption cap-bottom cap-face">
            <span className="eyebrow">03 — The person</span>
            <h2 className="display">The man behind <span className="grad-text">the light.</span></h2>
          </div>

          <div className="hero-caption cap-left cap-final">
            <span className="eyebrow">04 — Today</span>
            <h2 className="display">{profile.title},<br /><span className="grad-text">{profile.company}</span></h2>
            <p>Decorative poles, post-top lanterns and outdoor lighting for streets, campuses and landscapes.</p>
          </div>

          <div className="hero-progress">
            {SCENES.map((s, i) => <span key={s} className={i === scene ? "on" : ""} />)}
          </div>

          <div className="scroll-hint">Scroll to explore<i /></div>
        </div>
      </div>
    </section>
  );
}
