'use client';

import React, { useState, useRef, useEffect } from 'react';

const MAX_CHARS = 3000;
const COOLDOWN_SECONDS = 8;

const SAMPLE_PRESETS = [
  {
    label: '🌿 Photosynthesis',
    text: `Photosynthesis is the biological process by which autotrophic organisms—primarily green plants, algae, and cyanobacteria—convert light energy from the sun into chemical energy stored in glucose molecules. The overall equation is 6CO2 + 6H2O + photons -> C6H12O6 + 6O2. It takes place inside chloroplasts and consists of two main stages: the light-dependent reactions within the thylakoid membranes, which produce ATP and NADPH while splitting water to release oxygen, and the light-independent Calvin cycle in the stroma, which fixes atmospheric carbon dioxide into 3-carbon sugars using the ATP and NADPH generated in the first stage.`,
  },
  {
    label: '⚛️ Quantum Superposition',
    text: `Quantum superposition is a fundamental principle of quantum mechanics stating that any two or more quantum states can be added together ('superposed') to yield another valid quantum state. Conversely, any quantum state can be represented as a sum of two or more distinct states. Mathematically described by linear wave functions in Hilbert space, a physical system such as an electron or qubit does not possess definite eigenvalues (like position or spin) until a measurement occurs. Upon observation, the wave function collapses into a single eigenstate probabilistically according to Born's rule.`,
  },
  {
    label: '🧠 Backpropagation in Neural Nets',
    text: `Backpropagation is the workhorse algorithm for training artificial neural networks. Short for 'backward propagation of errors', it computes the gradient of the loss function with respect to each weight in the network via the calculus chain rule. After a forward pass calculates predicted outputs and determines the total loss against true labels, backpropagation traverses backward from output layer to input layer. It calculates partial derivatives layer by layer, which are then passed to optimization algorithms like Stochastic Gradient Descent or Adam to iteratively nudge weights in the direction of steepest descent.`,
  },
];

