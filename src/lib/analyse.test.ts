import { describe, expect, it, vi } from "vitest";
import { analyseEmail, parseAnalysis } from "./analyse";
import { InvalidOutputError } from "./errors";
import { withBrokenOutputs, type Generate } from "./llm";

const VALID = {
  client_name: "Funke, Greenleaf Foods",
  request_summary: "Mobile checkout payment page hangs, blocking customer purchases.",
  category: "bug",
  urgency: { level: "high", reason: "Checkout down since Monday, losing sales hourly." },
  next_steps: ["Call Funke today", "Investigate mobile payment page spinner"],
  secondary_requests: ["Add Apple Pay"],
};

/** Fake LLM that returns the given outputs in order. */
function fake(...outputs: string[]) {
  return vi.fn<Generate>(async () => {
    const next = outputs.shift();
    if (next === undefined) throw new Error("fake LLM called too many times");
    return next;
  });
}

describe("parseAnalysis", () => {
  it("accepts valid JSON", () => {
    expect(parseAnalysis(JSON.stringify(VALID)).ok).toBe(true);
  });

  it("strips markdown code fences", () => {
    expect(parseAnalysis("```json\n" + JSON.stringify(VALID) + "\n```").ok).toBe(true);
  });

  it("rejects malformed JSON", () => {
    const r = parseAnalysis('{"client_name": "x"');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/Not valid JSON/);
  });

  it("rejects a category outside the enum", () => {
    const r = parseAnalysis(JSON.stringify({ ...VALID, category: "feature request" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/category/);
  });

  it("rejects fewer than 2 or more than 3 next steps", () => {
    expect(parseAnalysis(JSON.stringify({ ...VALID, next_steps: ["one"] })).ok).toBe(false);
    expect(parseAnalysis(JSON.stringify({ ...VALID, next_steps: ["1", "2", "3", "4"] })).ok).toBe(false);
  });

  it("rejects an urgency without a reason", () => {
    expect(parseAnalysis(JSON.stringify({ ...VALID, urgency: { level: "high" } })).ok).toBe(false);
  });
});

describe("analyseEmail", () => {
  it("returns on the first valid answer without retrying", async () => {
    const gen = fake(JSON.stringify(VALID));
    const res = await analyseEmail("hello there team", gen);
    expect(res.attempts).toBe(1);
    expect(res.analysis.category).toBe("bug");
    expect(gen).toHaveBeenCalledTimes(1);
  });

  it("retries once, feeding back the validation error", async () => {
    const gen = fake("not json at all", JSON.stringify(VALID));
    const res = await analyseEmail("hello there team", gen);
    expect(res.attempts).toBe(2);
    expect(gen).toHaveBeenCalledTimes(2);
    const retryPrompt = gen.mock.calls[1][0].user;
    expect(retryPrompt).toMatch(/previous answer was rejected/i);
    expect(retryPrompt).toMatch(/Not valid JSON/);
  });

  it("throws InvalidOutputError after two invalid answers, and never calls a third time", async () => {
    const gen = fake("nope", JSON.stringify({ ...VALID, category: "urgent" }));
    await expect(analyseEmail("hello there team", gen)).rejects.toBeInstanceOf(InvalidOutputError);
    expect(gen).toHaveBeenCalledTimes(2);
  });

  it("works with the simulate wrapper (broken first call, real second)", async () => {
    const gen = withBrokenOutputs(fake(JSON.stringify(VALID)), 1);
    const res = await analyseEmail("hello there team", gen);
    expect(res.attempts).toBe(2);
  });
});
