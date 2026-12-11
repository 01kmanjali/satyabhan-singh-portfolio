"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile, skills, stats } from "@/content/profile";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(".about-lead .word", {
        opacity: 1, stagger: 0.04, ease: "none",
        scrollTrigger: { trigger: ".about-lead", start: "top 80%", end: "bottom 45%", scrub: true },
      });
      gsap.from(".chip", { opacity: 0, y: 20, scale: 0.9, stagger: 0.05, duration: 0.6, scrollTrigger: { trigger: ".chips", start: "top 85%" } });
      gsap.utils.toArray<HTMLElement>(".stat").forEach((el, i) =>
        gsap.from(el, { opacity: 0, y: 50, duration: 1, delay: i * 0.1, ease: "power3.out", scrollTrigger: { trigger: ".stats", start: "top 85%" } })
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="section" id="about" ref={root}>
      <span className="eyebrow reveal">About</span>
      <h2 className="section-title display reveal">
        Built on relationships.<br /><span className="grad-text">Driven by light.</span>
      </h2>
      <div className="about-grid">
        <p className="about-lead">
          {profile.intro.split(" ").map((w, i) => <span className="word" key={i}>{w}</span>)}
        </p>
        <div className="about-side reveal">
          <p>
            From building materials at Magicrete and Finecrete to lighting poles at Mayfair, Polux and now Orent, his work sits where product meets
            people: understanding what a project needs, and making sure the right poles and luminaires get there.
          </p>
          <div className="chips">{skills.map((s) => <span className="chip" key={s}>{s}</span>)}</div>
        </div>
      </div>
      <div className="stats">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <div className={`stat-value display ${s.real ? "grad-text" : ""}`}>
              {s.real ? s.value : <em className="placeholder">{s.value}</em>}
            </div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
