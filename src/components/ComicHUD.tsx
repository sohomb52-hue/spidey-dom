import React, { useState } from 'react';
import { Radio, Zap } from 'lucide-react';
import { playSound } from '../utils/audio';

interface ComicHUDProps {
  score: number;
  combo: number;
  triviaCleared: number;
  totalTrivia: number;
  streak: number;
  latestPoints?: number | null;
  onTriggerSpiderSense?: () => void;
}

export const ComicHUD: React.FC<ComicHUDProps> = ({
  score,
  combo,
  triviaCleared,
  totalTrivia,
  streak,
  latestPoints,
  onTriggerSpiderSense
}) => {
  const [pulseActive, setPulseActive] = useState(false);
  const sensePercent = Math.min(45 + combo * 12, 100);

  const handleSenseClick = () => {
    playSound('spider-sense');
    setPulseActive(true);
    setTimeout(() => setPulseActive(false), 700);
    if (onTriggerSpiderSense) {
      onTriggerSpiderSense();
    }
  };

  return (
    <section
      aria-label="Mission Telemetry HUD"
      className="bg-[#08080b]/60 backdrop-blur-md border-b border-[#dc2626]/25 py-2 px-4 sm:px-8 relative z-30"
    >
      {latestPoints && latestPoints > 0 && (
        <div className="absolute left-6 sm:left-12 -bottom-9 z-40 pointer-events-none">
          <div className="spidey-glass px-2.5 py-1 spidey-mono text-xs font-bold text-[#ff3b2f]">
            +{latestPoints} pts
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Score & Combo */}
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={handleSenseClick}
            title="Pulse Spider-Sense telemetry"
            className={`text-left flex items-center gap-2.5 cursor-pointer group ${
              pulseActive ? 'text-[#ff3b2f]' : 'text-[#f2efe6]'
            }`}
          >
            <span className="spidey-mono text-[10px] uppercase tracking-[0.16em] text-[#f2efe6]/50 group-hover:text-[#ff3b2f] transition-colors">
              Score
            </span>
            <span className="spidey-mono text-sm sm:text-base font-bold text-[#f2efe6] group-hover:text-[#ff3b2f] transition-colors">
              {score.toLocaleString()}
            </span>
          </button>

          <span className="h-3.5 w-px bg-[#dc2626]/35" aria-hidden="true" />

          <div className="flex items-center gap-1.5">
            <Zap
              className={`w-3.5 h-3.5 ${combo > 1 ? 'text-[#ff3b2f]' : 'text-[#f2efe6]/45'}`}
              aria-hidden="true"
            />
            <span className="spidey-mono text-[10px] uppercase tracking-[0.14em] text-[#f2efe6]/50">
              Combo
            </span>
            <span
              className={`spidey-mono text-xs sm:text-sm font-bold ${
                combo > 1 ? 'text-[#ff3b2f]' : 'text-[#f2efe6]/85'
              }`}
            >
              ×{String(combo).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Center: Interactive Spider-Sense Readiness Bar */}
        <button
          type="button"
          onClick={handleSenseClick}
          className="flex items-center gap-2.5 flex-1 min-w-[170px] max-w-xs sm:max-w-sm cursor-pointer group"
          title="Activate Spider-Sense wave"
        >
          <span className="spidey-mono text-[10px] uppercase tracking-[0.14em] text-[#ff3b2f] group-hover:text-[#f2efe6] whitespace-nowrap flex items-center gap-1.5 transition-colors">
            <Radio className="w-3 h-3" />
            <span className="hidden xs:inline">Spider-Sense</span>
          </span>
          <div className="w-full bg-[#f2efe6]/12 h-1.5 relative overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${sensePercent}%`,
                background: 'linear-gradient(90deg, #991b1b 0%, #ff3b2f 75%, #f2efe6 100%)'
              }}
            />
          </div>
          <span className="spidey-mono text-[11px] text-[#f2efe6]/85 min-w-[34px] text-right">
            {sensePercent}%
          </span>
        </button>

        {/* Right: Trivia & Streak */}
        <div className="flex items-center gap-4 spidey-mono text-[11px] text-[#f2efe6]/65">
          <span>
            Canon <strong className="text-[#f2efe6] font-normal">{triviaCleared}/{totalTrivia}</strong>
          </span>
          <span className="hidden sm:inline">
            Streak <strong className="text-[#ff3b2f] font-normal">{streak}</strong>
          </span>
        </div>
      </div>
    </section>
  );
};
