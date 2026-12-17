# Plan: Client Request Triage

## Goal

Paste a client email and get a structured, validated triage card. Must-haves first, then deploy, then extras, then the minute-35 change request.

## Stack

- **Next.js (App Router) + TypeScript + Tailwind:** UI and API route in one repo, with a one-click Vercel deploy.
- **Zod:** schema validation; the schema also produces the TypeScript type.
- **Anthropic Claude API** (`claude-haiku-5-5`: fast and cheap, enough for extraction). The key is used only on the server.
- **Vitest:** unit tests for the validate and retry logic, using a fake LLM.
- **Vercel:** live URL. **GitHub:** public repo.

## Data contract

```ts
{
  client_name: string,
  request_summary: string,            // one sentence
  category: "bug" | "new feature" | "question" | "complaint",
  urgency: { level: "low" | "medium" | "high", reason: string },
  next_steps: string[]                // 2–3 items
  secondary_requests: string[]        // addition: e.g. "Apple Pay"; never affects category/urgency
}
```

`secondary_requests` is my addition so that requests like Apple Pay are captured without being allowed to change the classification. Category and urgency describe the **most urgent** request.

## Steps and time budget (60 min)

| Min | Step |
|-----|------|
| 0–5   | Brief, plan, set up *(done)* |
| 5–15  | `schema.ts` + `llm.ts` (prompt, JSON parse, Zod validate, retry once with the error) + unit tests |
| 15–20 | `POST /api/analyse` with error mapping: missing key, LLM failure, invalid after retry |
| 20–28 | UI: textarea, Analyse button, colour-coded result card, error box |
| 28–35 | Push to a public GitHub repo, deploy to Vercel, check the live URL on the test email |
| 35–45 | Change request: `POST /api/reply` + "Draft reply" button + copy button (added beside the existing code, no edits to the analyse path) |
| 45–52 | Should-haves: loading state, localStorage history, friendly messages |
| 52–60 | `SUBMISSION.md`, self-score |

Note: the change request is scheduled at minute 35 as the brief says. The loading state and friendly errors are partly built into the core UI anyway, since they come almost for free.

## Acceptance check

Funke's email gives: category **bug**, urgency **high** (checkout down, losing sales, wants a call today), Apple Pay listed under `secondary_requests` or `next_steps`, and urgency **not** driven by Apple Pay.

## Needed from the reviewer

1. An Anthropic API key (or another provider's) to put in `.env.local` and Vercel.
2. Vercel: log in once (`npx vercel login`) or import the GitHub repo in the Vercel dashboard.
3. Approval to create a **public** repo `client-triage` under `rolecksking`.
