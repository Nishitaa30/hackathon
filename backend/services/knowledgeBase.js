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

export function tokenize(text) {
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

// stricter than searchArticles: whole words only, and at least half of the
// question's specific words must be in the article's title or tags.
// used by the gap finder and the agent helper, where a wrong article looks bad.
const GENERIC = new Set([
  "not", "working", "work", "unable", "able", "cannot", "cant", "issue", "problem", "error",
  "customer", "user", "need", "help", "please", "getting", "get", "does", "page",
]);
const PRODUCT_WORDS = new Set(["procesync", "mono", "dev", "augustinnovate", "august"]);

export function keyWords(text) {
  const all = tokenize(text);
  const specific = all.filter((w) => !GENERIC.has(w));
  return new Set(specific.length ? specific : all);
}

export function findRelevantArticles(text, limit = 3) {
  const words = [...keyWords(text)].filter((w) => !PRODUCT_WORDS.has(w));
  if (words.length === 0) return [];
  return searchArticles(text, 8)
    .map(({ article }) => {
      const own = new Set(tokenize([article.title, ...(article.tags || [])].join(" ")));
      const hits = words.filter((w) => own.has(w)).length;
      return { article, hits, ratio: hits / words.length };
    })
    .filter((m) => m.hits > 0 && m.ratio >= 0.5)
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, limit)
    .map((m) => m.article);
}
