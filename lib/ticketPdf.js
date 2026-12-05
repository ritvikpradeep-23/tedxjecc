import PDFDocument from "pdfkit";
import { qrPngBuffer } from "./qr.js";
import { eventInfo } from "../src/data/siteData.js";

// A printable one-page ticket. Uses PDFKit's built-in Helvetica, so no font
// files are needed on the server.
export async function ticketPdf({ uuid, buyerName, tier, shortId }) {
  const qr = await qrPngBuffer(uuid);
  const W = 420;
  const H = 640;

  const doc = new PDFDocument({ size: [W, H], margin: 0 });
  const chunks = [];
  doc.on("data", (c) => chunks.push(c));
  const done = new Promise((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  doc.rect(0, 0, W, H).fill("#0d0d0d");
  doc.roundedRect(20, 20, W - 40, H - 40, 16).lineWidth(3).stroke("#e62b1e");

  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(22).text("TEDx JEC Cheruthuruthy", 0, 60, { width: W, align: "center" });
  doc.font("Helvetica").fontSize(13).fillColor("#b3b3b3").text("2026 · Admit One", 0, 90, { width: W, align: "center" });

  doc.fillColor("#e62b1e").font("Helvetica-Bold").fontSize(11).text("ADMIT ONE", 40, 130);
  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(24).text(buyerName, 40, 150, { width: W - 80 });
  doc.fillColor("#b3b3b3").font("Helvetica").fontSize(13).text(`${tier} Ticket`, 40, 185);

  doc.moveTo(40, 215).lineTo(W - 40, 215).lineWidth(1).stroke("#444444");
  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(14).text(eventInfo.date, 40, 230);
  doc.fillColor("#b3b3b3").font("Helvetica").fontSize(12).text(eventInfo.time, 40, 252);
  doc.text(eventInfo.venue, 40, 268);

  doc.moveTo(40, 300).lineTo(W - 40, 300).dash(6, { space: 5 }).lineWidth(2).stroke("#e62b1e").undash();
  doc.rect(W / 2 - 110, 320, 220, 220).fill("#ffffff");
  doc.image(qr, W / 2 - 100, 330, { width: 200, height: 200 });

  doc.fillColor("#ffffff").font("Helvetica").fontSize(12).text(`#${shortId}`, 0, 565, { width: W, align: "center" });

  doc.end();
  return done;
}
