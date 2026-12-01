// main chat endpoint - decides answer vs ticket
import { Router } from "express";
import { searchArticles, detectHeroTopic, getAllArticles } from "../services/knowledgeBase.js";
import { askBrain, hasGroqKey, HERO_TOPICS } from "../services/groq.js";
import { getTicketStatus } from "../services/jira.js";
import { logTurn } from "../services/logs.js";

const router = Router();

const TICKET_KEY_REGEX = /\b([A-Z][A-Z0-9]+-\d+)\b/;

router.post("/chat", async (req, res) => {
  const question = (req.body?.message || "").trim();
  if (!question) {
    return res.status(400).json({ error: "message is required" });
  }

  try {
    
    
    
    
    const looksLikeStatus =
      /\bticket\b/i.test(question) &&
      /status|track|update|where|check/i.test(question);
    const keyMatch = question.match(TICKET_KEY_REGEX);
    if (looksLikeStatus || keyMatch) {
      if (keyMatch) {
        const ticket = await getTicketStatus(keyMatch[1]);
        if (ticket) {
          await logTurn({ question, intent: "answer" });
          return res.json({
            type: "status",
            message: `Ticket ${ticket.key} is currently "${ticket.status}".`,
            ticket,
          });
        }
        return res.json({
          type: "status",
          message: `I could not find a ticket with the number ${keyMatch[1]}. Please check the number and try again.`,
        });
      }
      
      return res.json({
        type: "status",
        message:
          "Sure — please share your ticket number (for example AUG-1234) and I will check its status.",
      });
    }

    
    const matches = searchArticles(question, 3);

    
    
    
    const STRONG_MATCH = 3;
    if (!hasGroqKey()) {
      
      const hero = detectHeroTopic(question);
      if (hero) {
        const heroArticle =
          matches.find((m) => m.article.topic === hero)?.article ||
          getAllArticles().find((a) => a.topic === hero);
        if (heroArticle) {
          await logTurn({ question, answer: heroArticle.body, intent: "explain", heroTopic: hero });
          return res.json({
            type: "explain",
            heroTopic: hero,
            message: heroArticle.body,
            articleLink: heroArticle.link,
          });
        }
      }

      if (matches.length > 0 && matches[0].score >= STRONG_MATCH) {
        const top = matches[0].article;
        const heroTopic = HERO_TOPICS.includes(top.topic) ? top.topic : null;
        await logTurn({ question, answer: top.body, intent: heroTopic ? "explain" : "answer", heroTopic });
        return res.json({
          type: heroTopic ? "explain" : "answer",
          heroTopic,
          message: top.body,
          articleLink: top.link,
        });
      }
      await logTurn({ question, intent: "escalate" });
      return res.json({
        type: "escalate",
        message:
          "I do not have an answer for that yet. Would you like me to raise a support ticket for our team?",
        ticketSummary: question.slice(0, 120),
      });
    }

    
    const decision = await askBrain({ question, context: matches });

    
    const topic = decision.heroTopic || matches[0]?.article?.topic || null;

    await logTurn({
      question,
      answer: decision.message,
      intent: decision.intent,
      heroTopic: decision.heroTopic,
      topic,
    });

    if (decision.intent === "escalate") {
      return res.json({
        type: "escalate",
        message: decision.message,
        ticketSummary: decision.ticketSummary || question.slice(0, 120),
      });
    }

    return res.json({
      type: decision.intent === "explain" ? "explain" : "answer",
      heroTopic: decision.heroTopic,
      message: decision.message,
      articleLink: decision.articleLink,
    });
  } catch (err) {
    console.error("Chat error:", err);
    return res.status(500).json({
      type: "escalate",
      message:
        "Something went wrong on our side. I can raise a support ticket so our team can look into it.",
      ticketSummary: question.slice(0, 120),
    });
  }
});

export default router;
