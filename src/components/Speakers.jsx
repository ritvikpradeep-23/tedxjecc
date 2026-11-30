import { featuredSpeakers, openCallSpeakers } from "../data/siteData";
import SpeakerCard from "./SpeakerCard";
import SectionHeading from "./SectionHeading";
import Section from "./Section";
import Reveal from "./Reveal";

function SpeakerGroup({ title, count, accent, speakers }) {
  return (
    <div>
      <Reveal className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4 mb-8">
        <h3 className="heading-md text-white flex items-center gap-3">
          <span className={`block w-2 h-2 rounded-full ${accent ? "bg-tedx-red" : "bg-white/50"}`} aria-hidden="true" />
          {title}
        </h3>
        <span className="text-white/40 text-xs font-bold uppercase tracking-[0.2em]">{count} speakers</span>
      </Reveal>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-10 sm:gap-x-6">
        {speakers.map((speaker, i) => (
          <SpeakerCard key={speaker.name} speaker={speaker} delay={i * 60} />
        ))}
      </div>
    </div>
  );
}

export default function Speakers() {
  return (
    <Section id="speakers" tone="black" container="wide">
      <SectionHeading
        eyebrow="The Lineup"
        title="Speakers"
        subtitle="Ten voices, one stage — invited experts and campus talent, side by side."
      />


      <div className="flex flex-col gap-20 pt-6">
        <SpeakerGroup title="Featured Speakers" count={featuredSpeakers.length} accent speakers={featuredSpeakers} />
        <SpeakerGroup title="Open Call Speakers" count={openCallSpeakers.length} speakers={openCallSpeakers} />
      </div>
    </Section>
  );
}
