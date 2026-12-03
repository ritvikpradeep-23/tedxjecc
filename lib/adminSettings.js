import { isAuthenticated } from "./auth.js";
import { siteOverrides } from "../src/data/overrides.js";

const FILE_PATH = "src/data/overrides.js";
const PRICE_PATTERN = /^₹\d{1,6}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : null;
}

const SPEAKER_FIELDS = [
  ["name", 100],
  ["photo", 200],
  ["bio", 80],
  ["talkTitle", 160],
  ["talkDescription", 1200],
  ["longBio", 1200],
];

function validateSpeakers(list) {
  if (!Array.isArray(list)) return { error: "Speakers must be a list." };
  if (list.length > 60) return { error: "Keep the speaker list to 60 or fewer." };
  const out = [];
  for (const item of list) {
    const speaker = {};
    for (const [key, max] of SPEAKER_FIELDS) speaker[key] = clean(item?.[key] ?? "", max) ?? "";
    if (!speaker.name) return { error: "Every speaker needs a name." };
    if (speaker.photo && !/^\/speakers\/[\w.-]+\.(jpg|jpeg|png|webp)$/i.test(speaker.photo)) {
      return { error: `Photo for ${speaker.name} must be a path like /speakers/name.jpg.` };
    }
    out.push(speaker);
  }
  return { value: out };
}

// Returns { value } with a normalised settings object, or { error }.
function validate(input) {
  if (!input || typeof input !== "object") return { error: "Invalid settings." };
  const info = input.eventInfo || {};

  const date = clean(info.date, 120);
  const time = clean(info.time, 60);
  const venue = clean(info.venue, 120);
  const contactEmail = clean(info.contactEmail, 120);
  const upiId = clean(info.upiId, 100);
  if (!date || !time || !venue) return { error: "Date, time and venue are required." };
  if (!contactEmail || !EMAIL_PATTERN.test(contactEmail)) return { error: "Enter a valid contact email." };
  if (!upiId || /\s/.test(upiId)) return { error: "Enter a UPI ID with no spaces." };

  const deadline = clean(input.earlyBirdEndsAt ?? "", 40);
  if (deadline !== "" && Number.isNaN(Date.parse(deadline))) {
    return { error: "Early-bird deadline must be a valid date, or left empty." };
  }

  const prices = input.tierPrices || {};
  const earlyBird = clean(prices["early-bird"], 12);
  const normal = clean(prices.normal, 12);
  if (!PRICE_PATTERN.test(earlyBird || "") || !PRICE_PATTERN.test(normal || "")) {
    return { error: "Prices must look like ₹600." };
  }

  const speakers = validateSpeakers(input.speakers);
  if (speakers.error) return speakers;

  return {
    value: {
      eventInfo: { date, time, venue, contactEmail, upiId },
      earlyBirdEndsAt: deadline,
      tierPrices: { "early-bird": earlyBird, normal },
      speakers: speakers.value,
    },
  };
}

function renderFile(settings) {
  const s = settings;
  const speakersJson = JSON.stringify(s.speakers, null, 2).split("\n").join("\n  ");
  return `// Editable event settings. The admin panel rewrites this file on save and
// commits it to GitHub, which triggers a Vercel redeploy. Keep this file in the
// same shape; the admin API checks the values before writing.
export const siteOverrides = {
  eventInfo: {
    date: ${JSON.stringify(s.eventInfo.date)},
    time: ${JSON.stringify(s.eventInfo.time)},
    venue: ${JSON.stringify(s.eventInfo.venue)},
    contactEmail: ${JSON.stringify(s.eventInfo.contactEmail)},
    upiId: ${JSON.stringify(s.eventInfo.upiId)},
  },
  // ISO format with the IST offset. Empty string hides the countdown.
  earlyBirdEndsAt: ${JSON.stringify(s.earlyBirdEndsAt)},
  // Speakers shown in the Speakers section, in order. Edit in the admin panel.
  speakers: ${speakersJson},
  // Price per tier id, e.g. "₹600". Must match the format the API accepts.
  tierPrices: {
    "early-bird": ${JSON.stringify(s.tierPrices["early-bird"])},
    normal: ${JSON.stringify(s.tierPrices.normal)},
  },
};
`;
}

async function commitToGitHub(content) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO; // "owner/name"
  if (!token || !repo) throw new Error("GITHUB_TOKEN or GITHUB_REPO is not configured on the server.");

  const url = `https://api.github.com/repos/${repo}/contents/${FILE_PATH}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "tedx-admin",
    "Content-Type": "application/json",
  };

  const current = await fetch(`${url}?ref=main`, { headers });
  if (!current.ok) throw new Error(`Could not read current settings (${current.status}).`);
  const { sha } = await current.json();

  const write = await fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      message: "Update event settings from admin panel",
      content: Buffer.from(content, "utf8").toString("base64"),
      sha,
      branch: "main",
    }),
  });
  if (!write.ok) throw new Error(`Could not save settings (${write.status}).`);
}

export default async function handler(req, res) {
  if (!isAuthenticated(req)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (req.method === "GET") {
    res.status(200).json({ settings: siteOverrides });
    return;
  }

  if (req.method === "PUT") {
    const result = validate(req.body);
    if (result.error) {
      res.status(400).json({ error: result.error });
      return;
    }
    try {
      await commitToGitHub(renderFile(result.value));
      res.status(200).json({ ok: true, message: "Saved. The site will update in a minute or two." });
    } catch (err) {
      console.error("Settings save failed:", err);
      res.status(500).json({ error: err.message || "Could not save settings." });
    }
    return;
  }

  res.status(405).json({ error: "Method not allowed" });
}
