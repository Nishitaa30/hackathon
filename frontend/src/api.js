// tiny wrapper for the backend calls
async function post(path, body) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

export function sendMessage(message) {
  return post("/api/chat", { message });
}

export function createTicket({ summary, question }) {
  return post("/api/tickets", { summary, question });
}

function rangeQuery(range) {
  if (!range?.from && !range?.to) return "";
  const p = new URLSearchParams();
  if (range.from) p.set("from", range.from);
  if (range.to) p.set("to", range.to);
  return `?${p.toString()}`;
}

export async function getStats(range) {
  const res = await fetch(`/api/stats${rangeQuery(range)}`);
  return res.json();
}

export async function getHistory(range) {
  const res = await fetch(`/api/history${rangeQuery(range)}`);
  return res.json();
}

export async function getGaps(range, fresh = false) {
  const q = rangeQuery(range);
  const extra = fresh ? (q ? "&fresh=1" : "?fresh=1") : "";
  const res = await fetch(`/api/gaps${q}${extra}`);
  return res.json();
}
