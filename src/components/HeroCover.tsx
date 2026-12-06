import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowDown,
  Play,
  Trophy,
  MessageCircle,
  Minus,
  Plus,
  CheckCircle2,
  AlertCircle,
  Crosshair,
  Zap,
  ShieldCheck,
  BookOpen,
  Gamepad2,
  Menu,
  X
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { LikeButton } from './common/LikeButton';
import { GameMode, WebPageId } from '../types';
import {
  GAME_THUMB_WEB_THROWER,
  GAME_THUMB_SPIDER_ID,
  GAME_THUMB_FACT_ATTACK
} from '../data/spiderArtAssets';

interface HeroCoverProps {
  onStartAdventure: (e: React.MouseEvent) => void;
  onNavigatePage?: (page: WebPageId) => void;
  onSelectTriviaMode?: (mode: GameMode) => void;
  onOpenIntro?: () => void;
  onOpenScorecard?: () => void;
  onOpenSpideyChat?: () => void;
  score?: number;
  streak?: number;
  triviaCleared?: number;
  isAuthenticated?: boolean;
  onOpenAuth?: () => void;
}

type BuilderModeId = 'web_swing' | 'spider_sense_reaction' | 'web_thrower' | 'trivia';

interface BuilderModeOption {
  id: BuilderModeId;
  label: string;
  shortTag: string;
  baseReflexMs: number;
  description: string;
}

const BUILDER_MODES: BuilderModeOption[] = [
  {
    id: 'web_swing',
    label: 'Web Swing',
    shortTag: 'PHYSICS RUN',
    baseReflexMs: 240,
    description: 'Grapple anchor points across Queens rooftops with adaptive wind and obstacle speed.'
  },
  {
    id: 'spider_sense_reaction',
    label: 'Spider-Sense',
    shortTag: 'REFLEX DUEL',
    baseReflexMs: 195,
    description: 'Evade incoming hazards in fractions of a second as the AI Game Master tunes your window.'
  },
  {
    id: 'web_thrower',
    label: 'Web Thrower 3D',
    shortTag: '3D TARGET',
    baseReflexMs: 260,
    description: 'Lock crosshairs on Sinister Six threats weaving through high-altitude Manhattan corridors.'
  },
  {
    id: 'trivia',
    label: 'Fact Attack',
    shortTag: 'CANON BLITZ',
    baseReflexMs: 320,
    description: 'Separate verified Marvel Comics history from Mysterio fabrications under streak multipliers.'
  }
];

const TICKER_ITEMS = [
  'EASY SWINGS CRISP',
  'SUB-250MS REFLEXES',
  'NO MYSTERIO HOAXES',
  'TRUST YOUR SPIDER-SENSE',
  'BEAT YOUR PERSONAL BEST',
  'SHOW UP QUEENS'
];

interface FeatureTab {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  noteFrom: string;
  note: string;
  page: WebPageId;
  ctaLabel: string;
  stats: { label: string; value: number }[];
}

const HUD_FEATURES: FeatureTab[] = [
  {
    id: 'telemetry',
    num: '01',
    title: 'Live AI Game Master',
    subtitle: 'Continuous skill calibration across reaction, movement, and consistency',
    noteFrom: 'SPIDEY BOT // EARTH-616',
    note: 'Your reaction window dropped to 212ms on Sector 2. I tightened anchor spacing by 8%—keep your swing arc low over Midtown.',
    page: 'web_swing',
    ctaLabel: 'Launch Web Swing',
    stats: [
      { label: 'Reaction Skill', value: 84 },
      { label: 'Movement Precision', value: 76 },
      { label: 'Combo Consistency', value: 91 }
    ]
  },
  {
    id: 'rooftop3d',
    num: '02',
    title: 'Web Thrower 3D Arena',
    subtitle: 'Full-screen depth targeting against hovering Goblin gliders',
    noteFrom: 'SPIDEY BOT // TACTICAL HUD',
    note: 'Crosshair drift is minimal today. Lead flying targets by half a fuselage and bank consecutive direct hits for x5 score multipliers.',
    page: 'web_thrower',
    ctaLabel: 'Launch Web Thrower 3D',
    stats: [
      { label: 'Target Lock Speed', value: 88 },
      { label: 'Web Fluid Efficiency', value: 79 },
      { label: 'Boss Damage Rate', value: 85 }
    ]
  },
  {
    id: 'archives',
    num: '03',
    title: 'Canon Case Files',
    subtitle: '50+ verified Spider-Man lore records unlocked as you clear challenges',
    noteFrom: 'PETER PARKER // ARCHIVIST',
    note: 'Every trivia miss reveals the real issue citation—from Amazing Fantasy #15 to Spider-Verse 2099—so your next streak stays unbroken.',
    page: 'canon',
    ctaLabel: 'Open Canon Archives',
    stats: [
      { label: 'Earth-616 Accuracy', value: 92 },
      { label: 'Variant Recognition', value: 74 },
      { label: 'Quote Recall', value: 86 }
    ]
  },
  {
    id: 'badges',
    num: '04',
    title: 'Badges & Multiverse Ranks',
    subtitle: 'Permanent trophy vault and player dossier synced across sessions',
    noteFrom: 'MIGUEL O’HARA // HQ 2099',
    note: 'Maintain a five-answer streak without taking a hit to unlock the Golden Spider-Sense emblem on your permanent multiverse dossier.',
    page: 'vault',
    ctaLabel: 'Open Badges Vault',
    stats: [
      { label: 'Vault Completion', value: 78 },
      { label: 'Streak Discipline', value: 94 },
      { label: 'Multiverse Standing', value: 89 }
    ]
  }
];

interface StagePreview {
  stage: string;
  name: string;
  mode: string;
  intensity: string;
  page: WebPageId;
  duration: string;
}

const STAGE_SCHEDULE: StagePreview[] = [
  { stage: 'STG 01', name: 'Queens Rooftop Warmup', mode: 'Web Swing', intensity: 'Calibrated', page: 'web_swing', duration: '90s run' },
  { stage: 'STG 02', name: 'Times Square Crossfire', mode: 'Spider-Sense', intensity: 'Sub-220ms', page: 'spider_sense_reaction', duration: '8 hazards' },
  { stage: 'STG 03', name: 'Oscorp Tower Defense', mode: 'Web Thrower 3D', intensity: 'Escalating', page: 'web_thrower', duration: '60s blitz' },
  { stage: 'STG 04', name: 'Daily Bugle Fact Check', mode: 'Fact Attack', intensity: 'x5 Multiplier', page: 'trivia', duration: '10 panels' }
];

