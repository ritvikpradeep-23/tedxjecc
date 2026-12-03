import PhotoInput from "./PhotoInput.jsx";

const inputClass =
  "w-full bg-tedx-black border border-white/15 text-white placeholder-white/30 text-sm rounded-lg px-3 py-2";

function Field({ label, value, onChange, multiline = false, className = "" }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-white/60 text-xs">{label}</span>
      {multiline ? (
        <textarea rows={3} value={value || ""} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      ) : (
        <input type="text" value={value || ""} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      )}
    </label>
  );
}

function Section({ title, action, children }) {
  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white text-xs font-bold uppercase tracking-wide">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

function AddButton({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-xs font-semibold text-white border border-white/20 rounded-lg px-3 py-1.5 cursor-pointer"
    >
      {children}
    </button>
  );
}

function RemoveButton({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="text-xs text-red-300 border border-red-300/30 rounded px-2 py-1 cursor-pointer">
      Remove
    </button>
  );
}

// Replace one item of a list immutably.
function replaceAt(list, index, next) {
  return list.map((item, i) => (i === index ? next : item));
}

// Editor for one person: name, photo path and bio.
function PersonFields({ person, onChange, showRole = false, showDescription = false }) {
  const set = (key) => (value) => onChange({ ...person, [key]: value });
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <Field label="Name" value={person.name} onChange={set("name")} />
      <div className="sm:col-span-2">
        <Field label="Photo path, e.g. /team/name.jpg (optional)" value={person.photo} onChange={set("photo")} />
        <div className="mt-2">
          <PhotoInput folder="team" name={person.name} onUploaded={set("photo")} />
        </div>
      </div>
      {showRole && <Field label="Role" value={person.role} onChange={set("role")} />}
      <Field label="Bio (leave empty for the generated line)" value={person.bio} onChange={set("bio")} className={showRole ? "" : ""} />
      {showDescription && <Field label="Description" value={person.description} onChange={set("description")} multiline className="sm:col-span-2" />}
    </div>
  );
}

// A list of people with add / remove.
function PeopleList({ people, onChange, addLabel, emptyPerson, showRole = false, showDescription = false }) {
  return (
    <div className="flex flex-col gap-3">
      {people.map((person, index) => (
        <div key={index} className="border border-white/10 rounded-lg p-3 bg-tedx-black">
          <div className="flex justify-end mb-2">
            <RemoveButton onClick={() => onChange(people.filter((_, i) => i !== index))} />
          </div>
          <PersonFields
            person={person}
            showRole={showRole}
            showDescription={showDescription}
            onChange={(next) => onChange(replaceAt(people, index, next))}
          />
        </div>
      ))}
      <div>
        <AddButton onClick={() => onChange([...people, { ...emptyPerson }])}>{addLabel}</AddButton>
      </div>
    </div>
  );
}

export function ThemeEditor({ theme, tagline, onThemeChange, onTaglineChange }) {
  const set = (key) => (value) => onThemeChange({ ...theme, [key]: value });
  return (
    <Section title="Theme and tagline">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Theme name" value={theme.name} onChange={set("name")} />
        <Field label="Footer tagline" value={tagline} onChange={onTaglineChange} />
        <Field label="One-line summary (hero)" value={theme.oneLiner} onChange={set("oneLiner")} className="sm:col-span-2" />
        <Field label="Full theme description" value={theme.description} onChange={set("description")} multiline className="sm:col-span-2" />
        <Field
          label="Disciplines, comma separated"
          value={(theme.disciplines || []).join(", ")}
          onChange={(v) => onThemeChange({ ...theme, disciplines: v.split(",").map((d) => d.trim()).filter(Boolean) })}
          className="sm:col-span-2"
        />
      </div>
    </Section>
  );
}

export function SocialEditor({ links, onChange }) {
  return (
    <Section
      title="Social links"
      action={<AddButton onClick={() => onChange([...links, { label: "", href: "https://" }])}>+ Add link</AddButton>}
    >
      <div className="flex flex-col gap-3">
        {links.map((link, index) => (
          <div key={index} className="grid grid-cols-1 sm:grid-cols-[1fr_2fr_auto] gap-3 items-end">
            <Field label="Label" value={link.label} onChange={(v) => onChange(replaceAt(links, index, { ...link, label: v }))} />
            <Field label="URL (https://…)" value={link.href} onChange={(v) => onChange(replaceAt(links, index, { ...link, href: v }))} />
            <RemoveButton onClick={() => onChange(links.filter((_, i) => i !== index))} />
          </div>
        ))}
      </div>
    </Section>
  );
}

export function LeadershipEditor({ leadership, onChange }) {
  return (
    <Section title="Leadership">
      <div className="mb-4">
        <Field
          label="Leadership description"
          value={leadership.description}
          onChange={(v) => onChange({ ...leadership, description: v })}
          multiline
        />
      </div>
      <PeopleList
        people={leadership.members}
        onChange={(members) => onChange({ ...leadership, members })}
        addLabel="+ Add leader"
        emptyPerson={{ name: "", photo: "", role: "", description: "" }}
        showRole
        showDescription
      />
    </Section>
  );
}

