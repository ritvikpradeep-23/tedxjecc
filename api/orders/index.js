import crypto from "node:crypto";
import { getDb } from "../../lib/db.js";
import { isAuthenticated } from "../../lib/auth.js";
import { uploadPaymentScreenshot, ScreenshotTooLargeError } from "../../lib/screenshotStorage.js";
import { ticketTiers, EARLY_BIRD_CAP } from "../../src/data/siteData.js";

export default async function handler(req, res) {
  try {
    const db = await getDb();

    if (req.method === "POST") {
      const { buyerName, email, tier, price, screenshotBase64, transactionRef } = req.body || {};
      if (!buyerName || !email || !tier || !price || !screenshotBase64) {
        res.status(400).json({ error: "Missing required fields." });
        return;
      }

      // Never trust the client's price: the tier and its price must match the
      // site's own tier list, or the order is rejected.
      const knownTier = ticketTiers.find((t) => t.name === tier);
      if (!knownTier || knownTier.price !== price) {
        res.status(400).json({ error: "Invalid ticket tier or price." });
        return;
      }

      // Early Bird is capped; rejected orders free their seat again.
      if (knownTier.id === "early-bird") {
        const count = await db.execute({
          sql: "SELECT COUNT(*) AS n FROM ticket_orders WHERE tier = ? AND status != rejected",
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
          (buyer_name, email, tier, price, uuid, status, payment_screenshot_url, transaction_ref)
          VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)`,
        args: [buyerName, email, tier, price, uuid, screenshotUrl, transactionRef || null],
      });
      res.status(201).json({ ok: true });
      return;
    }

    if (req.method === "GET") {
      if (!isAuthenticated(req)) {
        res.status(401).json({ error: "Unauthorized" });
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
