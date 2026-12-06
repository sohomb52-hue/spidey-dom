import React, { useEffect, useState } from 'react';
import { spideyQuotes } from '../data/triviaData';
import { playSound } from '../utils/audio';
import { SpiderBotGuide } from './icons/SpiderVerseBadges';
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
      <div className="fixed bottom-4 left-36 z-30 hidden md:block">
        <button
          type="button"
          onClick={() => {
            playSound('click');
            onOpen();
          }}
          className="spidey-glass min-h-[38px] px-3.5 text-xs text-[#f2efe6]/80 hover:text-[#ff3b2f] flex items-center gap-2 cursor-pointer"
          title="Open Spidey's Multiverse Lore Tips"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#ff3b2f]" />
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050507]/82 backdrop-blur-md"
        >
          <div className="relative spidey-glass bg-[#0a0a0e]/88 max-w-md w-full p-6 space-y-5">
            <div className="flex items-start justify-between border-b border-[#dc2626]/25 pb-3">
              <div className="flex items-center gap-3">
                <SpiderBotGuide className="w-11 h-11 shrink-0" />
                <div>
                  <span className="spidey-mono text-[10px] uppercase tracking-[0.16em] text-[#ff3b2f] block">
                    Webhead Radio · Tip {quoteIndex + 1}/{spideyQuotes.length}
                  </span>
                  <h3 className="font-comic text-2xl tracking-wide text-[#f2efe6] mt-0.5">
                    Field Lore Dispatch
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  onClose();
                }}
                aria-label="Close tips drawer"
                className="min-w-[36px] min-h-[36px] border border-[#dc2626]/45 hover:border-[#ff3b2f] text-[#f2efe6]/80 hover:text-[#ff3b2f] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <blockquote className="border border-[#dc2626]/35 bg-[#050507]/60 p-4 text-sm sm:text-base text-[#f2efe6]/90 leading-relaxed">
              &ldquo;{spideyQuotes[quoteIndex]}&rdquo;
            </blockquote>

            <div className="flex justify-end pt-2 border-t border-[#dc2626]/20">
              <button
                type="button"
                onClick={nextTip}
                className="min-h-[42px] px-5 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-xs font-semibold text-[#f2efe6] flex items-center gap-2 transition-colors cursor-pointer"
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
