const containers = {
  narrow: "max-w-3xl",
  normal: "max-w-6xl",
  wide: "max-w-7xl",
};

const tones = {
  black: "bg-tedx-black",
  charcoal: "bg-tedx-charcoal",
};

export default function Section({ id, tone = "black", container = "normal", className = "", children }) {
  return (
    <section
      id={id}
      className={`relative scroll-mt-16 py-20 sm:py-28 lg:py-32 px-6 sm:px-8 overflow-hidden border-t border-white/[0.06] ${tones[tone]} ${className}`}
    >
      <div className={`relative z-10 ${containers[container]} mx-auto`}>{children}</div>
    </section>
  );
}
