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
export const eventTheme = {
  name: "Beautiful Friction",
  oneLiner: "Exploring the ideas that push past what we think is possible.",
  description:
    "Beautiful Friction is about the limits we stop noticing after a while — in technology, in society, in ourselves. This year's speakers don't treat those limits as fixed; some will challenge them outright, others will simply follow a question further than most people bother to. Either way, the theme is less a topic than an attitude — curiosity that doesn't stop at the edge of the known.",
  disciplines: ["Technology", "Social Impact", "Science", "Art", "Personal Growth"],
};

export const navLinks = [
  { label: "Theme", href: "#theme" },
  { label: "Speakers", href: "#speakers" },
  { label: "Tickets", href: "#tickets" },
  { label: "Team", href: "#team" },
];

export const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/tedxjec_cheruthuruthy/" },
  { label: "YouTube", href: "https://m.youtube.com/channel/UCEY94smZkN3wKll9uvV9avQ?ra=m" },
];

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
const ANON_BIO = "To be announced";
const anonContact = { linkedin: "", whatsapp: "", email: "" };

const rawFeaturedSpeakers = [
  {
    name: "Lenaa",
    photo: "/speakers/lenaa.jpg",
    bio: "Film",
    talkTitle: "",
    talkDescription: "",
    longBio: "To be announced",
  },
  {
    name: "Sini Raj",
    photo: "/speakers/sini-raj.jpg",
    bio: "AI",
    talkTitle: "",
    talkDescription: "",
    longBio: "To be announced",
  },
  {
    name: "Nikhil Isaac",
    photo: "/speakers/nikhil-isaac.jpg",
    bio: "Finance",
    talkTitle: "",
    talkDescription: "",
    longBio: "To be announced",
  },
  {
    name: "Bashid Basheer",
    photo: "/speakers/bashid-basheer.jpg",
    bio: "Film",
    talkTitle: "",
    talkDescription: "",
    longBio: "To be announced",
  },
  {
    name: "Vysakh",
    photo: "/speakers/vysakh.jpg",
    bio: "Sports",
    talkTitle: "",
    talkDescription: "",
    longBio: "To be announced",
  },
];

const rawOpenCallSpeakers = [
  {
    name: "Akash Akhilesh",
    photo: "/speakers/akash-akhilesh.jpg",
    bio: "Entrepreneur",
    talkTitle: "",
    talkDescription: "",
    longBio: "To be announced",
  },
  {
    name: "Shibin R",
    photo: "/speakers/shibin-r.jpg",
    bio: "Entrepreneur",
    talkTitle: "",
    talkDescription: "",
    longBio: "To be announced",
  },
  {
    name: "Edwin Sajeev",
    photo: "/speakers/edwin-sajeev.jpg",
    bio: "Fitness",
    talkTitle: "",
    talkDescription: "",
    longBio: "To be announced",
  },
  {
    name: "Shabin Samsudheen",
    photo: "/speakers/shabin-samsudheen.jpg",
    bio: "Travel",
    talkTitle: "",
    talkDescription: "",
    longBio: "To be announced",
  },
  {
    name: "Preethi S",
    photo: "/speakers/preethi-s.jpg",
    bio: "Animal Shelter Founder",
    talkTitle: "",
    talkDescription: "",
    longBio: "To be announced",
  },
];

