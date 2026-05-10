"use client";

import { useState } from "react";
import { AnalysisResult, Recommendation, Story } from "@/app/page";

const CONFIDENCE_STYLES = {
  high: "bg-green-900 text-green-300 border-green-700",
  medium: "bg-yellow-900 text-yellow-300 border-yellow-700",
  low: "bg-gray-800 text-gray-400 border-gray-700",
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={copy}
      className="text-xs text-gray-500 hover:text-gray-300 transition-colors px-2 py-1 rounded border border-gray-700 hover:border-gray-500"
    >
      {copied ? "Copied!" : "Copy title"}
    </button>
  );
}

function RecommendationCard({ rec }: { rec: Recommendation }) {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <a
          href={`https://reddit.com/${rec.subreddit}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#FF4500] font-semibold text-sm hover:underline"
        >
          {rec.subreddit}
        </a>
        <span
          className={`text-xs px-2 py-0.5 rounded-full border font-medium ${CONFIDENCE_STYLES[rec.confidence]}`}
        >
          {rec.confidence} confidence
        </span>
      </div>

      <div className="space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm text-gray-200 font-medium leading-snug flex-1">
            &ldquo;{rec.suggested_title}&rdquo;
          </p>
          <CopyButton text={rec.suggested_title} />
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">{rec.angle}</p>
      </div>

      {rec.warning && (
        <div className="flex items-start gap-2 bg-yellow-950 border border-yellow-800 rounded px-3 py-2">
          <span className="text-yellow-400 text-xs mt-0.5">⚠</span>
          <p className="text-xs text-yellow-300">{rec.warning}</p>
        </div>
      )}
    </div>
  );
}

function StoryCard({ story, index }: { story: Story; index: number }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full text-left px-5 py-4 flex items-start justify-between gap-4 hover:bg-gray-800/50 transition-colors"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-mono">#{index + 1}</span>
            <h3 className="text-sm font-semibold text-gray-100">{story.title}</h3>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">{story.summary}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0 pt-0.5">
          <span className="text-xs text-gray-500">
            {story.recommendations.length} sub{story.recommendations.length !== 1 ? "s" : ""}
          </span>
          <span className="text-gray-500 text-xs">{expanded ? "▲" : "▼"}</span>
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 grid grid-cols-1 md:grid-cols-2 gap-3">
          {story.recommendations.map((rec, i) => (
            <RecommendationCard key={i} rec={rec} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ResultsPanel({ result }: { result: AnalysisResult }) {
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Analysis results</h2>
          <p className="text-xs text-gray-400 mt-0.5">{result.newsletter_summary}</p>
        </div>
        <span className="text-xs text-gray-500 bg-gray-800 px-3 py-1 rounded-full border border-gray-700">
          {result.stories.length} stories identified
        </span>
      </div>

      <div className="space-y-4">
        {result.stories.map((story, i) => (
          <StoryCard key={i} story={story} index={i} />
        ))}
      </div>
    </section>
  );
}
