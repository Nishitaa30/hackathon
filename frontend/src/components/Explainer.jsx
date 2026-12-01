// animated step explainer for the hero topics
import { motion } from "framer-motion";

const DIAGRAMS = {
  augustinnovate: {
    title: "What Augustinnovate does",
    color: "#bf2051",
    steps: [
      { icon: "🔍", label: "Understand", note: "Learn your needs" },
      { icon: "⚙️", label: "Automate", note: "Design the solution" },
      { icon: "🛠️", label: "Implement", note: "Build & set up" },
      { icon: "🤝", label: "Support", note: "Train & go live" },
      { icon: "📈", label: "Results", note: "Measurable outcomes" },
    ],
  },
  procesync: {
    title: "How Procesync works",
    color: "#bf2051",
    steps: [
      { icon: "📄", label: "Bring documents in", note: "Upload, email or drive" },
      { icon: "💻", label: "Send to the system", note: "AI reads the document" },
      { icon: "✅", label: "Check it's correct", note: "Validate against rules" },
      { icon: "🚀", label: "Use the data", note: "Match, report, send out" },
    ],
  },
  "mono-dev": {
    title: "mono-dev — your own AP workflow",
    color: "#771333",
    steps: [
      { icon: "📥", label: "Capture", note: "Read the invoice" },
      { icon: "🏷️", label: "Code it", note: "Tag the accounting code" },
      { icon: "🔗", label: "Match", note: "Against PO & receipt" },
      { icon: "🧑‍⚖️", label: "Approve", note: "Your own rules" },
      { icon: "📝", label: "Audit trail", note: "Full record kept" },
    ],
  },
  ap: {
    title: "Accounts Payable (money you owe)",
    color: "#e05a7a",
    steps: [
      { icon: "🧾", label: "Invoice", note: "Supplier bills you" },
      { icon: "📥", label: "Capture", note: "Details read by AI" },
      { icon: "🔗", label: "Match", note: "Against PO & goods" },
      { icon: "✅", label: "Approve", note: "Right person signs off" },
      { icon: "💸", label: "Pay", note: "Supplier is paid" },
    ],
  },
  ar: {
    title: "Accounts Receivable (money owed to you)",
    color: "#bf2051",
    steps: [
      { icon: "🧾", label: "Invoice", note: "You bill the customer" },
      { icon: "📤", label: "Send", note: "Invoice goes out" },
      { icon: "👀", label: "Track", note: "Watch for payment" },
      { icon: "📞", label: "Collect", note: "Follow up to get paid" },
      { icon: "✅", label: "Reconcile", note: "Match in the books" },
    ],
  },
};

export default function Explainer({ topic }) {
  const diagram = DIAGRAMS[topic];
  if (!diagram) return null;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      className="my-3 overflow-hidden rounded-2xl border border-gray-200 bg-white p-4"
    >
      <div
        className="mb-3 font-display text-sm font-bold"
        style={{ color: diagram.color }}
      >
        {diagram.title}
      </div>

      <div className="flex flex-col">
        {diagram.steps.map((step, i) => (
          <div key={step.label} className="flex flex-col">
            <motion.div
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.5, type: "spring", stiffness: 220, damping: 18 }}
              className="flex items-center gap-3"
            >
              <motion.span
                initial={{ scale: 0.4, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: i * 0.5 + 0.05, type: "spring", stiffness: 300 }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg shadow-sm"
                style={{ backgroundColor: `${diagram.color}14` }}
              >
                {step.icon}
              </motion.span>
              <div className="min-w-0">
                <div
                  className="text-xs font-bold leading-tight"
                  style={{ color: diagram.color }}
                >
                  {step.label}
                </div>
                <div className="text-[11px] leading-tight text-august-ink/50">
                  {step.note}
                </div>
              </div>
            </motion.div>

            {i < diagram.steps.length - 1 && (
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: i * 0.5 + 0.3, duration: 0.25 }}
                style={{ originY: 0, backgroundColor: diagram.color }}
                className="ml-[17px] h-3.5 w-0.5 rounded-full opacity-40"
              />
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export const HERO_TITLES = Object.fromEntries(
  Object.entries(DIAGRAMS).map(([k, v]) => [k, v.title])
);
