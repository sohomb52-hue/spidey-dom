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
      <div className="spidey-glass p-6 sm:p-8 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            background:
              'radial-gradient(60% 80% at 88% 20%, rgba(220, 38, 38, 0.16), transparent 70%)'
          }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                THE SPIDER-ARCADE
              </span>
              <span className="text-[#f2efe6]/25" aria-hidden="true">/</span>
              <span className="spidey-mono text-[10px] text-[#f2efe6]/80">
                {arcadeGamesList.length} INTERACTIVE MODULES
              </span>
              <span className="text-[#f2efe6]/25" aria-hidden="true">/</span>
              <span className="spidey-mono text-[10px] text-[#f2efe6]/75 inline-flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-[#ff3b2f]" />
                AI GAME MASTER ACTIVE
              </span>
            </div>
            <h1 className="font-comic text-4xl sm:text-5xl lg:text-6xl text-[#f2efe6] tracking-wide leading-[1.04]">
              Spider-Verse Arcade Cabinet
            </h1>
            <p className="text-sm sm:text-base font-normal text-[#f2efe6]/75 mt-3 leading-relaxed">
              Four real-time Three.js 3D Manhattan environments paired with multiverse lore modules, calibrated continuously to your reaction latency and web-swing consistency.
            </p>
          </div>

          <div className="border border-[#dc2626]/35 bg-[#050507]/70 p-4 sm:p-5 min-w-[230px] flex-shrink-0">
            <span className="spidey-mono text-[10px] text-[#f2efe6]/55 block mb-1">
              CURRENT SCORE
            </span>
            <span className="spidey-mono text-3xl text-[#f2efe6] font-medium tabular-nums block">
              {score.toLocaleString()}
              <span className="text-xs text-[#ff3b2f] ml-1.5">PTS</span>
            </span>
            <div className="mt-3 pt-3 border-t border-[#dc2626]/20 flex justify-between spidey-mono text-[10px] text-[#f2efe6]/70">
              <span>
                STREAK <strong className="text-[#ff3b2f] ml-1">{streak}</strong>
              </span>
              <span>
                STARS <strong className="text-[#f2efe6] ml-1">{totalStars}/54</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Game Master Skill Profile Panel */}
      <div className="spidey-glass p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 border border-[#dc2626]/45 bg-[#140507]/75 flex items-center justify-center flex-shrink-0">
              <Brain className="w-5 h-5 text-[#ff3b2f]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="spidey-mono text-[10px] text-[#ff3b2f] inline-flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  AI GAME MASTER TELEMETRY
                </span>
                <span className="text-[#f2efe6]/25" aria-hidden="true">/</span>
                <span className="spidey-mono text-[10px] text-[#f2efe6]/85">
                  RANK {skillProfile.adaptiveRank.toUpperCase()} · LVL {skillProfile.skillLevel}/10
                </span>
                {skillProfile.recentTrend === 'struggling' && (
                  <span className="spidey-mono text-[10px] text-[#ff3b2f] border border-[#dc2626]/50 px-2 py-0.5">
                    SPIDER-SENSE ASSIST ENGAGED
                  </span>
                )}
                {skillProfile.recentTrend === 'dominating' && (
                  <span className="spidey-mono text-[10px] text-[#ff3b2f] border border-[#ff3b2f]/60 px-2 py-0.5">
                    HIGH-INTENSITY CHALLENGES ACTIVE
                  </span>
                )}
              </div>
              <h2 className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6] mt-1.5">
                Adaptive Difficulty Target: Level {skillProfile.currentDifficulty}/10 · {Math.round(skillProfile.confidence * 100)}% Confidence
              </h2>
              <p className="text-xs font-normal text-[#f2efe6]/65 mt-1">
                Evaluates reaction latency ({skillProfile.averageReactionMs}ms), swing momentum combos ({skillProfile.bestCombo}x), and completion accuracy ({skillProfile.performanceScore}%).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="grid grid-cols-3 border border-[#dc2626]/30 bg-[#050507]/70 divide-x divide-[#dc2626]/20 min-w-[250px]">
              <div className="px-3 py-2 text-center">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">REACTION</span>
                <span className="spidey-mono text-sm text-[#ff3b2f]">{skillProfile.reactionSkill}/10</span>
                <span className="spidey-mono text-[9px] text-[#f2efe6]/45 block">{skillProfile.averageReactionMs}ms</span>
              </div>
              <div className="px-3 py-2 text-center">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">MOVEMENT</span>
                <span className="spidey-mono text-sm text-[#f2efe6]">{skillProfile.movementSkill}/10</span>
                <span className="spidey-mono text-[9px] text-[#f2efe6]/45 block">SWING FIT</span>
              </div>
              <div className="px-3 py-2 text-center">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">CONSISTENCY</span>
                <span className="spidey-mono text-sm text-[#ff3b2f]">{skillProfile.consistency}/10</span>
                <span className="spidey-mono text-[9px] text-[#f2efe6]/45 block">{skillProfile.performanceScore}%</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playSound('click');
                setShowTelemetryModal(true);
              }}
              className="min-h-[44px] border border-[#dc2626]/40 hover:border-[#ff3b2f] bg-[#050507]/65 hover:bg-[#dc2626]/20 text-[#f2efe6] px-4 py-2 spidey-mono text-[10px] inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Info className="w-3.5 h-3.5 text-[#ff3b2f]" />
              <span>INSPECT ENGINE</span>
            </button>
          </div>
        </div>
      </div>

      {/* Personalized Daily Challenge Banner */}
      <div className="spidey-glass p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 border border-[#dc2626]/45 bg-[#140507]/75 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5 text-[#ff3b2f]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                  DAILY BOUNTY · {personalizedDaily.dateKey}
                </span>
                <span className="text-[#f2efe6]/25" aria-hidden="true">/</span>
                <span className="spidey-mono text-[10px] text-[#f2efe6]">
                  +{personalizedDaily.xpReward} XP
                </span>
                <span className="text-[#f2efe6]/25" aria-hidden="true">/</span>
                <span className="spidey-mono text-[10px] text-[#f2efe6]/55">
                  TAILORED TO PROFILE
                </span>
              </div>
              <h3 className="font-comic text-2xl tracking-wide text-[#f2efe6] mt-1">
                {personalizedDaily.title}: {personalizedDaily.objective}
              </h3>
              <p className="text-xs font-normal text-[#f2efe6]/70 mt-1">
                Condition: <span className="text-[#f2efe6]">{personalizedDaily.targetMetric} ({personalizedDaily.targetValue} {personalizedDaily.targetUnit})</span> · Tip: <span className="text-[#ff3b2f]">{personalizedDaily.tacticalTip}</span>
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
            className="min-h-[44px] border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] px-5 py-2.5 spidey-mono text-[10px] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors flex-shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>LAUNCH DAILY MISSION</span>
          </button>
        </div>
      </div>

      {/* Custom Modifier Generator */}
      <div className="spidey-glass p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <span className="spidey-mono text-[10px] text-[#ff3b2f] border border-[#dc2626]/45 bg-[#050507]/65 px-2 py-1 flex-shrink-0">
            MOD
          </span>
          <div>
            <span className="spidey-mono text-[10px] text-[#f2efe6]/55 block">
              CUSTOM MULTIVERSE MODIFIER
            </span>
            <p className="text-xs sm:text-sm font-normal text-[#f2efe6]/85 mt-0.5">
              {customModifier || 'Roll a dynamic gameplay modifier to apply custom speed and multiplier rules.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRollModifier}
          disabled={isRollingModifier}
          className="min-h-[44px] border border-[#dc2626]/45 hover:border-[#ff3b2f] bg-[#050507]/70 text-[#f2efe6] px-4 py-2 spidey-mono text-[10px] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors flex-shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#ff3b2f] ${isRollingModifier ? 'animate-spin' : ''}`} />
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
              <div className="h-full spidey-glass p-5 flex flex-col justify-between transition-colors duration-200">
                <div>
                  <div className="flex justify-between items-center gap-2 mb-3">
                    <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                      #{game.number} · {game.category}
                    </span>
                    <div className="flex items-center gap-2">
                      {gameStars !== null && (
                        <span className="spidey-mono text-[10px] text-[#ff3b2f] border border-[#dc2626]/40 bg-[#050507]/60 px-2 py-0.5">
                          ★ {gameStars}/18
                        </span>
                      )}
                      <span
                        className={`spidey-mono text-[10px] px-2 py-0.5 border ${
                          game.difficulty === 'EXTREME'
                            ? 'border-[#ff3b2f]/65 text-[#ff3b2f]'
                            : game.difficulty === 'HARD'
                            ? 'border-[#dc2626]/50 text-[#f2efe6]'
                            : 'border-[#f2efe6]/25 text-[#f2efe6]/75'
                        }`}
                      >
                        {game.difficulty}
                      </span>
                    </div>
                  </div>

                  {/* Game Artwork Preview */}
                  <div className="border border-[#dc2626]/30 overflow-hidden mb-4 bg-[#050507] relative h-44">
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover opacity-90 hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute top-2.5 right-2.5 bg-[#050507]/85 border border-[#dc2626]/35 px-2 py-1 text-base">
                      {game.icon}
                    </div>

                    {(isSwing || isSense) && (
                      <div className="absolute bottom-2.5 left-2.5 bg-[#050507]/90 border border-[#dc2626]/45 text-[#ff3b2f] spidey-mono text-[9px] px-2 py-1 inline-flex items-center gap-1">
                        <Zap className="w-3 h-3" />
                        <span>AI ADAPTIVE</span>
                      </div>
                    )}
                    {isThrower && (
                      <div className="absolute bottom-2.5 left-2.5 bg-[#050507]/90 border border-[#dc2626]/45 text-[#ff3b2f] spidey-mono text-[9px] px-2 py-1">
                        6 STAGES · 3D
                      </div>
                    )}
                  </div>

                  <div className="mb-4 pb-3 border-b border-[#dc2626]/20 flex justify-between items-center">
                    <span className="spidey-mono text-[9px] text-[#f2efe6]/50">
                      MODULE ENDORSEMENTS
                    </span>
                    <LikeButton
                      id={`arcade-game-${game.id}`}
                      initialLikes={1800 + parseInt(game.number, 10) * 160}
                      label="LIKE"
                      compact
                    />
                  </div>

                  <h3 className="font-comic text-2xl tracking-wide text-[#f2efe6] leading-snug">
                    {game.title}
                  </h3>
                  <p className="spidey-mono text-[10px] text-[#ff3b2f] mt-1">
                    {game.tagline}
                  </p>

                  <div className="flex flex-wrap gap-1.5 my-4">
                    {game.features.map((feat, idx) => (
                      <span
                        key={idx}
                        className="border border-[#dc2626]/25 bg-[#050507]/60 text-[#f2efe6]/75 spidey-mono text-[9px] px-2 py-0.5"
                      >
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#dc2626]/20 mt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      playSound('thwip');
                      onTriggerWeb(e);
                      onLaunchGame(game.page, game.triviaSubMode);
                    }}
                    className="w-full min-h-[44px] border border-[#ff3b2f] bg-[#dc2626]/20 hover:bg-[#dc2626] text-[#f2efe6] py-2.5 px-4 spidey-mono text-[10px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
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
          className="fixed inset-0 bg-[#050507]/85 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowTelemetryModal(false);
          }}
        >
          <div className="spidey-glass bg-[#0a0a0d]/85 max-w-2xl w-full p-6 sm:p-8 relative space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#dc2626]/25 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-[#140507] border border-[#dc2626]/45 flex items-center justify-center">
                  <Brain className="w-4 h-4 text-[#ff3b2f]" />
                </div>
                <div>
                  <span className="spidey-mono text-[9px] text-[#ff3b2f] block">
                    ADAPTIVE TELEMETRY ENGINE
                  </span>
                  <h3 id="telemetry-modal-title" className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6]">
                    AI Game Master Diagnostics
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowTelemetryModal(false)}
                aria-label="Close telemetry modal"
                className="min-w-[44px] min-h-[44px] border border-[#dc2626]/35 hover:border-[#ff3b2f] text-[#f2efe6]/80 hover:text-[#ff3b2f] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm font-normal text-[#f2efe6]/75 leading-relaxed">
              The AI Game Master continuously samples reaction timing and combo precision without interrupting deterministic 60 FPS WebGL rendering. All challenge parameters are schema-clamped.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#dc2626]/30 bg-[#050507]/75 divide-y sm:divide-y-0 sm:divide-x divide-[#dc2626]/20">
              <div className="text-center p-3">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">SKILL LEVEL</span>
                <span className="spidey-mono text-2xl text-[#ff3b2f]">{skillProfile.skillLevel}/10</span>
                <span className="spidey-mono text-[9px] text-[#f2efe6]/45 block">OVERALL</span>
              </div>
              <div className="text-center p-3">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">REACTION</span>
                <span className="spidey-mono text-2xl text-[#f2efe6]">{skillProfile.reactionSkill}/10</span>
                <span className="spidey-mono text-[9px] text-[#f2efe6]/45 block">{skillProfile.averageReactionMs}ms avg</span>
              </div>
              <div className="text-center p-3">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">MOVEMENT</span>
                <span className="spidey-mono text-2xl text-[#f2efe6]">{skillProfile.movementSkill}/10</span>
                <span className="spidey-mono text-[9px] text-[#f2efe6]/45 block">MOMENTUM</span>
              </div>
              <div className="text-center p-3">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">CONSISTENCY</span>
                <span className="spidey-mono text-2xl text-[#ff3b2f]">{skillProfile.consistency}/10</span>
                <span className="spidey-mono text-[9px] text-[#f2efe6]/45 block">{skillProfile.performanceScore}% RATE</span>
              </div>
            </div>

            <div className="space-y-3 text-xs font-normal text-[#f2efe6]/80">
              <div className="border border-[#dc2626]/25 p-4 bg-[#050507]/60">
                <h4 className="spidey-mono text-[10px] text-[#ff3b2f] flex items-center gap-2 mb-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  ANTI-FRUSTRATION SUBSYSTEM
                </h4>
                <p className="leading-relaxed">
                  Consecutive retries smoothly widen anchor lock radii and moderate hazard velocity while activating a Spider-Sense recovery shield.
                </p>
              </div>

              <div className="border border-[#dc2626]/25 p-4 bg-[#050507]/60">
                <h4 className="spidey-mono text-[10px] text-[#ff3b2f] flex items-center gap-2 mb-1.5">
                  <Zap className="w-4 h-4" />
                  ANTI-BOREDOM DYNAMIC SEQUENCES
                </h4>
                <p className="leading-relaxed">
                  High accuracy streaks introduce Drone Ambush, Spider-Sense Overload, and Rooftop Precision bursts with tightened reaction windows.
                </p>
              </div>

              <div className="border border-[#dc2626]/25 p-4 bg-[#050507]/60">
                <h4 className="spidey-mono text-[10px] text-[#f2efe6] flex items-center gap-2 mb-1.5">
                  <Activity className="w-4 h-4 text-[#ff3b2f]" />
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
                className="min-h-[44px] border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] px-5 py-2 spidey-mono text-[10px] cursor-pointer transition-colors"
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
