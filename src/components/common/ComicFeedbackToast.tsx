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
        className={`spidey-glass bg-[#0a0a0e]/90 p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-all ${
          isSuccess
            ? 'border-[#f2efe6]/45 text-[#f2efe6]'
            : isError
            ? 'border-[#ff3b2f] text-[#f2efe6]'
            : 'border-[#dc2626]/65 text-[#f2efe6]'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-8 h-8 border flex items-center justify-center flex-shrink-0 ${
              isSuccess
                ? 'border-[#f2efe6]/45 bg-[#f2efe6]/10 text-[#f2efe6]'
                : isError
                ? 'border-[#ff3b2f] bg-[#dc2626]/20 text-[#ff3b2f]'
                : 'border-[#dc2626]/55 bg-[#dc2626]/15 text-[#ff3b2f]'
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
            <span className="text-xs sm:text-sm font-medium tracking-tight block leading-tight text-[#f2efe6] truncate">
              {toast.title}
            </span>
            {toast.message && (
              <span className="text-xs text-[#f2efe6]/70 block leading-snug mt-0.5 truncate">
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
          className="min-w-[34px] min-h-[34px] flex items-center justify-center border border-[#dc2626]/35 hover:border-[#ff3b2f] text-[#f2efe6]/70 hover:text-[#ff3b2f] transition-colors cursor-pointer flex-shrink-0"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
