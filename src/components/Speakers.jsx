import { featuredSpeakers, openCallSpeakers } from "../data/siteData";
import SpeakerCard from "./SpeakerCard";
import SectionHeading from "./SectionHeading";
import Section from "./Section";

const allSpeakers = [...featuredSpeakers, ...openCallSpeakers];

export default function Speakers() {
  return (
    <Section id="speakers" tone="black" container="wide">
      <SectionHeading
        eyebrow="The Lineup"
        title="Speakers"
        subtitle="Ten voices, one stage — invited experts and campus talent, side by side."
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 gap-y-10 sm:gap-x-6 pt-10">
        {allSpeakers.map((speaker, i) => (
          <SpeakerCard key={speaker.name} speaker={speaker} delay={(i % 5) * 60} />
        ))}
      </div>
    </Section>
  );
}
