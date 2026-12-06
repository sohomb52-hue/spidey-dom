/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { playSound } from '../utils/audio';
import { ArrowUpRight } from 'lucide-react';

export const CompactCreatorFooter: React.FC = () => {
  return (
    <footer
      aria-label="Creator and Project Credits"
      className="w-full bg-[#04070d]/95 text-white border-t border-white/12 py-10 sm:py-12 px-4 sm:px-8 select-none"
    >
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
        {/* Left: Brand & Creator Identity */}
        <div className="space-y-3">
          <div className="haplo-mono text-[11px] uppercase tracking-[0.16em] text-[#8fc3e6]">
            Spider-Verse · Fact Attack &amp; 3D Arcade
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-3">
            <span className="text-xs text-white/50">Crafted by</span>
            <span className="text-2xl sm:text-3xl font-light tracking-tight text-white">
              Sohom Banerjee
            </span>
          </div>
          <p className="text-xs text-white/55 max-w-md leading-relaxed">
            Built with curiosity and powered by the Spider-Sense. Real-time WebGL telemetry synced with Cloud Firestore.
          </p>
        </div>

        {/* Right: Clean Hairline Creator Links */}
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://github.com/sohomb52-hue"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playSound('thwip')}
            aria-label="Visit Sohom Banerjee's GitHub profile (opens in a new tab)"
            className="min-h-[44px] px-4 py-2.5 border border-white/14 hover:border-[#8fc3e6] bg-[#0a1729]/70 text-xs text-white/85 hover:text-[#8fc3e6] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span className="haplo-mono text-[10px] uppercase tracking-wider text-white/45">GitHub</span>
            <span>sohomb52-hue</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
          </a>

          <a
            href="https://www.instagram.com/spideyinthehouse_x?stkn=MXFvZjIxNzFuYXRvYw=="
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playSound('thwip')}
            aria-label="Follow Sohom Banerjee on Instagram @spideyinthehouse_x (opens in a new tab)"
            className="min-h-[44px] px-4 py-2.5 border border-white/14 hover:border-[#ffb02e] bg-[#0a1729]/70 text-xs text-white/85 hover:text-[#ffb02e] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span className="haplo-mono text-[10px] uppercase tracking-wider text-white/45">Instagram</span>
            <span>@spideyinthehouse_x</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
          </a>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-8 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] haplo-mono text-white/40">
        <p>© {new Date().getFullYear()} Sohom Banerjee. All rights reserved.</p>
        <p>Earth-616 · Verified Print Continuity</p>
      </div>
    </footer>
  );
};
