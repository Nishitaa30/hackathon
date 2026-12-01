// express server - wires up the routes
import "dotenv/config";
import express from "express";
import cors from "cors";

import chatRoute from "./routes/chat.js";
import ticketsRoute from "./routes/tickets.js";
import statsRoute from "./routes/stats.js";

import { loadArticles } from "./services/knowledgeBase.js";
import { loadLogs } from "./services/logs.js";
import { usingRealJira } from "./services/jira.js";
import { hasGroqKey } from "./services/groq.js";

const PORT = process.env.PORT || 5050;

async function start() {
  
  const articles = await loadArticles();
  await loadLogs();

  const app = express();
  app.use(cors());
  app.use(express.json());

  
  app.get("/api/health", (req, res) => {
    res.json({
      ok: true,
      articles: articles.length,
      aiBrain: hasGroqKey() ? "groq" : "fallback (no key)",
      jira: usingRealJira ? "real" : "mock",
    });
  });

  app.use("/api", chatRoute);
  app.use("/api", ticketsRoute);
  app.use("/api", statsRoute);

  app.listen(PORT, () => {
    console.log(`\n  August Assist backend running on http://localhost:${PORT}`);
    console.log(`  AI brain: ${hasGroqKey() ? "Groq" : "fallback (set GROQ_API_KEY for AI)"}`);
    console.log(`  Jira: ${usingRealJira ? "real sandbox" : "mock (set JIRA_* for real tickets)"}`);
    console.log(`  Articles loaded: ${articles.length}\n`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
