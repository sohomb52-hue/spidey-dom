import React, { useEffect, useState } from 'react';
import { HaploWebStage } from './HaploWebStage';
import { Eye, EyeOff, MessageSquareQuote } from 'lucide-react';

interface ComicEnvironment25DProps {
  header?: React.ReactNode;
  hud?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  suspended3D?: boolean;
}

export const ComicEnvironment25D: React.FC<ComicEnvironment25DProps> = ({
  header,
  hud,
  children,
  footer,
  suspended3D = false
}) => {
  const [showSpiderCompanion, setShowSpiderCompanion] = useState(false);
  const [spideyWhisper, setSpideyWhisper] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number; visible: boolean; active: boolean }>({
    x: -100,
    y: -100,
    visible: false,
    active: false
  });

  const spideyQuips = [
    'Spider-Sense locked onto Earth-616 canon.',
    'Watch the radial web tension — time your release cleanly.',
    'Every citation traces directly back to Marvel print continuity.',
    'Even J. Jonah Jameson could not fabricate these archives.',
    'Thwip. Diagnostics nominal across all eight universes.'
  ];

  const handleCompanionPulse = () => {
    const next = spideyQuips[Math.floor(Math.random() * spideyQuips.length)];
    setSpideyWhisper(next);
  };

  useEffect(() => {
    if (!spideyWhisper) return;
    const t = setTimeout(() => setSpideyWhisper(null), 4000);
    return () => clearTimeout(t);
  }, [spideyWhisper]);

  useEffect(() => {
    const fine = window.matchMedia?.('(pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, input, select, textarea, [role="button"]')
      );
      setCursorPos({
        x: e.clientX,
        y: e.clientY,
        visible: true,
        active: isInteractive
      });
    };

    const onLeave = () => {
      setCursorPos((prev) => ({ ...prev, visible: false }));
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div className="min-h-dvh bg-[#050507] text-[#f2efe6] relative selection:bg-[#dc2626] selection:text-[#f2efe6]">
      {/* Pinned 3D Crimson Spider-Emblem Wireframe Stage */}
      <HaploWebStage suspended={suspended3D} />

      {/* Crimson Ring Cursor (Desktop Mouse Only) */}
      {cursorPos.visible && !suspended3D && (
        <div
          aria-hidden="true"
          className="hidden lg:block fixed top-0 left-0 pointer-events-none z-[120] rounded-full transition-[width,height,border-color] duration-150"
          style={{
            width: cursorPos.active ? '34px' : '22px',
            height: cursorPos.active ? '34px' : '22px',
            border: `1.5px solid ${cursorPos.active ? 'rgba(242, 239, 230, 0.9)' : 'rgba(255, 59, 47, 0.72)'}`,
            transform: `translate3d(${cursorPos.x - (cursorPos.active ? 17 : 11)}px, ${
              cursorPos.y - (cursorPos.active ? 17 : 11)
            }px, 0)`
          }}
        />
      )}

      {/* Global Header & Telemetry HUD */}
      {(header || hud) && (
        <div className="relative z-40 pointer-events-auto">
          {header}
          {hud}
        </div>
      )}

      {/* Foreground Content Layer */}
      <div className="relative z-10 w-full">
        {children}
      </div>

      {/* Footer Layer */}
      {footer && (
        <footer className="relative z-20">
          {footer}
        </footer>
      )}

      {/* Unboxed Companion Quip Floating Over 3D Stage */}
      <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-30 flex flex-col items-end gap-2">
        {showSpiderCompanion && spideyWhisper && (
          <div
            role="status"
            className="max-w-[260px] py-2 border-y border-[#dc2626]/40 text-xs text-[#f2efe6]/95 leading-relaxed text-right"
          >
            <span className="spidey-mono text-[10px] uppercase tracking-widest text-[#ff3b2f] block mb-0.5">
              Spidey · Signal
            </span>
            {spideyWhisper}
          </div>
        )}

        <div className="flex items-center gap-1.5">
          {showSpiderCompanion && (
            <button
              type="button"
              onClick={handleCompanionPulse}
              className="spidey-control min-h-[34px] px-3 text-xs text-[#f2efe6]/85 hover:text-[#ff3b2f] flex items-center gap-1.5 cursor-pointer"
              title="Request Spider-Signal transmission"
            >
              <MessageSquareQuote className="w-3.5 h-3.5 text-[#ff3b2f]" />
              <span>Signal</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const next = !showSpiderCompanion;
              setShowSpiderCompanion(next);
              if (next) handleCompanionPulse();
            }}
            className="spidey-control min-h-[34px] px-2.5 text-[11px] spidey-mono uppercase tracking-wider text-[#f2efe6]/75 hover:text-[#f2efe6] flex items-center gap-1.5 cursor-pointer"
            title={showSpiderCompanion ? 'Hide Spider Signal' : 'Show Spider Signal'}
          >
            {showSpiderCompanion ? (
              <>
                <EyeOff className="w-3 h-3 text-[#ff3b2f]" />
                <span className="hidden sm:inline">Signal Off</span>
              </>
            ) : (
              <>
                <Eye className="w-3 h-3 text-[#ff3b2f]" />
                <span className="hidden sm:inline">Signal</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
