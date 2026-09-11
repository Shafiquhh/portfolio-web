'use client';

import { useState, useRef, useEffect } from 'react';

const MAX_CHARS = 3000;
const COOLDOWN_SECONDS = 10;

export default function NotesSummarizerDemo() {
  const [text, setText] = useState('');
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startCooldown = () => {
    setCooldown(COOLDOWN_SECONDS);
    timerRef.current = setInterval(() => {
      setCooldown((c) => {
        if (c <= 1 && timerRef.current) {
          clearInterval(timerRef.current);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || loading || cooldown > 0) return;

    setLoading(true);
    setError(null);
    setSummary(null);

    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Try again in a moment.');
      } else {
        setSummary(data.summary);
      }
    } catch {
      setError("Couldn't reach the summarizer. Try again in a moment.");
    } finally {
      setLoading(false);
      startCooldown();
    }
  };

  const remaining = MAX_CHARS - text.length;
  const disabled = loading || cooldown > 0 || !text.trim();

  return (
    <div
      className="rounded-xl p-5 sm:p-6"
      style={{
        background: 'rgba(8,5,17,0.6)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(168,85,247,0.15)',
      }}
    >
      <form onSubmit={handleSubmit}>
        <label
          htmlFor="notes-input"
          className="mb-2 block text-sm"
          style={{ color: 'var(--ink-muted)' }}
        >
          Paste some notes and I&apos;ll explain the topic back to you.
        </label>
        <textarea
          id="notes-input"
          value={text}
          maxLength={MAX_CHARS}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. paste a paragraph about photosynthesis, a concept you're stuck on, anything you want explained clearly..."
          rows={5}
          className="w-full resize-none rounded-lg px-3 py-2.5 text-sm outline-none transition-colors duration-200"
          style={{
            background: 'rgba(8,5,17,0.8)',
            border: '1px solid rgba(168,85,247,0.2)',
            color: 'var(--ink)',
            fontFamily: 'var(--font-body)',
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = 'rgba(192,132,252,0.45)')}
          onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(168,85,247,0.2)')}
        />
        <div
          className="mt-1 flex justify-between text-xs"
          style={{ color: 'var(--ink-faint)' }}
        >
          <span
            style={{
              color: remaining < 200 ? 'var(--accent-amber)' : 'var(--ink-faint)',
            }}
          >
            {remaining} characters left
          </span>
          {cooldown > 0 && (
            <span style={{ color: 'var(--accent-violet)' }}>
              Wait {cooldown}s before another try
            </span>
          )}
        </div>

        <button
          id="summarize-submit"
          type="submit"
          disabled={disabled}
          className="mt-4 rounded-full px-5 py-2 text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: disabled
              ? 'rgba(139,92,246,0.3)'
              : 'linear-gradient(135deg, rgba(139,92,246,0.9), rgba(192,132,252,0.9))',
            color: '#fff',
            boxShadow: disabled ? 'none' : '0 0 20px rgba(192,132,252,0.3)',
            border: '1px solid rgba(192,132,252,0.25)',
          }}
        >
          {loading ? 'Summarizing…' : 'Summarize'}
        </button>
      </form>

      {error && (
        <p className="mt-4 text-sm" style={{ color: 'var(--accent-amber)' }}>
          {error}
        </p>
      )}

      {summary && (
        <div
          className="mt-5 rounded-lg p-4 text-sm leading-relaxed"
          style={{
            background: 'rgba(45,212,191,0.05)',
            border: '1px solid rgba(45,212,191,0.2)',
            borderLeft: '3px solid var(--accent-teal)',
            color: 'var(--ink-muted)',
          }}
        >
          <p style={{ whiteSpace: 'pre-wrap' }}>{summary}</p>
        </div>
      )}
    </div>
  );
}
