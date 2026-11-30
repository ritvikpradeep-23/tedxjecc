const variants = {
  primary:
    "bg-tedx-red text-white border border-tedx-red hover:bg-tedx-red-dark hover:border-tedx-red-dark active:scale-[0.98]",
  secondary:
    "bg-transparent text-white border border-white/40 hover:border-white hover:bg-white hover:text-black active:scale-[0.98]",
  ghost:
    "bg-transparent text-tedx-red border border-tedx-red/60 hover:bg-tedx-red/10 active:scale-[0.98]",
};

export default function Button({
  as: Tag = "button",
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  return (
    <Tag
      className={`inline-flex items-center justify-center gap-2 rounded-md px-7 py-3.5 text-sm font-bold tracking-wide transition-all duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-tedx-red focus-visible:ring-offset-2 focus-visible:ring-offset-tedx-black ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
