// The official TEDxJEC Cheruthuruthy logo, used exactly as supplied (the
// stacked "TEDx" over "JEC Cheruthuruthy" lockup on black). Pass `className`
// to size it for each spot; the default is a navbar-sized mark.
export default function Logo({ className = "" }) {
  return (
    <img
      src="/logo.png"
      alt="TEDxJEC Cheruthuruthy"
      width="598"
      height="152"
      className={className || "h-9 w-auto"}
      decoding="async"
    />
  );
}
