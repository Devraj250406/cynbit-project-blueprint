"use client";

import { useState } from "react";

export function ReportActions({ id, onRestart }: { id: string; onRestart?: () => void }) {
  const [copied, setCopied] = useState(false);

  const shareUrl = () => `${window.location.origin}/blueprint/${id}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", shareUrl());
    }
  }

  function bookCall() {
    const subject = `Discovery call: blueprint ${id.slice(0, 8)}`;
    const body = `Hi Cynbit team,\n\nI'd like to book a discovery call about my project blueprint:\n${shareUrl()}\n\nThanks!`;
    window.location.href = `mailto:opportunities@cynbit.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <div className="no-print flex flex-wrap gap-2.5">
      <button type="button" onClick={bookCall} className="rounded-full bg-brand px-5 py-3 font-semibold text-white shadow-lg shadow-brand/20 hover:bg-brand-dark">
        Book a discovery call
      </button>
      <button type="button" onClick={() => window.print()} className="rounded-full border border-line bg-white px-5 py-3 font-semibold text-brand hover:border-brand/40">
        Download PDF
      </button>
      <button type="button" onClick={copyLink} className="rounded-full border border-line bg-white px-5 py-3 font-semibold text-brand hover:border-brand/40">
        <span aria-live="polite">{copied ? "Link copied ✓" : "Copy share link"}</span>
      </button>
      {onRestart && (
        <button type="button" onClick={onRestart} className="rounded-full px-5 py-3 font-semibold text-muted hover:bg-surface">
          Start over
        </button>
      )}
    </div>
  );
}
