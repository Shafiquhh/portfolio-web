'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface GrandUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetEasterEgg: () => void;
}

export default function GrandUnlockModal({
  isOpen,
  onClose,
  onResetEasterEgg,
}: GrandUnlockModalProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll so page behind cannot scroll or break while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevTouchAction = document.body.style.touchAction;
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.touchAction = prevTouchAction;
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('shafiquhh@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2400);
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(16px, 4vw, 32px)',
        backgroundColor: 'rgba(5, 3, 12, 0.86)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* ── Minimal Dossier Card ── */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '560px',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#0c0a18',
          border: '1px solid rgba(251, 191, 36, 0.35)',
          borderRadius: '16px',
          boxShadow: `
            0 32px 80px -12px rgba(0, 0, 0, 0.95),
            0 0 40px rgba(251, 191, 36, 0.16),
            inset 0 1px 0 rgba(255, 255, 255, 0.15)
          `,
          overflow: 'hidden',
          animation: 'fadeInModal 0.25s ease-out forwards',
        }}
      >
        {/* Subtle Top Amber Glow Line */}
        <div
          style={{
            height: '2px',
            width: '100%',
            background: 'linear-gradient(90deg, transparent, #fbbf24, #f59e0b, transparent)',
          }}
        />

        {/* ── Minimal Header ── */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 22px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: '#fbbf24',
                boxShadow: '0 0 10px #fbbf24',
              }}
            />
            <span
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: '#fbbf24',
                textTransform: 'uppercase',
              }}
            >
              ✦ SECRET ARCHIVE // DEVE[LO]PER × CREAT[IV]E
            </span>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '6px',
              padding: '4px 10px',
              color: '#94a3b8',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.18s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#94a3b8';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
            }}
          >
            ESC ✕
          </button>
        </div>

        {/* ── Content Body ── */}
        <div
          style={{
            padding: 'clamp(22px, 4vw, 32px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: 'clamp(22px, 3.8vw, 28px)',
                fontWeight: 700,
                color: '#f8fafc',
                letterSpacing: '-0.03em',
                lineHeight: 1.2,
                margin: '0 0 10px 0',
              }}
            >
              You found the hidden craft.
            </h2>

            <p
              style={{
                fontFamily: 'Fraunces, Georgia, serif',
                fontStyle: 'italic',
                fontSize: 'clamp(15px, 2.5vw, 17px)',
                color: '#e2e8f0',
                lineHeight: 1.6,
                margin: '0 0 12px 0',
              }}
            >
              &ldquo;Most people spend three seconds skimming a portfolio and move on. You took the time to explore the optics, hold focus, and burn through the circuit.&rdquo;
            </p>

            <p
              style={{
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: '13px',
                color: '#94a3b8',
                lineHeight: 1.65,
                margin: 0,
              }}
            >
              I build systems and interfaces with that exact mindset: high craft, zero fluff, and obsessive attention to detail. If you want to build something memorable together, let&apos;s connect directly.
            </p>
          </div>

          {/* Author info pill */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              backgroundColor: '#120d24',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <div>
              <div style={{ color: '#f8fafc', fontSize: '13px', fontWeight: 600 }}>Shafiq</div>
              <div style={{ color: '#64748b', fontSize: '11px' }}>Software Developer &amp; Builder • India</div>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 8px',
                borderRadius: '4px',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                color: '#10b981',
                fontSize: '11px',
                fontWeight: 600,
              }}
            >
              ● AVAILABLE FOR WORK
            </div>
          </div>

          {/* ── Direct Minimal Actions ── */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '10px',
              paddingTop: '6px',
            }}
          >
            {/* Copy Email */}
            <button
              onClick={handleCopyEmail}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px 14px',
                borderRadius: '8px',
                backgroundColor: copiedEmail ? '#10b981' : '#f59e0b',
                color: '#080511',
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.03em',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: copiedEmail
                  ? '0 0 16px rgba(16, 185, 129, 0.4)'
                  : '0 0 16px rgba(245, 158, 11, 0.35)',
              }}
            >
              {copiedEmail ? '✓ COPIED EMAIL' : '📋 COPY DIRECT EMAIL'}
            </button>

            {/* GitHub */}
            <a
              href="https://github.com/Shafiquhh"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '12px 14px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                color: '#f8fafc',
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: '12px',
                fontWeight: 600,
                border: '1px solid rgba(255, 255, 255, 0.12)',
                textDecoration: 'none',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
              }}
            >
              💬 GITHUB ↗
            </a>

            {/* Reset Puzzle */}
            <button
              onClick={() => {
                onResetEasterEgg();
                onClose();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '12px 14px',
                borderRadius: '8px',
                backgroundColor: 'transparent',
                color: '#94a3b8',
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: '12px',
                fontWeight: 600,
                border: '1px dashed rgba(255, 255, 255, 0.2)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#ef4444';
                e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#94a3b8';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
              }}
            >
              ⚡ RESET PUZZLE
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
