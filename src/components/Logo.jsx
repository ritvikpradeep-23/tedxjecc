// TEDxJEC Cheruthuruthy lockup, matching the official logo: a heavy red
// "TEDx" with a small raised "x", and the location in a light white weight.
// Always rendered on one line.

export default function Logo({ light = false, className = "" }) {
  const locationColor = light ? "text-black" : "text-white";

  return (
    <span className={`inline-flex whitespace-nowrap font-brand tracking-normal leading-none items-baseline ${className}`}>
      <span className="text-tedx-red font-black">
        TED<span className="inline-block align-super text-[0.6em] leading-none ml-[0.02em]">x</span>
      </span>
      <span className={`${locationColor} font-light ml-[0.25em]`}>JEC Cheruthuruthy</span>
    </span>
  );
}
