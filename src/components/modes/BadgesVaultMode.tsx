import React from 'react';
import { BadgeItem } from '../../types';

interface BadgesVaultModeProps {
  badges: BadgeItem[];
}

export const BadgesVaultMode: React.FC<BadgesVaultModeProps> = ({ badges }) => {
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="space-y-4" id="badges-section" aria-label="Collector Vault Badges">
      <div className="spidey-glass p-6 sm:p-8 animate-panel-enter">
        <div className="flex flex-wrap items-center justify-between border-b border-[#dc2626]/25 pb-4 mb-6 gap-2">
          <div>
            <span className="spidey-mono text-[10px] text-[#ff3b2f] block mb-1">
              COLLECTOR ARCHIVE DECK
            </span>
            <h2 className="font-comic text-3xl sm:text-4xl tracking-wide text-[#f2efe6]">
              Multiverse Achievements
            </h2>
          </div>
          <span className="border border-[#dc2626]/40 bg-[#050507]/70 px-3 py-1.5 spidey-mono text-[10px] text-[#ff3b2f] tabular-nums">
            {unlockedCount} / {badges.length} UNLOCKED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`border p-5 text-center flex flex-col items-center justify-between transition-colors ${
                badge.unlocked
                  ? 'border-[#ff3b2f]/60 bg-[#050507]/65 hover:border-[#ff3b2f]'
                  : 'border-[#f2efe6]/14 bg-[#050507]/40 opacity-55'
              }`}
            >
              <div className="w-14 h-14 rounded-full border border-[#dc2626]/45 bg-[#140507]/75 flex items-center justify-center text-2xl mb-3">
                {badge.emoji}
              </div>
              <h3 className="font-comic text-lg tracking-wide text-[#f2efe6]">
                {badge.name}
              </h3>
              <p className="text-xs font-normal text-[#f2efe6]/65 mt-1.5 leading-relaxed">
                {badge.description}
              </p>
              <span
                className={`mt-4 spidey-mono text-[9px] px-2.5 py-0.5 border ${
                  badge.unlocked
                    ? 'border-[#ff3b2f]/60 text-[#ff3b2f]'
                    : 'border-[#f2efe6]/18 text-[#f2efe6]/45'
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
