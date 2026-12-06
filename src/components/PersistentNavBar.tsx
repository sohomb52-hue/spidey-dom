/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { WebPageId } from '../types';
import { playSound } from '../utils/audio';
import { useSpiderAuth } from '../context/AuthContext';
import { ComicsCodeSeal } from './icons/SpiderVerseBadges';
import {
  Volume2,
  VolumeX,
  User,
  LogIn,
  LogOut,
  ChevronRight,
  MessageSquare,
  X
} from 'lucide-react';

interface PersistentNavBarProps {
  currentPage: WebPageId;
  onNavigatePage: (page: WebPageId) => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
  onReplayIntro: () => void;
  sfxEnabled: boolean;
  onToggleSFX: () => void;
  onOpenBotGuide: () => void;
  onOpenSpideyChat?: () => void;
}

export const PersistentNavBar: React.FC<PersistentNavBarProps> = ({
  currentPage,
  onNavigatePage,
  onOpenAbout,
  onOpenContact,
  onReplayIntro,
  sfxEnabled,
  onToggleSFX,
  onOpenBotGuide,
  onOpenSpideyChat
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, userProfile, logOut } = useSpiderAuth();

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleNavClick = (page: WebPageId) => {
    playSound('thwip');
    onNavigatePage(page);
    setMenuOpen(false);
  };

  const navItems: { id: WebPageId; label: string; activeMatch?: WebPageId[] }[] = [
    { id: 'cover', label: 'Home' },
    {
      id: 'arcade',
      label: 'Play',
      activeMatch: ['arcade', 'web_thrower', 'spider_id', 'web_swing', 'spider_sense_reaction']
    },
    { id: 'canon', label: 'Canon' },
    { id: 'trivia', label: 'Challenges' },
    { id: 'vault', label: 'Vault' },
    { id: 'profile', label: 'Dossier' }
  ];

  const isNavActive = (item: (typeof navItems)[number]) => {
    if (item.activeMatch) return item.activeMatch.includes(currentPage);
    return currentPage === item.id;
  };

  return (
    <>
      <header
        aria-label="Global Navigation Bar"
        className="sticky top-0 z-40 w-full bg-[#050507]/72 backdrop-blur-md border-b border-[#dc2626]/30"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Classic Spider-Man Emblem & Dual-Tone Bangers Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('cover')}
            aria-label="Return to Spider-Verse home"
            className="flex items-center gap-3 text-left cursor-pointer group min-h-[44px] shrink-0"
          >
            <ComicsCodeSeal className="w-7 h-9 hidden sm:flex shrink-0" />
            <svg
              className="w-7 h-7 text-[#ff3b2f] group-hover:scale-105 transition-transform shrink-0 sm:hidden"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="14" cy="14" r="11" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.65" />
              <ellipse cx="14" cy="15" rx="3.2" ry="5.5" fill="currentColor" />
              <circle cx="14" cy="8.5" r="2" fill="#f2efe6" />
              <path d="M11 12 L5 8 M11 14 L4 14 M11 16 L5 20 M17 12 L23 8 M17 14 L24 14 M17 16 L23 20" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span className="font-comic text-xl sm:text-2xl tracking-[0.06em] uppercase whitespace-nowrap leading-none">
              <span className="text-[#f2efe6] group-hover:text-white transition-colors">SPIDER-VERSE: </span>
              <span className="text-[#ff3b2f]">FACT ATTACK</span>
            </span>
          </button>

          {/* Zone 2: Clean Single-Row Desktop Navigation */}
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => {
              const active = isNavActive(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-2 text-[13px] tracking-wide whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#ff3b2f] font-semibold' : 'text-[#f2efe6]/75 hover:text-[#f2efe6] font-normal'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#ff3b2f]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Actions & Menu Toggle */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {onOpenSpideyChat && (
              <button
                type="button"
                onClick={onOpenSpideyChat}
                className="min-h-[38px] px-3 bg-[#0a0a0d]/55 backdrop-blur-sm border border-[#dc2626]/40 hover:border-[#ff3b2f] hover:bg-[#dc2626]/15 text-xs text-[#f2efe6] transition-colors cursor-pointer hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                title="Open Spidey AI Fact Checker"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#ff3b2f]" />
                <span>Ask Spidey</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSFX}
              className="min-h-[38px] min-w-[38px] px-2.5 bg-[#0a0a0d]/55 backdrop-blur-sm border border-[#f2efe6]/16 hover:border-[#ff3b2f] text-xs text-[#f2efe6]/80 hover:text-[#f2efe6] transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              title={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              aria-label={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {sfxEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#ff3b2f]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#f2efe6]/40" />
              )}
              <span className="hidden xl:inline spidey-mono text-[11px]">
                {sfxEnabled ? 'SFX' : 'MUTED'}
              </span>
            </button>

            {user ? (
              <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavClick('profile')}
                  className="min-h-[38px] px-3 border border-[#dc2626]/45 bg-[#dc2626]/15 hover:border-[#ff3b2f] text-xs text-[#f2efe6] flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <User className="w-3.5 h-3.5 text-[#ff3b2f]" />
                  <span className="max-w-[100px] truncate">
                    {userProfile?.displayName || user.displayName || 'Hero'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    playSound('thwip');
                    await logOut();
                    handleNavClick('cover');
                  }}
                  className="min-h-[38px] min-w-[38px] border border-[#f2efe6]/16 hover:border-[#ff3b2f] text-[#f2efe6]/60 hover:text-[#ff3b2f] flex items-center justify-center cursor-pointer transition-colors"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleNavClick('auth')}
                className="min-h-[38px] px-3 border border-[#dc2626]/55 bg-[#dc2626]/15 hover:bg-[#dc2626] text-xs text-[#f2efe6] transition-colors cursor-pointer hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playSound(menuOpen ? 'click' : 'thwip');
                setMenuOpen((prev) => !prev);
              }}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="spidey-full-menu"
              className="min-h-[40px] px-3.5 bg-[#0a0a0d]/60 border border-[#dc2626]/45 hover:border-[#ff3b2f] hover:bg-[#dc2626]/20 spidey-mono text-[11px] tracking-[0.14em] uppercase text-[#f2efe6] flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Obsidian & Crimson Directory Overlay */}
      <div
        id="spidey-full-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site Directory"
        className={`haplo-menu-overlay fixed inset-0 z-50 bg-[#050507]/95 backdrop-blur-xl flex flex-col justify-between p-6 sm:p-12 overflow-y-auto ${
          menuOpen ? 'open' : ''
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMenuOpen(false);
        }}
      >
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between border-b border-[#dc2626]/30 pb-5">
          <span className="spidey-mono text-xs tracking-[0.16em] uppercase text-[#ff3b2f]">
            Spider-Verse · Directory
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="min-h-[44px] min-w-[44px] px-3 border border-[#dc2626]/45 hover:border-[#ff3b2f] text-[#f2efe6] hover:text-[#ff3b2f] flex items-center gap-2 text-xs tracking-widest uppercase cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 py-8 my-auto">
          <nav className="lg:col-span-7 flex flex-col divide-y divide-[#dc2626]/20" aria-label="Full directory">
            {navItems.map((item, idx) => {
              const active = isNavActive(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className="group py-4 flex items-center justify-between text-left cursor-pointer"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="spidey-mono text-xs text-[#ff3b2f]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`font-comic text-3xl sm:text-5xl tracking-wider uppercase transition-colors ${
                        active ? 'text-[#ff3b2f]' : 'text-[#f2efe6] group-hover:text-[#ff3b2f]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#f2efe6]/40 group-hover:text-[#ff3b2f] group-hover:translate-x-1 transition-all" />
                </button>
              );
            })}
          </nav>

          <div className="lg:col-span-5 flex flex-col justify-between gap-6 lg:border-l lg:border-[#dc2626]/25 lg:pl-10">
            <div className="space-y-3">
              <span className="spidey-mono text-[11px] uppercase tracking-[0.16em] text-[#ff3b2f] block">
                Tools &amp; Identity
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {onOpenSpideyChat && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenSpideyChat();
                    }}
                    className="spidey-glass min-h-[44px] px-4 text-left text-sm text-[#f2efe6] hover:text-[#ff3b2f] flex items-center justify-between cursor-pointer"
                  >
                    <span>Ask Spidey AI Assistant</span>
                    <ChevronRight className="w-4 h-4 opacity-50" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenBotGuide();
                  }}
                  className="spidey-glass min-h-[44px] px-4 text-left text-sm text-[#f2efe6] hover:text-[#ff3b2f] flex items-center justify-between cursor-pointer"
                >
                  <span>Field Lore Tips</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAbout();
                  }}
                  className="spidey-glass min-h-[44px] px-4 text-left text-sm text-[#f2efe6] hover:text-[#ff3b2f] flex items-center justify-between cursor-pointer"
                >
                  <span>About &amp; Creator</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenContact();
                  }}
                  className="spidey-glass min-h-[44px] px-4 text-left text-sm text-[#f2efe6] hover:text-[#ff3b2f] flex items-center justify-between cursor-pointer"
                >
                  <span>Daily Bugle Contact</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onReplayIntro();
                  }}
                  className="min-h-[44px] px-4 bg-[#dc2626]/15 border border-[#dc2626]/55 hover:border-[#ff3b2f] text-left text-sm text-[#ff3b2f] flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>Replay Particle Opening</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#dc2626]/25 flex items-center justify-between gap-3">
              {user ? (
                <>
                  <div className="text-xs text-[#f2efe6]/75 truncate">
                    Signed in as <strong className="text-[#f2efe6]">{userProfile?.displayName || user.displayName || 'Hero'}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      setMenuOpen(false);
                      await logOut();
                      handleNavClick('cover');
                    }}
                    className="min-h-[40px] px-3.5 border border-[#dc2626]/45 hover:bg-[#dc2626] text-xs text-[#f2efe6] cursor-pointer transition-colors"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <span className="text-xs text-[#f2efe6]/60">Guest telemetry active</span>
                  <button
                    type="button"
                    onClick={() => handleNavClick('auth')}
                    className="min-h-[40px] px-4 border border-[#dc2626] bg-[#dc2626]/20 hover:bg-[#dc2626] text-xs text-[#f2efe6] transition-colors cursor-pointer"
                  >
                    Sign In / Sync Cloud
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto w-full border-t border-[#dc2626]/20 pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#f2efe6]/45">
          <span>Earth-616 · Multiverse Archive</span>
          <span className="spidey-mono">Press Esc to close</span>
        </div>
      </div>
    </>
  );
};
