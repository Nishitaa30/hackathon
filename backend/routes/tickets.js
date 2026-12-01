// create + check jira tickets
import { Router } from "express";
import { createTicket, getTicketStatus, usingRealJira } from "../services/jira.js";
import { logTurn } from "../services/logs.js";
import { triageTicket } from "../services/triage.js";
import { postAgentHelper } from "../services/agentHelper.js";

const router = Router();

router.post("/tickets", async (req, res) => {
  const summary = (req.body?.summary || "").trim();
  const originalQuestion = (req.body?.question || "").trim();
  if (!summary) {
    return res.status(400).json({ error: "summary is required" });
  }

  try {
    const triage = await triageTicket({ question: originalQuestion, summary });
    const ticket = await createTicket({
      summary,
      description:
        `Raised from the August Assist chatbot.\n\n` +
        `Customer question: ${originalQuestion || summary}`,
      reporterName: "Website visitor",
      triage,
    });

    await logTurn({
      question: originalQuestion || summary,
      intent: "escalate",
      ticketKey: ticket.key,
      triage,
    });

    res.json({ ...ticket, triage, usingRealJira });

    // add the agent helper comment in the background - customer does not wait for it
    postAgentHelper({ ticketKey: ticket.key, question: originalQuestion || summary, summary, triage });
    return;
  } catch (err) {
    console.error("Ticket create error:", err);
    return res.status(500).json({ error: "Could not create the ticket. Please try again." });
  }
});

router.get("/tickets/:key", async (req, res) => {
  try {
    const ticket = await getTicketStatus(req.params.key);
    if (!ticket) return res.status(404).json({ error: "Ticket not found" });
    return res.json(ticket);
  } catch (err) {
    console.error("Ticket status error:", err);
    return res.status(500).json({ error: "Could not check the ticket status." });
  }
});

export default router;
