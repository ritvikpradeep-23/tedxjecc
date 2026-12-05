import { useEffect, useRef, useState } from "react";
import { eventInfo, ticketTiers, earlyBirdEndsAt } from "../data/siteData";
import { recordEarlyBirdClick } from "../lib/tracking.js";
import EventCountdown from "./EventCountdown";
import Button from "./Button";
import Section from "./Section";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";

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
function TierCard({ tier, active, onSelect, soldOut = false, soldOutLabel = "sold out" }) {
  return (
    <div
      className={`card-glass relative flex flex-col p-6 sm:p-8 transition-colors duration-300 ${
        active || tier.recommended ? "border-tedx-red/40" : ""
      }`}
    >
      {tier.recommended && (
        <span className="absolute -top-3 left-6 rounded bg-tedx-red px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-white">
          Most popular
        </span>
      )}

      <h3 className="heading-md text-white">{tier.name}</h3>
      <p className="mt-4 flex items-baseline gap-2">
        <span className="text-white text-5xl sm:text-[52px] font-extrabold tracking-[-0.02em] leading-none">{tier.price}</span>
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
        disabled={soldOut}
        aria-pressed={active}
        className="mt-8 w-full"
      >
        {soldOut ? `${tier.name} ${soldOutLabel}` : `Register — ${tier.name}`}
      </Button>
    </div>
  );
}