export const featuredSpeakers = rawFeaturedSpeakers.map(withContact);
export const openCallSpeakers = rawOpenCallSpeakers.map(withContact);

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
const rawLeadership = {
  description:
    "This tier holds overall responsibility for the event. They make the final calls and serve as the required liaison between TEDxJEC Cheruthuruthy and the institution, as well as the TEDx program itself.",
  members: [
    {
      name: "Sanvya Sandeep",
      photo: "/team/core-sanvya.jpg",
      role: "Organizer",
      description:
        "Runs point on the big calls — budget sign-off, vendor decisions, what happens if something goes wrong on the day — and represents TEDxJEC Cheruthuruthy to the college administration and the TEDx licensing team.",
      longBio:
        "Runs point on the big calls — budget sign-off, vendor decisions, what happens if something goes wrong on the day — and represents TEDxJEC Cheruthuruthy to the college administration and the TEDx licensing team.",
      roleDescription:
        "Runs point on the big calls — budget sign-off, vendor decisions, what happens if something goes wrong on the day — and represents TEDxJEC Cheruthuruthy to the college administration and the TEDx licensing team.",
      ...anonContact,
    },
    {
      name: "Melvin Raj",
      photo: "/team/faculty-melvin.jpg",
      role: "Faculty Advisor",
      description:
        "The formal link to the institution — signs off on venue bookings and funding, and is the name attached whenever a decision needs faculty authority behind it.",
      longBio:
        "The formal link to the institution — signs off on venue bookings and funding, and is the name attached whenever a decision needs faculty authority behind it.",
      roleDescription:
        "The formal link to the institution — signs off on venue bookings and funding, and is the name attached whenever a decision needs faculty authority behind it.",
      ...anonContact,
    },
    {
      // Second faculty advisor.
      name: "Anto Zacharia",
      photo: "/team/faculty-anto.jpg",
      role: "Faculty Advisor",
      description:
        "The formal link to the institution — signs off on venue bookings and funding, and is the name attached whenever a decision needs faculty authority behind it.",
      longBio:
        "The formal link to the institution — signs off on venue bookings and funding, and is the name attached whenever a decision needs faculty authority behind it.",
      roleDescription:
        "The formal link to the institution — signs off on venue bookings and funding, and is the name attached whenever a decision needs faculty authority behind it.",
      ...anonContact,
    },
  ],
};

export const leadership = {
  ...rawLeadership,
  members: rawLeadership.members.map(withContact),
};

// Generic, data-driven bio for the tier 2/3 team heads/members below — swap
// in real bios once collected. Keeps the source data itself short (name +
// photo). Any `bio`/`linkedin`/`whatsapp`/`email` you set directly on a
// person always wins over the generated ones — can go anywhere in that
// person's object.
function withProfile(person, { team, role }) {
  const defaultBio =
    role === "Head"
      ? `${person.name} heads the ${team} team, setting the direction and keeping everyone moving toward it together.`
      : `${person.name} is part of the ${team} team, pitching in on whatever that team needs to get done.`;

  return {
    bio: defaultBio,
    ...placeholderContact(person.name),
    ...person,
    role,
    team,
  };
}

function buildTeam(team) {
  return {
    ...team,
    head: withProfile(team.head, { team: team.name, role: "Head" }),
    members: team.members.map((member) => withProfile(member, { team: team.name, role: "Member" })),
  };
}

