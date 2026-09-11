'use client';

import React, { useEffect, useRef, useState } from 'react';

interface GlassRefractionLensProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** Zoom magnification multiplier (default: 1.28) */
  zoomFactor?: number;
  children?: React.ReactNode;
  loBurned?: boolean;
  ivBurned?: boolean;
  onBurnLo?: () => void;
  onBurnIv?: () => void;
  onGrandUnlock?: () => void;
  isBroken?: boolean;
  onShatter?: () => void;
}

const LENS_SIZE_DESKTOP = 210;

export default function GlassRefractionLens({
  containerRef,
  zoomFactor = 1.28,
  children,
  loBurned = false,
  ivBurned = false,
  onBurnLo,
  onBurnIv,
  onGrandUnlock,
  isBroken = false,
  onShatter,
}: GlassRefractionLensProps) {
  const lensRef = useRef<HTMLDivElement>(null);
  const contentCoreRef = useRef<HTMLDivElement>(null);
  const primaryReflectionRef = useRef<HTMLDivElement>(null);
  const secondaryReflectionRef = useRef<HTMLDivElement>(null);
  const specularArcRef = useRef<SVGPathElement>(null);
  const rimReflectionRef = useRef<HTMLDivElement>(null);
  // SVG group refs — rotated around the lens center every frame
  const primaryArcGroupRef = useRef<SVGGElement>(null);
  const ghostArcGroupRef = useRef<SVGGElement>(null);
  const smoothAngle = useRef(0);
  const prevPos = useRef({ x: 200, y: 100 });
  const smoothVel = useRef({ x: 0, y: 0 });

  // Easter Egg Burning & Grand Unlock Refs
  const targetLO = useRef<{ x: number; y: number } | null>(null);
  const targetIV = useRef<{ x: number; y: number } | null>(null);
  const loHoldMsRef = useRef(0);
  const ivHoldMsRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const isBurstedLo = useRef(false);
  const isBurstedIv = useRef(false);
  const hasInitializedPos = useRef(false);

  // Glass Shatter & White Void Easter Egg Refs
  const isBrokenRef = useRef(isBroken);
  const onShatterRef = useRef(onShatter);
  const fractureOverlayRef = useRef<HTMLDivElement>(null);
  const shakeReversalsRef = useRef<number[]>([]);
  const lastShakeDirRef = useRef<number>(0);
  const isShatteringRef = useRef(false);
  const shatterStartTimeRef = useRef(0);

  // Optical Beam HUD Refs (updated at 60fps with zero React re-render lag)
  const opticalFocalPointRef = useRef<HTMLDivElement>(null);
  const opticalProgressCircleRef = useRef<SVGCircleElement>(null);
  const opticalTelemetryRef = useRef<HTMLDivElement>(null);
  const opticalFlashRef = useRef<HTMLDivElement>(null);
  const opticalShockwaveRef = useRef<HTMLDivElement>(null);

  // Keep state & callbacks in stable refs so physics useEffect never tears down on state change!
  const loBurnedRef = useRef(loBurned);
  const ivBurnedRef = useRef(ivBurned);
  const onBurnLoRef = useRef(onBurnLo);
  const onBurnIvRef = useRef(onBurnIv);
  const onGrandUnlockRef = useRef(onGrandUnlock);

  useEffect(() => {
    loBurnedRef.current = loBurned;
    ivBurnedRef.current = ivBurned;
    onBurnLoRef.current = onBurnLo;
    onBurnIvRef.current = onBurnIv;
    onGrandUnlockRef.current = onGrandUnlock;
    isBrokenRef.current = isBroken;
    onShatterRef.current = onShatter;

    // When restored from void, smoothly reconstruct the glass
    if (!isBroken) {
      isShatteringRef.current = false;
      if (fractureOverlayRef.current) {
        fractureOverlayRef.current.style.opacity = '0';
      }
      if (lensRef.current) {
        lensRef.current.style.opacity = '1';
      }
    }
  }, [loBurned, ivBurned, onBurnLo, onBurnIv, onGrandUnlock, isBroken, onShatter]);

  const [mounted, setMounted] = useState(false);
  const [lensSize, setLensSize] = useState(() => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 640) {
        return Math.min(160, Math.max(138, Math.floor(window.innerWidth * 0.38)));
      }
      if (window.innerWidth < 1024) return 168;
    }
    return LENS_SIZE_DESKTOP;
  });
  const [containerWidth, setContainerWidth] = useState(1000);
  const [containerHeight, setContainerHeight] = useState(340);

  const animFrameId = useRef<number | null>(null);
  const isHovered = useRef(false);
  const isDraggingLens = useRef(false);
  const mousePos = useRef({ x: 200, y: 100 });
  const currentPos = useRef({ x: 200, y: 100 });
  const timeRef = useRef(0);
  const entranceScale = useRef(0.4);
  const charPositionsRef = useRef<Array<{
    x: number;
    y: number;
    red: HTMLElement | null;
    blue: HTMLElement | null;
    glow: HTMLElement | null;
  }>>([]);

  // Sync external reset
  useEffect(() => {
    if (!loBurned) {
      isBurstedLo.current = false;
      loHoldMsRef.current = 0;
    }
    if (!ivBurned) {
      isBurstedIv.current = false;
      ivHoldMsRef.current = 0;
    }
  }, [loBurned, ivBurned]);

  // Mount, responsive sizing, and ResizeObserver
  useEffect(() => {
    setMounted(true);

    if (!containerRef.current) return;
    const container = containerRef.current;

    const measureChars = () => {
      if (!containerRef.current || !contentCoreRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const charNodes = contentCoreRef.current.querySelectorAll<HTMLElement>('[data-lens-char="true"]');
      charPositionsRef.current = Array.from(charNodes).map((node) => {
        const r = node.getBoundingClientRect();
        return {
          x: r.left - containerRect.left + r.width / 2,
          y: r.top - containerRect.top + r.height / 2,
          red: node.querySelector<HTMLElement>('[data-char-red="true"]'),
          blue: node.querySelector<HTMLElement>('[data-char-blue="true"]'),
          glow: node.querySelector<HTMLElement>('[data-char-glow="true"]'),
        };
      });

      // Measure ONLY unmagnified target letters in the background (strictly excluding magnified letters inside lens!)
      const allLo = containerRef.current.querySelectorAll<HTMLElement>('[data-burn-target="lo"]');
      const allIv = containerRef.current.querySelectorAll<HTMLElement>('[data-burn-target="iv"]');
      const loChars = Array.from(allLo).filter((el) => !lensRef.current?.contains(el));
      const ivChars = Array.from(allIv).filter((el) => !lensRef.current?.contains(el));

      if (loChars.length > 0) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        loChars.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.left < minX) minX = r.left;
          if (r.right > maxX) maxX = r.right;
          if (r.top < minY) minY = r.top;
          if (r.bottom > maxY) maxY = r.bottom;
        });
        targetLO.current = {
          x: (minX + maxX) / 2 - containerRect.left,
          y: (minY + maxY) / 2 - containerRect.top,
        };
      }

      if (ivChars.length > 0) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        ivChars.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.left < minX) minX = r.left;
          if (r.right > maxX) maxX = r.right;
          if (r.top < minY) minY = r.top;
          if (r.bottom > maxY) maxY = r.bottom;
        });
        targetIV.current = {
          x: (minX + maxX) / 2 - containerRect.left,
          y: (minY + maxY) / 2 - containerRect.top,
        };
      }
    };

    const updateDimensions = () => {
      const isMobile = window.innerWidth < 640;
      const isTablet = window.innerWidth >= 640 && window.innerWidth < 1024;
      // Generous, touch-friendly mobile loupe size (138px - 160px)
      const size = isMobile
        ? Math.min(160, Math.max(138, Math.floor(window.innerWidth * 0.38)))
        : isTablet
          ? 168
          : LENS_SIZE_DESKTOP;
      setLensSize(size);

      const w = container.clientWidth || (isMobile ? 360 : 1000);
      const h = container.clientHeight || (isMobile ? 380 : 340);
      setContainerWidth(w);
      setContainerHeight(h);

      setTimeout(measureChars, 60);
      setTimeout(measureChars, 240);
    };

    updateDimensions();

    const resizeObserver = new ResizeObserver(() => {
      updateDimensions();
    });
    resizeObserver.observe(container);

    window.addEventListener('resize', updateDimensions);
    window.addEventListener('orientationchange', updateDimensions);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateDimensions);
      window.removeEventListener('orientationchange', updateDimensions);
    };
  }, [containerRef]);

  // Interactive mouse tracking, mobile touch, and smooth physics loop
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const measureCharsDynamic = () => {
      if (!containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const allLo = containerRef.current.querySelectorAll<HTMLElement>('[data-burn-target="lo"]');
      const allIv = containerRef.current.querySelectorAll<HTMLElement>('[data-burn-target="iv"]');
      const loChars = Array.from(allLo).filter((el) => !lensRef.current?.contains(el));
      const ivChars = Array.from(allIv).filter((el) => !lensRef.current?.contains(el));

      if (loChars.length > 0) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        loChars.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.left < minX) minX = r.left;
          if (r.right > maxX) maxX = r.right;
          if (r.top < minY) minY = r.top;
          if (r.bottom > maxY) maxY = r.bottom;
        });
        targetLO.current = {
          x: (minX + maxX) / 2 - containerRect.left,
          y: (minY + maxY) / 2 - containerRect.top,
        };
      }

      if (ivChars.length > 0) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        ivChars.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.left < minX) minX = r.left;
          if (r.right > maxX) maxX = r.right;
          if (r.top < minY) minY = r.top;
          if (r.bottom > maxY) maxY = r.bottom;
        });
        targetIV.current = {
          x: (minX + maxX) / 2 - containerRect.left,
          y: (minY + maxY) / 2 - containerRect.top,
        };
      }
    };

    const setPosFromClient = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      mousePos.current = {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
      isHovered.current = true;
    };

    const handleMouseEnter = () => {
      isHovered.current = true;
      measureCharsDynamic();
    };
    const handleMouseLeave = () => { isHovered.current = false; };
    const handleMouseMove = (e: MouseEvent) => setPosFromClient(e.clientX, e.clientY);

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      measureCharsDynamic();
      const t = e.touches[0];
      const rect = container.getBoundingClientRect();
      const touchX = t.clientX - rect.left;
      const touchY = t.clientY - rect.top;

      // Calculate distance from touch point to the center of the glass loupe
      const dx = touchX - currentPos.current.x;
      const dy = touchY - currentPos.current.y;
      const dist = Math.hypot(dx, dy);

      // Generous grab radius so touching anywhere on or near the glass loupe grabs it easily
      const currentRadius = lensSize / 2;
      const grabRadius = Math.max(currentRadius * 1.8, currentRadius + 50);

      if (dist <= grabRadius) {
        isDraggingLens.current = true;
        isHovered.current = true;
        if (e.cancelable) {
          e.preventDefault();
        }
        setPosFromClient(t.clientX, t.clientY);
      } else {
        isDraggingLens.current = false;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDraggingLens.current) return;
      if (e.cancelable) {
        e.preventDefault();
      }
      const t = e.touches[0];
      if (t) setPosFromClient(t.clientX, t.clientY);
    };

    const handleTouchEnd = () => {
      isDraggingLens.current = false;
      isHovered.current = false;
    };

    container.addEventListener('mouseenter', handleMouseEnter);
    container.addEventListener('mouseleave', handleMouseLeave);
    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd);
    container.addEventListener('touchcancel', handleTouchEnd);
    window.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('touchcancel', handleTouchEnd);

    // Center position initially, strictly within bounds — ONLY initialize once!
    const w = container.clientWidth || 360;
    const h = container.clientHeight || 280;
    const radius = lensSize / 2;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const padX = isMobile ? 4 : 8;
    const padY = isMobile ? 4 : 6;
    const initialMinX = radius + padX;
    const initialMaxX = Math.max(initialMinX, w - radius - padX);
    const initialMinY = radius + padY;
    const initialMaxY = Math.max(initialMinY, h - radius - padY);

    if (!hasInitializedPos.current) {
      hasInitializedPos.current = true;
      currentPos.current = {
        x: Math.max(initialMinX, Math.min(initialMaxX, w * 0.45)),
        y: Math.max(initialMinY, Math.min(initialMaxY, h * 0.35)),
      };
      mousePos.current = { ...currentPos.current };
      prevPos.current = { ...currentPos.current };
    }

    const renderLoop = () => {
      timeRef.current += 0.008;
      const t = timeRef.current;

      // Delta time calculation for precise 2000ms hold duration
      const now = performance.now();
      const dt = lastTimeRef.current ? Math.min(64, now - lastTimeRef.current) : 16.6;
      lastTimeRef.current = now;

      // If the glass is broken and void is active, hide lens and idle
      if (isBrokenRef.current) {
        if (lensRef.current) {
          lensRef.current.style.opacity = '0';
        }
        animFrameId.current = requestAnimationFrame(renderLoop);
        return;
      }

      // If actively shattering (stress vibration + fracture cracks)
      if (isShatteringRef.current) {
        const elapsed = now - shatterStartTimeRef.current;
        const jitterX = (Math.random() - 0.5) * 14;
        const jitterY = (Math.random() - 0.5) * 14;
        const jitterRotate = (Math.random() - 0.5) * 7;

        if (lensRef.current) {
          lensRef.current.style.transform = `translate3d(${currentPos.current.x + jitterX}px, ${currentPos.current.y + jitterY}px, 0) translate(-50%, -50%) rotate(${jitterRotate}deg)`;
        }
        if (fractureOverlayRef.current) {
          fractureOverlayRef.current.style.opacity = '1';
        }

        // After 380ms of crack growth and vibration, shatter into the void!
        if (elapsed >= 380) {
          isShatteringRef.current = false;
          isBrokenRef.current = true;
          if (lensRef.current) {
            lensRef.current.style.opacity = '0';
          }
          onShatterRef.current?.();
        }

        animFrameId.current = requestAnimationFrame(renderLoop);
        return;
      }

      const currentW = container.clientWidth || 360;
      const currentH = container.clientHeight || 280;
      const currentRadius = lensSize / 2;

      // Strict boundary constraints: Glass loupe CANNOT go outside the margin on any screen
      const minX = currentRadius + padX;
      const maxX = Math.max(minX, currentW - currentRadius - padX);
      const minY = currentRadius + padY;
      const maxY = Math.max(minY, currentH - currentRadius - padY);

      let targetX = 0;
      let targetY = 0;

      if (isHovered.current) {
        targetX = Math.max(minX, Math.min(maxX, mousePos.current.x));
        targetY = Math.max(minY, Math.min(maxY, mousePos.current.y));
      } else {
        // Natural Lissajous trajectory traversing across headline, strictly clamped
        const cycleX = (Math.sin(t * 0.85) + 1) / 2;
        const cycleY = (Math.cos(t * 0.65) + 1) / 2;
        targetX = minX + (maxX - minX) * (0.05 + 0.9 * cycleX);
        targetY = minY + (maxY - minY) * (0.18 + 0.64 * cycleY);

        targetX = Math.max(minX, Math.min(maxX, targetX));
        targetY = Math.max(minY, Math.min(maxY, targetY));
      }

      // Smooth inertia easing: responsive follow when directly held by finger
      const ease = isDraggingLens.current ? 0.35 : 0.1;
      currentPos.current.x += (targetX - currentPos.current.x) * ease;
      currentPos.current.y += (targetY - currentPos.current.y) * ease;

      // Enforce strict margin clamping on current position (ZERO margin overflow)
      currentPos.current.x = Math.max(minX, Math.min(maxX, currentPos.current.x));
      currentPos.current.y = Math.max(minY, Math.min(maxY, currentPos.current.y));

      const curX = currentPos.current.x;
      const curY = currentPos.current.y;

      // Dynamic Environmental Light Physics (Realistic Optical Dome Reflection)
      const vx = curX - prevPos.current.x;
      const vy = curY - prevPos.current.y;
      prevPos.current = { x: curX, y: curY };

      // ── SHAKE DETECTION (Shaking the glass rapidly breaks it) ──
      if ((isHovered.current || isDraggingLens.current) && !isShatteringRef.current && !isBrokenRef.current) {
        const rawSpeed = Math.hypot(vx, vy);
        // Require noticeable speed to register a shake stroke
        if (rawSpeed > 6.0) {
          const currentDir = Math.abs(vx) >= Math.abs(vy) ? Math.sign(vx) : Math.sign(vy);
          if (currentDir !== 0 && lastShakeDirRef.current !== 0 && currentDir !== lastShakeDirRef.current) {
            shakeReversalsRef.current.push(now);
            // Prune reversals older than 650ms
            shakeReversalsRef.current = shakeReversalsRef.current.filter((time) => now - time <= 650);

            // 5 rapid direction reversals in 650ms triggers the glass shatter
            if (shakeReversalsRef.current.length >= 5) {
              isShatteringRef.current = true;
              shatterStartTimeRef.current = now;
              shakeReversalsRef.current = [];
            }
          }
          if (currentDir !== 0) {
            lastShakeDirRef.current = currentDir;
          }
        } else {
          shakeReversalsRef.current = shakeReversalsRef.current.filter((time) => now - time <= 450);
        }
      }

      smoothVel.current.x += (vx - smoothVel.current.x) * 0.22;
      smoothVel.current.y += (vy - smoothVel.current.y) * 0.22;
      const svx = smoothVel.current.x;
      const svy = smoothVel.current.y;
      const speed = Math.hypot(svx, svy);

      // Environmental light source: fixed top-left of the hero
      const LIGHT_X = currentW * 0.12;
      const LIGHT_Y = -currentH * 0.30;

      const toLightX = LIGHT_X - curX;
      const toLightY = LIGHT_Y - curY;
      const rawAngleDeg = (Math.atan2(toLightY, toLightX) * 180) / Math.PI;

      let delta = rawAngleDeg - smoothAngle.current;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      smoothAngle.current += delta * 0.10;

      const arcRotation = smoothAngle.current + 135;
      const ghostRotation = smoothAngle.current + 125;

      if (primaryArcGroupRef.current) {
        primaryArcGroupRef.current.setAttribute(
          'transform',
          `rotate(${arcRotation.toFixed(2)}, 100, 100)`
        );
      }
      if (ghostArcGroupRef.current) {
        ghostArcGroupRef.current.setAttribute(
          'transform',
          `rotate(${ghostRotation.toFixed(2)}, 100, 100)`
        );
      }

      const specOpacity = Math.min(1, 0.88 + speed * 0.05);
      const rimOpacity = Math.max(0.18, Math.min(0.55, 0.28 + speed * 0.03));

      if (specularArcRef.current) {
        specularArcRef.current.style.opacity = specOpacity.toFixed(2);
      }
      if (rimReflectionRef.current) {
        rimReflectionRef.current.style.opacity = rimOpacity.toFixed(2);
      }

      // Smooth entrance scale when glass first appears
      if (entranceScale.current < 0.999) {
        entranceScale.current += (1 - entranceScale.current) * 0.08;
      }

      // Position outer lens container
      if (lensRef.current) {
        const x = curX - currentRadius;
        const y = curY - currentRadius;
        const scaleStr = entranceScale.current < 0.999 ? ` scale(${entranceScale.current.toFixed(3)})` : '';
        lensRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)${scaleStr}`;
      }

      // 1:1 Focal Magnification Alignment
      const contentX = currentRadius - curX * zoomFactor;
      const contentY = currentRadius - curY * zoomFactor;
      const transformStr = `translate3d(${contentX}px, ${contentY}px, 0) scale(${zoomFactor})`;

      if (contentCoreRef.current) {
        contentCoreRef.current.style.transform = transformStr;
      }

      // Dynamic per-letter optical parallax reaction
      const chars = charPositionsRef.current;
      const influenceRadius = currentRadius * 1.15;

      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        const dx = c.x - curX;
        const dy = c.y - curY;
        const dist = Math.hypot(dx, dy);

        if (dist < influenceRadius) {
          const proximity = Math.max(0, 1 - dist / influenceRadius);
          const easeProx = proximity * proximity;

          const redScale = 1 + 0.11 * easeProx;
          const blueScale = 1 - 0.065 * easeProx;
          const shiftX = -dx * 0.065 * easeProx;
          const shiftY = -dy * 0.065 * easeProx;

          if (c.red) {
            c.red.style.transform = `scale(${redScale.toFixed(3)}) translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0)`;
            c.red.style.opacity = (easeProx * 0.85).toFixed(2);
          }
          if (c.blue) {
            c.blue.style.transform = `scale(${blueScale.toFixed(3)}) translate3d(${(-shiftX).toFixed(1)}px, ${(-shiftY).toFixed(1)}px, 0)`;
            c.blue.style.opacity = (easeProx * 0.85).toFixed(2);
          }
          if (c.glow) {
            c.glow.style.opacity = (easeProx * 0.55).toFixed(2);
          }
        } else {
          if (c.red && c.red.style.opacity !== '0') {
            c.red.style.transform = 'scale(1) translate3d(0, 0, 0)';
            c.red.style.opacity = '0';
          }
          if (c.blue && c.blue.style.opacity !== '0') {
            c.blue.style.transform = 'scale(1) translate3d(0, 0, 0)';
            c.blue.style.opacity = '0';
          }
          if (c.glow && c.glow.style.opacity !== '0') {
            c.glow.style.opacity = '0';
          }
        }
      }

      // ─────────────────────────────────────────────────────────────
      // ── EASTER EGG: SEQUENTIAL 2-SECOND OPTICAL BURN MECHANISM ──
      // Rule 1: Must be actively driven by user interaction (NOT auto-floating idle)
      // Rule 2: 'lo' in 'developer' MUST burn first (hold 2s)
      // Rule 3: 'iv' in 'Creative' burns ONLY after 'lo' (hold 2s)
      // ─────────────────────────────────────────────────────────────
      const isUserInteracting = isHovered.current;

      // When the glass is in natural automatic floating mode, keep easter egg 100% hidden and silent
      if (!isUserInteracting) {
        loHoldMsRef.current = 0;
        ivHoldMsRef.current = 0;
        if (opticalFocalPointRef.current) {
          opticalFocalPointRef.current.style.opacity = '0';
        }
        animFrameId.current = requestAnimationFrame(renderLoop);
        return;
      }

      const HOLD_DELAY_MS = 1000; // Hold silently for 1.0s before revealing any focusing animation
      const FOCUS_DURATION_MS = 2000; // The 2.0s charging & focusing animation
      const TOTAL_REQUIRED_MS = HOLD_DELAY_MS + FOCUS_DURATION_MS; // 3000ms total
      const burnRadius = Math.max(45, currentRadius * 0.72);

      const distLO = targetLO.current
        ? Math.hypot(curX - targetLO.current.x, curY - targetLO.current.y)
        : Infinity;
      const distIV = targetIV.current
        ? Math.hypot(curX - targetIV.current.x, curY - targetIV.current.y)
        : Infinity;

      let hudActive = false;

      // ── STAGE 1: Burn 'lo' ──
      if (!loBurnedRef.current) {
        if (distLO <= burnRadius && targetLO.current) {
          loHoldMsRef.current = Math.min(TOTAL_REQUIRED_MS, loHoldMsRef.current + dt);

          // Only display focusing HUD once user has held steadily above 'lo' for at least 1.0 second
          // Before 1s, keep it completely secret and normal
          if (loHoldMsRef.current >= HOLD_DELAY_MS) {
            const focusElapsed = loHoldMsRef.current - HOLD_DELAY_MS;
            const progress = Math.min(1, Math.max(0, focusElapsed / FOCUS_DURATION_MS));

            hudActive = true;
            if (opticalFocalPointRef.current) {
              opticalFocalPointRef.current.style.transform = `translate3d(${targetLO.current.x}px, ${targetLO.current.y}px, 0) translate(-50%, -50%)`;
              opticalFocalPointRef.current.style.opacity = '1';
            }
            if (opticalProgressCircleRef.current) {
              const circ = 150.8;
              opticalProgressCircleRef.current.style.strokeDashoffset = `${(circ * (1 - progress)).toFixed(1)}`;
            }
            if (opticalTelemetryRef.current) {
              opticalTelemetryRef.current.innerText = `✦ FOCUSING [LO] • ${Math.round(progress * 100)}%`;
              opticalTelemetryRef.current.style.color = '#fbbf24';
              opticalTelemetryRef.current.style.borderColor = 'rgba(251, 191, 36, 0.6)';
            }
          }

          if (loHoldMsRef.current >= TOTAL_REQUIRED_MS && !isBurstedLo.current) {
            isBurstedLo.current = true;
            loHoldMsRef.current = 0;
            ivHoldMsRef.current = 0;
            onBurnLoRef.current?.();

            // Optical flash burst on 'lo'
            if (opticalFlashRef.current && targetLO.current) {
              opticalFlashRef.current.style.transform = `translate3d(${targetLO.current.x}px, ${targetLO.current.y}px, 0) translate(-50%, -50%) scale(0.1)`;
              opticalFlashRef.current.style.opacity = '1';
              requestAnimationFrame(() => {
                if (opticalFlashRef.current && targetLO.current) {
                  opticalFlashRef.current.style.transform = `translate3d(${targetLO.current.x}px, ${targetLO.current.y}px, 0) translate(-50%, -50%) scale(2.8)`;
                  opticalFlashRef.current.style.opacity = '0';
                }
              });
            }
          }
        } else {
          // Lens moved away from 'lo' -> cool down smoothly
          loHoldMsRef.current = Math.max(0, loHoldMsRef.current - dt * 2.0);

          // If user deliberately hovers over 'iv' BEFORE 'lo' is burned: require holding for 1.0s before showing locked hint
          if (distIV <= burnRadius && targetIV.current) {
            ivHoldMsRef.current = Math.min(HOLD_DELAY_MS + 800, ivHoldMsRef.current + dt);
            if (ivHoldMsRef.current >= HOLD_DELAY_MS) {
              hudActive = true;
              if (opticalFocalPointRef.current) {
                opticalFocalPointRef.current.style.transform = `translate3d(${targetIV.current.x}px, ${targetIV.current.y}px, 0) translate(-50%, -50%)`;
                opticalFocalPointRef.current.style.opacity = '1';
              }
              if (opticalProgressCircleRef.current) {
                opticalProgressCircleRef.current.style.strokeDashoffset = '150.8';
              }
              if (opticalTelemetryRef.current) {
                opticalTelemetryRef.current.innerText = `⚠ PROTOCOL: BURN "LO" IN DEVELOPER FIRST`;
                opticalTelemetryRef.current.style.color = '#f87171';
                opticalTelemetryRef.current.style.borderColor = 'rgba(239, 68, 68, 0.6)';
              }
            }
          } else {
            ivHoldMsRef.current = Math.max(0, ivHoldMsRef.current - dt * 2.0);
          }
        }
      }
      // ── STAGE 2: Burn 'iv' (ONLY AFTER 'lo' is burned) ──
      else if (loBurnedRef.current && !ivBurnedRef.current) {
        if (distIV <= burnRadius && targetIV.current) {
          ivHoldMsRef.current = Math.min(TOTAL_REQUIRED_MS, ivHoldMsRef.current + dt);

          // Only display focusing HUD once user has held steadily above 'iv' for at least 1.0 second
          // Before 1s, keep it completely secret and normal
          if (ivHoldMsRef.current >= HOLD_DELAY_MS) {
            const focusElapsed = ivHoldMsRef.current - HOLD_DELAY_MS;
            const progress = Math.min(1, Math.max(0, focusElapsed / FOCUS_DURATION_MS));

            hudActive = true;
            if (opticalFocalPointRef.current) {
              opticalFocalPointRef.current.style.transform = `translate3d(${targetIV.current.x}px, ${targetIV.current.y}px, 0) translate(-50%, -50%)`;
              opticalFocalPointRef.current.style.opacity = '1';
            }
            if (opticalProgressCircleRef.current) {
              const circ = 150.8;
              opticalProgressCircleRef.current.style.strokeDashoffset = `${(circ * (1 - progress)).toFixed(1)}`;
            }
            if (opticalTelemetryRef.current) {
              opticalTelemetryRef.current.innerText = `✦ FINAL IGNITION [IV] • ${Math.round(progress * 100)}%`;
              opticalTelemetryRef.current.style.color = '#ff9800';
              opticalTelemetryRef.current.style.borderColor = 'rgba(255, 152, 0, 0.8)';
            }
          }

          if (ivHoldMsRef.current >= TOTAL_REQUIRED_MS && !isBurstedIv.current) {
            isBurstedIv.current = true;
            onBurnIvRef.current?.();

            // Optical flash burst on 'iv'
            if (opticalFlashRef.current && targetIV.current) {
              opticalFlashRef.current.style.transform = `translate3d(${targetIV.current.x}px, ${targetIV.current.y}px, 0) translate(-50%, -50%) scale(0.1)`;
              opticalFlashRef.current.style.opacity = '1';
              requestAnimationFrame(() => {
                if (opticalFlashRef.current && targetIV.current) {
                  opticalFlashRef.current.style.transform = `translate3d(${targetIV.current.x}px, ${targetIV.current.y}px, 0) translate(-50%, -50%) scale(3.2)`;
                  opticalFlashRef.current.style.opacity = '0';
                }
              });
            }

            // ── TRIGGER THE GRAND UNLOCK ──
            // Prismatic full-spectrum shockwave expanding from 'iv'
            if (opticalShockwaveRef.current && targetIV.current) {
              opticalShockwaveRef.current.style.transform = `translate3d(${targetIV.current.x}px, ${targetIV.current.y}px, 0) translate(-50%, -50%) scale(0.1)`;
              opticalShockwaveRef.current.style.opacity = '1';
              setTimeout(() => {
                if (opticalShockwaveRef.current && targetIV.current) {
                  opticalShockwaveRef.current.style.transform = `translate3d(${targetIV.current.x}px, ${targetIV.current.y}px, 0) translate(-50%, -50%) scale(6.5)`;
                  opticalShockwaveRef.current.style.opacity = '0';
                }
              }, 40);
            }

            // Grand unlock modal after dramatic beat
            setTimeout(() => {
              onGrandUnlockRef.current?.();
            }, 600);
          }
        } else {
          ivHoldMsRef.current = Math.max(0, ivHoldMsRef.current - dt * 2.0);
        }
      }

      // Hide HUD if neither target is being actively focused
      if (!hudActive && opticalFocalPointRef.current) {
        opticalFocalPointRef.current.style.opacity = '0';
      }

      animFrameId.current = requestAnimationFrame(renderLoop);
    };

    animFrameId.current = requestAnimationFrame(renderLoop);

    return () => {
      container.removeEventListener('mouseenter', handleMouseEnter);
      container.removeEventListener('mouseleave', handleMouseLeave);
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [containerRef, lensSize, zoomFactor]);

  if (!mounted) return null;

  const rimGlowColor = 'rgba(0, 229, 255, 0.16)';

  return (
    <>
      {/* ── Main Glass Lens Disc Container ── */}
      <div
        ref={lensRef}
        data-lens-element="true"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${lensSize}px`,
          height: `${lensSize}px`,
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 30,
          willChange: 'transform',
          overflow: 'hidden',
          // Thick optical achromat element ground-glass cylinder bevel
          border: '1.8px solid rgba(255, 255, 255, 0.65)',
          boxShadow: `
            0 32px 64px -12px rgba(0, 0, 0, 0.92),
            0 16px 28px -6px rgba(0, 0, 0, 0.65),
            0 0 24px ${rimGlowColor},
            inset 0 0 0 2.5px rgba(255, 255, 255, 0.14),
            inset 0 2.5px 4px rgba(255, 255, 255, 0.85),
            inset 0 -2px 4px rgba(255, 255, 255, 0.28),
            inset 0 0 16px ${rimGlowColor}
          `,
        }}
      >
        {/* Layer 0: Opaque Base — 100% blocks unmagnified text behind the lens (ZERO double exposure!) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            backgroundColor: '#07090e',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />

        {/* Layer 1: Optical Magnification Engine — Renders per-letter chromatic typography */}
        <div
          ref={contentCoreRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: `${containerWidth}px`,
            height: `${containerHeight}px`,
            transformOrigin: '0 0',
            pointerEvents: 'none',
            opacity: 1,
            willChange: 'transform',
            zIndex: 2,
          }}
        >
          {children}
        </div>

        {/* Layer 2: Precision Machined Cylindrical Ground-Glass Chamfer */}
        <div
          style={{
            position: 'absolute',
            inset: '3px',
            borderRadius: '50%',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            boxShadow: 'inset 0 0 8px rgba(255, 255, 255, 0.12)',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        />

        {/* Layer 3: Convex Optical Dome Depth (Center Clarity + Edge Vignetting) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.04) 0%, transparent 60%, rgba(0, 0, 0, 0.3) 88%, rgba(0, 0, 0, 0.6) 100%)',
            pointerEvents: 'none',
            zIndex: 6,
          }}
        />

        {/* Layer 4: Spectral Caustic Rainbow Ring (Total Internal Reflection at Bevel Rim) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: `
              radial-gradient(circle at 50% 50%,
                transparent 74%,
                rgba(0, 229, 255, 0.22) 82%,
                rgba(0, 230, 118, 0.18) 87%,
                rgba(255, 214, 0, 0.20) 91%,
                rgba(255, 23, 68, 0.24) 95%,
                transparent 100%
              )
            `,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: 7,
          }}
        />

        {/* Layer 5: Multi-Coated Anti-Reflective Optical Sheen */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: `
              linear-gradient(135deg,
                rgba(56, 189, 248, 0.08) 0%,
                rgba(168, 85, 247, 0.04) 45%,
                transparent 65%,
                rgba(244, 63, 94, 0.07) 100%
              )
            `,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: 8,
          }}
        />

        {/* Layer 6: Secondary Doublet Ghost */}
        <div
          ref={secondaryReflectionRef}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            mixBlendMode: 'screen',
            zIndex: 9,
          }}
        >
          <svg
            viewBox="0 0 200 200"
            style={{ width: '100%', height: '100%' }}
          >
            <defs>
              <filter id="ghostRimBlur" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="3.6" />
              </filter>
              <linearGradient id="ghostRimGrad" gradientUnits="userSpaceOnUse" x1="100" y1="4" x2="100" y2="196">
                <stop offset="0%" stopColor="#b3f4ff" stopOpacity="0" />
                <stop offset="30%" stopColor="#b3f4ff" stopOpacity="0.28" />
                <stop offset="55%" stopColor="#e0faff" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#b3f4ff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g ref={ghostArcGroupRef}>
              <path
                d="M 100 6 A 94 94 0 0 1 194 100"
                fill="none"
                stroke="url(#ghostRimGrad)"
                strokeWidth="14"
                strokeLinecap="round"
                filter="url(#ghostRimBlur)"
              />
            </g>
          </svg>
        </div>

        {/* Layer 7: Primary Rim Specular */}
        <div
          ref={primaryReflectionRef}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            mixBlendMode: 'screen',
            zIndex: 10,
          }}
        >
          <svg
            viewBox="0 0 200 200"
            style={{ width: '100%', height: '100%' }}
          >
            <defs>
              <filter id="rimGlowFilter" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="2.6" />
              </filter>
              <filter id="specularArcGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="1.2" result="glow" />
                <feMerge>
                  <feMergeNode in="glow" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <linearGradient id="rimLightGrad" gradientUnits="userSpaceOnUse" x1="100" y1="2" x2="100" y2="198">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="18%" stopColor="#ffffff" stopOpacity="0.6" />
                <stop offset="45%" stopColor="#ffffff" stopOpacity="1.0" />
                <stop offset="72%" stopColor="#f0fbff" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#f0fbff" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="specularCoreGrad" gradientUnits="userSpaceOnUse" x1="100" y1="2" x2="100" y2="198">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="25%" stopColor="#ffffff" stopOpacity="0.92" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="1.0" />
                <stop offset="75%" stopColor="#ffffff" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>

            <g ref={primaryArcGroupRef}>
              <path
                d="M 100 2 A 98 98 0 0 1 198 100"
                fill="none"
                stroke="url(#rimLightGrad)"
                strokeWidth="26"
                strokeLinecap="round"
                filter="url(#rimGlowFilter)"
              />
              <path
                ref={specularArcRef}
                d="M 100 4 A 96 96 0 0 1 196 100"
                fill="none"
                stroke="url(#specularCoreGrad)"
                strokeWidth="7"
                strokeLinecap="round"
                filter="url(#specularArcGlow)"
                style={{ willChange: 'opacity' }}
              />
            </g>
          </svg>
        </div>

        {/* Layer 8: Cavity Wall Counter-Reflection (Bottom-Right Rim Arc) */}
        <div
          ref={rimReflectionRef}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at 78% 82%, rgba(255, 255, 255, 0.35) 0%, rgba(56, 189, 248, 0.2) 36%, transparent 68%)',
            mixBlendMode: 'screen',
            pointerEvents: 'none',
            zIndex: 11,
            willChange: 'opacity',
          }}
        />

        {/* Layer 9: Procedural Glass Fracture & Spiderweb Stress Cracks Overlay */}
        <div
          ref={fractureOverlayRef}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            pointerEvents: 'none',
            zIndex: 14,
            opacity: 0,
            transition: 'opacity 0.12s ease',
            overflow: 'hidden',
          }}
        >
          <svg
            viewBox="0 0 200 200"
            style={{
              width: '100%',
              height: '100%',
              filter: 'drop-shadow(0 0 4px rgba(255, 255, 255, 0.95))',
            }}
          >
            <path
              d="M100 100 L82 68 L58 52 L26 38 M82 68 L94 38 L108 18 M100 100 L126 74 L148 58 L182 42 M126 74 L152 88 L186 84 M100 100 L142 122 L168 136 L192 162 M142 122 L122 152 L136 186 M100 100 L88 136 L78 162 L72 192 M88 136 L58 146 L32 172 M100 100 L62 116 L38 112 L12 116 M62 116 L48 84 L18 78 M74 60 L86 66 L104 56 L122 68 L136 62 M132 80 L144 96 L150 114 M132 126 L116 136 L96 130 L80 140 M68 126 L56 114 L60 94 L54 80"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.95"
            />
            <polygon
              points="100,100 78,86 94,74 114,86"
              fill="rgba(255, 255, 255, 0.35)"
              stroke="#ffffff"
              strokeWidth="1.2"
            />
            <polygon
              points="100,100 116,106 106,122 90,112"
              fill="rgba(255, 255, 255, 0.25)"
              stroke="#ffffff"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      </div>

      {/* ── Optical Pinpoint Burn Focal Beam & Reticle HUD ── */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 35,
          overflow: 'visible',
        }}
      >
        {/* Focal Point Element Positioned Dynamically at targetLO or targetIV */}
        <div
          ref={opticalFocalPointRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '64px',
            height: '64px',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            opacity: 0,
            transition: 'opacity 0.2s ease',
          }}
        >
          {/* Concentric Rotating Solar Flares Reticle */}
          <svg
            viewBox="0 0 64 64"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              animation: 'solarSpin 4s linear infinite',
            }}
          >
            <circle
              cx="32"
              cy="32"
              r="24"
              fill="none"
              stroke="rgba(251, 191, 36, 0.25)"
              strokeWidth="2.5"
            />
            <circle
              ref={opticalProgressCircleRef}
              cx="32"
              cy="32"
              r="24"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="150.8"
              strokeDashoffset="150.8"
              style={{
                transform: 'rotate(-90deg)',
                transformOrigin: '50% 50%',
                filter: 'drop-shadow(0 0 6px #f59e0b)',
                transition: 'stroke-dashoffset 0.05s linear',
              }}
            />
            {/* Reticle tick marks */}
            <line x1="32" y1="2" x2="32" y2="7" stroke="#fbbf24" strokeWidth="2" />
            <line x1="32" y1="57" x2="32" y2="62" stroke="#fbbf24" strokeWidth="2" />
            <line x1="2" y1="32" x2="7" y2="32" stroke="#fbbf24" strokeWidth="2" />
            <line x1="57" y1="32" x2="62" y2="32" stroke="#fbbf24" strokeWidth="2" />
          </svg>

          {/* Reverse Counter-Rotating Inner Reticle */}
          <div
            style={{
              position: 'absolute',
              inset: '12px',
              border: '1px dashed rgba(255, 255, 255, 0.65)',
              borderRadius: '50%',
              animation: 'solarSpinRev 2.8s linear infinite',
            }}
          />

          {/* Concentrated White-Hot Laser Core */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: '#ffffff',
              transform: 'translate(-50%, -50%)',
              animation: 'solarPulseCore 0.6s infinite ease-in-out',
            }}
          />

          {/* Telemetry HUD Badge */}
          <div
            ref={opticalTelemetryRef}
            style={{
              position: 'absolute',
              top: '72px',
              left: '50%',
              transform: 'translateX(-50%)',
              whiteSpace: 'nowrap',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#fbbf24',
              backgroundColor: 'rgba(12, 10, 24, 0.92)',
              border: '1px solid rgba(251, 191, 36, 0.5)',
              padding: '4px 10px',
              borderRadius: '20px',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.8), 0 0 12px rgba(251, 191, 36, 0.25)',
            }}
          >
            FOCUSING [LO] • 0%
          </div>
        </div>

        {/* Optical Ignition Flash Burst */}
        <div
          ref={opticalFlashRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '140px',
            height: '140px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, #ffffff 15%, #fbbf24 45%, #ef4444 70%, transparent 90%)',
            transform: 'translate(-50%, -50%) scale(0.1)',
            opacity: 0,
            pointerEvents: 'none',
            transition: 'transform 0.45s cubic-bezier(0.1, 0.9, 0.2, 1), opacity 0.45s ease-out',
          }}
        />

        {/* Grand Unlock Prismatic Shockwave */}
        <div
          ref={opticalShockwaveRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '280px',
            height: '280px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, transparent 35%, rgba(255, 30, 86, 0.8) 48%, rgba(251, 191, 36, 0.9) 62%, rgba(0, 229, 255, 0.95) 78%, transparent 95%)',
            transform: 'translate(-50%, -50%) scale(0.1)',
            opacity: 0,
            pointerEvents: 'none',
            mixBlendMode: 'screen',
            transition: 'transform 1.1s cubic-bezier(0.1, 0.8, 0.2, 1), opacity 1.1s ease-out',
          }}
        />
      </div>
    </>
  );
}