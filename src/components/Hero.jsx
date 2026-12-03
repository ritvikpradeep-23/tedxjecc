import { useState } from "react";
import { eventInfo, eventTheme } from "../data/siteData";
import Button from "./Button";
import Reveal from "./Reveal";
import Logo from "./Logo";
import EventCountdown from "./EventCountdown";
import { ExpandingCirclesPattern } from "./BackgroundPatterns";

const themes = ["Technology", "Social Impact", "Science", "Art", "Personal Growth"];

const details = [
  { label: "Date", value: "Wed, 16 Dec 2026" },
  { label: "Time", value: eventInfo.time },
  { label: "Venue", value: eventInfo.venue },
];

// Glass stack on the right that tilts with the pointer (static on touch and
// for reduced-motion users).
function TiltStack() {
  const [tilt, setTilt] = useState({ x: 0, y: 0, active: false });

  const onMove = (e) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5, active: true });
  };

  const transform = `rotateX(${(-tilt.y * 18).toFixed(2)}deg) rotateY(${(tilt.x * 22).toFixed(2)}deg)`;

  return (
    <div
      className="relative w-full aspect-square max-w-[520px] justify-self-center"
      style={{ perspective: "1100px" }}
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0, active: false })}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          transformStyle: "preserve-3d",
          transform,
          transition: tilt.active ? "transform 0.12s ease-out" : "transform 0.9s cubic-bezier(0.2,0.8,0.2,1)",
        }}
      >
        <div className="absolute left-1/2 top-1/2 w-[94%] h-[16%] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/25 bg-gradient-to-b from-white/20 to-white/5 backdrop-blur-xl" style={{ transform: "translateZ(30px) rotate(45deg)" }} />
        <div className="absolute left-1/2 top-1/2 w-[94%] h-[16%] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-tedx-red/40 bg-gradient-to-b from-tedx-red/60 to-red-900/40 shadow-[0_40px_70px_-20px_rgba(235,0,40,0.55)]" style={{ transform: "translateZ(70px) rotate(-45deg)" }} />
        <div className="absolute left-1/2 top-1/2 w-3 h-3 -ml-1.5 -mt-1.5 rounded-full bg-white shadow-[0_0_18px_6px_rgba(255,80,100,0.8)]" style={{ transform: "translateZ(90px)" }} />
        <div className="absolute left-[4%] bottom-[6%] rounded-xl border border-white/15 bg-black/60 backdrop-blur px-4 py-3 flex flex-col gap-0.5" style={{ transform: "translateZ(120px)" }}>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-tedx-red">2026 · Theme</span>
          <span className="text-sm font-semibold text-white">{eventTheme.name}</span>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden bg-tedx-black">
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[60%] lg:translate-x-[18%]" aria-hidden="true">
        <ExpandingCirclesPattern className="text-white/[0.07]" />
      </div>
      <div className="max-w-7xl mx-auto px-6 sm:px-8 pt-32 sm:pt-36 pb-16 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
        <div className="flex flex-col gap-7 relative z-10">
          <Reveal>
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.16em] text-white/50 uppercase">
              <span className="text-tedx-red">x</span> = independently organized TED event
            </p>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="max-w-full">
              <Logo className="block w-[min(80vw,460px)] h-auto" />
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <div>
              <span className="caption-label">2026 Theme</span>
              <h2 className="heading-lg text-white mt-4">{eventTheme.name}</h2>
              <p className="text-white/60 text-base sm:text-lg mt-3 max-w-[40ch] leading-relaxed">{eventTheme.oneLiner}</p>
            </div>
          </Reveal>

          <Reveal delay={300}>
            <dl className="grid grid-cols-1 sm:grid-cols-3 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur divide-y sm:divide-y-0 sm:divide-x divide-white/10">
              {details.map((item) => (
                <div key={item.label} className="px-5 py-4">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/40">{item.label}</dt>
                  <dd className="mt-1 text-white font-semibold text-sm sm:text-base whitespace-nowrap">{item.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={350}>
            <EventCountdown />
          </Reveal>

          <Reveal delay={400}>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button as="a" href="#tickets" variant="primary">
                Get Tickets →
              </Button>
              <Button as="a" href="#speakers" variant="secondary">
                Meet the Speakers
              </Button>
            </div>
          </Reveal>
        </div>

        <Reveal delay={200} className="w-full">
          <TiltStack />
        </Reveal>
      </div>
      <div className="relative border-y border-white/10 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:flex sm:flex-wrap sm:justify-center sm:items-center sm:gap-x-5 text-xs sm:text-[13px] font-medium tracking-[0.12em] text-white/50 uppercase text-center">
          {themes.map((t, i) => (
            <span key={t} className={`flex items-center justify-center gap-5 ${i === themes.length - 1 ? "col-span-2 sm:col-span-1" : ""}`}>
              {i > 0 && <span className="hidden sm:inline text-tedx-red" aria-hidden="true">×</span>}
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
