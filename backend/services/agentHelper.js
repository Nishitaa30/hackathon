// agent helper - posts a "help for the support agent" comment on each new Jira ticket
import { findRelevantArticles, tokenize } from "./knowledgeBase.js";
import { findSimilarTickets } from "./logs.js";
import { addComment, usingRealJira } from "./jira.js";
import { getClient, hasGroqKey, MODEL } from "./groq.js";

const BASE_URL = process.env.JIRA_BASE_URL;

// simple checklist per triage category
const NEXT_STEPS = {
  bug: [
    "Ask for a screenshot and the exact error message.",
    "Note the time it happened and the document / invoice number, if any.",
    "Try to repeat it in the test account, then pass to Engineering.",
  ],
  integration: [
    "Confirm which system it connects to (Tally, SAP, other ERP) and its version.",
    "Check the last successful sync time.",
    "Check if the connection details or password were changed recently.",
  ],
  billing: [
    "Check the customer's current plan and last invoice.",
    "Confirm the amount or charge they are asking about.",
    "Loop in the Billing team before promising a refund.",
  ],
  access: [
    "Confirm the user's login email and company account.",
    "Check if the user is locked out or missing a role.",
    "Reset access only after confirming the user is genuine.",
  ],
  "how-to": [
    "Share the help article below, if it fits.",
    "Offer a short screen-share call if the steps are not clear.",
  ],
  "feature-request": [
    "Thank the customer and record the business need behind the ask.",
    "Pass to the Product team with the customer's use case.",
  ],
  other: ["Read the question, reply to the customer, and update the triage if it is wrong."],
};

const REPLY_PROMPT = `You help a support agent at Augustinnovate (products: Procesync, mono-dev).
Write two things using ONLY the help articles given. Use simple, polite English for Indian customers.
1. "summary": one sentence saying what the customer needs.
2. "draftReply": a short reply (3-5 sentences) the agent can send to the customer.
   If the articles do not answer it, say the team is looking into it and ask for the details needed.
   Do not promise dates or refunds. Do not invent features. No sign-off name.
Reply with ONLY JSON: {"summary": "...", "draftReply": "..."}`;

async function draftWithAI({ question, articles }) {
  const context = articles.length
    ? articles.map((a) => `TITLE: ${a.title}\nBODY: ${a.body}`).join("\n---\n")
    : "No matching help articles.";
  const completion = await getClient().chat.completions.create({
    model: MODEL,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: REPLY_PROMPT },
      { role: "user", content: `HELP ARTICLES:\n${context}\n\nCUSTOMER MESSAGE:\n${question}` },
    ],
  });
  return JSON.parse(completion.choices[0]?.message?.content || "{}");
}

function draftWithTemplate({ question, articles }) {
  const top = articles[0];
  return {
    summary: `Customer asked: "${question.slice(0, 150)}"`,
    draftReply: top
      ? `Thank you for reaching out. This help article should help: ${top.title} (${top.link}). ` +
        `If it does not solve the problem, please reply with a few more details and we will look into it right away.`
      : `Thank you for reaching out. Our team is looking into this. ` +
        `Could you please share a few more details, such as a screenshot or the steps you followed? This will help us solve it faster.`,
  };
}

export async function buildHelperNote({ ticketKey, question, summary, triage }) {
  const text = question || summary;
  const articles = findRelevantArticles(text, 3);
  const similar = findSimilarTickets({
    words: tokenize(text),
    category: triage?.category,
    excludeKey: ticketKey,
  });

  let draft = null;
  if (hasGroqKey()) {
    try {
      draft = await draftWithAI({ question: text, articles });
    } catch (err) {
      console.error("Agent helper AI failed, using template:", err.message);
    }
  }
  if (!draft?.draftReply) draft = draftWithTemplate({ question: text, articles });

  return {
    summary: draft.summary || summary,
    draftReply: draft.draftReply,
    articles,
    similar,
    nextSteps: NEXT_STEPS[triage?.category] || NEXT_STEPS.other,
  };
}

// --- Jira comment (ADF) ---
const txt = (text, marks) => ({ type: "text", text, ...(marks ? { marks } : {}) });
const p = (...content) => ({ type: "paragraph", content });
const heading = (text) => ({ type: "heading", attrs: { level: 4 }, content: [txt(text)] });
const list = (items) => ({
  type: "bulletList",
  content: items.map((content) => ({ type: "listItem", content: [p(...content)] })),
});
const link = (text, href) => txt(text, [{ type: "link", attrs: { href } }]);

export function helperToADF(note) {
  const content = [
    {
      type: "panel",
      attrs: { panelType: "info" },
      content: [p(txt("Agent helper", [{ type: "strong" }]), txt(" — auto notes from August Assist. Please check before using."))],
    },
    heading("Summary"),
    p(txt(note.summary)),
    heading("Draft reply to customer"),
    { type: "blockquote", content: [p(txt(note.draftReply))] },
  ];

  if (note.articles.length) {
    content.push(heading("Help articles"), list(note.articles.map((a) => [link(a.title, a.link)])));
  }

  if (note.similar.length) {
    content.push(
      heading("Similar past tickets"),
      list(
        note.similar.map((t) => [
          usingRealJira ? link(t.key, `${BASE_URL}/browse/${t.key}`) : txt(t.key, [{ type: "strong" }]),
          txt(` (${t.status}) — ${t.question.slice(0, 120)}`),
        ])
      )
    );
  }

  content.push(heading("Next steps"), list(note.nextSteps.map((s) => [txt(s)])));
  return { type: "doc", version: 1, content };
}

// build + post; never throws (the customer already has their ticket)
export async function postAgentHelper({ ticketKey, question, summary, triage }) {
  try {
    const note = await buildHelperNote({ ticketKey, question, summary, triage });
    await addComment(ticketKey, helperToADF(note));
    return note;
  } catch (err) {
    console.error(`Agent helper failed for ${ticketKey}:`, err.message);
    return null;
  }
}
