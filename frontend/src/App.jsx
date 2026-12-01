// landing page + dashboard toggle
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Dashboard from "./components/Dashboard.jsx";
import AnimatedBackground from "./components/AnimatedBackground.jsx";
import ProductSection from "./components/ProductSection.jsx";
import ChatLauncher from "./components/ChatLauncher.jsx";

const STATS = [
  { value: "50+", label: "Businesses transformed" },
  { value: "99%+", label: "Client satisfaction" },
  { value: "65%", label: "Faster resolution" },
  { value: "2", label: "AI products live" },
];

const HOW_STEPS = [
  { n: "1", title: "Ask", text: "Customer asks in the chat — by typing or voice." },
  { n: "2", title: "Answer", text: "The bot searches our knowledge base and replies." },
  { n: "3", title: "Escalate", text: "If it can't help, it raises a Jira ticket." },
  { n: "4", title: "Track", text: "Customer checks the ticket status anytime." },
];

export default function App() {
  const [view, setView] = useState("home");

  return (
    <div className="relative flex min-h-full flex-col">
      <AnimatedBackground />

      <header className="sticky top-0 z-30 glass">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <button onClick={() => setView("home")} className="flex items-center gap-2.5">
            <img
              src="/logos/augustinnovate.svg"
              alt="Augustinnovate"
              className="h-9 w-9 rounded-lg object-contain"
            />
            <div className="text-left leading-tight">
              <div className="font-display text-lg font-bold text-august-ink">
                Augustinnovate
              </div>
              <div className="text-[11px] uppercase tracking-widest text-august-crimson">
                August Assist
              </div>
            </div>
          </button>
          <nav className="flex gap-1 text-sm">
            {["home", "dashboard"].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={
                  "rounded-full px-4 py-2 font-medium transition " +
                  (view === v
                    ? "bg-august-crimson text-white shadow-md"
                    : "text-august-ink/70 hover:bg-gray-100")
                }
              >
                {v === "home" ? "Home" : "Manager Dashboard"}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {view === "dashboard" ? (
            <motion.div
              key="dash"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Dashboard />
            </motion.div>
          ) : (
            <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <section className="mx-auto max-w-5xl px-6 pb-10 pt-20 text-center">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-5 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white/70 px-4 py-1.5 text-xs font-semibold text-august-crimson shadow-sm"
                >
                  <span className="h-2 w-2 animate-pulse rounded-full bg-august-crimson" />
                  AI customer support · powered by Augustinnovate
                </motion.div>
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="font-display text-5xl font-bold leading-[1.05] text-august-ink md:text-7xl"
                >
                  Transform your business with{" "}
                  <span className="brand-gradient-text">smart technology.</span>
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mx-auto mt-6 max-w-2xl text-lg text-august-ink/70"
                >
                  Meet August Assist — our AI support agent. It answers questions
                  about Procesync and mono-dev, explains them with simple visuals,
                  and raises a Jira ticket only when the team is truly needed.
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mt-8 flex flex-wrap justify-center gap-3"
                >
                  <a
                    href="#procesync"
                    className="btn-glow rounded-full px-7 py-3 text-sm font-semibold text-white"
                  >
                    Explore our products
                  </a>
                  <button
                    onClick={() => setView("dashboard")}
                    className="rounded-full border border-august-crimson px-7 py-3 text-sm font-semibold text-august-crimson transition hover:bg-gray-50"
                  >
                    View the dashboard
                  </button>
                </motion.div>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-4 text-xs text-august-ink/50"
                >
                  👉 Tap the chat bubble at the bottom-right to try it.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mt-10 flex flex-col items-center gap-3"
                >
                  <span className="text-[11px] uppercase tracking-widest text-august-ink/40">
                    Knows everything about
                  </span>
                  <div className="flex items-center gap-6 opacity-80">
                    {[
                      { logo: "/logos/procesync.svg", name: "Procesync" },
                      { logo: "/logos/mono-dev.svg", name: "mono-dev" },
                    ].map((p) => (
                      <div key={p.name} className="flex items-center gap-2">
                        <img src={p.logo} alt={p.name} className="h-6 w-6 object-contain" />
                        <span className="font-display text-sm font-bold text-august-ink/70">
                          {p.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </section>

              <section className="mx-auto max-w-5xl px-6 py-10">
                <div className="glass grid grid-cols-2 gap-6 rounded-3xl p-8 md:grid-cols-4">
                  {STATS.map((s, i) => (
                    <motion.div
                      key={s.label}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08 }}
                      className="text-center"
                    >
                      <div className="font-display text-4xl font-bold text-august-crimson">
                        {s.value}
                      </div>
                      <div className="mt-1 text-xs text-august-ink/60">{s.label}</div>
                    </motion.div>
                  ))}
                </div>
              </section>

              <div id="procesync">
                <ProductSection
                  eyebrow="Our product"
                  title="Procesync"
                  logo="/logos/procesync.svg"
                  accent="#bf2051"
                  description="AI that reads your finance paperwork. Procesync pulls data from invoices and purchase orders with over 99% accuracy and sends it straight into your accounting system."
                  points={[
                    "Reads invoices, POs and trade documents",
                    "99%+ accuracy, under a minute per document",
                    "Connects to SAP, Oracle, QuickBooks and more",
                    "Exports to Excel, CSV, JSON or API",
                  ]}
                  link="https://procesync.ai/"
                  previewHost="procesync.ai"
                  previewTitle="AI-powered document processing platform"
                  previewDescription="Procesync extracts data from business documents with high accuracy and syncs it into your enterprise systems."
                  previewMedia="/demos/procesync-demo.mp4"
                  previewRows={[
                    "Invoice captured in 48s",
                    "PO match #2290",
                    "Synced to SAP ERP",
                  ]}
                />
              </div>

              <ProductSection
                reverse
                eyebrow="Our product"
                title="mono-dev"
                logo="/logos/mono-dev.svg"
                accent="#771333"
                description="Build and control your own Accounts Payable workflow instead of depending on a vendor. mono-dev handles capture, matching, approvals and a full audit trail."
                points={[
                  "Invoice capture and GL coding",
                  "PO and three-way matching",
                  "Approval routing with your own limits",
                  "Full audit trail for compliance",
                ]}
                link="https://mono-dev.procesync.ai/"
                previewHost="mono-dev.procesync.ai"
                previewTitle="Finance automation your team builds and owns"
                previewDescription="Design accounts payable workflows once, let AI run them, and keep approvals with your people."
                previewMedia="/demos/monodev-demo.gif"
                previewRows={[
                  "3-way match passed",
                  "Approval routed to L2",
                  "Audit log added",
                ]}
              />

              <section className="mx-auto max-w-6xl px-6 py-16">
                <div className="mb-10 text-center">
                  <span className="eyebrow">How it works</span>
                  <h2 className="mt-3 font-display text-4xl font-bold text-august-ink">
                    From question to tracked ticket
                  </h2>
                  <p className="mt-2 text-august-ink/60">
                    One chat handles the whole journey — automatically.
                  </p>
                </div>
                <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="absolute left-0 right-0 top-9 hidden h-px bg-gradient-to-r from-transparent via-august-petal to-transparent lg:block" />
                  {HOW_STEPS.map((s, i) => (
                    <motion.div
                      key={s.n}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      whileHover={{ y: -6 }}
                      className="glass relative rounded-3xl p-6"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-august-crimson to-august-rose font-display text-lg font-bold text-white shadow-lg shadow-august-crimson/30">
                        {s.n}
                      </div>
                      <div className="mt-4 font-display text-lg font-bold text-august-ink">
                        {s.title}
                      </div>
                      <div className="mt-1 text-sm text-august-ink/60">{s.text}</div>
                    </motion.div>
                  ))}
                </div>
              </section>

              <section className="mx-auto max-w-4xl px-6 py-16">
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-august-wine via-august-crimson to-august-rose p-12 text-center text-white shadow-2xl"
                >
                  <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
                  <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
                  <h2 className="relative font-display text-4xl font-bold">
                    Let's build something great.
                  </h2>
                  <p className="relative mx-auto mt-3 max-w-lg text-white/85">
                    Have a question about Procesync or mono-dev? Ask our AI agent now
                    — it never sleeps.
                  </p>
                  <button
                    onClick={() => window.__openChat?.()}
                    className="relative mt-7 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold text-august-crimson shadow-lg transition hover:scale-105"
                  >
                    💬 Chat with August Assist
                  </button>
                </motion.div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating chat bubble — on every section */}
      {view === "home" && <ChatLauncher />}
    </div>
  );
}
