import fs from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import { qrDataUrl } from "./qr.js";
import { eventInfo } from "../src/data/siteData.js";

// The server has no system fonts, so the ticket text would render blank.
// Bundled DejaVu Sans is loaded explicitly (see assets/fonts/).
const FONT_FILES = [
  fs.readFileSync(new URL("../assets/fonts/DejaVuSans.ttf", import.meta.url)),
  fs.readFileSync(new URL("../assets/fonts/DejaVuSans-Bold.ttf", import.meta.url)),
];

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Draws the ticket as a PNG so buyers can save it to their phone. Built from
// the same fields as the email, with the QR code embedded.
export async function ticketPng({ uuid, buyerName, tier, shortId }) {
  const qr = await qrDataUrl(uuid);
  const W = 600;
  const H = 900;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#0d0d0d"/>
  <rect x="30" y="30" width="${W - 60}" height="${H - 60}" rx="24" fill="#1a1a1a" stroke="#e62b1e" stroke-width="4"/>
  <text x="${W / 2}" y="100" text-anchor="middle" font-family="sans-serif" font-size="40" font-weight="700" fill="#ffffff">TEDx JEC Cheruthuruthy</text>
  <text x="${W / 2}" y="140" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#ffffff" fill-opacity="0.7">2026 · Admit One</text>
  <text x="60" y="210" font-family="sans-serif" font-size="20" font-weight="700" fill="#e62b1e" letter-spacing="2">ADMIT ONE</text>
  <text x="60" y="260" font-family="sans-serif" font-size="40" font-weight="800" fill="#ffffff">${esc(buyerName)}</text>
  <text x="60" y="300" font-family="sans-serif" font-size="22" fill="#ffffff" fill-opacity="0.7">${esc(tier)} Ticket</text>
  <line x1="60" y1="330" x2="${W - 60}" y2="330" stroke="#ffffff" stroke-opacity="0.2" stroke-width="2"/>
  <text x="60" y="375" font-family="sans-serif" font-size="22" font-weight="700" fill="#ffffff">${esc(eventInfo.date)}</text>
  <text x="60" y="410" font-family="sans-serif" font-size="20" fill="#ffffff" fill-opacity="0.7">${esc(eventInfo.time)}</text>
  <text x="60" y="440" font-family="sans-serif" font-size="20" fill="#ffffff" fill-opacity="0.7">${esc(eventInfo.venue)}</text>
  <line x1="60" y1="480" x2="${W - 60}" y2="480" stroke="#e62b1e" stroke-width="3" stroke-dasharray="10 8"/>
  <rect x="${W / 2 - 165}" y="495" width="330" height="330" rx="12" fill="#ffffff"/>
  <image x="${W / 2 - 150}" y="510" width="300" height="300" href="${qr}"/>
  <text x="${W / 2}" y="850" text-anchor="middle" font-family="sans-serif" font-size="20" letter-spacing="3" fill="#ffffff">#${esc(shortId)}</text>
</svg>`;
  const png = new Resvg(svg, {
    fitTo: { mode: "width", value: W },
    font: { fontFiles: FONT_FILES, loadSystemFonts: false, defaultFontFamily: "DejaVu Sans" },
  })
    .render()
    .asPng();
  return Buffer.from(png);
}
