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

export async function createTicket({ summary, description, reporterName }) {
  if (!usingRealJira) {
    mockCounter += 1;
    const key = `${PROJECT_KEY}-${mockCounter}`;
    const ticket = {
      key,
      status: "To Do",
      summary,
      description,
      reporterName: reporterName || "Website visitor",
      url: `https://mock.jira.local/browse/${key}`,
      createdAt: new Date().toISOString(),
    };
    mockTickets.set(key, ticket);
    return { key, status: ticket.status, url: ticket.url };
  }

  const res = await fetch(`${BASE_URL}/rest/api/3/issue`, {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      fields: {
        project: { key: PROJECT_KEY },
        summary,
        issuetype: { name: "Task" },
        description: {
          type: "doc",
          version: 1,
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: description }],
            },
          ],
        },
      },
    }),
  });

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
