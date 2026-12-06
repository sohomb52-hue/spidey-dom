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
      className="bg-[#0a1729]/75 backdrop-blur-sm border-b border-white/10 py-2 px-4 sm:px-8 relative z-30"
    >
      {latestPoints && latestPoints > 0 && (
        <div className="absolute left-6 sm:left-12 -bottom-9 z-40 pointer-events-none">
          <div className="bg-[#0a1729] border border-[#ffb02e] text-[#ffb02e] px-2.5 py-1 haplo-mono text-xs font-bold shadow-[0_8px_24px_rgba(4,7,13,0.7)]">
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
              pulseActive ? 'text-[#ffb02e]' : 'text-white'
            }`}
          >
            <span className="haplo-mono text-[10px] uppercase tracking-[0.16em] text-white/45 group-hover:text-[#8fc3e6] transition-colors">
              Score
            </span>
            <span className="haplo-mono text-sm sm:text-base font-bold text-white group-hover:text-[#8fc3e6] transition-colors">
              {score.toLocaleString()}
            </span>
          </button>

          <span className="h-3.5 w-px bg-white/14" aria-hidden="true" />

          <div className="flex items-center gap-1.5">
            <Zap
              className={`w-3.5 h-3.5 ${combo > 1 ? 'text-[#ffb02e]' : 'text-white/45'}`}
              aria-hidden="true"
            />
            <span className="haplo-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
              Combo
            </span>
            <span
              className={`haplo-mono text-xs sm:text-sm font-bold ${
                combo > 1 ? 'text-[#ffb02e]' : 'text-white/80'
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
          <span className="haplo-mono text-[10px] uppercase tracking-[0.14em] text-[#8fc3e6] group-hover:text-[#ffb02e] whitespace-nowrap flex items-center gap-1.5 transition-colors">
            <Radio className="w-3 h-3" />
            <span className="hidden xs:inline">Spider-Sense</span>
          </span>
          <div className="w-full bg-white/10 h-1.5 relative overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${sensePercent}%`,
                background: 'linear-gradient(90deg, #8fc3e6 0%, #ffb02e 100%)'
              }}
            />
          </div>
          <span className="haplo-mono text-[11px] text-white/80 min-w-[34px] text-right">
            {sensePercent}%
          </span>
        </button>

        {/* Right: Trivia & Streak */}
        <div className="flex items-center gap-4 haplo-mono text-[11px] text-white/65">
          <span>
            Canon <strong className="text-white font-normal">{triviaCleared}/{totalTrivia}</strong>
          </span>
          <span className="hidden sm:inline">
            Streak <strong className="text-[#ffb02e] font-normal">{streak}</strong>
          </span>
        </div>
      </div>
    </section>
  );
};
