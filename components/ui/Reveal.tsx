"use client";
import { motion, type Variants } from "framer-motion";

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
export const item: Variants = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: [0.22, 1, 0.36, 1] } },
};

/** Staggered fade-up for its direct <RevealItem> children when scrolled into view. */
export function Reveal({ children, className = "", as = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "ul" | "section" | "li" }) {
  const C = motion[as];
  return (
    <C className={className} variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-12% 0px" }}>
      {children}
    </C>
  );
}
export function RevealItem({ children, className = "", as = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "li" | "p" | "h2" | "h3" | "span" }) {
  const C = motion[as];
  return <C className={className} variants={item}>{children}</C>;
}

/** Headline whose lines slide up from a mask. */
export function SplitHeading({ lines, className = "", as = "h2" }: { lines: React.ReactNode[]; className?: string; as?: "h2" | "h3" }) {
  const C = motion[as];
  return (
    <C className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-10% 0px" }} variants={container}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.06em]">
          <motion.span className="inline-block" variants={{ hidden: { y: "110%" }, show: { y: "0%", transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } } }}>{l}</motion.span>
        </span>
      ))}
    </C>
  );
}
