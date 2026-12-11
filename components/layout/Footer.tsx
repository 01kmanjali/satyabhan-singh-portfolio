import Logo from "./Logo";
import { company, person } from "@/content/site";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-[6vw] py-12">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap gap-6 text-sm text-mist">
          {["About", "Products", "Projects", "Quality", "Contact"].map((l) => <a key={l} href={`#${l.toLowerCase()}`} className="hover:text-white">{l}</a>)}
        </nav>
        <p className="text-xs text-mist/70">© {new Date().getFullYear()} {company.name} · Site for {person.name}</p>
      </div>
      <p className="mx-auto mt-8 max-w-[1400px] text-[0.7rem] text-mist/50">Product and application images are illustrative 3D renders created for this website.</p>
    </footer>
  );
}
