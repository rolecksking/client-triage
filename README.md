# Client Request Triage

Paste a messy client email and get a structured triage card the delivery team can act on: client, one-line summary, category, colour-coded urgency with a reason, and 2–3 next steps.

**Live:** https://client-triage.vercel.app · **Submission:** [SUBMISSION.md](SUBMISSION.md) · **Decision log:** [docs/DECISIONS.md](docs/DECISIONS.md) · **Prompt log & timing:** [docs/PROMPT_LOG.md](docs/PROMPT_LOG.md)

Also included: **Draft reply** (a short, polite, editable reply with a copy button; `/api/reply`) and **past analyses** saved in the browser.

![Screenshot](docs/screenshot.png)

## How it works

```
page (TriageApp) ──POST /api/analyse──▶ route.ts ──▶ analyse.ts ──▶ llm.ts (Gemini)
                                            │            │
                                            │            └─ JSON.parse → Zod validate → retry once with the error → InvalidOutputError
                                            └─ maps errors to friendly messages (missing key, AI down, invalid output, bad input)
```

- **`src/lib/schema.ts`**: the Zod schema is the single source of truth for the TS type, the validator and the JSON schema sent to Gemini.
- **`src/lib/analyse.ts`**: prompt, parse, validate, one retry with the validation error fed back.
- **`src/lib/llm.ts`**: Gemini call. Tries `gemini-3.5-flash-lite`, then falls back to `gemini-2.5-flash` on overload or rate-limit errors. Minimal thinking keeps it around 1s.
- **Category and urgency describe the most critical request.** Other asks (e.g. "add Apple Pay") go in `secondary_requests` and cannot raise the urgency.

## Run locally

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY
npm run dev                  # http://localhost:3000
npm test                     # unit tests (fake LLM, no key needed)
```

## Testing the invalid-JSON path

Open **"Testing: simulate bad AI output"** on the page, or call the API directly:

```bash
curl -X POST /api/analyse -H 'content-type: application/json' \
  -d '{"email":"...","simulate":"invalid_once"}'    # first answer broken → retry recovers
  # "invalid_always" → both broken → 502 with a friendly error
```
