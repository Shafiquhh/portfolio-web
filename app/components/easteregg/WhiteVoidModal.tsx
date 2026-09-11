'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface WhiteVoidModalProps {
  isOpen: boolean;
  onRestore: () => void;
}

export default function WhiteVoidModal({ isOpen, onRestore }: WhiteVoidModalProps) {
  const [mounted, setMounted] = useState(false);
  const [opacity, setOpacity] = useState(0);
  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll while void is active
  useEffect(() => {
    if (!isOpen) {
      setOpacity(0);
      setIsRestoring(false);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    const prevTouchAction = document.body.style.touchAction;
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    // Subtly and gracefully fade in the white void
    const timer = setTimeout(() => {
      setOpacity(1);
    }, 40);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.body.style.touchAction = prevTouchAction;
    };
  }, [isOpen]);

  // Handle keyboard shortcut (ESC or Enter to restore timeline)
  useEffect(() => {
    if (!isOpen || isRestoring) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        handleRestoreClick();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isRestoring]);

  const handleRestoreClick = () => {
    if (isRestoring) return;
    setIsRestoring(true);
    // Smoothly fade out the white void
    setOpacity(0);
    setTimeout(() => {
      onRestore();
      setIsRestoring(false);
    }, 700);
  };

  if (!mounted || (!isOpen && opacity === 0)) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="The Void"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffffff',
        opacity: opacity,
        transition: 'opacity 1.05s cubic-bezier(0.16, 1, 0.3, 1)',
        pointerEvents: isOpen && !isRestoring ? 'auto' : 'none',
        userSelect: 'none',
        overflow: 'hidden',
      }}
    >
      {/* ── Ultra-subtle ambient warmth vignette (completely clean & empty) ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 1) 0%, rgba(246, 246, 248, 0.95) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* ── Center Content: Coding font 'Hello world..' and minimal restore button ── */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '24px',
          maxWidth: '680px',
        }}
      >
        {/* Main Monospace Statement */}
        <h1
          style={{
            fontFamily: 'JetBrains Mono, monospace, ui-monospace',
            fontSize: 'clamp(28px, 5.5vw, 54px)',
            fontWeight: 500,
            letterSpacing: '-0.03em',
            color: '#09090b',
            margin: '0 0 36px 0',
            lineHeight: 1.15,
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          <span>Hello world..</span>
          <span
            style={{
              display: 'inline-block',
              width: '3px',
              height: '0.9em',
              backgroundColor: '#09090b',
              marginLeft: '6px',
              animation: 'voidBlinkCursor 1.05s infinite step-start',
            }}
          />
        </h1>

        {/* Minimal 'restore timeline' Button */}
        <button
          onClick={handleRestoreClick}
          style={{
            fontFamily: 'JetBrains Mono, monospace, ui-monospace',
            fontSize: '12px',
            fontWeight: 500,
            letterSpacing: '0.14em',
            textTransform: 'lowercase',
            color: '#71717a',
            backgroundColor: 'transparent',
            border: '1px solid rgba(0, 0, 0, 0.12)',
            padding: '10px 22px',
            borderRadius: '24px',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            outline: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#09090b';
            e.currentTarget.style.borderColor = 'rgba(0, 0, 0, 0.45)';
            e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.03)';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#71717a';
            e.currentTarget.style.borderColor = 'rgba(0, 0, 0, 0.12)';
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <span>restore timeline</span>
          <span style={{ fontSize: '11px', opacity: 0.6 }}>↺</span>
        </button>
      </div>

      <style jsx global>{`
        @keyframes voidBlinkCursor {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>,
    document.body
  );
}
