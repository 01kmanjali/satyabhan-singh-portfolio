"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import Logo from "./Logo";

const LINKS = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#products", label: "Products" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

export default function Nav() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > prev && y > 600 && !open);
  });

  useEffect(() => {
    const ids = LINKS.map((l) => l.href.slice(1));
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActiveId(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <a href="#main" className="sr-only z-[300] rounded bg-neon px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6"
      >
        <nav
          aria-label="Main"
          className={`mx-auto flex max-w-[1400px] items-center justify-between rounded-full px-5 transition-all duration-700 ease-luxe md:px-7 ${scrolled ? "glass py-2.5 shadow-[0_20px_60px_-30px_rgba(116,53,184,0.6)]" : "border border-transparent py-4"}`}
        >
          <a href="#home" aria-label="Orent Lighting and Poles, home"><Logo compact={scrolled} /></a>
          <ul className="hidden items-center gap-8 text-sm lg:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} aria-current={activeId === l.href.slice(1) ? "true" : undefined}
                  className={`relative py-2 transition-colors ${activeId === l.href.slice(1) ? "text-white" : "text-mist hover:text-white"}`}>
                  {l.label}
                  {activeId === l.href.slice(1) && <motion.span layoutId="nav-dot" className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-neon shadow-[0_0_10px_#F05BCB]" />}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <a href="#contact" className="btn-primary hidden !px-5 !py-2.5 sm:inline-flex">Get a Quote</a>
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="mobile-menu"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 lg:hidden">
              <span className="flex flex-col gap-1.5"><i className="block h-px w-5 bg-white" /><i className="block h-px w-3.5 bg-white" /></span>
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu"
            initial={{ clipPath: "circle(0% at 95% 4%)" }} animate={{ clipPath: "circle(150% at 95% 4%)" }} exit={{ clipPath: "circle(0% at 95% 4%)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[60] flex flex-col bg-plum px-8 pb-10 pt-8">
            <div className="flex items-center justify-between">
              <Logo />
              <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-xl">×</button>
            </div>
            <ul className="mt-14 space-y-2">
              {[...LINKS, { href: "#contact", label: "Get a Quote" }].map((l, i) => (
                <motion.li key={l.label} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.06 }}>
                  <a href={l.href} onClick={() => setOpen(false)} className="h-display block py-1 text-5xl">{l.label}</a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
