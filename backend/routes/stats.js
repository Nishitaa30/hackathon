// dashboard numbers + chat history
import { Router } from "express";
import { getStats, getHistory } from "../services/logs.js";
import { findKnowledgeGaps } from "../services/knowledgeGaps.js";

const router = Router();

router.get("/stats", (req, res) => {
  const { from, to } = req.query;
  res.json(getStats({ from, to }));
});

router.get("/history", (req, res) => {
  const { from, to } = req.query;
  res.json(getHistory({ from, to }));
});

router.get("/gaps", async (req, res) => {
  const { from, to, fresh } = req.query;
  try {
    res.json(await findKnowledgeGaps({ from, to, fresh: fresh === "1" }));
  } catch (err) {
    console.error("Gap finder error:", err);
    res.status(500).json({ error: "Could not build the knowledge gap report." });
  }
});

export default router;
