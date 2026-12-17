import { describe, expect, it, vi } from "vitest";
import { draftReply, InvalidReplyError } from "./reply";
import type { Analysis } from "./schema";
import type { Generate } from "./llm";

const ANALYSIS: Analysis = {
  client_name: "Funke, Greenleaf Foods",
  request_summary: "Mobile checkout hangs.",
  category: "bug",
  urgency: { level: "high", reason: "Losing sales hourly." },
  next_steps: ["Call Funke today", "Fix checkout"],
  secondary_requests: ["Add Apple Pay"],
};

const GOOD = "Hi Funke,\n\nThanks for flagging the checkout issue. We're investigating now and will call you today.\n\n[Your name]\nDelivery Team";

function fake(...outputs: string[]) {
  return vi.fn<Generate>(async () => outputs.shift() ?? "");
}

describe("draftReply", () => {
  it("returns a valid reply and passes the triage to the model", async () => {
    const gen = fake(GOOD);
    expect(await draftReply("email body here", ANALYSIS, gen)).toBe(GOOD);
    expect(gen.mock.calls[0][0].user).toContain("Add Apple Pay");
    expect(gen.mock.calls[0][0].jsonSchema).toBeUndefined();
  });

  it("retries once when the reply is empty", async () => {
    const gen = fake("", GOOD);
    expect(await draftReply("email body here", ANALYSIS, gen)).toBe(GOOD);
    expect(gen).toHaveBeenCalledTimes(2);
  });

  it("fails after two bad replies", async () => {
    const gen = fake("", "short");
    await expect(draftReply("email body here", ANALYSIS, gen)).rejects.toBeInstanceOf(InvalidReplyError);
    expect(gen).toHaveBeenCalledTimes(2);
  });
});