// Shows the PhonePe scanner image the team uploaded (public/images/phonepe-scanner.jpg).
// The amount is not encoded in this image, so the payer types the ticket price.
// The registration flow itself — name, email and phone, then Razorpay checkout,
// then a confirmation message. Logic is unchanged from
// before this restyle: same fields, same /api/orders call, same validation.
function TicketFlow({ tier, onCancel }) {
  const [stage, setStage] = useState("form"); // form | payment | pending
  const [buyer, setBuyer] = useState({ name: "", email: "", phone: "" });
  const [fieldError, setFieldError] = useState("");
  const [sentEmail, setSentEmail] = useState(true);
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
    if (buyer.phone.replace(/\D/g, "").length < 10) {
      setFieldError("Enter a valid phone number.");
      return;
    }
    setFieldError("");
    setStage("payment");
  };

  // Step 1: ask the server for a payment order, then open Razorpay's checkout.
  // Step 2: Razorpay returns the payment; the server verifies it and emails the ticket.
  const handlePay = async (e) => {
    e.preventDefault();
    setFieldError("");
    setSubmitting(true);
    try {
      const [order] = await Promise.all([
        fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            intent: "create-payment",
            buyerName: buyer.name,
            email: buyer.email,
            phone: buyer.phone,
            tier: tier.name,
          }),
        }).then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || "Could not start payment.");
          return data;
        }),
        loadRazorpay(),
      ]);

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: order.name,
        description: `Ticket - ${tier.name}`,
        order_id: order.orderId,
        prefill: order.prefill,
        theme: { color: "#e62b1e" },
        handler: async (response) => {
          try {
            const res = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ intent: "verify-payment", ...response }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || "Payment could not be verified.");
            setSentEmail(data.emailSent !== false);
            setStage("pending");
          } catch (err) {
            setFieldError(err.message || "Payment could not be verified. Please contact us.");
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      });
      // Razorpay reports a declined or failed attempt here; the buyer can try again.
      checkout.on("payment.failed", (resp) => {
        setFieldError(resp?.error?.description || "Payment failed. Please try again.");
        setSubmitting(false);
      });
      checkout.open();
    } catch (err) {
      setFieldError(err.message || "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  // Razorpay's checkout script is loaded only when someone reaches payment.
  function loadRazorpay() {
    if (window.Razorpay) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Could not load the payment window. Check your connection."));
      document.body.appendChild(script);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {stage === "pending" && (
        <div className="rounded-lg bg-tedx-red/10 border border-tedx-red/40 text-white text-sm text-center py-4 px-4">
          {sentEmail
            ? `You're registered. Your ticket has been emailed to ${buyer.email}.`
            : `You're registered. We could not email your ticket just now; we will send it to ${buyer.email} shortly.`}
        </div>
      )}

      {stage === "form" && (
        <form onSubmit={handleNameEmailNext} className="flex flex-col gap-3">
          <input
            value={buyer.name}
            onChange={(e) => setBuyer((b) => ({ ...b, name: e.target.value }))}
            placeholder="Your full name"
            className="w-full rounded-lg bg-black/50 border border-white/15 text-white placeholder-white/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:border-tedx-red focus:ring-tedx-red"
          />
          <input
            type="email"
            value={buyer.email}
            onChange={(e) => setBuyer((b) => ({ ...b, email: e.target.value }))}
            placeholder="you@example.com"
            className="w-full rounded-lg bg-black/50 border border-white/15 text-white placeholder-white/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:border-tedx-red focus:ring-tedx-red"
          />
          <input
            type="tel"
            value={buyer.phone}
            onChange={(e) => setBuyer((b) => ({ ...b, phone: e.target.value }))}
            placeholder="Phone number"
            className="w-full rounded-lg bg-black/50 border border-white/15 text-white placeholder-white/30 px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:border-tedx-red focus:ring-tedx-red"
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
        <form onSubmit={handlePay} className="flex flex-col gap-4">
          <div className="rounded-lg bg-tedx-black border border-white/10 p-4 text-center">
            <p className="text-white text-sm font-semibold">Pay {tier.price} to register</p>
            <p className="text-white/50 text-[11px] mt-2">
              Secure payment through Razorpay. Pay by UPI, card or net banking. Your ticket is emailed to you as soon as the payment goes through.
            </p>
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
              {submitting ? "Opening payment…" : `Pay ${tier.price}`}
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

// Live countdown to the early-bird deadline, styled as the glass banner with
// four ring timers. Renders nothing when no deadline is set, or after it passes.
function formatDeadline(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function EarlyBirdTimer({ soldOut = false, seatsLeft = null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const end = earlyBirdEndsAt ? new Date(earlyBirdEndsAt).getTime() : NaN;
  if (soldOut || Number.isNaN(end) || end <= now) return null;

  const early = ticketTiers.find((t) => t.id === "early-bird");
  const normal = ticketTiers.find((t) => t.id === "normal");
  const priceNum = (p) => Number((p || "").replace(/[^\d]/g, ""));
  const saving = priceNum(normal?.price) - priceNum(early?.price);

  const total = Math.floor((end - now) / 1000);
  const units = [
    ["Days", Math.floor(total / 86400), 7],
    ["Hours", Math.floor((total % 86400) / 3600), 24],
    ["Minutes", Math.floor((total % 3600) / 60), 60],
    ["Seconds", total % 60, 60],
  ];
  const finalDay = end - now < 86400000;
  const ringLen = 2 * Math.PI * 37;

  return (
    <Reveal className="mb-10">
      <div className="card-glass relative overflow-hidden p-6 sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-tedx-red/20 blur-3xl" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-7">
          <div className="flex flex-col gap-3 min-w-0">
            <p className="inline-flex items-center gap-2.5 text-tedx-red text-[11px] font-bold uppercase tracking-[0.14em]">
              <span className="relative flex w-2 h-2" aria-hidden="true">
                <span className="absolute inset-0 rounded-full bg-tedx-red animate-ping opacity-75" />
                <span className="relative w-2 h-2 rounded-full bg-tedx-red" />
              </span>
              {finalDay ? "Final day · early bird ends in" : "Early bird ends in"}
            </p>
            <p className="font-display text-white text-xl sm:text-2xl font-bold leading-snug">
              Lock in {early?.price} before the price goes up.
            </p>
            <p className="text-white/55 text-sm">
              Ends {formatDeadline(earlyBirdEndsAt)} (IST){normal ? ` · then ${normal.price}` : ""}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              {saving > 0 && (
                <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-tedx-red/15 border border-tedx-red/35 text-red-100">
                  Save ₹{saving}
                </span>
              )}
              {seatsLeft !== null && (
                <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white">
                  Only {seatsLeft} {seatsLeft === 1 ? "seat" : "seats"} left
                </span>
              )}
              <a
                href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
                  `${eventInfo.name} early bird ends`
                )}&dates=20261207T170000Z/20261207T180000Z&details=${encodeURIComponent(
                  `Early bird tickets end ${formatDeadline(earlyBirdEndsAt)} IST.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="card-glass inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 text-white hover:border-white/25 transition-colors"
              >
                Remind me
              </a>
            </div>
          </div>

          <div className="flex items-start gap-1.5 sm:gap-5 shrink-0" role="timer" aria-live="off">
            {units.map(([label, value, max]) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className="relative w-14 h-14 sm:w-[84px] sm:h-[84px] rounded-full bg-black/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <svg aria-hidden="true" viewBox="0 0 84 84" className="absolute inset-0 w-full h-full -rotate-90">
                    <circle cx="42" cy="42" r="37" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2.5" />
                    <circle
                      cx="42"
                      cy="42"
                      r="37"
                      fill="none"
                      stroke="#EB0028"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray={ringLen}
                      strokeDashoffset={ringLen * (1 - Math.min(value, max) / max)}
                      style={{ transition: "stroke-dashoffset 0.6s ease", filter: "drop-shadow(0 0 4px rgba(235,0,40,0.7))" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-brand text-white text-lg sm:text-[28px] font-extrabold tabular-nums">
                    {String(value).padStart(2, "0")}
                  </div>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/50">{label}</span>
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
  const [earlyStatus, setEarlyStatus] = useState(null);

  useEffect(() => {
    fetch("/api/orders?public=1")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setEarlyStatus(d))
      .catch(() => {});
  }, []);

  // Shown as sold out only once the Early Bird seats are approved.
  // Sold out once the Early Bird seats are approved; closed once the deadline passes.
  const earlySoldOut = Boolean(earlyStatus && earlyStatus.earlyBirdApproved >= earlyStatus.earlyBirdCap);
  const earlyDeadlinePassed = Boolean(earlyBirdEndsAt) && Date.parse(earlyBirdEndsAt) <= Date.now();
  const earlyClosed = earlySoldOut || earlyDeadlinePassed;
  const totalSeatsLeft = earlyStatus ? Math.max(0, earlyStatus.totalCap - earlyStatus.totalTaken) : null;
  const earlySeatsLeft = earlyStatus
    ? Math.min(Math.max(0, earlyStatus.earlyBirdCap - earlyStatus.earlyBirdApproved), totalSeatsLeft)
    : null;
  const activeTier = ticketTiers.find((t) => t.id === activeTierId) || null;
  const registerRef = useRef(null);

  // Bring the registration form into view whenever a tier is picked.
  useEffect(() => {
    if (!activeTierId) return;
    const el = registerRef.current;
    if (!el) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [activeTierId]);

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
            {totalSeatsLeft === null ? "Seats are limited" : totalSeatsLeft === 0 ? "All seats are sold out" : `Only ${totalSeatsLeft} of 100 seats left`}
          </p>
        </Reveal>
      </div>

      {earlySoldOut && (
        <p className="card-glass mb-6 p-4 text-center text-sm font-semibold text-white">
          Early Bird tickets are completely sold out. Normal Entry is still open.
        </p>
      )}

      <EarlyBirdTimer soldOut={earlySoldOut} seatsLeft={earlySeatsLeft} />
      {earlyClosed && <EventCountdown />}

      <Reveal className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ticketTiers.map((tier) => (
          <TierCard
            key={tier.id}
            tier={tier}
            active={tier.id === activeTierId}
            soldOut={tier.id === "early-bird" && earlyClosed}
            soldOutLabel={earlySoldOut ? "sold out" : "closed"}
            onSelect={() => {
              if (tier.id === "early-bird") recordEarlyBirdClick();
              setActiveTierId(tier.id);
            }}
          />
        ))}
      </Reveal>

      {activeTier && (
        <Reveal className="mt-10 scroll-mt-28">
          <div ref={registerRef} className="card-glass p-6 sm:p-8 scroll-mt-28">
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
