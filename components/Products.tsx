"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { products } from "@/content/profile";

gsap.registerPlugin(ScrollTrigger);
const PoleScene = dynamic(() => import("./PoleScene"), { ssr: false });

export default function Products() {
  const root = useRef<HTMLElement>(null);
  const scroll = useRef(0);
  const stage = useRef<HTMLDivElement>(null);
  const [show3d, setShow3d] = useState(false);
  useEffect(() => {
    // mount the pole's WebGL canvas only near the viewport (one live 3D scene at a time)
    const io = new IntersectionObserver(([e]) => setShow3d(e.isIntersecting), { rootMargin: "200px" });
    if (stage.current) io.observe(stage.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".product", {
        opacity: 0, y: 70, rotateY: -15, stagger: 0.09, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: ".product-grid", start: "top 80%" },
      });
      gsap.from(".pole-canvas", {
        clipPath: "inset(100% 0 0 0 round 28px)", duration: 1.6, ease: "power4.inOut",
        scrollTrigger: { trigger: ".pole-canvas", start: "top 80%" },
      });
      ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onUpdate: (s) => (scroll.current = s.progress) });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="section" id="products" ref={root}>
      <div className="products-head">
        <div>
          <span className="eyebrow reveal">What he sells</span>
          <h2 className="section-title display reveal">
            Poles &amp; lights that<br /><span className="grad-text">shape the night.</span>
          </h2>
        </div>
        <p className="reveal">
          Decorative poles and outdoor luminaires sit at the meeting point of engineering and architecture. Across Mayfair, Polux and
          Orent, Satyabhan has worked with the categories below, helping clients choose lighting that is functional, durable and
          beautiful.
        </p>
      </div>
      <div className="products-stage">
        <div className="pole-canvas" ref={stage}>
          <div style={{ position: "absolute", inset: 0 }}>{show3d && <PoleScene scrollRef={scroll} />}</div>
          <span className="label">Interactive 3D · Heritage decorative pole</span>
        </div>
        <div className="product-grid">
          {products.map((p) => (
            <div className="product" key={p.name}>
              <span className="product-tag">{p.tag}</span>
              <h3 className="display">{p.name}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
