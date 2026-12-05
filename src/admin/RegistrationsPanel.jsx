import { useMemo, useState } from "react";
import MailDraft from "./MailDraft";

const EARLY_BIRD_CAP = 30;

const FILTERS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

const STATUS_STYLES = {
  pending: "bg-white/10 text-white/70",
  approved: "bg-tedx-red/15 text-tedx-red",
  rejected: "bg-white/5 text-white/30",
};

// created_at is stored in UTC by SQLite (datetime('now') style or ISO), so
// treat a value without a timezone as UTC.
function isOverdue(createdAt) {
  if (!createdAt) return false;
  const iso = String(createdAt).includes("T") ? createdAt : `${String(createdAt).replace(" ", "T")}Z`;
  const t = Date.parse(iso);
  return !Number.isNaN(t) && Date.now() - t > 24 * 60 * 60 * 1000;
}

function Pill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
        active ? "bg-tedx-red border-tedx-red text-white" : "border-white/15 text-white/70 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

export default function RegistrationsPanel({ orders, onReview, onDelete, onDeleteTests, onDeleteAll, onResend, totalRevenue }) {
  const [status, setStatus] = useState("all");
  const [tier, setTier] = useState("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [mailFor, setMailFor] = useState(null);

  // Test orders take real seats on the public counter, so list them too (marked TEST).
  const real = orders;
  const tiers = useMemo(() => [...new Set(real.map((o) => o.tier))], [real]);

  const early = real.filter((o) => o.tier === "Early Bird" && o.status !== "rejected");
  const earlyApproved = real.filter((o) => o.tier === "Early Bird" && o.status === "approved").length;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return real
      .filter((o) => status === "all" || (o.status || "pending") === status)
      .filter((o) => tier === "all" || o.tier === tier)
      .filter((o) => !q || `${o.buyer_name} ${o.email} ${o.transaction_ref || ""}`.toLowerCase().includes(q))
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  }, [real, status, tier, query]);

  const act = async (id, next) => {
    setBusyId(id);
    try {
      await onReview(id, next);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="mb-16">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
        <div>
          <h2 className="text-white text-lg font-bold">Registrations ({real.length})</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Delete ALL test orders? Real registrations are not touched. This cannot be undone.")) onDeleteTests();
              }}
              className="text-xs font-semibold text-red-300 border border-red-300/30 rounded-lg px-3 py-1.5 cursor-pointer"
            >
              Delete test orders
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Delete ALL registrations, including real ones? This cannot be undone.")) onDeleteAll();
              }}
              className="text-xs font-semibold text-white bg-red-700 rounded-lg px-3 py-1.5 cursor-pointer"
            >
              Delete all responses
            </button>
          </div>
          <p className="text-white/50 text-xs mt-1">
            Early Bird seats approved: <strong className="text-white">{earlyApproved} of {EARLY_BIRD_CAP}</strong> ·
            submitted: <strong className="text-white">{early.length}</strong> · revenue:{" "}
            <strong className="text-tedx-red">₹{totalRevenue}</strong>
          </p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email or ref"
          className="bg-tedx-black border border-white/15 text-white placeholder-white/30 text-sm rounded-lg px-3 py-2 w-full sm:w-72"
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {FILTERS.map((f) => (
          <Pill key={f.id} active={status === f.id} onClick={() => setStatus(f.id)}>
            {f.label}
          </Pill>
        ))}
        <span className="w-px bg-white/10 mx-1" aria-hidden="true" />
        <Pill active={tier === "all"} onClick={() => setTier("all")}>
          All tiers
        </Pill>
        {tiers.map((t) => (
          <Pill key={t} active={tier === t} onClick={() => setTier(t)}>
            {t}
          </Pill>
        ))}
      </div>

      <div className="overflow-x-auto border border-white/10 rounded-lg">
        <table className="w-full text-sm text-left">
          <thead className="bg-tedx-charcoal text-white/60 uppercase text-xs">
            <tr>
              <th className="px-4 py-3 whitespace-nowrap">Buyer</th>
              <th className="px-4 py-3 whitespace-nowrap">Tier</th>
              <th className="px-4 py-3 whitespace-nowrap">Status</th>
              <th className="px-4 py-3 whitespace-nowrap">Ref</th>
              <th className="px-4 py-3 whitespace-nowrap">Payment</th>
              <th className="px-4 py-3 whitespace-nowrap">Ticket</th>
              <th className="px-4 py-3 whitespace-nowrap">Checked in</th>
              <th className="px-4 py-3 whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 bg-tedx-black">
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-white/40">No registrations match these filters.</td>
              </tr>
            )}
            {rows.map((o) => {
              const current = o.status || "pending";
              const busy = busyId === o.id;
              return (
                <tr key={o.id}>
                  <td className="px-4 py-3">
                    <div className="text-white font-semibold">
                      {o.buyer_name}
                      {Boolean(o.is_test) && <span className="ml-2 text-[10px] font-bold text-amber-300 border border-amber-300/40 rounded px-1.5 py-0.5">TEST</span>}
                    </div>
                    <div className="text-white/50 text-xs">{o.email}</div>
                    {o.phone && <div className="text-white/50 text-xs">{o.phone}</div>}
                  </td>
                  <td className="px-4 py-3 text-white/80">
                    {o.tier} <span className="text-white/40 text-xs">· {o.price}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLES[current] || STATUS_STYLES.pending}`}>
                      {current}
                    </span>
                    {current === "pending" && isOverdue(o.created_at) && (
                      <div className="mt-1 text-[10px] font-bold text-amber-300">Over 24h, please approve</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-white/60 text-xs">{o.transaction_ref || "—"}</td>
                  <td className="px-4 py-3 text-xs">
                    {o.payment_screenshot_url ? (
                      <a href={o.payment_screenshot_url} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4">
                        View screenshot
                      </a>
                    ) : (
                      <span className="text-white/30">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">
                    {o.uuid ? (
                      <a href={"/ticket/" + o.uuid} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4">
                        Open ticket
                      </a>
                    ) : (
                      <span className="text-white/30">Not issued</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">
                    {o.checked_in_at ? <span className="text-tedx-red font-semibold">Yes</span> : <span className="text-white/40">No</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 items-center">
                      <button
                        type="button"
                        disabled={busy || current === "approved"}
                        onClick={() => act(o.id, "approved")}
                        className="text-xs font-semibold text-white bg-tedx-red rounded-lg px-3 py-1.5 disabled:opacity-30 cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busy || current === "rejected"}
                        onClick={() => act(o.id, "rejected")}
                        className="text-xs font-semibold text-white border border-white/20 rounded-lg px-3 py-1.5 disabled:opacity-30 cursor-pointer"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => setMailFor(o)}
                        className="text-xs font-semibold text-white border border-white/20 rounded-lg px-3 py-1.5 cursor-pointer"
                      >
                        Mail draft
                      </button>
                      {current === "approved" && (
                        <button
                          type="button"
                          onClick={() => onResend(o.id)}
                          className="text-xs font-semibold text-white border border-white/20 rounded-lg px-3 py-1.5 cursor-pointer"
                        >
                          Email ticket
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm("Delete this registration? This cannot be undone.")) onDelete(o.id);
                        }}
                        className="text-xs font-semibold text-red-400 hover:text-red-300 cursor-pointer disabled:opacity-30"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {mailFor && <MailDraft order={mailFor} onClose={() => setMailFor(null)} />}
    </section>
  );
}
