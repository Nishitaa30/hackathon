// dashboard numbers + chat history
import { Router } from "express";
import { getStats, getHistory } from "../services/logs.js";

const router = Router();

router.get("/stats", (req, res) => {
  const { from, to } = req.query;
  res.json(getStats({ from, to }));
});

router.get("/history", (req, res) => {
  const { from, to } = req.query;
  res.json(getHistory({ from, to }));
});

export default router;
