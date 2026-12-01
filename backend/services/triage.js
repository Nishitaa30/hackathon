// smart triage - sorts a new ticket before it goes to Jira
// uses groq if a key is set, else simple keyword rules
import { getClient, hasGroqKey, MODEL } from "./groq.js";

export const CATEGORIES = ["bug", "how-to", "billing", "integration", "access", "feature-request", "other"];
export const PRODUCTS = ["procesync", "mono-dev", "augustinnovate", "general"];
export const PRIORITIES = ["Highest", "High", "Medium", "Low"];
export const SENTIMENTS = ["angry", "worried", "neutral", "positive"];

// which team picks up each category
const TEAM_FOR = {
  bug: "Engineering",
  integration: "Integrations",
  billing: "Billing",
  access: "Product Support",
  "how-to": "Product Support",
  "feature-request": "Product team",
  other: "Product Support",
};

const TRIAGE_PROMPT = `You triage customer support tickets for Augustinnovate
(products: Procesync and mono-dev, AI finance / Accounts Payable automation).

Pick:
- category: one of ${JSON.stringify(CATEGORIES)}
  bug = something is broken or giving wrong results; how-to = needs help using it;
  billing = invoices, plans, payments to us; integration = ERP / Tally / SAP / API / email links;
  access = login, password, user rights; feature-request = asks for something new.
- product: one of ${JSON.stringify(PRODUCTS)}
- priority: one of ${JSON.stringify(PRIORITIES)}
  Highest = system down, payments blocked, data loss or wrong money amounts, many users hit.
  High = a key task is blocked for this customer, or the customer is very upset.
  Medium = normal problem with a workaround. Low = question, idea or small issue.
- sentiment: one of ${JSON.stringify(SENTIMENTS)}
- reason: one short sentence (max 20 words) on why you picked this priority.

Reply with ONLY a JSON object: {"category","product","priority","sentiment","reason"}`;

const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

function finalize(raw, source) {
  const category = pick(raw.category, CATEGORIES, "other");
  const product = pick(raw.product, PRODUCTS, "general");
  const priority = pick(raw.priority, PRIORITIES, "Medium");
  const sentiment = pick(raw.sentiment, SENTIMENTS, "neutral");
  return {
    category,
    product,
    priority,
    sentiment,
    team: TEAM_FOR[category],
    reason: String(raw.reason || "").slice(0, 200),
    labels: ["august-assist", `triage-${category}`, `product-${product}`, `team-${TEAM_FOR[category].toLowerCase().replace(/\s+/g, "-")}`],
    source, // "ai" or "rules"
  };
}

// keyword fallback - also used if the AI call fails
function ruleTriage(text) {
  const t = text.toLowerCase();
  const has = (re) => re.test(t);

  let category = "other";
  if (has(/\b(error|bug|broken|crash|fail|not working|wrong|stuck|down|issue)\b/)) category = "bug";
  else if (has(/\b(tally|sap|erp|api|integrat|sync|webhook|zoho|oracle)\b/)) category = "integration";
  else if (has(/\b(bill|invoice from you|plan|pricing|payment to|subscription|refund|charge)\b/)) category = "billing";
  else if (has(/\b(login|log in|password|otp|access|permission|locked|sso)\b/)) category = "access";
  else if (has(/\b(feature|can you add|would be nice|request|support for)\b/)) category = "feature-request";
  else if (has(/\b(how|where|what|can i|guide|steps)\b/)) category = "how-to";

  let product = "general";
  if (has(/procesync/)) product = "procesync";
  else if (has(/mono-?dev/)) product = "mono-dev";
  else if (has(/augustinnovate|august/)) product = "augustinnovate";

  let sentiment = "neutral";
  if (has(/\b(angry|worst|terrible|useless|frustrat|ridiculous|unacceptable)\b/)) sentiment = "angry";
  else if (has(/\b(urgent|asap|immediately|worried|deadline|today)\b/)) sentiment = "worried";

  let priority = "Medium";
  let reason = "Normal request.";
  if (has(/\b(down|outage|all users|data loss|payment(s)? (blocked|failed|stuck)|wrong amount|duplicate payment)\b/)) {
    priority = "Highest";
    reason = "Looks like an outage, data or money problem.";
  } else if (category === "bug" || category === "access" || sentiment !== "neutral") {
    priority = "High";
    reason = sentiment !== "neutral" ? "Customer sounds upset or under time pressure." : "Customer is blocked by a problem.";
  } else if (category === "feature-request" || category === "how-to") {
    priority = "Low";
    reason = "Question or idea, nothing is blocked.";
  }

  return finalize({ category, product, priority, sentiment, reason }, "rules");
}

export async function triageTicket({ question, summary }) {
  const text = [summary, question].filter(Boolean).join("\n");
  if (!hasGroqKey()) return ruleTriage(text);

  try {
    const completion = await getClient().chat.completions.create({
      model: MODEL,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: TRIAGE_PROMPT },
        { role: "user", content: `TICKET TITLE: ${summary}\n\nCUSTOMER MESSAGE:\n${question || summary}` },
      ],
    });
    const raw = JSON.parse(completion.choices[0]?.message?.content || "{}");
    return finalize(raw, "ai");
  } catch (err) {
    console.error("Triage AI failed, using rules:", err.message);
    return ruleTriage(text);
  }
}
