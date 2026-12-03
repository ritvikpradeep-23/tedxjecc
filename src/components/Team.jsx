import { useState } from "react";
import { leadership, tier2Teams, tier3Teams } from "../data/siteData";
import SectionHeading from "./SectionHeading";
import Section from "./Section";
import Reveal from "./Reveal";
import ProfileModal from "./ProfileModal";

function Avatar({ photo, name, size = "w-12 h-12" }) {
  return photo ? (
    <img src={photo} alt={name} loading="lazy" className={`${size} rounded-lg object-cover shrink-0`} />
  ) : (
    <div className={`${size} rounded-lg bg-white/5 border border-white/10 shrink-0`} aria-hidden="true" />
  );
}

function Name({ name, className = "" }) {
  const filled = name !== "TBD";
  return (
    <span
      className={`${className} ${
        filled ? "text-white font-semibold" : "text-white/35 italic"
      }`}
    >
      {filled ? name : "To be announced"}
    </span>
  );
}

// A team member row that opens their profile (photo, role, description)
// in the shared ProfileModal when clicked.
function PersonButton({ person, roleLabel, className = "", children }) {
  const [open, setOpen] = useState(false);
  const bio = person.bio || person.longBio || "Profile details to be announced.";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`w-full text-left cursor-pointer transition-colors duration-200 hover:border-tedx-red/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-tedx-red ${className}`}
      >
        {children}
      </button>
      <ProfileModal
        isOpen={open}
        onClose={() => setOpen(false)}
        data={{
          name: person.name,
          photo: person.photo,
          roleLabel,
          bio,
        }}
      />
    </>
  );
}

// Leadership: one row of seats, each with its own role label.
function LeadershipCard() {
  return (
    <Reveal className="rounded-xl border border-white/10 border-t-2 border-t-tedx-red bg-tedx-charcoal p-6 sm:p-8">
      <p className="text-tedx-red text-[11px] font-bold uppercase tracking-[0.2em] mb-5">Leadership</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {leadership.members.map((person, i) => (
          <PersonButton
            key={i}
            person={person}
            roleLabel={person.role}
            className="flex items-center gap-3 rounded-lg bg-tedx-black border border-white/10 p-4"
          >
            <Avatar photo={person.photo} name={person.name} />
            <div className="min-w-0">
              <Name name={person.name} className="block text-sm truncate" />
              <span className="block text-white/50 text-[11px] uppercase tracking-wide mt-0.5">{person.role}</span>
            </div>
          </PersonButton>
        ))}
      </div>
    </Reveal>
  );
}

// One team as a tree: the head sits at the top, members hang off a vertical
// connector line beneath.
function TeamTree({ team }) {
  return (
    <Reveal className="rounded-xl border border-white/10 bg-tedx-charcoal p-6 sm:p-8 flex flex-col">
      <h4 className="heading-md text-white">{team.name}</h4>
      <div className="h-0.5 w-8 bg-tedx-red mt-3 mb-5" />

      <div className="flex flex-col gap-2">
        {[team.head, ...(team.coHeads || [])].map((head, i) => (
          <PersonButton
            key={i}
            person={head}
            roleLabel={`Head · ${team.name}`}
            className="flex items-center gap-3 rounded-lg bg-tedx-black border border-white/10 p-4"
          >
            <Avatar photo={head.photo} name={head.name} />
            <div className="min-w-0">
              <Name name={head.name} className="block text-sm truncate" />
              <span className="block text-tedx-red text-[11px] font-bold uppercase tracking-wide mt-0.5">Head</span>
            </div>
          </PersonButton>
        ))}
      </div>

      {team.members.length > 0 && (
        <div className="ml-5 mt-3 pl-5 border-l border-white/15 flex flex-col gap-2.5">
          {team.members.map((member, i) => (
            <div key={i} className="relative">
              <span className="absolute -left-5 top-1/2 w-5 h-px bg-white/15" aria-hidden="true" />
              <PersonButton
                person={member}
                roleLabel={`Member · ${team.name}`}
                className="flex items-center gap-3 rounded-lg p-2 border border-transparent"
              >
                <Avatar photo={member.photo} name={member.name} size="w-9 h-9" />
                <Name name={member.name} className="text-sm truncate" />
              </PersonButton>
            </div>
          ))}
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

      <div className="flex flex-col gap-6">
        <LeadershipCard />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {teams.map((team) => (
            <TeamTree key={team.id} team={team} />
          ))}
        </div>
      </div>
    </Section>
  );
}
