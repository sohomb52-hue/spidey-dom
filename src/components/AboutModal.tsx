import React, { useEffect } from 'react';
import { X, Award, Sparkles, Shield, ArrowUpRight } from 'lucide-react';
import { playSound } from '../utils/audio';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReplayIntro?: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  onClose,
  onReplayIntro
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
      aria-labelledby="about-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#04070d]/85 backdrop-blur-md"
    >
      <div className="relative bg-[#0a1729] border border-white/16 max-w-2xl w-full p-6 sm:p-8 shadow-[0_24px_64px_rgba(4,7,13,0.8)] max-h-[90dvh] overflow-y-auto space-y-6">
        <div className="flex items-start justify-between border-b border-white/12 pb-4">
          <div>
            <span className="haplo-mono text-[10px] uppercase tracking-[0.18em] text-[#8fc3e6] block">
              Origin &amp; Credits · Issue #1962
            </span>
            <h2
              id="about-modal-title"
              className="text-2xl sm:text-3xl font-light tracking-tight text-white mt-1"
            >
              About Spider-Verse: Fact Attack
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="min-w-[40px] min-h-[40px] border border-white/15 hover:border-[#8fc3e6] text-white/75 hover:text-[#8fc3e6] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <blockquote className="border-l-2 border-[#ffb02e] bg-[#060b14]/65 p-4 space-y-1.5">
          <span className="haplo-mono text-[10px] uppercase tracking-[0.14em] text-[#ffb02e] block">
            Stan Lee &amp; Steve Ditko Homage
          </span>
          <p className="text-sm sm:text-base text-white/90 leading-relaxed">
            &ldquo;That person who helps others simply because it should or must be done, and because it is the right thing to do, is indeed without a doubt, a real superhero.&rdquo;
          </p>
        </blockquote>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="border border-white/12 bg-[#060b14]/55 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[#8fc3e6] text-xs font-medium">
              <Award className="w-4 h-4" />
              <span>Verified Canon</span>
            </div>
            <p className="text-xs text-white/65 leading-relaxed">
              Sourced directly from Amazing Fantasy #15 through modern multiverse print continuity.
            </p>
          </div>

          <div className="border border-white/12 bg-[#060b14]/55 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[#ffb02e] text-xs font-medium">
              <Sparkles className="w-4 h-4" />
              <span>8 Interactive Modes</span>
            </div>
            <p className="text-xs text-white/65 leading-relaxed">
              Three.js 3D rooftop games, rogue detective dossiers, quote challenges, and reflex duels.
            </p>
          </div>

          <div className="border border-white/12 bg-[#060b14]/55 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[#8fc3e6] text-xs font-medium">
              <Shield className="w-4 h-4" />
              <span>Cloud Sync</span>
            </div>
            <p className="text-xs text-white/65 leading-relaxed">
              Persistent XP, combo records, badges, and canon discoveries stored via Cloud Firestore.
            </p>
          </div>
        </div>

        <div className="border border-white/12 bg-[#060b14]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="haplo-mono text-[10px] uppercase tracking-[0.16em] text-[#ffb02e] block">
              Creator
            </span>
            <h3 className="text-xl font-light text-white mt-0.5">Sohom Banerjee</h3>
            <p className="text-xs text-white/55 mt-0.5">
              Built with curiosity. Powered by the Spider-Sense.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/sohomb52-hue"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playSound('thwip')}
              className="min-h-[38px] px-3 border border-white/15 hover:border-[#8fc3e6] text-xs text-white/85 hover:text-[#8fc3e6] flex items-center gap-1.5 transition-colors"
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.instagram.com/spideyinthehouse_x?stkn=MXFvZjIxNzFuYXRvYw=="
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playSound('thwip')}
              className="min-h-[38px] px-3 border border-white/15 hover:border-[#ffb02e] text-xs text-white/85 hover:text-[#ffb02e] flex items-center gap-1.5 transition-colors"
            >
              <span>Instagram</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/12">
          {onReplayIntro && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onReplayIntro();
              }}
              className="min-h-[42px] px-4 border border-[#ffb02e]/50 hover:border-[#ffb02e] text-xs text-[#ffb02e] cursor-pointer transition-colors"
            >
              Watch Particle Opening
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="ml-auto min-h-[42px] px-5 border border-[#8fc3e6] bg-[#0d1f38] hover:bg-[#8fc3e6] text-xs font-medium text-[#8fc3e6] hover:text-[#060b14] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
