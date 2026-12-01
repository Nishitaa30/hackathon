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

export async function logTurn({ question, answer, intent, heroTopic, topic, ticketKey }) {
  logs.push({
    at: new Date().toISOString(),
    question,
    answer: answer || null, 
    intent,
    heroTopic: heroTopic || null,
    topic: topic || heroTopic || null, 
    ticketKey: ticketKey || null,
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
      });
    }
  }

  return {
    total,
    solved,
    escalated,
    deflectionRate,
    byTopic,
    tickets,
    recent: rows.slice(-10).reverse(),
    
    jiraBaseUrl: process.env.JIRA_BASE_URL || null,
  };
}
