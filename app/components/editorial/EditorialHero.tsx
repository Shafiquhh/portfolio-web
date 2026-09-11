'use client';

/**
 * EditorialHero: Replicates 00:00 - 00:06 of original-1f1610f0a43c0aed537ab125d7ef8e45.mp4
 * Features:
 * - Asymmetric typography pairing: bold grotesque sans + warm golden italic serif
 * - Exact corner micro-metadata grid
 * - Clean editorial header navigation
 */
import { useRef, useState } from 'react';
import GlassRefractionLens from '../lens/GlassRefractionLens';
import GrandUnlockModal from '../GrandUnlockModal';
import WhiteVoidModal from '../easteregg/WhiteVoidModal';

interface EditorialCharProps {
  char: string;
  isSerif?: boolean;
  isLens?: boolean;
  index: number;
  total: number;
  burnTarget?: 'lo' | 'iv';
  isBurned?: boolean;
}

function EditorialChar({
  char,
  isSerif = false,
  isLens = false,
  index,
  total,
  burnTarget,
  isBurned = false,
}: EditorialCharProps) {
  if (!isLens) {
    return (
      <span
        data-burn-target={burnTarget}
        data-burned={isBurned ? 'true' : 'false'}
        className={isBurned ? 'burned-char-amber' : undefined}
        style={{
          position: 'relative',
          display: 'inline-block',
          whiteSpace: 'pre',
          transition: 'color 0.4s ease, text-shadow 0.4s ease',
          ...(isBurned
            ? {
              color: '#ffbe3b',
              textShadow:
                '0 0 6px #ff3b00, 0 0 14px #ff7b00, 0 0 24px rgba(255, 69, 0, 0.85), 0 0 38px rgba(255, 140, 0, 0.55)',
            }
            : {}),
        }}
      >
        {char}
      </span>
    );
  }

  // Inside the lens: each letter reacts dynamically to the glass loupe in real-time
  const coreColor = isBurned
    ? '#ffbe3b'
    : isSerif
      ? '#e5a84b'
      : '#f8fafc';

  // Normalized position across the word (-0.5 = leftmost char, 0 = center, +0.5 = rightmost)
  const norm = total > 1 ? (index / (total - 1)) - 0.5 : 0;

  // Lateral chromatic dispersion bias per letter
  const redBaseX = Math.round(-3 - 4 * Math.max(0, -norm * 2));
  const blueBaseX = Math.round(3 + 4 * Math.max(0, norm * 2));
  const redBaseY = Math.round(-1 - norm * 1.5);
  const blueBaseY = Math.round(1 + norm * 1.5);

  return (
    <span
      data-lens-char="true"
      data-burn-target={burnTarget}
      data-burned={isBurned ? 'true' : 'false'}
      style={{
        position: 'relative',
        display: 'inline-block',
        whiteSpace: 'pre',
      }}
    >
      {/* ── Layer 1: Red / Magenta Parallax Zoom Spectrum (Reacts dynamically to glass presence) ── */}
      <span
        data-char-red="true"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          color: isBurned ? 'rgba(255, 80, 0, 0.95)' : 'rgba(255, 30, 86, 0.95)',
          transformOrigin: '50% 50%',
          filter: 'blur(1.4px)',
          opacity: 0,
          pointerEvents: 'none',
          userSelect: 'none',
          willChange: 'transform, opacity',
          textShadow: `
            ${redBaseX}px ${redBaseY}px 4px ${isBurned ? 'rgba(255, 80, 0, 0.95)' : 'rgba(255, 30, 86, 0.95)'},
            ${redBaseX * 2}px ${redBaseY * 2}px 8px rgba(244, 63, 94, 0.75),
            ${redBaseX * 3}px ${redBaseY * 3}px 15px rgba(239, 68, 68, 0.45)
          `,
        }}
      >
        {char}
      </span>

      {/* ── Layer 2: Cyan / Royal Blue Parallax Depth Spectrum (Reacts dynamically to glass presence) ── */}
      <span
        data-char-blue="true"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          color: isBurned ? 'rgba(255, 190, 50, 0.95)' : 'rgba(0, 215, 255, 0.95)',
          transformOrigin: '50% 50%',
          filter: 'blur(1.4px)',
          opacity: 0,
          pointerEvents: 'none',
          userSelect: 'none',
          willChange: 'transform, opacity',
          textShadow: `
            ${blueBaseX}px ${blueBaseY}px 4px ${isBurned ? 'rgba(255, 190, 50, 0.95)' : 'rgba(0, 215, 255, 0.95)'},
            ${blueBaseX * 2}px ${blueBaseY * 2}px 8px rgba(56, 189, 248, 0.75),
            ${blueBaseX * 3}px ${blueBaseY * 3}px 15px rgba(59, 130, 246, 0.45)
          `,
        }}
      >
        {char}
      </span>

      {/* ── Layer 3: Central Spectral Convergence Glow ── */}
      <span
        data-char-glow="true"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          color: isBurned ? '#ffbe3b' : isSerif ? '#e5a84b' : '#f8fafc',
          opacity: 0,
          pointerEvents: 'none',
          userSelect: 'none',
          willChange: 'opacity',
          textShadow: `
            0 0 5px ${isBurned ? 'rgba(255, 69, 0, 0.85)' : 'rgba(234, 179, 8, 0.65)'},
            0 0 12px ${isBurned ? 'rgba(255, 140, 0, 0.75)' : isSerif ? 'rgba(229, 168, 75, 0.55)' : 'rgba(255, 255, 255, 0.35)'}
          `,
        }}
      >
        {char}
      </span>

      {/* ── Layer 4 (Front): Sharp Optical Focal Core ── */}
      <span
        className={isBurned ? 'burned-char-amber' : undefined}
        style={{
          position: 'relative',
          display: 'inline-block',
          color: coreColor,
          zIndex: 4,
          textShadow: isBurned
            ? '0 0 8px #ff3b00, 0 0 18px #ff7b00, 0 0 28px rgba(255, 69, 0, 0.95), 0 0 42px rgba(255, 140, 0, 0.6)'
            : isSerif
              ? '0 0 24px rgba(229, 168, 75, 0.3)'
              : '0 0 14px rgba(255, 255, 255, 0.2)',
        }}
      >
        {char}
      </span>
    </span>
  );
}

