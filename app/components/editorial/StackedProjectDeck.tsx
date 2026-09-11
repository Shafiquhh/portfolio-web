'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import NotesSummarizerModal from '../NotesSummarizerModal';

export interface ProjectItem {
  id: string;
  order: string;
  category: string;
  title: string;
  tagline: string;
  description: string;
  stack: string[];
  color: string;
  accentRgb: string;
  statusBadge: string;
  liveUrl?: string;
  liveLabel?: string;
  // Evolution & Timeline metadata
  stageTitle: string;
  evolutionStage: string;
  growthHighlight: string;
  complexityScore: number;
  scaleLabel: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'daily-log',
    order: '01',
    category: 'HABIT / CANVAS',
    title: 'Daily Log',
    tagline: "A habit tracker that doesn't feel like homework",
    description:
      'Pick a habit, drop it onto an interactive canvas, and watch a reactive mascot respond to your momentum in real time. Built with a comic-panel aesthetic, local-first storage, and zero fluff.',
    stack: ['JavaScript', 'HTML5 Canvas', 'Local Storage', 'Reactive Mascot'],
    color: '#38bdf8',
    accentRgb: '56, 189, 248',
    statusBadge: 'LIVE PRODUCTION',
    liveUrl: 'https://npctoceo.onrender.com',
    liveLabel: 'Open Daily Log ↗',
    stageTitle: '01 • FOUNDATIONS',
    evolutionStage: 'GENESIS: CLIENT CRAFT & CANVAS',
    growthHighlight: 'Starting point: Zero-dependency HTML5 Canvas, reactive physics loops, and local persistence.',
    complexityScore: 1,
    scaleLabel: 'Client-Only State',
  },
  {
    id: 'notes-summarizer',
    order: '02',
    category: 'AI / CONDENSER',
    title: 'Notes Summarizer',
    tagline: 'Paste your notes, get taught the topic back',
    description:
      'Condenses dense documentation and lectures into bullet-point briefs and actionable study checklists. Built on Gemini 3.5 Flash-Lite with automatic 429 backoff and strict rate shielding.',
    stack: ['Gemini 3.5 Flash-Lite', 'Next.js App Router', 'Tailwind', 'Rate Shield'],
    color: '#fbbf24',
    accentRgb: '251, 191, 36',
    statusBadge: 'LIVE EMBEDDED DEMO',
    stageTitle: '02 • AI INTEGRATION',
    evolutionStage: 'FIRST LLM INTEGRATION: GEMINI API',
    growthHighlight: 'First AI leap: Engineered automatic 429 backoff, rate shielding, and token budgeting.',
    complexityScore: 2,
    scaleLabel: 'Full-Stack + LLM API',
  },
  {
    id: 'ai-agent',
    order: '03',
    category: 'CLI / DEVTOOLS',
    title: 'AI Agent CLI',
    tagline: 'A terminal agent that reads, writes, and runs commands',
    description:
      'A CLI agent built on Gemini function calling. Inspects directory trees, diagnoses errors, writes code, and executes shell commands — protected behind a manual yes/no approval gate before execution.',
    stack: ['Python', 'Gemini Function Calling', 'Subprocess Engine', 'Interactive CLI'],
    color: '#34d399',
    accentRgb: '52, 211, 153',
    statusBadge: 'BUILT • LOCAL ONLY',
    stageTitle: '03 • AUTONOMOUS SYSTEMS',
    evolutionStage: 'AGENTIC SYSTEMS & TOOL CALLING',
    growthHighlight: 'Beyond prompts: Autonomous function-calling loops, OS directory analysis, and safe shell execution.',
    complexityScore: 3,
    scaleLabel: 'System Subprocesses',
  },
  {
    id: 're-mindr',
    order: '04',
    category: 'MOBILE / ANDROID',
    title: 'RE-mindr',
    tagline: 'Say it tonight. Get pushed tomorrow.',
    description:
      'An Android reminder app built backwards: no streaks, no guilt scores, no dashboard to maintain. Write one intention the night before, and AI sharpens it into a short, well-timed push notification.',
    stack: ['Kotlin', 'Jetpack Compose', 'Room DB', 'WorkManager'],
    color: '#c084fc',
    accentRgb: '192, 132, 252',
    statusBadge: 'LANDING PAGE LIVE • ANDROID LOCAL',
    liveUrl: 'https://re-mindr.vercel.app/',
    liveLabel: 'View Landing Page ↗',
    stageTitle: '04 • NATIVE ARCHITECTURE',
    evolutionStage: 'EXPANSION TO NATIVE MOBILE & THREADS',
    growthHighlight: 'Mastering native mobile: Kotlin coroutines, Jetpack Compose, Room SQLite DB, and background WorkManager.',
    complexityScore: 4,
    scaleLabel: 'Native Mobile & Threading',
  },
  {
    id: 'llm-watchdog',
    order: '05',
    category: 'SAAS / TELEMETRY',
    title: 'LLM Watchdog',
    tagline: 'Observability for the LLM APIs your app depends on',
    description:
      'A monitoring SaaS for teams running LLM-dependent apps. A 2-line SDK wraps OpenAI, Anthropic, and Gemini clients to track p95/p99 latency, rate-limit surges, and token spend with live telemetry.',
    stack: ['Next.js', 'Vercel', 'npm SDK', 'ClickHouse', 'Live Telemetry'],
    color: '#22d3ee',
    accentRgb: '34, 211, 238',
    statusBadge: 'LIVE PRODUCTION SAAS',
    liveUrl: 'https://llm-watchdog-web.vercel.app/',
    liveLabel: 'Open LLM Watchdog ↗',
    stageTitle: '05 • DISTRIBUTED INFRA',
    evolutionStage: 'PEAK ENGINEERING: DISTRIBUTED SAAS',
    growthHighlight: 'High-throughput cloud systems: Published npm SDK proxy, ClickHouse analytics, and real-time p99 telemetry.',
    complexityScore: 5,
    scaleLabel: 'Multi-Tenant Cloud Infra',
  },
  {
    id: 'classified-project',
    order: '06',
    category: 'ACTIVE BUILD / COMING SOON',
    title: 'PROJECT [CLASSIFIED]',
    tagline: 'Under active construction — shipping soon',
    description:
      'Currently in development in Shafiq’s local workspace. Build pipelines active, features baking, and private testing underway.',
    stack: ['In Development', 'Private Repo', 'Active Build', 'Coming Soon'],
    color: '#f43f5e',
    accentRgb: '244, 63, 94',
    statusBadge: '🔒 LEVEL 5 • CLASSIFIED',
    stageTitle: '06 • NEXT IN LINE',
    evolutionStage: 'ACTIVE BUILD: SHIPPING SOON',
    growthHighlight: 'Under heavy development — local commits & private testing underway.',
    complexityScore: 6,
    scaleLabel: 'In Development',
  },
];

