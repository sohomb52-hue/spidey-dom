import React, { useEffect } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { playSound } from '../utils/audio';

interface RealStoryModalProps {
  isOpen: boolean;
  isCorrect: boolean;
  badgeText: string;
  scoreText: string;
  title: string;
  body: string;
  onNext: () => void;
  onClose: () => void;
}

export const RealStoryModal: React.FC<RealStoryModalProps> = ({
  isOpen,
  isCorrect,
  badgeText,
  scoreText,
  title,
  body,
  onNext,
  onClose
}) => {
  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add('modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050507]/82 backdrop-blur-md"
    >
      <div className="relative spidey-glass bg-[#0a0a0e]/88 max-w-xl w-full p-6 sm:p-8 space-y-5">
        <div className="flex items-start justify-between border-b border-[#dc2626]/25 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`spidey-mono text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 border ${
                isCorrect
                  ? 'border-[#f2efe6]/50 bg-[#f2efe6]/10 text-[#f2efe6]'
                  : 'border-[#ff3b2f] bg-[#dc2626]/20 text-[#ff3b2f]'
              }`}
            >
              {badgeText}
            </span>
            <span className="spidey-mono text-sm text-[#ff3b2f]">
              {scoreText}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            aria-label="Close canon modal"
            className="min-w-[38px] min-h-[38px] border border-[#dc2626]/45 hover:border-[#ff3b2f] text-[#f2efe6]/80 hover:text-[#ff3b2f] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="border border-[#dc2626]/35 bg-[#050507]/60 p-4 space-y-1">
          <span className="spidey-mono text-[10px] uppercase tracking-[0.16em] text-[#ff3b2f] block">
            Canon Verification
          </span>
          <h3 className="font-comic text-2xl tracking-wide text-[#f2efe6] leading-snug">
            {title}
          </h3>
        </div>

        <p className="text-sm sm:text-base text-[#f2efe6]/85 leading-relaxed">
          {body}
        </p>

        <div className="flex justify-end pt-3 border-t border-[#dc2626]/20">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onNext();
            }}
            className="min-h-[44px] px-6 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-xs font-semibold tracking-wide text-[#f2efe6] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>Next Panel</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
