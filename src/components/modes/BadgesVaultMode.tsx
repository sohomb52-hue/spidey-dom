import React from 'react';
import { BadgeItem } from '../../types';

interface BadgesVaultModeProps {
  badges: BadgeItem[];
}

export const BadgesVaultMode: React.FC<BadgesVaultModeProps> = ({ badges }) => {
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="space-y-4" id="badges-section" aria-label="Collector Vault Badges">
      <div className="border border-white/14 bg-[#0a1729]/85 backdrop-blur-md p-6 sm:p-8 animate-panel-enter">
        <div className="flex flex-wrap items-center justify-between border-b border-white/12 pb-4 mb-6 gap-2">
          <div>
            <span className="haplo-mono text-[10px] text-[#ffb02e] block mb-1">
              COLLECTOR ARCHIVE DECK
            </span>
            <h2 className="text-2xl sm:text-3xl font-light text-white">
              Multiverse Achievements
            </h2>
          </div>
          <span className="border border-white/20 bg-[#060b14] px-3 py-1.5 haplo-mono text-[10px] text-[#8fc3e6] tabular-nums">
            {unlockedCount} / {badges.length} UNLOCKED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`border p-5 text-center flex flex-col items-center justify-between transition-colors ${
                badge.unlocked
                  ? 'border-[#8fc3e6]/45 bg-[#060b14]/85 hover:border-[#8fc3e6]'
                  : 'border-white/10 bg-[#060b14]/45 opacity-60'
              }`}
            >
              <div className="w-14 h-14 rounded-full border border-white/20 bg-[#0d1f38] flex items-center justify-center text-2xl mb-3">
                {badge.emoji}
              </div>
              <h3 className="text-sm font-medium text-white">
                {badge.name}
              </h3>
              <p className="text-xs font-light text-white/60 mt-1.5 leading-relaxed">
                {badge.description}
              </p>
              <span
                className={`mt-4 haplo-mono text-[9px] px-2.5 py-0.5 border ${
                  badge.unlocked
                    ? 'border-[#8fc3e6]/50 text-[#8fc3e6]'
                    : 'border-white/16 text-white/40'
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
