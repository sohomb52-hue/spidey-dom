import React from 'react';
import { BadgeItem } from '../../types';

interface BadgesVaultModeProps {
  badges: BadgeItem[];
}

export const BadgesVaultMode: React.FC<BadgesVaultModeProps> = ({ badges }) => {
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="space-y-4" id="badges-section" aria-label="Collector Vault Badges">
      <div className="py-4 animate-panel-enter">
        <div className="flex flex-wrap items-center justify-between border-b border-[#dc2626]/25 pb-4 mb-6 gap-2">
          <div>
            <span className="spidey-mono text-[10px] text-[#ff3b2f] block mb-1">
              COLLECTOR ARCHIVE DECK
            </span>
            <h2 className="font-comic text-3xl sm:text-4xl tracking-wide text-[#f2efe6]">
              Multiverse Achievements
            </h2>
          </div>
          <span className="spidey-mono text-[10px] text-[#ff3b2f] tabular-nums">
            {unlockedCount} / {badges.length} UNLOCKED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`border-t pt-5 pb-3 text-center flex flex-col items-center justify-between transition-colors ${
                badge.unlocked
                  ? 'border-[#ff3b2f]/65'
                  : 'border-[#dc2626]/25 opacity-55'
              }`}
            >
              <div className="w-14 h-14 rounded-full border border-[#dc2626]/55 flex items-center justify-center text-2xl mb-3">
                {badge.emoji}
              </div>
              <h3 className="font-comic text-lg tracking-wide text-[#f2efe6]">
                {badge.name}
              </h3>
              <p className="text-xs font-normal text-[#f2efe6]/75 mt-1.5 leading-relaxed">
                {badge.description}
              </p>
              <span
                className={`mt-4 spidey-mono text-[9px] ${
                  badge.unlocked
                    ? 'text-[#ff3b2f]'
                    : 'text-[#f2efe6]/45'
                }`}
              >
                {badge.unlocked ? 'UNLOCKED' : 'LOCKED'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
