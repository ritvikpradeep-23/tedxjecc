import { useState } from "react";
import { eventInfo } from "../data/siteData";

// Pre-filled email for one registration. Nothing is sent from here: copy the
// text into your own mail app, or open it with "Open in mail app".
function buildDraft(order) {
  const ticketUrl = `${window.location.origin}/ticket/${order.uuid}`;
  const subject = `Your TEDxJEC Cheruthuruthy Ticket — ${order.tier}`;
  const body = [
    `Hi ${order.buyer_name},`,
    "",
    "This is TEDxJEC Cheruthuruthy. Here is your ticket.",
    "",
    `Ticket: ${order.tier}`,
    `Date: ${eventInfo.date}`,
    `Time: ${eventInfo.time}`,
    `Venue: ${eventInfo.venue}`,
    "",
    `Your ticket (QR code): ${ticketUrl}`,
    "",
    "Please show the QR code at the entrance.",
    "",
    "See you there,",
    "TEDxJEC Cheruthuruthy",
  ].join("\n");
  return { subject, body };
}

export default function MailDraft({ order, onClose }) {
  const initial = buildDraft(order);
  const [subject, setSubject] = useState(initial.subject);
  const [body, setBody] = useState(initial.body);
  const [copied, setCopied] = useState("");

  const copy = async (label, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
    } catch {
      setCopied("Copy failed. Select the text and copy it by hand.");
    }
    setTimeout(() => setCopied(""), 2000);
  };

  const mailto = `mailto:${encodeURIComponent(order.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="bg-tedx-charcoal border border-white/15 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-white font-bold text-lg">Mail to {order.buyer_name}</h3>
            <p className="text-white/50 text-sm">{order.email} · {order.tier} · {order.status || "pending"}</p>
          </div>
          <button type="button" onClick={onClose} className="text-white/60 hover:text-white text-sm cursor-pointer">Close</button>
        </div>

        <label className="flex flex-col gap-1 mb-3">
          <span className="text-white/60 text-xs">To</span>
          <input readOnly value={order.email} className="bg-tedx-black border border-white/15 rounded-lg px-3 py-2 text-white text-sm" />
        </label>
        <label className="flex flex-col gap-1 mb-3">
          <span className="text-white/60 text-xs">Subject</span>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} className="bg-tedx-black border border-white/15 rounded-lg px-3 py-2 text-white text-sm" />
        </label>
        <label className="flex flex-col gap-1 mb-4">
          <span className="text-white/60 text-xs">Message</span>
          <textarea rows={12} value={body} onChange={(e) => setBody(e.target.value)} className="bg-tedx-black border border-white/15 rounded-lg px-3 py-2 text-white text-sm" />
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => copy("Subject copied.", subject)} className="text-xs font-semibold text-white border border-white/20 rounded-lg px-3 py-2 cursor-pointer">Copy subject</button>
          <button type="button" onClick={() => copy("Message copied.", body)} className="text-xs font-semibold text-white border border-white/20 rounded-lg px-3 py-2 cursor-pointer">Copy message</button>
          <a href={mailto} className="text-xs font-semibold text-white bg-tedx-red rounded-lg px-3 py-2">Open in mail app</a>
          <a href={`${window.location.origin}/ticket/${order.uuid}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-white/80 underline underline-offset-4 px-2">Open ticket</a>
          {copied && <span className="text-xs text-white/70">{copied}</span>}
        </div>
      </div>
    </div>
  );
}
