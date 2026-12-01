# August Assist

A voice + visual AI support agent for the Augustinnovate website.

It answers customer questions about **Augustinnovate**, **Procesync**, and **mono-dev**,
plays short animated explainers for common topics, and raises a **Jira ticket** when it
cannot help — then lets the customer track that ticket. Managers get a dashboard of ticket
trends and the deflection rate.

> Built for a hackathon. Uses **dummy data only** — no real customer or personal data.

---

## What is inside

```
hack/
├── backend/     Node.js + Express. Holds the AI brain (Groq) and Jira integration.
└── frontend/    React (Vite) + Tailwind + Framer Motion. The chat UI and dashboard.
```

The backend keeps all secrets (the Groq key, the Jira token). The browser never sees them.

---

## Quick start

You need two terminals.

**1. Backend**

```bash
cd backend
cp .env.example .env     # then fill in your keys (see below)
npm install
npm run dev              # starts on http://localhost:5050
```

**2. Frontend**

```bash
cd frontend
npm install
npm run dev              # starts on http://localhost:5173
```

Open http://localhost:5173 in your browser.

---

## Keys you need (in `backend/.env`)

| Name | What it is | Needed for |
| --- | --- | --- |
| `GROQ_API_KEY` | Free key from https://console.groq.com | The AI brain |
| `JIRA_BASE_URL` | e.g. `https://yourteam.atlassian.net` | Creating real tickets |
| `JIRA_EMAIL` | The email of your Jira account | Creating real tickets |
| `JIRA_API_TOKEN` | From https://id.atlassian.com/manage-profile/security/api-tokens | Creating real tickets |
| `JIRA_PROJECT_KEY` | e.g. `AUG` or `SUP` | Which project tickets go into |

If the Jira values are missing, the app automatically falls back to a **mock** ticket
system, so nothing is blocked. Fill them in later to switch to real tickets.

---

© 2026 Augustinnovate Pvt. Ltd.
