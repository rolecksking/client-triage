import { z } from "zod";
import { AnalysisSchema } from "./schema";

/** Past analyses, saved in the browser (localStorage). Entries are validated on load, so stale or corrupted data is dropped instead of crashing the page. */

export const HISTORY_KEY = "triage-history-v1";
export const HISTORY_LIMIT = 20;

const EntrySchema = z.object({
  id: z.number(),
  createdAt: z.string(),
  email: z.string(),
  analysis: AnalysisSchema,
});
export type HistoryEntry = z.infer<typeof EntrySchema>;

export function parseHistory(raw: string | null): HistoryEntry[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.flatMap((item) => {
      const r = EntrySchema.safeParse(item);
      return r.success ? [r.data] : [];
    });
  } catch {
    return [];
  }
}

/** Newest first, capped. */
export function addEntry(list: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  return [entry, ...list.filter((e) => e.id !== entry.id)].slice(0, HISTORY_LIMIT);
}

export function loadHistory(): HistoryEntry[] {
  try {
    return parseHistory(localStorage.getItem(HISTORY_KEY));
  } catch {
    return []; // storage disabled (private mode etc.)
  }
}

export function saveHistory(list: HistoryEntry[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch {
    /* quota / disabled: history is a nice-to-have, never block the main flow */
  }
}
