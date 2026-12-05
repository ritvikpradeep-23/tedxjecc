import crypto from "node:crypto";

// Thin wrapper over Razorpay's REST API. Keys come from Vercel's environment:
// RAZORPAY_KEY_ID (public, also sent to the browser) and RAZORPAY_KEY_SECRET
// (private, server only). Nothing here runs in the browser.
const API = "https://api.razorpay.com/v1";

export function razorpayConfigured() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export function razorpayKeyId() {
  return process.env.RAZORPAY_KEY_ID || "";
}

function authHeader() {
  const token = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  return `Basic ${token}`;
}

async function call(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { Authorization: authHeader(), "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.error?.description || `Razorpay request failed (${res.status}).`;
    throw new Error(message);
  }
  return data;
}

// Creates a payment order for an exact amount (in paise). Notes carry the
// registration details so the verify step can rebuild the ticket from
// Razorpay's copy, not from anything the browser sends back.
export function createOrder({ amountPaise, receipt, notes }) {
  return call("/orders", {
    method: "POST",
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt, notes }),
  });
}

export function fetchOrder(orderId) {
  return call(`/orders/${encodeURIComponent(orderId)}`);
}

export function fetchPayment(paymentId) {
  return call(`/payments/${encodeURIComponent(paymentId)}`);
}

// Razorpay signs "order_id|payment_id" with the key secret. A matching HMAC
// proves the payment came from Razorpay and was not made up in the browser.
export function signatureValid({ orderId, paymentId, signature }) {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature || ""));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
