/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { playSound } from '../utils/audio';

interface ComicStartTransitionProps {
  onComplete: () => void;
  gameTitle?: string;
}

export const ComicStartTransition: React.FC<ComicStartTransitionProps> = ({
  onComplete,
  gameTitle = 'TRIVIA CHALLENGE'
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onComplete();
      return;
    }

    playSound('thwip');
    const t1 = setTimeout(() => {
      setStep(2);
      playSound('spider-sense');
    }, 200);
    const t2 = setTimeout(() => {
      setStep(3);
      playSound('bam');
    }, 420);
    const t3 = setTimeout(() => {
      onComplete();
    }, 640);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 bg-[#050507]/88 backdrop-blur-md flex items-center justify-center p-6"
    >
      <div className="spidey-glass max-w-md w-full p-7 space-y-5 bg-[#0a0a0e]/85">
        <div className="flex items-center justify-between spidey-mono text-[10px] uppercase tracking-[0.18em] text-[#ff3b2f]">
          <span>Multiverse Handshake</span>
          <span>0{step} / 03</span>
        </div>

        <h3 className="font-comic text-3xl sm:text-4xl tracking-wider text-[#f2efe6]">
          {gameTitle}
        </h3>

        <div className="w-full h-1 bg-[#f2efe6]/12 overflow-hidden">
          <div
            className="h-full transition-all duration-200"
            style={{
              width: step === 1 ? '35%' : step === 2 ? '72%' : '100%',
              background: 'linear-gradient(90deg, #991b1b 0%, #ff3b2f 75%, #f2efe6 100%)'
            }}
          />
        </div>

        <p className="spidey-mono text-xs text-[#f2efe6]/65">
          {step === 1 && 'Locking web frequency…'}
          {step === 2 && 'Calibrating Spider-Sense telemetry…'}
          {step === 3 && 'Entering active sector.'}
        </p>
      </div>
    </div>
  );
};
