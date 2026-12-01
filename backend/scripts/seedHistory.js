// seed some dummy chat history for the dashboard
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const LOGS_PATH = join(__dirname, "..", "data", "logs.json");

const SAMPLES = [
  { topic: "procesync", intent: "explain", q: "What is Procesync?" },
  { topic: "procesync", intent: "answer", q: "Does Procesync do GST checks?" },
  { topic: "procesync", intent: "answer", q: "Can it pull invoices from Google Drive?" },
  { topic: "procesync", intent: "answer", q: "Can Procesync post to Tally?" },
  { topic: "procesync", intent: "answer", q: "Does it read multi-page invoices?" },
  { topic: "procesync", intent: "answer", q: "Can Procesync send data to Salesforce?" },
  { topic: "ap", intent: "explain", q: "What is Accounts Payable?" },
  { topic: "ap", intent: "answer", q: "What is 3-way matching?" },
  { topic: "ap", intent: "answer", q: "Does it handle credit notes?" },
  { topic: "ap", intent: "answer", q: "What is a purchase order?" },
  { topic: "ar", intent: "explain", q: "What is Accounts Receivable?" },
  { topic: "ar", intent: "answer", q: "What is proof of delivery?" },
  { topic: "ar", intent: "answer", q: "Does it handle collections?" },
  { topic: "mono-dev", intent: "explain", q: "What is mono-dev?" },
  { topic: "mono-dev", intent: "answer", q: "How does approval routing work?" },
  { topic: "augustinnovate", intent: "explain", q: "What is Augustinnovate?" },
  { topic: "augustinnovate", intent: "answer", q: "Where are you located?" },
  
  { topic: "other", intent: "escalate", q: "Customer unable to login", ticketKey: "SUP-4" },
  { topic: "other", intent: "escalate", q: "Payment failed during checkout", ticketKey: "SUP-5" },
  { topic: "other", intent: "escalate", q: "Invoice download not working", ticketKey: "SUP-6" },
  { topic: "other", intent: "escalate", q: "Need access to Freshdesk", ticketKey: "SUP-18" },
  { topic: "other", intent: "escalate", q: "Not able to submit login page", ticketKey: "SUP-19" },
  { topic: "other", intent: "escalate", q: "Password reset email delayed", ticketKey: "SUP-20" },
  { topic: "other", intent: "escalate", q: "Unable to submit contact form", ticketKey: "SUP-21" },
  { topic: "ap", intent: "escalate", q: "Invoice amount is incorrect", ticketKey: "SUP-22" },
  { topic: "other", intent: "escalate", q: "User cannot access company account", ticketKey: "SUP-23" },
  { topic: "other", intent: "escalate", q: "Customer profile update is not saving", ticketKey: "SUP-24" },
  { topic: "other", intent: "escalate", q: "Dashboard is loading slowly", ticketKey: "SUP-25" },
  { topic: "other", intent: "escalate", q: "Email notification was not received", ticketKey: "SUP-26" },
  { topic: "procesync", intent: "escalate", q: "Salesforce synchronization failed", ticketKey: "SUP-27" },
  { topic: "other", intent: "escalate", q: "Incorrect customer information displayed", ticketKey: "SUP-28" },
  { topic: "other", intent: "escalate", q: "Job application submission issue", ticketKey: "SUP-30" },
  { topic: "procesync", intent: "escalate", q: "Report export is not working", ticketKey: "SUP-31" },
  
  { topic: "other", intent: "escalate", q: "Do you sell laptops?" },
  { topic: "other", intent: "escalate", q: "Can Procesync file my tax return?" },
];

const SHORT_ANSWER = "Here is the information you asked for.";

const TICKET_STATUS = {
  "SUP-4": "Done",
  "SUP-5": "Done",
  "SUP-6": "Done",
  "SUP-18": "To Do",
  "SUP-19": "To Do",
  "SUP-20": "To Do",
  "SUP-21": "To Do",
  "SUP-22": "To Do",
  "SUP-23": "In Progress",
  "SUP-24": "Done",
  "SUP-25": "In Progress",
  "SUP-26": "To Do",
  "SUP-27": "To Do",
  "SUP-28": "Done",
  "SUP-30": "To Do",
  "SUP-31": "To Do",
};

// real ticket numbers that exist in the sandbox - each used once, spread over days
const REAL_TICKETS = [
  { key: "SUP-4", q: "Customer unable to login", status: "Done" },
  { key: "SUP-5", q: "Payment failed during checkout", status: "Done" },
  { key: "SUP-6", q: "Invoice download not working", status: "Done" },
  { key: "SUP-18", q: "Need access to Freshdesk", status: "To Do" },
  { key: "SUP-19", q: "Not able to submit login page", status: "To Do" },
  { key: "SUP-20", q: "Password reset email delayed", status: "To Do" },
  { key: "SUP-21", q: "Unable to submit contact form", status: "To Do" },
  { key: "SUP-22", q: "Invoice amount is incorrect", status: "To Do" },
  { key: "SUP-23", q: "User cannot access company account", status: "In Progress" },
  { key: "SUP-24", q: "Customer profile update is not saving", status: "Done" },
  { key: "SUP-25", q: "Dashboard is loading slowly", status: "In Progress" },
  { key: "SUP-26", q: "Email notification was not received", status: "To Do" },
  { key: "SUP-27", q: "Salesforce synchronization failed", status: "To Do" },
  { key: "SUP-28", q: "Incorrect customer information displayed", status: "Done" },
  { key: "SUP-30", q: "Job application submission issue", status: "To Do" },
  { key: "SUP-31", q: "Report export is not working", status: "To Do" },
  { key: "SUP-35", q: "Want to know cost of service", status: "To Do" },
  { key: "SUP-37", q: "Do you sell printers", status: "To Do" },
];

const DAYS = 30;
const PER_DAY_BASE = 8;
const now = Date.now();
const DAY_MS = 24 * 60 * 60 * 1000;

const logs = [];
let ticketIdx = 0; // walk through REAL_TICKETS, one per day-ish

for (let d = DAYS; d >= 0; d--) {
  const count = PER_DAY_BASE + ((d * 3) % 6);
  for (let i = 0; i < count; i++) {
    const sample = SAMPLES[(d * 7 + i * 3) % SAMPLES.length];
    const hour = 9 + (i % 9);
    const minute = (i * 13) % 60;
    const at = new Date(now - d * DAY_MS);
    at.setHours(hour, minute, 0, 0);

    const entry = {
      at: at.toISOString(),
      question: sample.q,
      answer: sample.intent === "escalate" ? null : SHORT_ANSWER,
      intent: sample.intent,
      heroTopic: sample.intent === "explain" ? sample.topic : null,
      topic: sample.topic,
      ticketKey: null,
      ticketStatus: null,
    };

    // on escalations, assign the next real ticket (so tickets spread across days)
    if (sample.intent === "escalate" && ticketIdx < REAL_TICKETS.length && i % 4 === 1) {
      const t = REAL_TICKETS[ticketIdx++];
      entry.question = t.q;
      entry.ticketKey = t.key;
      entry.ticketStatus = t.status;
    }

    logs.push(entry);
  }
}

await writeFile(LOGS_PATH, JSON.stringify(logs, null, 2), "utf-8");
console.log(`Seeded ${logs.length} dummy chat entries across ${DAYS} days.`);
console.log(`Tickets created: ${logs.filter((l) => l.ticketKey).length}`);
