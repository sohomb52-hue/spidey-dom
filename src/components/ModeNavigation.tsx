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
      className="flex flex-wrap items-center gap-1.5 border-b border-white/12 pb-3"
    >
      {tabs.map((tab) => {
        const isActive = currentMode === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectMode(tab.id)}
            className={`min-h-[38px] px-3 py-1.5 text-xs tracking-wide border transition-colors flex items-center gap-2 cursor-pointer ${
              tab.isVault && tab.id === 'badges' ? 'lg:ml-auto' : ''
            } ${
              isActive
                ? 'border-[#8fc3e6] bg-[#0d1f38] text-[#8fc3e6]'
                : 'border-white/12 bg-[#0a1729]/60 text-white/70 hover:border-white/30 hover:text-white'
            }`}
          >
            <span className={`haplo-mono text-[10px] ${isActive ? 'text-[#ffb02e]' : 'text-white/35'}`}>
              {tab.num}
            </span>
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
