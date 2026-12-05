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

// Issues one ticket for a captured Razorpay payment. Used by both the browser
// verify step and the webhook, so a payment is never turned into two tickets.
// Returns { status, body } for the HTTP response.
async function issueTicket(db, orderId, paymentId) {
  const existing = await db.execute({
    sql: "SELECT uuid FROM ticket_orders WHERE razorpay_payment_id = ?",
    args: [paymentId],
  });
  if (existing.rows[0]) return { status: 200, body: { ok: true, alreadyIssued: true } };

  const [order, payment] = await Promise.all([fetchOrder(orderId), fetchPayment(paymentId)]);
  if (payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== order.amount) {
    return { status: 400, body: { error: "Payment is not complete." } };
  }

  const notes = order.notes || {};
  const knownTier = ticketTiers.find((t) => t.name === notes.tier);
  if (!knownTier) return { status: 400, body: { error: "Invalid ticket tier." } };

  const full = await seatError(db, knownTier);
  if (full) {
    // Paid but no seat left: the admin needs to refund this one.
    return { status: 409, body: { error: `${full} Your payment will be refunded.` } };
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
  return { status: 200, body: { ok: true, emailSent: emailResult.sent } };
}

// Step 2: after the buyer pays, the browser sends Razorpay's three values. The
// signature proves they are genuine; the payment is then checked with Razorpay.
export async function verifyPayment(req, res, db) {
  if (!razorpayConfigured()) {
    res.status(503).json({ error: "Online payment is not set up yet." });
    return;
  }
  const orderId = String(req.body?.razorpay_order_id || "");
  const paymentId = String(req.body?.razorpay_payment_id || "");
  const signature = String(req.body?.razorpay_signature || "");
  if (!orderId || !paymentId || !signature || !signatureValid({ orderId, paymentId, signature })) {
    res.status(400).json({ error: "Payment could not be verified." });
    return;
  }
  const result = await issueTicket(db, orderId, paymentId);
  res.status(result.status).json(result.body);
}

// Razorpay calls this when a payment succeeds, even if the buyer closed the
// page. Razorpay signs the body with the webhook secret set in the dashboard.
export async function handleRazorpayWebhook(req, res, db) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    res.status(503).json({ error: "Webhook is not configured." });
    return;
  }
  const expected = crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(req.body || {}))
    .digest("hex");
  const given = String(req.headers?.["x-razorpay-signature"] || "");
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(400).json({ error: "Signature mismatch." });
    return;
  }

  if (req.body?.event !== "payment.captured") {
    res.status(200).json({ ok: true, ignored: true });
    return;
  }
  const payment = req.body?.payload?.payment?.entity;
  if (!payment?.id || !payment?.order_id) {
    res.status(400).json({ error: "Missing payment details." });
    return;
  }
  const result = await issueTicket(db, payment.order_id, payment.id);
  res.status(result.status).json(result.body);
}
