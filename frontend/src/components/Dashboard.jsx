// manager dashboard
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getStats, getHistory, getGaps } from "../api.js";
import TicketIcon, { ChatIcon, CheckIcon, TrendIcon } from "./TicketIcon.jsx";

function IntentBadge({ intent }) {
  const map = {
    explain: { label: "Explained", color: "#bf2051", bg: "#fdf2f4" },
    answer: { label: "Answered", color: "#0f766e", bg: "#ecfdf5" },
    escalate: { label: "Ticket raised", color: "#b45309", bg: "#fff7ed" },
  };
  const s = map[intent] || { label: intent, color: "#6b7280", bg: "#f3f4f6" };
  return (
    <span
      className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
      style={{ color: s.color, background: s.bg }}
    >
      {s.label}
    </span>
  );
}

function StatusBadge({ status }) {
  const map = {
    "To Do": { color: "#6b7280", bg: "#f3f4f6" },
    "In Progress": { color: "#1d4ed8", bg: "#eff6ff" },
    Done: { color: "#15803d", bg: "#f0fdf4" },
  };
  const s = map[status] || map["To Do"];
  return (
    <span
      className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
      style={{ color: s.color, background: s.bg }}
    >
      {status}
    </span>
  );
}

const PRIORITY_STYLE = {
  Highest: { color: "#b91c1c", bg: "#fef2f2" },
  High: { color: "#c2410c", bg: "#fff7ed" },
  Medium: { color: "#a16207", bg: "#fefce8" },
  Low: { color: "#4b5563", bg: "#f3f4f6" },
};

function TriageBadges({ triage }) {
  if (!triage) return null;
  const p = PRIORITY_STYLE[triage.priority] || PRIORITY_STYLE.Medium;
  return (
    <>
      <span
        title={triage.reason || ""}
        className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
        style={{ color: p.color, background: p.bg }}
      >
        {triage.priority}
      </span>
      <span className="hidden shrink-0 rounded-full bg-august-blush/60 px-2 py-0.5 text-[10px] font-semibold capitalize text-august-ink/70 sm:inline">
        {triage.category.replace("-", " ")}
      </span>
    </>
  );
}

const ACTION_STYLE = {
  "write-article": { label: "Write new article", color: "#bf2051", bg: "#fdf2f4" },
  "update-article": { label: "Improve article", color: "#1d4ed8", bg: "#eff6ff" },
  "add-not-offered-note": { label: "Say we don't offer this", color: "#4b5563", bg: "#f3f4f6" },
};

