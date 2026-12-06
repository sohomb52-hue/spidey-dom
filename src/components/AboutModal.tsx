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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050507]/82 backdrop-blur-md"
    >
      <div className="relative spidey-glass bg-[#0a0a0e]/85 max-w-2xl w-full p-6 sm:p-8 max-h-[90dvh] overflow-y-auto space-y-6">
        <div className="flex items-start justify-between border-b border-[#dc2626]/25 pb-4">
          <div>
            <span className="spidey-mono text-[10px] uppercase tracking-[0.18em] text-[#ff3b2f] block">
              Origin &amp; Credits · Issue #1962
            </span>
            <h2
              id="about-modal-title"
              className="font-comic text-3xl sm:text-4xl tracking-wide text-[#f2efe6] mt-1"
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
            className="min-w-[40px] min-h-[40px] border border-[#dc2626]/45 hover:border-[#ff3b2f] text-[#f2efe6]/80 hover:text-[#ff3b2f] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <blockquote className="border border-[#dc2626]/40 bg-[#050507]/60 p-4 space-y-1.5">
          <span className="spidey-mono text-[10px] uppercase tracking-[0.14em] text-[#ff3b2f] block">
            Stan Lee &amp; Steve Ditko Homage
          </span>
          <p className="text-sm sm:text-base text-[#f2efe6]/90 leading-relaxed">
            &ldquo;That person who helps others simply because it should or must be done, and because it is the right thing to do, is indeed without a doubt, a real superhero.&rdquo;
          </p>
        </blockquote>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="border border-[#dc2626]/25 bg-[#050507]/50 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[#ff3b2f] text-xs font-medium">
              <Award className="w-4 h-4" />
              <span>Verified Canon</span>
            </div>
            <p className="text-xs text-[#f2efe6]/65 leading-relaxed">
              Sourced directly from Amazing Fantasy #15 through modern multiverse print continuity.
            </p>
          </div>

          <div className="border border-[#dc2626]/25 bg-[#050507]/50 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[#ff3b2f] text-xs font-medium">
              <Sparkles className="w-4 h-4" />
              <span>8 Interactive Modes</span>
            </div>
            <p className="text-xs text-[#f2efe6]/65 leading-relaxed">
              Three.js 3D rooftop games, rogue detective dossiers, quote challenges, and reflex duels.
            </p>
          </div>

          <div className="border border-[#dc2626]/25 bg-[#050507]/50 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-[#ff3b2f] text-xs font-medium">
              <Shield className="w-4 h-4" />
              <span>Cloud Sync</span>
            </div>
            <p className="text-xs text-[#f2efe6]/65 leading-relaxed">
              Persistent XP, combo records, badges, and canon discoveries stored via Cloud Firestore.
            </p>
          </div>
        </div>

        <div className="border border-[#dc2626]/25 bg-[#050507]/55 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="spidey-mono text-[10px] uppercase tracking-[0.16em] text-[#ff3b2f] block">
              Creator
            </span>
            <h3 className="font-comic text-2xl tracking-wide text-[#f2efe6] mt-0.5">Sohom Banerjee</h3>
            <p className="text-xs text-[#f2efe6]/60 mt-0.5">
              Built with curiosity. Powered by the Spider-Sense.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/sohomb52-hue"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playSound('thwip')}
              className="min-h-[38px] px-3 border border-[#dc2626]/40 hover:border-[#ff3b2f] text-xs text-[#f2efe6]/85 hover:text-[#ff3b2f] flex items-center gap-1.5 transition-colors"
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.instagram.com/spideyinthehouse_x?stkn=MXFvZjIxNzFuYXRvYw=="
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playSound('thwip')}
              className="min-h-[38px] px-3 border border-[#dc2626]/40 hover:border-[#ff3b2f] text-xs text-[#f2efe6]/85 hover:text-[#ff3b2f] flex items-center gap-1.5 transition-colors"
            >
              <span>Instagram</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#dc2626]/25">
          {onReplayIntro && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onReplayIntro();
              }}
              className="min-h-[42px] px-4 border border-[#dc2626]/55 hover:border-[#ff3b2f] text-xs text-[#ff3b2f] cursor-pointer transition-colors"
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
            className="ml-auto min-h-[42px] px-5 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-xs font-semibold text-[#f2efe6] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