export const HeroCover: React.FC<HeroCoverProps> = ({
  onStartAdventure,
  onNavigatePage,
  onSelectTriviaMode,
  onOpenIntro,
  onOpenScorecard,
  onOpenSpideyChat,
  score = 1200,
  streak = 3,
  triviaCleared = 4,
  isAuthenticated = false,
  onOpenAuth
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  // Interactive cursor lens refs (60fps GPU transform, disabled on touch or reduced-motion)
  const containerRef = useRef<HTMLDivElement | null>(null);
  const heroVisualRef = useRef<HTMLDivElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);
  const [lensEnabled, setLensEnabled] = useState(false);

  // Live Hero Telemetry (single throttled rAF loop paused when offscreen or reduced-motion)
  const [telemetry, setTelemetry] = useState({
    pace: 94.2,
    senseBpm: 164,
    reflexMs: 214,
    altitude: 142
  });
  const heroVisibleRef = useRef(true);

  // Procedural Gauntlet Builder state
  const [selectedMode, setSelectedMode] = useState<BuilderModeId>('web_swing');
  const [stagesCount, setStagesCount] = useState<number>(5);
  const [skillDial, setSkillDial] = useState<number>(6);
  const [targetSpeed, setTargetSpeed] = useState<number>(92);
  const [activeBarIndex, setActiveBarIndex] = useState<number>(3);

  // Daily Bugle Dispatch Form state
  const [dispatchEmail, setDispatchEmail] = useState('');
  const [dispatchError, setDispatchError] = useState<string | null>(null);
  const [dispatchSuccess, setDispatchSuccess] = useState<string | null>(null);

  // HUD Preview interactive state
  const [activeFeatureId, setActiveFeatureId] = useState<string>('telemetry');
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);

  // Check pointer capabilities & reduced motion cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!coarse && !reduced) {
      setLensEnabled(true);
    }
  }, []);

  // Single rAF loop for invert cursor lens + subtle parallax on Spider-Man riso hero + telemetry readout
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let targetX = -200;
    let targetY = -200;
    let curX = -200;
    let curY = -200;
    let visible = false;
    let lastTelemetryTick = 0;

    // Observe hero viewport visibility to avoid animating off-screen
    const observer = new IntersectionObserver(
      (entries) => {
        heroVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    if (heroVisualRef.current) {
      observer.observe(heroVisualRef.current);
    }

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || reduced) return;
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
    };

    const handleLeave = () => {
      visible = false;
    };

    const el = containerRef.current;
    if (el && !reduced) {
      el.addEventListener('pointermove', handleMove, { passive: true });
      el.addEventListener('pointerleave', handleLeave, { passive: true });
    }

    const tick = (now: number) => {
      if (!document.hidden && heroVisibleRef.current && !reduced) {
        // Update telemetry every ~850ms for calm readable HUD numbers
        if (now - lastTelemetryTick > 850) {
          lastTelemetryTick = now;
          const wave = Math.sin(now * 0.0018);
          const wave2 = Math.cos(now * 0.0023);
          setTelemetry({
            pace: Number((94.2 + wave * 3.4).toFixed(1)),
            senseBpm: Math.round(164 + wave2 * 6),
            reflexMs: Math.round(214 - wave * 11),
            altitude: Math.round(142 + wave2 * 9)
          });
        }
      }

      if (lensRef.current && lensEnabled && !reduced) {
        curX += (targetX - curX) * 0.22;
        curY += (targetY - curY) * 0.22;
        lensRef.current.style.opacity = visible ? '1' : '0';
        lensRef.current.style.transform = `translate3d(${curX - 52}px, ${curY - 52}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    if (!reduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      if (el) {
        el.removeEventListener('pointermove', handleMove);
        el.removeEventListener('pointerleave', handleLeave);
      }
    };
  }, [lensEnabled]);

  // Procedural Gauntlet Calculation
  const activeModeObj = useMemo(
    () => BUILDER_MODES.find((m) => m.id === selectedMode) ?? BUILDER_MODES[0],
    [selectedMode]
  );

  const stageBars = useMemo(() => {
    return Array.from({ length: stagesCount }, (_, idx) => {
      const ratio = (idx + 1) / stagesCount;
      const isBoss = idx === stagesCount - 1;
      const rawIntensity = Math.min(
        100,
        Math.round(32 + skillDial * 4.4 + (targetSpeed - 60) * 0.35 + ratio * 24 + (isBoss ? 12 : 0))
      );
      const reflexWindow = Math.max(
        135,
        Math.round(activeModeObj.baseReflexMs + (6 - skillDial) * 18 - ratio * 42)
      );
      const stageXp = Math.round((150 + skillDial * 45 + targetSpeed * 1.8) * (isBoss ? 1.5 : 1 + ratio * 0.3));

      return {
        index: idx,
        label: `S${idx + 1}`,
        phase: idx === 0 ? 'Warmup' : isBoss ? 'Boss Climax' : 'Adaptive Build',
        intensity: rawIntensity,
        reflexWindow,
        stageXp,
        isBoss
      };
    });
  }, [stagesCount, skillDial, targetSpeed, activeModeObj]);

  const totalProjectedXp = useMemo(
    () => stageBars.reduce((acc, s) => acc + s.stageXp, 0),
    [stageBars]
  );

  const skillBandLabel = useMemo(() => {
    if (skillDial <= 3) return 'Rookie Patrol';
    if (skillDial <= 6) return 'Queens Veteran';
    if (skillDial <= 8) return 'Multiverse Ace';
    return 'Omega Spider';
  }, [skillDial]);

  const clampedActiveBar = stageBars[Math.min(activeBarIndex, stageBars.length - 1)] ?? stageBars[0];

  const handleLaunchCustomGauntlet = () => {
    playSound('thwip');
    if (selectedMode === 'trivia' && onSelectTriviaMode) {
      onSelectTriviaMode('tf');
      return;
    }
    if (onNavigatePage) {
      onNavigatePage(selectedMode);
    }
  };

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleDispatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(dispatchEmail)) {
      playSound('wrong');
      setDispatchSuccess(null);
      setDispatchError('That email does not look right. Drop a real address for the Daily Bugle dispatch.');
      return;
    }
    playSound('correct');
    setDispatchError(null);
    setDispatchSuccess(
      `Cleared for Earth-616. Your ${stagesCount}-stage ${activeModeObj.label} briefing is armed for ${dispatchEmail.trim()}.`
    );
    setDispatchEmail('');
  };

  const activeFeature = HUD_FEATURES.find((f) => f.id === activeFeatureId) ?? HUD_FEATURES[0];
  const activeStage = STAGE_SCHEDULE[activeStageIdx] ?? STAGE_SCHEDULE[0];

  const goPage = (page: WebPageId) => {
    playSound('thwip');
    if (onNavigatePage) {
      onNavigatePage(page);
    }
  };

  return (
    <div ref={containerRef} className="gallop-landing relative w-full overflow-x-clip bg-[#070707] text-[#F2EFE6]">
      {/* Invert Cursor Lens (Desktop fine pointer only, 60fps transform-only) */}
      {lensEnabled && (
        <div
          ref={lensRef}
          aria-hidden="true"
          className="fixed top-0 left-0 w-[104px] h-[104px] rounded-full pointer-events-none z-50 border border-[#FF3B2F]/70 opacity-0 transition-opacity duration-150"
          style={{
            backdropFilter: 'invert(1) contrast(1.06)',
            WebkitBackdropFilter: 'invert(1) contrast(1.06)',
            willChange: 'transform, opacity'
          }}
        />
      )}

      {/* Clean 3-Zone Editorial Top Bar (Replaces Classic Comic Masthead & HUD on Home Landing) */}
      <header className="sticky top-0 z-40 border-b border-[#F2EFE6]/15 bg-[#070707]/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="gallop-display text-base sm:text-lg font-black uppercase tracking-tight text-[#F2EFE6] hover:text-[#FF3B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            SPIDER-VERSE
          </button>

          <nav
            aria-label="Landing Navigation"
            className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-[#F2EFE6]/78"
          >
            <button
              type="button"
              onClick={() => goPage('arcade')}
              className="hover:text-[#FF3B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Arcade
            </button>
            <button
              type="button"
              onClick={() => goPage('canon')}
              className="hover:text-[#FF3B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Canon
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('thwip');
                if (onSelectTriviaMode) onSelectTriviaMode('tf');
                else goPage('trivia');
              }}
              className="hover:text-[#FF3B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Trivia
            </button>
            <button
              type="button"
              onClick={() => goPage('vault')}
              className="hover:text-[#FF3B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Badges
            </button>
            {onOpenSpideyChat && (
              <button
                type="button"
                onClick={() => {
                  playSound('thwip');
                  onOpenSpideyChat();
                }}
                className="hover:text-[#FF3B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ask Spidey
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                playSound('thwip');
                if (onOpenAuth) onOpenAuth();
                else goPage(isAuthenticated ? 'profile' : 'auth');
              }}
              className="min-h-[40px] px-4 py-2 bg-[#FF3B2F] hover:bg-[#dc2626] text-[#070707] hover:text-[#F2EFE6] text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAuthenticated ? 'Hero Dossier' : 'Sign In'}
            </button>

            <button
              type="button"
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden min-w-[44px] min-h-[44px] border border-[#F2EFE6]/25 flex items-center justify-center text-[#F2EFE6] cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#F2EFE6]/15 bg-[#0e0e12] px-4 py-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                goPage('arcade');
              }}
              className="min-h-[44px] px-3 border border-[#F2EFE6]/15 text-left text-xs font-bold uppercase tracking-wider text-[#F2EFE6] cursor-pointer"
            >
              Arcade (8 Games)
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                goPage('canon');
              }}
              className="min-h-[44px] px-3 border border-[#F2EFE6]/15 text-left text-xs font-bold uppercase tracking-wider text-[#F2EFE6] cursor-pointer"
            >
              Canon Archives
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                if (onSelectTriviaMode) onSelectTriviaMode('tf');
                else goPage('trivia');
              }}
              className="min-h-[44px] px-3 border border-[#F2EFE6]/15 text-left text-xs font-bold uppercase tracking-wider text-[#F2EFE6] cursor-pointer"
            >
              Fact Attack
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                goPage('vault');
              }}
              className="min-h-[44px] px-3 border border-[#F2EFE6]/15 text-left text-xs font-bold uppercase tracking-wider text-[#F2EFE6] cursor-pointer"
            >
              Badges Vault
            </button>
            {onOpenSpideyChat && (
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  playSound('thwip');
                  onOpenSpideyChat();
                }}
                className="col-span-2 min-h-[44px] px-3 border border-[#FF3B2F]/50 text-left text-xs font-bold uppercase tracking-wider text-[#FF3B2F] cursor-pointer"
              >
                Ask Spidey AI Assistant
              </button>
            )}
          </div>
        )}
      </header>

      {/* =========================================================================
          SECTION 1: RED RISO SPIDER-MAN HERO + GIANT OUTLINED WORDMARK + TELEMETRY HUD
         ========================================================================= */}
      <section
        aria-label="Spider-Verse Hero"
        className="relative border-b border-[#F2EFE6]/15 pt-8 sm:pt-12 pb-12 sm:pb-16"
      >
        {/* Subtle Red Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[520px] h-[520px] rounded-full opacity-25 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(255,59,47,0.55) 0%, rgba(184,18,29,0.18) 45%, transparent 72%)'
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          {/* Top Utility Ribbon (Preserving Intro & Issue Scorecard triggers cleanly without clutter) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[#F2EFE6]/15">
            <p className="gallop-mono text-[11px] sm:text-xs tracking-[0.14em] uppercase text-[#F2EFE6]/75">
              Earth-616 Multiverse Network · Adaptive AI Arcade · Living Comic Issue
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {onOpenIntro && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    onOpenIntro();
                  }}
                  className="min-h-[40px] px-3.5 py-2 border border-[#F2EFE6]/25 hover:border-[#FF3B2F] text-[#F2EFE6] hover:text-[#FF3B2F] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Cinematic Intro
                </button>
              )}
              {onOpenScorecard && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    onOpenScorecard();
                  }}
                  className="min-h-[40px] px-3.5 py-2 border border-[#FF3B2F]/60 bg-[#FF3B2F]/10 hover:bg-[#FF3B2F] text-[#F2EFE6] hover:text-[#070707] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  Issue Scorecard
                </button>
              )}
            </div>
          </div>

          {/* Giant Stacked Riso Wordmark */}
          <div className="mb-8 sm:mb-10">
            <h1 className="gallop-display font-black uppercase tracking-[-0.04em] leading-[0.88] text-[clamp(2.65rem,8.4vw,6.8rem)] text-balance select-none">
              <span className="block text-[#F2EFE6]">SPIDER-VERSE:</span>
              <span className="block gallop-wordmark-outline">FACT ATTACK.</span>
            </h1>
          </div>

          {/* Main Asymmetric Grid: Editorial Copy Left + Spider-Man Riso Print & Telemetry HUD Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Copy & Action Block */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="gallop-display text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-[#F2EFE6] leading-[1.1] text-balance">
                  Train your Spider-Sense.
                  <br />
                  <span className="text-[#FF3B2F]">Master the multiverse canon.</span>
                </p>

                <p className="text-base sm:text-lg text-[#F2EFE6]/78 leading-relaxed max-w-xl">
                  Eight playable comic games—from 3D rooftop web-throwing and sub-250ms Spider-Sense reflex duels to verified Earth-616 canon archives—calibrated live to your skill by an AI Game Master.
                </p>

                {/* Primary & Secondary Action Buttons */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      playSound('thwip');
                      onStartAdventure(e);
                    }}
                    className="min-h-[48px] px-7 py-3.5 bg-[#FF3B2F] hover:bg-[#dc2626] text-[#070707] hover:text-[#F2EFE6] font-black text-sm sm:text-base uppercase tracking-wider flex items-center gap-2.5 border border-[#FF3B2F] transition-colors cursor-pointer"
                  >
                    Start Playing
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <a
                    href="#gauntlet-builder"
                    onClick={() => playSound('click')}
                    className="min-h-[48px] px-6 py-3.5 border border-[#F2EFE6]/30 hover:border-[#FF3B2F] text-[#F2EFE6] font-bold text-sm sm:text-base uppercase tracking-wider flex items-center gap-2 transition-colors"
                  >
                    Build Your Gauntlet
                    <ArrowDown className="w-4 h-4 text-[#FF3B2F]" />
                  </a>

                  {onOpenSpideyChat && (
                    <button
                      type="button"
                      onClick={() => {
                        playSound('thwip');
                        onOpenSpideyChat();
                      }}
                      className="min-h-[48px] px-5 py-3.5 border border-[#F2EFE6]/20 hover:border-[#F2EFE6] text-[#F2EFE6]/85 hover:text-[#F2EFE6] font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 text-[#FF3B2F]" />
                      Ask Spidey AI
                    </button>
                  )}
                </div>
              </div>

              {/* Hero Key Metrics & Live Like Counter */}
              <div className="pt-6 border-t border-[#F2EFE6]/15 space-y-5">
                <div className="grid grid-cols-3 gap-4 sm:gap-6">
                  <div>
                    <div className="gallop-mono text-2xl sm:text-3xl font-bold text-[#FF3B2F]">8</div>
                    <div className="text-xs sm:text-sm text-[#F2EFE6]/70 mt-1">
                      Playable Arcade &amp; Trivia Engines
                    </div>
                  </div>
                  <div>
                    <div className="gallop-mono text-2xl sm:text-3xl font-bold text-[#F2EFE6]">50+</div>
                    <div className="text-xs sm:text-sm text-[#F2EFE6]/70 mt-1">
                      Verified Comic Canon Files
                    </div>
                  </div>
                  <div>
                    <div className="gallop-mono text-2xl sm:text-3xl font-bold text-[#F2EFE6]">AI</div>
                    <div className="text-xs sm:text-sm text-[#F2EFE6]/70 mt-1">
                      Adaptive Game Master Loop
                    </div>
                  </div>
                </div>

                {/* Preserved User Dossier Telemetry + Skyline Like Action */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F2EFE6]/10">
                  <div className="gallop-mono text-xs text-[#F2EFE6]/65 flex flex-wrap gap-x-4 gap-y-1">
                    <span>DOSSIER PTS: <strong className="text-[#F2EFE6]">{score.toLocaleString()}</strong></span>
                    <span>STREAK: <strong className="text-[#FF3B2F]">{streak}x</strong></span>
                    <span>PANELS CLEARED: <strong className="text-[#F2EFE6]">{triviaCleared}/50</strong></span>
                  </div>
                  <div>
                    <LikeButton id="hero-skyline" initialLikes={1962} label="LIKE ISSUE #01" compact />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Visual: Red Halftone Spider-Man Riso Print + Live Telemetry HUD */}
            <div ref={heroVisualRef} className="lg:col-span-6 flex flex-col">
              <div className="relative flex-1 min-h-[430px] sm:min-h-[500px] border border-[#F2EFE6]/20 bg-[#120406] overflow-hidden flex flex-col justify-between">
                {/* User-Provided Spider-Man Action Photo with Risograph Red Treatment */}
                <img
                  src="/assets/aistudio/images_0b06139e.jpg"
                  alt="Spider-Man crouched in an action pose shooting a web against a deep red backdrop"
                  className="absolute inset-0 w-full h-full object-cover object-top spidey-riso-photo"
                />

                {/* Crimson Risograph Screen & Halftone Ben-Day Dot Grain */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(7,7,7,0.32) 0%, rgba(220,38,38,0.18) 45%, rgba(7,7,7,0.92) 100%)'
                  }}
                />
                <div aria-hidden="true" className="spidey-riso-halftone absolute inset-0 pointer-events-none opacity-65" />

                {/* Print Registration Crosshairs & Frame Specs */}
                <div className="relative z-10 flex items-center justify-between px-4 py-3 border-b border-[#F2EFE6]/15 bg-[#070707]/60 backdrop-blur-xs">
                  <span className="gallop-mono text-[11px] uppercase tracking-[0.16em] text-[#FF3B2F]">
                    + FIG. 616 // RISO PLATE 01
                  </span>
                  <span className="gallop-mono text-[11px] uppercase tracking-[0.14em] text-[#F2EFE6]/80">
                    WEB-SHOOTER PRESSURE: 300 PSI
                  </span>
                </div>

                {/* Live Telemetry HUD Overlay at Bottom of Print */}
                <div className="relative z-10 m-3 sm:m-5 border border-[#F2EFE6]/25 bg-[#070707]/90 backdrop-blur-sm p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2EFE6]/15 pb-2.5">
                    <span className="gallop-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF3B2F]">
                      LIVE · QUEENS ROOFTOP RUN
                    </span>
                    <span className="gallop-mono text-[11px] text-[#F2EFE6]/70 uppercase">
                      SUBJECT: PARKER-616
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#F2EFE6]/55">Swing Pace</div>
                      <div className="gallop-mono text-lg sm:text-xl font-bold text-[#F2EFE6]">
                        {telemetry.pace} <span className="text-xs font-normal text-[#F2EFE6]/60">km/h</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#F2EFE6]/55">Spider-Sense</div>
                      <div className="gallop-mono text-lg sm:text-xl font-bold text-[#FF3B2F]">
                        {telemetry.senseBpm} <span className="text-xs font-normal text-[#FF3B2F]/75">bpm</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#F2EFE6]/55">Reflex Window</div>
                      <div className="gallop-mono text-lg sm:text-xl font-bold text-[#F2EFE6]">
                        {telemetry.reflexMs} <span className="text-xs font-normal text-[#F2EFE6]/60">ms</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#F2EFE6]/55">Altitude</div>
                      <div className="gallop-mono text-lg sm:text-xl font-bold text-[#F2EFE6]">
                        {telemetry.altitude} <span className="text-xs font-normal text-[#F2EFE6]/60">m</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE6]/10 text-[11px] gallop-mono text-[#F2EFE6]/70">
                    <span>REFLEX GRADE: UNMATCHED</span>
                    <button
                      type="button"
                      onClick={() => goPage('web_swing')}
                      className="text-[#FF3B2F] hover:text-[#F2EFE6] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      ENTER ROOFTOP RUN →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: PRINCIPLES MARQUEE / TICKER STRIP
         ========================================================================= */}
      <div
        aria-label="Spider-Verse Training Principles"
        className="gallop-marquee-wrap border-b border-[#F2EFE6]/15 bg-[#0e0e12] py-4 overflow-hidden select-none"
      >
        <div className="gallop-marquee-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="gallop-display text-sm sm:text-base font-black uppercase tracking-[0.12em] text-[#F2EFE6] flex items-center whitespace-nowrap"
            >
              <span className="px-5 sm:px-7">{item}</span>
              <span className="text-[#FF3B2F] font-mono" aria-hidden="true">
                ///
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* =========================================================================
          SECTION 3: PROCEDURAL GAUNTLET BUILDER (ADAPTED FROM PLAN BUILDER)
         ========================================================================= */}
      <section
        id="gauntlet-builder"
        aria-labelledby="builder-heading"
        className="border-b border-[#F2EFE6]/15 py-14 sm:py-20 bg-[#070707]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#F2EFE6]/15 mb-10">
            <div>
              <p className="gallop-mono text-xs uppercase tracking-[0.16em] text-[#FF3B2F] mb-2">
                01 // PROCEDURAL GAUNTLET BUILDER
              </p>
              <h2
                id="builder-heading"
                className="gallop-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-[#F2EFE6] text-balance"
              >
                Tune your run before you swing.
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#F2EFE6]/72 max-w-md">
              Dial in your preferred arcade mode, stage depth, and AI calibration level. Every stage adjusts reaction windows and target speed in real time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Left Column: 4 Interactive Configuration Dials */}
            <div className="lg:col-span-5 space-y-7 border border-[#F2EFE6]/15 bg-[#0e0e12] p-5 sm:p-7">
              {/* Dial 1: Target Mode */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="gallop-mono text-xs uppercase tracking-wider text-[#F2EFE6]/75">
                    01 · Target Mode
                  </span>
                  <span className="gallop-mono text-xs text-[#FF3B2F] uppercase">
                    {activeModeObj.shortTag}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {BUILDER_MODES.map((mode) => {
                    const active = selectedMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setSelectedMode(mode.id);
                        }}
                        className={`min-h-[44px] px-3 py-2.5 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FF3B2F] text-[#070707] border-[#FF3B2F] font-black'
                            : 'bg-[#070707] text-[#F2EFE6] border-[#F2EFE6]/20 hover:border-[#FF3B2F]/70 font-bold'
                        }`}
                      >
                        <span className="gallop-display text-xs sm:text-sm uppercase block leading-tight">
                          {mode.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-[#F2EFE6]/65 mt-2.5 leading-relaxed">
                  {activeModeObj.description}
                </p>
              </div>

              {/* Dial 2: Stages Count */}
              <div className="pt-5 border-t border-[#F2EFE6]/15">
                <div className="flex items-center justify-between mb-2">
                  <span className="gallop-mono text-xs uppercase tracking-wider text-[#F2EFE6]/75">
                    02 · Gauntlet Stages
                  </span>
                  <span className="gallop-mono text-sm font-bold text-[#F2EFE6]">
                    {stagesCount} Stages
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease stages"
                    onClick={() => {
                      playSound('click');
                      setStagesCount((s) => Math.max(3, s - 1));
                    }}
                    className="min-w-[44px] min-h-[44px] border border-[#F2EFE6]/25 hover:border-[#FF3B2F] flex items-center justify-center text-[#F2EFE6] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="flex-1 grid grid-cols-4 gap-1.5" aria-hidden="true">
                    {[3, 4, 5, 6].map((val) => (
                      <div
                        key={val}
                        className={`h-2 ${
                          val <= stagesCount ? 'bg-[#FF3B2F]' : 'bg-[#F2EFE6]/15'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-label="Increase stages"
                    onClick={() => {
                      playSound('click');
                      setStagesCount((s) => Math.min(6, s + 1));
                    }}
                    className="min-w-[44px] min-h-[44px] border border-[#F2EFE6]/25 hover:border-[#FF3B2F] flex items-center justify-center text-[#F2EFE6] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Dial 3: Skill Calibration Slider */}
              <div className="pt-5 border-t border-[#F2EFE6]/15">
                <div className="flex items-center justify-between mb-3">
                  <label htmlFor="skill-dial" className="gallop-mono text-xs uppercase tracking-wider text-[#F2EFE6]/75">
                    03 · AI Skill Calibration
                  </label>
                  <span className="gallop-mono text-xs font-bold text-[#FF3B2F]">
                    LVL {skillDial} · {skillBandLabel}
                  </span>
                </div>
                <input
                  id="skill-dial"
                  type="range"
                  min={1}
                  max={10}
                  value={skillDial}
                  onChange={(e) => setSkillDial(Number(e.target.value))}
                  className="gallop-range"
                />
                <div className="flex justify-between gallop-mono text-[10px] text-[#F2EFE6]/45 mt-2">
                  <span>1 · ROOKIE</span>
                  <span>5 · BALANCED</span>
                  <span>10 · OMEGA</span>
                </div>
              </div>

              {/* Dial 4: Target Swing Speed Slider */}
              <div className="pt-5 border-t border-[#F2EFE6]/15">
                <div className="flex items-center justify-between mb-3">
                  <label htmlFor="speed-dial" className="gallop-mono text-xs uppercase tracking-wider text-[#F2EFE6]/75">
                    04 · Target Velocity
                  </label>
                  <span className="gallop-mono text-sm font-bold text-[#F2EFE6]">
                    {targetSpeed} km/h
                  </span>
                </div>
                <input
                  id="speed-dial"
                  type="range"
                  min={60}
                  max={120}
                  step={2}
                  value={targetSpeed}
                  onChange={(e) => setTargetSpeed(Number(e.target.value))}
                  className="gallop-range"
                />
                <div className="flex justify-between gallop-mono text-[10px] text-[#F2EFE6]/45 mt-2">
                  <span>60 KM/H CRUISE</span>
                  <span>90 KM/H PATROL</span>
                  <span>120 KM/H BLITZ</span>
                </div>
              </div>
            </div>

            {/* Right Column: Live Stage Curve Chart + Action Launch + Validated Dispatch Form */}
            <div className="lg:col-span-7 flex flex-col justify-between border border-[#F2EFE6]/15 bg-[#0e0e12] p-5 sm:p-7 space-y-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <div>
                    <span className="gallop-mono text-xs uppercase tracking-wider text-[#F2EFE6]/65">
                      STAGE-BY-STAGE ADAPTIVE CURVE
                    </span>
                    <h3 className="gallop-display text-xl font-black uppercase text-[#F2EFE6] mt-0.5">
                      {activeModeObj.label} · {stagesCount}-Stage Progression
                    </h3>
                  </div>
                  <div className="gallop-mono text-xs text-[#F2EFE6]/70">
                    Inspecting:{' '}
                    <strong className="text-[#FF3B2F]">
                      {clampedActiveBar.label} ({clampedActiveBar.phase})
                    </strong>
                  </div>
                </div>

                {/* Accessible Interactive Bar Chart */}
                <div
                  role="group"
                  aria-label="Interactive stage intensity chart"
                  className="h-52 sm:h-60 border border-[#F2EFE6]/15 bg-[#070707] p-4 flex items-end gap-2.5 sm:gap-4"
                >
                  {stageBars.map((bar) => {
                    const selected = clampedActiveBar.index === bar.index;
                    return (
                      <button
                        key={bar.label}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setActiveBarIndex(bar.index);
                        }}
                        onFocus={() => setActiveBarIndex(bar.index)}
                        aria-label={`${bar.label} ${bar.phase}: ${bar.intensity}% intensity, ${bar.reflexWindow}ms window`}
                        className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer focus:outline-none"
                      >
                        <span className="gallop-mono text-[10px] text-[#F2EFE6]/75 mb-1.5">
                          {bar.intensity}%
                        </span>
                        <div className="w-full flex-1 flex items-end">
                          <div
                            className={`w-full transition-all duration-200 border ${
                              bar.isBoss
                                ? 'bg-[#FF3B2F] border-[#F2EFE6]'
                                : selected
                                ? 'bg-[#dc2626] border-[#FF3B2F]'
                                : 'bg-[#F2EFE6]/20 border-[#F2EFE6]/30 group-hover:bg-[#FF3B2F]/60'
                            }`}
                            style={{ height: `${bar.intensity}%` }}
                          />
                        </div>
                        <span
                          className={`gallop-mono text-xs mt-2 ${
                            selected ? 'text-[#FF3B2F] font-bold' : 'text-[#F2EFE6]/65'
                          }`}
                        >
                          {bar.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Stage Live Readout */}
                <div
                  aria-live="polite"
                  className="grid grid-cols-3 gap-3 mt-4 p-4 border border-[#F2EFE6]/15 bg-[#070707]"
                >
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#F2EFE6]/55">
                      Stage Reflex Window
                    </div>
                    <div className="gallop-mono text-lg sm:text-2xl font-bold text-[#FF3B2F]">
                      {clampedActiveBar.reflexWindow} ms
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#F2EFE6]/55">
                      Phase
                    </div>
                    <div className="gallop-display text-sm sm:text-lg font-black uppercase text-[#F2EFE6] mt-1">
                      {clampedActiveBar.phase}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#F2EFE6]/55">
                      Total Run XP
                    </div>
                    <div className="gallop-mono text-lg sm:text-2xl font-bold text-[#F2EFE6]">
                      +{totalProjectedXp.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Launch + Daily Dispatch Form */}
              <div className="space-y-5 pt-4 border-t border-[#F2EFE6]/15">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs sm:text-sm text-[#F2EFE6]/72">
                    Ready to lock <strong className="text-[#F2EFE6]">{activeModeObj.label}</strong> at{' '}
                    <strong className="text-[#FF3B2F]">Level {skillDial}</strong>?
                  </div>
                  <button
                    type="button"
                    onClick={handleLaunchCustomGauntlet}
                    className="min-h-[46px] px-6 py-3 bg-[#FF3B2F] hover:bg-[#dc2626] text-[#070707] hover:text-[#F2EFE6] font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    Launch {activeModeObj.label}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Inline Validated Dispatch Form */}
                <form
                  onSubmit={handleDispatchSubmit}
                  noValidate
                  className="pt-4 border-t border-[#F2EFE6]/15 space-y-2.5"
                >
                  <label
                    htmlFor="bugle-dispatch-email"
                    className="gallop-mono text-[11px] uppercase tracking-wider text-[#F2EFE6]/75 block"
                  >
                    Daily Bugle Gauntlet Dispatch — get your custom challenge code
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      id="bugle-dispatch-email"
                      type="email"
                      value={dispatchEmail}
                      onChange={(e) => {
                        setDispatchEmail(e.target.value);
                        if (dispatchError) setDispatchError(null);
                      }}
                      onBlur={() => {
                        if (dispatchEmail.trim() && !validateEmail(dispatchEmail)) {
                          setDispatchError('That email does not look right. Drop a real address for the Daily Bugle dispatch.');
                        }
                      }}
                      placeholder="peter.parker@dailybugle.nyc"
                      aria-invalid={Boolean(dispatchError)}
                      className="flex-1 min-h-[46px] px-4 bg-[#070707] border border-[#F2EFE6]/25 focus:border-[#FF3B2F] text-[#F2EFE6] placeholder:text-[#F2EFE6]/35 text-sm outline-none"
                    />
                    <button
                      type="submit"
                      className="min-h-[46px] px-5 bg-[#F2EFE6] hover:bg-[#FF3B2F] text-[#070707] font-black text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Arm Briefing
                    </button>
                  </div>

                  <div aria-live="polite" className="min-h-[20px]">
                    {dispatchError && (
                      <p className="text-xs text-[#FF3B2F] flex items-center gap-1.5 font-semibold">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {dispatchError}
                      </p>
                    )}
                    {dispatchSuccess && (
                      <p className="text-xs text-[#F2EFE6] flex items-center gap-1.5 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FF3B2F] shrink-0" />
                        {dispatchSuccess}
                      </p>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: HOW THE AI GAME MASTER WORKS (4-STEP CADENCE GRID)
         ========================================================================= */}
      <section aria-labelledby="how-heading" className="border-b border-[#F2EFE6]/15 py-14 sm:py-20 bg-[#070707]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="max-w-3xl mb-10 sm:mb-12">
            <p className="gallop-mono text-xs uppercase tracking-[0.16em] text-[#FF3B2F] mb-2">
              02 // ADAPTIVE ENGINE ARCHITECTURE
            </p>
            <h2
              id="how-heading"
              className="gallop-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-[#F2EFE6] leading-[1.02] text-balance"
            >
              An AI Game Master in your HUD.
              <br />
              <span className="text-[#F2EFE6]/60">A multiverse at your back.</span>
            </h2>
          </div>

          <div className="border-t border-[#F2EFE6]/15 divide-y divide-[#F2EFE6]/15">
            {[
              {
                step: '01',
                title: 'Read the baseline',
                cadence: 'FIRST 2 RUNS',
                body: 'Web Swing and Spider-Sense quietly measure your reaction latency, combo streak, collision spacing, and anchor accuracy before touching the difficulty dial.'
              },
              {
                step: '02',
                title: 'Separate reflex from movement',
                cadence: 'REAL-TIME CALIBRATION',
                body: 'Struggling with late dodges but nailing rooftops? The AI widens Spider-Sense reaction windows while keeping swing velocity crisp—no clumsy flat difficulty spikes.'
              },
              {
                step: '03',
                title: 'Ask Spidey mid-mission',
                cadence: 'EVERY PANEL',
                body: 'Slide open the Spidey AI chat drawer anytime for Earth-616 comic context, strategy tips, or a tactical breakdown when a villain pattern ramps up.'
              },
              {
                step: '04',
                title: 'Unlock verified canon',
                cadence: 'INSTANT FEEDBACK',
                body: 'Every Fact Attack answer, Quote Detective hit, and Rogue Dossier arrest writes directly to your Canon Archives and Cloud Dossier.'
              }
            ].map((row) => (
              <div
                key={row.step}
                className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
              >
                <div className="md:col-span-2 gallop-mono text-2xl sm:text-3xl font-bold text-[#FF3B2F]">
                  {row.step}
                </div>
                <div className="md:col-span-4">
                  <h3 className="gallop-display text-xl sm:text-2xl font-black uppercase text-[#F2EFE6]">
                    {row.title}
                  </h3>
                  <span className="gallop-mono text-[11px] uppercase tracking-[0.14em] text-[#F2EFE6]/50">
                    {row.cadence}
                  </span>
                </div>
                <p className="md:col-span-6 text-sm sm:text-base text-[#F2EFE6]/78 leading-relaxed">
                  {row.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: ENGINE STATEMENT BLOCK
         ========================================================================= */}
      <section aria-label="Design Manifesto" className="border-b border-[#F2EFE6]/15 py-16 sm:py-24 bg-[#0e0e12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <h2 className="gallop-display text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-[-0.03em] leading-[0.94] text-[#F2EFE6] text-balance">
              NO FILLER <span className="text-[#FF3B2F]">PANELS.</span>
            </h2>
            <p className="text-lg sm:text-2xl text-[#F2EFE6]/82 font-semibold mt-5 max-w-2xl leading-snug">
              Every swing and comic fact earns its place. If it reads like a Mysterio hoax, we cut it.
            </p>
          </div>
          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-5 border-t lg:border-t-0 lg:border-l border-[#F2EFE6]/15 pt-6 lg:pt-0 lg:pl-8">
            <div>
              <div className="gallop-mono text-3xl sm:text-4xl font-bold text-[#FF3B2F]">180ms</div>
              <div className="text-xs sm:text-sm text-[#F2EFE6]/68 mt-1">
                Peak Omega Spider-Sense reaction window
              </div>
            </div>
            <div>
              <div className="gallop-mono text-3xl sm:text-4xl font-bold text-[#F2EFE6]">10</div>
              <div className="text-xs sm:text-sm text-[#F2EFE6]/68 mt-1">
                Playable Spider-Verse variants &amp; rogues
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: INTERACTIVE HUD PREVIEW ("TODAY'S MISSION, IN ONE GLANCE")
         ========================================================================= */}
      <section aria-labelledby="hud-preview-heading" className="border-b border-[#F2EFE6]/15 py-14 sm:py-20 bg-[#070707]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="gallop-mono text-xs uppercase tracking-[0.16em] text-[#FF3B2F] mb-2">
              03 // IN-UNIVERSE HUD INSPECTOR
            </p>
            <h2
              id="hud-preview-heading"
              className="gallop-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-[#F2EFE6] text-balance"
            >
              Today&apos;s mission, in one glance.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: 4 Interactive Feature Tabs + Clickable Stage List */}
            <div className="lg:col-span-6 space-y-6">
              <div className="divide-y divide-[#F2EFE6]/15 border-y border-[#F2EFE6]/15">
                {HUD_FEATURES.map((feat) => {
                  const active = feat.id === activeFeatureId;
                  return (
                    <button
                      key={feat.id}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setActiveFeatureId(feat.id);
                      }}
                      className={`w-full text-left py-4 px-3 flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                        active ? 'bg-[#121216]' : 'hover:bg-[#0e0e12]'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <span
                          className={`gallop-mono text-sm font-bold pt-0.5 ${
                            active ? 'text-[#FF3B2F]' : 'text-[#F2EFE6]/45'
                          }`}
                        >
                          {feat.num}
                        </span>
                        <div>
                          <div className="gallop-display text-base sm:text-lg font-black uppercase text-[#F2EFE6]">
                            {feat.title}
                          </div>
                          <div className="text-xs sm:text-sm text-[#F2EFE6]/65 mt-0.5">
                            {feat.subtitle}
                          </div>
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 mt-1 transition-transform ${
                          active ? 'text-[#FF3B2F] translate-x-1' : 'text-[#F2EFE6]/30'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Clickable 4-Stage Patrol Schedule */}
              <div className="space-y-2.5">
                <span className="gallop-mono text-[11px] uppercase tracking-wider text-[#F2EFE6]/60 block">
                  Quick Patrol Schedule · Click any stage to inspect or launch
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STAGE_SCHEDULE.map((stg, idx) => {
                    const selected = activeStageIdx === idx;
                    return (
                      <button
                        key={stg.stage}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setActiveStageIdx(idx);
                        }}
                        className={`p-3 border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#FF3B2F] bg-[#FF3B2F]/12'
                            : 'border-[#F2EFE6]/15 bg-[#0e0e12] hover:border-[#F2EFE6]/40'
                        }`}
                      >
                        <div className="flex justify-between items-center gallop-mono text-[11px]">
                          <span className={selected ? 'text-[#FF3B2F] font-bold' : 'text-[#F2EFE6]/60'}>
                            {stg.stage}
                          </span>
                          <span className="text-[#F2EFE6]/55">{stg.duration}</span>
                        </div>
                        <div className="gallop-display text-sm font-black uppercase text-[#F2EFE6] mt-1">
                          {stg.name}
                        </div>
                        <div className="text-xs text-[#F2EFE6]/65 mt-0.5">
                          {stg.mode} · {stg.intensity}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Obsidian Device HUD Preview */}
            <div className="lg:col-span-6">
              <div className="border-2 border-[#F2EFE6]/25 bg-[#0c0c10] p-5 sm:p-7 space-y-6">
                {/* HUD Header */}
                <div className="flex items-center justify-between pb-4 border-b border-[#F2EFE6]/15">
                  <div>
                    <span className="gallop-mono text-[11px] uppercase tracking-wider text-[#FF3B2F] block">
                      SPIDER-MASK TELEMETRY // ACTIVE
                    </span>
                    <h3 className="gallop-display text-xl sm:text-2xl font-black uppercase text-[#F2EFE6] mt-1">
                      {activeFeature.title}
                    </h3>
                  </div>
                  <Crosshair className="w-6 h-6 text-[#FF3B2F]" />
                </div>

                {/* Live Selected Patrol Card */}
                <div className="border border-[#F2EFE6]/20 bg-[#070707] p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="gallop-mono text-[11px] text-[#FF3B2F] uppercase block">
                      {activeStage.stage} · {activeStage.mode}
                    </span>
                    <div className="gallop-display text-lg font-black uppercase text-[#F2EFE6] mt-0.5">
                      {activeStage.name}
                    </div>
                    <span className="gallop-mono text-xs text-[#F2EFE6]/60">
                      Target: {activeStage.intensity} · {activeStage.duration}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => goPage(activeStage.page)}
                    className="min-h-[44px] px-4 py-2 bg-[#FF3B2F] hover:bg-[#dc2626] text-[#070707] hover:text-[#F2EFE6] font-black text-xs uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    Start Stage →
                  </button>
                </div>

                {/* Spidey AI Coach / Companion Note */}
                <div className="border border-[#FF3B2F]/35 bg-[#150809] p-4 space-y-2">
                  <div className="gallop-mono text-[11px] uppercase tracking-wider text-[#FF3B2F]">
                    {activeFeature.noteFrom}
                  </div>
                  <p className="text-sm sm:text-base text-[#F2EFE6]/90 leading-relaxed">
                    &ldquo;{activeFeature.note}&rdquo;
                  </p>
                </div>

                {/* Skill Profile Metric Bars */}
                <div className="space-y-3">
                  {activeFeature.stats.map((stat) => (
                    <div key={stat.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#F2EFE6]/75 font-semibold">{stat.label}</span>
                        <span className="gallop-mono font-bold text-[#F2EFE6]">{stat.value}/100</span>
                      </div>
                      <div className="w-full h-2 bg-[#F2EFE6]/12">
                        <div
                          className="h-full bg-[#FF3B2F] transition-all duration-300"
                          style={{ width: `${stat.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#F2EFE6]/15 flex items-center justify-between gap-3">
                  <span className="gallop-mono text-xs text-[#F2EFE6]/55">
                    SYNCED WITH CLOUD DOSSIER
                  </span>
                  <button
                    type="button"
                    onClick={() => goPage(activeFeature.page)}
                    className="min-h-[44px] px-5 py-2.5 border border-[#F2EFE6]/30 hover:border-[#FF3B2F] text-[#F2EFE6] hover:text-[#FF3B2F] font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {activeFeature.ctaLabel} →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: FIELD REPORTS + FULL ARCADE QUICK-LAUNCH DECK
         ========================================================================= */}
      <section aria-labelledby="results-heading" className="py-14 sm:py-20 bg-[#070707]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-14">
          {/* Multiverse Field Reports */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="gallop-mono text-xs uppercase tracking-[0.16em] text-[#FF3B2F] mb-2">
                  04 // MULTIVERSE FIELD REPORTS
                </p>
                <h2
                  id="results-heading"
                  className="gallop-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-[#F2EFE6] text-balance"
                >
                  Canon doesn&apos;t lie. Neither do we.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => goPage('arcade')}
                className="min-h-[46px] px-6 py-3 bg-[#FF3B2F] hover:bg-[#dc2626] text-[#070707] hover:text-[#F2EFE6] font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 self-start md:self-auto transition-colors cursor-pointer"
              >
                <Gamepad2 className="w-4 h-4" />
                Enter Full 8-Game Arcade
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  hero: 'Peter P. · Earth-616',
                  stat: '184ms Peak Reflex',
                  quote:
                    'Once the AI Game Master locked onto my late left-lane dodges, Spider-Sense trimmed my response lag down to sub-190ms in four rounds.'
                },
                {
                  hero: 'Miles M. · Earth-1610',
                  stat: '14x Combo Streak',
                  quote:
                    'Web Swing does not punish early mistakes with brick-wall resets. It adjusts anchor spacing until your momentum clicks—then turns up the wind.'
                },
                {
                  hero: 'Gwen S. · Earth-65',
                  stat: '50/50 Canon Cleared',
                  quote:
                    'Every wrong answer in Fact Attack drops the exact Marvel issue citation. Zero fluff—just sharp comic history and fast rounds.'
                }
              ].map((card) => (
                <article
                  key={card.hero}
                  className="border border-[#F2EFE6]/15 bg-[#0e0e12] p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="gallop-mono text-lg sm:text-xl font-bold text-[#FF3B2F]">
                      {card.stat}
                    </div>
                    <p className="text-sm sm:text-base text-[#F2EFE6]/82 leading-relaxed">
                      &ldquo;{card.quote}&rdquo;
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#F2EFE6]/10 gallop-mono text-xs uppercase tracking-wider text-[#F2EFE6]/60">
                    {card.hero}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Direct Quick-Launch Arcade Cards (Preserving Web Thrower 3D, Identify Spiders, Fact Attack & Arcade) */}
          <div className="pt-10 border-t border-[#F2EFE6]/15 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="gallop-mono text-xs uppercase tracking-[0.16em] text-[#FF3B2F]">
                  JUMP STRAIGHT IN // FEATURED MISSIONS
                </span>
                <h3 className="gallop-display text-2xl sm:text-3xl font-black uppercase text-[#F2EFE6] mt-1">
                  Pick a mode and press thwip.
                </h3>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => goPage('web_swing')}
                  className="min-h-[44px] px-4 py-2 border border-[#F2EFE6]/25 hover:border-[#FF3B2F] text-xs font-bold uppercase tracking-wider text-[#F2EFE6] flex items-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-[#FF3B2F]" />
                  Web Swing
                </button>
                <button
                  type="button"
                  onClick={() => goPage('spider_sense_reaction')}
                  className="min-h-[44px] px-4 py-2 border border-[#F2EFE6]/25 hover:border-[#FF3B2F] text-xs font-bold uppercase tracking-wider text-[#F2EFE6] flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#FF3B2F]" />
                  Spider-Sense
                </button>
                <button
                  type="button"
                  onClick={() => goPage('canon')}
                  className="min-h-[44px] px-4 py-2 border border-[#F2EFE6]/25 hover:border-[#FF3B2F] text-xs font-bold uppercase tracking-wider text-[#F2EFE6] flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#FF3B2F]" />
                  Canon Archives
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1: Web Thrower 3D */}
              <div className="border border-[#F2EFE6]/20 bg-[#0e0e12] flex flex-col justify-between group hover:border-[#FF3B2F] transition-colors">
                <div>
                  <div className="px-4 py-2.5 border-b border-[#F2EFE6]/15 flex items-center justify-between gallop-mono text-[11px]">
                    <span className="text-[#FF3B2F]">GAME #01 · 3D ROOFTOP</span>
                    <span className="text-[#F2EFE6]/60">MEDIUM</span>
                  </div>
                  <div className="h-40 overflow-hidden bg-black border-b border-[#F2EFE6]/15">
                    <img
                      src={GAME_THUMB_WEB_THROWER}
                      alt="Web Thrower 3D Rooftop Target Action"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h4 className="gallop-display text-lg font-black uppercase text-[#F2EFE6]">
                      Web Thrower 3D
                    </h4>
                    <p className="text-xs sm:text-sm text-[#F2EFE6]/70 mt-1.5 leading-relaxed">
                      Sling pressurized webs at flying Green Goblin gliders over NYC rooftops in full 3D depth.
                    </p>
                  </div>
                </div>
                <div className="p-3.5 border-t border-[#F2EFE6]/15 flex items-center justify-between bg-[#070707]">
                  <LikeButton id="cover-web-thrower" initialLikes={940} label="LIKE" compact />
                  <button
                    type="button"
                    onClick={() => goPage('web_thrower')}
                    className="min-h-[40px] px-4 bg-[#FF3B2F] hover:bg-[#dc2626] text-[#070707] hover:text-[#F2EFE6] font-black text-xs uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    Play 3D →
                  </button>
                </div>
              </div>

              {/* Card 2: Identify Spiders */}
              <div className="border border-[#F2EFE6]/20 bg-[#0e0e12] flex flex-col justify-between group hover:border-[#FF3B2F] transition-colors">
                <div>
                  <div className="px-4 py-2.5 border-b border-[#F2EFE6]/15 flex items-center justify-between gallop-mono text-[11px]">
                    <span className="text-[#FF3B2F]">GAME #02 · DETECTIVE</span>
                    <span className="text-[#F2EFE6]/60">HARD</span>
                  </div>
                  <div className="h-40 overflow-hidden bg-black border-b border-[#F2EFE6]/15">
                    <img
                      src={GAME_THUMB_SPIDER_ID}
                      alt="Multiverse Identi-Match Lineup"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h4 className="gallop-display text-lg font-black uppercase text-[#F2EFE6]">
                      Identify Spiders
                    </h4>
                    <p className="text-xs sm:text-sm text-[#F2EFE6]/70 mt-1.5 leading-relaxed">
                      Inspect multiverse dossiers, match suit traits, and identify heroes from Earth-616 to 2099.
                    </p>
                  </div>
                </div>
                <div className="p-3.5 border-t border-[#F2EFE6]/15 flex items-center justify-between bg-[#070707]">
                  <LikeButton id="cover-spider-id" initialLikes={780} label="LIKE" compact />
                  <button
                    type="button"
                    onClick={() => goPage('spider_id')}
                    className="min-h-[40px] px-4 bg-[#FF3B2F] hover:bg-[#dc2626] text-[#070707] hover:text-[#F2EFE6] font-black text-xs uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    Play Match →
                  </button>
                </div>
              </div>

              {/* Card 3: Fact Attack / Full Arcade */}
              <div className="border border-[#F2EFE6]/20 bg-[#0e0e12] flex flex-col justify-between group hover:border-[#FF3B2F] transition-colors">
                <div>
                  <div className="px-4 py-2.5 border-b border-[#F2EFE6]/15 flex items-center justify-between gallop-mono text-[11px]">
                    <span className="text-[#FF3B2F]">ARCADE HUB · ALL 8 MODES</span>
                    <span className="text-[#F2EFE6]/60">ADAPTIVE AI</span>
                  </div>
                  <div className="h-40 overflow-hidden bg-black border-b border-[#F2EFE6]/15">
                    <img
                      src={GAME_THUMB_FACT_ATTACK}
                      alt="Spider-Verse Arcade Hub and Fact Attack"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h4 className="gallop-display text-lg font-black uppercase text-[#F2EFE6]">
                      Fact Attack &amp; Arcade
                    </h4>
                    <p className="text-xs sm:text-sm text-[#F2EFE6]/70 mt-1.5 leading-relaxed">
                      Rapid-fire comic canon truths, Who Said It quotes, AI Web Swing, and Spider-Sense reflex duels.
                    </p>
                  </div>
                </div>
                <div className="p-3.5 border-t border-[#F2EFE6]/15 flex items-center justify-between bg-[#070707]">
                  <LikeButton id="cover-arcade-hub" initialLikes={1250} label="LIKE" compact />
                  <button
                    type="button"
                    onClick={() => goPage('arcade')}
                    className="min-h-[40px] px-4 bg-[#FF3B2F] hover:bg-[#dc2626] text-[#070707] hover:text-[#F2EFE6] font-black text-xs uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    All Games →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
