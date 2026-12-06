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
      className="fixed inset-0 z-50 bg-[#050507]/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="spidey-glass bg-[#0a0a0d]/85 max-w-lg w-full relative overflow-hidden">
        <div className="bg-[#050507]/85 px-5 py-3.5 border-b border-[#dc2626]/25 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="spidey-mono text-[10px] text-[#ff3b2f]">
              IDENTITY CHECK
            </span>
            <span className="text-[#f2efe6]/25" aria-hidden="true">/</span>
            <span className="spidey-mono text-[10px] text-[#f2efe6]/60">
              CLOUD SYNC OPTIONAL
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="min-w-[38px] min-h-[38px] border border-[#dc2626]/35 hover:border-[#ff3b2f] text-[#f2efe6]/75 hover:text-[#ff3b2f] flex items-center justify-center cursor-pointer transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-7 text-center">
          <div className="w-12 h-12 mx-auto mb-4 border border-[#dc2626]/50 bg-[#050507]/70 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-[#ff3b2f]" />
          </div>

          <h2 id="guest-prompt-title" className="font-comic text-3xl tracking-wide text-[#f2efe6] mb-2">
            Sync your Spider-Sense progress
          </h2>

          <p className="text-xs sm:text-sm font-normal text-[#f2efe6]/70 max-w-md mx-auto mb-6 leading-relaxed">
            Sign in to save your score, achievements, unlocked canon facts, and arcade telemetry to Cloud Firestore across sessions.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => {
                playSound('thwip');
                onGoToLogin();
              }}
              className="min-h-[44px] py-2.5 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] spidey-mono text-[10px] cursor-pointer flex items-center justify-center gap-2 transition-colors"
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
              className="min-h-[44px] py-2.5 border border-[#dc2626]/50 hover:border-[#ff3b2f] text-[#ff3b2f] spidey-mono text-[10px] cursor-pointer flex items-center justify-center gap-2 transition-colors"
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
            className="min-h-[38px] spidey-mono text-[10px] text-[#f2efe6]/60 hover:text-[#f2efe6] cursor-pointer inline-flex items-center justify-center gap-1.5 mx-auto transition-colors"
          >
            <Play className="w-3.5 h-3.5 text-[#ff3b2f]" />
            <span>CONTINUE AS GUEST</span>
          </button>
        </div>
      </div>
    </div>
  );
};
