// TEDxJEC Cheruthuruthy lockup, matching the official logo: a heavy red
// "TEDx" with a small raised "x", and the location in a light white weight.
// `stacked` puts the location on its own line below the TEDx mark.

export default function Logo({ stacked = false, light = false, className = "" }) {
  const locationColor = light ? "text-black" : "text-white";

  return (
    <span className={`inline-flex font-brand tracking-normal leading-none ${stacked ? "flex-col" : "items-baseline"} ${className}`}>
      <span className="text-tedx-red font-black">
        TED<span className="inline-block align-super text-[0.6em] leading-none ml-[0.02em]">x</span>
      </span>
      <span className={`${locationColor} font-light ${stacked ? "mt-[0.12em]" : ""}`}>JEC Cheruthuruthy</span>
    </span>
  );
}
