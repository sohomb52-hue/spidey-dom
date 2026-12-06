import React, { useEffect, useRef } from 'react';
import { createHaploWebStage } from './three/haploWebStrandEngine.js';

interface HaploWebStageProps {
  /** Pause WebGL rendering while fullscreen 3D arcade mini-games own the GPU */
  suspended?: boolean;
}

export const HaploWebStage: React.FC<HaploWebStageProps> = ({ suspended = false }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<ReturnType<typeof createHaploWebStage> | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

    const stage = createHaploWebStage(el, { reducedMotion });
    stageRef.current = stage;

    if (!stage) return;

    const handleScroll = () => {
      const heroRange = Math.max(window.innerHeight * 3.1, 1400);
      const docMax = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const effectiveMax = Math.min(heroRange, docMax);
      const progress = Math.min(1, Math.max(0, window.scrollY / effectiveMax));
      stage.setScrollProgress(progress);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      stage.setPointer(nx, ny);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      stage.dispose();
      stageRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (stageRef.current) {
      stageRef.current.setPaused(suspended);
    }
  }, [suspended]);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{ background: 'var(--spidey-stage-grad)' }}
      aria-hidden="true"
    >
      <div ref={mountRef} className="w-full h-full" />
      <div className="haplo-stage-vignette absolute inset-0" />
    </div>
  );
};
