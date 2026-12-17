import { NextResponse } from "next/server";
import { analyseEmail } from "@/lib/analyse";
import { AnalyseRequestSchema } from "@/lib/schema";
import { InvalidOutputError, LlmError, MissingKeyError } from "@/lib/errors";
import { geminiGenerate, withBrokenOutputs } from "@/lib/llm";

export const maxDuration = 30;

/**
 * POST /api/analyse  { email: string, simulate?: "invalid_once" | "invalid_always" }
 * `simulate` forces broken model output to demonstrate the retry / error path.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return error(400, "bad_request", "Request body must be JSON.");
  }

  const parsed = AnalyseRequestSchema.safeParse(body);
  if (!parsed.success) return error(400, "bad_request", parsed.error.issues[0]?.message ?? "Invalid request.");

  const simulate = (body as { simulate?: string }).simulate;

  try {
    let generate = geminiGenerate();
    if (simulate === "invalid_once") generate = withBrokenOutputs(generate, 1);
    if (simulate === "invalid_always") generate = withBrokenOutputs(generate, 2);

    const { analysis, attempts } = await analyseEmail(parsed.data.email, generate);
    return NextResponse.json({ analysis, attempts });
  } catch (e) {
    if (e instanceof MissingKeyError) {
      console.error(e.message);
      return error(500, e.code, "The AI key isn't set up on the server yet. Ask an admin to add GEMINI_API_KEY.");
    }
    if (e instanceof InvalidOutputError) {
      console.error(e.message, e.details);
      return error(502, e.code, "The AI gave an unusable answer twice. Please try again, or triage this one by hand.");
    }
    if (e instanceof LlmError) {
      console.error(e.message);
      return error(502, e.code, "The AI service is unavailable right now. Please try again in a minute.");
    }
    console.error(e);
    return error(500, "internal", "Something went wrong on our side. Please try again.");
  }
}

function error(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}
