"use client";

import { useState } from "react";
import type { Analysis } from "@/lib/schema";

type State = { status: "idle" } | { status: "loading" } | { status: "error"; message: string } | { status: "done" };

/** Change request: self-contained. Receives the analysed email + its analysis; owns its own state. */
export function DraftReply({ email, analysis }: { email: string; analysis: Analysis }) {
  const [state, setState] = useState<State>({ status: "idle" });
  const [reply, setReply] = useState("");
  const [copied, setCopied] = useState(false);

  async function draft() {
    setState({ status: "loading" });
    setCopied(false);
    try {
      const res = await fetch("/api/reply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, analysis }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || typeof data?.reply !== "string") {
        setState({ status: "error", message: data?.error?.message ?? `Unexpected server response (${res.status}).` });
        return;
      }
      setReply(data.reply);
      setState({ status: "done" });
    } catch {
      setState({ status: "error", message: "Couldn't reach the server. Check your connection and try again." });
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setState({ status: "error", message: "Couldn't copy automatically. Select the text and copy it manually." });
    }
  }

  const loading = state.status === "loading";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-700">Reply to client</p>
        <button
          type="button"
          onClick={draft}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
        >
          {loading && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-indigo-300 border-t-indigo-700" aria-hidden />}
          {loading ? "Drafting…" : state.status === "done" ? "Redraft" : "Draft reply"}
        </button>
      </div>

      {state.status === "error" && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">
          {state.message}
        </p>
      )}

      {state.status === "done" && (
        <div className="mt-3 space-y-2">
          <textarea
            aria-label="Draft reply"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={14}
            className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <div className="flex items-center gap-3">
            <button type="button" onClick={copy} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
              {copied ? "Copied ✓" : "Copy reply"}
            </button>
            <p className="text-xs text-slate-500">Review and edit before sending. Replace [Your name].</p>
          </div>
        </div>
      )}
    </div>
  );
}
