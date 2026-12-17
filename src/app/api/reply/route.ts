import { NextResponse } from "next/server";
import { draftReply, InvalidReplyError, ReplyRequestSchema } from "@/lib/reply";
import { LlmError, MissingKeyError } from "@/lib/errors";
import { geminiGenerate } from "@/lib/llm";

export const maxDuration = 30;

/** POST /api/reply  { email, analysis } → { reply } */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = ReplyRequestSchema.safeParse(body);
  if (!parsed.success) return error(400, "bad_request", "Analyse the email first, then draft a reply.");

  try {
    const reply = await draftReply(parsed.data.email, parsed.data.analysis, geminiGenerate());
    return NextResponse.json({ reply });
  } catch (e) {
    console.error(e);
    if (e instanceof MissingKeyError) return error(500, e.code, "The AI key isn't set up on the server yet. Ask an admin to add GEMINI_API_KEY.");
    if (e instanceof InvalidReplyError) return error(502, e.code, "The AI couldn't write a usable reply. Please try again.");
    if (e instanceof LlmError) return error(502, e.code, "The AI service is unavailable right now. Please try again in a minute.");
    return error(500, "internal", "Something went wrong on our side. Please try again.");
  }
}

function error(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}
