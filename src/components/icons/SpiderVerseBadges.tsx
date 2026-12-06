import React from 'react';

/**
 * Classic Spider-Verse: Fact Attack! Emblem Badge (Crimson, Obsidian & Bone White)
 */
export const SpiderVerseLogoBadge: React.FC<{ className?: string }> = ({ className = 'h-10' }) => {
  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <svg
        viewBox="0 0 280 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto max-w-full"
      >
        {/* Outer Crimson Badge Container with Obsidian Hairline */}
        <rect
          x="3"
          y="3"
          width="274"
          height="78"
          rx="4"
          fill="#0a0a0d"
          stroke="#dc2626"
          strokeWidth="3"
        />
        <rect
          x="7"
          y="7"
          width="266"
          height="70"
          rx="2"
          fill="none"
          stroke="#dc2626"
          strokeOpacity="0.35"
          strokeWidth="1"
        />

        {/* Left Bone-White Circular Spider Emblem */}
        <circle cx="48" cy="42" r="26" fill="#dc2626" stroke="#f2efe6" strokeWidth="2.5" />

        {/* Spider Body */}
        <ellipse cx="48" cy="43" rx="6.5" ry="10.5" fill="#050507" stroke="#f2efe6" strokeWidth="2" />
        <circle cx="48" cy="30" r="4" fill="#050507" stroke="#f2efe6" strokeWidth="1.5" />

        {/* Spider Legs */}
        <path d="M42 35 C34 33 30 36 29 41" stroke="#050507" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M41 41 C32 41 28 45 28 50" stroke="#050507" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M42 46 C34 48 31 53 32 58" stroke="#050507" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M43 51 C37 55 35 60 38 64" stroke="#050507" strokeWidth="2.8" strokeLinecap="round" fill="none" />

        <path d="M54 35 C62 33 66 36 67 41" stroke="#050507" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M55 41 C64 41 68 45 68 50" stroke="#050507" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M54 46 C62 48 65 53 64 58" stroke="#050507" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <path d="M53 51 C59 55 61 60 58 64" stroke="#050507" strokeWidth="2.8" strokeLinecap="round" fill="none" />

        {/* Text: SPIDER-VERSE */}
        <text
          x="84"
          y="37"
          fill="#f2efe6"
          fontFamily="'Bangers', sans-serif"
          fontSize="26"
          letterSpacing="0.06em"
        >
          SPIDER-VERSE
        </text>

        {/* Crimson Bar: FACT ATTACK! #01 */}
        <rect
          x="84"
          y="45"
          width="178"
          height="24"
          fill="#dc2626"
        />
        <text
          x="92"
          y="63"
          fill="#f2efe6"
          fontFamily="'Space Mono', monospace"
          fontWeight="700"
          fontSize="12.5"
          letterSpacing="0.1em"
        >
          FACT ATTACK! #01
        </text>
      </svg>
    </div>
  );
};

/**
 * Classic Spider-Sense Radar Target with Bone-White Eyes (Crimson & Obsidian)
 */
export const SpiderSenseRadarBadge: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <circle cx="80" cy="80" r="76" fill="#050507" stroke="#dc2626" strokeWidth="3" />
        <circle cx="80" cy="80" r="68" fill="none" stroke="#f2efe6" strokeOpacity="0.22" strokeWidth="1.5" />
        <circle cx="80" cy="80" r="60" fill="#dc2626" fillOpacity="0.88" stroke="#050507" strokeWidth="3" />

        {/* Web Rings & Rays */}
        <circle cx="80" cy="80" r="44" stroke="#050507" strokeWidth="2.8" fill="none" />
        <circle cx="80" cy="80" r="24" stroke="#050507" strokeWidth="2.8" fill="none" />
        <line x1="80" y1="20" x2="80" y2="140" stroke="#050507" strokeWidth="2.8" />
        <line x1="20" y1="80" x2="140" y2="80" stroke="#050507" strokeWidth="2.8" />
        <line x1="37" y1="37" x2="123" y2="123" stroke="#050507" strokeWidth="2.5" />
        <line x1="37" y1="123" x2="123" y2="37" stroke="#050507" strokeWidth="2.5" />

        {/* White Spider Mask Eyes */}
        <path
          d="M36 70 C48 64 68 70 76 80 C68 88 48 88 36 70 Z"
          fill="#f2efe6"
          stroke="#050507"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M124 70 C112 64 92 70 84 80 C92 88 112 88 124 70 Z"
          fill="#f2efe6"
          stroke="#050507"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/**
 * Classic Spidey-Bot Assistant Crest (Restyled in Crimson, Obsidian & Bone White)
 */
export const SpiderBotGuide: React.FC<{ className?: string; onClick?: () => void }> = ({ className = 'w-16 h-16', onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`relative inline-flex items-center justify-center select-none ${onClick ? 'cursor-pointer transition-transform hover:scale-105 active:scale-95' : ''} ${className}`}
      title="Spidey Bot Guide"
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <polygon
          points="60,4 73,22 95,14 95,36 115,43 104,62 116,80 96,85 93,107 73,99 60,116 47,99 27,107 24,85 4,80 16,62 5,43 25,36 25,14 47,22"
          fill="#0a0a0d"
          stroke="#dc2626"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <line x1="60" y1="42" x2="60" y2="27" stroke="#f2efe6" strokeWidth="3" strokeLinecap="round" />
        <circle cx="60" cy="25" r="4.5" fill="#ff3b2f" stroke="#f2efe6" strokeWidth="1.8" />

        <path d="M36 60 C22 56 16 68 18 84" stroke="#f2efe6" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path d="M84 60 C98 56 104 68 102 84" stroke="#f2efe6" strokeWidth="3.5" strokeLinecap="round" fill="none" />

        <circle cx="60" cy="65" r="26" fill="#dc2626" stroke="#050507" strokeWidth="4" />

        <line x1="50" y1="62" x2="70" y2="62" stroke="#050507" strokeWidth="2.8" />
        <circle cx="45" cy="62" r="9.5" fill="#f2efe6" stroke="#050507" strokeWidth="3" />
        <circle cx="75" cy="62" r="9.5" fill="#f2efe6" stroke="#050507" strokeWidth="3" />

        <circle cx="44" cy="60" r="2.6" fill="#050507" />
        <circle cx="74" cy="60" r="2.6" fill="#050507" />

        <path d="M53 75 C57 78 63 78 67 75" stroke="#050507" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
};

