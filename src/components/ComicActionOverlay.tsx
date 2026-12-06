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
        <div className="spidey-glass bg-[#0a0a0e]/90 border-[#ff3b2f] px-7 py-5 flex items-center gap-4">
          <Radio className="w-6 h-6 text-[#ff3b2f]" />
          <div>
            <span className="spidey-mono text-[10px] uppercase tracking-[0.18em] text-[#ff3b2f] block">
              Spider-Sense Alert
            </span>
            <span className="font-comic text-2xl text-[#f2efe6] tracking-wider">
              Incoming Multiverse Signal
            </span>
          </div>
        </div>
      ) : (
        <div
          className={`spidey-glass bg-[#0a0a0e]/90 px-8 py-6 text-center space-y-2 ${
            isCorrect ? 'border-[#f2efe6]/55' : 'border-[#ff3b2f]'
          }`}
        >
          <span
            className={`font-comic text-4xl sm:text-5xl tracking-wider block ${
              isCorrect ? 'text-[#f2efe6]' : 'text-[#ff3b2f]'
            }`}
          >
            {text || (isCorrect ? 'Verified.' : 'Incorrect.')}
          </span>
          {subtext && (
            <span className="text-xs sm:text-sm text-[#f2efe6]/75 block">
              {subtext}
            </span>
          )}
          {points && points > 0 && (
            <div className="spidey-mono text-sm text-[#ff3b2f] pt-1">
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
      className={`absolute ${positionClasses} z-20 pointer-events-none select-none opacity-55`}
      aria-hidden="true"
    >
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        {position === 'top-right' && (
          <path d="M28 0 L0 0 M28 0 L28 28 M28 12 Q16 12 16 0" stroke="#dc2626" strokeWidth="1" />
        )}
        {position === 'top-left' && (
          <path d="M0 0 L28 0 M0 0 L0 28 M0 12 Q12 12 12 0" stroke="#dc2626" strokeWidth="1" />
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
      className="absolute top-3 right-3 z-20 pointer-events-none select-none flex items-center gap-1.5 px-2 py-0.5 border border-[#ff3b2f]/60 bg-[#050507]/80 spidey-mono text-[10px] text-[#ff3b2f] uppercase tracking-wider"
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
      <div className="spidey-glass bg-[#0a0a0e]/85 border-[#ff3b2f] px-5 py-2.5 spidey-mono text-xs uppercase tracking-[0.2em] text-[#ff3b2f]">
        Sector Shift
      </div>
    </div>
  );
};
