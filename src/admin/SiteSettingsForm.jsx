import { useEffect, useState } from "react";
import PhotoInput from "./PhotoInput.jsx";
import { ThemeEditor, SocialEditor, LeadershipEditor, TeamsEditor, NavEditor, PerksEditor, FooterEditor } from "./ContentEditors.jsx";

const FIELDS = [
  { key: "date", label: "Event date", group: "eventInfo" },
  { key: "time", label: "Event time", group: "eventInfo" },
  { key: "venue", label: "Venue", group: "eventInfo" },
  { key: "contactEmail", label: "Contact email", group: "eventInfo" },
  { key: "upiId", label: "UPI ID (ticket QR)", group: "eventInfo" },
];

const inputClass =
  "w-full bg-tedx-black border border-white/15 text-white placeholder-white/30 text-sm rounded-lg px-3 py-2";

// Converts a stored ISO deadline into the value a datetime-local input needs
// (IST wall-clock time, no offset).
function toLocalInput(iso) {
  if (!iso) return "";
  const ist = new Date(new Date(iso).getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 16);
}

function fromLocalInput(value) {
  if (!value) return "";
  return `${value}:00+05:30`;
}

const EMPTY_SPEAKER = { name: "", photo: "", bio: "", talkTitle: "", talkDescription: "", longBio: "" };

const SPEAKER_INPUTS = [
  { key: "name", label: "Name" },
  { key: "bio", label: "Role / tagline (shown in red)" },
  { key: "photo", label: "Photo path, e.g. /speakers/name.jpg" },
  { key: "instagram", label: "Instagram link (optional), e.g. https://www.instagram.com/name/" },
  { key: "talkTitle", label: "Talk title (optional)" },
  { key: "talkDescription", label: "Talk description (optional)", multiline: true },
  { key: "longBio", label: "Full bio (optional)", multiline: true },
];

