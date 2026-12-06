import React, { useEffect, useState } from 'react';
import { spideyQuotes } from '../data/triviaData';
import { playSound } from '../utils/audio';
import { X, RefreshCw, Sparkles } from 'lucide-react';

interface SpideyTipDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
}

export const SpideyTipDrawer: React.FC<SpideyTipDrawerProps> = ({
  isOpen,
  onClose,
  onOpen
}) => {
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const nextTip = () => {
    playSound('thwip');
    setQuoteIndex((prev) => (prev + 1) % spideyQuotes.length);
  };

  return (
    <>
      {/* Subtle bottom-left secondary Lore Tips trigger on desktop */}
      <div className="fixed bottom-4 left-36 z-30 hidden md:block">
        <button
          type="button"
          onClick={() => {
            playSound('click');
            onOpen();
          }}
          className="min-h-[38px] px-3.5 bg-[#0a1729]/85 hover:bg-[#0d1f38] border border-white/14 hover:border-[#ffb02e] text-xs text-white/75 hover:text-[#ffb02e] flex items-center gap-2 transition-colors cursor-pointer"
          title="Open Spidey's Multiverse Lore Tips"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#ffb02e]" />
          <span>Lore Tips</span>
        </button>
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#04070d]/85 backdrop-blur-md"
        >
          <div className="relative bg-[#0a1729] border border-white/16 max-w-md w-full p-6 shadow-[0_24px_64px_rgba(4,7,13,0.85)] space-y-5">
            <div className="flex items-start justify-between border-b border-white/12 pb-3">
              <div>
                <span className="haplo-mono text-[10px] uppercase tracking-[0.16em] text-[#ffb02e] block">
                  Webhead Radio · Tip {quoteIndex + 1}/{spideyQuotes.length}
                </span>
                <h3 className="text-xl font-light text-white mt-0.5">
                  Field Lore Dispatch
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  onClose();
                }}
                aria-label="Close tips drawer"
                className="min-w-[36px] min-h-[36px] border border-white/15 hover:border-[#8fc3e6] text-white/75 hover:text-[#8fc3e6] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <blockquote className="border-l-2 border-[#8fc3e6] bg-[#060b14]/65 p-4 text-sm sm:text-base text-white/90 leading-relaxed">
              &ldquo;{spideyQuotes[quoteIndex]}&rdquo;
            </blockquote>

            <div className="flex justify-end pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={nextTip}
                className="min-h-[42px] px-5 border border-[#8fc3e6] bg-[#0d1f38] hover:bg-[#8fc3e6] text-xs font-medium text-[#8fc3e6] hover:text-[#060b14] flex items-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Next Lore Tip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
