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

  // Haplo desktop fine-pointer ring cursor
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
    <div className="min-h-dvh bg-[#060b14] text-white relative selection:bg-[#8fc3e6] selection:text-[#060b14]">
      {/* Pinned WebGL Spider-Web Double-Helix Stage */}
      <HaploWebStage suspended={suspended3D} />

      {/* Haplo Fine-Pointer Ring Cursor (Desktop Mouse Only) */}
      {cursorPos.visible && !suspended3D && (
        <div
          aria-hidden="true"
          className="hidden lg:block fixed top-0 left-0 pointer-events-none z-[120] rounded-full transition-[width,height,border-color] duration-150"
          style={{
            width: cursorPos.active ? '34px' : '22px',
            height: cursorPos.active ? '34px' : '22px',
            border: `1.5px solid ${cursorPos.active ? 'rgba(255, 176, 46, 0.85)' : 'rgba(143, 195, 230, 0.6)'}`,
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

      {/* Minimalist Haplo Companion Quip Bubble & Toggle */}
      <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-30 flex flex-col items-end gap-2">
        {showSpiderCompanion && spideyWhisper && (
          <div
            role="status"
            className="max-w-[260px] bg-[#0a1729]/95 border border-[#8fc3e6]/45 p-3 text-xs text-white/90 leading-relaxed shadow-[0_12px_32px_rgba(4,7,13,0.65)]"
          >
            <span className="haplo-mono text-[10px] uppercase tracking-widest text-[#ffb02e] block mb-1">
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
              className="min-h-[34px] px-3 bg-[#0a1729]/85 hover:bg-[#0d1f38] border border-white/15 hover:border-[#8fc3e6]/60 text-xs text-white/85 hover:text-[#8fc3e6] flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Request Spider-Signal transmission"
            >
              <MessageSquareQuote className="w-3.5 h-3.5 text-[#ffb02e]" />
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
            className="min-h-[34px] px-2.5 bg-[#0a1729]/85 hover:bg-[#0d1f38] border border-white/15 hover:border-[#8fc3e6]/60 text-[11px] haplo-mono uppercase tracking-wider text-white/65 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            title={showSpiderCompanion ? 'Hide Spider Signal' : 'Show Spider Signal'}
          >
            {showSpiderCompanion ? (
              <>
                <EyeOff className="w-3 h-3 text-[#ffb02e]" />
                <span className="hidden sm:inline">Signal Off</span>
              </>
            ) : (
              <>
                <Eye className="w-3 h-3 text-[#8fc3e6]" />
                <span className="hidden sm:inline">Signal</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
