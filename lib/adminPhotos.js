import { isAuthenticated } from "./auth.js";

const FOLDERS = new Set(["speakers", "team"]);
const MAX_DATA_URL_LENGTH = 1_500_000; // about 1 MB of JPEG after base64

function slug(name) {
  return String(name || "photo")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "photo";
}

// Commits one JPEG to public/<folder>/ so it ships with the next deploy.
async function commitPhoto(path, base64) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  if (!token || !repo) throw new Error("GITHUB_TOKEN or GITHUB_REPO is not configured on the server.");

  const url = `https://api.github.com/repos/${repo}/contents/${path}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "tedx-admin",
    "Content-Type": "application/json",
  };
  const write = await fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify({ message: `Add photo ${path}`, content: base64, branch: "main" }),
  });
  if (!write.ok) throw new Error(`Could not save the photo (${write.status}).`);
}

export default async function handler(req, res) {
  if (!isAuthenticated(req)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { folder, name, dataUrl } = req.body || {};
  if (!FOLDERS.has(folder)) {
    res.status(400).json({ error: "Photo folder must be speakers or team." });
    return;
  }
  const prefix = "data:image/jpeg;base64,";
  if (typeof dataUrl !== "string" || !dataUrl.startsWith(prefix) || dataUrl.length > MAX_DATA_URL_LENGTH) {
    res.status(400).json({ error: "Upload a JPEG image under about 1 MB." });
    return;
  }

  // Unique file name so browsers and Vercel never serve an old photo from cache.
  const filename = `${slug(name)}-${Date.now().toString(36)}.jpg`;
  try {
    await commitPhoto(`public/${folder}/${filename}`, dataUrl.slice(prefix.length));
    res.status(200).json({ photo: `/${folder}/${filename}`, message: "Photo saved. It appears after the next deploy." });
  } catch (err) {
    console.error("Photo upload failed:", err);
    res.status(500).json({ error: err.message || "Could not save the photo." });
  }
}
