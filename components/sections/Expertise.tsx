import { expertise } from "@/content/profile";
import { Reveal, RevealItem, SplitHeading } from "@/components/ui/Reveal";
import TiltCard from "@/components/ui/TiltCard";

export default function Expertise() {
  return (
    <section id="expertise" className="relative overflow-hidden">
      <div className="bg-light -right-40 bottom-0 h-[42vw] w-[42vw] bg-neon/60" />
      <div className="section">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Expertise</p>
            <SplitHeading className="h-display mt-6 text-[clamp(2.6rem,5vw,4.8rem)]" lines={["What he brings", <em key="b" className="grad">to the table.</em>]} />
          </div>
          <p className="max-w-sm text-mist">Seven areas shaped by six roles across sales, marketing and leadership.</p>
        </div>
        <Reveal as="ul" className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {expertise.map((e, i) => (
            <RevealItem as="li" key={e.title} className={i === expertise.length - 1 ? "sm:col-span-2 lg:col-span-1" : ""}>
              <TiltCard className="h-full rounded-3xl">
                <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-8 transition-colors duration-500 group-hover:border-neon/40">
                  <span className="font-display text-5xl font-light text-white/20">0{i + 1}</span>
                  <h3 className="mt-8 font-display text-3xl">{e.title}</h3>
                  <p className="mt-3 leading-relaxed text-mist">{e.text}</p>
                </div>
              </TiltCard>
            </RevealItem>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
