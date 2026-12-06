import React from 'react';
import { GameMode } from '../types';
import { playSound } from '../utils/audio';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ComicPageNavProps {
  currentMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  onTriggerWeb: (e: React.MouseEvent) => void;
}

const ORDERED_MODES: { id: GameMode; label: string; issue: string }[] = [
  { id: 'tf', label: 'Fact Attack · True or Fiction', issue: '01 / 08' },
  { id: 'mcq', label: 'Web of Knowledge', issue: '02 / 08' },
  { id: 'clues', label: 'Who Is It · Rogue Dossiers', issue: '03 / 08' },
  { id: 'who_said_it', label: 'Who Said It · Quote Match', issue: '04 / 08' },
  { id: 'speed', label: 'Spider-Sense Reflex', issue: '05 / 08' },
  { id: 'canon', label: 'Comic Canon Archives', issue: '06 / 08' },
  { id: 'badges', label: 'Multiverse Vault', issue: '07 / 08' },
  { id: 'profile', label: 'Player Dossier', issue: '08 / 08' }
];

export const ComicPageNav: React.FC<ComicPageNavProps> = ({
  currentMode,
  onSelectMode,
  onTriggerWeb
}) => {
  const currentIndex = Math.max(0, ORDERED_MODES.findIndex((m) => m.id === currentMode));
  const activeMode = ORDERED_MODES[currentIndex] || ORDERED_MODES[0];

  const handlePrev = (e: React.MouseEvent) => {
    playSound('thwip');
    onTriggerWeb(e);
    const prevIdx = (currentIndex - 1 + ORDERED_MODES.length) % ORDERED_MODES.length;
    onSelectMode(ORDERED_MODES[prevIdx].id);
  };

  const handleNext = (e: React.MouseEvent) => {
    playSound('thwip');
    onTriggerWeb(e);
    const nextIdx = (currentIndex + 1) % ORDERED_MODES.length;
    onSelectMode(ORDERED_MODES[nextIdx].id);
  };

  return (
    <nav
      aria-label="Challenge Module Navigation"
      className="my-4 border border-white/12 bg-[#0a1729]/75 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-3"
    >
      <button
        type="button"
        onClick={handlePrev}
        className="min-h-[38px] px-3 border border-white/14 hover:border-[#8fc3e6] text-xs text-white/80 hover:text-[#8fc3e6] flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Previous</span>
      </button>

      <div className="text-center flex flex-col items-center">
        <span className="haplo-mono text-[10px] tracking-[0.16em] text-[#ffb02e] uppercase">
          Sector {activeMode.issue}
        </span>
        <span className="text-xs sm:text-sm font-medium text-white">
          {activeMode.label}
        </span>
      </div>

      <button
        type="button"
        onClick={handleNext}
        className="min-h-[38px] px-3.5 border border-[#8fc3e6]/50 hover:border-[#8fc3e6] bg-[#0d1f38] text-xs text-[#8fc3e6] flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <span>Next</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
};