const EMPTY_TEAM = {
  id: "",
  tier: 3,
  name: "",
  description: "",
  headDescription: "",
  memberDescription: "",
  head: { name: "", photo: "", bio: "" },
  coHeads: [],
  members: [],
};

export function TeamsEditor({ teams, onChange }) {
  const setTeam = (index, next) => onChange(replaceAt(teams, index, next));
  return (
    <Section title="Teams" action={<AddButton onClick={() => onChange([...teams, { ...EMPTY_TEAM }])}>+ Add team</AddButton>}>
      <div className="flex flex-col gap-6">
        {teams.map((team, index) => (
          <div key={index} className="border border-white/10 rounded-lg p-4 bg-tedx-charcoal">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/50 text-xs">Team {index + 1}</span>
              <RemoveButton onClick={() => onChange(teams.filter((_, i) => i !== index))} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Team name" value={team.name} onChange={(v) => setTeam(index, { ...team, name: v })} />
              <label className="flex flex-col gap-1.5">
                <span className="text-white/60 text-xs">Section</span>
                <select
                  value={team.tier}
                  onChange={(e) => setTeam(index, { ...team, tier: Number(e.target.value) })}
                  className={inputClass}
                >
                  <option value={2}>Core Teams</option>
                  <option value={3}>Outreach and Production</option>
                </select>
              </label>
              <Field label="Team description" value={team.description} onChange={(v) => setTeam(index, { ...team, description: v })} multiline className="sm:col-span-2" />
              <Field label="Head's role description" value={team.headDescription} onChange={(v) => setTeam(index, { ...team, headDescription: v })} multiline className="sm:col-span-2" />
              <Field label="Member role description" value={team.memberDescription} onChange={(v) => setTeam(index, { ...team, memberDescription: v })} multiline className="sm:col-span-2" />
            </div>

            <h4 className="text-white/60 text-xs font-bold uppercase tracking-wide mt-5 mb-2">Head</h4>
            <PersonFields person={team.head} onChange={(head) => setTeam(index, { ...team, head })} />

            <h4 className="text-white/60 text-xs font-bold uppercase tracking-wide mt-5 mb-2">Co-heads</h4>
            <PeopleList
              people={team.coHeads}
              onChange={(coHeads) => setTeam(index, { ...team, coHeads })}
              addLabel="+ Add co-head"
              emptyPerson={{ name: "", photo: "", bio: "" }}
            />

            <h4 className="text-white/60 text-xs font-bold uppercase tracking-wide mt-5 mb-2">Members ({team.members.length})</h4>
            <PeopleList
              people={team.members}
              onChange={(members) => setTeam(index, { ...team, members })}
              addLabel="+ Add member"
              emptyPerson={{ name: "", photo: "", bio: "" }}
            />
          </div>
        ))}
      </div>
    </Section>
  );
}

export function NavEditor({ links, onChange }) {
  return (
    <Section
      title="Navigation links"
      action={<AddButton onClick={() => onChange([...links, { label: "", href: "#" }])}>+ Add link</AddButton>}
    >
      <div className="flex flex-col gap-3">
        {links.map((link, index) => (
          <div key={index} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <Field label="Label" value={link.label} onChange={(v) => onChange(replaceAt(links, index, { ...link, label: v }))} />
            <Field label="Target (#section or https://…)" value={link.href} onChange={(v) => onChange(replaceAt(links, index, { ...link, href: v }))} />
            <RemoveButton onClick={() => onChange(links.filter((_, i) => i !== index))} />
          </div>
        ))}
      </div>
    </Section>
  );
}

// One list of perks per tier. Each perk is a line on the ticket card.
export function PerksEditor({ perks, onChange }) {
  const tiers = [
    { id: "early-bird", label: "Early Bird perks" },
    { id: "normal", label: "Normal Entry perks" },
  ];
  return (
    <Section title="Ticket perks">
      <div className="flex flex-col gap-6">
        {tiers.map((tier) => {
          const list = perks[tier.id] || [];
          const setList = (next) => onChange({ ...perks, [tier.id]: next });
          return (
            <div key={tier.id}>
              <h4 className="text-white/60 text-xs font-bold uppercase tracking-wide mb-2">{tier.label}</h4>
              <div className="flex flex-col gap-2">
                {list.map((perk, index) => (
                  <div key={index} className="flex gap-3 items-center">
                    <input
                      type="text"
                      value={perk}
                      onChange={(e) => setList(replaceAt(list, index, e.target.value))}
                      className={inputClass}
                    />
                    <RemoveButton onClick={() => setList(list.filter((_, i) => i !== index))} />
                  </div>
                ))}
              </div>
              <div className="mt-2">
                <AddButton onClick={() => setList([...list, ""])}>+ Add perk</AddButton>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

export function FooterEditor({ licence, onChange }) {
  return (
    <Section title="Footer licence line">
      <Field label="Licence text" value={licence} onChange={onChange} multiline />
    </Section>
  );
}
