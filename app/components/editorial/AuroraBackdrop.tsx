'use client';

import React, { useEffect, useState } from 'react';

/**
 * AuroraBackdrop: Deep Obsidian Atmosphere with Smooth Scroll-Reactive Aurora Blooms & Tactile Film Grain
 * Matches the exact color transitions from original-1f1610f0a43c0aed537ab125d7ef8e45.mp4:
 * - At the top (Hero): Minimal deep sapphire/cobalt spotlight on obsidian (frame 00s).
 * - On scroll (Projects/Manifesto): Smoothly blooms into rich chromatic aurora
 *   (warm gold/amber on left, magenta in center, radiant emerald/teal on right - frames 07s - 11s).
 */
export default function AuroraBackdrop() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY || window.pageYOffset;
          const viewportH = window.innerHeight || 800;
          // Progress from 0 (at hero top) to 1 (when scrolled ~60-80% into page)
          const progress = Math.min(1, Math.max(0, scrollY / (viewportH * 0.75)));
          setScrollProgress(progress);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Calculate dynamic opacities and translations based on scroll
  const heroSpotlightOpacity = Math.max(0.2, 0.85 - scrollProgress * 0.45);
  const auroraBloomOpacity = Math.min(1, scrollProgress * 1.1);
  const auroraYOffset = (1 - scrollProgress) * 60; // Slid down slightly at top, slides up smoothly

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        background: '#07090e',
      }}
    >
      {/* ── Base Dark Obsidian Gradient ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 30%, #0c1220 0%, #07090e 75%)',
        }}
      />

      {/* ── Layer 1: Hero Deep Cobalt Spotlight (00:00 - 00:06 in video) ── */}
      <div
        style={{
          position: 'absolute',
          top: '8%',
          right: '12%',
          width: '50vw',
          height: '50vw',
          maxWidth: '700px',
          maxHeight: '700px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(29, 78, 216, 0.28) 0%, rgba(30, 58, 138, 0.14) 45%, transparent 70%)',
          filter: 'blur(75px)',
          opacity: heroSpotlightOpacity,
          transition: 'opacity 0.3s ease-out',
          willChange: 'opacity',
        }}
      />

      {/* ── Layer 2: Secondary Sapphire Ambient Glow ── */}
      <div
        style={{
          position: 'absolute',
          top: '20%',
          left: '20%',
          width: '40vw',
          height: '40vw',
          maxWidth: '550px',
          maxHeight: '550px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.12) 0%, rgba(14, 165, 233, 0.04) 50%, transparent 70%)',
          filter: 'blur(65px)',
          opacity: Math.max(0.15, 0.6 - scrollProgress * 0.3),
          transition: 'opacity 0.3s ease-out',
        }}
      />

      {/* ── Layer 3: Scroll-Revealed Chromatic Aurora Clouds (Exact Video Match 00:07 - 00:12) ── */}
      {/* Warm Golden Amber Bloom (Bottom-Left in video) */}
      <div
        style={{
          position: 'absolute',
          top: '40%',
          left: '-5%',
          width: '52vw',
          height: '52vw',
          maxWidth: '720px',
          maxHeight: '720px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(245, 158, 11, 0.18) 0%, rgba(217, 119, 6, 0.08) 45%, transparent 72%)',
          filter: 'blur(85px)',
          opacity: auroraBloomOpacity * 0.95,
          transform: `translate3d(0, ${auroraYOffset}px, 0)`,
          transition: 'opacity 0.25s ease-out, transform 0.25s ease-out',
          willChange: 'opacity, transform',
        }}
      />

      {/* Radiant Emerald & Cyan Aurora Bloom (Top/Right in video) */}
      <div
        style={{
          position: 'absolute',
          top: '30%',
          right: '-5%',
          width: '48vw',
          height: '48vw',
          maxWidth: '680px',
          maxHeight: '680px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.17) 0%, rgba(45, 212, 191, 0.08) 45%, transparent 70%)',
          filter: 'blur(80px)',
          opacity: auroraBloomOpacity * 0.9,
          transform: `translate3d(0, ${auroraYOffset * 0.8}px, 0)`,
          transition: 'opacity 0.25s ease-out, transform 0.25s ease-out',
          willChange: 'opacity, transform',
        }}
      />

      {/* Deep Magenta / Violet Aurora Heart (Center in video) */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '25%',
          width: '55vw',
          height: '55vw',
          maxWidth: '750px',
          maxHeight: '750px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(192, 38, 211, 0.14) 0%, rgba(139, 92, 246, 0.07) 45%, transparent 72%)',
          filter: 'blur(95px)',
          opacity: auroraBloomOpacity * 0.85,
          transform: `translate3d(0, ${auroraYOffset * 1.2}px, 0)`,
          transition: 'opacity 0.25s ease-out, transform 0.25s ease-out',
          willChange: 'opacity, transform',
        }}
      />

      {/* ── Layer 4: Cinematic Film Grain (Tactile physical luxury print texture) ── */}
      <svg
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.045,
          mixBlendMode: 'screen',
        }}
      >
        <filter id="cinematic-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#cinematic-film-grain)" />
      </svg>
    </div>
  );
}
