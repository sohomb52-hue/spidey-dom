/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { playSound } from '../utils/audio';
import { X, RotateCcw, BookOpen, Award } from 'lucide-react';
import { BadgeItem } from '../types';

interface IssueCompleteModalProps {
  isOpen: boolean;
  score: number;
  factsMastered: number;
  bestCombo: number;
  sensePercent: number;
  badges: BadgeItem[];
  onPlayAgain: () => void;
  onExploreFacts: () => void;
  onViewAchievements: () => void;
  onClose: () => void;
}

export const IssueCompleteModal: React.FC<IssueCompleteModalProps> = ({
  isOpen,
  score,
  factsMastered,
  bestCombo,
  sensePercent,
  badges,
  onPlayAgain,
  onExploreFacts,
  onViewAchievements,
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

  const unlockedBadges = badges.slice(0, 3);

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#04070d]/88 backdrop-blur-md"
    >
      <div className="relative bg-[#0a1729] border border-white/16 max-w-xl w-full max-h-[90dvh] overflow-y-auto p-6 sm:p-8 shadow-[0_24px_64px_rgba(4,7,13,0.85)] space-y-6">
        <div className="flex items-start justify-between border-b border-white/12 pb-4">
          <div>
            <span className="haplo-mono text-[10px] uppercase tracking-[0.18em] text-[#ffb02e] block">
              Issue #300 · Session Complete
            </span>
            <h2 className="text-2xl sm:text-3xl font-light tracking-tight text-white mt-1">
              Multiverse Run Complete
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            aria-label="Close session summary"
            className="min-w-[38px] min-h-[38px] border border-white/15 hover:border-[#8fc3e6] text-white/75 hover:text-[#8fc3e6] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 border border-white/12 divide-x divide-white/12 bg-[#060b14]/65">
          <div className="p-4 text-center">
            <span className="haplo-mono text-[10px] uppercase text-white/45 block">
              Spider-Sense
            </span>
            <span className="haplo-mono text-xl sm:text-2xl text-[#8fc3e6] mt-1 block">
              {sensePercent}%
            </span>
          </div>
          <div className="p-4 text-center">
            <span className="haplo-mono text-[10px] uppercase text-white/45 block">
              Facts Cleared
            </span>
            <span className="haplo-mono text-xl sm:text-2xl text-white mt-1 block">
              {factsMastered}
            </span>
          </div>
          <div className="p-4 text-center">
            <span className="haplo-mono text-[10px] uppercase text-white/45 block">
              Peak Combo
            </span>
            <span className="haplo-mono text-xl sm:text-2xl text-[#ffb02e] mt-1 block">
              ×{String(bestCombo).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="text-center haplo-mono text-xs text-white/60">
          Total Telemetry Score: <strong className="text-white">{score.toLocaleString()}</strong>
        </div>

        <div className="border border-white/12 bg-[#060b14]/55 p-4 space-y-3">
          <div className="flex items-center justify-between haplo-mono text-[10px] uppercase tracking-wider text-white/50">
            <span>Vault Badges Highlight</span>
            <span className="text-[#ffb02e]">Synced</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {unlockedBadges.map((badge, idx) => (
              <div
                key={badge.id || idx}
                className="border border-white/12 bg-[#0a1729]/70 p-3 text-center"
                title={badge.description}
              >
                <div className="text-xl mb-1">{badge.emoji || '🕷️'}</div>
                <span className="text-[11px] font-medium text-white block truncate">
                  {badge.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onPlayAgain();
            }}
            className="min-h-[44px] px-3 border border-[#8fc3e6] bg-[#0d1f38] hover:bg-[#8fc3e6] text-xs font-medium text-[#8fc3e6] hover:text-[#060b14] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              onExploreFacts();
            }}
            className="min-h-[44px] px-3 border border-white/16 hover:border-[#8fc3e6] text-xs font-medium text-white hover:text-[#8fc3e6] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Canon Files</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              onViewAchievements();
            }}
            className="min-h-[44px] px-3 border border-[#ffb02e]/50 hover:border-[#ffb02e] text-xs font-medium text-[#ffb02e] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Badges Vault</span>
          </button>
        </div>
      </div>
    </div>
  );
};
