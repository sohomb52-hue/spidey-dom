/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { WebPageId } from '../types';
import { playSound } from '../utils/audio';
import { useSpiderAuth } from '../context/AuthContext';
import {
  Volume2,
  VolumeX,
  User,
  LogIn,
  LogOut,
  ChevronRight,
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
        className="sticky top-0 z-40 w-full bg-[#060b14]/88 backdrop-blur-md border-b border-white/12"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Minimalist Brand Mark */}
          <button
            type="button"
            onClick={() => handleNavClick('cover')}
            aria-label="Return to Spider-Verse home"
            className="flex items-center gap-3 text-left cursor-pointer group min-h-[44px]"
          >
            <svg
              className="w-6 h-6 text-[#8fc3e6] group-hover:text-[#ffb02e] transition-colors shrink-0"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="14" cy="14" r="11" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.55" />
              <circle cx="14" cy="14" r="6" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.8" />
              <line x1="14" y1="2" x2="14" y2="26" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.45" />
              <line x1="2" y1="14" x2="26" y2="14" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.45" />
              <line x1="5.5" y1="5.5" x2="22.5" y2="22.5" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.45" />
              <line x1="22.5" y1="5.5" x2="5.5" y2="22.5" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.45" />
              <circle cx="14" cy="14" r="2.1" fill="#ffb02e" />
            </svg>
            <div className="flex flex-col leading-none">
              <span className="text-sm sm:text-base font-medium tracking-[0.06em] uppercase text-white group-hover:text-[#8fc3e6] transition-colors">
                Spider-Verse
              </span>
              <span className="haplo-mono text-[10px] tracking-[0.14em] uppercase text-white/45 mt-1 hidden sm:block">
                Multiverse Compendium · 616
              </span>
            </div>
          </button>

          {/* Center: Clean Single-Row Desktop Navigation */}
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => {
              const active = isNavActive(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-2 text-[13px] tracking-wide transition-colors cursor-pointer ${
                    active ? 'text-[#8fc3e6] font-medium' : 'text-white/70 hover:text-white font-normal'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#8fc3e6]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Clean Actions + Haplo Menu Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            {onOpenSpideyChat && (
              <button
                type="button"
                onClick={onOpenSpideyChat}
                className="min-h-[38px] px-3 border border-white/14 hover:border-[#8fc3e6] text-xs text-white/85 hover:text-[#8fc3e6] transition-colors cursor-pointer hidden sm:inline-flex items-center gap-1.5"
                title="Open Spidey AI Fact Checker"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#ffb02e]" aria-hidden="true" />
                <span>Ask Spidey</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSFX}
              className="min-h-[38px] min-w-[38px] px-2.5 border border-white/14 hover:border-[#8fc3e6] text-xs text-white/75 hover:text-white transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
              title={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              aria-label={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {sfxEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#8fc3e6]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-white/40" />
              )}
              <span className="hidden xl:inline haplo-mono text-[11px]">
                {sfxEnabled ? 'SFX' : 'MUTED'}
              </span>
            </button>

            {user ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleNavClick('profile')}
                  className="min-h-[38px] px-3 border border-[#8fc3e6]/35 bg-[#0d1f38]/60 hover:border-[#8fc3e6] text-xs text-[#8fc3e6] flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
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
                  className="min-h-[38px] min-w-[38px] border border-white/14 hover:border-[#ef4444] text-white/60 hover:text-[#ef4444] flex items-center justify-center cursor-pointer transition-colors"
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
                className="min-h-[38px] px-3 border border-[#8fc3e6]/40 hover:border-[#8fc3e6] text-xs text-[#8fc3e6] hover:bg-[#8fc3e6]/10 transition-colors cursor-pointer hidden sm:inline-flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            {/* Haplo signature minimalist menu trigger */}
            <button
              type="button"
              onClick={() => {
                playSound(menuOpen ? 'click' : 'thwip');
                setMenuOpen((prev) => !prev);
              }}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="haplo-full-menu"
              className="min-h-[42px] px-3.5 border border-white/16 hover:border-[#8fc3e6] text-xs tracking-[0.12em] uppercase text-white hover:text-[#8fc3e6] flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Haplo Full-Screen Clip-Path Overlay Menu */}
      <div
        id="haplo-full-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site Directory"
        className={`haplo-menu-overlay fixed inset-0 z-50 bg-[#060b14]/97 backdrop-blur-xl flex flex-col justify-between p-6 sm:p-12 overflow-y-auto ${
          menuOpen ? 'open' : ''
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMenuOpen(false);
        }}
      >
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between border-b border-white/12 pb-5">
          <span className="haplo-mono text-xs tracking-[0.16em] uppercase text-white/45">
            Spider-Verse · Directory
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="min-h-[44px] min-w-[44px] px-3 border border-white/16 hover:border-[#8fc3e6] text-white/80 hover:text-[#8fc3e6] flex items-center gap-2 text-xs tracking-widest uppercase cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 py-8 my-auto">
          <nav className="lg:col-span-7 flex flex-col divide-y divide-white/10" aria-label="Full directory">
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
                    <span className="haplo-mono text-xs text-white/40">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`text-2xl sm:text-4xl font-light tracking-tight transition-colors ${
                        active ? 'text-[#8fc3e6]' : 'text-white group-hover:text-[#8fc3e6]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/35 group-hover:text-[#8fc3e6] group-hover:translate-x-1 transition-all" />
                </button>
              );
            })}
          </nav>

          <div className="lg:col-span-5 flex flex-col justify-between gap-6 lg:border-l lg:border-white/12 lg:pl-10">
            <div className="space-y-3">
              <span className="haplo-mono text-[11px] uppercase tracking-[0.16em] text-[#ffb02e] block">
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
                    className="min-h-[44px] px-4 border border-white/14 hover:border-[#8fc3e6] text-left text-sm text-white/85 hover:text-[#8fc3e6] flex items-center justify-between cursor-pointer transition-colors"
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
                  className="min-h-[44px] px-4 border border-white/14 hover:border-[#8fc3e6] text-left text-sm text-white/85 hover:text-[#8fc3e6] flex items-center justify-between cursor-pointer transition-colors"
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
                  className="min-h-[44px] px-4 border border-white/14 hover:border-[#8fc3e6] text-left text-sm text-white/85 hover:text-[#8fc3e6] flex items-center justify-between cursor-pointer transition-colors"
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
                  className="min-h-[44px] px-4 border border-white/14 hover:border-[#8fc3e6] text-left text-sm text-white/85 hover:text-[#8fc3e6] flex items-center justify-between cursor-pointer transition-colors"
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
                  className="min-h-[44px] px-4 border border-[#ffb02e]/35 hover:border-[#ffb02e] text-left text-sm text-[#ffb02e] flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>Replay Particle Opening</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-white/12 flex items-center justify-between gap-3">
              {user ? (
                <>
                  <div className="text-xs text-white/75 truncate">
                    Signed in as <strong className="text-white">{userProfile?.displayName || user.displayName || 'Hero'}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      setMenuOpen(false);
                      await logOut();
                      handleNavClick('cover');
                    }}
                    className="min-h-[40px] px-3.5 border border-white/16 hover:border-[#ef4444] text-xs text-white/75 hover:text-[#ef4444] cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <span className="text-xs text-white/55">Guest telemetry active</span>
                  <button
                    type="button"
                    onClick={() => handleNavClick('auth')}
                    className="min-h-[40px] px-4 border border-[#8fc3e6] text-xs text-[#8fc3e6] hover:bg-[#8fc3e6] hover:text-[#060b14] transition-colors cursor-pointer"
                  >
                    Sign In / Sync Cloud
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto w-full border-t border-white/10 pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-white/40">
          <span>Earth-616 · Multiverse Archive</span>
          <span className="haplo-mono">Press Esc to close</span>
        </div>
      </div>
    </>
  );
};
