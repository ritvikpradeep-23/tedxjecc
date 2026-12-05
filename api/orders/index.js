import crypto from "node:crypto";
import { getDb } from "../../lib/db.js";
import { isAuthenticated } from "../../lib/auth.js";
import { uploadPaymentScreenshot, ScreenshotTooLargeError } from "../../lib/screenshotStorage.js";
import { ticketTiers, EARLY_BIRD_CAP, TOTAL_SEAT_CAP } from "../../src/data/siteData.js";
import { sendTicketEmail } from "../../lib/email.js";
import { createPayment, verifyPayment, handleRazorpayWebhook } from "../../lib/payments.js";

export default async function handler(req, res) {
  try {
    const db = await getDb();

    if (req.method === "POST") {
      // Razorpay's webhook: POST /api/orders?webhook=razorpay (signed by Razorpay).
      if (new URL(req.url, "http://localhost").searchParams.get("webhook") === "razorpay") {
        await handleRazorpayWebhook(req, res, db);
        return;
      }
      const sessionId = typeof req.body?.session === "string" ? req.body.session.slice(0, 64) : null;

      // One row per browser session that loaded the site.
      if (req.body?.intent === "visit") {
        if (sessionId) {
          await db.execute({ sql: "INSERT OR IGNORE INTO site_visits (session_id) VALUES (?)", args: [sessionId] });
        }
        res.status(204).end();
        return;
      }

      // Visitor clicked a tier's register button (no order yet): count it.
      if (req.body?.intent === "click") {
        const tierId = String(req.body.tier || "").slice(0, 40);
        if (tierId) {
          await db.execute({ sql: "INSERT INTO tier_clicks (tier, session_id) VALUES (?, ?)", args: [tierId, sessionId] });
        }
        res.status(204).end();
        return;
      }

      // Online payment (Razorpay): create the payment, then verify it after paying.
      if (req.body?.intent === "create-payment") {
        await createPayment(req, res, db);
        return;
      }
      if (req.body?.intent === "verify-payment") {
        await verifyPayment(req, res, db);
        return;
      }

      const { buyerName, email, phone, tier, price, screenshotBase64, transactionRef } = req.body || {};
      if (!buyerName || !email || !phone || !tier || !price || !screenshotBase64) {
        res.status(400).json({ error: "Missing required fields." });
        return;
      }
      const phoneDigits = String(phone).replace(/\D/g, "");
      if (phoneDigits.length < 10 || phoneDigits.length > 13) {
        res.status(400).json({ error: "Enter a valid phone number." });
        return;
      }

      // Never trust the client's price: the tier and its price must match the
      // site's own tier list, or the order is rejected.
      const knownTier = ticketTiers.find((t) => t.name === tier);
      if (!knownTier || knownTier.price !== price) {
        res.status(400).json({ error: "Invalid ticket tier or price." });
        return;
      }

      // Whole-event cap: all tiers together, rejected orders free their seat.
      const totalTaken = await db.execute("SELECT COUNT(*) AS n FROM ticket_orders WHERE status != 'rejected'");
      if (Number(totalTaken.rows[0]?.n || 0) >= TOTAL_SEAT_CAP) {
        res.status(409).json({ error: "Tickets are sold out." });
        return;
      }

      // Early Bird is capped; rejected orders free their seat again.
      if (knownTier.id === "early-bird") {
        const count = await db.execute({
          sql: "SELECT COUNT(*) AS n FROM ticket_orders WHERE tier = ? AND status != 'rejected'",
          args: [knownTier.name],
        });
        if (Number(count.rows[0]?.n || 0) >= EARLY_BIRD_CAP) {
          res.status(409).json({ error: "Early Bird seats are sold out. Please register for Normal Entry." });
          return;
        }
      }

      const uuid = crypto.randomUUID();

      let screenshotUrl;
      try {
        screenshotUrl = await uploadPaymentScreenshot(screenshotBase64, uuid);
      } catch (err) {
        if (err instanceof ScreenshotTooLargeError) {
          res.status(400).json({ error: err.message });
          return;
        }
        // A real upload failure (not just a missing local-dev token — that
        // case doesn't throw, see screenshotStorage.js) — never accept an
        // order with no payment proof attached.
        console.error("Screenshot upload failed:", err);
        res.status(500).json({ error: "Could not save your payment screenshot. Please try again." });
        return;
      }

      await db.execute({
        sql: `INSERT INTO ticket_orders
          (buyer_name, email, phone, tier, price, uuid, status, payment_screenshot_url, transaction_ref)
          VALUES (?, ?, ?, ?, ?, ?, 'approved', ?, ?)`,
        args: [buyerName, email, phoneDigits, tier, price, uuid, screenshotUrl, transactionRef || null],
      });
      // No manual approval step: the ticket is emailed straight away. A mail
      // failure does not undo the registration; the admin can resend it.
      const emailResult = await sendTicketEmail({
        uuid,
        buyer_name: buyerName,
        email,
        tier,
        price,
        checked_in_at: null,
      });
      res.status(201).json({ ok: true, emailSent: emailResult.sent });
      return;
    }

    // Admin: remove only the test orders created by the admin test-ticket tool.
    if (req.method === "DELETE") {
      if (!isAuthenticated(req)) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }
      const params = new URL(req.url, "http://localhost").searchParams;
      // ?all=1 wipes every registration (used by "Delete all responses").
      if (params.get("all") === "1") {
        const result = await db.execute("DELETE FROM ticket_orders");
        res.status(200).json({ ok: true, deleted: Number(result.rowsAffected || 0) });
        return;
      }
      if (params.get("test") !== "1") {
        res.status(400).json({ error: "Only test orders can be deleted here." });
        return;
      }
      const result = await db.execute("DELETE FROM ticket_orders WHERE is_test = 1");
      res.status(200).json({ ok: true, deleted: Number(result.rowsAffected || 0) });
      return;
    }

    if (req.method === "GET") {
      const params = new URL(req.url, "http://localhost").searchParams;
      // Public: how many Early Bird seats are taken, so the page can show sold out.
      if (params.get("public") === "1") {
        const count = await db.execute("SELECT COUNT(*) AS n FROM ticket_orders WHERE tier = 'Early Bird' AND status != 'rejected'");
        const approved = await db.execute("SELECT COUNT(*) AS n FROM ticket_orders WHERE tier = 'Early Bird' AND status = 'approved'");
        const totalTaken = await db.execute("SELECT COUNT(*) AS n FROM ticket_orders WHERE status != 'rejected'");
        res.status(200).json({
          earlyBirdSold: Number(count.rows[0]?.n || 0),
          earlyBirdApproved: Number(approved.rows[0]?.n || 0),
          earlyBirdCap: EARLY_BIRD_CAP,
          totalTaken: Number(totalTaken.rows[0]?.n || 0),
          totalCap: TOTAL_SEAT_CAP,
        });
        return;
      }

      if (!isAuthenticated(req)) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }
      if (params.get("stats") === "1") {
        const one = async (sql) => Number((await db.execute(sql)).rows[0]?.n || 0);
        res.status(200).json({
          visitors: await one("SELECT COUNT(*) AS n FROM site_visits"),
          earlyBirdClickers: await one("SELECT COUNT(DISTINCT session_id) AS n FROM tier_clicks WHERE tier = 'early-bird' AND session_id IS NOT NULL"),
          earlyBirdClicks: await one("SELECT COUNT(*) AS n FROM tier_clicks WHERE tier = 'early-bird'"),
          earlyBirdRegistered: await one("SELECT COUNT(*) AS n FROM ticket_orders WHERE tier = 'Early Bird'"),
          earlyBirdPending: await one("SELECT COUNT(*) AS n FROM ticket_orders WHERE tier = 'Early Bird' AND status = 'pending'"),
          earlyBirdApproved: await one("SELECT COUNT(*) AS n FROM ticket_orders WHERE tier = 'Early Bird' AND status = 'approved'"),
          earlyBirdRejected: await one("SELECT COUNT(*) AS n FROM ticket_orders WHERE tier = 'Early Bird' AND status = 'rejected'"),
          earlyBirdCap: EARLY_BIRD_CAP,
        });
        return;
      }
      const result = await db.execute("SELECT * FROM ticket_orders ORDER BY created_at DESC");
      res.status(200).json({ orders: result.rows });
      return;
    }

    res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    res.status(400).json({ error: err.message || "Invalid request." });
  }
}
