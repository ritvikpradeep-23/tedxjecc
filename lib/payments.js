import crypto from "node:crypto";
import { ticketTiers, EARLY_BIRD_CAP, TOTAL_SEAT_CAP } from "../src/data/siteData.js";
import { sendTicketEmail } from "./email.js";
import {
  razorpayConfigured,
  razorpayKeyId,
  createOrder,
  fetchOrder,
  fetchPayment,
  signatureValid,
} from "./razorpay.js";

function digitsOf(value) {
  return String(value ?? "").replace(/\D/g, "");
}

// Returns an error message if this tier has no seats left, otherwise null.
async function seatError(db, tier) {
  const totalTaken = await db.execute("SELECT COUNT(*) AS n FROM ticket_orders WHERE status != 'rejected'");
  if (Number(totalTaken.rows[0]?.n || 0) >= TOTAL_SEAT_CAP) return "Tickets are sold out.";
  if (tier.id === "early-bird") {
    const count = await db.execute({
      sql: "SELECT COUNT(*) AS n FROM ticket_orders WHERE tier = ? AND status != 'rejected'",
      args: [tier.name],
    });
    if (Number(count.rows[0]?.n || 0) >= EARLY_BIRD_CAP) {
      return "Early Bird seats are sold out. Please register for Normal Entry.";
    }
  }
  return null;
}

// Step 1: the buyer submits their details. The server prices the ticket from
// its own tier list and asks Razorpay for an order at that exact amount.
export async function createPayment(req, res, db) {
  if (!razorpayConfigured()) {
    res.status(503).json({ error: "Online payment is not set up yet. Please try again later." });
    return;
  }
  const { buyerName, email, phone, tier } = req.body || {};
  const phoneDigits = digitsOf(phone);
  if (!buyerName || !email || !tier) {
    res.status(400).json({ error: "Missing required fields." });
    return;
  }
  if (phoneDigits.length < 10 || phoneDigits.length > 13) {
    res.status(400).json({ error: "Enter a valid phone number." });
    return;
  }
  const knownTier = ticketTiers.find((t) => t.name === tier);
  if (!knownTier) {
    res.status(400).json({ error: "Invalid ticket tier." });
    return;
  }
  const full = await seatError(db, knownTier);
  if (full) {
    res.status(409).json({ error: full });
    return;
  }

  const amountRupees = Number(digitsOf(knownTier.price));
  const order = await createOrder({
    amountPaise: amountRupees * 100,
    receipt: `tedx-${crypto.randomUUID().slice(0, 12)}`,
    notes: {
      buyerName: String(buyerName).slice(0, 100),
      email: String(email).slice(0, 120),
      phone: phoneDigits,
      tier: knownTier.name,
      price: knownTier.price,
    },
  });
  res.status(200).json({
    orderId: order.id,
    keyId: razorpayKeyId(),
    amount: order.amount,
    currency: order.currency,
    name: "TEDxJEC Cheruthuruthy",
    prefill: { name: String(buyerName), email: String(email), contact: phoneDigits },
  });
}

// Step 2: after the buyer pays, Razorpay returns three values. The signature
// proves they are genuine, and the payment is checked with Razorpay before a
// ticket is issued. Nothing the browser says about the amount is trusted.
export async function verifyPayment(req, res, db) {
  if (!razorpayConfigured()) {
    res.status(503).json({ error: "Online payment is not set up yet." });
    return;
  }
  const orderId = String(req.body?.razorpay_order_id || "");
  const paymentId = String(req.body?.razorpay_payment_id || "");
  const signature = String(req.body?.razorpay_signature || "");
  if (!orderId || !paymentId || !signature) {
    res.status(400).json({ error: "Payment could not be verified." });
    return;
  }
  if (!signatureValid({ orderId, paymentId, signature })) {
    res.status(400).json({ error: "Payment could not be verified." });
    return;
  }

  // Already issued (e.g. the page was refreshed after paying): don't double up.
  const existing = await db.execute({
    sql: "SELECT uuid FROM ticket_orders WHERE razorpay_payment_id = ?",
    args: [paymentId],
  });
  if (existing.rows[0]) {
    res.status(200).json({ ok: true, alreadyIssued: true });
    return;
  }

  const [order, payment] = await Promise.all([fetchOrder(orderId), fetchPayment(paymentId)]);
  if (payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== order.amount) {
    res.status(400).json({ error: "Payment is not complete." });
    return;
  }

  const notes = order.notes || {};
  const knownTier = ticketTiers.find((t) => t.name === notes.tier);
  if (!knownTier) {
    res.status(400).json({ error: "Invalid ticket tier." });
    return;
  }
  const full = await seatError(db, knownTier);
  if (full) {
    // Paid but no seat left: the admin needs to refund this one.
    res.status(409).json({ error: `${full} Your payment will be refunded.` });
    return;
  }

  const uuid = crypto.randomUUID();
  await db.execute({
    sql: `INSERT INTO ticket_orders
      (buyer_name, email, phone, tier, price, uuid, status, transaction_ref, razorpay_order_id, razorpay_payment_id)
      VALUES (?, ?, ?, ?, ?, ?, 'approved', ?, ?, ?)`,
    args: [notes.buyerName, notes.email, notes.phone, knownTier.name, knownTier.price, uuid, paymentId, orderId, paymentId],
  });

  const emailResult = await sendTicketEmail({
    uuid,
    buyer_name: notes.buyerName,
    email: notes.email,
    tier: knownTier.name,
    price: knownTier.price,
    checked_in_at: null,
  });
  res.status(200).json({ ok: true, emailSent: emailResult.sent });
}
