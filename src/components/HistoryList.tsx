import type { HistoryEntry } from "@/lib/history";

const DOT: Record<string, string> = { high: "bg-red-500", medium: "bg-amber-400", low: "bg-emerald-500" };

export function HistoryList({
  entries,
  activeId,
  onSelect,
  onClear,
}: {
  entries: HistoryEntry[];
  activeId?: number;
  onSelect: (e: HistoryEntry) => void;
  onClear: () => void;
}) {
  if (entries.length === 0) return null;
  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-700">Past analyses</p>
        <button type="button" onClick={onClear} className="text-xs text-slate-500 hover:text-red-600">
          Clear history
        </button>
      </div>
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {entries.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              onClick={() => onSelect(e)}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50 ${e.id === activeId ? "bg-indigo-50" : ""}`}
            >
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[e.analysis.urgency.level]}`} aria-label={`${e.analysis.urgency.level} urgency`} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-slate-800">{e.analysis.client_name}</span>
                <span className="block truncate text-xs text-slate-500">{e.analysis.request_summary}</span>
              </span>
              <span className="shrink-0 text-xs capitalize text-slate-400">{e.analysis.category}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