function SpeakerEditor({ speakers, onChange }) {
  const update = (index, key, value) =>
    onChange(speakers.map((s, i) => (i === index ? { ...s, [key]: value } : s)));
  const move = (index, delta) => {
    const next = [...speakers];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const remove = (index) => onChange(speakers.filter((_, i) => i !== index));

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white text-xs font-bold uppercase tracking-wide">Speakers ({speakers.length})</h3>
        <button
          type="button"
          onClick={() => onChange([...speakers, { ...EMPTY_SPEAKER }])}
          className="text-xs font-semibold text-white border border-white/20 rounded-lg px-3 py-1.5 cursor-pointer"
        >
          + Add speaker
        </button>
      </div>
      <div className="flex flex-col gap-4">
        {speakers.map((speaker, index) => (
          <div key={index} className="border border-white/10 rounded-lg p-4 bg-tedx-black">
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/50 text-xs">#{index + 1}</span>
              <div className="flex gap-2">
                <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className="text-xs text-white/70 border border-white/15 rounded px-2 py-1 disabled:opacity-30 cursor-pointer">↑</button>
                <button type="button" onClick={() => move(index, 1)} disabled={index === speakers.length - 1} className="text-xs text-white/70 border border-white/15 rounded px-2 py-1 disabled:opacity-30 cursor-pointer">↓</button>
                <button type="button" onClick={() => remove(index)} className="text-xs text-red-300 border border-red-300/30 rounded px-2 py-1 cursor-pointer">Remove</button>
              </div>
            </div>
            <div className="mb-3">
              <PhotoInput folder="speakers" name={speaker.name} onUploaded={(p) => update(index, "photo", p)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SPEAKER_INPUTS.map((f) => (
                <label key={f.key} className={`flex flex-col gap-1.5 ${f.multiline ? "sm:col-span-2" : ""}`}>
                  <span className="text-white/60 text-xs">{f.label}</span>
                  {f.multiline ? (
                    <textarea
                      rows={3}
                      value={speaker[f.key] || ""}
                      onChange={(e) => update(index, f.key, e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <input
                      type="text"
                      value={speaker[f.key] || ""}
                      onChange={(e) => update(index, f.key, e.target.value)}
                      className={inputClass}
                    />
                  )}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-white/10 p-3">
      <dt className="text-white/50 text-xs">{label}</dt>
      <dd className="text-white font-bold text-lg mt-1">{value}</dd>
    </div>
  );
}

export default function SiteSettingsForm() {
  const [form, setForm] = useState(null);
  const [deadline, setDeadline] = useState("");
  const [countdownOn, setCountdownOn] = useState(true);
  const [stats, setStats] = useState(null);
  const [prices, setPrices] = useState({ "early-bird": "", normal: "" });
  const [speakers, setSpeakers] = useState([]);
  const [theme, setTheme] = useState({ name: "", oneLiner: "", description: "", disciplines: [] });
  const [tagline, setTagline] = useState("");
  const [socialLinks, setSocialLinks] = useState([]);
  const [leadership, setLeadership] = useState({ description: "", members: [] });
  const [teams, setTeams] = useState([]);
  const [navLinks, setNavLinks] = useState([]);
  const [perks, setPerks] = useState({ "early-bird": [], normal: [] });
  const [footerLicence, setFooterLicence] = useState("");

  const loadStats = () => {
    fetch("/api/orders?stats=1", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setStats(d))
      .catch(() => setNotice({ type: "error", text: "Could not load stats." }));
  };
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null); // { type: 'error'|'success', text }

  useEffect(() => {
    fetch("/api/admin/settings", { credentials: "include" })
      .then((r) => r.json())
      .then(({ settings }) => {
        if (!settings) return;
        setForm(settings.eventInfo);
        setDeadline(toLocalInput(settings.earlyBirdEndsAt));
        setCountdownOn(Boolean(settings.earlyBirdEndsAt));
        setPrices(settings.tierPrices);
        setSpeakers(settings.speakers || []);
        setTheme(settings.theme);
        setTagline(settings.eventInfo.tagline || "");
        setSocialLinks(settings.socialLinks || []);
        setLeadership(settings.leadership);
        setTeams(settings.teams || []);
        setNavLinks(settings.navLinks || []);
        setPerks(settings.tierPerks || { "early-bird": [], normal: [] });
        setFooterLicence(settings.footerLicence || "");
      })
      .catch(() => setNotice({ type: "error", text: "Could not load settings." }));
  }, []);

  if (!form) return null;

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventInfo: { ...form, tagline },
          earlyBirdEndsAt: countdownOn ? fromLocalInput(deadline) : "",
          tierPrices: prices,
          speakers,
          theme,
          socialLinks,
          leadership,
          teams,
          navLinks,
          tierPerks: perks,
          footerLicence,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: "error", text: data.error || "Could not save settings." });
      } else {
        setNotice({ type: "success", text: data.message || "Saved." });
      }
    } catch {
      setNotice({ type: "error", text: "Network error. Settings were not saved." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mb-16 bg-tedx-charcoal border border-white/10 rounded-lg p-5">
      <h2 className="text-white text-sm font-bold uppercase tracking-wide mb-1">Event settings</h2>
      <p className="text-white/50 text-xs mb-5">
        Saving commits these values to the site. It rebuilds automatically, so changes appear in a minute or two.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FIELDS.map((f) => (
          <label key={f.key} className="flex flex-col gap-1.5">
            <span className="text-white/60 text-xs">{f.label}</span>
            <input
              type="text"
              value={form[f.key] || ""}
              onChange={(e) => setField(f.key, e.target.value)}
              className={inputClass}
            />
          </label>
        ))}

        <label className="flex flex-col gap-1.5">
          <span className="text-white/60 text-xs">Early-bird ends (IST, empty hides countdown)</span>
          <input
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-white/60 text-xs">Early Bird price</span>
          <input
            type="text"
            value={prices["early-bird"]}
            onChange={(e) => setPrices((p) => ({ ...p, "early-bird": e.target.value }))}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-white/60 text-xs">Normal Entry price</span>
          <input
            type="text"
            value={prices.normal}
            onChange={(e) => setPrices((p) => ({ ...p, normal: e.target.value }))}
            className={inputClass}
          />
        </label>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex items-center gap-3 text-white text-sm">
          <input type="checkbox" checked={countdownOn} onChange={(e) => setCountdownOn(e.target.checked)} className="w-4 h-4" />
          Show the early-bird countdown on the site
        </label>
      </div>

      <section className="mt-8 border border-white/10 rounded-lg p-4 bg-tedx-black">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-white text-xs font-bold uppercase tracking-wide">Early Bird stats</h3>
          <button type="button" onClick={loadStats} className="text-xs font-semibold text-white border border-white/20 rounded-lg px-3 py-1.5 cursor-pointer">
            Refresh
          </button>
        </div>
        {stats ? (
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <Stat label="Site visitors" value={stats.visitors} />
            <Stat label="Visitors who clicked Early Bird" value={stats.earlyBirdClickers} />
            <Stat label="Visitors who never clicked it" value={Math.max(0, stats.visitors - stats.earlyBirdClickers)} />
            <Stat label="Clicked, did not register" value={Math.max(0, stats.earlyBirdClickers - stats.earlyBirdRegistered)} />
            <Stat label="Registered" value={stats.earlyBirdRegistered} />
            <Stat label="Approved" value={stats.earlyBirdApproved} />
            <Stat label="Pending approval" value={stats.earlyBirdPending} />
            <Stat label="Rejected" value={stats.earlyBirdRejected} />
            <Stat label="Seats used" value={`${stats.earlyBirdApproved + stats.earlyBirdPending} of ${stats.earlyBirdCap}`} />
          </dl>
        ) : (
          <p className="text-white/50 text-xs">Press Refresh to load the numbers.</p>
        )}
      </section>

      <ThemeEditor theme={theme} tagline={tagline} onThemeChange={setTheme} onTaglineChange={setTagline} />
      <SocialEditor links={socialLinks} onChange={setSocialLinks} />
      <LeadershipEditor leadership={leadership} onChange={setLeadership} />
      <TeamsEditor teams={teams} onChange={setTeams} />
      <NavEditor links={navLinks} onChange={setNavLinks} />
      <PerksEditor perks={perks} onChange={setPerks} />
      <FooterEditor licence={footerLicence} onChange={setFooterLicence} />

      <SpeakerEditor speakers={speakers} onChange={setSpeakers} />

      <div className="sticky bottom-0 z-20 -mx-5 -mb-5 mt-6 px-5 py-4 bg-tedx-charcoal/95 backdrop-blur border-t border-white/10 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="bg-tedx-red text-white text-xs font-semibold uppercase tracking-wide rounded-lg px-4 py-2 disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Saving…" : "Save & publish"}
        </button>
        {notice && (
          <span className={`text-sm ${notice.type === "error" ? "text-red-300" : "text-white/80"}`}>{notice.text}</span>
        )}
      </div>
    </section>
  );
}
