// knowledge gap finder - groups questions the bot could not answer
// and suggests which help articles to write or fix
import { getHistory } from "./logs.js";
import { findRelevantArticles, keyWords, tokenize } from "./knowledgeBase.js";
import { getClient, hasGroqKey, MODEL } from "./groq.js";

const MAX_QUESTIONS_FOR_AI = 150;

// 1) collect escalated questions, merge exact repeats
function collectQuestions({ from, to }) {
  const counts = new Map();
  for (const l of getHistory({ from, to })) {
    if (l.intent !== "escalate" || !l.question) continue;
    const norm = l.question.trim().toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ");
    const entry = counts.get(norm) || { text: l.question.trim(), count: 0, lastAt: l.at };
    entry.count += 1;
    if (l.at > entry.lastAt) entry.lastAt = l.at;
    counts.set(norm, entry);
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}

// 2a) group with AI
const GAP_PROMPT = `You review customer questions that a support chatbot for Augustinnovate
(products: Procesync and mono-dev, AI finance / Accounts Payable automation) could NOT answer.
Group them into knowledge gaps (same underlying need = same group). For each group give:
- "title": short name of the gap (max 8 words)
- "ids": the question ids in this group
- "kind": "missing-article" if a help article would solve it,
          "out-of-scope" if it is something we do not offer (then an article saying so still helps)
- "articleTitle": title for the help article to write
- "outline": 3-5 short points the article should cover
Use simple English. Every id must be in exactly one group.
Reply with ONLY JSON: {"gaps": [ ... ]}`;

async function groupWithAI(questions) {
  const list = questions
    .slice(0, MAX_QUESTIONS_FOR_AI)
    .map((q, i) => `${i}: ${q.text} (asked ${q.count}x)`)
    .join("\n");
  const completion = await getClient().chat.completions.create({
    model: MODEL,
    temperature: 0,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: GAP_PROMPT },
      { role: "user", content: list },
    ],
  });
  const raw = JSON.parse(completion.choices[0]?.message?.content || "{}");
  const used = new Set();
  return (raw.gaps || [])
    .map((g) => {
      const ids = (g.ids || []).filter((i) => Number.isInteger(i) && questions[i] && !used.has(i));
      ids.forEach((i) => used.add(i));
      return {
        title: String(g.title || "").slice(0, 80),
        kind: g.kind === "out-of-scope" ? "out-of-scope" : "missing-article",
        articleTitle: String(g.articleTitle || g.title || ""),
        outline: Array.isArray(g.outline) ? g.outline.slice(0, 5).map(String) : [],
        questions: ids.map((i) => questions[i]),
      };
    })
    .filter((g) => g.questions.length > 0 && g.title);
}

// 2b) group with keyword overlap (no AI key, or AI failed)
function groupWithRules(questions) {
  const groups = [];
  for (const q of questions) {
    const words = keyWords(q.text);
    let best = null;
    let bestScore = 0;
    for (const g of groups) {
      let shared = 0;
      for (const w of words) if (g.words.has(w)) shared += 1;
      const score = shared / Math.max(1, Math.min(words.size, g.words.size));
      if (score > bestScore) {
        best = g;
        bestScore = score;
      }
    }
    if (best && bestScore >= 0.5) {
      best.questions.push(q);
      words.forEach((w) => best.words.add(w));
    } else {
      groups.push({ words, questions: [q] });
    }
  }
  return groups.map((g) => ({
    title: g.questions[0].text,
    kind: "missing-article",
    articleTitle: `Help: ${g.questions[0].text}`,
    outline: [],
    questions: g.questions,
  }));
}

// 3) check each gap against the knowledge base
function checkAgainstKB(gap) {
  const top = findRelevantArticles(gap.questions[0].text, 1)[0];
  const asked = gap.questions.reduce((sum, q) => sum + q.count, 0);
  const lastAt = gap.questions.reduce((m, q) => (q.lastAt > m ? q.lastAt : m), "");
  const hasArticle = Boolean(top);
  return {
    ...gap,
    asked,
    lastAt,
    action: gap.kind === "out-of-scope" ? "add-not-offered-note" : hasArticle ? "update-article" : "write-article",
    relatedArticle: hasArticle ? { title: top.title, link: top.link } : null,
    questions: gap.questions.slice(0, 5).map((q) => ({ text: q.text, count: q.count })),
    moreQuestions: Math.max(0, gap.questions.length - 5),
  };
}

// cache so the dashboard does not call the AI on every refresh
const cache = new Map();
const CACHE_MS = 5 * 60 * 1000;

export async function findKnowledgeGaps({ from, to, fresh = false } = {}) {
  const questions = collectQuestions({ from, to });
  const key = `${from || ""}|${to || ""}|${questions.length}|${questions.reduce((s, q) => s + q.count, 0)}`;
  const hit = cache.get(key);
  if (!fresh && hit && Date.now() - hit.at < CACHE_MS) return hit.result;

  let groups = null;
  let source = "rules";
  if (questions.length && hasGroqKey()) {
    try {
      groups = await groupWithAI(questions);
      source = "ai";
    } catch (err) {
      console.error("Gap finder AI failed, using rules:", err.message);
    }
  }
  if (!groups || groups.length === 0) {
    groups = groupWithRules(questions);
    source = "rules";
  }

  const gaps = groups.map(checkAgainstKB).sort((a, b) => b.asked - a.asked);
  const result = {
    source,
    unansweredQuestions: questions.reduce((s, q) => s + q.count, 0),
    gaps,
    generatedAt: new Date().toISOString(),
  };
  cache.set(key, { at: Date.now(), result });
  return result;
}
