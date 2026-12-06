/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { arcadeGamesList } from '../../data/spiderCharactersData';
import { ArcadeGame, WebPageId, GameMode } from '../../types';
import { playSound } from '../../utils/audio';
import { useSpiderAuth } from '../../context/AuthContext';
import { LikeButton } from '../common/LikeButton';
import { ComicTiltCard } from '../ComicTiltCard';
import {
  loadGameMasterProfile,
  generatePersonalizedDailyChallenge,
  DEFAULT_SKILL_PROFILE
} from '../../utils/aiGameMaster';
import { PlayerSkillProfile } from '../../types/gameMaster';
import {
  Zap,
  Play,
  Calendar,
  ShieldCheck,
  RefreshCw,
  Brain,
  Activity,
  Info,
  X
} from 'lucide-react';

interface ArcadePageProps {
  onLaunchGame: (page: WebPageId, triviaMode?: GameMode) => void;
  onTriggerWeb: (e: React.MouseEvent) => void;
  score: number;
  streak: number;
}

export const ArcadePage: React.FC<ArcadePageProps> = ({
  onLaunchGame,
  onTriggerWeb,
  score,
  streak
}) => {
  const { userProfile } = useSpiderAuth();
  const [skillProfile, setSkillProfile] = useState<PlayerSkillProfile>(DEFAULT_SKILL_PROFILE as PlayerSkillProfile);
  const [showTelemetryModal, setShowTelemetryModal] = useState<boolean>(false);
  const [customModifier, setCustomModifier] = useState<string | null>(null);
  const [isRollingModifier, setIsRollingModifier] = useState<boolean>(false);

  // Load latest AI Game Master profile
  useEffect(() => {
    loadGameMasterProfile(userProfile?.id).then((profile) => {
      setSkillProfile(profile as PlayerSkillProfile);
    });
  }, [userProfile?.id]);

  // Close telemetry modal on Escape
  useEffect(() => {
    if (!showTelemetryModal) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowTelemetryModal(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showTelemetryModal]);

  // Compute Personalized Daily Challenge tailored to player skill profile
  const personalizedDaily = useMemo(() => {
    return generatePersonalizedDailyChallenge(skillProfile);
  }, [skillProfile]);

  // Read level progress from localStorage for display badges
  const swingProgress = useMemo(() => {
    try {
      const saved = localStorage.getItem('spider_web_swing_levels_v2');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { 1: { unlocked: true, stars: 0, bestScore: 0 } };
  }, []);

  const senseProgress = useMemo(() => {
    try {
      const saved = localStorage.getItem('spider_sense_reaction_levels_v2');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { 1: { unlocked: true, stars: 0, bestScore: 0 } };
  }, []);

  const throwerProgress = useMemo(() => {
    try {
      const saved = localStorage.getItem('spider_web_thrower_levels_v2');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { 1: { unlocked: true, stars: 0, bestScore: 0 } };
  }, []);

  const swingStars = Object.values(swingProgress).reduce((acc: number, curr: any) => acc + (curr.stars || 0), 0);
  const senseStars = Object.values(senseProgress).reduce((acc: number, curr: any) => acc + (curr.stars || 0), 0);
  const throwerStars = Object.values(throwerProgress).reduce((acc: number, curr: any) => acc + (curr.stars || 0), 0);
  const totalStars = swingStars + senseStars + throwerStars;

  const handleRollModifier = () => {
    playSound('thwip');
    setIsRollingModifier(true);

    const modifiers = [
      'Hypersonic Glider Sprint — Obstacle velocity +25%, score multiplier 2.0x',
      'Low-Gravity Silk Float — Suspension duration +40%, token value +50%',
      'Double Pumpkin Barrage — Hazard density doubled, bonus +300 XP',
      'Sub-Second Reflex Crisis — Reaction window halved, perfect dodge 3.0x',
      'Multiverse Rift Anomaly — Chromatic sky oscillation, unlimited burst boost',
    ];

    setTimeout(() => {
      const rolled = modifiers[Math.floor(Math.random() * modifiers.length)];
      setCustomModifier(rolled);
      setIsRollingModifier(false);
      playSound('unlock');
    }, 450);
  };

  return (
    <section className="space-y-6" id="arcade-portal" aria-label="Spider-Verse 3D Arcade Cabinet">
      {/* Header Hero Strip */}
      <div className="border border-white/14 bg-[#0a1729]/85 backdrop-blur-md p-6 sm:p-8 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            background:
              'radial-gradient(60% 80% at 88% 20%, rgba(143, 195, 230, 0.12), transparent 70%)'
          }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="haplo-mono text-[10px] text-[#ffb02e]">
                THE SPIDER-ARCADE
              </span>
              <span className="text-white/25" aria-hidden="true">/</span>
              <span className="haplo-mono text-[10px] text-[#8fc3e6]">
                {arcadeGamesList.length} INTERACTIVE MODULES
              </span>
              <span className="text-white/25" aria-hidden="true">/</span>
              <span className="haplo-mono text-[10px] text-white/70 inline-flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-[#8fc3e6]" />
                AI GAME MASTER ACTIVE
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-light text-white tracking-tight leading-[1.08]">
              Spider-Verse Arcade Cabinet
            </h1>
            <p className="text-sm sm:text-base font-light text-white/70 mt-3 leading-relaxed">
              Four real-time Three.js 3D Manhattan environments paired with multiverse lore modules, calibrated continuously to your reaction latency and web-swing consistency.
            </p>
          </div>

          <div className="border border-white/14 bg-[#060b14]/90 p-4 sm:p-5 min-w-[230px] flex-shrink-0">
            <span className="haplo-mono text-[10px] text-white/50 block mb-1">
              CURRENT SCORE
            </span>
            <span className="haplo-mono text-3xl text-white font-medium tabular-nums block">
              {score.toLocaleString()}
              <span className="text-xs text-[#8fc3e6] ml-1.5">PTS</span>
            </span>
            <div className="mt-3 pt-3 border-t border-white/10 flex justify-between haplo-mono text-[10px] text-white/65">
              <span>
                STREAK <strong className="text-[#ffb02e] ml-1">{streak}</strong>
              </span>
              <span>
                STARS <strong className="text-[#8fc3e6] ml-1">{totalStars}/54</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Game Master Skill Profile Panel */}
      <div className="border border-white/14 bg-[#0a1729]/75 backdrop-blur-md p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 border border-[#8fc3e6]/40 bg-[#0d1f38] flex items-center justify-center flex-shrink-0">
              <Brain className="w-5 h-5 text-[#8fc3e6]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="haplo-mono text-[10px] text-[#8fc3e6] inline-flex items-center gap-1">
                  <Zap className="w-3 h-3 text-[#ffb02e]" />
                  AI GAME MASTER TELEMETRY
                </span>
                <span className="text-white/25" aria-hidden="true">/</span>
                <span className="haplo-mono text-[10px] text-[#ffb02e]">
                  RANK {skillProfile.adaptiveRank.toUpperCase()} · LVL {skillProfile.skillLevel}/10
                </span>
                {skillProfile.recentTrend === 'struggling' && (
                  <span className="haplo-mono text-[10px] text-[#ffb02e] border border-[#ffb02e]/40 px-2 py-0.5">
                    SPIDER-SENSE ASSIST ENGAGED
                  </span>
                )}
                {skillProfile.recentTrend === 'dominating' && (
                  <span className="haplo-mono text-[10px] text-[#ef4444] border border-[#ef4444]/40 px-2 py-0.5">
                    HIGH-INTENSITY CHALLENGES ACTIVE
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-normal text-white mt-1.5">
                Adaptive Difficulty Target: Level {skillProfile.currentDifficulty}/10 · {Math.round(skillProfile.confidence * 100)}% Confidence
              </h2>
              <p className="text-xs font-light text-white/60 mt-1">
                Evaluates reaction latency ({skillProfile.averageReactionMs}ms), swing momentum combos ({skillProfile.bestCombo}x), and completion accuracy ({skillProfile.performanceScore}%).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="grid grid-cols-3 border border-white/14 bg-[#060b14]/85 divide-x divide-white/10 min-w-[250px]">
              <div className="px-3 py-2 text-center">
                <span className="haplo-mono text-[9px] text-white/45 block">REACTION</span>
                <span className="haplo-mono text-sm text-[#8fc3e6]">{skillProfile.reactionSkill}/10</span>
                <span className="haplo-mono text-[9px] text-white/40 block">{skillProfile.averageReactionMs}ms</span>
              </div>
              <div className="px-3 py-2 text-center">
                <span className="haplo-mono text-[9px] text-white/45 block">MOVEMENT</span>
                <span className="haplo-mono text-sm text-[#ffb02e]">{skillProfile.movementSkill}/10</span>
                <span className="haplo-mono text-[9px] text-white/40 block">SWING FIT</span>
              </div>
              <div className="px-3 py-2 text-center">
                <span className="haplo-mono text-[9px] text-white/45 block">CONSISTENCY</span>
                <span className="haplo-mono text-sm text-[#8fc3e6]">{skillProfile.consistency}/10</span>
                <span className="haplo-mono text-[9px] text-white/40 block">{skillProfile.performanceScore}%</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playSound('click');
                setShowTelemetryModal(true);
              }}
              className="min-h-[44px] border border-white/25 hover:border-[#8fc3e6] bg-[#060b14]/60 hover:bg-[#8fc3e6]/10 text-white px-4 py-2 haplo-mono text-[10px] inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Info className="w-3.5 h-3.5 text-[#8fc3e6]" />
              <span>INSPECT ENGINE</span>
            </button>
          </div>
        </div>
      </div>

      {/* Personalized Daily Challenge Banner */}
      <div className="border border-white/14 bg-[#0a1729]/70 backdrop-blur-md p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 border border-[#ffb02e]/40 bg-[#0d1f38] flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5 text-[#ffb02e]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="haplo-mono text-[10px] text-[#ffb02e]">
                  DAILY BOUNTY · {personalizedDaily.dateKey}
                </span>
                <span className="text-white/25" aria-hidden="true">/</span>
                <span className="haplo-mono text-[10px] text-[#8fc3e6]">
                  +{personalizedDaily.xpReward} XP
                </span>
                <span className="text-white/25" aria-hidden="true">/</span>
                <span className="haplo-mono text-[10px] text-white/55">
                  TAILORED TO PROFILE
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-normal text-white mt-1">
                {personalizedDaily.title}: {personalizedDaily.objective}
              </h3>
              <p className="text-xs font-light text-white/65 mt-1">
                Condition: <span className="text-white/90">{personalizedDaily.targetMetric} ({personalizedDaily.targetValue} {personalizedDaily.targetUnit})</span> · Tip: <span className="text-[#8fc3e6]">{personalizedDaily.tacticalTip}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              playSound('thwip');
              onTriggerWeb(e);
              onLaunchGame(personalizedDaily.gameId === 'web_swing' ? 'web_swing' : 'spider_sense_reaction');
            }}
            className="min-h-[44px] border border-[#8fc3e6] bg-[#8fc3e6]/12 hover:bg-[#8fc3e6] text-white hover:text-[#060b14] px-5 py-2.5 haplo-mono text-[10px] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors flex-shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>LAUNCH DAILY MISSION</span>
          </button>
        </div>
      </div>

      {/* Custom Modifier Generator */}
      <div className="border border-white/14 bg-[#060b14]/85 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <span className="haplo-mono text-[10px] text-[#ffb02e] border border-[#ffb02e]/35 px-2 py-1 flex-shrink-0">
            MOD
          </span>
          <div>
            <span className="haplo-mono text-[10px] text-white/45 block">
              CUSTOM MULTIVERSE MODIFIER
            </span>
            <p className="text-xs sm:text-sm font-light text-white/85 mt-0.5">
              {customModifier || 'Roll a dynamic gameplay modifier to apply custom speed and multiplier rules.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRollModifier}
          disabled={isRollingModifier}
          className="min-h-[44px] border border-white/25 hover:border-[#8fc3e6] bg-[#0a1729] text-white px-4 py-2 haplo-mono text-[10px] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors flex-shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#8fc3e6] ${isRollingModifier ? 'animate-spin' : ''}`} />
          <span>{isRollingModifier ? 'GENERATING...' : 'ROLL MODIFIER'}</span>
        </button>
      </div>

      {/* Arcade Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {arcadeGamesList.map((game: ArcadeGame) => {
          const isSwing = game.id === 'web_swing';
          const isSense = game.id === 'spider_sense_reaction';
          const isThrower = game.id === 'web_thrower';
          const gameStars = isSwing ? swingStars : isSense ? senseStars : isThrower ? throwerStars : null;

          return (
            <ComicTiltCard
              key={game.id}
              maxTilt={8}
              scaleOnHover={1.015}
              className="h-full"
            >
              <div className="h-full border border-white/14 bg-[#0a1729]/80 hover:border-[#8fc3e6]/60 p-5 flex flex-col justify-between transition-colors duration-200">
                <div>
                  <div className="flex justify-between items-center gap-2 mb-3">
                    <span className="haplo-mono text-[10px] text-[#8fc3e6]">
                      #{game.number} · {game.category}
                    </span>
                    <div className="flex items-center gap-2">
                      {gameStars !== null && (
                        <span className="haplo-mono text-[10px] text-[#ffb02e] border border-[#ffb02e]/35 px-2 py-0.5">
                          ★ {gameStars}/18
                        </span>
                      )}
                      <span
                        className={`haplo-mono text-[10px] px-2 py-0.5 border ${
                          game.difficulty === 'EXTREME'
                            ? 'border-[#ef4444]/50 text-[#ef4444]'
                            : game.difficulty === 'HARD'
                            ? 'border-[#ffb02e]/50 text-[#ffb02e]'
                            : 'border-white/25 text-white/75'
                        }`}
                      >
                        {game.difficulty}
                      </span>
                    </div>
                  </div>

                  {/* Game Artwork Preview */}
                  <div className="border border-white/14 overflow-hidden mb-4 bg-[#060b14] relative h-44">
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover opacity-90 hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute top-2.5 right-2.5 bg-[#060b14]/85 border border-white/20 px-2 py-1 text-base">
                      {game.icon}
                    </div>

                    {(isSwing || isSense) && (
                      <div className="absolute bottom-2.5 left-2.5 bg-[#060b14]/90 border border-[#8fc3e6]/45 text-[#8fc3e6] haplo-mono text-[9px] px-2 py-1 inline-flex items-center gap-1">
                        <Zap className="w-3 h-3 text-[#ffb02e]" />
                        <span>AI ADAPTIVE</span>
                      </div>
                    )}
                    {isThrower && (
                      <div className="absolute bottom-2.5 left-2.5 bg-[#060b14]/90 border border-[#8fc3e6]/45 text-[#8fc3e6] haplo-mono text-[9px] px-2 py-1">
                        6 STAGES · 3D
                      </div>
                    )}
                  </div>

                  <div className="mb-4 pb-3 border-b border-white/10 flex justify-between items-center">
                    <span className="haplo-mono text-[9px] text-white/45">
                      MODULE ENDORSEMENTS
                    </span>
                    <LikeButton
                      id={`arcade-game-${game.id}`}
                      initialLikes={1800 + parseInt(game.number, 10) * 160}
                      label="LIKE"
                      compact
                    />
                  </div>

                  <h3 className="text-lg font-normal text-white leading-snug">
                    {game.title}
                  </h3>
                  <p className="haplo-mono text-[10px] text-[#8fc3e6] mt-1">
                    {game.tagline}
                  </p>

                  <div className="flex flex-wrap gap-1.5 my-4">
                    {game.features.map((feat, idx) => (
                      <span
                        key={idx}
                        className="border border-white/14 bg-[#060b14]/70 text-white/70 haplo-mono text-[9px] px-2 py-0.5"
                      >
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 mt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      playSound('thwip');
                      onTriggerWeb(e);
                      onLaunchGame(game.page, game.triviaSubMode);
                    }}
                    className="w-full min-h-[44px] border border-[#8fc3e6] bg-[#8fc3e6]/10 hover:bg-[#8fc3e6] text-white hover:text-[#060b14] py-2.5 px-4 haplo-mono text-[10px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>LAUNCH MODULE #{game.number}</span>
                  </button>
                </div>
              </div>
            </ComicTiltCard>
          );
        })}
      </div>

      {/* AI Game Master Telemetry Modal */}
      {showTelemetryModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="telemetry-modal-title"
          className="fixed inset-0 bg-[#060b14]/85 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowTelemetryModal(false);
          }}
        >
          <div className="bg-[#0a1729] border border-white/18 max-w-2xl w-full p-6 sm:p-8 relative space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/12 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-[#0d1f38] border border-[#8fc3e6]/40 flex items-center justify-center">
                  <Brain className="w-4 h-4 text-[#8fc3e6]" />
                </div>
                <div>
                  <span className="haplo-mono text-[9px] text-[#8fc3e6] block">
                    ADAPTIVE TELEMETRY ENGINE
                  </span>
                  <h3 id="telemetry-modal-title" className="text-lg sm:text-xl font-light text-white">
                    AI Game Master Diagnostics
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowTelemetryModal(false)}
                aria-label="Close telemetry modal"
                className="min-w-[44px] min-h-[44px] border border-white/20 hover:border-[#8fc3e6] text-white/75 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm font-light text-white/70 leading-relaxed">
              The AI Game Master continuously samples reaction timing and combo precision without interrupting deterministic 60 FPS WebGL rendering. All challenge parameters are schema-clamped.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/14 bg-[#060b14] divide-y sm:divide-y-0 sm:divide-x divide-white/10">
              <div className="text-center p-3">
                <span className="haplo-mono text-[9px] text-white/45 block">SKILL LEVEL</span>
                <span className="haplo-mono text-2xl text-[#ffb02e]">{skillProfile.skillLevel}/10</span>
                <span className="haplo-mono text-[9px] text-white/40 block">OVERALL</span>
              </div>
              <div className="text-center p-3">
                <span className="haplo-mono text-[9px] text-white/45 block">REACTION</span>
                <span className="haplo-mono text-2xl text-[#8fc3e6]">{skillProfile.reactionSkill}/10</span>
                <span className="haplo-mono text-[9px] text-white/40 block">{skillProfile.averageReactionMs}ms avg</span>
              </div>
              <div className="text-center p-3">
                <span className="haplo-mono text-[9px] text-white/45 block">MOVEMENT</span>
                <span className="haplo-mono text-2xl text-white">{skillProfile.movementSkill}/10</span>
                <span className="haplo-mono text-[9px] text-white/40 block">MOMENTUM</span>
              </div>
              <div className="text-center p-3">
                <span className="haplo-mono text-[9px] text-white/45 block">CONSISTENCY</span>
                <span className="haplo-mono text-2xl text-[#8fc3e6]">{skillProfile.consistency}/10</span>
                <span className="haplo-mono text-[9px] text-white/40 block">{skillProfile.performanceScore}% RATE</span>
              </div>
            </div>

            <div className="space-y-3 text-xs font-light text-white/75">
              <div className="border border-white/12 p-4 bg-[#060b14]/70">
                <h4 className="haplo-mono text-[10px] text-[#8fc3e6] flex items-center gap-2 mb-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  ANTI-FRUSTRATION SUBSYSTEM
                </h4>
                <p className="leading-relaxed">
                  Consecutive retries smoothly widen anchor lock radii and moderate hazard velocity while activating a Spider-Sense recovery shield.
                </p>
              </div>

              <div className="border border-white/12 p-4 bg-[#060b14]/70">
                <h4 className="haplo-mono text-[10px] text-[#ffb02e] flex items-center gap-2 mb-1.5">
                  <Zap className="w-4 h-4" />
                  ANTI-BOREDOM DYNAMIC SEQUENCES
                </h4>
                <p className="leading-relaxed">
                  High accuracy streaks introduce Drone Ambush, Spider-Sense Overload, and Rooftop Precision bursts with tightened reaction windows.
                </p>
              </div>

              <div className="border border-white/12 p-4 bg-[#060b14]/70">
                <h4 className="haplo-mono text-[10px] text-white flex items-center gap-2 mb-1.5">
                  <Activity className="w-4 h-4 text-[#8fc3e6]" />
                  HYBRID LOCAL + GEMINI CALIBRATION
                </h4>
                <p className="leading-relaxed">
                  Local telemetry handles instant between-attempt tuning while Gemini synthesizes multi-session patterns with zero per-frame network blocking.
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowTelemetryModal(false)}
                className="min-h-[44px] border border-[#8fc3e6] bg-[#8fc3e6]/10 hover:bg-[#8fc3e6] text-white hover:text-[#060b14] px-5 py-2 haplo-mono text-[10px] cursor-pointer transition-colors"
              >
                CLOSE DIAGNOSTICS
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
