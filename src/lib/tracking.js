// Anonymous, per-browser-session counts for the admin stats. Nothing personal
// is stored: just a random id kept in sessionStorage.
const KEY = "tedx_session";

function sessionId() {
  try {
    let id = sessionStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

function send(body) {
  fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, session: sessionId() }),
    keepalive: true,
  }).catch(() => {});
}

// Call once when the site loads; the server ignores repeats from one session.
export function recordVisit() {
  send({ intent: "visit" });
}

export function recordEarlyBirdClick() {
  send({ intent: "click", tier: "early-bird" });
}
