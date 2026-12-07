import { sponsors } from "../data/sponsors.js";
import Section from "./Section";
import SectionHeading from "./SectionHeading";

export default function SponsorsStrip() {
  return (
    <Section id="sponsors" tone="charcoal">
      <SectionHeading
        eyebrow="Our Sponsors"
        title="Backed by partners who believe in ideas worth spreading."
        align="center"
      />
      <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12">
        {sponsors.map((sponsor) => (
          <a
            key={sponsor.id}
            href={sponsor.website || `/sponsors#${sponsor.id}`}
            target={sponsor.website ? "_blank" : undefined}
            rel={sponsor.website ? "noopener noreferrer" : undefined}
            aria-label={sponsor.website ? `${sponsor.name}, visit website` : `${sponsor.name}, view sponsor details`}
            className="flex items-center justify-center h-32 sm:h-40 w-72 sm:w-[28rem] rounded-xl p-4 transition-transform hover:-translate-y-1 bg-white"
            style={sponsor.logoBackground === "brown" ? { backgroundColor: "#6b2f17" } : undefined}
          >
            <img src={sponsor.logo} alt={sponsor.name} loading="lazy" className="max-h-full max-w-full object-contain" />
          </a>
        ))}
      </div>
      <div className="mt-10 text-center">
        <a href="/sponsors" className="text-sm font-semibold text-white/70 hover:text-tedx-red transition-colors">
          Learn about our sponsors →
        </a>
      </div>
    </Section>
  );
}
