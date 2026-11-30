import Reveal from "./Reveal";

export default function SectionHeading({ eyebrow, title, subtitle, align = "left", className = "mb-12 sm:mb-16" }) {
  const alignment = align === "center" ? "items-center text-center mx-auto" : "items-start text-left";

  return (
    <Reveal className={`flex flex-col ${alignment} max-w-3xl gap-5 ${className}`}>
      {eyebrow && <span className="caption-label">{eyebrow}</span>}
      <h2 className="heading-xl text-white">{title}</h2>
      {subtitle && <p className="text-white/60 text-base sm:text-lg leading-relaxed max-w-2xl">{subtitle}</p>}
    </Reveal>
  );
}
