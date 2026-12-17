import { TriageApp } from "@/components/TriageApp";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900">Client Request Triage</h1>
        <p className="mt-1 text-slate-600">Paste a client email to get a structured summary the team can act on.</p>
      </header>
      <TriageApp />
    </main>
  );
}
