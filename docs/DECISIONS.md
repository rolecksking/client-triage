# Decision log

Running log of assumptions, trade-offs and AI corrections. Feeds SUBMISSION.md.

| # | Decision / assumption | Why |
|---|------------------------|-----|
| 1 | Next.js + Vercel + Zod + Claude Haiku | One repo, one deploy, built-in API routes; Haiku is fast and cheap for extraction |
| 2 | `urgency` is an object `{level, reason}` | The brief asks for level plus a one-line reason; an object keeps them together and easy to validate |
| 3 | Added `secondary_requests` field | Emails often contain several asks; keeps "Apple Pay" visible without changing category or urgency |
| 4 | Retry once, sending the Zod error back to the model | A targeted retry fixes most schema slips; the brief allows exactly one retry |
| 5 | History stored in localStorage | The brief says saving in the browser is fine; no database needed |
| 6 | `@types/node` bumped from ^20 to ^26 | The starter's pin conflicted with Vitest's peer range; matches the installed Node v26 |
