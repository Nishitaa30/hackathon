// the chat widget
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sendMessage, createTicket } from "../api.js";
import { useVoice } from "../useVoice.js";
import Explainer from "./Explainer.jsx";

const GREETING = {
  from: "bot",
  type: "answer",
  message:
    "Hi! I am August Assist. Ask me about Augustinnovate, Procesync, or mono-dev — or any support question. I can also raise a ticket if I cannot help.",
};

const STARTER_SUGGESTIONS = [
  "What is Procesync?",
  "What is AP?",
  "What is mono-dev?",
];

const FOLLOW_UPS = {
  procesync: [
    "How does it read documents?",
    "Does it do GST checks?",
    "What systems can it connect to?",
  ],
  "mono-dev": [
    "How do workflows run in mono-dev?",
    "How does approval routing work?",
    "What is the Document Assistant bot?",
  ],
  ap: [
    "What is 3-way matching?",
    "What is a purchase order?",
    "What happens if an invoice doesn't match?",
  ],
  ar: [
    "What is proof of delivery?",
    "How does it help with collections?",
    "Difference between AP and AR?",
  ],
  augustinnovate: [
    "What services do you offer?",
    "What is Procesync?",
    "Can you build custom software?",
  ],
  
  default: [
    "What is Procesync?",
    "What is mono-dev?",
    "What is Treasury?",
  ],
};

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "the website";
  }
}

export default function ChatWindow() {
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [suggestions, setSuggestions] = useState(STARTER_SUGGESTIONS);
  const scrollRef = useRef(null);
  const voice = useVoice();

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  function addMessage(msg) {
    setMessages((prev) => [...prev, msg]);
  }

  async function handleSend(text) {
    const question = (text ?? input).trim();
    if (!question || busy) return;

    addMessage({ from: "user", message: question });
    setInput("");
    setBusy(true);

    try {
      const reply = await sendMessage(question);
      addMessage({ from: "bot", question, ...reply });
      voice.speak(reply.message);

      
      
      const topic = reply.heroTopic || "default";
      const next = (FOLLOW_UPS[topic] || FOLLOW_UPS.default).filter(
        (s) => s.toLowerCase() !== question.toLowerCase()
      );
      setSuggestions(next);
    } catch {
      addMessage({
        from: "bot",
        type: "escalate",
        message: "Sorry, I could not reach the server. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleRaiseTicket(msg) {
    setBusy(true);
    try {
      const ticket = await createTicket({
        summary: msg.ticketSummary || msg.question || "Customer question",
        question: msg.question,
      });
      const note = ticket.usingRealJira ? "" : " (demo ticket)";
      const text = `Done! I have raised ticket ${ticket.key}. Its status is "${ticket.status}". You can ask me "status of ${ticket.key}" anytime to track it.${note}`;
      addMessage({ from: "bot", type: "ticket", message: text, ticket });
      voice.speak(text);
    } catch {
      addMessage({
        from: "bot",
        type: "escalate",
        message: "Sorry, I could not raise the ticket. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleMic() {
    const transcript = await voice.listen();
    if (transcript) handleSend(transcript);
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl">
      <div className="relative overflow-hidden bg-august-ink px-5 py-4 text-white">
        <div className="absolute -right-6 -top-10 h-28 w-28 rounded-full bg-august-crimson/20 blur-2xl" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white p-1.5">
              <img src="/logos/augustinnovate.svg" alt="Augustinnovate" className="h-full w-full object-contain" />
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-august-ink bg-green-400" />
            </div>
            <div>
              <div className="font-display text-base font-bold">August Assist</div>
              <div className="text-xs text-white/80">AI support agent · online</div>
            </div>
          </div>
          <button
            onClick={() => {
              voice.setVoiceOn(!voice.voiceOn);
              voice.stopSpeaking();
            }}
            className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium transition hover:bg-white/25"
            title="Turn the bot's voice on or off"
          >
            {voice.voiceOn ? "🔊 Voice on" : "🔇 Voice off"}
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="nice-scroll flex-1 space-y-3 overflow-y-auto p-4">
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={m.from === "user" ? "flex justify-end" : "flex justify-start"}
            >
              <div
                className={
                  "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm " +
                  (m.from === "user"
                    ? "rounded-br-md bg-august-crimson text-white"
                    : "rounded-bl-md border border-gray-200 bg-gray-50 text-august-ink")
                }
              >
                <div className="leading-relaxed">{m.message}</div>

                {m.from === "bot" && m.type === "explain" && m.heroTopic && (
                  <Explainer topic={m.heroTopic} />
                )}

                {m.from === "bot" && m.articleLink && (
                  <a
                    href={m.articleLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-august-crimson underline underline-offset-2"
                  >
                    🔗 Learn more at {hostOf(m.articleLink)} →
                  </a>
                )}

                {m.from === "bot" && m.type === "escalate" && m.ticketSummary && (
                  <button
                    onClick={() => handleRaiseTicket(m)}
                    disabled={busy}
                    className="btn-glow mt-2 rounded-full px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    🎫 Raise a support ticket
                  </button>
                )}

                {m.from === "bot" && m.type === "ticket" && m.ticket?.url && (
                  <a
                    href={m.ticket.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-august-crimson"
                  >
                    View ticket {m.ticket.key} →
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {busy && (
          <div className="flex justify-start">
            <div className="flex gap-1 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
              {[0, 1, 2].map((d) => (
                <motion.span
                  key={d}
                  className="h-2 w-2 rounded-full bg-august-crimson/60"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: d * 0.15 }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {!busy && suggestions.length > 0 && (
        <motion.div
          key={suggestions.join("|")}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex flex-wrap gap-2 px-3 pb-1 pt-2"
        >
          {suggestions.map((s, i) => (
            <motion.button
              key={s}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => handleSend(s)}
              className="rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-medium text-august-ink/70 shadow-sm transition hover:border-august-crimson hover:text-august-crimson"
            >
              {s}
            </motion.button>
          ))}
        </motion.div>
      )}

      <div className="flex items-center gap-2 border-t border-gray-200 p-3">
        {voice.speechSupported && (
          <button
            onClick={handleMic}
            disabled={busy}
            className={
              "flex h-10 w-10 items-center justify-center rounded-full text-lg transition " +
              (voice.listening
                ? "animate-pulse bg-august-crimson text-white"
                : "bg-gray-100 hover:bg-gray-200")
            }
            title="Speak your question"
          >
            🎙️
          </button>
        )}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask about Procesync, AP, AR…"
          className="flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none transition focus:border-august-crimson focus:bg-white focus:ring-2 focus:ring-august-crimson/20"
        />
        <button
          onClick={() => handleSend()}
          disabled={busy}
          className="btn-glow flex h-10 w-10 items-center justify-center rounded-full text-white disabled:opacity-50"
          title="Send"
        >
          ➤
        </button>
      </div>
    </div>
  );
}
