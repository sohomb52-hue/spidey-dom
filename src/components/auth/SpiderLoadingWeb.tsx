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
        <div className="absolute inset-0 rounded-full border border-dashed border-[#8fc3e6]/70 animate-spin [animation-duration:8s]" />
        <div className="absolute inset-2 rounded-full border border-[#ffb02e]/40 animate-ping [animation-duration:2.2s]" />
        <div className="w-3 h-3 rounded-full bg-[#8fc3e6]" />
      </div>
      <div className="haplo-mono text-xs text-white tracking-[0.18em]">
        {message}
      </div>
      <p className="text-xs font-light text-white/50 mt-2">
        Synchronizing continuity records and web telemetry...
      </p>
    </div>
  );
};
