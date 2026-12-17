"use client";

import { useEffect, useState } from "react";
import type { Analysis } from "@/lib/schema";
import { AnalysisCard } from "./AnalysisCard";
import { DraftReply } from "./DraftReply";
import { HistoryList } from "./HistoryList";
import { addEntry, loadHistory, saveHistory, type HistoryEntry } from "@/lib/history";

const TEST_EMAIL =
  "Hi team, it's Funke from Greenleaf Foods. Since Monday our customers can't complete checkout on the mobile app — the payment page just spins. We're losing sales every hour. Also, when you get a chance, could you add Apple Pay? Please call me today. Thanks, Funke";

type Simulate = "" | "invalid_once" | "invalid_always";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; analysis: Analysis; attempts: number; email: string; id: number };

export function TriageApp() {
  const [email, setEmail] = useState("");
  const [simulate, setSimulate] = useState<Simulate>("");
  const [state, setState] = useState<State>({ status: "idle" });
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const loading = state.status === "loading";

  // Load after mount: localStorage doesn't exist during server rendering.
  useEffect(() => {
    setHistory(loadHistory()); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  function updateHistory(next: HistoryEntry[]) {
    setHistory(next);
    saveHistory(next);
  }

  function showEntry(e: HistoryEntry) {
    setEmail(e.email);
    setState({ status: "done", analysis: e.analysis, attempts: 1, email: e.email, id: e.id });
  }

  async function analyse() {
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/analyse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, ...(simulate ? { simulate } : {}) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.analysis) {
        setState({ status: "error", message: data?.error?.message ?? `Unexpected server response (${res.status}).` });
        return;
      }
      const id = Date.now();
      setState({ status: "done", analysis: data.analysis, attempts: data.attempts, email, id });
      updateHistory(addEntry(history, { id, createdAt: new Date().toISOString(), email, analysis: data.analysis }));
    } catch {
      setState({ status: "error", message: "Couldn't reach the server. Check your connection and try again." });
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <label htmlFor="email" className="text-sm font-medium text-slate-700">
            Client email
          </label>
          <button type="button" onClick={() => setEmail(TEST_EMAIL)} className="text-sm text-indigo-600 hover:underline">
            Use test email
          </button>
        </div>
        <textarea
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Paste the client's email here…"
          rows={12}
          className="w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={analyse}
            disabled={loading || email.trim().length < 10}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />}
            {loading ? "Analysing…" : "Analyse"}
          </button>
          {email && !loading && (
            <button type="button" onClick={() => setEmail("")} className="text-sm text-slate-500 hover:text-slate-700">
              Clear
            </button>
          )}
        </div>

        <details className="rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-600">
          <summary className="cursor-pointer select-none">Testing: simulate bad AI output</summary>
          <p className="mt-2">Forces the model&apos;s answer to be invalid JSON, to show the validate → retry → error path.</p>
          <select
            value={simulate}
            onChange={(e) => setSimulate(e.target.value as Simulate)}
            className="mt-2 rounded-md border border-slate-300 bg-white px-2 py-1"
          >
            <option value="">Off (normal)</option>
            <option value="invalid_once">Invalid once → retry recovers</option>
            <option value="invalid_always">Invalid twice → error shown</option>
          </select>
        </details>

        <HistoryList
          entries={history}
          activeId={state.status === "done" ? state.id : undefined}
          onSelect={showEntry}
          onClear={() => updateHistory([])}
        />
      </section>

      <section aria-live="polite" className="space-y-3">
        <p className="text-sm font-medium text-slate-700">Triage</p>
        {state.status === "idle" && (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            Paste an email and press <strong>Analyse</strong>.
          </div>
        )}
        {state.status === "loading" && (
          <div className="animate-pulse space-y-3 rounded-xl border border-slate-200 bg-white p-6">
            <div className="h-5 w-1/3 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-200" />
            <div className="h-4 w-5/6 rounded bg-slate-200" />
            <div className="h-10 w-full rounded bg-slate-100" />
          </div>
        )}
        {state.status === "error" && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
            <p className="font-semibold">Couldn&apos;t analyse this email</p>
            <p className="mt-1 text-sm">{state.message}</p>
          </div>
        )}
        {state.status === "done" && (
          <>
            <AnalysisCard analysis={state.analysis} />
            {state.attempts > 1 && (
              <p className="text-xs text-slate-500">The first AI answer failed validation; recovered on retry.</p>
            )}
            <DraftReply key={state.id} email={state.email} analysis={state.analysis} />
          </>
        )}
      </section>
    </div>
  );
}