/**
 * Classic Spider-Man with Microphone ("LISTEN UP, TIGER!") in Crimson, Obsidian & Bone White
 */
export const SpideyWithMic: React.FC<{ className?: string; text?: string }> = ({
  className = 'w-48 h-48',
  text = '"LISTEN UP, TIGER!"'
}) => {
  return (
    <div className={`relative flex flex-col items-center justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <circle cx="80" cy="80" r="72" fill="#0a0a0d" stroke="#dc2626" strokeWidth="4" />
        <polygon
          points="80,18 96,44 126,30 120,62 148,74 126,94 136,124 106,120 90,146 72,126 44,140 44,110 16,104 34,80 18,54 48,54 54,24"
          fill="#dc2626"
          fillOpacity="0.22"
          stroke="#dc2626"
          strokeOpacity="0.65"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Torso */}
        <path
          d="M32 152 C32 118 52 108 80 108 C108 108 128 118 128 152 Z"
          fill="#dc2626"
          stroke="#050507"
          strokeWidth="4"
        />
        <path d="M32 128 C30 140 32 152 32 152 L46 152 C46 136 38 126 32 128 Z" fill="#18181b" stroke="#050507" strokeWidth="2.5" />
        <path d="M128 128 C130 140 128 152 128 152 L114 152 C114 136 122 126 128 128 Z" fill="#18181b" stroke="#050507" strokeWidth="2.5" />

        <line x1="80" y1="108" x2="80" y2="152" stroke="#050507" strokeWidth="2.2" />
        <line x1="60" y1="120" x2="100" y2="120" stroke="#050507" strokeWidth="2.2" />
        <line x1="50" y1="136" x2="110" y2="136" stroke="#050507" strokeWidth="2.2" />

        {/* Head */}
        <ellipse cx="80" cy="62" rx="34" ry="42" fill="#dc2626" stroke="#050507" strokeWidth="4" />
        <line x1="80" y1="20" x2="80" y2="104" stroke="#050507" strokeWidth="2" />
        <line x1="46" y1="62" x2="114" y2="62" stroke="#050507" strokeWidth="2" />
        <path d="M54 42 C64 52 96 52 106 42" stroke="#050507" strokeWidth="2" fill="none" />
        <path d="M50 78 C62 70 98 70 110 78" stroke="#050507" strokeWidth="2" fill="none" />
        <path d="M58 92 C68 86 92 86 102 92" stroke="#050507" strokeWidth="2" fill="none" />

        {/* Bone-White Mask Eyes */}
        <path
          d="M56 50 C64 45 74 52 74 66 C68 72 56 68 56 50 Z"
          fill="#f2efe6"
          stroke="#050507"
          strokeWidth="3.5"
        />
        <path
          d="M104 50 C96 45 86 52 86 66 C92 72 104 68 104 50 Z"
          fill="#f2efe6"
          stroke="#050507"
          strokeWidth="3.5"
        />

        {/* Hand + Microphone */}
        <rect x="42" y="86" width="14" height="26" rx="3" fill="#dc2626" stroke="#050507" strokeWidth="2.5" />
        <circle cx="49" cy="80" r="9" fill="#050507" stroke="#f2efe6" strokeWidth="1.5" />
        <circle cx="49" cy="80" r="6.5" fill="#dc2626" />
        <line x1="44" y1="80" x2="54" y2="80" stroke="#050507" strokeWidth="1.5" />
        <line x1="49" y1="75" x2="49" y2="85" stroke="#050507" strokeWidth="1.5" />
      </svg>

      {text && (
        <div className="bg-[#0a0a0d]/85 backdrop-blur-md border border-[#dc2626] px-2.5 py-0.5 -mt-5 z-10">
          <span className="font-comic text-xs text-[#f2efe6] uppercase tracking-wider">
            {text}
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * Vintage Comics Code Authority Seal Badge (Crimson, Obsidian & Bone White)
 */
export const ComicsCodeSeal: React.FC<{ className?: string }> = ({ className = 'w-9 h-11' }) => {
  return (
    <div
      className={`bg-[#0a0a0d]/90 border border-[#dc2626]/70 flex flex-col items-center justify-between p-0.5 -rotate-2 select-none ${className}`}
      title="Approved by the Comics Code Authority"
    >
      <span className="spidey-mono text-[6px] leading-tight font-bold uppercase text-[#f2efe6] tracking-tighter">
        COMICS
      </span>
      <div className="w-4 h-4 rounded-full border border-[#f2efe6]/50 flex items-center justify-center bg-[#dc2626] text-[#f2efe6]">
        <span className="text-[8px] font-black leading-none">★</span>
      </div>
      <span className="spidey-mono text-[6px] leading-tight font-bold uppercase text-[#f2efe6]/75">
        CODE
      </span>
    </div>
  );
};
