import React from 'react';
import { Radio } from 'lucide-react';

interface ComicImpactProps {
  type: 'correct' | 'wrong' | 'sense' | null;
  text?: string;
  subtext?: string;
  points?: number;
  combo?: number;
}

export const ComicImpactBurst: React.FC<ComicImpactProps> = ({
  type,
  text,
  subtext,
  points,
  combo
}) => {
  if (!type) return null;

  const isCorrect = type === 'correct';
  const isSense = type === 'sense';

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4"
      aria-live="assertive"
    >
      {isSense ? (
        <div className="bg-[#0a1729]/95 border border-[#ffb02e] px-7 py-5 shadow-[0_20px_56px_rgba(4,7,13,0.85)] flex items-center gap-4">
          <Radio className="w-6 h-6 text-[#ffb02e]" />
          <div>
            <span className="haplo-mono text-[10px] uppercase tracking-[0.18em] text-[#8fc3e6] block">
              Spider-Sense Alert
            </span>
            <span className="text-xl font-light text-white tracking-tight">
              Incoming Multiverse Signal
            </span>
          </div>
        </div>
      ) : (
        <div
          className={`bg-[#0a1729]/95 border px-8 py-6 text-center shadow-[0_20px_56px_rgba(4,7,13,0.85)] space-y-2 ${
            isCorrect ? 'border-[#8fc3e6]' : 'border-[#ef4444]'
          }`}
        >
          <span
            className={`text-3xl sm:text-4xl font-light tracking-tight block ${
              isCorrect ? 'text-[#8fc3e6]' : 'text-[#ef4444]'
            }`}
          >
            {text || (isCorrect ? 'Verified.' : 'Incorrect.')}
          </span>
          {subtext && (
            <span className="text-xs sm:text-sm text-white/75 block">
              {subtext}
            </span>
          )}
          {points && points > 0 && (
            <div className="haplo-mono text-sm text-[#ffb02e] pt-1">
              +{points} pts{combo && combo > 1 ? ` · ×${combo} combo` : ''}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const ComicPanelWebCorner: React.FC<{
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  variant?: 'web' | 'tear' | 'badge';
}> = ({ position = 'top-right' }) => {
  const positionClasses = {
    'top-left': 'top-0 left-0',
    'top-right': 'top-0 right-0',
    'bottom-left': 'bottom-0 left-0',
    'bottom-right': 'bottom-0 right-0'
  }[position];

  return (
    <div
      className={`absolute ${positionClasses} z-20 pointer-events-none select-none opacity-45`}
      aria-hidden="true"
    >
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        {position === 'top-right' && (
          <path d="M28 0 L0 0 M28 0 L28 28 M28 12 Q16 12 16 0" stroke="#8fc3e6" strokeWidth="1" />
        )}
        {position === 'top-left' && (
          <path d="M0 0 L28 0 M0 0 L0 28 M0 12 Q12 12 12 0" stroke="#8fc3e6" strokeWidth="1" />
        )}
      </svg>
    </div>
  );
};

export const ComicPanelForegroundPerch: React.FC<{
  senseActive?: boolean;
  mood?: 'curious' | 'alert' | 'victory' | 'warning';
}> = ({ senseActive = false }) => {
  if (!senseActive) return null;
  return (
    <div
      className="absolute top-3 right-3 z-20 pointer-events-none select-none flex items-center gap-1.5 px-2 py-0.5 border border-[#ffb02e]/50 bg-[#060b14]/80 haplo-mono text-[10px] text-[#ffb02e] uppercase tracking-wider"
      aria-hidden="true"
    >
      <Radio className="w-3 h-3" />
      <span>Sense Active</span>
    </div>
  );
};

export const ComicWebPullEffect: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center"
      aria-hidden="true"
    >
      <div className="bg-[#0a1729]/90 border border-[#8fc3e6] px-5 py-2.5 haplo-mono text-xs uppercase tracking-[0.2em] text-[#8fc3e6]">
        Sector Shift
      </div>
    </div>
  );
};
