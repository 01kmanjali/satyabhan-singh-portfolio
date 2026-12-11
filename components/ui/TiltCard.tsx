"use client";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

/** Pointer-driven 3D tilt with a moving highlight. Disabled for touch and reduced motion via CSS media. */
export default function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const x = useMotionValue(0.5), y = useMotionValue(0.5);
  const rx = useSpring(useTransform(y, [0, 1], [8, -8]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(x, [0, 1], [-10, 10]), { stiffness: 150, damping: 18 });
  const glow = useTransform([x, y], ([a, b]: number[]) => `radial-gradient(500px circle at ${a * 100}% ${b * 100}%, rgba(240,91,203,0.22), transparent 45%)`);
  return (
    <motion.div
      className={`group relative [transform-style:preserve-3d] ${className}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width); y.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => { x.set(0.5); y.set(0.5); }}
    >
      {children}
      <motion.div className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: glow }} />
    </motion.div>
  );
}
