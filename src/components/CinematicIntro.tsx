/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { playSound } from '../utils/audio';

interface CinematicIntroProps {
  onEnter: () => void;
}

interface NormalizedTarget {
  nx: number;
  ny: number;
  tone: 'red' | 'crimson' | 'bone';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  nx: number;
  ny: number;
  size: number;
  alpha: number;
  phase: number;
  driftSpeed: number;
  color: string;
  isAmbient: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

const COLORS = {
  bg: '#070707',
  red: '#FF3B2F',
  crimson: '#dc2626',
  bone: '#F2EFE6'
} as const;

/**
 * Samples an iconic Spider-Man chest insignia silhouette onto an offscreen canvas
 * and returns normalized [-1, 1] particle target points centered at (0, 0).
 */
function sampleSpiderEmblemTargets(maxPoints: number): NormalizedTarget[] {
  if (typeof document === 'undefined') return [];

  const size = 340;
  const offscreen = document.createElement('canvas');
  offscreen.width = size;
  offscreen.height = size;
  const ctx = offscreen.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(size / 2, size / 2);

  // Subtle outer arc accents framing the giant Spider emblem
  ctx.strokeStyle = COLORS.bone;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 148, -Math.PI * 0.84, -Math.PI * 0.16);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 148, Math.PI * 0.16, Math.PI * 0.84);
  ctx.stroke();

  // Sharp iconic Spider-Man chest spider silhouette
  ctx.fillStyle = COLORS.red;
  ctx.strokeStyle = COLORS.red;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head / Cephalothorax
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.bezierCurveTo(14, -44, 17, -26, 13, -12);
  ctx.lineTo(0, -4);
  ctx.lineTo(-13, -12);
  ctx.bezierCurveTo(-17, -26, -14, -44, 0, -48);
  ctx.closePath();
  ctx.fill();

  // Mandibles / Front Fang Tip
  ctx.beginPath();
  ctx.moveTo(-6, -45);
  ctx.lineTo(-12, -58);
  ctx.lineTo(-2, -48);
  ctx.moveTo(6, -45);
  ctx.lineTo(12, -58);
  ctx.lineTo(2, -48);
  ctx.fill();

  // Sharp Pointed Abdomen
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.bezierCurveTo(22, 4, 24, 34, 0, 74);
  ctx.bezierCurveTo(-24, 34, -22, 4, 0, -6);
  ctx.closePath();
  ctx.fill();

  // Helper to draw mirrored spider legs cleanly
  const drawLegPair = (points: [number, number][], width: number) => {
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.lineWidth = width;
      points.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px * sign, py);
        else ctx.lineTo(px * sign, py);
      });
      ctx.stroke();
    }
  };

  // Leg 1 (Top high-reaching angular legs)
  drawLegPair(
    [
      [11, -24],
      [42, -54],
      [62, -106],
      [50, -124]
    ],
    9
  );

  // Leg 2 (Upper sweep)
  drawLegPair(
    [
      [14, -14],
      [64, -38],
      [96, -82],
      [108, -112]
    ],
    9.5
  );

  // Leg 3 (Lower sweep)
  drawLegPair(
    [
      [14, 0],
      [68, 12],
      [104, 58],
      [102, 102]
    ],
    9.5
  );

  // Leg 4 (Bottom trailing angular legs)
  drawLegPair(
    [
      [10, 12],
      [44, 42],
      [66, 98],
      [48, 126]
    ],
    9
  );

  ctx.restore();

  const imgData = ctx.getImageData(0, 0, size, size).data;
  const raw: NormalizedTarget[] = [];

  // Step 3px grid for crisp high-resolution particle coverage across the 75vh emblem
  const step = 3;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const idx = (y * size + x) * 4;
      const alpha = imgData[idx + 3];
      if (alpha > 110) {
        const nx = (x - size / 2) / (size / 2);
        const ny = (y - size / 2) / (size / 2);
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const tone: NormalizedTarget['tone'] =
          g > 180 ? 'bone' : (x + y) % 3 === 0 ? 'crimson' : 'red';
        if (r > 50) {
          raw.push({ nx, ny, tone });
        }
      }
    }
  }

  if (raw.length <= maxPoints) return raw;

  const sampled: NormalizedTarget[] = [];
  const stride = raw.length / maxPoints;
  for (let i = 0; i < maxPoints; i++) {
    sampled.push(raw[Math.floor(i * stride)]);
  }
  return sampled;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onEnter }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);

  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false
  });
  const assemblyRef = useRef<number>(0);
  const lockedRef = useRef<boolean>(false);
  const exitingRef = useRef<boolean>(false);
  const emblemCenterRef = useRef<{ cx: number; cy: number; radius: number }>({
    cx: 0,
    cy: 0,
    radius: 360
  });

  const [convergencePct, setConvergencePct] = useState<number>(0);
  const [particleCount, setParticleCount] = useState<number>(0);
  const [isAssembled, setIsAssembled] = useState<boolean>(false);
  const [isExiting, setIsExiting] = useState<boolean>(false);

  // Lock background scroll while opening curtain is active
  useEffect(() => {
    document.body.classList.add('modal-open');
    return () => document.body.classList.remove('modal-open');
  }, []);

  const triggerExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setIsExiting(true);

    try {
      playSound('thwip');
    } catch {
      // Ignore audio autoplay blocks
    }

    const { cx, cy } = emblemCenterRef.current;
    for (const p of particlesRef.current) {
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const burstSpeed = 14 + Math.random() * 20;
      p.vx = (dx / dist) * burstSpeed + (Math.random() - 0.5) * 8;
      p.vy = (dy / dist) * burstSpeed + (Math.random() - 0.5) * 8;
    }

    setTimeout(() => {
      onEnter();
    }, 520);
  }, [onEnter]);

  const handleToggleAssemble = () => {
    if (exitingRef.current) return;
    if (lockedRef.current || assemblyRef.current > 0.92) {
      try {
        playSound('click');
      } catch {
        // Ignore audio blocks
      }
      lockedRef.current = false;
      assemblyRef.current = 0;
      setIsAssembled(false);
      setConvergencePct(0);
      const { cx, cy } = emblemCenterRef.current;
      for (const p of particlesRef.current) {
        const angle = Math.atan2(p.y - cy, p.x - cx) + (Math.random() - 0.5) * 0.9;
        const speed = 5 + Math.random() * 11;
        p.vx += Math.cos(angle) * speed;
        p.vy += Math.sin(angle) * speed;
      }
    } else {
      try {
        playSound('spider-sense');
      } catch {
        // Ignore audio blocks
      }
      assemblyRef.current = 1;
      lockedRef.current = true;
      setIsAssembled(true);
      setConvergencePct(100);
      const { cx, cy, radius } = emblemCenterRef.current;
      shockwavesRef.current.push({
        x: cx,
        y: cy,
        radius: 16,
        maxRadius: radius * 1.35,
        alpha: 0.9
      });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onEnter();
      } else if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') {
        triggerExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onEnter, triggerExit]);

  // Main HiDPI Particle Engine (75% Viewport-Height Giant Spider Emblem + Fullscreen Particle Scatter)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      assemblyRef.current = 1;
      lockedRef.current = true;
      setConvergencePct(100);
      setIsAssembled(true);
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const calcEmblemGeometry = (vw: number, vh: number) => {
      // Spider legs span ~1.47 * radius vertically and ~1.27 * radius horizontally
      // Target: Spider emblem spans 75% of screen height, softly bounded on narrow mobile widths
      const radiusByHeight = (vh * 0.75) / 1.47;
      const radiusByWidth = (vw * 0.9) / 1.27;
      const radius = Math.min(radiusByHeight, radiusByWidth);
      const cx = vw / 2;
      const cy = vh * 0.48;
      return { cx, cy, radius };
    };

    const computeLayout = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const { cx, cy, radius } = calcEmblemGeometry(width, height);
      emblemCenterRef.current = { cx, cy, radius };

      for (const p of particlesRef.current) {
        if (!p.isAmbient) {
          p.tx = cx + p.nx * radius;
          p.ty = cy + p.ny * radius;
        } else {
          // Ambient field spans edge-to-edge across the entire screen
          p.tx = p.nx * width;
          p.ty = p.ny * height;
        }
      }
    };

    const initParticles = () => {
      const isCompact = window.innerWidth < 640;
      const targetBudget = isCompact ? 960 : 1720;
      const ambientBudget = isCompact ? 160 : 340;
      const targets = sampleSpiderEmblemTargets(targetBudget);

      width = window.innerWidth;
      height = window.innerHeight;
      const { cx, cy, radius } = calcEmblemGeometry(width, height);
      emblemCenterRef.current = { cx, cy, radius };

      const pool: Particle[] = [];

      for (const t of targets) {
        const sx = Math.random() * width;
        const sy = Math.random() * height;
        const tx = cx + t.nx * radius;
        const ty = cy + t.ny * radius;
        const color =
          t.tone === 'bone' ? COLORS.bone : t.tone === 'crimson' ? COLORS.crimson : COLORS.red;

        pool.push({
          x: reducedMotion ? tx : sx,
          y: reducedMotion ? ty : sy,
          vx: (Math.random() - 0.5) * 1.1,
          vy: (Math.random() - 0.5) * 1.1,
          sx,
          sy,
          tx,
          ty,
          nx: t.nx,
          ny: t.ny,
          size: t.tone === 'bone' ? 2.1 : 2.5 + Math.random() * 1.1,
          alpha: t.tone === 'bone' ? 0.8 : 0.94,
          phase: Math.random() * Math.PI * 2,
          driftSpeed: 0.4 + Math.random() * 0.85,
          color,
          isAmbient: false
        });
      }

      // Full-screen background scatter particles spanning edge-to-edge across 100vw x 100vh
      for (let i = 0; i < ambientBudget; i++) {
        const nx = Math.random();
        const ny = Math.random();
        const sx = nx * width;
        const sy = ny * height;

        pool.push({
          x: sx,
          y: sy,
          vx: (Math.random() - 0.5) * 0.65,
          vy: (Math.random() - 0.5) * 0.65,
          sx,
          sy,
          tx: sx,
          ty: sy,
          nx,
          ny,
          size: 1.4 + Math.random() * 1.6,
          alpha: 0.28 + Math.random() * 0.36,
          phase: Math.random() * Math.PI * 2,
          driftSpeed: 0.25 + Math.random() * 0.6,
          color: i % 2 === 0 ? COLORS.red : COLORS.bone,
          isAmbient: true
        });
      }

      particlesRef.current = pool;
      setParticleCount(pool.length);
    };

    initParticles();
    computeLayout();

    let lastPointerX: number | null = null;
    let lastPointerY: number | null = null;
    let lastUiSync = 0;
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (exitingRef.current) return;
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.active = true;

      if (lastPointerX !== null && lastPointerY !== null && !lockedRef.current) {
        const dist = Math.hypot(e.clientX - lastPointerX, e.clientY - lastPointerY);
        const boost = Math.min(0.065, dist * 0.0006);
        assemblyRef.current = Math.min(1, assemblyRef.current + boost);
        if (assemblyRef.current >= 0.96) {
          assemblyRef.current = 1;
          lockedRef.current = true;
          setIsAssembled(true);
          setConvergencePct(100);
          try {
            playSound('spider-sense');
          } catch {
            // Ignore audio restrictions
          }
        }
      }
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
      lastPointerX = null;
      lastPointerY = null;
    };

    const handleCanvasPointerDown = (e: PointerEvent) => {
      if (exitingRef.current) return;
      const x = e.clientX;
      const y = e.clientY;
      pointerRef.current.x = x;
      pointerRef.current.y = y;
      pointerRef.current.active = true;

      try {
        playSound('click');
      } catch {
        // Ignore audio restrictions
      }

      shockwavesRef.current.push({
        x,
        y,
        radius: 8,
        maxRadius: 240,
        alpha: 0.85
      });

      if (!lockedRef.current) {
        assemblyRef.current = Math.min(1, assemblyRef.current + 0.24);
        if (assemblyRef.current >= 0.96) {
          assemblyRef.current = 1;
          lockedRef.current = true;
          setIsAssembled(true);
          setConvergencePct(100);
        }
      }

      for (const p of particlesRef.current) {
        const dx = p.x - x;
        const dy = p.y - y;
        const d = Math.hypot(dx, dy);
        if (d < 220 && d > 1) {
          const push = ((220 - d) / 220) * 7.5;
          p.vx += (dx / d) * push;
          p.vy += (dy / d) * push;
        }
      }
    };

    window.addEventListener('resize', computeLayout);
    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    canvas.addEventListener('pointerdown', handleCanvasPointerDown, { passive: true });

    const renderFrame = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, width, height);

      const { cx, cy, radius } = emblemCenterRef.current;

      // Full-screen crimson ambient radial gradient scaled to giant 75% emblem
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, Math.max(width, height) * 0.72);
      grad.addColorStop(0, `rgba(220, 38, 38, ${0.12 + assemblyRef.current * 0.18})`);
      grad.addColorStop(0.5, 'rgba(130, 12, 20, 0.08)');
      grad.addColorStop(1, 'rgba(7, 7, 7, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const progress = assemblyRef.current;
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const pActive = pointerRef.current.active;
      const timeSec = now * 0.001;

      const particles = particlesRef.current;
      const cursorNearby: Particle[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!reducedMotion) {
          if (exitingRef.current) {
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.985;
            p.vy *= 0.985;
            p.alpha = Math.max(0, p.alpha - 0.025);
          } else if (p.isAmbient) {
            // Wide drifting ambient particle background spanning the entire viewport
            const targetX = p.tx + Math.cos(timeSec * p.driftSpeed + p.phase) * 42;
            const targetY = p.ty + Math.sin(timeSec * p.driftSpeed + p.phase) * 42;
            p.vx = p.vx * 0.94 + (targetX - p.x) * 0.008;
            p.vy = p.vy * 0.94 + (targetY - p.y) * 0.008;

            if (pActive) {
              const dx = p.x - px;
              const dy = p.y - py;
              const distSq = dx * dx + dy * dy;
              if (distSq < 150 * 150 && distSq > 1) {
                const dist = Math.sqrt(distSq);
                const push = (1 - dist / 150) * 1.4;
                p.vx += (dx / dist) * push;
                p.vy += (dy / dist) * push;
              }
            }

            p.x += p.vx;
            p.y += p.vy;
          } else {
            // Core giant emblem particles: sweep across entire screen when scattered, converge tightly to 75vh emblem
            const scatterDriftX = p.sx + Math.cos(timeSec * p.driftSpeed + p.phase) * 48;
            const scatterDriftY = p.sy + Math.sin(timeSec * p.driftSpeed + p.phase) * 48;

            const destX = scatterDriftX + (p.tx - scatterDriftX) * progress;
            const destY = scatterDriftY + (p.ty - scatterDriftY) * progress;

            const spring = 0.036 + progress * 0.115;
            p.vx = p.vx * 0.8 + (destX - p.x) * spring;
            p.vy = p.vy * 0.8 + (destY - p.y) * spring;

            if (pActive) {
              const dx = p.x - px;
              const dy = p.y - py;
              const distSq = dx * dx + dy * dy;
              const interactRadius = 135;
              if (distSq < interactRadius * interactRadius && distSq > 1) {
                const dist = Math.sqrt(distSq);
                const factor = (1 - dist / interactRadius) * 2.4;
                p.vx += (dx / dist) * factor - (dy / dist) * factor * 0.45;
                p.vy += (dy / dist) * factor + (dx / dist) * factor * 0.45;
                if (cursorNearby.length < 28 && dist < 110) {
                  cursorNearby.push(p);
                }
              }
            }

            p.x += p.vx;
            p.y += p.vy;
          }
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }

      if (pActive && !exitingRef.current && cursorNearby.length > 1) {
        ctx.lineWidth = 0.9;
        for (let i = 0; i < cursorNearby.length; i++) {
          const a = cursorNearby[i];
          ctx.strokeStyle = 'rgba(255, 59, 47, 0.24)';
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(a.x, a.y);
          ctx.stroke();
        }
      }

      const waves = shockwavesRef.current;
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius += (w.maxRadius - w.radius) * 0.14;
        w.alpha -= 0.032;
        if (w.alpha <= 0) {
          waves.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = w.alpha;
        ctx.strokeStyle = COLORS.red;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;

      if (!reducedMotion && now - lastUiSync > 100 && !exitingRef.current) {
        lastUiSync = now;
        const pct = Math.round(assemblyRef.current * 100);
        setConvergencePct((prev) => (prev !== pct ? pct : prev));
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (reducedMotion) {
      renderFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', computeLayout);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('pointerdown', handleCanvasPointerDown);
    };
  }, []);

  return (
    <aside
      aria-label="Spider-Verse Particle Scatter Opening Page"
      className={`fixed inset-0 z-[9999] bg-[#070707] text-[#F2EFE6] overflow-hidden select-none transition-opacity duration-500 ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Full-Viewport Interactive Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block cursor-crosshair touch-none"
      />

      {/* Minimal Top Bar */}
      <header className="relative z-20 w-full border-b border-[#F2EFE6]/15 bg-[#070707]/55 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <span className="gallop-display text-sm sm:text-base font-black uppercase tracking-tight text-[#F2EFE6] whitespace-nowrap shrink-0">
            SPIDER-VERSE
          </span>

          <div
            aria-live="polite"
            className="hidden sm:flex items-center gap-6 gallop-mono text-xs uppercase tracking-wider text-[#F2EFE6]/75"
          >
            <span>
              EMBLEM WEAVE:{' '}
              <strong className={isAssembled ? 'text-[#FF3B2F]' : 'text-[#F2EFE6]'}>
                {convergencePct}%
              </strong>
            </span>
            <span>
              PARTICLES: <strong className="text-[#F2EFE6]">{particleCount}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onEnter}
            className="min-h-[44px] px-4 py-2 border border-[#F2EFE6]/25 hover:border-[#FF3B2F] text-[#F2EFE6] hover:text-[#FF3B2F] gallop-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Skip Intro →
          </button>
        </div>
      </header>

      {/* Bottom Editorial Lockup */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#070707] via-[#070707]/82 to-transparent pt-12 pb-5 sm:pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="gallop-mono text-[11px] sm:text-xs uppercase tracking-[0.16em] text-[#FF3B2F]">
              {isAssembled
                ? 'EARTH-616 INSIGNIA LOCKED · READY TO LAUNCH'
                : 'INTERACTIVE PARTICLE FIELD · MOVE CURSOR OR TAP TO WEAVE'}
            </div>

            <h1 className="gallop-display font-black uppercase tracking-[-0.03em] leading-[0.95] text-[clamp(1.9rem,4.8vw,3.75rem)] text-[#F2EFE6] text-balance">
              SPIDER-VERSE: <span className="text-[#FF3B2F]">FACT ATTACK.</span>
            </h1>

            <p className="text-sm sm:text-base text-[#F2EFE6]/78 max-w-xl leading-relaxed">
              Sweep across the obsidian void to pull scattered particles into the giant Spider emblem, or enter straight into Issue #1.
            </p>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleToggleAssemble}
              className="min-h-[48px] px-5 py-3 border border-[#F2EFE6]/25 hover:border-[#FF3B2F] bg-[#0e0e12]/90 text-[#F2EFE6] font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isAssembled ? (
                <>
                  <RotateCcw className="w-4 h-4 text-[#FF3B2F]" />
                  Scatter Particles
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#FF3B2F]" />
                  Lock Emblem ({convergencePct}%)
                </>
              )}
            </button>

            <button
              type="button"
              onClick={triggerExit}
              disabled={isExiting}
              className="min-h-[48px] px-7 py-3 bg-[#FF3B2F] hover:bg-[#dc2626] text-[#070707] hover:text-[#F2EFE6] font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2.5 border border-[#FF3B2F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Enter Spider-Verse
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
