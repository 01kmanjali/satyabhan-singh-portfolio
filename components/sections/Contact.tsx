import { logos, person } from "@/content/profile";
import CompanyLogo from "@/components/ui/CompanyLogo";
import { Reveal, RevealItem, SplitHeading } from "@/components/ui/Reveal";

export default function Contact() {
  const rows = [
    { label: "Name", value: person.name },
    { label: "Designation", value: `${person.title}, ${person.company}` },
    { label: "Phone", value: person.phone, href: person.phoneHref },
    { label: "Website", value: person.website, href: person.websiteHref, external: true },
    ...(person.email ? [{ label: "Email", value: person.email, href: `mailto:${person.email}` }] : []),
    ...(person.linkedin ? [{ label: "LinkedIn", value: "View profile", href: person.linkedin, external: true }] : []),
  ];
  return (
    <section id="contact" className="relative overflow-hidden">
      <div className="bg-light left-1/3 top-1/4 h-[44vw] w-[44vw] bg-royal" />
      <div className="bg-light -right-20 bottom-0 h-[30vw] w-[30vw] bg-neon/70" />
      <div className="section">
        <div className="grid gap-16 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-24">
          <div>
            <p className="eyebrow">Contact</p>
            <SplitHeading className="h-display mt-6 text-[clamp(2.8rem,6.4vw,6.6rem)]" lines={["Let's Build Something", <em key="b" className="grad">Meaningful.</em>]} />
            <p className="mt-6 max-w-md text-lg text-mist">For business conversations, partnerships or introductions, call directly.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href={person.phoneHref} className="btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" /></svg>
                Call {person.phone}
              </a>
              <a href={person.websiteHref} target="_blank" rel="noopener noreferrer" className="btn-ghost">Visit {person.website} ↗</a>
            </div>
          </div>
          <Reveal as="ul" className="glass divide-y divide-white/10 rounded-[28px] px-7 md:px-10">
            <RevealItem as="li" className="py-7">
              <CompanyLogo logo={logos.orentOnDark} alt={`${person.company} logo`} height={44} maxWidth={200} chip={false} />
            </RevealItem>
            {rows.map((r) => (
              <RevealItem as="li" key={r.label} className="flex flex-col gap-1 py-6 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <span className="text-xs uppercase tracking-[0.25em] text-blush">{r.label}</span>
                {r.href ? (
                  <a href={r.href} {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="font-display text-2xl transition-colors hover:text-neon sm:text-right md:text-3xl">{r.value}{r.external ? " ↗" : ""}</a>
                ) : (
                  <span className="font-display text-2xl sm:text-right md:text-3xl">{r.value}</span>
                )}
              </RevealItem>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
