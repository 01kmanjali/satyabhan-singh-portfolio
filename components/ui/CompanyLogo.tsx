import Image from "next/image";
import type { Logo } from "@/content/profile";

/**
 * A company's own logo on a soft light chip, so every brand stays legible and true to its
 * colours on the dark theme. `height` is the logo's rendered height in px; very wide marks are capped.
 */
export default function CompanyLogo({ logo, alt, height = 26, maxWidth = 150, chip = true, className = "" }: { logo: Logo; alt: string; height?: number; maxWidth?: number; chip?: boolean; className?: string }) {
  const w = Math.min(maxWidth, Math.round((logo.w / logo.h) * height));
  const h = Math.round((w / logo.w) * logo.h);
  const img = <Image src={logo.src} alt={alt} width={w} height={h} sizes={`${w * 2}px`} className="block h-auto max-w-none" style={{ width: w, height: h }} />;
  if (!chip) return <span className={`inline-flex ${className}`}>{img}</span>;
  return (
    <span className={`inline-flex items-center justify-center rounded-xl bg-[#f7f3fb] px-3.5 py-2 shadow-[0_8px_30px_-12px_rgba(240,91,203,0.45)] ring-1 ring-white/40 ${className}`} style={{ minHeight: height + 16 }}>
      {img}
    </span>
  );
}
