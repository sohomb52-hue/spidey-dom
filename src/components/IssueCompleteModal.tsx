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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050507]/85 backdrop-blur-md"
    >
      <div className="relative spidey-glass bg-[#0a0a0e]/88 max-w-xl w-full max-h-[90dvh] overflow-y-auto p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between border-b border-[#dc2626]/25 pb-4">
          <div>
            <span className="spidey-mono text-[10px] uppercase tracking-[0.18em] text-[#ff3b2f] block">
              Issue #300 · Session Complete
            </span>
            <h2 className="font-comic text-3xl sm:text-4xl tracking-wide text-[#f2efe6] mt-1">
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
            className="min-w-[38px] min-h-[38px] border border-[#dc2626]/45 hover:border-[#ff3b2f] text-[#f2efe6]/80 hover:text-[#ff3b2f] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 border border-[#dc2626]/25 divide-x divide-[#dc2626]/25 bg-[#050507]/60">
          <div className="p-4 text-center">
            <span className="spidey-mono text-[10px] uppercase text-[#f2efe6]/50 block">
              Spider-Sense
            </span>
            <span className="spidey-mono text-xl sm:text-2xl text-[#ff3b2f] mt-1 block">
              {sensePercent}%
            </span>
          </div>
          <div className="p-4 text-center">
            <span className="spidey-mono text-[10px] uppercase text-[#f2efe6]/50 block">
              Facts Cleared
            </span>
            <span className="spidey-mono text-xl sm:text-2xl text-[#f2efe6] mt-1 block">
              {factsMastered}
            </span>
          </div>
          <div className="p-4 text-center">
            <span className="spidey-mono text-[10px] uppercase text-[#f2efe6]/50 block">
              Peak Combo
            </span>
            <span className="spidey-mono text-xl sm:text-2xl text-[#ff3b2f] mt-1 block">
              ×{String(bestCombo).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="text-center spidey-mono text-xs text-[#f2efe6]/65">
          Total Telemetry Score: <strong className="text-[#f2efe6]">{score.toLocaleString()}</strong>
        </div>

        <div className="border border-[#dc2626]/25 bg-[#050507]/55 p-4 space-y-3">
          <div className="flex items-center justify-between spidey-mono text-[10px] uppercase tracking-wider text-[#f2efe6]/55">
            <span>Vault Badges Highlight</span>
            <span className="text-[#ff3b2f]">Synced</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {unlockedBadges.map((badge, idx) => (
              <div
                key={badge.id || idx}
                className="border border-[#dc2626]/25 bg-[#0a0a0d]/60 p-3 text-center"
                title={badge.description}
              >
                <div className="text-xl mb-1">{badge.emoji || '🕷️'}</div>
                <span className="text-[11px] font-medium text-[#f2efe6] block truncate">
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
            className="min-h-[44px] px-3 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-xs font-semibold text-[#f2efe6] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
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
            className="min-h-[44px] px-3 border border-[#dc2626]/40 hover:border-[#ff3b2f] text-xs font-medium text-[#f2efe6] hover:text-[#ff3b2f] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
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
            className="min-h-[44px] px-3 border border-[#dc2626]/40 hover:border-[#ff3b2f] text-xs font-medium text-[#f2efe6] hover:text-[#ff3b2f] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Badges Vault</span>
          </button>
        </div>
      </div>
    </div>
  );
};
