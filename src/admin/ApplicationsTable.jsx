import { Fragment, useMemo, useState } from "react";

const DETAIL_FIELDS = [
  ["Why they want to join", "why"],
  ["Prior experience", "prior_experience"],
  ["TEDx experience", "tedx_experience"],
  ["Scenario response", "scenario_response"],
  ["Tools experience", "tools_experience"],
  ["Spreadsheet experience", "spreadsheet_experience"],
  ["Social handle", "social_handle"],
  ["Portfolio", "portfolio"],
  ["Reference", "reference_name"],
  ["Reference contact", "reference_contact"],
  ["Availability", "availability"],
  ["Preferred position", "preferred_position"],
];

// Escapes one cell for CSV and quotes it when needed.
function csvCell(value) {
  const text = value == null ? "" : String(value);
  return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

function exportCsv(rows) {
  const headers = ["Name", "Email", "Department", "Team", ...DETAIL_FIELDS.map(([label]) => label), "Submitted", "Shortlisted"];
  const lines = rows.map((a) => [
    a.name, a.email, a.department, a.team,
    ...DETAIL_FIELDS.map(([, key]) => a[key]),
    a.created_at, a.shortlisted ? "yes" : "no",
  ].map(csvCell).join(","));
  const blob = new Blob([[headers.map(csvCell).join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "core-team-applications.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function Th({ label, sortKey, active, dir, onClick }) {
  const isActive = active === sortKey;
  return (
    <th className="px-4 py-3 cursor-pointer select-none whitespace-nowrap" onClick={() => onClick(sortKey)}>
      {label} {isActive ? (dir === "asc" ? "▲" : "▼") : ""}
    </th>
  );
}

function TruncatedCell({ text }) {
  if (!text) return <span className="text-white/30">—</span>;
  return (
    <span className="block max-w-[220px] truncate" title={text}>
      {text}
    </span>
  );
}

export default function ApplicationsTable({ applications, onToggleShortlist, onDelete }) {
  const [teamFilter, setTeamFilter] = useState("All");
  const [sortKey, setSortKey] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");
  const [query, setQuery] = useState("");
  const [shortlistedOnly, setShortlistedOnly] = useState(false);
  const [openId, setOpenId] = useState(null);

  const teams = useMemo(
    () => ["All", ...Array.from(new Set(applications.map((a) => a.team))).sort()],
    [applications]
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = applications
      .filter((a) => teamFilter === "All" || a.team === teamFilter)
      .filter((a) => !shortlistedOnly || Boolean(a.shortlisted))
      .filter((a) => !q || `${a.name} ${a.email} ${a.department || ""} ${a.team || ""}`.toLowerCase().includes(q));
    return [...filtered].sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [applications, teamFilter, sortKey, sortDir, query, shortlistedOnly]);

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const handleDelete = (a) => {
    if (window.confirm("Are you sure you want to delete this response? This cannot be undone.")) {
      onDelete(a.id);
    }
  };

  return (
    <section className="mb-16">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
        <h2 className="text-white text-lg font-bold">Core Team Applications ({applications.length})</h2>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, department"
            className="bg-tedx-black border border-white/15 text-white placeholder-white/30 text-sm rounded-lg px-3 py-2 w-64"
          />
          <label className="flex items-center gap-2 text-white/70 text-sm">
            <input type="checkbox" checked={shortlistedOnly} onChange={(e) => setShortlistedOnly(e.target.checked)} className="w-4 h-4 accent-red-600" />
            Shortlisted only ({applications.filter((a) => a.shortlisted).length})
          </label>
          <button
            type="button"
            onClick={() => exportCsv(rows)}
            disabled={rows.length === 0}
            className="text-xs font-semibold text-white border border-white/20 rounded-lg px-3 py-2 disabled:opacity-30 cursor-pointer"
          >
            Export CSV
          </button>
        <select
          value={teamFilter}
          onChange={(e) => setTeamFilter(e.target.value)}
          className="bg-tedx-charcoal border border-white/15 text-white text-sm rounded-lg px-3 py-2"
        >
          {teams.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        </div>
      </div>

      <div className="overflow-x-auto border border-white/10 rounded-lg">
        <table className="w-full text-sm text-left">
          <thead className="bg-tedx-charcoal text-white/60 uppercase text-xs">
            <tr>
              <Th label="Name" sortKey="name" active={sortKey} dir={sortDir} onClick={toggleSort} />
              <th className="px-4 py-3 whitespace-nowrap">Email</th>
              <th className="px-4 py-3 whitespace-nowrap">Department</th>
              <Th label="Team" sortKey="team" active={sortKey} dir={sortDir} onClick={toggleSort} />
              <th className="px-4 py-3 whitespace-nowrap">Position</th>
              <th className="px-4 py-3 whitespace-nowrap">Availability</th>
              <th className="px-4 py-3">Why</th>
              <th className="px-4 py-3">Prior Experience</th>
              <th className="px-4 py-3">TEDx Experience</th>
              <th className="px-4 py-3">Scenario Response</th>
              <th className="px-4 py-3 whitespace-nowrap">Social Handle</th>
              <th className="px-4 py-3">Tools Experience</th>
              <th className="px-4 py-3">Spreadsheet Experience</th>
              <th className="px-4 py-3 whitespace-nowrap">Portfolio</th>
              <th className="px-4 py-3 whitespace-nowrap">Reference</th>
              <Th label="Submitted" sortKey="created_at" active={sortKey} dir={sortDir} onClick={toggleSort} />
              <th className="px-4 py-3 whitespace-nowrap">Shortlisted</th>
              <th className="px-4 py-3 whitespace-nowrap">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.map((a) => (
              <Fragment key={a.id}>
              <tr className="text-white/80 align-top">
                <td className="px-4 py-3 whitespace-nowrap">{a.name}</td>
                <td className="px-4 py-3 whitespace-nowrap">{a.email}</td>
                <td className="px-4 py-3 whitespace-nowrap">{a.department}</td>
                <td className="px-4 py-3 whitespace-nowrap">{a.team}</td>
                <td className="px-4 py-3 whitespace-nowrap">{a.preferred_position || <span className="text-white/30">—</span>}</td>
                <td className="px-4 py-3 whitespace-nowrap">{a.availability || <span className="text-white/30">—</span>}</td>
                <td className="px-4 py-3"><TruncatedCell text={a.why} /></td>
                <td className="px-4 py-3"><TruncatedCell text={a.prior_experience} /></td>
                <td className="px-4 py-3"><TruncatedCell text={a.tedx_experience} /></td>
                <td className="px-4 py-3"><TruncatedCell text={a.scenario_response} /></td>
                <td className="px-4 py-3 whitespace-nowrap">{a.social_handle || <span className="text-white/30">—</span>}</td>
                <td className="px-4 py-3"><TruncatedCell text={a.tools_experience} /></td>
                <td className="px-4 py-3"><TruncatedCell text={a.spreadsheet_experience} /></td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {a.portfolio ? (
                    <a href={a.portfolio} target="_blank" rel="noopener noreferrer" className="text-tedx-red underline">
                      Link
                    </a>
                  ) : (
                    <span className="text-white/30">—</span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {a.reference_name ? (
                    <span title={a.reference_contact || ""}>{a.reference_name}</span>
                  ) : (
                    <span className="text-white/30">—</span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">{new Date(a.created_at).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={Boolean(a.shortlisted)}
                    onChange={(e) => onToggleShortlist(a.id, e.target.checked)}
                    className="w-4 h-4 accent-red-600 cursor-pointer"
                    aria-label={`Shortlist ${a.name}`}
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setOpenId(openId === a.id ? null : a.id)}
                    aria-expanded={openId === a.id}
                    className="text-white/70 hover:text-white text-xs font-semibold uppercase tracking-wide cursor-pointer mb-2 block"
                  >
                    {openId === a.id ? "Hide" : "View"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(a)}
                    className="text-red-400 hover:text-red-300 text-xs font-semibold uppercase tracking-wide cursor-pointer"
                    aria-label={`Delete application from ${a.name}`}
                  >
                    Delete
                  </button>
                </td>
              </tr>
              {openId === a.id && (
                <tr className="bg-tedx-black">
                  <td colSpan={18} className="px-6 py-5">
                    <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                      {DETAIL_FIELDS.map(([label, key]) => (
                        <div key={key}>
                          <dt className="text-white/45 text-xs font-bold uppercase tracking-wide">{label}</dt>
                          <dd className="text-white/85 whitespace-pre-wrap mt-1">{a[key] || "—"}</dd>
                        </div>
                      ))}
                    </dl>
                  </td>
                </tr>
              )}
              </Fragment>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={18} className="px-4 py-6 text-center text-white/40">
                  No applications yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
