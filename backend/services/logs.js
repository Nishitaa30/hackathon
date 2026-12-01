// chat log -> stats for the dashboard
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const LOGS_PATH = join(__dirname, "..", "data", "logs.json");

let logs = [];

export async function loadLogs() {
  try {
    const raw = await readFile(LOGS_PATH, "utf-8");
    logs = JSON.parse(raw);
  } catch {
    logs = []; 
  }
  return logs;
}

async function persist() {
  await writeFile(LOGS_PATH, JSON.stringify(logs, null, 2), "utf-8");
}

export async function logTurn({ question, answer, intent, heroTopic, topic, ticketKey, triage }) {
  logs.push({
    at: new Date().toISOString(),
    question,
    answer: answer || null, 
    intent,
    heroTopic: heroTopic || null,
    topic: topic || heroTopic || null, 
    ticketKey: ticketKey || null,
    triage: triage
      ? { category: triage.category, product: triage.product, priority: triage.priority, sentiment: triage.sentiment, team: triage.team, reason: triage.reason }
      : null,
  });
  await persist();
}

const TOPIC_LABELS = {
  augustinnovate: "Augustinnovate",
  procesync: "Procesync",
  "mono-dev": "mono-dev",
  ap: "Accounts Payable",
  ar: "Accounts Receivable",
  other: "Other / escalated",
};

function withinRange(from, to) {
  const fromT = from ? new Date(from).getTime() : -Infinity;
  const toT = to ? new Date(to).getTime() : Infinity;
  return logs.filter((l) => {
    const t = new Date(l.at).getTime();
    return t >= fromT && t <= toT;
  });
}

export function getHistory({ from, to } = {}) {
  return [...withinRange(from, to)].reverse();
}

export function getStats({ from, to } = {}) {
  const rows = withinRange(from, to);

  const total = rows.length;
  const escalated = rows.filter((l) => l.intent === "escalate").length;
  const solved = total - escalated; 
  const deflectionRate = total === 0 ? 0 : Math.round((solved / total) * 100);

  
  const byTopic = {};
  for (const l of rows) {
    const key = l.topic || l.heroTopic || "other";
    const label = TOPIC_LABELS[key] || TOPIC_LABELS.other;
    byTopic[label] = (byTopic[label] || 0) + 1;
  }

  
  const seen = new Set();
  const tickets = [];
  for (let i = rows.length - 1; i >= 0; i--) {
    const l = rows[i];
    if (l.ticketKey && !seen.has(l.ticketKey)) {
      seen.add(l.ticketKey);
      tickets.push({
        key: l.ticketKey,
        question: l.question,
        at: l.at,
        status: l.ticketStatus || "To Do",
        triage: l.triage || null,
      });
    }
  }

  const byCategory = {};
  const byPriority = {};
  for (const t of tickets) {
    if (!t.triage) continue;
    byCategory[t.triage.category] = (byCategory[t.triage.category] || 0) + 1;
    byPriority[t.triage.priority] = (byPriority[t.triage.priority] || 0) + 1;
  }

  return {
    total,
    solved,
    escalated,
    deflectionRate,
    byTopic,
    tickets,
    byCategory,
    byPriority,
    recent: rows.slice(-10).reverse(),
    
    jiraBaseUrl: process.env.JIRA_BASE_URL || null,
  };
}

// past tickets that look like this one - for the agent helper
export function findSimilarTickets({ words, category, excludeKey, limit = 3 }) {
  const wanted = new Set(words);
  const seen = new Set();
  const scored = [];
  for (let i = logs.length - 1; i >= 0; i--) {
    const l = logs[i];
    if (!l.ticketKey || l.ticketKey === excludeKey || seen.has(l.ticketKey)) continue;
    seen.add(l.ticketKey);
    const text = (l.question || "").toLowerCase();
    let score = 0;
    for (const w of wanted) if (text.includes(w)) score += 1;
    if (score === 0) continue;
    if (category && l.triage?.category === category) score += 1;
    scored.push({ key: l.ticketKey, question: l.question, status: l.ticketStatus || "To Do", score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
