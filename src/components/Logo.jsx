// TEDx lockup per TED's logo rules: "TEDx" (including the x) always in TED
// red, the location name in white (or black on light backgrounds), never
// all-caps, tracking left at 0. `stacked` drops the location to its own
// line — the guide's layout for multi-word location names.

export default function Logo({ stacked = false, light = false, className = "" }) {
  const locationColor = light ? "text-black" : "text-white";

  return (
    <span className={`inline-flex font-brand tracking-normal leading-none ${stacked ? "flex-col" : "items-baseline"} ${className}`}>
      <span className="text-tedx-red font-black">TEDx</span>
      <span className={`${locationColor} font-normal ${stacked ? "mt-[0.12em]" : ""}`}>
        {stacked ? "JEC Cheruthuruthy" : "JEC Cheruthuruthy"}
      </span>
    </span>
  );
}
