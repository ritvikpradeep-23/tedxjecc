import { eventTheme } from "../data/siteData";
import Section from "./Section";
import Reveal from "./Reveal";

function InfoBlock({ label, title, children }) {
  return (
    <div className="border-t border-white/15 pt-6">
      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/45">{label}</span>
      <h3 className="heading-md text-white mt-2">{title}</h3>
      <div className="text-white/60 text-sm sm:text-[15px] mt-3 leading-relaxed space-y-3">{children}</div>
    </div>
  );
}

export default function About() {
  return (
    <Section id="theme" tone="charcoal" container="wide">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20">
        <Reveal className="lg:col-span-7">
          <span className="caption-label">This Year's Theme</span>
          <h2 className="heading-xl text-white mt-5">{eventTheme.name}</h2>
          <p className="body-text mt-6 max-w-2xl">{eventTheme.description}</p>

          <p className="text-white/50 text-sm sm:text-base mt-5 max-w-2xl leading-relaxed">
            Talks span multiple disciplines under this theme — technology, art, social impact,
            science, and personal growth all share the same stage.
          </p>

          <ul className="flex flex-wrap gap-2 mt-8">
            {eventTheme.disciplines.map((discipline) => (
              <li
                key={discipline}
                className="px-3.5 py-1.5 rounded-md border border-white/15 bg-white/[0.03] text-white/85 text-xs font-semibold tracking-wide"
              >
                {discipline}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={120} className="lg:col-span-5 flex flex-col gap-10">
          <InfoBlock label="About TEDx" title="x = independently organized event">
            <p>
              In the spirit of ideas worth spreading,{" "}
              <a
                href="https://www.ted.com/tedx"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline decoration-tedx-red decoration-2 underline-offset-4 hover:text-tedx-red transition-colors"
              >
                TEDx
              </a>{" "}
              is a program of local, self-organized events that bring people together to share a
              TED-like experience. At a TEDx event, TED Talks video and live speakers combine to
              spark deep discussion and connection. These local, self-organized events are branded
              TEDx, where x = independently organized TED event.
            </p>
          </InfoBlock>

          <InfoBlock label="About TED" title="Ideas worth spreading">
            <p>
              TED is a nonprofit devoted to spreading ideas, usually in the form of short, powerful
              talks. TED began in 1984 as a conference where Technology, Entertainment and Design
              converged, and today covers almost all topics — from science to business to global
              issues — in more than 100 languages.
            </p>
          </InfoBlock>
        </Reveal>
      </div>
    </Section>
  );
}
