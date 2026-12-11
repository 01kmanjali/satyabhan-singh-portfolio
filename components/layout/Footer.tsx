import Logo from "./Logo";
import { person } from "@/content/profile";
import { NAV_LINKS } from "@/lib/nav";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-[6vw] py-12">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap gap-6 text-sm text-mist">
          {NAV_LINKS.slice(1).map((l) => <a key={l.href} href={l.href} className="hover:text-white">{l.label}</a>)}
        </nav>
        <p className="text-xs text-mist/70">© {new Date().getFullYear()} {person.name}</p>
      </div>
      <p className="mx-auto mt-8 max-w-[1400px] text-[0.7rem] text-mist/50">
        Industry images are photographs from Unsplash, used under the Unsplash License. They show product categories, not products made by {person.name}.
      </p>
    </footer>
  );
}
