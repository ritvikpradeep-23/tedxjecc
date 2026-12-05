import { Resend } from "resend";
import { formatPublicTicket } from "./ticketData.js";
import { gmailConfigured, sendGmail } from "./gmail.js";
import { ticketPng } from "./ticketPng.js";
import { ticketPdf } from "./ticketPdf.js";

// Sent right after a registration, so the buyer knows what happens next.
// Never throws: a failed acknowledgement must not block the registration.
export async function sendAcknowledgement(order) {
  if (!gmailConfigured()) return { sent: false, reason: "not_configured" };
  try {
    const name = String(order.buyer_name || "there").replace(/[<>&"]/g, "");
    await sendGmail({
      to: order.email,
      subject: "Thanks for registering for TEDxJEC Cheruthuruthy",
      text: [
        `Hi ${order.buyer_name || "there"},`,
        "",
        "Thank you for registering for TEDxJEC Cheruthuruthy.",
        "We will confirm your ticket within 24 hours. Once it is approved, we will email your ticket to this address.",
        "",
        "If you have not heard from us after 24 hours, please reply to this email.",
        "",
        "TEDxJEC Cheruthuruthy",
      ].join("\n"),
      html: `<p>Hi ${name},</p><p>Thank you for registering for TEDxJEC Cheruthuruthy.</p><p>We will confirm your ticket within 24 hours. Once it is approved, we will email your ticket to this address.</p><p>If you have not heard from us after 24 hours, please reply to this email.</p><p>TEDxJEC Cheruthuruthy</p>`,
    });
    return { sent: true };
  } catch (err) {
    console.error("Acknowledgement send failed:", err);
    return { sent: false, reason: err.message || "send_failed" };
  }
}

const SITE_URL =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://tedxjeccheruthuruthy.vercel.app");

// Same movie-ticket layout/content/colors as the web ticket page
// (src/ticket/TicketView.jsx), but deliberately simpler CSS: a plain dashed
// border instead of the notch-cutout trick, no flexbox/grid. Email clients
// (Outlook especially) can't be trusted with either — keep this template
// block-and-inline-style only. Don't "fix" it to match the web version.
function buildTicketEmailHtml(ticket) {
  const { event } = ticket;
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px 16px;background:#0d0d0d;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:380px;margin:0 auto;">
      <div style="text-align:center;margin-bottom:20px;">
        <span style="font-size:22px;font-weight:800;color:#ffffff;white-space:nowrap;">TED<span style="color:#e62b1e;">x</span> <span style="font-weight:300;">JEC Cheruthuruthy</span></span>
        <div style="color:#ffffff;opacity:0.65;font-size:13px;margin-top:4px;">${event.themeName}</div>
      </div>

      <p style="color:#ffffff;opacity:0.85;font-size:14px;line-height:1.5;margin:0 0 16px;">Hi ${ticket.buyerName}, this is TEDxJEC Cheruthuruthy. Here is your ticket for the event. Please show the QR code at the entrance.</p>

      <div style="background:#1a1a1a;border:2px solid #e62b1e;border-radius:12px;overflow:hidden;">
        <div style="padding:24px 20px;">
          <div style="color:#e62b1e;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">Admit One</div>
          <div style="color:#ffffff;font-size:20px;font-weight:800;margin-top:6px;">${ticket.buyerName}</div>
          <div style="color:#ffffff;opacity:0.6;font-size:13px;margin-top:2px;">${ticket.tier} Ticket</div>

          <div style="margin-top:18px;border-top:1px solid rgba(255,255,255,0.15);padding-top:14px;">
            <div style="color:#ffffff;font-size:14px;"><strong>${event.date}</strong></div>
            <div style="color:#ffffff;opacity:0.7;font-size:13px;margin-top:2px;">${event.time}</div>
            <div style="color:#ffffff;opacity:0.7;font-size:13px;margin-top:2px;">${event.venue}</div>
          </div>
        </div>

        <div style="border-top:2px dashed #e62b1e;"></div>

        <div style="padding:18px 20px;text-align:center;background:#0d0d0d;">
          <img src="${SITE_URL}/api/tickets/${ticket.uuid}/qr" width="140" height="140" alt="Ticket QR code" style="display:block;margin:0 auto;border:4px solid #ffffff;border-radius:8px;" />
          <div style="color:#ffffff;font-size:11px;letter-spacing:2px;margin-top:10px;">#${ticket.shortId}</div>
          <div style="color:#e62b1e;font-size:11px;font-weight:700;text-transform:uppercase;margin-top:2px;">${ticket.tier}</div>
        </div>
      </div>

      <div style="text-align:center;margin-top:20px;">
        <a href="${SITE_URL}/ticket/${ticket.uuid}" style="color:#e62b1e;font-size:13px;text-decoration:underline;">View your ticket online</a>
      </div>
      <p style="color:#ffffff;opacity:0.4;font-size:11px;text-align:center;margin-top:16px;">
        Show this QR code at check-in. This ticket is valid for one entry.
      </p>
    </div>
  </body>
</html>`;
}

// Never throws — email failure shouldn't block an approval action, which
// has already committed the DB state change by the time this runs. Callers
// surface the boolean so the admin UI can flag "approved, but email failed."
export async function sendTicketEmail(order) {
  // Preferred: send from the Gmail account with the ticket attached as a PNG,
  // so buyers can save it. Falls back to Resend below if Gmail is not set up.
  if (gmailConfigured()) {
    try {
      const ticket = await formatPublicTicket(order);
      const details = { uuid: ticket.uuid, buyerName: ticket.buyerName, tier: ticket.tier, shortId: ticket.shortId };
      const [png, pdf] = await Promise.all([ticketPng(details), ticketPdf(details)]);
      await sendGmail({
        to: order.email,
        subject: `Your TEDxJEC Cheruthuruthy Ticket — ${order.tier}`,
        html: buildTicketEmailHtml(ticket),
        attachments: [
          { filename: `TEDx-ticket-${ticket.shortId}.png`, content: png, contentType: "image/png" },
          { filename: `TEDx-ticket-${ticket.shortId}.pdf`, content: pdf, contentType: "application/pdf" },
        ],
      });
      return { sent: true };
    } catch (err) {
      console.error("Gmail ticket send failed:", err);
      return { sent: false, reason: err.message || "send_failed" };
    }
  }

  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY not set — skipping ticket email send.");
    return { sent: false, reason: "not_configured" };
  }

  try {
    const ticket = await formatPublicTicket(order);
    const html = buildTicketEmailHtml(ticket);

    // Only `html` is passed below (no `text` field) — Resend sends this as
    // a proper HTML email, not plain text. Logged here so the exact
    // outgoing markup (and the QR <img> src) is visible in Vercel's
    // function logs for debugging.
    console.log(`Sending ticket email to ${order.email} for ticket ${ticket.uuid}:\n${html}`);

    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: "TEDxJEC Cheruthuruthy <onboarding@resend.dev>",
      to: order.email,
      subject: `Your TEDxJEC Cheruthuruthy Ticket — ${order.tier}`,
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error("Ticket email send failed:", err);
    return { sent: false, reason: err.message || "send_failed" };
  }
}