interface NotesSummarizerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotesSummarizerModal({ isOpen, onClose }: NotesSummarizerModalProps) {
  const [text, setText] = useState('');
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [copied, setCopied] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      // Lock background scroll while modal is open
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Clean up timer on unmount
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

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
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
        setError(data.error ?? 'System I/O Error: 429 rate shield engaged. Please retry.');
      } else {
        setSummary(data.summary);
      }
    } catch {
      setError("Network timeout: couldn't reach Gemini Flash terminal daemon.");
    } finally {
      setLoading(false);
      startCooldown();
    }
  };

  const handleApplyPreset = (preset: typeof SAMPLE_PRESETS[0]) => {
    setText(preset.text);
    setActivePreset(preset.label);
    setError(null);
  };

  const handleCopy = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  const remaining = MAX_CHARS - text.length;
  const isActionDisabled = loading || cooldown > 0 || !text.trim();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="retro-modal-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(2, 4, 8, 0.82)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      {/* ── Vintage 1990s NeXTSTEP / Silicon Graphics UNIX Chassis ── */}
      <div
        ref={modalContentRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '720px',
          background: '#16181d',
          borderRadius: '8px',
          border: '2px solid #3b3f4c',
          boxShadow: `
            0 30px 80px rgba(0, 0, 0, 0.95),
            0 0 0 1px rgba(255, 255, 255, 0.08),
            0 0 50px rgba(251, 191, 36, 0.15)
          `,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'retroModalPop 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
          maxHeight: '92vh',
        }}
      >
        <style>{`
          @keyframes retroModalPop {
            0% { transform: scale(0.95) translateY(10px); opacity: 0; }
            100% { transform: scale(1) translateY(0px); opacity: 1; }
          }
          @keyframes crtBlink {
            0%, 49% { opacity: 1; }
            50%, 100% { opacity: 0; }
          }
          @keyframes scanlinePulse {
            0% { background-position: 0 0; }
            100% { background-position: 0 100%; }
          }
        `}</style>

        {/* ── Vintage Beveled Title Bar ── */}
        <div
          style={{
            background: 'linear-gradient(180deg, #2b2e38 0%, #1a1c22 100%)',
            borderBottom: '2px solid #0d0e12',
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            userSelect: 'none',
          }}
        >
          {/* Title with Vintage Workstation Icon */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '14px',
                height: '14px',
                background: '#fbbf24',
                borderRadius: '2px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 900,
                color: '#000',
                boxShadow: 'inset 1px 1px 0 #fff, inset -1px -1px 0 #92400e',
              }}
            >
              ⚡
            </span>
            <span
              id="retro-modal-title"
              style={{
                fontFamily: 'JetBrains Mono, Courier New, monospace',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.06em',
                color: '#f8fafc',
                textTransform: 'uppercase',
              }}
            >
              GEMINI 3.5 FLASH-LITE — NEURAL TEXT CONDENSER [TTY-2]
            </span>
          </div>

          {/* Window Action Controls (Minimize / Maximize / Close) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              onClick={onClose}
              aria-label="Close window"
              style={{
                width: '22px',
                height: '22px',
                background: '#23262e',
                border: '1px solid #4a4e5c',
                borderRadius: '3px',
                color: '#f87171',
                fontFamily: 'monospace',
                fontSize: '11px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: 'inset 1px 1px 0 rgba(255, 255, 255, 0.15), 1px 1px 2px rgba(0,0,0,0.5)',
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* ── Sub-header Hardware Telemetry Bar ── */}
        <div
          style={{
            background: '#0e1014',
            borderBottom: '1px solid #282b34',
            padding: '6px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '10.5px',
            color: '#94a3b8',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#10b981' }}>
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: '#10b981',
                  boxShadow: '0 0 6px #10b981',
                }}
              />
              SYSTEM: ONLINE
            </span>
            <span style={{ color: 'rgba(255,255,255,0.2)' }}>|</span>
            <span style={{ color: '#fbbf24' }}>ENGINE: gemini-3.5-flash-lite</span>
            <span style={{ color: 'rgba(255,255,255,0.2)' }} className="sm:inline hidden">|</span>
            <span className="sm:inline hidden" style={{ color: '#38bdf8' }}>RATE SHIELD: 429 BACKOFF</span>
          </div>

          <span style={{ color: remaining < 300 ? '#f87171' : '#64748b' }}>
            BUFFER: {text.length}/{MAX_CHARS}
          </span>
        </div>

        {/* ── Main Scrollable Terminal Content ── */}
        <div
          style={{
            padding: '16px 18px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Quick-Preset Samples (Instant 1-Click Fill) */}
          <div>
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '10px',
                color: '#64748b',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>✦</span>
              <span>1-CLICK TECHNICAL PRESETS (INSTANT TEST):</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {SAMPLE_PRESETS.map((p) => {
                const isSelected = activePreset === p.label;
                return (
                  <button
                    key={p.label}
                    onClick={() => handleApplyPreset(p)}
                    style={{
                      background: isSelected ? 'rgba(251, 191, 36, 0.15)' : '#101217',
                      border: `1px solid ${isSelected ? '#fbbf24' : '#2c303c'}`,
                      borderRadius: '4px',
                      padding: '4px 10px',
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: '11px',
                      color: isSelected ? '#fbbf24' : '#cbd5e1',
                      cursor: 'pointer',
                      transition: 'all 0.18s ease',
                      boxShadow: isSelected ? '0 0 10px rgba(251, 191, 36, 0.2)' : 'none',
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Recessed CRT Input Terminal Box ── */}
          <div
            style={{
              background: '#07080b',
              border: '2px inset #050608',
              borderRadius: '6px',
              padding: '12px',
              boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.8)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '10.5px',
                color: '#fbbf24',
                letterSpacing: '0.06em',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span>&gt; RAW LECTURE / NOTE BUFFER [STDIN]:</span>
              {text.trim() && (
                <button
                  onClick={() => { setText(''); setActivePreset(null); }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    fontSize: '10px',
                    cursor: 'pointer',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                >
                  [ ⌫ CLEAR BUFFER ]
                </button>
              )}
            </div>

            <textarea
              id="notes-summarizer-textarea"
              value={text}
              maxLength={MAX_CHARS}
              onChange={(e) => {
                setText(e.target.value);
                setActivePreset(null);
              }}
              placeholder="Paste raw notes, documentation, or technical concepts here (or pick a preset above)..."
              rows={5}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'JetBrains Mono, Courier New, monospace',
                fontSize: '12.5px',
                lineHeight: '1.6',
                color: '#e2e8f0',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* ── Action Toolbar: 3D Embossed Execute Button ── */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: '#64748b' }}>
              {cooldown > 0 && (
                <span style={{ color: '#fbbf24' }}>
                  ⏳ Rate shield cooldown: {cooldown}s
                </span>
              )}
            </div>

            <button
              onClick={() => handleSubmit()}
              disabled={isActionDisabled}
              style={{
                background: isActionDisabled
                  ? '#23262d'
                  : 'linear-gradient(180deg, #f59e0b 0%, #d97706 100%)',
                color: isActionDisabled ? '#64748b' : '#000000',
                border: isActionDisabled ? '1px solid #333640' : '1px solid #fbbf24',
                borderRadius: '5px',
                padding: '8px 20px',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '12.5px',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                cursor: isActionDisabled ? 'not-allowed' : 'pointer',
                boxShadow: isActionDisabled
                  ? 'none'
                  : 'inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 4px 15px rgba(245, 158, 11, 0.35)',
                transition: 'all 0.15s ease',
              }}
            >
              {loading ? '⚡ RUNNING GEMINI 3.5 FLASH-LITE...' : '⚡ EXECUTE CONDENSER'}
            </button>
          </div>

          {/* ── Loading State Terminal Bar ── */}
          {loading && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '6px',
                background: '#07090e',
                border: '1px solid rgba(251, 191, 36, 0.3)',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '11px',
                color: '#fbbf24',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <span style={{ animation: 'crtBlink 0.8s infinite' }}>█</span>
              <span>PARSING TOKEN STREAM VIA GEMINI 3.5 FLASH-LITE WITH RATE SHIELD...</span>
            </div>
          )}

          {/* ── Error Output Box ── */}
          {error && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '6px',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '11px',
                color: '#f87171',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>⚠</span>
              <span>{error}</span>
            </div>
          )}

          {/* ── Output Terminal: Dot-Matrix / Phosphor Study Brief ── */}
          {summary && (
            <div
              style={{
                background: '#04060a',
                border: '1.5px solid #10b981',
                borderRadius: '6px',
                padding: '14px 16px',
                boxShadow: '0 0 25px rgba(16, 185, 129, 0.15)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              {/* Output Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid rgba(16, 185, 129, 0.25)',
                  paddingBottom: '8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ color: '#10b981', fontSize: '12px' }}>✦</span>
                  <span
                    style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#10b981',
                      letterSpacing: '0.08em',
                    }}
                  >
                    CONDENSED STUDY BRIEFING [STDOUT]:
                  </span>
                </div>

                <button
                  onClick={handleCopy}
                  style={{
                    background: copied ? '#10b981' : 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid #10b981',
                    borderRadius: '4px',
                    padding: '3px 9px',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '10.5px',
                    color: copied ? '#000000' : '#10b981',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {copied ? '✓ COPIED' : '📋 COPY BRIEF'}
                </button>
              </div>

              {/* Text Output Body */}
              <div
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontSize: '13px',
                  lineHeight: '1.7',
                  color: '#e2e8f0',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {summary}
              </div>
            </div>
          )}
        </div>

        {/* ── Vintage Terminal Footer ── */}
        <div
          style={{
            background: '#0d0e12',
            borderTop: '1px solid #23262f',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '10px',
            color: '#64748b',
          }}
        >
          <span>PRESS [ESC] OR CLICK OUTSIDE TO CLOSE</span>
          <span>SHAFIQ PORTFOLIO • LAB WORKSTATION</span>
        </div>
      </div>
    </div>
  );
}
