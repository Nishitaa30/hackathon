// jira helper - falls back to a mock if no creds in .env
const BASE_URL = process.env.JIRA_BASE_URL;
const EMAIL = process.env.JIRA_EMAIL;
const API_TOKEN = process.env.JIRA_API_TOKEN;
const PROJECT_KEY = process.env.JIRA_PROJECT_KEY || "AUG";

export const usingRealJira = Boolean(BASE_URL && EMAIL && API_TOKEN);

// mock store when jira not set up
const mockTickets = new Map();
let mockCounter = 1000;

function authHeader() {
  const token = Buffer.from(`${EMAIL}:${API_TOKEN}`).toString("base64");
  return `Basic ${token}`;
}

function para(text, bold = false) {
  return {
    type: "paragraph",
    content: [{ type: "text", text, ...(bold ? { marks: [{ type: "strong" }] } : {}) }],
  };
}

function buildDescription(description, triage) {
  const content = [para(description)];
  if (triage) {
    content.push(
      para("Smart triage (August Assist)", true),
      {
        type: "bulletList",
        content: [
          `Category: ${triage.category}`,
          `Product: ${triage.product}`,
          `Priority: ${triage.priority}`,
          `Customer mood: ${triage.sentiment}`,
          `Suggested team: ${triage.team}`,
          `Why: ${triage.reason || "-"}`,
          `Decided by: ${triage.source === "ai" ? "AI" : "keyword rules"}`,
        ].map((line) => ({ type: "listItem", content: [para(line)] })),
      }
    );
  }
  return { type: "doc", version: 1, content };
}

async function postIssue(fields) {
  return fetch(`${BASE_URL}/rest/api/3/issue`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ fields }),
  });
}

export async function createTicket({ summary, description, reporterName, triage }) {
  if (!usingRealJira) {
    mockCounter += 1;
    const key = `${PROJECT_KEY}-${mockCounter}`;
    const ticket = {
      key,
      status: "To Do",
      summary,
      description,
      triage: triage || null,
      reporterName: reporterName || "Website visitor",
      url: `https://mock.jira.local/browse/${key}`,
      createdAt: new Date().toISOString(),
    };
    mockTickets.set(key, ticket);
    return { key, status: ticket.status, url: ticket.url };
  }

  const fields = {
    project: { key: PROJECT_KEY },
    summary,
    issuetype: { name: "Task" },
    description: buildDescription(description, triage),
  };
  if (triage) {
    fields.labels = triage.labels;
    fields.priority = { name: triage.priority };
  }

  let res = await postIssue(fields);

  // some projects do not allow setting priority or labels on create -
  // retry without them so the ticket still gets raised (triage stays in the description)
  if (res.status === 400 && triage) {
    const text = await res.text();
    console.warn("Jira rejected triage fields, retrying without them:", text);
    delete fields.priority;
    if (/labels/i.test(text)) delete fields.labels;
    res = await postIssue(fields);
    if (res.status === 400 && fields.labels) {
      delete fields.labels;
      res = await postIssue(fields);
    }
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Jira create failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  return {
    key: data.key,
    status: "To Do",
    url: `${BASE_URL}/browse/${data.key}`,
  };
}

// post a comment (ADF body) on a ticket
export async function addComment(key, body) {
  if (!usingRealJira) {
    const ticket = mockTickets.get(key);
    if (ticket) (ticket.comments ||= []).push(body);
    return { ok: true, mock: true };
  }

  const res = await fetch(`${BASE_URL}/rest/api/3/issue/${key}/comment`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ body }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Jira comment failed (${res.status}): ${text}`);
  }
  return { ok: true };
}

export async function getTicketStatus(key) {
  if (!usingRealJira) {
    const ticket = mockTickets.get(key);
    if (!ticket) return null;
    return { key, status: ticket.status, url: ticket.url, summary: ticket.summary };
  }

  const res = await fetch(`${BASE_URL}/rest/api/3/issue/${key}?fields=status,summary`, {
    headers: {
      Authorization: authHeader(),
      Accept: "application/json",
    },
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Jira status failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  return {
    key: data.key,
    status: data.fields?.status?.name || "Unknown",
    summary: data.fields?.summary || "",
    url: `${BASE_URL}/browse/${data.key}`,
  };
}
