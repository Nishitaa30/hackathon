// loads + searches the help articles
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ARTICLES_PATH = join(__dirname, "..", "data", "articles.json");

let articles = [];

export async function loadArticles() {
  const raw = await readFile(ARTICLES_PATH, "utf-8");
  articles = JSON.parse(raw);
  return articles;
}

const STOP_WORDS = new Set([
  "what", "whats", "the", "and", "for", "are", "you", "your", "can", "does",
  "did", "how", "why", "who", "with", "about", "tell", "please", "this", "that",
  "there", "here", "have", "has", "was", "were", "our", "out", "all", "any",
]);

const KEEP_SHORT = new Set(["ap", "ar", "po", "gl"]);

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => (w.length > 2 || KEEP_SHORT.has(w)) && !STOP_WORDS.has(w));
}

export function searchArticles(question, limit = 3) {
  const words = tokenize(question);
  if (words.length === 0) return [];

  const scored = articles.map((article) => {
    const haystack = [
      article.title,
      article.body,
      article.topic,
      ...(article.tags || []),
    ]
      .join(" ")
      .toLowerCase();

    let score = 0;
    for (const word of words) {
      
      if ((article.tags || []).some((t) => t.toLowerCase().includes(word))) {
        score += 3;
      } else if (haystack.includes(word)) {
        score += 1;
      }
    }
    return { article, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getAllArticles() {
  return articles;
}

const HERO_PATTERNS = [
  { topic: "augustinnovate", re: /\baugust\s*innovate\b|\baugustinnovate\b/i },
  { topic: "mono-dev", re: /\bmono[\s-]?dev\b/i },
  { topic: "procesync", re: /\bprocesync\b|\bprocsync\b|\bprocesyn\b/i },
  { topic: "ap", re: /\baccounts?\s+payable\b|\bap\b/i },
  { topic: "ar", re: /\baccounts?\s+receivable\b|\bar\b/i },
];

export function detectHeroTopic(question) {
  
  const asksWhatIs = /\b(what\s*('?s)?\s*(is|are)|explain|tell me about|overview of)\b/i.test(
    question
  );
  if (!asksWhatIs) return null;
  for (const { topic, re } of HERO_PATTERNS) {
    if (re.test(question)) return topic;
  }
  return null;
}
