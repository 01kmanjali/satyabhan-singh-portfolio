"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function Nav() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.fromTo(ref.current, { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, delay: 0.6, ease: "power3.out" });
  }, []);
  return (
    <nav className="nav" ref={ref}>
      <a href="#top" className="nav-logo display">SS<span>.</span></a>
      <div className="nav-links">
        <a href="#about">About</a>
        <a href="#experience">Experience</a>
        <a href="#products">Products</a>
        <a href="#contact">Contact</a>
      </div>
      <a href="#contact" className="nav-cta">Let&apos;s talk</a>
    </nav>
  );
}
