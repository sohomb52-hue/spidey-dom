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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#04070d]/85 backdrop-blur-md"
    >
      <div className="relative bg-[#0a1729] border border-white/16 max-w-xl w-full p-6 sm:p-8 shadow-[0_24px_64px_rgba(4,7,13,0.8)] space-y-5">
        <div className="flex items-start justify-between border-b border-white/12 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`haplo-mono text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 border ${
                isCorrect
                  ? 'border-[#8fc3e6]/60 bg-[#8fc3e6]/12 text-[#8fc3e6]'
                  : 'border-[#ef4444]/60 bg-[#ef4444]/12 text-[#ef4444]'
              }`}
            >
              {badgeText}
            </span>
            <span className="haplo-mono text-sm text-[#ffb02e]">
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
            className="min-w-[38px] min-h-[38px] border border-white/15 hover:border-[#8fc3e6] text-white/75 hover:text-[#8fc3e6] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="border-l-2 border-[#ffb02e] bg-[#060b14]/65 p-4 space-y-1">
          <span className="haplo-mono text-[10px] uppercase tracking-[0.16em] text-[#ffb02e] block">
            Canon Verification
          </span>
          <h3 className="text-lg sm:text-xl font-medium text-white leading-snug">
            {title}
          </h3>
        </div>

        <p className="text-sm sm:text-base text-white/80 leading-relaxed">
          {body}
        </p>

        <div className="flex justify-end pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onNext();
            }}
            className="min-h-[44px] px-6 border border-[#8fc3e6] bg-[#0d1f38] hover:bg-[#8fc3e6] text-xs font-medium tracking-wide text-[#8fc3e6] hover:text-[#060b14] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>Next Panel</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
