"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { products, type Product } from "@/content/site";
import TiltCard from "@/components/ui/TiltCard";
import { Reveal, RevealItem, SplitHeading } from "@/components/ui/Reveal";

export const enquire = (topic: string) => window.dispatchEvent(new CustomEvent("enquire", { detail: topic }));

function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <motion.div className="fixed inset-0 z-[120] flex items-end justify-center bg-ink/70 p-0 backdrop-blur-md md:items-center md:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="pd-title" onClick={(e) => e.stopPropagation()}
        initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="grid max-h-[92svh] w-full max-w-5xl overflow-auto rounded-t-[28px] border border-white/10 bg-plum md:grid-cols-2 md:rounded-[28px]">
        <div className="relative aspect-[4/5] md:aspect-auto">
          <Image src={product.image} alt={`Illustrative render: ${product.name}`} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        </div>
        <div className="flex flex-col p-8 md:p-12">
          <div className="flex items-start justify-between gap-6">
            <p className="eyebrow">{product.kicker}</p>
            <button ref={closeRef} onClick={onClose} aria-label="Close" className="-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-xl">×</button>
          </div>
          <h3 id="pd-title" className="h-display mt-6 text-5xl">{product.name}</h3>
          <p className="mt-6 leading-relaxed text-mist">{product.text}</p>
          <ul className="mt-8 space-y-3">
            {product.points.map((p) => <li key={p} className="flex gap-3 text-white/90"><span className="text-neon">✦</span>{p}</li>)}
          </ul>
          <div className="mt-auto flex flex-wrap gap-3 pt-10">
            <a href="#contact" onClick={() => { enquire(product.name); onClose(); }} className="btn-primary">Enquire about this</a>
            <button onClick={onClose} className="btn-ghost">Back to products</button>
          </div>
          <p className="mt-6 text-xs text-mist/60">Image: illustrative 3D render.</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Products() {
  const [open, setOpen] = useState<Product | null>(null);
  return (
    <section id="products" className="relative overflow-hidden">
      <div className="bg-light -right-40 top-20 h-[45vw] w-[45vw] bg-neon/60" />
      <div className="section">
        <div className="grid items-end gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Products</p>
            <SplitHeading className="h-display mt-6 text-[clamp(2.8rem,6.4vw,6.4rem)]" lines={["Light, shaped", <em key="b" className="grad">for every place.</em>]} />
          </div>
          <p className="max-w-lg text-lg leading-relaxed text-mist lg:justify-self-end">Decorative poles, street lighting, garden and architectural lighting, and solutions made to a brief. Choose a range to explore it.</p>
        </div>

        <Reveal className="mt-20 grid gap-6 md:grid-cols-2 lg:grid-cols-6">
          {products.map((p, i) => (
            <RevealItem key={p.slug} className={i < 2 ? "lg:col-span-3" : "lg:col-span-2"}>
              <TiltCard className="h-full rounded-[24px]">
                <article className="relative flex h-full flex-col overflow-hidden rounded-[24px] border border-white/10 bg-plum/60">
                  <div className={`relative overflow-hidden ${i < 2 ? "aspect-[5/4]" : "aspect-[4/5]"}`}>
                    <Image src={p.image} alt={`Illustrative render: ${p.name}`} fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-plum via-transparent to-transparent" />
                    <span className="absolute left-5 top-5 rounded-full border border-white/15 bg-ink/50 px-3 py-1 text-[0.65rem] uppercase tracking-[0.22em] text-blush backdrop-blur">{p.kicker}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-7 [transform:translateZ(30px)]">
                    <h3 className="font-display text-3xl">{p.name}</h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-mist">{p.text}</p>
                    <button type="button" onClick={() => setOpen(p)} className="mt-6 inline-flex min-h-11 items-center gap-3 self-start text-sm font-medium text-white">
                      Explore product
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 transition-all duration-500 group-hover:border-neon group-hover:bg-neon" aria-hidden="true">→</span>
                    </button>
                  </div>
                </article>
              </TiltCard>
            </RevealItem>
          ))}
        </Reveal>
        <p className="mt-6 text-xs text-mist/60">Images are illustrative 3D renders, not product photographs.</p>
      </div>
      <AnimatePresence>{open && <ProductDialog product={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  );
}
