// the AI brain (groq)
import Groq from "groq-sdk";

export const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

let client = null;
export function getClient() {
  if (!client) {
    client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return client;
}

export const hasGroqKey = () => Boolean(process.env.GROQ_API_KEY);

export const HERO_TOPICS = ["augustinnovate", "procesync", "mono-dev", "ap", "ar"];

const SYSTEM_PROMPT = `You are "August Assist", the support agent on the Augustinnovate website.
Augustinnovate is a Bengaluru technology company. Its products are Procesync and mono-dev
(AI finance / Accounts Payable document automation). Salesforce support is coming later.

You help two kinds of people at once:
- Someone new who wants a simple explanation.
- Someone technical who wants a specific detail (AP, AR, three-way matching, integrations).

Rules:
- Answer ONLY from the help articles given to you in the context. Do not invent product features.
- Use simple, clear English. Avoid heavy jargon and American slang. Our users are mostly Indian.
- If the question is a broad "what is X" about Augustinnovate, Procesync, mono-dev, AP, or AR,
  set intent to "explain" and name the matching hero topic.
- If you can answer a specific question from the context, set intent to "answer".
- If the context does not contain the answer, or the question is about something our products
  do not do, set intent to "escalate" and write a short friendly message that offers to raise
  a support ticket. Never guess an answer you are unsure of.

You MUST reply with ONLY a JSON object, no extra text, in this exact shape:
{
  "intent": "explain" | "answer" | "escalate",
  "heroTopic": one of ["augustinnovate","procesync","mono-dev","ap","ar"] or null,
  "message": "what to say to the user (plain text, friendly, a few sentences)",
  "articleLink": the best article link from context or null,
  "ticketSummary": short ticket title if intent is escalate, else null
}`;

export async function askBrain({ question, context }) {
  const contextText =
    context.length > 0
      ? context
          .map(
            (c) =>
              `TITLE: ${c.article.title}\nTOPIC: ${c.article.topic}\nLINK: ${c.article.link}\nBODY: ${c.article.body}`
          )
          .join("\n---\n")
      : "No matching help articles were found.";

  const completion = await getClient().chat.completions.create({
    model: MODEL,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `CONTEXT (help articles):\n${contextText}\n\nUSER QUESTION:\n${question}`,
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content || "{}";
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    
    parsed = {
      intent: "escalate",
      heroTopic: null,
      message:
        "I could not understand that fully. I can raise a support ticket so our team can help you.",
      articleLink: null,
      ticketSummary: "Unclassified customer question",
    };
  }

  
  if (parsed.heroTopic && !HERO_TOPICS.includes(parsed.heroTopic)) {
    parsed.heroTopic = null;
  }
  return parsed;
}
