"use client";

import { useState } from "react";
import ResultsPanel from "@/components/ResultsPanel";

export type Recommendation = {
  subreddit: string;
  confidence: "high" | "medium" | "low";
  suggested_title: string;
  angle: string;
  warning?: string;
};

export type Story = {
  title: string;
  summary: string;
  recommendations: Recommendation[];
};

export type AnalysisResult = {
  newsletter_summary: string;
  stories: Story[];
};

const PLACEHOLDER = `Paste the full text of the Power Insider newsletter here...

Example:
---
OIL WATCH: Crude prices fell for a third straight session Tuesday, with WTI dropping below $72 a barrel...

FED SIGNALS: Jerome Powell signaled the Fed is in no rush to cut rates, citing persistent services inflation...`;

export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function analyze() {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error — is the server running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#FF4500] flex items-center justify-center text-white font-bold text-sm">
            r/
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Power Insider → Reddit</h1>
            <p className="text-xs text-gray-400">Subreddit distribution assistant</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Input section */}
        <section className="space-y-3">
          <label className="block text-sm font-medium text-gray-300">
            Newsletter content
          </label>
          <textarea
            className="w-full h-64 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm text-gray-100 placeholder-gray-600 resize-none focus:outline-none focus:ring-2 focus:ring-[#FF4500] focus:border-transparent font-mono"
            placeholder={PLACEHOLDER}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">
              {text.length > 0
                ? `${text.length} characters`
                : "Paste the full newsletter text above"}
            </span>
            <button
              onClick={analyze}
              disabled={loading || text.trim().length < 50}
              className="px-5 py-2 bg-[#FF4500] hover:bg-[#e03d00] disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? "Analyzing…" : "Analyze newsletter"}
            </button>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="bg-red-950 border border-red-800 text-red-300 rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-3"
              >
                <div className="h-4 bg-gray-800 rounded w-1/3" />
                <div className="h-3 bg-gray-800 rounded w-2/3" />
                <div className="flex gap-2 pt-2">
                  <div className="h-16 bg-gray-800 rounded-lg w-1/3" />
                  <div className="h-16 bg-gray-800 rounded-lg w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results */}
        {result && <ResultsPanel result={result} />}
      </main>
    </div>
  );
}
