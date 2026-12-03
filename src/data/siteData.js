// Central config for TEDxJEC Cheruthuruthy. Swap placeholder names/photos/copy with real
// data as it becomes available — nothing elsewhere in the app should need to change.

import { siteOverrides } from "./overrides.js";

const baseEventInfo = {
  name: "TEDxJEC Cheruthuruthy",
  date: "Wednesday, 16 December 2026",
  time: "10:00 AM – 1:20 PM",
  venue: "BSH",
  tagline: "Ideas worth spreading, right here on campus",
  contactEmail: "tedxjectcr@gmail.com",
  // Placeholder UPI ID for the ticket payment QR — swap for the real one
  // whenever it's ready. Nothing else needs to change; the QR is generated
  // live from this value plus each ticket's price.
  upiId: "tedxjec@upi",
};

// Admin-editable fields (see overrides.js) win over the defaults above.
export const eventInfo = { ...baseEventInfo, ...siteOverrides.eventInfo };

// Placeholder event theme — swap `name`/copy for the real one once decided.
// Alternate placeholder names to consider: "Uncharted", "The Next Frontier", "Convergence".
export const eventTheme = siteOverrides.theme;

export const navLinks = [
  { label: "Theme", href: "#theme" },
  { label: "Speakers", href: "#speakers" },
  { label: "Tickets", href: "#tickets" },
  { label: "Team", href: "#team" },
];

export const socialLinks = siteOverrides.socialLinks;

// Deterministic placeholder contact details — swap for real profile links
// later. Exported so the phone-reveal button and lib/teamContacts.js (the
// server-only file that actually holds numbers) key off the exact same slug
// — see src/components/PhoneReveal.jsx.
export function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function placeholderContact(name) {
  const slug = slugify(name);
  return {
    linkedin: `https://linkedin.com/in/${slug}`,
    whatsapp: "https://wa.me/91XXXXXXXXXX",
    email: `${slug}@tedxjec.org`,
  };
}

// Fills in placeholder linkedin/whatsapp/email, but any of those fields you
// set directly on a person always wins — this can go anywhere in that
// person's object, order doesn't matter.
function withContact(person) {
  return { ...placeholderContact(person.name), ...person };
}

// Shared placeholder for Meet the Team members who haven't been confirmed
// yet. To fill someone in once you have their real info, replace `name`,
// `photo` (a real image URL), and the bio/contact fields directly on their
// entry below — see README.md for the full walkthrough. An empty `photo`
// renders no avatar at all — this data only ever surfaces confirmed people
// with real photos in "Meet the Team"; everyone still `name: "TBD"` shows up
// instead as an aggregate "Open Roles" stub, never as a placeholder card.

// Speakers come from the admin-editable overrides (see overrides.js).
export const speakers = siteOverrides.speakers.map(withContact);

// Early bird deadline, ISO format with the IST offset, e.g. "2026-09-30T23:59:00+05:30".
// Leave empty to hide the countdown.
export const earlyBirdEndsAt = siteOverrides.earlyBirdEndsAt;

const baseTiers = [
  {
    id: "early-bird",
    name: "Early Bird",
    price: "₹600",
    recommended: true,
    perks: ["Full-day entry", "All talk sessions", "Early-bird price locked in"],
  },
  {
    id: "normal",
    name: "Normal Entry",
    price: "₹800",
    recommended: false,
    perks: ["Full-day entry", "All talk sessions", "Access to every speaker"],
  },
];

// Maximum number of Early Bird registrations. Enforced by the orders API.
export const EARLY_BIRD_CAP = 30;

export const ticketTiers = baseTiers.map((tier) => ({
  ...tier,
  price: siteOverrides.tierPrices?.[tier.id] ?? tier.price,
}));

// Tier 1 — overall event leadership. Displayed larger/more prominent than
// the tier 2/3 team blocks below.
//
// Names/photos below are unconfirmed placeholders — the `role` field (what
// each seat is for) is real and should stay as-is. Once a person is
// confirmed, replace their `name`, `photo`, `description`, `longBio`, and
// contact fields directly.
const noContact = { linkedin: "", whatsapp: "", email: "" };

// Leadership and team members are edited in the admin panel (overrides.js).
const rawLeadership = siteOverrides.leadership;

export const leadership = {
  description: rawLeadership.description,
  members: rawLeadership.members.map((m) => ({
    ...noContact,
    ...m,
    longBio: m.description,
    roleDescription: m.description,
  })),
};

// A blank bio falls back to a generated line, so no placeholder text shows.
function withProfile(person, { team, role }) {
  const defaultBio =
    role === "Head"
      ? `${person.name} heads the ${team} team, setting the direction and keeping everyone moving toward it together.`
      : `${person.name} is part of the ${team} team, pitching in on whatever that team needs to get done.`;

  return { ...noContact, ...person, bio: person.bio || defaultBio, role, team };
}

function buildTeam(team) {
  return {
    ...team,
    head: withProfile(team.head, { team: team.name, role: "Head" }),
    coHeads: (team.coHeads || []).map((p) => withProfile(p, { team: team.name, role: "Head" })),
    members: team.members.map((member) => withProfile(member, { team: team.name, role: "Member" })),
  };
}

export const tier2Teams = siteOverrides.teams.filter((t) => t.tier === 2).map(buildTeam);
export const tier3Teams = siteOverrides.teams.filter((t) => t.tier === 3).map(buildTeam);

// Display labels for each tier in the Meet the Team section.
export const tierLabels = {
  tier1: "Leadership",
  tier2: "Core Teams",
  tier3: "Outreach and Production",
};

// "Meet the Team": real, confirmed people only (every entry still named
// "TBD" is excluded, never rendered as a placeholder row) and "Open Roles"
// (every still-unfilled seat, grouped by team + role so three identical open
// "Member" seats on one team collapse into a single stub with a seat count,
// Derived from the leadership/tier2Teams/tier3Teams data above, so a person
// appears in the team list the moment you replace their `name`.
function computeConfirmedMembers() {
  const list = [];
  leadership.members.forEach((person) => {
    if (person.name !== "TBD") list.push({ ...person, team: null });
  });
  [...tier2Teams, ...tier3Teams].forEach((team) => {
    if (team.head.name !== "TBD") list.push(team.head);
    team.members.forEach((member) => {
      if (member.name !== "TBD") list.push(member);
    });
  });
  return list;
}

export const confirmedMembers = computeConfirmedMembers();
