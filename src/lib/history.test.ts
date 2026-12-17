import { describe, expect, it } from "vitest";
import { addEntry, HISTORY_LIMIT, parseHistory, type HistoryEntry } from "./history";

const entry = (id: number): HistoryEntry => ({
  id,
  createdAt: "2026-12-17T00:00:00.000Z",
  email: "hello",
  analysis: {
    client_name: "Funke",
    request_summary: "Checkout broken.",
    category: "bug",
    urgency: { level: "high", reason: "Losing sales." },
    next_steps: ["Call", "Fix"],
    secondary_requests: [],
  },
});

describe("history", () => {
  it("returns [] for missing or corrupted storage", () => {
    expect(parseHistory(null)).toEqual([]);
    expect(parseHistory("{not json")).toEqual([]);
    expect(parseHistory('{"a":1}')).toEqual([]);
  });

  it("drops invalid entries but keeps valid ones", () => {
    const raw = JSON.stringify([entry(1), { id: 2, junk: true }]);
    expect(parseHistory(raw).map((e) => e.id)).toEqual([1]);
  });

  it("adds newest first and caps the list", () => {
    let list: HistoryEntry[] = [];
    for (let i = 1; i <= HISTORY_LIMIT + 5; i++) list = addEntry(list, entry(i));
    expect(list).toHaveLength(HISTORY_LIMIT);
    expect(list[0].id).toBe(HISTORY_LIMIT + 5);
  });
});
