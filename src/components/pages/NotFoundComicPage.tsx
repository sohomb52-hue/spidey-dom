/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Home, Gamepad2 } from 'lucide-react';
import { playSound } from '../../utils/audio';
import { WebPageId } from '../../types';

interface NotFoundComicPageProps {
  onReturnHome: () => void;
  onReturnToGame: (page?: WebPageId) => void;
}

export const NotFoundComicPage: React.FC<NotFoundComicPageProps> = ({
  onReturnHome,
  onReturnToGame
}) => {
  return (
    <section
      aria-label="404 Page Not Found"
      className="max-w-4xl mx-auto my-8 px-4 py-8"
    >
      <div className="relative spidey-glass p-6 sm:p-10 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between border-b border-[#dc2626]/25 pb-4 mb-8 gap-2">
          <div className="flex items-center gap-3">
            <span className="spidey-mono text-[10px] text-[#ff3b2f]">
              SECTOR ANOMALY #404
            </span>
            <span className="text-[#f2efe6]/25 hidden sm:inline" aria-hidden="true">/</span>
            <span className="spidey-mono text-[10px] text-[#f2efe6]/60 hidden sm:inline">
              OFF-CANON COORDINATE
            </span>
          </div>
          <span className="spidey-mono text-[10px] text-[#ff3b2f] border border-[#dc2626]/45 bg-[#050507]/60 px-2.5 py-1">
            STATUS: SEVERED STRAND
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 flex flex-col items-center justify-center text-center">
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 border border-[#dc2626]/45 bg-[#050507]/75 rounded-full flex items-center justify-center overflow-hidden">
              <svg
                className="absolute inset-0 w-full h-full text-[#dc2626]/35"
                viewBox="0 0 100 100"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
                aria-hidden="true"
              >
                <circle cx="50" cy="50" r="15" strokeDasharray="3 2" />
                <circle cx="50" cy="50" r="28" strokeDasharray="4 2" />
                <circle cx="50" cy="50" r="42" strokeDasharray="4 3" />
                <line x1="50" y1="0" x2="50" y2="100" />
                <line x1="0" y1="50" x2="100" y2="50" />
                <line x1="15" y1="15" x2="85" y2="85" />
                <line x1="85" y1="15" x2="15" y2="85" />
              </svg>

              <div className="relative z-10 flex flex-col items-center">
                <span className="spidey-mono text-xs text-[#ff3b2f] tracking-[0.2em]">
                  ERR
                </span>
                <span className="font-comic text-6xl sm:text-7xl text-[#f2efe6] tracking-wider mt-1 tabular-nums">
                  404
                </span>
              </div>
            </div>

            <span className="mt-4 spidey-mono text-[10px] text-[#f2efe6]/55">
              MULTIVERSE STRAND UNLINKED
            </span>
          </div>

          <div className="md:col-span-7 space-y-5">
            <div>
              <span className="spidey-mono text-[10px] text-[#ff3b2f] block mb-2">
                SPIDER-SENSE DIAGNOSTIC
              </span>
              <h1 className="font-comic text-4xl sm:text-5xl lg:text-6xl text-[#f2efe6] tracking-wide leading-[1.04]">
                Thwip! This strand leads nowhere.
              </h1>
            </div>

            <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-5">
              <p className="text-sm font-medium text-[#f2efe6]">
                Looks like this route drifted into an unindexed sector.
              </p>
              <p className="text-xs sm:text-sm font-normal text-[#f2efe6]/70 mt-2 leading-relaxed">
                Your points, streak multipliers, and unlocked vault medals remain intact on Earth-616. Select a destination below to re-anchor.
              </p>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  playSound('thwip');
                  onReturnHome();
                }}
                className="flex-1 min-h-[44px] border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] py-3 px-5 spidey-mono text-[10px] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Home className="w-4 h-4" />
                <span>RETURN TO HOME</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSound('thwip');
                  onReturnToGame('arcade');
                }}
                className="flex-1 min-h-[44px] border border-[#dc2626]/40 hover:border-[#ff3b2f] bg-[#050507]/65 text-[#f2efe6] py-3 px-5 spidey-mono text-[10px] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Gamepad2 className="w-4 h-4 text-[#ff3b2f]" />
                <span>OPEN 3D ARCADE</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
