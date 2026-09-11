'use client';

import AuroraBackdrop from './components/editorial/AuroraBackdrop';
import EditorialHero from './components/editorial/EditorialHero';
import StackedProjectDeck from './components/editorial/StackedProjectDeck';

/**
 * Shafiq — Developer Portfolio
 * Exact replication of the Awwwards-tier visual design & motion aesthetic
 * from the uploaded video (original-1f1610f0a43c0aed537ab125d7ef8e45.mp4).
 */
export default function Home() {
  return (
    <main
      style={{
        position: 'relative',
        minHeight: '100vh',
        background: '#07090e',
        color: '#f8fafc',
        overflowX: 'hidden',
      }}
    >
      {/* ── 1. Atmospheric Deep Aurora Glow & Tactile Film Grain ── */}
      <AuroraBackdrop />

      {/* ── 2. Editorial Hero Section with Looping Glass Refraction Lens (00:00 - 00:06 in video) ── */}
      <EditorialHero />

      {/* ── 4. Stacked 3D Perspective Project Deck & Manifesto (00:07 - 00:12 in video) ── */}
      <StackedProjectDeck />

      {/* ── 5. Minimalist Editorial Footer ── */}
      <footer
        style={{
          position: 'relative',
          zIndex: 10,
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          padding: '40px 36px 60px',
          maxWidth: '1380px',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '14px',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: '#f8fafc',
            }}
          >
            SHAFIQ
          </span>
          <span style={{ color: '#64748b', fontSize: '13px' }}>— Software Developer &amp; Builder</span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '28px',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '11px',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#94a3b8',
          }}
        >
          <a
            href="https://github.com/Shafiquhh"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#94a3b8', textDecoration: 'none' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
          >
            GitHub ↗
          </a>
          <a
            href="https://x.com/solodev_sq"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#94a3b8', textDecoration: 'none' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#fbbf24')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
          >
            X ↗
          </a>
          <a
            href="https://www.instagram.com/shafiquhh"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#94a3b8', textDecoration: 'none' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#34d399')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
          >
            Instagram ↗
          </a>
        </div>
      </footer>
    </main>
  );
}
