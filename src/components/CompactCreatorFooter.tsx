/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { playSound } from '../utils/audio';
import { ComicsCodeSeal } from './icons/SpiderVerseBadges';
import { ArrowUpRight } from 'lucide-react';

export const CompactCreatorFooter: React.FC = () => {
  return (
    <footer
      aria-label="Creator and Project Credits"
      className="w-full bg-[#050507]/72 backdrop-blur-md text-[#f2efe6] border-t border-[#dc2626]/30 py-10 sm:py-12 px-4 sm:px-8 select-none"
    >
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
        {/* Left: Brand & Creator Identity */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <ComicsCodeSeal className="w-7 h-9 shrink-0" />
            <span className="spidey-mono text-[11px] uppercase tracking-[0.16em] text-[#ff3b2f]">
              Spider-Verse · Fact Attack &amp; 3D Arcade
            </span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-3">
            <span className="text-xs text-[#f2efe6]/55">Crafted by</span>
            <span className="font-comic text-3xl sm:text-4xl tracking-wider text-[#f2efe6]">
              SOHOM BANERJEE
            </span>
          </div>
          <p className="text-xs text-[#f2efe6]/60 max-w-md leading-relaxed">
            Built with curiosity and powered by the Spider-Sense. Real-time WebGL telemetry synced with Cloud Firestore.
          </p>
        </div>

        {/* Right: Translucent Crimson Hairline Links */}
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://github.com/sohomb52-hue"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playSound('thwip')}
            aria-label="Visit Sohom Banerjee's GitHub profile (opens in a new tab)"
            className="spidey-glass min-h-[44px] px-4 py-2.5 text-xs text-[#f2efe6] hover:text-[#ff3b2f] flex items-center gap-2 cursor-pointer"
          >
            <span className="spidey-mono text-[10px] uppercase tracking-wider text-[#f2efe6]/50">GitHub</span>
            <span>sohomb52-hue</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
          </a>

          <a
            href="https://www.instagram.com/spideyinthehouse_x?stkn=MXFvZjIxNzFuYXRvYw=="
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playSound('thwip')}
            aria-label="Follow Sohom Banerjee on Instagram @spideyinthehouse_x (opens in a new tab)"
            className="spidey-glass min-h-[44px] px-4 py-2.5 text-xs text-[#f2efe6] hover:text-[#ff3b2f] flex items-center gap-2 cursor-pointer"
          >
            <span className="spidey-mono text-[10px] uppercase tracking-wider text-[#f2efe6]/50">Instagram</span>
            <span>@spideyinthehouse_x</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
          </a>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-8 pt-5 border-t border-[#dc2626]/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] spidey-mono text-[#f2efe6]/45">
        <p>© {new Date().getFullYear()} Sohom Banerjee. All rights reserved.</p>
        <p>Earth-616 · Verified Print Continuity</p>
      </div>
    </footer>
  );
};