function GapCard({ gap }) {
  const [open, setOpen] = useState(false);
  const a = ACTION_STYLE[gap.action] || ACTION_STYLE["write-article"];
  return (
    <div className="rounded-xl border border-gray-100 bg-white/70 px-3 py-2">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 text-left">
        <span className="w-10 shrink-0 text-center font-display text-lg font-bold text-august-crimson tabular-nums">
          {gap.asked}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-august-ink/80">{gap.title}</span>
        <span
          className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
          style={{ color: a.color, background: a.bg }}
        >
          {a.label}
        </span>
        <span className="shrink-0 text-xs text-august-ink/40">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="mt-2 space-y-2 border-t border-gray-100 pl-[52px] pt-2 text-xs text-august-ink/70">
          {gap.articleTitle && (
            <div>
              <span className="font-semibold">Suggested article: </span>
              {gap.articleTitle}
            </div>
          )}
          {gap.relatedArticle && (
            <div>
              <span className="font-semibold">Closest article today: </span>
              <a href={gap.relatedArticle.link} target="_blank" rel="noreferrer" className="text-august-crimson underline">
                {gap.relatedArticle.title}
              </a>
            </div>
          )}
          {gap.outline?.length > 0 && (
            <ul className="list-disc space-y-0.5 pl-4">
              {gap.outline.map((o) => <li key={o}>{o}</li>)}
            </ul>
          )}
          <div>
            <div className="font-semibold">What customers asked:</div>
            <ul className="mt-0.5 space-y-0.5">
              {gap.questions.map((q) => (
                <li key={q.text}>“{q.text}”{q.count > 1 && <span className="text-august-ink/40"> ×{q.count}</span>}</li>
              ))}
              {gap.moreQuestions > 0 && <li className="text-august-ink/40">+ {gap.moreQuestions} more</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function formatValue(value) {
  if (typeof value === "number") return value.toLocaleString("en-IN");
  return value;
}

function Stat({ label, value, accent, icon, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -4 }}
      className="glass relative overflow-hidden rounded-3xl p-5"
    >
      <div
        className="absolute left-0 top-0 h-full w-1"
        style={{ background: accent }}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-august-ink/50">
          {label}
        </span>
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full"
          style={{ background: `${accent}14` }}
        >
          {icon}
        </span>
      </div>
      <div
        className="mt-2 font-display text-4xl font-bold tabular-nums"
        style={{ color: accent }}
      >
        {formatValue(value)}
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [rangeKey, setRangeKey] = useState("all"); 
  const [gaps, setGaps] = useState(null);
  const [gapsLoading, setGapsLoading] = useState(false);
  const [showAllGaps, setShowAllGaps] = useState(false);

  
  function rangeFor(key) {
    const now = new Date();
    if (key === "today") {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      return { from: start.toISOString() };
    }
    if (key === "7d")
      return { from: new Date(now - 7 * 864e5).toISOString() };
    if (key === "30d")
      return { from: new Date(now - 30 * 864e5).toISOString() };
    return {}; 
  }

  async function refresh(key = rangeKey) {
    const range = rangeFor(key);
    const [s, h] = await Promise.all([getStats(range), getHistory(range)]);
    setStats(s);
    setHistory(h);
  }

  useEffect(() => {
    refresh();
    const t = setInterval(() => refresh(), 4000); 
    return () => clearInterval(t);
    
  }, [rangeKey]);

  // gaps use AI, so load them only when the date range changes (not every 4s)
  async function loadGaps(fresh = false) {
    setGapsLoading(true);
    try {
      setGaps(await getGaps(rangeFor(rangeKey), fresh));
    } catch {
      setGaps({ gaps: [], error: true });
    } finally {
      setGapsLoading(false);
    }
  }

  useEffect(() => {
    loadGaps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeKey]);

  const PRESETS = [
    { key: "today", label: "Today" },
    { key: "7d", label: "Last 7 days" },
    { key: "30d", label: "Last 30 days" },
    { key: "all", label: "All time" },
  ];

  if (!stats)
    return <div className="p-10 text-center text-august-ink/50">Loading…</div>;

  const topics = Object.entries(stats.byTopic);
  const maxCount = Math.max(1, ...topics.map(([, c]) => c));

  
  const shownTickets = stats.tickets || [];
  const shownHistory = history;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <motion.span
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="eyebrow"
      >
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-august-crimson" />
        Live · updates every few seconds
      </motion.span>
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="mt-3 font-display text-3xl font-bold text-august-ink"
      >
        Support Dashboard
      </motion.h2>
      <p className="mb-5 mt-1 text-august-ink/60">
        What customers ask, and how much the bot solves on its own.
      </p>

      <div className="mb-8 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            onClick={() => setRangeKey(p.key)}
            className={
              "rounded-full px-4 py-1.5 text-xs font-semibold transition " +
              (rangeKey === p.key
                ? "bg-august-crimson text-white shadow-md"
                : "border border-gray-200 bg-white text-august-ink/60 hover:border-august-crimson hover:text-august-crimson")
            }
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat
          label="Total questions"
          value={stats.total}
          accent="#771333"
          icon={<ChatIcon className="h-4 w-4" color="#771333" />}
          delay={0.05}
        />
        <Stat
          label="Solved by bot"
          value={stats.solved}
          accent="#bf2051"
          icon={<CheckIcon className="h-4 w-4" color="#bf2051" />}
          delay={0.1}
        />
        <Stat
          label="Tickets raised"
          value={stats.tickets ? stats.tickets.length : stats.escalated}
          accent="#e05a7a"
          icon={<TicketIcon className="h-4 w-4" color="#e05a7a" />}
          delay={0.15}
        />
        <Stat
          label="Deflection rate"
          value={`${stats.deflectionRate}%`}
          accent="#f97316"
          icon={<TrendIcon className="h-4 w-4" color="#f97316" />}
          delay={0.2}
        />
      </div>

      {stats.tickets && stats.tickets.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="glass mb-8 rounded-3xl p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-august-ink">
              <TicketIcon className="h-5 w-5" color="#bf2051" />
              Tickets raised
            </h3>
            <span className="text-xs text-august-ink/50">
              {shownTickets.length} total
            </span>
          </div>
          {stats.byCategory && Object.keys(stats.byCategory).length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2 text-[11px] text-august-ink/60">
              <span className="font-semibold text-august-ink/70">Smart triage:</span>
              {Object.entries(stats.byCategory)
                .sort((a, b) => b[1] - a[1])
                .map(([cat, n]) => (
                  <span key={cat} className="rounded-full border border-gray-200 bg-white px-2 py-0.5 capitalize">
                    {cat.replace("-", " ")} · {n}
                  </span>
                ))}
            </div>
          )}
          <div className="nice-scroll max-h-64 space-y-2 overflow-y-auto pr-1">
            {shownTickets.length === 0 && (
              <div className="py-4 text-center text-sm text-august-ink/40">
                No tickets in this period.
              </div>
            )}
            {shownTickets.map((t, i) => {
              const href = stats.jiraBaseUrl
                ? `${stats.jiraBaseUrl}/browse/${t.key}`
                : null;
              const Row = href ? "a" : "div";
              return (
                <Row
                  key={t.key + i}
                  {...(href ? { href, target: "_blank", rel: "noreferrer" } : {})}
                  className="group flex items-center gap-3 rounded-xl border border-gray-100 bg-white/70 px-3 py-2 transition hover:border-august-crimson hover:bg-august-blush/40"
                >
                  <span className="shrink-0 rounded-md bg-august-crimson px-2 py-0.5 text-xs font-bold text-white">
                    {t.key}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs text-august-ink/70">
                    {t.question}
                  </span>
                  <TriageBadges triage={t.triage} />
                  {t.status && <StatusBadge status={t.status} />}
                  {href && (
                    <span className="shrink-0 text-august-crimson opacity-0 transition group-hover:opacity-100">
                      ↗
                    </span>
                  )}
                </Row>
              );
            })}
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.24 }}
        className="glass mb-8 rounded-3xl p-6"
      >
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-august-ink">Knowledge gaps</h3>
          <button
            onClick={() => loadGaps(true)}
            disabled={gapsLoading}
            className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-august-ink/60 transition hover:border-august-crimson hover:text-august-crimson disabled:opacity-50"
          >
            {gapsLoading ? "Checking…" : "Refresh"}
          </button>
        </div>
        <p className="mb-4 text-xs text-august-ink/50">
          Questions the bot could not answer, grouped by need. Fix the top ones first to cut tickets.
          {gaps?.unansweredQuestions > 0 &&
            ` ${gaps.unansweredQuestions} unanswered questions → ${gaps.gaps.length} gaps` +
              (gaps.source === "ai" ? " (grouped by AI)." : " (grouped by keywords).")}
        </p>
        {!gaps && <div className="text-sm text-august-ink/40">Loading…</div>}
        {gaps?.error && <div className="text-sm text-august-ink/40">Could not load knowledge gaps.</div>}
        {gaps && !gaps.error && gaps.gaps.length === 0 && (
          <div className="text-sm text-august-ink/40">No gaps in this period — the bot answered everything.</div>
        )}
        <div className="space-y-2">
          {gaps?.gaps?.slice(0, showAllGaps ? undefined : 6).map((g) => (
            <GapCard key={g.title + g.asked} gap={g} />
          ))}
        </div>
        {gaps?.gaps?.length > 6 && (
          <button
            onClick={() => setShowAllGaps(!showAllGaps)}
            className="mt-3 text-xs font-semibold text-august-crimson hover:underline"
          >
            {showAllGaps ? "Show fewer" : `Show all ${gaps.gaps.length}`}
          </button>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="glass rounded-3xl p-6 shadow-lg"
      >
        <h3 className="mb-5 font-display text-base font-bold text-august-ink">
          Questions by topic
        </h3>
        {topics.length === 0 && (
          <div className="text-sm text-august-ink/40">No questions yet.</div>
        )}
        <div className="space-y-3">
          {topics.map(([topic, count], i) => (
            <div key={topic} className="flex items-center gap-3">
              <div className="w-28 shrink-0 text-xs font-medium capitalize text-august-ink/70">
                {topic}
              </div>
              <div className="h-6 flex-1 overflow-hidden rounded-full bg-gray-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(count / maxCount) * 100}%` }}
                  transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
                  className="h-full rounded-full bg-gradient-to-r from-august-crimson to-august-rose"
                />
              </div>
              <div className="w-8 text-right text-xs font-semibold text-august-ink/70">
                {count}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass mt-6 rounded-3xl p-6 shadow-lg"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-august-ink">
            Chat history
          </h3>
          <span className="text-xs text-august-ink/50">
            {shownHistory.length} conversation{shownHistory.length === 1 ? "" : "s"}
          </span>
        </div>

        {shownHistory.length === 0 && (
          <div className="py-4 text-center text-sm text-august-ink/40">
            No chats in this period.
          </div>
        )}

        <div className="nice-scroll max-h-[420px] space-y-3 overflow-y-auto pr-1">
          {shownHistory.map((h, i) => (
            <div
              key={i}
              className="rounded-2xl border border-gray-100 bg-white/70 p-4"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <IntentBadge intent={h.intent} />
                <span className="text-[10px] text-august-ink/40">
                  {new Date(h.at).toLocaleString()}
                </span>
              </div>
              <div className="text-sm font-semibold text-august-ink">
                <span className="text-august-ink/40">Customer: </span>
                {h.question}
              </div>
              {h.answer && (
                <div className="mt-1 text-sm text-august-ink/70">
                  <span className="text-august-ink/40">Bot: </span>
                  {h.answer}
                </div>
              )}
              {h.ticketKey &&
                (stats.jiraBaseUrl ? (
                  <a
                    href={`${stats.jiraBaseUrl}/browse/${h.ticketKey}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-august-blush px-2.5 py-1 text-[11px] font-semibold text-august-crimson transition hover:bg-august-petal"
                  >
                    <TicketIcon className="h-3.5 w-3.5" color="#bf2051" />
                    {h.ticketKey} ↗
                  </a>
                ) : (
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-august-blush px-2.5 py-1 text-[11px] font-semibold text-august-crimson">
                    <TicketIcon className="h-3.5 w-3.5" color="#bf2051" />
                    {h.ticketKey}
                  </div>
                ))}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
