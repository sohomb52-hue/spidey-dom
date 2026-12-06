import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowDown,
  Play,
  Minus,
  Plus,
  CheckCircle2,
  AlertCircle,
  Crosshair,
  Gamepad2,
  BookOpen,
  ShieldCheck,
  Zap,
  ChevronRight,
  X
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { LikeButton } from './common/LikeButton';
import { ComicsCodeSeal } from './icons/SpiderVerseBadges';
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
    label: 'Web Swing 3D',
    shortTag: 'Physics Run',
    baseReflexMs: 240,
    description: 'Grapple anchor pylons across night rooftops with adaptive wind and obstacle spacing.'
  },
  {
    id: 'spider_sense_reaction',
    label: 'Spider-Sense',
    shortTag: 'Reflex Duel',
    baseReflexMs: 195,
    description: 'Evade incoming threats in fractions of a second as telemetry calibrates your window.'
  },
  {
    id: 'web_thrower',
    label: 'Web Thrower 3D',
    shortTag: '3D Sniper',
    baseReflexMs: 260,
    description: 'Track Goblin gliders weaving through Manhattan airspace in real-time 3D.'
  },
  {
    id: 'trivia',
    label: 'Fact Attack',
    shortTag: 'Canon Blitz',
    baseReflexMs: 320,
    description: 'Separate verified Marvel Comics history from Mysterio fabrications under combo chains.'
  }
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
    title: 'Adaptive AI Game Master',
    subtitle: 'Continuous calibration across reaction latency, movement arc, and consistency',
    noteFrom: 'Spidey · Earth-616 Telemetry',
    note: 'Reaction window narrowed to 212ms on Sector 2. Anchor spacing tightened by 8% — hold your swing apex low across Midtown.',
    page: 'web_swing',
    ctaLabel: 'Launch Web Swing 3D',
    stats: [
      { label: 'Reaction Precision', value: 84 },
      { label: 'Movement Arc', value: 76 },
      { label: 'Streak Consistency', value: 91 }
    ]
  },
  {
    id: 'rooftop3d',
    num: '02',
    title: 'Web Thrower 3D Arena',
    subtitle: 'Raycast targeting against airborne gliders over Manhattan parapets',
    noteFrom: 'Spidey · Tactical Sight',
    note: 'Crosshair drift is minimal. Lead lateral targets by half a fuselage and bank direct hits for x5 score multipliers.',
    page: 'web_thrower',
    ctaLabel: 'Launch Web Thrower 3D',
    stats: [
      { label: 'Target Lock Speed', value: 88 },
      { label: 'Web Fluid Efficiency', value: 79 },
      { label: 'Hit Confirmation', value: 85 }
    ]
  },
  {
    id: 'archives',
    num: '03',
    title: 'Canon Case Files',
    subtitle: '22+ annotated Spider-Man comic milestones verified against print issues',
    noteFrom: 'Peter Parker · Archivist',
    note: 'Every trivia miss reveals the primary Marvel issue citation — from Amazing Fantasy #15 to Earth-928 — so your next run holds.',
    page: 'canon',
    ctaLabel: 'Open Canon Archives',
    stats: [
      { label: 'Earth-616 Continuity', value: 92 },
      { label: 'Variant Recognition', value: 74 },
      { label: 'Quote Attribution', value: 86 }
    ]
  },
  {
    id: 'badges',
    num: '04',
    title: 'Trophy Vault & Cloud Sync',
    subtitle: 'Permanent badges and player dossier synchronized with Cloud Firestore',
    noteFrom: 'Miguel O’Hara · Nueva York',
    note: 'Hold a five-answer streak without taking a hit to unlock the Crimson Spider-Sense crest on your permanent dossier.',
    page: 'vault',
    ctaLabel: 'Inspect Badges Vault',
    stats: [
      { label: 'Vault Progress', value: 78 },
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
  { stage: 'STG 02', name: 'Times Square Crossfire', mode: 'Spider-Sense', intensity: 'Sub-220ms', page: 'spider_sense_reaction', duration: '8 waves' },
  { stage: 'STG 03', name: 'Oscorp Tower Defense', mode: 'Web Thrower 3D', intensity: 'Escalating', page: 'web_thrower', duration: '60s blitz' },
  { stage: 'STG 04', name: 'Daily Bugle Fact Check', mode: 'Fact Attack', intensity: 'x5 Combo', page: 'trivia', duration: '10 panels' }
];

const HERO_BEATS = [
  {
    index: '01',
    kicker: 'Multiverse Interactive Web',
    lines: ['Every strand', 'carries a story.'],
    sub: 'One living lattice uniting Earth-616, Brooklyn 1610, and Nueva York 2099 — rendered in real-time 3D space.'
  },
  {
    index: '02',
    kicker: 'Adaptive Game Master',
    lines: ['Measure the reflex.', 'Calibrate the swing.'],
    sub: 'Every dodge, grapple, and trivia streak updates your live telemetry profile without breaking momentum.'
  },
  {
    index: '03',
    kicker: 'Verified Print Canon',
    lines: ['Sixty years of', 'canon under glass.'],
    sub: 'Cross-examined case files, issue numbers, and rogue dossiers distilled from primary Marvel continuity.'
  },
  {
    index: '04',
    kicker: 'Enter the Simulation',
    lines: ['Choose your', 'frequency below.'],
    sub: 'Dial in custom gauntlet difficulty, inspect live HUD metrics, or launch straight into the 3D skyline arcade.'
  }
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const [visibleBeats, setVisibleBeats] = useState<Record<number, boolean>>({ 0: true });
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [telemetry, setTelemetry] = useState({
    pace: 94.2,
    senseBpm: 164,
    reflexMs: 214
  });

  const [selectedMode, setSelectedMode] = useState<BuilderModeId>('web_swing');
  const [stagesCount, setStagesCount] = useState<number>(5);
  const [skillDial, setSkillDial] = useState<number>(6);
  const [targetSpeed, setTargetSpeed] = useState<number>(92);
  const [activeBarIndex, setActiveBarIndex] = useState<number>(3);

  const [dispatchEmail, setDispatchEmail] = useState('');
  const [dispatchError, setDispatchError] = useState<string | null>(null);
  const [dispatchSuccess, setDispatchSuccess] = useState<string | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const [activeFeatureId, setActiveFeatureId] = useState<string>('telemetry');
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVisibleBeats({ 0: true, 1: true, 2: true, 3: true });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idxStr = entry.target.getAttribute('data-beat-idx');
          if (!idxStr) return;
          const idx = Number(idxStr);
          if (entry.isIntersecting) {
            setVisibleBeats((prev) => ({ ...prev, [idx]: true }));
            setActiveBeat(idx);
          }
        });
      },
      { threshold: 0.35 }
    );

    beatRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let step = 0;
    const id = setInterval(() => {
      if (document.hidden) return;
      step += 0.25;
      setTelemetry({
        pace: Number((93.8 + Math.sin(step) * 1.4).toFixed(1)),
        senseBpm: Math.round(162 + Math.cos(step * 1.3) * 4),
        reflexMs: Math.round(212 + Math.sin(step * 0.9) * 8)
      });
    }, 1200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const activeModeObj = useMemo(
    () => BUILDER_MODES.find((m) => m.id === selectedMode) || BUILDER_MODES[0],
    [selectedMode]
  );

  const stageProfile = useMemo(() => {
    const bars = 6;
    return Array.from({ length: bars }, (_, idx) => {
      const ramp = idx / (bars - 1);
      const val = Math.min(
        100,
        Math.max(
          28,
          Math.round(35 + skillDial * 4.8 + ramp * (targetSpeed - 70) * 0.65 + (stagesCount - 3) * 2.5)
        )
      );
      const speedEst = Math.round(targetSpeed * (0.82 + ramp * 0.24));
      return {
        stage: `S${idx + 1}`,
        intensity: val,
        speed: speedEst,
        label:
          idx === 0
            ? 'Opening'
            : idx === bars - 1
            ? 'Peak Finale'
            : `Sector ${idx + 1}`
      };
    });
  }, [skillDial, stagesCount, targetSpeed]);

  const estimatedReactionMs = useMemo(() => {
    const reduction = (skillDial - 1) * 9 + (targetSpeed - 80) * 0.5;
    return Math.max(155, Math.round(activeModeObj.baseReflexMs - reduction));
  }, [activeModeObj.baseReflexMs, skillDial, targetSpeed]);

  const totalProjectedXp = useMemo(
    () => Math.round(stagesCount * 120 * (1 + skillDial * 0.12)),
    [stagesCount, skillDial]
  );

  const goPage = (page: WebPageId) => {
    playSound('thwip');
    setMenuOpen(false);
    if (onNavigatePage) onNavigatePage(page);
  };

  const goTrivia = (mode: GameMode) => {
    playSound('thwip');
    setMenuOpen(false);
    if (onSelectTriviaMode) onSelectTriviaMode(mode);
  };

  const validateEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

  const handleDispatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDispatchSuccess(null);
    if (!dispatchEmail.trim()) {
      playSound('wrong');
      setDispatchError('Enter a valid email address for the gauntlet code.');
      emailInputRef.current?.focus();
      return;
    }
    if (!validateEmail(dispatchEmail)) {
      playSound('wrong');
      setDispatchError('Please enter a properly formatted email address.');
      emailInputRef.current?.focus();
      return;
    }
    playSound('correct');
    setDispatchError(null);
    const seedCode = `SPDR-${activeModeObj.label.slice(0, 3).toUpperCase()}-${skillDial}${stagesCount}`;
    setDispatchSuccess(
      `Locked ${seedCode} for ${dispatchEmail.trim()} (${stagesCount} stages · Level ${skillDial}).`
    );
    setDispatchEmail('');
  };

  const handleLaunchCustomGauntlet = () => {
    playSound('bam');
    if (selectedMode === 'trivia') {
      goTrivia('tf');
    } else {
      goPage(selectedMode);
    }
  };

  const activeFeature =
    HUD_FEATURES.find((f) => f.id === activeFeatureId) || HUD_FEATURES[0];
  const activeStage = STAGE_SCHEDULE[activeStageIdx] || STAGE_SCHEDULE[0];

  return (
    <div className="relative text-[#f2efe6] overflow-x-clip">
      {/* =========================================================================
          SPIDER-MAN LANDING TOP NAVIGATION BAR (3-ZONE CONTRACT)
         ========================================================================= */}
      <header
        aria-label="Spider-Verse Top Navigation"
        className="fixed top-0 left-0 right-0 z-40 h-16 px-4 sm:px-8 flex items-center justify-between gap-8 bg-gradient-to-b from-[#050507]/90 via-[#050507]/65 to-transparent backdrop-blur-sm border-b border-[#dc2626]/20 pointer-events-auto"
      >
        {/* Zone 1: Classic Seal + Dual-Tone Bangers Brand Wordmark */}
        <a
          href="#beat-01"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 min-h-[44px] whitespace-nowrap shrink-0 group"
        >
          <ComicsCodeSeal className="w-7 h-9 shrink-0" />
          <span className="font-comic text-xl sm:text-2xl tracking-[0.06em] uppercase leading-none">
            <span className="text-[#f2efe6] group-hover:text-white transition-colors">SPIDER-VERSE: </span>
            <span className="text-[#ff3b2f]">FACT ATTACK</span>
          </span>
        </a>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav aria-label="Landing quick links" className="hidden lg:flex items-center gap-6 text-[13px] text-[#f2efe6]/75">
          <button
            type="button"
            onClick={() => goPage('arcade')}
            className="hover:text-[#ff3b2f] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Arcade
          </button>
          <button
            type="button"
            onClick={() => goTrivia('tf')}
            className="hover:text-[#ff3b2f] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Challenges
          </button>
          <button
            type="button"
            onClick={() => goPage('canon')}
            className="hover:text-[#ff3b2f] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Canon Archives
          </button>
          <button
            type="button"
            onClick={() => goPage('vault')}
            className="hover:text-[#ff3b2f] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Vault
          </button>
        </nav>

        {/* Zone 3: Primary Action & Menu Drawer Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          {onOpenAuth && (
            <button
              type="button"
              onClick={() => {
                playSound('click');
                onOpenAuth();
              }}
              className="hidden sm:inline-flex min-h-[38px] items-center px-3.5 bg-[#0a0a0d]/55 border border-[#f2efe6]/18 hover:border-[#ff3b2f] text-xs text-[#f2efe6]/85 hover:text-[#ff3b2f] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isAuthenticated ? 'Hero Dossier' : 'Sign In'}
            </button>
          )}
          <button
            type="button"
            onClick={(e) => onStartAdventure(e)}
            className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 px-4 border border-[#dc2626] bg-[#dc2626]/20 hover:bg-[#dc2626] text-[#f2efe6] text-xs font-medium tracking-wide transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Enter Arcade</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              playSound(menuOpen ? 'click' : 'thwip');
              setMenuOpen((prev) => !prev);
            }}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="min-h-[40px] px-3.5 border border-[#dc2626]/45 hover:border-[#ff3b2f] bg-[#0a0a0d]/65 spidey-mono text-[11px] tracking-[0.14em] uppercase text-[#f2efe6] hover:text-[#ff3b2f] transition-colors cursor-pointer whitespace-nowrap"
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </header>

      {/* Fullscreen Crimson & Obsidian Directory Overlay */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Multiverse Navigation Overlay"
        className={`haplo-menu-overlay fixed inset-0 z-50 bg-[#050507]/96 backdrop-blur-xl flex flex-col justify-between p-6 sm:p-12 overflow-y-auto ${
          menuOpen ? 'open' : ''
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMenuOpen(false);
        }}
      >
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between border-b border-[#dc2626]/30 pb-5">
          <span className="spidey-mono text-xs tracking-[0.16em] uppercase text-[#ff3b2f]">
            Spider-Verse · Index
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="min-h-[44px] px-3.5 border border-[#dc2626]/45 hover:border-[#ff3b2f] text-[#f2efe6] hover:text-[#ff3b2f] flex items-center gap-2 text-xs tracking-widest uppercase cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 py-8 my-auto">
          <nav className="lg:col-span-7 flex flex-col divide-y divide-[#dc2626]/20">
            {[
              { num: '01', label: 'Arcade Hub (8 Modes)', action: () => goPage('arcade') },
              { num: '02', label: 'Fact Attack Trivia', action: () => goTrivia('tf') },
              { num: '03', label: 'Web Thrower 3D', action: () => goPage('web_thrower') },
              { num: '04', label: 'Web Swing 3D', action: () => goPage('web_swing') },
              { num: '05', label: 'Canon Archives', action: () => goPage('canon') },
              { num: '06', label: 'Badges Vault & Dossier', action: () => goPage('vault') }
            ].map((item) => (
              <button
                key={item.num}
                type="button"
                onClick={item.action}
                className="group py-4 flex items-center justify-between text-left cursor-pointer"
              >
                <div className="flex items-baseline gap-4">
                  <span className="spidey-mono text-xs text-[#ff3b2f]">{item.num}</span>
                  <span className="font-comic text-3xl sm:text-5xl tracking-wider text-[#f2efe6] group-hover:text-[#ff3b2f] transition-colors">
                    {item.label}
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-[#f2efe6]/40 group-hover:text-[#ff3b2f] group-hover:translate-x-1 transition-all" />
              </button>
            ))}
          </nav>

          <div className="lg:col-span-5 flex flex-col justify-between gap-6 lg:border-l lg:border-[#dc2626]/25 lg:pl-10">
            <div className="space-y-3">
              <span className="spidey-mono text-[11px] uppercase tracking-[0.16em] text-[#ff3b2f] block">
                Live Dossier &amp; Controls
              </span>
              <div className="spidey-glass grid grid-cols-3 gap-3 p-4 spidey-mono">
                <div>
                  <div className="text-[10px] text-[#f2efe6]/50">Score</div>
                  <div className="text-base text-[#f2efe6] mt-0.5">{score.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#f2efe6]/50">Canon</div>
                  <div className="text-base text-[#ff3b2f] mt-0.5">{triviaCleared}/50</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#f2efe6]/50">Streak</div>
                  <div className="text-base text-[#f2efe6] mt-0.5">{streak}</div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                {onOpenSpideyChat && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenSpideyChat();
                    }}
                    className="spidey-glass w-full min-h-[44px] px-4 text-left text-sm text-[#f2efe6] hover:text-[#ff3b2f] flex items-center justify-between cursor-pointer"
                  >
                    <span>Ask Spidey AI Assistant</span>
                    <ChevronRight className="w-4 h-4 opacity-55" />
                  </button>
                )}
                {onOpenScorecard && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenScorecard();
                    }}
                    className="spidey-glass w-full min-h-[44px] px-4 text-left text-sm text-[#f2efe6] hover:text-[#ff3b2f] flex items-center justify-between cursor-pointer"
                  >
                    <span>Open Session Scorecard</span>
                    <ChevronRight className="w-4 h-4 opacity-55" />
                  </button>
                )}
                {onOpenIntro && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenIntro();
                    }}
                    className="w-full min-h-[44px] px-4 bg-[#dc2626]/15 border border-[#dc2626]/55 hover:border-[#ff3b2f] text-left text-sm text-[#ff3b2f] flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <span>Replay Particle Opening</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#dc2626]/20 text-xs text-[#f2efe6]/50 flex items-center justify-between">
              <span>Earth-616 · Interactive Index</span>
              <span className="spidey-mono">Esc to close</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right-hand 01 / 04 Chapter Progress Indicator */}
      <aside
        aria-label="Scroll Chapter Progress"
        className="hidden md:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3 pointer-events-auto"
      >
        <div className="spidey-mono text-[11px] tracking-[0.14em] text-[#f2efe6]/60">
          <span className="text-[#ff3b2f]">{String(activeBeat + 1).padStart(2, '0')}</span>
          <span className="text-[#f2efe6]/30"> / 04</span>
        </div>
        <div className="flex flex-col gap-2">
          {HERO_BEATS.map((b, idx) => (
            <button
              key={b.index}
              type="button"
              onClick={() => {
                beatRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              aria-label={`Jump to section ${b.index}: ${b.kicker}`}
              className="group py-1 pl-4 flex items-center justify-end cursor-pointer"
            >
              <span
                className={`block h-[1.5px] transition-all duration-300 ${
                  activeBeat === idx
                    ? 'w-7 bg-[#ff3b2f]'
                    : 'w-3 bg-[#f2efe6]/25 group-hover:w-5 group-hover:bg-[#f2efe6]'
                }`}
              />
            </button>
          ))}
        </div>
      </aside>

      {/* =========================================================================
          4 SCROLL-CHOREOGRAPHED FROSTED TRANSPARENT TEXT BOXES OVER 3D EMBLEM WIREFRAME
         ========================================================================= */}
      <div className="relative z-10">
        {HERO_BEATS.map((beat, idx) => {
          const isVisible = Boolean(visibleBeats[idx]);
          const isRight = idx % 2 === 1;
          return (
            <section
              key={beat.index}
              id={idx === 0 ? 'beat-01' : undefined}
              ref={(el) => {
                beatRefs.current[idx] = el as HTMLDivElement | null;
              }}
              data-beat-idx={idx}
              className={`min-h-[82dvh] sm:min-h-[90dvh] flex flex-col justify-center px-4 sm:px-8 py-24 max-w-6xl mx-auto ${
                isVisible ? 'haplo-beat-visible' : ''
              }`}
            >
              <div
                className={`spidey-glass p-6 sm:p-9 max-w-xl ${
                  isRight ? 'md:ml-auto md:text-right' : 'mr-auto text-left'
                }`}
              >
                <p className="spidey-mono text-[11px] uppercase tracking-[0.2em] text-[#ff3b2f] mb-4">
                  {beat.index} · {beat.kicker}
                </p>

                <h1 className="font-comic text-5xl sm:text-6xl lg:text-[72px] leading-[1.02] text-[#f2efe6] tracking-[0.04em]">
                  {beat.lines.map((ln) => (
                    <span key={ln} className="haplo-ln">
                      <span>{ln}</span>
                    </span>
                  ))}
                </h1>

                <p className="mt-5 text-sm sm:text-base text-[#f2efe6]/75 leading-relaxed font-normal max-w-md inline-block">
                  {beat.sub}
                </p>

                {/* Primary Hero Actions on Beat 01 */}
                {idx === 0 && (
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={(e) => onStartAdventure(e)}
                      className="min-h-[46px] px-6 py-3 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] text-sm font-semibold tracking-wide flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <span>Enter Full Arcade</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {onOpenIntro && (
                      <button
                        type="button"
                        onClick={() => {
                          playSound('click');
                          onOpenIntro();
                        }}
                        className="group min-h-[46px] inline-flex items-center gap-3 text-sm text-[#f2efe6]/85 hover:text-[#ff3b2f] transition-colors cursor-pointer"
                      >
                        <span className="w-11 h-11 rounded-full border border-[#dc2626]/55 group-hover:border-[#ff3b2f] flex items-center justify-center transition-colors">
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        </span>
                        <span>Watch Particle Intro</span>
                      </button>
                    )}

                    <a
                      href="#gauntlet-builder"
                      className="min-h-[46px] inline-flex items-center gap-1.5 px-3 text-xs text-[#f2efe6]/65 hover:text-[#ff3b2f] transition-colors"
                    >
                      <span>Configure Gauntlet</span>
                      <ArrowDown className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {/* Beat 04 Quick Jump CTA */}
                {idx === 3 && (
                  <div
                    className={`mt-7 flex flex-wrap items-center gap-3 ${
                      isRight ? 'md:justify-end' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => goPage('web_swing')}
                      className="min-h-[44px] px-5 py-2.5 border border-[#ff3b2f] bg-[#dc2626]/25 hover:bg-[#dc2626] text-xs tracking-wide text-[#f2efe6] flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>Launch Web Swing 3D</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goPage('canon')}
                      className="min-h-[44px] px-5 py-2.5 border border-[#f2efe6]/18 bg-[#0a0a0d]/55 hover:border-[#ff3b2f] text-xs tracking-wide text-[#f2efe6]/85 hover:text-[#ff3b2f] transition-colors cursor-pointer"
                    >
                      Explore Canon Archives
                    </button>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* =========================================================================
          SECTION: FROSTED TELEMETRY STRIP & ADAPTIVE ENGINE ARCHITECTURE
         ========================================================================= */}
      <section
        aria-labelledby="how-heading"
        className="relative z-10 border-t border-[#dc2626]/25 bg-[#050507]/58 backdrop-blur-md py-16 sm:py-24 px-4 sm:px-8"
      >
        <div className="max-w-6xl mx-auto space-y-14">
          {/* Live Telemetry Hairline Summary Grid */}
          <div className="spidey-glass grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#dc2626]/25">
            <div className="p-5">
              <div className="spidey-mono text-[10px] uppercase tracking-[0.16em] text-[#f2efe6]/50">
                Live Score
              </div>
              <div className="spidey-mono text-2xl sm:text-3xl text-[#f2efe6] mt-1.5">
                {score.toLocaleString()}
              </div>
            </div>
            <div className="p-5">
              <div className="spidey-mono text-[10px] uppercase tracking-[0.16em] text-[#f2efe6]/50">
                Canon Cleared
              </div>
              <div className="spidey-mono text-2xl sm:text-3xl text-[#ff3b2f] mt-1.5">
                {triviaCleared}/50
              </div>
            </div>
            <div className="p-5">
              <div className="spidey-mono text-[10px] uppercase tracking-[0.16em] text-[#f2efe6]/50">
                Reflex Window
              </div>
              <div className="spidey-mono text-2xl sm:text-3xl text-[#f2efe6] mt-1.5">
                {telemetry.reflexMs}ms
              </div>
            </div>
            <div className="p-5">
              <div className="spidey-mono text-[10px] uppercase tracking-[0.16em] text-[#f2efe6]/50">
                Swing Pace / Bpm
              </div>
              <div className="spidey-mono text-2xl sm:text-3xl text-[#ff3b2f] mt-1.5">
                {telemetry.pace} · {telemetry.senseBpm}
              </div>
            </div>
          </div>

          {/* 4-Step Engine Architecture Table */}
          <div>
            <div className="max-w-2xl mb-10">
              <p className="spidey-mono text-[11px] uppercase tracking-[0.18em] text-[#ff3b2f] mb-3">
                01 · Adaptive Engine Architecture
              </p>
              <h2
                id="how-heading"
                className="font-comic text-4xl sm:text-5xl lg:text-6xl tracking-wide text-[#f2efe6] leading-[1.08]"
              >
                An AI Game Master in your HUD.{' '}
                <span className="text-[#ff3b2f]">A multiverse at your back.</span>
              </h2>
            </div>

            <div className="spidey-glass divide-y divide-[#dc2626]/20 px-5 sm:px-8">
              {[
                {
                  step: '01',
                  title: 'Read the baseline',
                  cadence: 'First 2 Runs',
                  body: 'Web Swing and Spider-Sense quietly measure your reaction latency, combo streak, and anchor accuracy before altering difficulty.'
                },
                {
                  step: '02',
                  title: 'Separate reflex from movement',
                  cadence: 'Real-Time Calibration',
                  body: 'Struggling with late dodges while holding rooftop rhythm? The engine widens Spider-Sense reaction windows while keeping swing speed crisp.'
                },
                {
                  step: '03',
                  title: 'Ask Spidey mid-mission',
                  cadence: 'Live Companion',
                  body: 'Open the Spidey AI chat drawer anytime for Earth-616 context, tactical breakdowns, or issue citations when patterns escalate.'
                },
                {
                  step: '04',
                  title: 'Synchronize verified canon',
                  cadence: 'Cloud Dossier',
                  body: 'Every Fact Attack answer, Quote Match, and Rogue Dossier write directly into your permanent Canon Archives and Cloud Dossier.'
                }
              ].map((row) => (
                <div
                  key={row.step}
                  className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
                >
                  <div className="md:col-span-2 spidey-mono text-lg text-[#ff3b2f]">
                    {row.step}
                  </div>
                  <div className="md:col-span-4">
                    <h3 className="font-comic text-2xl tracking-wide text-[#f2efe6]">
                      {row.title}
                    </h3>
                    <span className="spidey-mono text-[11px] uppercase tracking-[0.14em] text-[#f2efe6]/50">
                      {row.cadence}
                    </span>
                  </div>
                  <p className="md:col-span-6 text-sm text-[#f2efe6]/75 leading-relaxed">
                    {row.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION: PROCEDURAL GAUNTLET BUILDER & DAILY BUGLE DISPATCH FORM
         ========================================================================= */}
      <section
        id="gauntlet-builder"
        aria-labelledby="builder-heading"
        className="relative z-10 border-t border-[#dc2626]/25 bg-[#050507]/45 backdrop-blur-sm py-16 sm:py-24 px-4 sm:px-8"
      >
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="spidey-mono text-[11px] uppercase tracking-[0.18em] text-[#ff3b2f] mb-3">
              02 · Custom Gauntlet Lab
            </p>
            <h2
              id="builder-heading"
              className="font-comic text-4xl sm:text-5xl lg:text-6xl tracking-wide text-[#f2efe6] leading-[1.08]"
            >
              Tune your gauntlet.{' '}
              <span className="text-[#ff3b2f]">Inspect the intensity curve.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Controls */}
            <div className="lg:col-span-5 spidey-glass p-5 sm:p-7 space-y-6">
              <div className="space-y-2.5">
                <span className="spidey-mono text-[11px] uppercase tracking-[0.14em] text-[#f2efe6]/60 block">
                  01 · Select Mission Mode
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {BUILDER_MODES.map((m) => {
                    const active = m.id === selectedMode;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setSelectedMode(m.id);
                        }}
                        className={`p-3 border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#ff3b2f] bg-[#dc2626]/22 text-[#f2efe6]'
                            : 'border-[#f2efe6]/14 bg-[#050507]/45 text-[#f2efe6]/70 hover:border-[#dc2626]/65 hover:text-[#f2efe6]'
                        }`}
                      >
                        <div className="spidey-mono text-[10px] text-[#ff3b2f] uppercase">
                          {m.shortTag}
                        </div>
                        <div className="text-xs sm:text-sm font-medium mt-0.5">
                          {m.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-[#f2efe6]/65 leading-relaxed pt-1">
                  {activeModeObj.description}
                </p>
              </div>

              {/* Stages Counter */}
              <div className="flex items-center justify-between pt-4 border-t border-[#dc2626]/20">
                <div>
                  <div className="text-sm text-[#f2efe6]">Gauntlet Length</div>
                  <div className="spidey-mono text-[11px] text-[#f2efe6]/50">
                    3 to 8 stages
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease stages"
                    onClick={() => {
                      playSound('click');
                      setStagesCount((s) => Math.max(3, s - 1));
                    }}
                    className="w-10 h-10 border border-[#f2efe6]/16 hover:border-[#ff3b2f] flex items-center justify-center text-[#f2efe6]/80 hover:text-[#ff3b2f] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="spidey-mono text-lg w-10 text-center text-[#f2efe6]">
                    {stagesCount}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase stages"
                    onClick={() => {
                      playSound('click');
                      setStagesCount((s) => Math.min(8, s + 1));
                    }}
                    className="w-10 h-10 border border-[#f2efe6]/16 hover:border-[#ff3b2f] flex items-center justify-center text-[#f2efe6]/80 hover:text-[#ff3b2f] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Skill Dial */}
              <div className="space-y-2 pt-4 border-t border-[#dc2626]/20">
                <div className="flex justify-between text-xs">
                  <span className="text-[#f2efe6]/75">AI Skill Dial</span>
                  <span className="spidey-mono text-[#ff3b2f]">Level {skillDial} / 10</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={skillDial}
                  onChange={(e) => setSkillDial(Number(e.target.value))}
                  aria-label="AI Skill Level"
                  className="spidey-range"
                />
              </div>

              {/* Velocity Dial */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#f2efe6]/75">Target Velocity</span>
                  <span className="spidey-mono text-[#f2efe6]">{targetSpeed} km/h</span>
                </div>
                <input
                  type="range"
                  min={65}
                  max={135}
                  value={targetSpeed}
                  onChange={(e) => setTargetSpeed(Number(e.target.value))}
                  aria-label="Target Velocity"
                  className="spidey-range"
                />
              </div>
            </div>

            {/* Right Visualization & Dispatch Form */}
            <div className="lg:col-span-7 spidey-glass p-5 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-[#dc2626]/20">
                <div>
                  <span className="spidey-mono text-[10px] uppercase tracking-[0.16em] text-[#ff3b2f]">
                    Projected Telemetry Curve
                  </span>
                  <h3 className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6] mt-0.5">
                    {activeModeObj.label} · Level {skillDial}
                  </h3>
                </div>
                <div className="flex items-center gap-5 spidey-mono text-xs">
                  <div>
                    <span className="text-[#f2efe6]/45 block text-[10px]">Reflex</span>
                    <span className="text-[#f2efe6]">{estimatedReactionMs}ms</span>
                  </div>
                  <div>
                    <span className="text-[#f2efe6]/45 block text-[10px]">Reward</span>
                    <span className="text-[#ff3b2f]">+{totalProjectedXp} XP</span>
                  </div>
                </div>
              </div>

              {/* Interactive 6-Bar Curve Chart */}
              <div>
                <div className="grid grid-cols-6 gap-3 h-40 items-end pt-4">
                  {stageProfile.map((bar, idx) => {
                    const selected = activeBarIndex === idx;
                    return (
                      <button
                        key={bar.stage}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setActiveBarIndex(idx);
                        }}
                        className="h-full flex flex-col justify-end items-center gap-2 group cursor-pointer"
                      >
                        <div className="w-full flex-1 flex items-end bg-[#050507]/50 border border-[#f2efe6]/12 p-1">
                          <div
                            className={`w-full transition-all duration-300 ${
                              selected
                                ? 'bg-[#ff3b2f]'
                                : 'bg-[#dc2626]/45 group-hover:bg-[#ff3b2f]/80'
                            }`}
                            style={{ height: `${bar.intensity}%` }}
                          />
                        </div>
                        <span
                          className={`spidey-mono text-[10px] ${
                            selected ? 'text-[#ff3b2f]' : 'text-[#f2efe6]/55'
                          }`}
                        >
                          {bar.stage}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 pt-3 border-t border-[#dc2626]/20 flex flex-wrap justify-between gap-2 text-xs text-[#f2efe6]/70 spidey-mono">
                  <span>
                    Selected: <strong className="text-[#f2efe6] font-normal">{stageProfile[activeBarIndex]?.label}</strong>
                  </span>
                  <span>
                    Intensity {stageProfile[activeBarIndex]?.intensity}% · {stageProfile[activeBarIndex]?.speed} km/h
                  </span>
                </div>
              </div>

              {/* Primary Launch + Dispatch Email Form */}
              <div className="pt-4 border-t border-[#dc2626]/20 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs sm:text-sm text-[#f2efe6]/75">
                    Lock <strong className="text-[#f2efe6] font-medium">{activeModeObj.label}</strong> at Level {skillDial}.
                  </span>
                  <button
                    type="button"
                    onClick={handleLaunchCustomGauntlet}
                    className="min-h-[44px] px-5 py-2.5 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] text-xs font-semibold tracking-wide flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Launch {activeModeObj.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleDispatchSubmit} noValidate className="pt-4 border-t border-[#dc2626]/20 space-y-2.5">
                  <label
                    htmlFor="bugle-dispatch-email"
                    className="spidey-mono text-[10px] uppercase tracking-[0.15em] text-[#f2efe6]/65 block"
                  >
                    Daily Bugle Gauntlet Dispatch · Receive custom seed code
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      ref={emailInputRef}
                      id="bugle-dispatch-email"
                      type="email"
                      value={dispatchEmail}
                      onChange={(e) => {
                        setDispatchEmail(e.target.value);
                        if (dispatchError) setDispatchError(null);
                      }}
                      onBlur={() => {
                        if (dispatchEmail.trim() && !validateEmail(dispatchEmail)) {
                          setDispatchError('Enter a valid email address for the dispatch.');
                        }
                      }}
                      placeholder="peter.parker@dailybugle.nyc"
                      aria-invalid={Boolean(dispatchError)}
                      className="flex-1 min-h-[44px] px-4 bg-[#050507]/70 border border-[#f2efe6]/18 focus:border-[#ff3b2f] text-[#f2efe6] placeholder:text-[#f2efe6]/30 text-sm outline-none"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] px-5 border border-[#dc2626]/65 hover:border-[#ff3b2f] hover:bg-[#dc2626]/20 bg-[#050507]/50 text-xs font-medium tracking-wide text-[#f2efe6] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Arm Briefing
                    </button>
                  </div>

                  <div aria-live="polite" className="min-h-[18px]">
                    {dispatchError && (
                      <p className="text-xs text-[#ff3b2f] flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{dispatchError}</span>
                      </p>
                    )}
                    {dispatchSuccess && (
                      <p className="text-xs text-[#f2efe6] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#ff3b2f] shrink-0" />
                        <span>{dispatchSuccess}</span>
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
          SECTION: INTERACTIVE HUD PREVIEW & QUICK-LAUNCH CARDS
         ========================================================================= */}
      <section
        aria-labelledby="hud-preview-heading"
        className="relative z-10 border-t border-[#dc2626]/25 bg-[#050507]/62 backdrop-blur-md py-16 sm:py-24 px-4 sm:px-8"
      >
        <div className="max-w-6xl mx-auto space-y-20">
          {/* Interactive HUD Inspector */}
          <div>
            <div className="max-w-xl mb-10">
              <p className="spidey-mono text-[11px] uppercase tracking-[0.18em] text-[#ff3b2f] mb-3">
                03 · In-Universe Telemetry Inspector
              </p>
              <h2
                id="hud-preview-heading"
                className="font-comic text-4xl sm:text-5xl lg:text-6xl tracking-wide text-[#f2efe6] leading-[1.08]"
              >
                Today&apos;s mission, in one glance.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Feature List & Stage Matrix */}
              <div className="lg:col-span-6 space-y-6">
                <div className="spidey-glass divide-y divide-[#dc2626]/20">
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
                        className={`w-full text-left py-4 px-4 flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                          active ? 'bg-[#dc2626]/20' : 'hover:bg-[#dc2626]/8'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <span
                            className={`spidey-mono text-xs pt-1 ${
                              active ? 'text-[#ff3b2f]' : 'text-[#f2efe6]/40'
                            }`}
                          >
                            {feat.num}
                          </span>
                          <div>
                            <div className="font-comic text-xl tracking-wide text-[#f2efe6]">
                              {feat.title}
                            </div>
                            <div className="text-xs text-[#f2efe6]/65 mt-0.5">
                              {feat.subtitle}
                            </div>
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 mt-1 transition-transform ${
                            active ? 'text-[#ff3b2f] translate-x-1' : 'text-[#f2efe6]/30'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3">
                  <span className="spidey-mono text-[10px] uppercase tracking-[0.16em] text-[#f2efe6]/50 block">
                    Quick Patrol Schedule · Select any stage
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
                          className={`p-3.5 border backdrop-blur-md text-left transition-colors cursor-pointer ${
                            selected
                              ? 'border-[#ff3b2f] bg-[#dc2626]/22'
                              : 'border-[#f2efe6]/14 bg-[#0a0a0d]/48 hover:border-[#dc2626]/65'
                          }`}
                        >
                          <div className="flex justify-between items-center spidey-mono text-[10px]">
                            <span className={selected ? 'text-[#ff3b2f]' : 'text-[#f2efe6]/55'}>
                              {stg.stage}
                            </span>
                            <span className="text-[#f2efe6]/50">{stg.duration}</span>
                          </div>
                          <div className="text-sm font-medium text-[#f2efe6] mt-1">
                            {stg.name}
                          </div>
                          <div className="text-xs text-[#f2efe6]/60 mt-0.5">
                            {stg.mode} · {stg.intensity}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Frosted Telemetry Panel */}
              <div className="lg:col-span-6 spidey-glass p-5 sm:p-7 space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-[#dc2626]/20">
                  <div>
                    <span className="spidey-mono text-[10px] uppercase tracking-[0.16em] text-[#ff3b2f] block">
                      Mask Telemetry · Active
                    </span>
                    <h3 className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6] mt-1">
                      {activeFeature.title}
                    </h3>
                  </div>
                  <Crosshair className="w-5 h-5 text-[#ff3b2f]" />
                </div>

                <div className="border border-[#dc2626]/25 bg-[#050507]/50 p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="spidey-mono text-[10px] text-[#ff3b2f] uppercase block">
                      {activeStage.stage} · {activeStage.mode}
                    </span>
                    <div className="text-base font-medium text-[#f2efe6] mt-0.5">
                      {activeStage.name}
                    </div>
                    <span className="spidey-mono text-xs text-[#f2efe6]/55">
                      {activeStage.intensity} · {activeStage.duration}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => goPage(activeStage.page)}
                    className="min-h-[40px] px-4 border border-[#ff3b2f] bg-[#dc2626]/25 hover:bg-[#dc2626] text-[#f2efe6] text-xs font-medium tracking-wide transition-colors cursor-pointer"
                  >
                    Start Stage →
                  </button>
                </div>

                <div className="border border-[#dc2626]/35 bg-[#050507]/55 p-4 space-y-1.5">
                  <div className="spidey-mono text-[10px] uppercase tracking-[0.14em] text-[#ff3b2f]">
                    {activeFeature.noteFrom}
                  </div>
                  <p className="text-sm text-[#f2efe6]/85 leading-relaxed">
                    &ldquo;{activeFeature.note}&rdquo;
                  </p>
                </div>

                <div className="space-y-3">
                  {activeFeature.stats.map((stat) => (
                    <div key={stat.label}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-[#f2efe6]/75">{stat.label}</span>
                        <span className="spidey-mono text-[#f2efe6]">{stat.value}/100</span>
                      </div>
                      <div className="w-full h-1 bg-[#f2efe6]/12">
                        <div
                          className="h-full bg-[#ff3b2f] transition-all duration-300"
                          style={{ width: `${stat.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#dc2626]/20 flex items-center justify-between gap-3">
                  <span className="spidey-mono text-[11px] text-[#f2efe6]/50">
                    Cloud Dossier Sync Ready
                  </span>
                  <button
                    type="button"
                    onClick={() => goPage(activeFeature.page)}
                    className="min-h-[40px] px-4 border border-[#f2efe6]/20 hover:border-[#ff3b2f] text-xs text-[#f2efe6] hover:text-[#ff3b2f] transition-colors cursor-pointer"
                  >
                    {activeFeature.ctaLabel} →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Field Reports + Direct Launch Cards */}
          <div className="pt-14 border-t border-[#dc2626]/25 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="spidey-mono text-[11px] uppercase tracking-[0.18em] text-[#ff3b2f] mb-2">
                  04 · Featured Missions &amp; Field Reports
                </p>
                <h2 className="font-comic text-4xl sm:text-5xl tracking-wide text-[#f2efe6]">
                  Pick a mode and press thwip.
                </h2>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => goPage('web_swing')}
                  className="spidey-glass min-h-[40px] px-3.5 text-xs text-[#f2efe6]/85 hover:text-[#ff3b2f] flex items-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-[#ff3b2f]" />
                  <span>Web Swing</span>
                </button>
                <button
                  type="button"
                  onClick={() => goPage('spider_sense_reaction')}
                  className="spidey-glass min-h-[40px] px-3.5 text-xs text-[#f2efe6]/85 hover:text-[#ff3b2f] flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#ff3b2f]" />
                  <span>Spider-Sense</span>
                </button>
                <button
                  type="button"
                  onClick={() => goPage('canon')}
                  className="spidey-glass min-h-[40px] px-3.5 text-xs text-[#f2efe6]/85 hover:text-[#ff3b2f] flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#ff3b2f]" />
                  <span>Canon Archives</span>
                </button>
                <button
                  type="button"
                  onClick={() => goPage('arcade')}
                  className="min-h-[40px] px-4 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-xs text-[#f2efe6] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span>Full 8-Game Arcade</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  id: 'cover-web-thrower',
                  tag: '01 · 3D Rooftop',
                  diff: 'Medium',
                  title: 'Web Thrower 3D',
                  desc: 'Sling pressurized webs at flying Goblin gliders over dark NYC rooftops.',
                  img: GAME_THUMB_WEB_THROWER,
                  likes: 940,
                  cta: 'Play 3D',
                  action: () => goPage('web_thrower')
                },
                {
                  id: 'cover-spider-id',
                  tag: '02 · Detective',
                  diff: 'Hard',
                  title: 'Identify Spiders',
                  desc: 'Inspect multiverse dossiers and match heroes from Earth-616 to 2099.',
                  img: GAME_THUMB_SPIDER_ID,
                  likes: 780,
                  cta: 'Play Match',
                  action: () => goPage('spider_id')
                },
                {
                  id: 'cover-arcade-hub',
                  tag: '03 · Adaptive Hub',
                  diff: 'All Modes',
                  title: 'Fact Attack & Arcade',
                  desc: 'Rapid-fire canon truths, quote sleuthing, Web Swing 3D, and Spider-Sense duels.',
                  img: GAME_THUMB_FACT_ATTACK,
                  likes: 1250,
                  cta: 'All Games',
                  action: () => goPage('arcade')
                }
              ].map((card) => (
                <article
                  key={card.id}
                  className="spidey-glass flex flex-col justify-between group"
                >
                  <div>
                    <div className="px-4 py-2.5 border-b border-[#dc2626]/20 flex items-center justify-between spidey-mono text-[10px] text-[#f2efe6]/55">
                      <span className="text-[#ff3b2f]">{card.tag}</span>
                      <span>{card.diff}</span>
                    </div>
                    <div className="h-44 overflow-hidden bg-[#050507] border-b border-[#dc2626]/20">
                      <img
                        src={card.img}
                        alt={card.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="font-comic text-2xl tracking-wide text-[#f2efe6]">{card.title}</h3>
                      <p className="text-xs sm:text-sm text-[#f2efe6]/70 mt-1.5 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 py-3 border-t border-[#dc2626]/20 flex items-center justify-between">
                    <LikeButton id={card.id} initialLikes={card.likes} label="Endorse" compact />
                    <button
                      type="button"
                      onClick={card.action}
                      className="min-h-[38px] px-4 border border-[#dc2626] bg-[#dc2626]/20 hover:bg-[#dc2626] text-xs text-[#f2efe6] transition-colors cursor-pointer"
                    >
                      {card.cta} →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
