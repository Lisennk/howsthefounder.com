# How's the founder?

Live at **[howsthefounder.com](https://howsthefounder.com)**.

An anonymous seven-minute check-in for startup founders. Forty-five questions about
the operator, not the company. As you answer, you see — anonymously — how other
founders answered the same question. At the end, a language model writes you a
plan for today, this week, and the next three months, framed the only way that
works on founders: as a performance decision.

**No email. No accounts. No tracking.**

## How it works

- **Frontend** — Vue 3 + Vite. A single-page flow: intro → privacy → questionnaire → plan.
- **API** — Vercel serverless functions in [`api/`](api):
  - `GET /api/stats` — anonymous, aggregated answer distributions (powers the comparisons)
  - `POST /api/submit` — upserts an anonymous answer set as the founder progresses, keyed by a random per-run id, so partial runs still count (skipped entirely if the user opts out)
  - `POST /api/advice` — sends the answers to Claude Opus 4.8 with a structured-output schema and returns the plan
- **Storage** — Postgres via `DATABASE_URL` (one table, auto-created, answers only —
  no IP, user agent, or timestamp beyond row creation). Without a database the app
  still runs; comparisons just degrade to an in-memory, per-instance store.
- **Prompt** — the system prompt and output schema live in
  [`api/_lib/prompt.js`](api/_lib/prompt.js). That file is most of the product.

## Running locally

```bash
npm install
cp .env.example .env   # add your ANTHROPIC_API_KEY
npm run dev            # starts the API dev server (:3001) and Vite (:5173)
```

## Deploying

Deploys as a standard Vite app on Vercel. Set two environment variables:

| Variable | Required | Purpose |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | yes | Plan generation (server-side only) |
| `DATABASE_URL` | recommended | Persistent anonymous storage for the comparison feature |

## Privacy

Responses are stored as a bare set of question-id → answer pairs. There is no
identifier of any kind attached, and the "don't store my answers" checkbox skips
storage entirely. Answers sent to the model are used to generate the response
and not for training.

## A note on what this is not

This is not therapy, a diagnosis, or medical advice. If you're in crisis, call
or text **988** (US) or find your local line at
[findahelpline.com](https://findahelpline.com).
