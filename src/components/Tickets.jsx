import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { eventInfo, ticketTiers, earlyBirdEndsAt } from "../data/siteData";
import Button from "./Button";
import Section from "./Section";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";
import { compressImage } from "../utils/compressImage";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Union of every tier's perks, in first-seen order — stays in sync
// automatically if perks ever change, no hardcoded feature list to drift.
const FEATURES = ticketTiers.reduce((list, tier) => {
  tier.perks.forEach((perk) => {
    if (!list.includes(perk)) list.push(perk);
  });
  return list;
}, []);

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-tedx-red shrink-0" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// One card per tier. Lists the full FEATURES union so the two cards line up
// row-for-row and double as a side-by-side comparison.
function TierCard({ tier, active, onSelect }) {
  return (
    <div
      className={`relative flex flex-col rounded-xl border p-6 sm:p-8 transition-colors duration-300 ${
        active
          ? "border-tedx-red bg-tedx-black"
          : tier.recommended
            ? "border-white/25 bg-tedx-black"
            : "border-white/10 bg-tedx-black/60"
      }`}
    >
      {tier.recommended && (
        <span className="absolute -top-3 left-6 rounded bg-tedx-red px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-white">
          Most popular
        </span>
      )}

      <h3 className="heading-md text-white">{tier.name}</h3>
      <p className="mt-4 flex items-baseline gap-2">
        <span className="text-white text-5xl font-extrabold tracking-[-0.03em]">{tier.price}</span>
        <span className="text-white/45 text-sm font-medium">/ person</span>
      </p>

      <ul className="mt-6 flex-1 border-t border-white/10">
        {FEATURES.map((feature) => {
          const included = tier.perks.includes(feature);
          return (
            <li
              key={feature}
              className={`flex items-center gap-3 py-3 border-b border-white/[0.06] text-sm ${
                included ? "text-white/80" : "text-white/30 line-through"
              }`}
            >
              {included ? <CheckIcon /> : <span className="w-4 text-center shrink-0" aria-hidden="true">—</span>}
              <span>
                {feature}
                {!included && <span className="sr-only"> (not included)</span>}
              </span>
            </li>
          );
        })}
      </ul>

      <Button
        type="button"
        variant={tier.recommended ? "primary" : "secondary"}
        onClick={onSelect}
        aria-pressed={active}
        className="mt-8 w-full"
      >
        Register — {tier.name}
      </Button>
    </div>
  );
}

function priceDigits(price) {
  return (price.match(/\d+/g) || []).join("");
}

function PaymentQr({ tier }) {
  const [qrSrc, setQrSrc] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const upiLink = `upi://pay?pa=${encodeURIComponent(eventInfo.upiId)}&pn=${encodeURIComponent(
      eventInfo.name
    )}&am=${encodeURIComponent(priceDigits(tier.price))}&cu=INR&tn=${encodeURIComponent(
      `Ticket-${tier.name}`
    )}`;
    QRCode.toDataURL(upiLink, { margin: 1, width: 220, color: { dark: "#0d0d0d", light: "#ffffff" } })
      .then((src) => !cancelled && setQrSrc(src))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [tier]);

  if (!qrSrc) {
    return <div className="w-40 h-40 rounded-lg bg-white/10 animate-pulse" />;
  }
  return <img src={qrSrc} alt="UPI payment QR code" width={160} height={160} className="rounded-lg border-4 border-white" />;
}

