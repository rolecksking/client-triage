# Prompt log and timing

## Key prompts I gave Claude Code

1. **"Do you understand this brief?"** (with the full brief pasted). Claude restated it, listed its assumptions, and pointed out the trap before any code: Funke's email contains a high-urgency bug *and* a low-priority feature request (Apple Pay).
2. **"You will build it, I will review it. Set up a folder and the environment, and a professional engineering procedure for this type of task. Let's review along the way."** This produced `PROCEDURE.md` (stages with a review gate at each), `docs/PLAN.md` (stack, data format, time budget) and `docs/DECISIONS.md` (a running log).
3. **"Must it be an Anthropic key, or can a free Gemini key work?" → "Yes, switch to Gemini."** Claude listed the models available on my key instead of guessing a name, then timed the candidates.
4. **"Yes, create the repo. I'll do option a."** Public GitHub repo; I logged in to Vercel myself so Claude could deploy and set the key.
5. **"Proceed" / "Proceed with all remaining."** The change request, the history, then the write-up, each demoed before moving on.

## What went wrong and how it was fixed

| Problem | Fix | Caught by |
|---|---|---|
| Default Gemini settings took **32 s** per call | Measured 4 model/setting combinations; minimal "thinking" takes ~1 s with the same answer | Claude (timing) |
| Free tier returned **503 "high demand"** on the first test | Falls back to a second model, only on overload or rate-limit errors | Claude |
| `export const runtime = "nodejs"` broke the build on Next.js 16 | Removed it (Node is the default) | The build error |
| First live deploy: every AI call failed | The key had been stored in Vercel with an invisible BOM character from a PowerShell pipe. Re-saved; the code now strips it | Claude, from the Vercel logs |
| Redeploys **blocked** by Vercel ("commit author doesn't have permission") | Placeholder git email changed to my GitHub noreply address; **I connected GitHub to Vercel** | Claude diagnosed; I fixed the account link |
| A UI test passed too early (it matched Next's hidden route announcer instead of the error box) | Matched the visible error text instead | Claude, from the screenshot |

## Timing (from git commit times; T+0 = start)

| Time | Done |
|---|---|
| T+4  | Project set up; plan and procedure written |
| T+14 | API working: Zod schema, Gemini call, validate → retry once → error; 10 unit tests |
| T+18 | UI working locally: card, colour-coded urgency, loading and error states |
| T+25 | Public repo pushed and first Vercel deploy, but AI calls failed live (key issue) |
| **35 min** | **All must-haves working locally and in a public repo. The live URL loaded, but the AI calls were still failing:** the key was fixed, and the redeploy was waiting on Vercel/GitHub account linking |
| T+44 | Live site fully working; verified on the live URL |
| T+47 | **Change request (Draft reply) done**, deployed and tested live |
| T+50 | Should-have: history in the browser |
| T+52 | Write-up |
| **60 min** | **Everything finished**, including the change request and both should-haves |

**Not done:** login, a shared database, rate limiting, a paid model tier and an evaluation set (see Trade-offs in SUBMISSION.md).

**Note:** the times include pauses while I reviewed each stage. I read the change request early, because it came in the same paste as the brief; it was still built only after the must-haves were deployed.
