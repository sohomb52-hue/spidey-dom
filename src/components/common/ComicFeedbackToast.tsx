/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle2, AlertTriangle, X, Sparkles } from 'lucide-react';
import { playSound } from '../../utils/audio';

export interface ComicToast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface ComicFeedbackToastProps {
  toast: ComicToast | null;
  onDismiss: () => void;
}

export const ComicFeedbackToast: React.FC<ComicFeedbackToastProps> = ({
  toast,
  onDismiss
}) => {
  if (!toast) return null;

  const isSuccess = toast.type === 'success';
  const isError = toast.type === 'error';

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed bottom-16 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-[calc(100%-2rem)] pointer-events-auto"
    >
      <div
        className={`border bg-[#0a1729]/95 backdrop-blur-md p-3.5 sm:p-4 shadow-[0_20px_50px_rgba(4,7,13,0.75)] flex items-center justify-between gap-3 transition-all ${
          isSuccess
            ? 'border-[#8fc3e6]/60 text-white'
            : isError
            ? 'border-[#ef4444]/65 text-white'
            : 'border-[#ffb02e]/55 text-white'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-8 h-8 border flex items-center justify-center flex-shrink-0 ${
              isSuccess
                ? 'border-[#8fc3e6]/50 bg-[#8fc3e6]/15 text-[#8fc3e6]'
                : isError
                ? 'border-[#ef4444]/50 bg-[#ef4444]/15 text-[#ef4444]'
                : 'border-[#ffb02e]/50 bg-[#ffb02e]/15 text-[#ffb02e]'
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : isError ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
          </div>

          <div className="min-w-0">
            <span className="text-xs sm:text-sm font-medium tracking-tight block leading-tight text-white truncate">
              {toast.title}
            </span>
            {toast.message && (
              <span className="text-xs text-white/70 block leading-snug mt-0.5 truncate">
                {toast.message}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playSound('click');
            onDismiss();
          }}
          className="min-w-[34px] min-h-[34px] flex items-center justify-center border border-white/14 hover:border-[#8fc3e6] text-white/70 hover:text-[#8fc3e6] transition-colors cursor-pointer flex-shrink-0"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
