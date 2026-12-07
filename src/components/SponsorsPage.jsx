import { sponsors } from "../data/sponsors.js";
import { eventInfo } from "../data/siteData";
import Section from "./Section";
import SectionHeading from "./SectionHeading";
import Logo from "./Logo";
import Button from "./Button";

export default function SponsorsPage() {
  return (
    <div className="bg-tedx-black min-h-screen">
      <header className="fixed top-0 inset-x-0 z-50 px-6 sm:px-8 bg-tedx-black/90 backdrop-blur-md border-b border-white/10">
        <nav className="max-w-7xl mx-auto flex items-center justify-between h-16">
          <a href="/" aria-label={`${eventInfo.name}, back to home`} className="text-lg sm:text-xl">
            <Logo />
          </a>
          <a href="/#tickets" className="text-sm font-semibold text-white/70 hover:text-white transition-colors">
            Get Tickets
          </a>
        </nav>
      </header>

      <main className="pt-16">
        <Section tone="black" className="!pt-20 sm:!pt-28">
          <SectionHeading
            eyebrow="Sponsors"
            title="The partners behind TEDxJEC Cheruthuruthy."
            subtitle="Thank you to the organisations supporting this year's event. Here is a short introduction to each of them."
          />
        </Section>

        {sponsors.map((sponsor) => (
          <Section key={sponsor.id} id={sponsor.id} tone="charcoal">
            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,320px)_1fr] gap-10 md:gap-16 items-center">
              <div
                className="flex items-center justify-center rounded-2xl p-8 h-48 sm:h-56"
                style={{ backgroundColor: sponsor.logoBackground === "brown" ? "#6b2f17" : "#ffffff" }}
              >
                <img src={sponsor.logo} alt={sponsor.name} loading="lazy" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="flex flex-col gap-5">
                <span className="caption-label">{sponsor.tagline}</span>
                <h2 className="heading-xl text-white">{sponsor.name}</h2>
                <p className="text-white/65 text-base sm:text-lg leading-relaxed">{sponsor.about}</p>
                {sponsor.website && (
                  <div>
                    <Button as="a" href={sponsor.website} variant="secondary" target="_blank" rel="noopener noreferrer">
                      Visit website
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Section>
        ))}

        <Section tone="black">
          <div className="flex flex-col items-center text-center gap-6">
            <p className="text-white/60 text-base sm:text-lg max-w-2xl">
              Interested in sponsoring TEDxJEC Cheruthuruthy? Reach out to us at{" "}
              <a href={`mailto:${eventInfo.contactEmail}`} className="text-white underline underline-offset-4 hover:text-tedx-red">
                {eventInfo.contactEmail}
              </a>
              .
            </p>
            <Button as="a" href="/" variant="secondary">
              Back to home
            </Button>
          </div>
        </Section>
      </main>
    </div>
  );
}
