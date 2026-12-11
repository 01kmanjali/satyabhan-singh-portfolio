"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience } from "@/content/profile";

gsap.registerPlugin(ScrollTrigger);

const isPlaceholder = (s: string) => s.startsWith("[");

export default function Experience() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(".timeline-fill", { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 70%", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".job").forEach((job) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: job, start: "top 80%" } });
        tl.from(job.querySelector(".job-dot"), { scale: 0, duration: 0.5, ease: "back.out(3)" })
          .from(job.querySelector(".job-period"), { opacity: 0, x: -30, duration: 0.7 }, 0.1)
          .from(job.querySelector(".job-card"), { opacity: 0, y: 60, rotateX: -12, transformOrigin: "top", duration: 1.1, ease: "power3.out" }, 0.15)
          .from(job.querySelectorAll(".job-list li, .chip"), { opacity: 0, y: 14, stagger: 0.05, duration: 0.5 }, 0.6);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section className="section" id="experience" ref={root}>
      <span className="eyebrow reveal">Experience</span>
      <h2 className="section-title display reveal">
        The career,<br /><span className="grad-text">lit up.</span>
      </h2>
      <div className="timeline">
        <div className="timeline-rail" />
        <div className="timeline-fill" />
        {experience.map((job) => (
          <article className="job" key={job.company + job.start}>
            <span className="job-dot" />
            <div className="job-period">
              {job.period}
              {job.current && <div><span className="job-current">Current</span></div>}
            </div>
            <div className="job-card" onMouseMove={onMove} style={{ perspective: 800 }}>
              <h3 className="job-role display">{job.role}</h3>
              <div className="job-company grad-text">{job.company}</div>
              <p className="job-summary">{job.summary}</p>
              <div className="chips">{job.focus.map((f) => <span className="chip" key={f}>{f}</span>)}</div>
              <ul className="job-list">
                {job.highlights.map((h) => (
                  <li key={h}>{isPlaceholder(h) ? <em className="placeholder">{h}</em> : h}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
