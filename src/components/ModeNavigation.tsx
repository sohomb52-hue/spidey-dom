import React from 'react';
import { GameMode } from '../types';

interface ModeNavigationProps {
  currentMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
}

export const ModeNavigation: React.FC<ModeNavigationProps> = ({ currentMode, onSelectMode }) => {
  const tabs: { id: GameMode; num: string; label: string; isVault?: boolean }[] = [
    { id: 'tf', num: '01', label: 'Fact Attack' },
    { id: 'mcq', num: '02', label: 'Web of Knowledge' },
    { id: 'clues', num: '03', label: 'Who Is It?' },
    { id: 'who_said_it', num: '04', label: 'Who Said It?' },
    { id: 'speed', num: '05', label: 'Spider-Sense' },
    { id: 'canon', num: '06', label: 'Comic Canon' },
    { id: 'badges', num: '07', label: 'Vault', isVault: true },
    { id: 'profile', num: '08', label: 'Dossier', isVault: true }
  ];

  return (
    <nav
      aria-label="Game Mode Tabs"
      className="flex flex-wrap items-center gap-1.5 border-b border-[#dc2626]/25 pb-3"
    >
      {tabs.map((tab) => {
        const isActive = currentMode === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectMode(tab.id)}
            className={`min-h-[38px] px-3 py-1.5 text-xs tracking-wide border backdrop-blur-md transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              tab.isVault && tab.id === 'badges' ? 'lg:ml-auto' : ''
            } ${
              isActive
                ? 'border-[#ff3b2f] bg-[#dc2626]/25 text-[#f2efe6]'
                : 'border-[#f2efe6]/14 bg-[#0a0a0d]/45 text-[#f2efe6]/70 hover:border-[#dc2626]/65 hover:text-[#f2efe6]'
            }`}
          >
            <span className={`spidey-mono text-[10px] ${isActive ? 'text-[#ff3b2f]' : 'text-[#f2efe6]/40'}`}>
              {tab.num}
            </span>
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
