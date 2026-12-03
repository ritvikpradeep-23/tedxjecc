import { isAuthenticated } from "./auth.js";
import { siteOverrides } from "../src/data/overrides.js";

const FILE_PATH = "src/data/overrides.js";
const PRICE_PATTERN = /^₹\d{1,6}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHOTO_PATTERN = /^\/(speakers|team)\/[\w.-]+\.(jpg|jpeg|png|webp)$/i;

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : null;
}

// Validates one person (speaker, leader or team member). Empty photo is allowed.
function validatePerson(item, { nameRequired = true, label = "Person" } = {}) {
  const name = clean(item?.name ?? "", 100) ?? "";
  if (nameRequired && !name) return { error: `${label} needs a name.` };
  const photo = clean(item?.photo ?? "", 200) ?? "";
  if (photo && !PHOTO_PATTERN.test(photo)) {
    return { error: `Photo for ${name || label} must be a path like /team/name.jpg or /speakers/name.jpg.` };
  }
  return {
    value: {
      name,
      photo,
      bio: clean(item?.bio ?? "", 300) ?? "",
      talkTitle: clean(item?.talkTitle ?? "", 160) ?? "",
      talkDescription: clean(item?.talkDescription ?? "", 1200) ?? "",
      longBio: clean(item?.longBio ?? "", 1200) ?? "",
    },
  };
}

function validateSpeakers(list) {
  if (!Array.isArray(list)) return { error: "Speakers must be a list." };
  if (list.length > 60) return { error: "Keep the speaker list to 60 or fewer." };
  const out = [];
  for (const item of list) {
    const person = validatePerson(item, { label: "Every speaker" });
    if (person.error) return person;
    const instagram = clean(item?.instagram ?? "", 200) ?? "";
    if (instagram && !/^https:\/\/(www\.)?instagram\.com\//i.test(instagram)) {
      return { error: `Instagram link for ${person.value.name} must start with https://www.instagram.com/.` };
    }
    out.push({ ...person.value, instagram });
  }
  return { value: out };
}

function validateLeadership(input) {
  const members = input?.members;
  if (!Array.isArray(members) || members.length > 10) return { error: "Leadership needs a list of up to 10 people." };
  const out = [];
  for (const item of members) {
    const person = validatePerson(item, { label: "A leader" });
    if (person.error) return person;
    out.push({
      name: person.value.name,
      photo: person.value.photo,
      role: clean(item?.role ?? "", 100) ?? "",
      description: clean(item?.description ?? "", 1200) ?? "",
    });
  }
  return { value: { description: clean(input.description ?? "", 1000) ?? "", members: out } };
}

function validateTeams(list) {
  if (!Array.isArray(list) || list.length > 20) return { error: "Teams must be a list of up to 20." };
  const out = [];
  list.forEach((team, index) => {
    const name = clean(team?.name ?? "", 100);
    if (!name) return;
    out.push({ team, index, name });
  });
  const result = [];
  for (const { team, index, name } of out) {
    const tier = Number(team.tier) === 2 ? 2 : 3;
    const head = validatePerson(team.head, { label: `Head of ${name}` });
    if (head.error) return head;
    const coHeads = [];
    for (const item of Array.isArray(team.coHeads) ? team.coHeads : []) {
      const person = validatePerson(item, { label: `Co-head of ${name}` });
      if (person.error) return person;
      coHeads.push(person.value);
    }
    const members = [];
    for (const item of Array.isArray(team.members) ? team.members : []) {
      const person = validatePerson(item, { label: `A member of ${name}` });
      if (person.error) return person;
      members.push(person.value);
    }
    if (members.length > 80) return { error: `${name} has too many members.` };
    result.push({
      id: clean(team.id ?? "", 60) || `team-${index + 1}`,
      tier,
      name,
      description: clean(team.description ?? "", 800) ?? "",
      headDescription: clean(team.headDescription ?? "", 500) ?? "",
      memberDescription: clean(team.memberDescription ?? "", 500) ?? "",
      head: head.value,
      coHeads,
      members,
    });
  }
  return { value: result };
}