// The registration flow itself — name/email, then UPI QR + screenshot
// upload, then a pending-verification message. Logic is unchanged from
// before this restyle: same fields, same /api/orders call, same validation.
function TicketFlow({ tier, onCancel }) {
  const [stage, setStage] = useState("form"); // form | payment | pending
  const [buyer, setBuyer] = useState({ name: "", email: "" });
  const [screenshot, setScreenshot] = useState(null); // { file, previewUrl }
  const [fieldError, setFieldError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleNameEmailNext = (e) => {
    e.preventDefault();
    if (!buyer.name.trim()) {
      setFieldError("Please enter your name.");
      return;
    }
    if (!EMAIL_PATTERN.test(buyer.email)) {
      setFieldError("Enter a valid email address.");
      return;
    }
    setFieldError("");
    setStage("payment");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshot({ file, previewUrl: URL.createObjectURL(file) });
    setFieldError("");
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    if (!screenshot) {
      setFieldError("Please attach a screenshot of your payment.");
      return;
    }
    setFieldError("");
    setSubmitting(true);
    try {
      const screenshotBase64 = await compressImage(screenshot.file);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName: buyer.name,
          email: buyer.email,
          tier: tier.name,
          price: tier.price,
          screenshotBase64,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Request failed");
      }
      setStage("pending");
    } catch (err) {
      setFieldError(err.message || "Something went wrong submitting your registration. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {stage === "pending" && (
        <div className="rounded-lg bg-tedx-red/10 border border-tedx-red/40 text-white text-sm text-center py-4 px-4">
          Your ticket is pending verification — you'll receive your digital ticket by email once confirmed.
        </div>
      )}

      {stage === "form" && (
        <form onSubmit={handleNameEmailNext} className="flex flex-col gap-3">
          <input
            value={buyer.name}
            onChange={(e) => setBuyer((b) => ({ ...b, name: e.target.value }))}
            placeholder="Your full name"
            className="w-full rounded-lg bg-tedx-black border border-white/15 text-white placeholder-white/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:border-tedx-red focus:ring-tedx-red"
          />
          <input
            type="email"
            value={buyer.email}
            onChange={(e) => setBuyer((b) => ({ ...b, email: e.target.value }))}
            placeholder="you@example.com"
            className="w-full rounded-lg bg-tedx-black border border-white/15 text-white placeholder-white/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:border-tedx-red focus:ring-tedx-red"
          />
          {fieldError && (
            <p className="text-red-400 text-xs" role="alert">
              {fieldError}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" variant={tier.recommended ? "primary" : "secondary"} className="flex-1">
              Continue to Payment
            </Button>
            <Button type="button" variant="secondary" onClick={onCancel} className="!px-5">
              Cancel
            </Button>
          </div>
        </form>
      )}

      {stage === "payment" && (
        <form onSubmit={handleSubmitPayment} className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-3 rounded-lg bg-tedx-black border border-white/10 p-4 text-center">
            <PaymentQr tier={tier} />
            <p className="text-white/70 text-xs">
              Scan to pay <span className="text-white font-bold">{tier.price}</span> via UPI
            </p>
            <p className="text-white/40 text-[11px] break-all">{eventInfo.upiId}</p>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-white/60 mb-2 block" htmlFor={`screenshot-${tier.id}`}>
              Upload payment screenshot
            </label>
            <input
              id={`screenshot-${tier.id}`}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full text-xs text-white/70 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-tedx-red file:text-white file:text-xs file:font-semibold file:uppercase file:cursor-pointer cursor-pointer"
            />
            {screenshot && (
              <img
                src={screenshot.previewUrl}
                alt="Payment screenshot preview"
                className="mt-3 max-h-32 rounded-lg border border-white/15 mx-auto"
              />
            )}
          </div>

          {fieldError && (
            <p className="text-red-400 text-xs" role="alert">
              {fieldError}
            </p>
          )}

          <div className="flex gap-2">
            <Button
              type="submit"
              variant={tier.recommended ? "primary" : "secondary"}
              disabled={submitting}
              className="flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Submitting…" : "Submit for Verification"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setStage("form")} className="!px-5">
              Back
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

// Live countdown to the early-bird deadline. Renders nothing when no deadline
// is set in siteData.js, or once the deadline has passed.
function EarlyBirdTimer() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const end = earlyBirdEndsAt ? new Date(earlyBirdEndsAt).getTime() : NaN;
  if (Number.isNaN(end) || end <= now) return null;

  const total = Math.floor((end - now) / 1000);
  const parts = [
    ["Days", Math.floor(total / 86400)],
    ["Hours", Math.floor((total % 86400) / 3600)],
    ["Minutes", Math.floor((total % 3600) / 60)],
    ["Seconds", total % 60],
  ];

  return (
    <Reveal className="mb-10">
      <div className="relative overflow-hidden rounded-2xl border border-tedx-red/30 bg-tedx-black p-5 sm:p-7">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-tedx-red/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <p className="inline-flex items-center gap-2 text-tedx-red text-[11px] font-bold uppercase tracking-[0.2em]">
              <span className="relative flex w-2 h-2" aria-hidden="true">
                <span className="absolute inset-0 rounded-full bg-tedx-red animate-ping opacity-75" />
                <span className="relative w-2 h-2 rounded-full bg-tedx-red" />
              </span>
              Early bird ends in
            </p>
            <p className="font-display text-white/60 text-sm mt-1">Lock in ₹600 before the price goes up.</p>
          </div>

          <div className="flex items-start gap-1.5 sm:gap-3" role="timer" aria-live="off">
            {parts.map(([label, value], i) => (
              <div key={label} className="flex items-start gap-1.5 sm:gap-3">
                <div className="flex flex-col items-center">
                  <div className="relative w-12 h-14 sm:w-16 sm:h-20 rounded-xl bg-tedx-charcoal border border-white/10 flex items-center justify-center overflow-hidden shadow-lg shadow-tedx-red/10">
                    <div className="absolute inset-x-0 top-1/2 h-px bg-black/60" aria-hidden="true" />
                    <span className="font-brand text-white text-2xl sm:text-3xl font-extrabold tabular-nums">
                      {String(value).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="text-white/50 text-[11px] font-bold uppercase tracking-[0.05em] sm:tracking-[0.15em] mt-2">{label}</span>
                </div>
                {i < parts.length - 1 && (
                  <span className="text-tedx-red font-brand text-2xl sm:text-3xl font-extrabold leading-none mt-4 sm:mt-5" aria-hidden="true">
                    :
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export default function Tickets() {
  const [activeTierId, setActiveTierId] = useState(null);
  const activeTier = ticketTiers.find((t) => t.id === activeTierId) || null;

  return (
    <Section id="tickets" tone="charcoal" container="wide">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12 sm:mb-16">
        <SectionHeading
          eyebrow="Get In"
          title="Tickets"
          subtitle="Simple pricing. One unforgettable day of ideas."
          className=""
        />
        <Reveal className="shrink-0">
          <p className="inline-flex items-center gap-2 text-white/70 text-sm font-semibold">
            <span className="relative flex w-2 h-2" aria-hidden="true">
              <span className="absolute inset-0 rounded-full bg-tedx-red animate-ping opacity-75" />
              <span className="relative w-2 h-2 rounded-full bg-tedx-red" />
            </span>
            Only 100–120 seats available
          </p>
        </Reveal>
      </div>

      <EarlyBirdTimer />

      <Reveal className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ticketTiers.map((tier) => (
          <TierCard
            key={tier.id}
            tier={tier}
            active={tier.id === activeTierId}
            onSelect={() => setActiveTierId(tier.id)}
          />
        ))}
      </Reveal>

      {activeTier && (
        <Reveal className="mt-10">
          <div className="rounded-xl border border-white/10 bg-tedx-black p-6 sm:p-8">
            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/45">Registering</span>
              <p className="text-white font-bold text-lg mt-1">
                {activeTier.name} <span className="text-white/40 font-medium">· {activeTier.price}</span>
              </p>
            </div>
            <div className="max-w-md">
              <TicketFlow key={activeTier.id} tier={activeTier} onCancel={() => setActiveTierId(null)} />
            </div>
          </div>
        </Reveal>
      )}
    </Section>
  );
}