// Extract HeadlineTypography before EditorialHero to ensure zero-TDZ hoisting in Turbopack
export function HeadlineTypography({
  isLens = false,
  loBurned = false,
  ivBurned = false,
}: {
  isLens?: boolean;
  loBurned?: boolean;
  ivBurned?: boolean;
}) {
  const renderWord = (word: string, isSerif: boolean) => (
    <span style={{ display: 'inline-flex', whiteSpace: 'nowrap' }}>
      {word.split('').map((char, index) => {
        let burnTarget: 'lo' | 'iv' | undefined = undefined;
        let isBurned = false;

        // 'lo' in 'developer': indices 4 and 5
        if (word === 'developer' && (index === 4 || index === 5)) {
          burnTarget = 'lo';
          isBurned = loBurned;
        }
        // 'iv' in 'Creative': indices 5 and 6
        else if (word === 'Creative' && (index === 5 || index === 6)) {
          burnTarget = 'iv';
          isBurned = ivBurned;
        }

        return (
          <EditorialChar
            key={index}
            char={char}
            isSerif={isSerif}
            isLens={isLens}
            index={index}
            total={word.length}
            burnTarget={burnTarget}
            isBurned={isBurned}
          />
        );
      })}
    </span>
  );

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: 'fit-content',
        margin: '0 auto',
        maxWidth: '100%',
      }}
    >
      {/* Line 1: 'Creative' (Sans) + 'software' (Warm Golden Italic Serif) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'flex-start',
          gap: 'clamp(8px, 2.2vw, 36px)',
          lineHeight: 0.98,
          flexWrap: 'nowrap',
        }}
      >
        <span
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 'clamp(44px, 12vw, 140px)',
            fontWeight: 600,
            letterSpacing: '-0.04em',
            color: '#f8fafc',
            textTransform: 'none',
          }}
        >
          {renderWord('Creative', false)}
        </span>

        <span
          style={{
            fontFamily: 'Fraunces, Georgia, serif',
            fontStyle: 'italic',
            fontWeight: 400,
            fontSize: 'clamp(32px, 8.8vw, 106px)',
            color: '#e5a84b',
            letterSpacing: '-0.02em',
            textShadow: isLens ? undefined : '0 0 40px rgba(229, 168, 75, 0.25)',
          }}
        >
          {renderWord('software', true)}
        </span>
      </div>

      {/* Line 2: 'developer' (Right-aligned under the lockup, exactly like the image) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          width: '100%',
          marginTop: 'clamp(6px, 1.4vw, 20px)',
          lineHeight: 0.98,
        }}
      >
        <span
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 'clamp(44px, 12vw, 140px)',
            fontWeight: 600,
            letterSpacing: '-0.04em',
            color: '#f8fafc',
            textTransform: 'none',
          }}
        >
          {renderWord('developer', false)}
        </span>
      </div>
    </div>
  );
}

export default function EditorialHero() {
  const headlineRef = useRef<HTMLDivElement>(null);
  const [loBurned, setLoBurned] = useState(false);
  const [ivBurned, setIvBurned] = useState(false);
  const [showGrandUnlock, setShowGrandUnlock] = useState(false);
  const [isVoidActive, setIsVoidActive] = useState(false);

  const handleBurnLo = () => {
    setLoBurned(true);
  };

  const handleBurnIv = () => {
    setIvBurned(true);
  };

  const handleGrandUnlock = () => {
    setShowGrandUnlock(true);
  };

  const handleResetEasterEgg = () => {
    setLoBurned(false);
    setIvBurned(false);
    setShowGrandUnlock(false);
  };

  return (
    <section
      id="hero"
      style={{
        position: 'relative',
        minHeight: '100svh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'clamp(16px, 3vw, 32px) clamp(16px, 3.5vw, 36px) clamp(24px, 4vw, 44px)',
        boxSizing: 'border-box',
        zIndex: 10,
      }}
    >
      {/* ── Top Editorial Navigation Bar ── */}
      <nav
        aria-label="Main Navigation"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          maxWidth: '1380px',
          margin: '0 auto',
        }}
      >
        {/* Brand Name */}
        <a
          href="#hero"
          style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: '14px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: '#f8fafc',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>SHAFIQ</span>
          <span
            style={{
              width: '5px',
              height: '5px',
              borderRadius: '50%',
              background: '#38bdf8',
              boxShadow: '0 0 8px #38bdf8',
            }}
          />
        </a>

        {/* Right Side: Links & Secret Archive Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '36px',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#94a3b8',
            }}
            className="hidden sm:flex"
          >
            <a
              href="#projects"
              style={{ color: '#cbd5e1', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#cbd5e1')}
            >
              PROJECTS
            </a>
            <a
              href="#manifesto"
              style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
            >
              ABOUT
            </a>
            <a
              href="https://github.com/Shafiquhh"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
            >
              GITHUB
            </a>
            <a
              href="https://x.com/solodev_sq"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#94a3b8', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
            >
              CONTACT
            </a>
          </div>

          {/* Re-open Secret Archive Badge if solved (Clean, minimal, non-jumping) */}
          {loBurned && ivBurned && (
            <button
              onClick={() => setShowGrandUnlock(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '20px',
                backgroundColor: 'rgba(251, 191, 36, 0.1)',
                border: '1px solid rgba(251, 191, 36, 0.35)',
                color: '#fbbf24',
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.06em',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(251, 191, 36, 0.18)';
                e.currentTarget.style.borderColor = 'rgba(251, 191, 36, 0.7)';
                e.currentTarget.style.boxShadow = '0 0 12px rgba(251, 191, 36, 0.25)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(251, 191, 36, 0.1)';
                e.currentTarget.style.borderColor = 'rgba(251, 191, 36, 0.35)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <span>✦ SECRET ARCHIVE</span>
              <span style={{ fontSize: '10px', opacity: 0.8 }}>↗</span>
            </button>
          )}
        </div>
      </nav>

      {/* ── Full Editorial Glass Canvas & Centerpiece (Occupies full space between nav & footer) ── */}
      <div
        ref={headlineRef}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '1380px',
          margin: '0 auto',
          flex: 1,
          minHeight: 'clamp(320px, 52vh, 640px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          userSelect: 'none',
        }}
      >
        {/* Glass Refraction & Magnification Prism (glides across full canvas) */}
        <GlassRefractionLens
          containerRef={headlineRef}
          loBurned={loBurned}
          ivBurned={ivBurned}
          onBurnLo={handleBurnLo}
          onBurnIv={handleBurnIv}
          onGrandUnlock={handleGrandUnlock}
          isBroken={isVoidActive}
          onShatter={() => setIsVoidActive(true)}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HeadlineTypography
              isLens={true}
              loBurned={loBurned}
              ivBurned={ivBurned}
            />
          </div>
        </GlassRefractionLens>

        {/* Real Background Headline Typography */}
        <HeadlineTypography
          isLens={false}
          loBurned={loBurned}
          ivBurned={ivBurned}
        />
      </div>

      {/* ── Grand Unlock Modal (Secret Developer Transmission) ── */}
      <GrandUnlockModal
        isOpen={showGrandUnlock}
        onClose={() => setShowGrandUnlock(false)}
        onResetEasterEgg={handleResetEasterEgg}
      />

      {/* ── White Void Easter Egg Modal (Triggered by shaking the glass) ── */}
      <WhiteVoidModal
        isOpen={isVoidActive}
        onRestore={() => setIsVoidActive(false)}
      />

      {/* ── Bottom Corner Metadata Grid (Exact Video Quadrants) ── */}
      <footer
        style={{
          width: '100%',
          maxWidth: '1380px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))',
          gap: 'clamp(14px, 3vw, 28px)',
          alignItems: 'end',
          paddingTop: 'clamp(12px, 2vw, 20px)',
        }}
      >
        {/* Quadrant 1: Discipline & Availability */}
        <div>
          <p
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#f8fafc',
              margin: '0 0 10px',
              lineHeight: 1.5,
            }}
          >
            AI SYSTEMS / FULL-STACK
            <br />
            / WEB &amp; CLOUD
          </p>
          <p
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '10px',
              fontWeight: 500,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#64748b',
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            CURRENTLY AVAILABLE
            <br />
            FOR COLLABORATION
            <br />
            WORLDWIDE
          </p>
        </div>

        {/* Quadrant 2: Location & Proven Track Record */}
        <div>
          <p
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#f8fafc',
              margin: '0 0 10px',
              lineHeight: 1.5,
            }}
          >
            BASED IN
            <br />
            INDIA
          </p>
          <p
            suppressHydrationWarning
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '10px',
              fontWeight: 500,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#64748b',
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            5 SHIPPED
            <br />
            1 IN STEALTH
          </p>
        </div>

        {/* Quadrant 3: Quick Action / Scroll Hint */}
        <div style={{ textAlign: 'right' }} className="hidden sm:block">
          <a
            href="#manifesto"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '11px',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#94a3b8',
              textDecoration: 'none',
              padding: '8px 16px',
              borderRadius: '20px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              background: 'rgba(255, 255, 255, 0.03)',
              backdropFilter: 'blur(8px)',
              transition: 'border-color 0.2s, color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(229, 168, 75, 0.4)';
              e.currentTarget.style.color = '#f8fafc';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.color = '#94a3b8';
            }}
          >
            <span>EXPLORE WORK</span>
            <span>↓</span>
          </a>
        </div>
      </footer>
    </section>
  );
}