function validateTheme(input) {
  const name = clean(input?.name ?? "", 80);
  if (!name) return { error: "The theme needs a name." };
  const disciplines = Array.isArray(input.disciplines)
    ? input.disciplines.map((d) => clean(String(d), 40)).filter(Boolean).slice(0, 12)
    : [];
  return {
    value: {
      name,
      oneLiner: clean(input.oneLiner ?? "", 200) ?? "",
      description: clean(input.description ?? "", 1500) ?? "",
      disciplines,
    },
  };
}

function validateSocialLinks(list) {
  if (!Array.isArray(list) || list.length > 10) return { error: "Social links must be a list of up to 10." };
  const out = [];
  for (const item of list) {
    const label = clean(item?.label ?? "", 40);
    const href = clean(item?.href ?? "", 300);
    if (!label || !href) continue;
    if (!/^https:\/\//i.test(href)) return { error: `Link for ${label} must start with https://.` };
    out.push({ label, href });
  }
  return { value: out };
}

function validateNav(list) {
  if (!Array.isArray(list) || list.length < 1 || list.length > 8) return { error: "Navigation needs 1 to 8 links." };
  const out = [];
  for (const item of list) {
    const label = clean(item?.label ?? "", 40);
    const href = clean(item?.href ?? "", 200);
    if (!label) return { error: "Every navigation link needs a label." };
    if (!/^(#[\w-]+|https:\/\/)/i.test(href || "")) return { error: `Link for ${label} must be a #section or an https:// address.` };
    out.push({ label, href });
  }
  return { value: out };
}

function validatePerks(list) {
  if (!Array.isArray(list) || list.length > 8) return { error: "Perks must be a list of up to 8 items." };
  return { value: list.map((p) => clean(String(p), 80)).filter(Boolean) };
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
  const tagline = clean(info.tagline ?? "", 160) ?? "";
  const startsAt = clean(info.startsAt ?? "", 40) ?? "";
  if (startsAt && Number.isNaN(Date.parse(startsAt))) return { error: "Event start must be a valid date." };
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
  const leadership = validateLeadership(input.leadership);
  if (leadership.error) return leadership;
  const teams = validateTeams(input.teams);
  if (teams.error) return teams;
  const theme = validateTheme(input.theme);
  if (theme.error) return theme;
  const socialLinks = validateSocialLinks(input.socialLinks);
  if (socialLinks.error) return socialLinks;
  const navLinks = validateNav(input.navLinks);
  if (navLinks.error) return navLinks;
  const earlyPerks = validatePerks(input.tierPerks?.["early-bird"]);
  if (earlyPerks.error) return earlyPerks;
  const normalPerks = validatePerks(input.tierPerks?.normal);
  if (normalPerks.error) return normalPerks;
  const footerLicence = clean(input.footerLicence ?? "", 300) ?? "";

  return {
    value: {
      eventInfo: { date, time, venue, contactEmail, upiId, tagline, startsAt: startsAt || info.startsAt || "2026-12-16T10:00:00+05:30" },
      earlyBirdEndsAt: deadline,
      tierPrices: { "early-bird": earlyBird, normal },
      theme: theme.value,
      socialLinks: socialLinks.value,
      navLinks: navLinks.value,
      tierPerks: { "early-bird": earlyPerks.value, normal: normalPerks.value },
      footerLicence,
      leadership: leadership.value,
      teams: teams.value,
      speakers: speakers.value,
    },
  };
}

function renderFile(settings) {
  return `// Editable site content. The admin panel rewrites this file on save and
// commits it to GitHub, which triggers a Vercel redeploy. Keep this file in the
// same shape; the admin API checks the values before writing.
export const siteOverrides = ${JSON.stringify(settings, null, 2)};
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
      message: "Update site content from admin panel",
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
