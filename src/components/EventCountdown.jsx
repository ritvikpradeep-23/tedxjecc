import { useEffect, useState } from "react";
import { eventStartsAt } from "../data/siteData";

// Counts down to the event start (IST) in the hero.
export default function EventCountdown() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const end = Date.parse(eventStartsAt);
  if (Number.isNaN(end) || end <= now) return null;

  const total = Math.floor((end - now) / 1000);
  const parts = [
    ["Days", Math.floor(total / 86400)],
    ["Hours", Math.floor((total % 86400) / 3600)],
    ["Minutes", Math.floor((total % 3600) / 60)],
    ["Seconds", total % 60],
  ];

  return (
    <div className="card-glass p-4 sm:p-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-tedx-red">Event starts in</p>
      <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
        {parts.map(([label, value]) => (
          <div key={label} className="rounded-xl bg-black/40 border border-white/10 py-3 text-center">
            <div className="font-display text-white text-2xl sm:text-3xl font-extrabold tabular-nums">
              {String(value).padStart(2, "0")}
            </div>
            <div className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-white/50 mt-1">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
