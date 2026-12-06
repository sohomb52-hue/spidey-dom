/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { playSound } from '../../utils/audio';
import { ShieldAlert, ArrowRight, UserPlus, X, Play } from 'lucide-react';

interface SpiderGuestPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoToLogin: () => void;
  onGoToRegister: () => void;
  onContinueAsGuest: () => void;
}

export const SpiderGuestPromptModal: React.FC<SpiderGuestPromptModalProps> = ({
  isOpen,
  onClose,
  onGoToLogin,
  onGoToRegister,
  onContinueAsGuest
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playSound('click');
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-prompt-title"
      className="fixed inset-0 z-50 bg-[#060b14]/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#0a1729] border border-white/18 max-w-lg w-full relative overflow-hidden">
        <div className="bg-[#060b14] px-5 py-3.5 border-b border-white/12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="haplo-mono text-[10px] text-[#ffb02e]">
              IDENTITY CHECK
            </span>
            <span className="text-white/25" aria-hidden="true">/</span>
            <span className="haplo-mono text-[10px] text-white/60">
              CLOUD SYNC OPTIONAL
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="min-w-[38px] min-h-[38px] border border-white/16 hover:border-[#8fc3e6] text-white/70 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-7 text-center">
          <div className="w-12 h-12 mx-auto mb-4 border border-[#8fc3e6]/45 bg-[#060b14] flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-[#8fc3e6]" />
          </div>

          <h2 id="guest-prompt-title" className="text-2xl font-light text-white mb-2">
            Sync your Spider-Sense progress
          </h2>

          <p className="text-xs sm:text-sm font-light text-white/65 max-w-md mx-auto mb-6 leading-relaxed">
            Sign in to save your score, achievements, unlocked canon facts, and arcade telemetry to Cloud Firestore across sessions.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => {
                playSound('thwip');
                onGoToLogin();
              }}
              className="min-h-[44px] py-2.5 border border-[#8fc3e6] bg-[#8fc3e6]/12 hover:bg-[#8fc3e6] text-white hover:text-[#060b14] haplo-mono text-[10px] cursor-pointer flex items-center justify-center gap-2 transition-colors"
            >
              <span>SIGN IN</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('thwip');
                onGoToRegister();
              }}
              className="min-h-[44px] py-2.5 border border-[#ffb02e]/50 hover:border-[#ffb02e] text-[#ffb02e] haplo-mono text-[10px] cursor-pointer flex items-center justify-center gap-2 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>CREATE ACCOUNT</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              onContinueAsGuest();
            }}
            className="min-h-[38px] haplo-mono text-[10px] text-white/55 hover:text-white cursor-pointer inline-flex items-center justify-center gap-1.5 mx-auto transition-colors"
          >
            <Play className="w-3.5 h-3.5 text-[#8fc3e6]" />
            <span>CONTINUE AS GUEST</span>
          </button>
        </div>
      </div>
    </div>
  );
};
