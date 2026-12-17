import type { Analysis } from "@/lib/schema";

const URGENCY_STYLES: Record<Analysis["urgency"]["level"], { badge: string; bar: string; label: string }> = {
  high: { badge: "bg-red-100 text-red-800 ring-red-200", bar: "bg-red-500", label: "High urgency" },
  medium: { badge: "bg-amber-100 text-amber-800 ring-amber-200", bar: "bg-amber-400", label: "Medium urgency" },
  low: { badge: "bg-emerald-100 text-emerald-800 ring-emerald-200", bar: "bg-emerald-500", label: "Low urgency" },
};

export function AnalysisCard({ analysis }: { analysis: Analysis }) {
  const u = URGENCY_STYLES[analysis.urgency.level];
  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className={`h-1.5 ${u.bar}`} aria-hidden />
      <div className="space-y-5 p-6">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Client</p>
            <h2 className="text-lg font-semibold text-slate-900">{analysis.client_name}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700 ring-1 ring-slate-200">
              {analysis.category}
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${u.badge}`}>{u.label}</span>
          </div>
        </header>

        <section>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Summary</p>
          <p className="mt-1 text-slate-800">{analysis.request_summary}</p>
        </section>

        <section className={`rounded-lg px-4 py-3 ring-1 ${u.badge}`}>
          <p className="text-sm">
            <span className="font-semibold">Why {analysis.urgency.level}: </span>
            {analysis.urgency.reason}
          </p>
        </section>

        <section>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Next steps</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-800">
            {analysis.next_steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>

        {analysis.secondary_requests.length > 0 && (
          <section>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Also requested (not urgent)</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {analysis.secondary_requests.map((r, i) => (
                <li key={i} className="rounded-md bg-slate-50 px-2.5 py-1 text-sm text-slate-700 ring-1 ring-slate-200">
                  {r}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
