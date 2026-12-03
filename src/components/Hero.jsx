import { eventInfo, eventTheme } from "../data/siteData";
import Button from "./Button";
import Reveal from "./Reveal";
import Logo from "./Logo";
import { ExpandingCirclesPattern } from "./BackgroundPatterns";

const details = [
  { label: "Date", value: eventInfo.date },
  { label: "Time", value: eventInfo.time },
  { label: "Venue", value: eventInfo.venue },
];

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden bg-tedx-black px-6 sm:px-8"
    >
      {/* Theme motif sits off to the right so the logo itself stays on plain black, per TEDx logo rules. */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[60%] lg:translate-x-[18%]" aria-hidden="true">
        <ExpandingCirclesPattern className="text-white/[0.06] lg:text-white/[0.09]" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-tedx-red shadow-[0_0_40px_12px_rgba(235,0,40,0.35)] hidden lg:block" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto pt-32 pb-24">
        <Reveal>
          <p className="text-[11px] sm:text-xs font-semibold tracking-[0.3em] text-white/50 uppercase">
            <span className="text-tedx-red">x</span> = independently organized TED event
          </p>
        </Reveal>

        <Reveal delay={100}>
          <h1 className="mt-8 heading-hero max-w-full">
            <Logo className="text-[clamp(1.5rem,7vw,5rem)] leading-[0.95]" />
          </h1>
        </Reveal>

        <Reveal delay={220}>
          <div className="mt-12 max-w-xl">
            <span className="caption-label">2026 Theme</span>
            <h2 className="heading-lg text-white mt-4 sm:text-4xl">{eventTheme.name}</h2>
            <p className="text-white/60 text-base sm:text-lg mt-3 leading-relaxed">{eventTheme.oneLiner}</p>
          </div>
        </Reveal>

        <Reveal delay={340}>
          <dl className="mt-12 grid grid-cols-1 sm:grid-cols-3 max-w-3xl border-y border-white/10 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
            {details.map((item) => (
              <div key={item.label} className="py-4 sm:py-5 sm:px-6 first:sm:pl-0">
                <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40">{item.label}</dt>
                <dd className="mt-1.5 text-white font-semibold text-sm sm:text-base">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={440}>
          <div className="mt-10 flex flex-col sm:flex-row gap-3">
            <Button as="a" href="#tickets" variant="primary">
              Get Tickets
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Button>
            <Button as="a" href="#speakers" variant="secondary">
              Meet the Speakers
            </Button>
          </div>
        </Reveal>
      </div>

      <a
        href="#theme"
        aria-label="Scroll to the theme section"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-2 text-white/40 hover:text-white transition-colors"
      >
        <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Scroll</span>
        <span className="block w-px h-10 bg-gradient-to-b from-white/40 to-transparent" />
      </a>
    </section>
  );
}
