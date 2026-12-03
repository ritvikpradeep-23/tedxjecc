import { useState } from "react";
import { leadership, tier2Teams, tier3Teams } from "../data/siteData";
import SectionHeading from "./SectionHeading";
import Section from "./Section";
import Reveal from "./Reveal";
import ProfileModal from "./ProfileModal";

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Avatar({ photo, name, size = "w-10 h-10", text = "text-xs" }) {
  return photo ? (
    <img src={photo} alt={name} loading="lazy" className={`${size} rounded-full object-cover shrink-0 border border-white/10`} />
  ) : (
    <span
      className={`${size} rounded-full shrink-0 flex items-center justify-center bg-gradient-to-br from-[#3a3a3a] to-[#161616] border border-white/10 font-semibold text-white/70 ${text}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

// A person chip that opens their profile (photo, role, description).
function PersonChip({ person, roleLabel, tone = "member" }) {
  const [open, setOpen] = useState(false);
  const bio = person.bio || person.longBio || "Profile details to be announced.";
  const head = tone === "head";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex items-center gap-3 w-full text-left rounded-xl px-3.5 py-3 border transition-colors cursor-pointer ${
          head
            ? "bg-tedx-red/10 border-tedx-red/35 hover:border-tedx-red/70"
            : "bg-black/35 border-white/5 hover:border-white/20"
        }`}
      >
        <Avatar photo={person.photo} name={person.name} size={head ? "w-10 h-10" : "w-8 h-8"} text={head ? "text-sm" : "text-[11px]"} />
        <span className={`${head ? "font-semibold text-white" : "text-white/85"} text-sm truncate`}>{person.name}</span>
      </button>
      <ProfileModal
        isOpen={open}
        onClose={() => setOpen(false)}
        data={{ name: person.name, photo: person.photo, roleLabel, bio }}
      />
    </>
  );
}

function LeadershipPanel() {
  return (
    <Reveal className="card-glass p-2">
      <p className="px-4 pt-4 pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">Leadership</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {leadership.members.map((person, i) => (
          <PersonChip key={i} person={person} roleLabel={person.role} tone={i === 0 ? "head" : "member"} />
        ))}
      </div>
    </Reveal>
  );
}

// One team as an accordion: the row shows the leads and a preview of the
// members; opening it reveals the head and every member as chips.
function TeamAccordion({ team }) {
  const [open, setOpen] = useState(false);
  const heads = [team.head, ...(team.coHeads || [])];
  const preview = team.members.slice(0, 5);
  const more = Math.max(0, team.members.length - preview.length);

  return (
    <Reveal className={`card-glass overflow-hidden transition-colors ${open ? "border-tedx-red/35" : ""}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center gap-5 px-6 py-5 min-h-[76px] text-left cursor-pointer hover:bg-white/[0.03] transition-colors"
      >
        <div className="flex-1 min-w-0">
          <h4 className="font-display text-white text-lg font-bold">{team.name}</h4>
          <p className="text-white/45 text-xs mt-1">
            Led by {heads.map((h) => h.name).join(" & ")} · {heads.length + team.members.length} members
          </p>
        </div>

        <div className="hidden sm:flex items-center">
          {preview.map((m, i) => (
            <span key={i} className="-ml-2 first:ml-0 ring-2 ring-tedx-black rounded-full">
              <Avatar photo={m.photo} name={m.name} size="w-8 h-8" text="text-[10px]" />
            </span>
          ))}
          {more > 0 && (
            <span className="-ml-2 w-8 h-8 rounded-full bg-tedx-charcoal ring-2 ring-tedx-black flex items-center justify-center text-[10px] font-semibold text-white/60">
              +{more}
            </span>
          )}
        </div>

        <span
          className={`w-9 h-9 shrink-0 rounded-full border border-white/15 flex items-center justify-center transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="text-white" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="px-6 pb-6 pt-1 border-t border-white/5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/45 mt-5 mb-3">Head</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {heads.map((h, i) => (
              <PersonChip key={i} person={h} roleLabel={`Head · ${team.name}`} tone="head" />
            ))}
          </div>

          {team.members.length > 0 && (
            <>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/45 mt-6 mb-3">Members</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {team.members.map((m, i) => (
                  <PersonChip key={i} person={m} roleLabel={`Member · ${team.name}`} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </Reveal>
  );
}

export default function Team() {
  const teams = [...tier2Teams, ...tier3Teams];

  return (
    <Section id="team" tone="black" container="wide">
      <SectionHeading
        eyebrow="Behind the Curtain"
        title="The Team"
        subtitle="Everyone behind TEDxJEC Cheruthuruthy, organized across leadership and the core teams."
      />

      <div className="flex flex-col gap-4">
        <LeadershipPanel />
        {teams.map((team) => (
          <TeamAccordion key={team.id} team={team} />
        ))}
      </div>
    </Section>
  );
}
