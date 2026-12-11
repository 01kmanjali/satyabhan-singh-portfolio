"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile } from "@/content/profile";

gsap.registerPlugin(ScrollTrigger);

const isPlaceholder = (s: string) => s.startsWith("[");

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".contact-big .line > span", { yPercent: 110, stagger: 0.12, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: ".contact-big", start: "top 85%" } });
      gsap.from(".contact-row .btn", { opacity: 0, y: 30, stagger: 0.08, duration: 0.8, scrollTrigger: { trigger: ".contact-row", start: "top 90%" } });
      gsap.to(".marquee-track", { xPercent: -50, ease: "none", duration: 30, repeat: -1 });
    }, root);
    return () => ctx.revert();
  }, []);

  const words = ["Decorative Poles", "Post-Top Lanterns", "Street Lighting", "Landscape Lighting", "Facade Lighting"];

  return (
    <section id="contact" ref={root}>
      <div className="marquee">
        <div className="marquee-track display">
          {[...words, ...words].map((w, i) => <span key={i} className={i % 2 ? "fill" : ""}>{w} ✦</span>)}
        </div>
      </div>
      <div className="section contact">
        <span className="eyebrow">Contact</span>
        <h2 className="contact-big display">
          <span className="line" style={{ display: "block", overflow: "hidden" }}><span style={{ display: "inline-block" }}>Let&apos;s light up</span></span>
          <span className="line" style={{ display: "block", overflow: "hidden" }}><span style={{ display: "inline-block" }} className="grad-text">your next project.</span></span>
        </h2>
        <div className="contact-row">
          <a className="btn primary" href={profile.phoneHref}>Call {profile.phone}</a>
          <a className="btn" href={profile.websiteHref} target="_blank" rel="noreferrer">{profile.website} ↗</a>
          <span className="btn">{isPlaceholder(profile.email) ? <em className="placeholder">{profile.email}</em> : profile.email}</span>
          <span className="btn">{isPlaceholder(profile.linkedin) ? <em className="placeholder">{profile.linkedin}</em> : profile.linkedin}</span>
        </div>
      </div>
      <footer className="footer">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>{profile.title}, {profile.company}</span>
      </footer>
    </section>
  );
}
