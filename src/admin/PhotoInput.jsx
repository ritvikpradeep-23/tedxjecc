import { useState } from "react";

// Shrinks a picked image to a JPEG no wider or taller than maxSide.
async function toJpegDataUrl(file, maxSide = 800) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("That file is not a readable image."));
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Upload button that stores the photo in the repo and reports its path.
export default function PhotoInput({ folder, name, onUploaded }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setMessage(null);
    try {
      const dataUrl = await toJpegDataUrl(file);
      const res = await fetch("/api/admin/photos", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder, name, dataUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      onUploaded(data.photo);
      setMessage({ type: "success", text: data.message || "Photo saved." });
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Upload failed." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="text-xs font-semibold text-white border border-white/20 rounded-lg px-3 py-1.5 cursor-pointer hover:border-white/40">
        {busy ? "Uploading…" : "Upload photo"}
        <input type="file" accept="image/*" onChange={handleFile} disabled={busy} className="sr-only" />
      </label>
      {message && (
        <span className={`text-xs ${message.type === "error" ? "text-red-300" : "text-white/60"}`}>{message.text}</span>
      )}
    </div>
  );
}
