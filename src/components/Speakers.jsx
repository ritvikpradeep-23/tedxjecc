import { speakers, socialLinks } from "../data/siteData";
import SpeakerCard from "./SpeakerCard";
import SectionHeading from "./SectionHeading";
import Section from "./Section";


export default function Speakers() {
  return (
    <Section id="speakers" tone="black" container="wide">
      <SectionHeading
        eyebrow="The Lineup"
        title="Speakers"
        subtitle="Ten voices, one stage — invited experts and campus talent, side by side."
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-10 sm:gap-x-6 pt-10">
        {speakers.map((speaker, i) => (
          <SpeakerCard key={speaker.name} speaker={speaker} delay={(i % 5) * 60} />
        ))}

        <a
          href={socialLinks[0].href}
          target="_blank"
          rel="noopener noreferrer"
          className="card-glass h-full min-h-[220px] flex flex-col items-center justify-center gap-3 p-6 text-center border-dashed hover:border-tedx-red/60 hover:-translate-y-1 transition-all duration-300"
        >
          <span className="text-white font-bold text-base">Click here for more</span>
          <span className="text-white/50 text-xs uppercase tracking-[0.14em]">More speakers on Instagram →</span>
        </a>
      </div>
    </Section>
  );
}
