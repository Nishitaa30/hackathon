# August Assist

A voice + visual AI support agent for the Augustinnovate website.

It answers customer questions about **Augustinnovate**, **Procesync**, and **mono-dev**,
plays short animated explainers for common topics, and raises a **Jira ticket** when it
cannot help — then lets the customer track that ticket. Managers get a dashboard of ticket
trends and the deflection rate.

> Uses **dummy data only** — no real customer or personal data.

---

## What's inside

```
hack/
├── backend/     Node + Express. The AI brain (Groq), the knowledge base, and Jira.
└── frontend/    React (Vite) + Tailwind + Framer Motion. Chat UI + dashboard.
```

Secrets (Groq key, Jira token) live only on the backend — the browser never sees them.

---

## Before you start

- **Node 18+** and npm (we used Node 22).
- A free **Groq** key — https://console.groq.com  (optional; without it the bot still
  works using simple keyword matching).
- A **Jira** site + API token — optional; without it, tickets use a built-in mock.

---

## Run it locally

Open **two terminals**.

### 1) Backend

```bash
cd backend
cp .env.example .env        # then add your keys (see table below)
npm install
node scripts/seedHistory.js # optional: fills the dashboard with sample data
npm run dev                 # runs on http://localhost:5050
```

On start it prints the mode, e.g. `AI brain: Groq` and `Jira: real sandbox`.

### 2) Frontend

```bash
cd frontend
npm install
npm run dev                 # runs on http://localhost:5173
```

Now open **http://localhost:5173**.

---

## Keys (in `backend/.env`)

| Name | What it is | Needed for |
| --- | --- | --- |
| `GROQ_API_KEY` | Free key from https://console.groq.com | The AI brain |
| `GROQ_MODEL` | Model id, e.g. `openai/gpt-oss-120b` (see console for current list) | The AI brain |
| `JIRA_BASE_URL` | e.g. `https://yourteam.atlassian.net` | Real tickets |
| `JIRA_EMAIL` | The email on your Jira account | Real tickets |
| `JIRA_API_TOKEN` | From https://id.atlassian.com/manage-profile/security/api-tokens | Real tickets |
| `JIRA_PROJECT_KEY` | e.g. `SUP` | Which project tickets go into |

If the Groq key is missing, the bot falls back to keyword matching.
If the Jira values are missing, tickets use a **mock** system — nothing is blocked.

---

## Try it

- Open the chat bubble (bottom-right) and ask *"what is Procesync?"*
- Ask something it can't answer (e.g. *"my invoice export is failing"*) → it raises a ticket.
- Ask *"status of SUP-1234"* to track a ticket.
- Switch to **Manager Dashboard** for trends, tickets and chat history.