// Names/photos for every head and member below are unconfirmed placeholders
// — team names and descriptions are real and should stay as-is. Once a
// person is confirmed, replace their `name` and `photo` directly (add
// `bio`/`linkedin`/`whatsapp`/`email` too if you have them — they'll
// override the "To be announced" placeholder automatically).
const rawTier2Teams = [
  {
    id: "treasurer-budgeting",
    name: "Treasurer & Budgeting",
    description:
      "This team keeps the budget honest. They handle vendor and sponsor payments day to day, and lead the outreach that brings sponsors on board in the first place.",
    headDescription:
      "Owns the budget end to end — approves spends, chases sponsor payments, and is the one every vendor invoice actually goes through.",
    memberDescription:
      "Tracks incoming and outgoing payments day to day and helps with sponsor outreach — cold emails, follow-ups, keeping the numbers straight.",
    head: { name: "Pallavi V", photo: "/team/core-pallavi.jpg", ...anonContact },
    members: [
      { name: "Naina Nijo", photo: "/team/sponsorship-naina.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Christaphar P N", photo: "/team/sponsorship-christaphar.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Nafia Latheef", photo: "/team/sponsorship-nafia.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Atheena Das C", photo: "/team/sponsorship-atheena.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Neeraja K", photo: "/team/sponsorship-neeraja.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Rosmy Jose C", photo: "/team/sponsorship-rosmy.jpg", bio: ANON_BIO, ...anonContact },
    ],
  },
  {
    id: "logistics-volunteer",
    name: "Logistics & Volunteering",
    description:
      "This committee keeps the day running from both ends: the equipment, supplies, transport and venue setup, and the volunteers who staff the door, registration, seating and hospitality on event day.",
    headDescription:
      "Plans the logistics and the day-of schedule, and leads the volunteer team on the floor, from the door and seating to making sure speakers have what they need.",
    memberDescription:
      "Helps move, set up and pack down equipment and supplies, or works an assigned volunteer station on event day, and does whatever the shift needs in the moment.",
    head: { name: "Akash Aravind", photo: "/team/core-akash.jpg", ...anonContact },
    coHeads: [{ name: "Muhammed Alsabith Abu", photo: "/team/core-alsabith.jpg", ...anonContact }],
    members: [
      { name: "Aravind K", photo: "/team/volunteer-aravind.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Sreenandana M N", photo: "/team/volunteer-sreenandhana.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Veenus C J", photo: "/team/volunteer-veenus.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Laya Anna Aji", photo: "/team/volunteer-laya.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Alna Rose Biju", photo: "/team/volunteer-alna.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Ann Mary p j", photo: "/team/volunteer-annmary.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Fidhal Velsar", photo: "/team/volunteer-fidhal.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Aleesha M B", photo: "/team/volunteer-aleesha.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Manna Mariya Sheffy", photo: "/team/volunteer-mannah.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Gagandas KK", photo: "/team/volunteer-gagandas.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Meenakshi. M", photo: "/team/volunteer-meenakshi.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Pavanya V", photo: "/team/volunteer-pavanya.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Ayisha nouriya P", photo: "/team/volunteer-aysha.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Ajay kumar M A", photo: "/team/volunteer-ajay.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Avinash Rajan", photo: "/team/volunteer-avinash.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Benson B Padua", photo: "/team/volunteer-benson.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Ahiya Thattil Shiji", photo: "/team/volunteer-ahiya.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Rachel M P", photo: "/team/volunteer-rachel.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Ashtami A", photo: "/team/volunteer-ashtami.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Aaniya Reeta", photo: "/team/volunteer-aaniya.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Fayiza Faisal", photo: "/team/volunteer-fayiza.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Ann Mariya Thomas", photo: "/team/volunteer-ann-mariya.jpg", bio: ANON_BIO, ...anonContact },
    ],
  },
];

const rawTier3Teams = [
  {
    id: "outreach",
    name: "Outreach",
    description:
      "This team runs everything that reaches the outside world: outreach and partnerships, photography and video, social media, and the stage, decor and tech that make the event work on the day.",
    headDescription:
      "Leads outreach and sets the direction for the team: speakers, sponsors and partners, the public face of the event, and what gets posted and when.",
    memberDescription:
      "Pitches in wherever the team needs it: reaching out to sponsors and partners, shooting or editing content, running stage, decor or tech on the day.",
    head: { name: "Ritvik Pradeep", photo: "/team/core-rithvik.jpg", ...anonContact },
    members: [
      { name: "Yeldho", photo: "/team/outreach-yeldho.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Vaishag", photo: "/team/outreach-vaishag.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Staffan", photo: "/team/outreach-staffan.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Shehzad", photo: "/team/outreach-shehzad.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Athira", photo: "/team/outreach-athira.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Anas", photo: "/team/outreach-anas.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Alan", photo: "/team/outreach-alan.jpg", bio: ANON_BIO, ...anonContact },
      { name: "Aadyth", photo: "/team/outreach-aadyth.jpg", bio: ANON_BIO, ...anonContact },
    ],
  },
];

export const tier2Teams = rawTier2Teams.map(buildTeam);
export const tier3Teams = rawTier3Teams.map(buildTeam);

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
