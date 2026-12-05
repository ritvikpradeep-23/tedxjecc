import nodemailer from "nodemailer";

// Sends mail from the Gmail account in GMAIL_USER, using a Google app password
// (GMAIL_APP_PASSWORD). Returns null when those are not set, so callers can
// fall back to another sender.
let transporter = null;

export function gmailConfigured() {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });
  }
  return transporter;
}

export async function sendGmail({ to, subject, html, text, attachments = [] }) {
  if (!gmailConfigured()) throw new Error("GMAIL_USER or GMAIL_APP_PASSWORD is not set.");
  const info = await getTransporter().sendMail({
    from: `TEDxJEC Cheruthuruthy <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
    text,
    attachments,
  });
  return info;
}

// Test hook: swap in a different transport (e.g. nodemailer's jsonTransport).
export function __setTransporterForTests(t) {
  transporter = t;
}
