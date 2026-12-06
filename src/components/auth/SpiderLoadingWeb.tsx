/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export const SpiderLoadingWeb: React.FC<{ message?: string }> = ({
  message = 'CONNECTING TO THE SPIDER-VERSE...'
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-10 text-center min-h-[280px]">
      <div className="relative w-16 h-16 mb-5 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-dashed border-[#ff3b2f]/80 animate-spin [animation-duration:8s]" />
        <div className="absolute inset-2 rounded-full border border-[#dc2626]/50 animate-ping [animation-duration:2.2s]" />
        <div className="w-3 h-3 rounded-full bg-[#ff3b2f]" />
      </div>
      <div className="spidey-mono text-xs text-[#f2efe6] tracking-[0.18em]">
        {message}
      </div>
      <p className="text-xs font-normal text-[#f2efe6]/55 mt-2">
        Synchronizing continuity records and web telemetry...
      </p>
    </div>
  );
};