const AUTO_SLIDE_INTERVAL = 4800; // 4.8 seconds per project slide

/**
 * ProjectCardContent renders the interior elements of a project card in a sharp,
 * box-shaped format with strictly uniform heights.
 */
function ProjectCardContent({
  project,
  showLiveDemo,
  setShowLiveDemo,
  onNext,
  onPrev,
  isInteractive = true,
  isPaused = false,
}: {
  project: ProjectItem;
  showLiveDemo: boolean;
  setShowLiveDemo: (show: boolean) => void;
  onNext: () => void;
  onPrev: () => void;
  isInteractive?: boolean;
  isPaused?: boolean;
}) {
  // Classified Project Hold-to-Decrypt State
  const [isDecrypted, setIsDecrypted] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [cipherStream, setCipherStream] = useState('0x7F4A • BIOMETRIC SCANNER READY');

  const holdIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const holdStartRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  const handleStartHold = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if (!isInteractive || isDecrypted) return;
    setIsHolding(true);
    holdStartRef.current = performance.now();

    const CIPHER_WORDS = [
      'BYPASSING AIRGAP',
      'AUTHENTICATING ROOT',
      'OVERRIDING ENCRYPTION',
      'DECRYPTING NEURAL MESH',
      'CLEARANCE LEVEL 5 OK',
    ];

    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);

    holdIntervalRef.current = setInterval(() => {
      const elapsed = performance.now() - holdStartRef.current;
      const progress = Math.min(1, elapsed / 1350); // 1.35 seconds deliberate hold
      setHoldProgress(progress);

      const wordIdx = Math.floor((elapsed / 220) % CIPHER_WORDS.length);
      const hex = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
      setCipherStream(`0x${hex} • ${CIPHER_WORDS[wordIdx]}`);

      if (progress >= 1) {
        if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
        holdIntervalRef.current = null;
        setIsHolding(false);
        setIsDecrypted(true);
        setHoldProgress(0);
      }
    }, 35);
  };

  const handleCancelHold = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) e.stopPropagation();
    if (isDecrypted) return;
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    setIsHolding(false);
    setHoldProgress(0);
    setCipherStream('HOLD ABORTED • TOUCH & HOLD TO RETRY');
  };
  return (
    <>
      {/* ── Top Architectural Progress Bar (Auto-Advance Track) ── */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'rgba(255, 255, 255, 0.08)',
          overflow: 'hidden',
          borderTopLeftRadius: '8px',
          borderTopRightRadius: '8px',
        }}
      >
        <div
          style={{
            height: '100%',
            background: `linear-gradient(to right, rgba(${project.accentRgb}, 0.6), ${project.color})`,
            boxShadow: `0 0 10px ${project.color}`,
            animation: `slideProgressFill ${AUTO_SLIDE_INTERVAL}ms linear forwards`,
            animationPlayState: isPaused || showLiveDemo ? 'paused' : 'running',
          }}
        />
      </div>

      {/* ── Main Content Column ── */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        {/* Micro Header: Station Number + Evolution Stage + Status Badge */}
        <div
          style={{
            height: '22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '10px',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: project.color,
                whiteSpace: 'nowrap',
              }}
            >
              {project.stageTitle}
            </span>
            <span className="sm:inline hidden" style={{ color: 'rgba(255, 255, 255, 0.2)', fontSize: '11px' }}>•</span>
            <div
              className="sm:inline-flex hidden"
              style={{
                alignItems: 'center',
                gap: '5px',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '10px',
                letterSpacing: '0.08em',
                color: isPaused ? '#fbbf24' : '#94a3b8',
                textTransform: 'uppercase',
              }}
            >
              <span
                style={{
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  background: isPaused ? '#fbbf24' : '#10b981',
                  boxShadow: isPaused ? '0 0 6px #fbbf24' : '0 0 6px #10b981',
                }}
              />
              <span>{isPaused ? 'PAUSED' : 'AUTO-SLIDESHOW'}</span>
            </div>
          </div>

          {/* Status Badge (Box-shaped) */}
          <span
            className="project-status-badge"
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '10px',
              fontWeight: 600,
              letterSpacing: '0.08em',
              padding: '2px 8px',
              borderRadius: '4px',
              background: project.id === 'classified-project' && isDecrypted
                ? 'rgba(245, 158, 11, 0.15)'
                : `rgba(${project.accentRgb}, 0.1)`,
              border: `1px solid ${
                project.id === 'classified-project' && isDecrypted
                  ? 'rgba(245, 158, 11, 0.45)'
                  : `rgba(${project.accentRgb}, 0.35)`
              }`,
              color: project.id === 'classified-project' && isDecrypted ? '#fbbf24' : project.color,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {project.id === 'classified-project' && isDecrypted
              ? '⚠ ERROR 423: BUILD_IN_PROGRESS'
              : project.statusBadge}
          </span>
        </div>

        {/* ── Main Title Bar ── */}
        <div
          style={{
            minHeight: '38px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '12px',
            flexShrink: 0,
          }}
        >
          <h3
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 'clamp(20px, 5vw, 30px)',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              textTransform: 'uppercase',
              color: '#f8fafc',
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {project.id === 'classified-project' ? (
              isDecrypted ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <span>PROJECT</span>
                  <span
                    style={{
                      background: 'rgba(245, 158, 11, 0.15)',
                      color: '#fbbf24',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      border: '1px solid rgba(245, 158, 11, 0.45)',
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 'clamp(14px, 3.5vw, 20px)',
                      letterSpacing: '0.08em',
                    }}
                  >
                    // COMING SOON
                  </span>
                </span>
              ) : (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <span>PROJECT</span>
                  <span
                    style={{
                      background: 'rgba(244, 63, 94, 0.12)',
                      color: '#f43f5e',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      border: '1px solid rgba(244, 63, 94, 0.4)',
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 'clamp(14px, 3.5vw, 20px)',
                      letterSpacing: '0.1em',
                    }}
                  >
                    [REDACTED]
                  </span>
                </span>
              )
            ) : project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isInteractive ? 0 : -1}
                style={{
                  color: 'inherit',
                  textDecoration: 'none',
                  transition: 'text-shadow 0.25s ease, color 0.25s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isInteractive) return;
                  e.currentTarget.style.textShadow = '0 0 5px #ffffff, 0 0 10px rgba(56, 189, 248, 0.6)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.textShadow = 'none';
                }}
              >
                {project.title}
              </a>
            ) : (
              project.title
            )}
          </h3>

          {/* Square/Boxy Next Arrow Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (isInteractive) onNext();
            }}
            tabIndex={isInteractive ? 0 : -1}
            aria-label="Next project slide"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#f8fafc',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: isInteractive ? 'pointer' : 'default',
              fontSize: '15px',
              transition: 'all 0.25s ease',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              if (!isInteractive) return;
              e.currentTarget.style.background = `rgba(${project.accentRgb}, 0.25)`;
              e.currentTarget.style.borderColor = project.color;
              e.currentTarget.style.transform = 'translateX(2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
              e.currentTarget.style.transform = 'translateX(0)';
            }}
          >
            →
          </button>
        </div>

        {/* Crisp Horizontal Line Divider */}
        <div
          style={{
            width: '100%',
            height: '1px',
            background: `linear-gradient(to right, rgba(${project.accentRgb}, 0.6), rgba(255, 255, 255, 0.08) 60%, transparent)`,
            marginBottom: '12px',
            flexShrink: 0,
          }}
        />

        {/* ── Illustration Container ── */}
        <div
          style={{
            width: '100%',
            height: '150px',
            borderRadius: '6px',
            background: '#04060a',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '10px 16px',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            overflow: showLiveDemo ? 'auto' : 'hidden',
            position: 'relative',
            boxSizing: 'border-box',
          }}
        >
          {project.id === 'daily-log' ? (
            <svg width="270" height="130" viewBox="0 0 280 135" fill="none" style={{ maxWidth: '100%' }}>
              <rect x="10" y="8" width="80" height="120" rx="4" stroke="rgba(56,189,248,0.4)" strokeWidth="1.5" fill="rgba(56,189,248,0.03)" />
              <rect x="100" y="8" width="80" height="120" rx="4" stroke="rgba(56,189,248,0.8)" strokeWidth="1.5" fill="rgba(56,189,248,0.08)" />
              <rect x="190" y="8" width="80" height="120" rx="4" stroke="rgba(56,189,248,0.4)" strokeWidth="1.5" fill="rgba(56,189,248,0.03)" />
              <path d="M 115 98 A 25 25 0 0 1 165 98" stroke="#38bdf8" strokeWidth="4" fill="none" strokeLinecap="round" />
              <circle cx="140" cy="98" r="4" fill="#38bdf8" />
              <circle cx="140" cy="48" r="18" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" strokeWidth="1.5" />
              <circle cx="134" cy="46" r="2.5" fill="#38bdf8" />
              <circle cx="146" cy="46" r="2.5" fill="#38bdf8" />
              <path d="M 134 55 Q 140 60 146 55" stroke="#38bdf8" strokeWidth="1.5" fill="none" />
              <circle cx="140" cy="12" r="7" fill="#38bdf8" />
              <path d="M 137 12 L 139 14 L 143 10" stroke="#000000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          ) : project.id === 'notes-summarizer' ? (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <svg width="250" height="105" viewBox="0 0 260 110" fill="none" style={{ maxWidth: '100%' }}>
                <rect x="25" y="10" width="70" height="88" rx="4" stroke="rgba(251,191,36,0.35)" strokeWidth="1.5" fill="rgba(251,191,36,0.03)" />
                <line x1="37" y1="26" x2="75" y2="26" stroke="rgba(251,191,36,0.3)" strokeWidth="2" strokeLinecap="round" />
                <line x1="37" y1="39" x2="83" y2="39" stroke="rgba(251,191,36,0.3)" strokeWidth="2" strokeLinecap="round" />
                <line x1="37" y1="52" x2="65" y2="52" stroke="rgba(251,191,36,0.3)" strokeWidth="2" strokeLinecap="round" />
                <path d="M 110 56 L 145 56 M 138 49 L 145 56 L 138 63" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="165" y="8" width="75" height="96" rx="4" stroke="#fbbf24" strokeWidth="2" fill="rgba(251,191,36,0.12)" />
                <circle cx="180" cy="26" r="3" fill="#fbbf24" />
                <line x1="190" y1="26" x2="225" y2="26" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
                <circle cx="180" cy="43" r="3" fill="#fbbf24" />
                <line x1="190" y1="43" x2="220" y2="43" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
                <circle cx="180" cy="60" r="3" fill="#fbbf24" />
                <line x1="190" y1="60" x2="215" y2="60" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
              </svg>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (isInteractive) setShowLiveDemo(true);
                }}
                tabIndex={isInteractive ? 0 : -1}
                className="diamond-glow-amber"
                style={{
                  padding: '5px 14px',
                  borderRadius: '5px',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: isInteractive ? 'pointer' : 'default',
                }}
              >
                <span className="diamond-sweep-beam" />
                <span style={{ fontSize: '12px' }}>⚡</span>
                <span style={{ position: 'relative', zIndex: 1 }}>Test Live Gemini Summarizer</span>
              </button>
            </div>
          ) : project.id === 'ai-agent' ? (
            <svg width="270" height="110" viewBox="0 0 270 115" fill="none" style={{ maxWidth: '100%' }}>
              <rect x="5" y="4" width="260" height="106" rx="4" stroke="rgba(52,211,153,0.4)" strokeWidth="1.5" fill="#020408" />
              <circle cx="22" cy="16" r="3" fill="#ef4444" />
              <circle cx="34" cy="16" r="3" fill="#f59e0b" />
              <circle cx="46" cy="16" r="3" fill="#10b981" />
              <text x="22" y="40" fill="#34d399" fontFamily="monospace" fontSize="10.5">$ agent run --task &quot;Build 2D Pygame&quot;</text>
              <text x="22" y="60" fill="#94a3b8" fontFamily="monospace" fontSize="9.5">[Gemini] Function calling: list_dir</text>
              <text x="22" y="78" fill="#fbbf24" fontFamily="monospace" fontSize="9.5">[SafeGate] Approved by developer (y)</text>
              <text x="22" y="96" fill="#34d399" fontFamily="monospace" fontSize="9.5">✓ Completed autonomously</text>
            </svg>
          ) : project.id === 're-mindr' ? (
            <svg width="250" height="110" viewBox="0 0 250 115" fill="none" style={{ maxWidth: '100%' }}>
              <rect x="65" y="2" width="120" height="110" rx="6" stroke="rgba(192,132,252,0.4)" strokeWidth="1.5" fill="#060810" />
              <line x1="105" y1="10" x2="145" y2="10" stroke="rgba(192,132,252,0.4)" strokeWidth="2" strokeLinecap="round" />
              <rect x="75" y="20" width="100" height="48" rx="4" stroke="#c084fc" strokeWidth="1.5" fill="rgba(192,132,252,0.15)" />
              <circle cx="87" cy="34" r="4" fill="#c084fc" />
              <line x1="97" y1="34" x2="160" y2="34" stroke="#f8fafc" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="87" y1="46" x2="162" y2="46" stroke="#c084fc" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="87" y1="56" x2="140" y2="56" stroke="rgba(192,132,252,0.6)" strokeWidth="1.5" strokeLinecap="round" />
              <text x="80" y="88" fill="#94a3b8" fontFamily="sans-serif" fontSize="8.5">ZERO GUILT • 1 PUSH</text>
            </svg>
          ) : project.id === 'classified-project' ? (
            isDecrypted ? (
              /* ── Decrypted State: Authentic Terminal Compilation Build Error ── */
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  background: '#040711',
                  borderRadius: '5px',
                  border: '1px solid rgba(245, 158, 11, 0.35)',
                  padding: '8px 12px',
                  boxSizing: 'border-box',
                  fontFamily: 'JetBrains Mono, monospace',
                  overflow: 'hidden',
                }}
              >
                {/* Terminal Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '5px' }}>
                  <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#ef4444' }} />
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#f59e0b' }} />
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981' }} />
                    <span style={{ fontSize: '9px', color: '#64748b', marginLeft: '6px' }}>shafiq-workspace: build --target=prod</span>
                  </div>
                  <span style={{ fontSize: '8.5px', color: '#fbbf24', background: 'rgba(245, 158, 11, 0.15)', padding: '1px 5px', borderRadius: '3px' }}>EXIT CODE 423</span>
                </div>

                {/* Terminal Error Logs */}
                <div style={{ fontSize: '9px', lineHeight: '14px', color: '#cbd5e1', overflow: 'hidden' }}>
                  <div style={{ color: '#38bdf8' }}>$ turbo run build --filter=classified-project</div>
                  <div style={{ color: '#94a3b8' }}>[1/2] Resolving local workspace dependencies... OK</div>
                  <div style={{ color: '#94a3b8' }}>[2/2] Compiling release artifact... [=========&gt;   ] 76%</div>
                  <div style={{ color: '#ef4444', fontWeight: 700, marginTop: '2px' }}>
                    ⚠ ERROR 423: ACTIVE_CONSTRUCTION_LOCK
                  </div>
                  <div style={{ color: '#fbbf24', fontStyle: 'italic' }}>
                    &gt;&gt; &quot;Project is actively cooking in Shafiq&apos;s workspace. Coming soon!&quot;
                  </div>
                </div>

                {/* Terminal Footer Status */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '4px' }}>
                  <span style={{ fontSize: '8.5px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
                    BUILD PIPELINE ACTIVE
                  </span>
                  <span style={{ fontSize: '8.5px', color: '#94a3b8' }}>STAY TUNED</span>
                </div>
              </div>
            ) : (
              /* ── Locked State: Interactive Cryptographic Scanner Reticle ── */
              <div
                onMouseDown={handleStartHold}
                onMouseUp={handleCancelHold}
                onMouseLeave={handleCancelHold}
                onTouchStart={handleStartHold}
                onTouchEnd={handleCancelHold}
                onTouchCancel={handleCancelHold}
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  userSelect: 'none',
                  WebkitUserSelect: 'none',
                  touchAction: 'none',
                  position: 'relative',
                  background: isHolding
                    ? 'radial-gradient(ellipse at 50% 50%, rgba(244, 63, 94, 0.18) 0%, #03060c 80%)'
                    : 'radial-gradient(ellipse at 50% 50%, rgba(244, 63, 94, 0.06) 0%, #03060c 80%)',
                  transition: 'background 0.3s ease',
                }}
              >
                {/* Scanner Reticle & Radial Progress Meter */}
                <div style={{ position: 'relative', width: '60px', height: '60px', marginBottom: '6px' }}>
                  <svg viewBox="0 0 72 72" style={{ width: '100%', height: '100%' }}>
                    {/* Background Reticle Track */}
                    <circle
                      cx="36"
                      cy="36"
                      r="28"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.1)"
                      strokeWidth="3"
                      strokeDasharray="4 3"
                    />
                    {/* Active Hold Progress Arc */}
                    <circle
                      cx="36"
                      cy="36"
                      r="28"
                      fill="none"
                      stroke={isHolding ? '#f43f5e' : 'rgba(244, 63, 94, 0.4)'}
                      strokeWidth="3.5"
                      strokeDasharray="175.9"
                      strokeDashoffset={`${175.9 * (1 - holdProgress)}`}
                      strokeLinecap="round"
                      style={{
                        transform: 'rotate(-90deg)',
                        transformOrigin: '36px 36px',
                        transition: isHolding ? 'none' : 'stroke-dashoffset 0.2s ease',
                        filter: isHolding ? 'drop-shadow(0 0 6px #f43f5e)' : 'none',
                      }}
                    />
                  </svg>

                  {/* Center Lock Icon */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px',
                    }}
                  >
                    {isHolding ? '🔓' : '🔒'}
                  </div>
                </div>

                {/* Primary Action Text */}
                <div style={{ textAlign: 'center' }}>
                  <p
                    style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: isHolding ? '#f43f5e' : '#f8fafc',
                      margin: '0 0 3px 0',
                    }}
                  >
                    {isHolding ? `DECRYPTING • ${Math.round(holdProgress * 100)}%` : 'PRESS & HOLD TO DECRYPT'}
                  </p>
                  <p
                    style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: '9.5px',
                      letterSpacing: '0.06em',
                      color: isHolding ? '#fbbf24' : '#64748b',
                      margin: 0,
                    }}
                  >
                    {isHolding ? cipherStream : '1.5S HOLD • TOUCH OR CLICK TO OVERRIDE'}
                  </p>
                </div>
              </div>
            )
          ) : (
            <svg width="280" height="110" viewBox="0 0 280 115" fill="none" style={{ maxWidth: '100%' }}>
              <rect x="10" y="2" width="260" height="110" rx="4" stroke="rgba(34,211,238,0.4)" strokeWidth="1.5" fill="#02050a" />
              <path d="M 30 80 Q 70 76, 100 50 T 160 38 T 210 56 T 250 28" stroke="#22d3ee" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <circle cx="100" cy="50" r="4" fill="#22d3ee" />
              <circle cx="160" cy="38" r="4" fill="#22d3ee" />
              <circle cx="250" cy="28" r="4" fill="#10b981" />
              <text x="30" y="22" fill="#22d3ee" fontFamily="monospace" fontSize="9.5">P99: 184ms</text>
              <text x="185" y="22" fill="#10b981" fontFamily="monospace" fontSize="9.5">● PROXY LIVE</text>
              <text x="30" y="96" fill="#64748b" fontFamily="monospace" fontSize="8.5">-34% TOKEN LEAKAGE SHIELDED</text>
            </svg>
          )}
        </div>

        {/* ── Engineering Leap Growth Milestone Callout: Strict 28px height ── */}
        <div
          style={{
            height: '28px',
            borderRadius: '4px',
            background: `rgba(${project.accentRgb}, 0.07)`,
            border: `1px solid rgba(${project.accentRgb}, 0.28)`,
            padding: '0 10px',
            marginBottom: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            flexShrink: 0,
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
              minWidth: 0,
              flex: 1,
            }}
          >
            <span style={{ color: project.color, fontSize: '11px', flexShrink: 0 }}>✦</span>
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '9.5px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: project.color,
                flexShrink: 0,
              }}
            >
              ENGINEERING LEAP:
            </span>
            <span
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: '11px',
                color: '#cbd5e1',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {project.id === 'classified-project' ? (
                isDecrypted ? (
                  <span style={{ color: '#fbbf24' }}>
                    ⚠ COMPILATION IN PROGRESS: Active commits in local workspace.
                  </span>
                ) : (
                  <span style={{ color: '#71717a' }}>
                    CLASSIFIED // LEVEL 5 SECURITY CLEARANCE REQUIRED
                  </span>
                )
              ) : (
                project.growthHighlight
              )}
            </span>
          </div>

          <span
            className="sm:inline hidden"
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '9px',
              color: '#94a3b8',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              flexShrink: 0,
            }}
          >
            {project.scaleLabel}
          </span>
        </div>

        {/* ── Tagline Subtitle: Strict Fixed Height (20px) ── */}
        <p
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: '14px',
            fontWeight: 500,
            color: '#cbd5e1',
            margin: '0 0 6px',
            lineHeight: '20px',
            height: '20px',
            flexShrink: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {project.id === 'classified-project' ? (
            isDecrypted ? (
              <span style={{ color: '#fbbf24', fontFamily: 'monospace', fontSize: '13px' }}>
                ⚠ BUILD IN PROGRESS: Currently cooking in workspace
              </span>
            ) : (
              <span style={{ color: '#71717a', fontFamily: 'monospace', letterSpacing: '0.08em' }}>
                CODENAME: [REDACTED] • ████████████████
              </span>
            )
          ) : (
            project.tagline
          )}
        </p>

        {/* ── Description Paragraph: Strict Fixed Height (52px, 2-3 lines clamped) ── */}
        <p
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: '12.5px',
            lineHeight: '18px',
            color: '#94a3b8',
            margin: '0 0 10px',
            height: '52px',
            flexShrink: 0,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {project.id === 'classified-project' ? (
            isDecrypted ? (
              <span>
                Nice try! You bypassed the security gate, but this project is still actively baking in Shafiq&apos;s workspace. Features are being built and tested locally — check back soon or reach out to get notified!
              </span>
            ) : (
              <span>
                Classified full-stack project under heavy development.{' '}
                <span style={{ background: 'rgba(255, 255, 255, 0.12)', color: 'transparent', padding: '0 4px', borderRadius: '3px' }}>
                  ████████████████████████████████████████████████████
                </span>{' '}
                Coming soon to production.
              </span>
            )
          ) : (
            project.description
          )}
        </p>

        {/* ── Tech Stack Pills: Strict Fixed Height (24px) ── */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'nowrap',
            gap: '6px',
            height: '24px',
            marginBottom: '10px',
            flexShrink: 0,
            overflowX: 'auto',
            scrollbarWidth: 'none',
          }}
        >
          {project.stack.map((tech) => (
            <span
              key={tech}
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '10px',
                padding: '2px 7px',
                borderRadius: '4px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.09)',
                color: '#cbd5e1',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* ── Card Footer: Strict Fixed Height (38px) Pinned to Bottom ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          paddingTop: '12px',
          height: '38px',
          flexShrink: 0,
          boxSizing: 'border-box',
        }}
      >
        {project.id === 'classified-project' ? (
          isDecrypted ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <a
                href="https://x.com/solodev_sq"
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isInteractive ? 0 : -1}
                className="diamond-glow-amber"
                style={{
                  cursor: isInteractive ? 'pointer' : 'default',
                  padding: '5px 12px',
                  borderRadius: '5px',
                  fontSize: '11px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span className="diamond-sweep-beam" />
                <span style={{ position: 'relative', zIndex: 1 }}>Ping Shafiq On X ↗</span>
              </a>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsDecrypted(false);
                }}
                tabIndex={isInteractive ? 0 : -1}
                style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '9.5px',
                  color: '#94a3b8',
                  background: 'transparent',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  borderRadius: '4px',
                  padding: '4px 8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
              >
                Re-Lock 🔒
              </button>
            </div>
          ) : (
            <span
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '10px',
                color: '#f43f5e',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              <span>🔒</span>
              <span className="sm:inline hidden">RESTRICTED INTEL • HOLD SCANNER ABOVE TO DECRYPT</span>
              <span className="sm:hidden inline">HOLD SCANNER TO DECRYPT</span>
            </span>
          )
        ) : project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={isInteractive ? 0 : -1}
            className="diamond-glow-link"
            style={{
              cursor: isInteractive ? 'pointer' : 'default',
            }}
          >
            {/* Animated prismatic diamond sweep beam */}
            <span className="diamond-sweep-beam" />

            {/* Radiant Diamond Facet Gem Icon */}
            <span className="diamond-facet-icon" aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ display: 'block' }}>
                <path
                  d="M12 2L2 9L12 22L22 9L12 2Z"
                  stroke="#ffffff"
                  strokeWidth="2"
                  fill="rgba(255, 255, 255, 0.35)"
                  strokeLinejoin="round"
                />
                <path
                  d="M2 9H22M12 2L7.5 9L12 22L16.5 9L12 2Z"
                  stroke="rgba(255, 255, 255, 0.95)"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <span style={{ position: 'relative', zIndex: 1 }}>{project.liveLabel}</span>
          </a>
        ) : project.id === 'notes-summarizer' ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (isInteractive) setShowLiveDemo(true);
            }}
            tabIndex={isInteractive ? 0 : -1}
            className="diamond-glow-amber"
            style={{
              padding: '6px 14px',
              borderRadius: '6px',
              fontSize: '11.5px',
              cursor: isInteractive ? 'pointer' : 'default',
            }}
          >
            <span className="diamond-sweep-beam" />
            <span style={{ fontSize: '12px' }}>⚡</span>
            <span style={{ position: 'relative', zIndex: 1 }}>Open Live Flash Demo</span>
          </button>
        ) : (
          <span
            style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '11px',
              color: '#64748b',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              whiteSpace: 'nowrap',
            }}
          >
            <span>🔒</span> <span className="sm:inline hidden">Built, Local Only (Not Deployed)</span><span className="sm:hidden inline">Local Only (CLI)</span>
          </span>
        )}

        {/* Square Navigation Controls (← →) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (isInteractive) onPrev();
            }}
            tabIndex={isInteractive ? 0 : -1}
            aria-label="Previous project slide"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#94a3b8',
              cursor: isInteractive ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              if (!isInteractive) return;
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.color = '#94a3b8';
            }}
          >
            ←
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              if (isInteractive) onNext();
            }}
            tabIndex={isInteractive ? 0 : -1}
            aria-label="Next project slide"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#94a3b8',
              cursor: isInteractive ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              if (!isInteractive) return;
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.color = '#94a3b8';
            }}
          >
            →
          </button>
        </div>
      </div>
    </>
  );
}

export default function StackedProjectDeck() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next');
  const [outgoingProject, setOutgoingProject] = useState<ProjectItem | null>(null);
  const [showLiveDemo, setShowLiveDemo] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const animTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Touch swipe handling for mobile
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const touchStartTimeRef = useRef<number>(0);

  const handleDeckTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    touchStartTimeRef.current = Date.now();
  };

  const handleDeckTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;
    const elapsed = Date.now() - touchStartTimeRef.current;

    // Detect intentional horizontal swipe (horizontal movement exceeds vertical and meets threshold)
    if (Math.abs(deltaX) > Math.abs(deltaY) && (Math.abs(deltaX) > 35 || (Math.abs(deltaX) > 20 && elapsed < 350))) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  const activeProject = PROJECTS[currentIndex];
  const nextProject1 = PROJECTS[(currentIndex + 1) % PROJECTS.length];
  const nextProject2 = PROJECTS[(currentIndex + 2) % PROJECTS.length];

  const handleSlideChange = useCallback(
    (newIndex: number, dir: 'next' | 'prev') => {
      if (newIndex === currentIndex || isAnimating) return;

      if (animTimeoutRef.current) {
        clearTimeout(animTimeoutRef.current);
      }

      setOutgoingProject(PROJECTS[currentIndex]);
      setCurrentIndex(newIndex);
      setSlideDirection(dir);
      setIsAnimating(true);
      setShowLiveDemo(false);

      // Subtle, refined 440ms animation window
      animTimeoutRef.current = setTimeout(() => {
        setOutgoingProject(null);
        setIsAnimating(false);
      }, 440);
    },
    [currentIndex, isAnimating]
  );

  const goNext = useCallback(() => {
    const nextIdx = (currentIndex + 1) % PROJECTS.length;
    handleSlideChange(nextIdx, 'next');
  }, [currentIndex, handleSlideChange]);

  const goPrev = useCallback(() => {
    const prevIdx = (currentIndex - 1 + PROJECTS.length) % PROJECTS.length;
    handleSlideChange(prevIdx, 'prev');
  }, [currentIndex, handleSlideChange]);

  // ── Automatic Slideshow Engine: Auto-advances every 4.8s (pauses on hover or demo) ──
  useEffect(() => {
    if (isHovered || showLiveDemo) return;

    const timer = setTimeout(() => {
      goNext();
    }, AUTO_SLIDE_INTERVAL);

    return () => clearTimeout(timer);
  }, [currentIndex, isHovered, showLiveDemo, goNext]);

  // Clean up animation timers on unmount
  useEffect(() => {
    return () => {
      if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);
    };
  }, []);

  // Keyboard navigation (Arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev]);

  // Sharp, Box-Shaped Pitch Black Card Surface Design
  const getBoxCardStyle = (project: ProjectItem): React.CSSProperties => ({
    width: '100%',
    height: '560px',
    minHeight: '560px',
    borderRadius: '8px',
    background: '#000000',
    border: `1.5px solid rgba(${project.accentRgb}, 0.35)`,
    boxShadow: `
      0 25px 70px rgba(0, 0, 0, 0.95),
      0 0 45px rgba(${project.accentRgb}, 0.12)
    `,
    padding: '20px 20px',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    overflow: 'hidden',
    willChange: 'transform, opacity',
  });

  return (
    <section
      id="projects"
      style={{
        position: 'relative',
        minHeight: '100vh',
        width: '100%',
        padding: 'clamp(40px, 6vw, 60px) clamp(16px, 3.5vw, 36px) clamp(60px, 8vw, 100px)',
        boxSizing: 'border-box',
        zIndex: 10,
      }}
    >
      {/* ── Keyframe styles for subtle, buttery smooth slideshow deck transitions ── */}
      <style>{`
        @keyframes deckSlideOutNext {
          0% {
            transform: translateX(0px) translateY(0px) scale(1);
            opacity: 1;
          }
          100% {
            transform: translateX(-32px) translateY(-2px) scale(0.985);
            opacity: 0;
          }
        }

        @keyframes deckSlideInNext {
          0% {
            transform: translateY(-12px) scale(0.975);
            opacity: 0.65;
          }
          100% {
            transform: translateY(0px) scale(1);
            opacity: 1;
          }
        }

        @keyframes deckSlideOutPrev {
          0% {
            transform: translateY(0px) scale(1);
            opacity: 1;
          }
          100% {
            transform: translateY(-12px) scale(0.975);
            opacity: 0.65;
          }
        }

        @keyframes deckSlideInPrev {
          0% {
            transform: translateX(-32px) translateY(-2px) scale(0.985);
            opacity: 0;
          }
          100% {
            transform: translateX(0px) translateY(0px) scale(1);
            opacity: 1;
          }
        }

        @keyframes slideProgressFill {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>

      <div
        style={{
          maxWidth: '1380px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))',
          gap: 'clamp(28px, 4vw, 48px)',
          alignItems: 'start',
        }}
      >
        {/* ── Left Column: Software Developer Manifesto + Builder Skill Timeline (On Left Side) ── */}
        <div id="manifesto" style={{ position: 'sticky', top: '70px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <h2
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 'clamp(30px, 3.8vw, 50px)',
              fontWeight: 500,
              letterSpacing: '-0.035em',
              color: '#f8fafc',
              lineHeight: 1.22,
              margin: 0,
            }}
          >
            I am Shafiq,
            <br />
            i build{' '}
            <span
              style={{
                fontFamily: 'Fraunces, Georgia, serif',
                fontStyle: 'italic',
                fontWeight: 400,
                color: '#2dd4bf',
                textShadow: '0 0 35px rgba(45, 212, 191, 0.4)',
              }}
            >
              unconventional
            </span>
            <br />
            yet robust &amp; scalable
            <br />
            tools, AI systems &amp; web apps
            <br />
            that actually ship
          </h2>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#64748b',
            }}
          >
            <span>FULL-STACK / AI &amp; CLOUD / SYSTEMS</span>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#10b981',
                  boxShadow: '0 0 8px #10b981',
                }}
              />
              <span style={{ color: '#94a3b8' }}>6 ARCHITECTURES • 5 SHIPPED + 1 CLASSIFIED R&amp;D</span>
            </div>
          </div>

          {/* ── Builder Evolution Timeline Panel (Positioned on the Left Side) ── */}
          <div
            style={{
              padding: '16px 18px',
              borderRadius: '8px',
              background: '#04060a',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 12px 30px rgba(0, 0, 0, 0.7)',
              boxSizing: 'border-box',
              marginTop: '4px',
            }}
          >
            {/* Timeline Rail Top Meta: Heading + Complexity Gauge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '12px',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: activeProject.color, fontSize: '12px' }}>✦</span>
                <span
                  style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: '#f8fafc',
                  }}
                >
                  BUILDER SKILL TIMELINE
                </span>
              </div>

              {/* Complexity Gauge (1 to 6) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '9.5px',
                    letterSpacing: '0.08em',
                    color: '#64748b',
                    textTransform: 'uppercase',
                  }}
                >
                  COMPLEXITY: LVL {activeProject.complexityScore}/6
                </span>
                <div style={{ display: 'flex', gap: '3px' }}>
                  {[1, 2, 3, 4, 5, 6].map((lvl) => (
                    <span
                      key={lvl}
                      style={{
                        width: '9px',
                        height: '5px',
                        borderRadius: '2px',
                        background:
                          lvl <= activeProject.complexityScore
                            ? activeProject.color
                            : 'rgba(255, 255, 255, 0.1)',
                        boxShadow:
                          lvl <= activeProject.complexityScore
                            ? `0 0 8px ${activeProject.color}`
                            : 'none',
                        transition: 'all 0.3s ease',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* 5-Node Connected Progress Rail */}
            <div style={{ position: 'relative', width: '100%', paddingTop: '6px', paddingBottom: '6px' }}>
              {/* Base Rail Line */}
              <div
                style={{
                  position: 'absolute',
                  top: '14px',
                  left: '14px',
                  right: '14px',
                  height: '2px',
                  background: 'rgba(255, 255, 255, 0.1)',
                }}
              />
              {/* Active Glowing Progress Fill */}
              <div
                style={{
                  position: 'absolute',
                  top: '14px',
                  left: '14px',
                  width: `calc(${(currentIndex / (PROJECTS.length - 1)) * 100}% - ${currentIndex === 0 ? 0 : 16}px)`,
                  height: '2px',
                  background: `linear-gradient(to right, #38bdf8, ${activeProject.color})`,
                  boxShadow: `0 0 10px ${activeProject.color}`,
                  transition: 'width 0.44s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />

              {/* 5 Chronological Milestone Nodes */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                {PROJECTS.map((p, idx) => {
                  const isActive = idx === currentIndex;
                  const isPassed = idx < currentIndex;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSlideChange(idx, idx > currentIndex ? 'next' : 'prev')}
                      aria-label={`Jump to stage ${p.stageTitle}`}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      {/* Node Pip */}
                      <div
                        style={{
                          width: isActive ? '16px' : '12px',
                          height: isActive ? '16px' : '12px',
                          borderRadius: '50%',
                          background: isActive
                            ? p.color
                            : isPassed
                            ? 'rgba(255, 255, 255, 0.7)'
                            : '#0c1017',
                          border: isActive
                            ? '2px solid #ffffff'
                            : `1.5px solid ${isPassed ? p.color : 'rgba(255, 255, 255, 0.2)'}`,
                          boxShadow: isActive ? `0 0 12px ${p.color}` : 'none',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.3s ease',
                        }}
                      >
                        {isPassed && <span style={{ fontSize: '7px', color: '#000000', fontWeight: 900 }}>✓</span>}
                      </div>

                      {/* Stage Label */}
                      <span
                        style={{
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: '9.5px',
                          fontWeight: isActive ? 700 : 500,
                          color: isActive ? '#f8fafc' : isPassed ? '#94a3b8' : '#475569',
                          transition: 'color 0.3s ease',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span className="sm:inline hidden">{p.order} {p.title.split(' ')[0]}</span>
                        <span className="sm:hidden inline">{isActive ? p.title.split(' ')[0] : p.order}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Current Stage Breakdown */}
            <div
              style={{
                marginTop: '10px',
                paddingTop: '10px',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '10.5px',
                  color: activeProject.color,
                  fontWeight: 600,
                }}
              >
                {activeProject.stageTitle}: {activeProject.scaleLabel}
              </span>
              <span
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontSize: '10.5px',
                  color: '#64748b',
                }}
              >
                Auto-cycling with deck ↗
              </span>
            </div>
          </div>
        </div>

        {/* ── Right Column: Stacked Architectural Black Box Deck (Starts directly at top!) ── */}
        <div
          className="deck-column-wrapper"
          style={{ position: 'relative', width: '100%', perspective: '1400px' }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* 3D Stack Stage Container with Mobile Touch Swipe */}
          <div
            className="deck-stage-container"
            onTouchStart={handleDeckTouchStart}
            onTouchEnd={handleDeckTouchEnd}
            style={{
              position: 'relative',
              width: '100%',
              height: '560px',
              touchAction: 'pan-y',
            }}
          >
            {/* ── Background Stacked Box Card 2 (Deepest in stack, pure black box) ── */}
            <div
              onClick={() => handleSlideChange((currentIndex + 2) % PROJECTS.length, 'next')}
              aria-label={`Jump to ${nextProject2.title}`}
              className="project-card-ghost-2"
              style={{
                position: 'absolute',
                top: '-32px',
                right: '20px',
                left: '20px',
                height: '80px',
                borderRadius: '8px',
                background: '#05070a',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                boxShadow: '0 15px 40px rgba(0, 0, 0, 0.7)',
                transform:
                  isAnimating && slideDirection === 'next'
                    ? 'translateZ(-35px) scale(0.965) translateY(10px)'
                    : 'translateZ(-70px) scale(0.93)',
                filter: isAnimating && slideDirection === 'next' ? 'blur(0.6px)' : 'blur(1.5px)',
                opacity: isAnimating && slideDirection === 'next' ? 0.72 : 0.5,
                padding: '8px 20px',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                transition: 'all 0.44s cubic-bezier(0.22, 1, 0.36, 1)',
                cursor: 'pointer',
                zIndex: 1,
              }}
            >
              <span
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontSize: '16px',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  textTransform: 'uppercase',
                  color: '#475569',
                }}
              >
                {nextProject2.title}
              </span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: '#334155' }}>
                {nextProject2.stageTitle}
              </span>
            </div>

            {/* ── Background Stacked Box Card 1 (Middle in stack, pure black box) ── */}
            <div
              onClick={goNext}
              aria-label={`Next project preview: ${nextProject1.title}`}
              className="project-card-ghost-1"
              style={{
                position: 'absolute',
                top: '-16px',
                right: '10px',
                left: '10px',
                height: '80px',
                borderRadius: '8px',
                background: '#080a0f',
                border: '1px solid rgba(255, 255, 255, 0.09)',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
                transform:
                  isAnimating && slideDirection === 'next'
                    ? 'translateZ(0px) scale(0.99) translateY(10px)'
                    : 'translateZ(-35px) scale(0.965)',
                filter: isAnimating && slideDirection === 'next' ? 'blur(0.2px)' : 'blur(0.7px)',
                opacity: isAnimating && slideDirection === 'next' ? 0.95 : 0.78,
                padding: '8px 20px',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                transition: 'all 0.44s cubic-bezier(0.22, 1, 0.36, 1)',
                cursor: 'pointer',
                zIndex: 2,
              }}
            >
              <span
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontSize: '17px',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  textTransform: 'uppercase',
                  color: '#64748b',
                }}
              >
                {nextProject1.title}
              </span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: '#475569' }}>
                {nextProject1.stageTitle}
              </span>
            </div>

            {/* ── Active / Incoming Foreground Box Card ── */}
            <div
              key={activeProject.id}
              className="project-card-box"
              style={{
                ...getBoxCardStyle(activeProject),
                position: 'relative',
                animation: isAnimating
                  ? `${slideDirection === 'next' ? 'deckSlideInNext' : 'deckSlideInPrev'} 0.44s cubic-bezier(0.22, 1, 0.36, 1) forwards`
                  : undefined,
                transition: !isAnimating ? 'border-color 0.4s ease, box-shadow 0.4s ease' : undefined,
                zIndex: slideDirection === 'next' ? 10 : 12,
              }}
            >
              <ProjectCardContent
                project={activeProject}
                showLiveDemo={showLiveDemo}
                setShowLiveDemo={setShowLiveDemo}
                onNext={goNext}
                onPrev={goPrev}
                isInteractive={!isAnimating}
                isPaused={isHovered}
              />
            </div>

            {/* ── Outgoing Box Card (Cross-Glides out softly, Strict 580px Height) ── */}
            {outgoingProject && (
              <div
                aria-hidden="true"
                className="project-card-box"
                style={{
                  ...getBoxCardStyle(outgoingProject),
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  animation: `${slideDirection === 'next' ? 'deckSlideOutNext' : 'deckSlideOutPrev'} 0.44s cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                  pointerEvents: 'none',
                  zIndex: slideDirection === 'next' ? 12 : 10,
                }}
              >
                <ProjectCardContent
                  project={outgoingProject}
                  showLiveDemo={false}
                  setShowLiveDemo={() => {}}
                  onNext={() => {}}
                  onPrev={() => {}}
                  isInteractive={false}
                  isPaused={false}
                />
              </div>
            )}
          </div>

          {/* ── Bottom Console Bar: Segmented Slideshow Progress Bar & Station Count ── */}
          <div
            className="deck-console-bar"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '22px',
              paddingRight: '6px',
              paddingLeft: '4px',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            {/* Left: Segmented Project Progress Bars (Click any to jump) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {PROJECTS.map((p, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSlideChange(idx, idx > currentIndex ? 'next' : 'prev')}
                    aria-label={`Jump to slide ${p.title}`}
                    style={{
                      width: 'clamp(26px, 6vw, 38px)',
                      height: '5px',
                      borderRadius: '2px',
                      background: isActive ? activeProject.color : 'rgba(255, 255, 255, 0.12)',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                      boxShadow: isActive ? `0 0 10px ${activeProject.color}` : 'none',
                      padding: 0,
                    }}
                  />
                );
              })}
            </div>

            {/* Right: Hover-Pause Status & Slide Count */}
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '11px',
                letterSpacing: '0.08em',
                color: '#64748b',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: 'nowrap',
              }}
            >
              <span className="sm:inline hidden">{isHovered ? 'HOVERED (PAUSED)' : 'AUTO-CYCLING'}</span>
              <span className="sm:inline hidden" style={{ color: 'rgba(255, 255, 255, 0.2)' }}>|</span>
              <span style={{ color: '#94a3b8' }}>
                <span className="sm:inline hidden">STAGE </span>{activeProject.order} OF 06
              </span>
            </div>
          </div>

          {/* Mobile Swipe Hint */}
          <div
            className="sm:hidden"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              marginTop: '12px',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '11px',
              color: '#64748b',
              letterSpacing: '0.04em',
            }}
          >
            <span>← Swipe card to browse projects →</span>
          </div>
        </div>
      </div>

      {/* ── 1990s NeXTSTEP / Silicon Graphics UNIX Workstation Modal ── */}
      <NotesSummarizerModal
        isOpen={showLiveDemo}
        onClose={() => setShowLiveDemo(false)}
      />
    </section>
  );
}
