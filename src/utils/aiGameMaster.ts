/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  PlayerSkillProfile,
  GamePerformanceMetrics,
  AdaptiveLevelChallenge,
  PersonalizedDailyChallenge,
  ChallengeType,
  AdaptiveRank
} from '../types/gameMaster';
import { db } from '../firebase/config';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const LOCAL_STORAGE_PROFILE_KEY = 'spider_ai_game_master_profile_v2';
const LOCAL_STORAGE_CHALLENGE_CACHE = 'spider_ai_game_master_challenge_cache_v2';

export const DEFAULT_SKILL_PROFILE: PlayerSkillProfile = {
  skillLevel: 5,
  confidence: 0.5,
  reactionSkill: 5,
  movementSkill: 5,
  consistency: 5,
  currentDifficulty: 5,
  performanceScore: 50,
  adaptiveRank: 'Intermediate',
  totalSessions: 0,
  totalWins: 0,
  totalLosses: 0,
  successRate: 50,
  failureRate: 50,
  totalRetries: 0,
  consecutiveFailures: 0,
  consecutiveSuccesses: 0,
  averageReactionMs: 650,
  bestCombo: 1,
  recentTrend: 'balanced',
  lastUpdated: new Date().toISOString(),
};

/**
 * Determine Adaptive Rank from hidden performance score (0-100)
 */
export function getRankFromScore(score: number): AdaptiveRank {
  if (score <= 20) return 'Beginner';
  if (score <= 40) return 'Learning';
  if (score <= 60) return 'Intermediate';
  if (score <= 80) return 'Advanced';
  return 'Expert';
}

/**
 * Deterministically update the Player Skill Profile based on real gameplay metrics
 */
export function calculateUpdatedProfile(
  prevProfile: PlayerSkillProfile,
  metrics: GamePerformanceMetrics
): PlayerSkillProfile {
  const isWin = metrics.success;
  const newConsecutiveFailures = isWin ? 0 : prevProfile.consecutiveFailures + 1;
  const newConsecutiveSuccesses = isWin ? prevProfile.consecutiveSuccesses + 1 : 0;
  const totalSessions = prevProfile.totalSessions + 1;
  const totalWins = prevProfile.totalWins + (isWin ? 1 : 0);
  const totalLosses = prevProfile.totalLosses + (isWin ? 0 : 1);
  const totalRetries = (prevProfile.totalRetries || 0) + (metrics.retries || 0);

  const totalGames = totalWins + totalLosses;
  const successRate = totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 50;
  const failureRate = 100 - successRate;

  // 1. Reaction Skill Calculation (1 to 10)
  // 250ms = 10 (pro reflex), 1000ms+ = 1 (learning)
  let updatedReactionMs = prevProfile.averageReactionMs;
  if (metrics.averageReactionMs && metrics.averageReactionMs > 0) {
    updatedReactionMs = Math.round(
      prevProfile.averageReactionMs * 0.7 + metrics.averageReactionMs * 0.3
    );
  } else if (metrics.reactionTimesMs && metrics.reactionTimesMs.length > 0) {
    const sessionAvg = metrics.reactionTimesMs.reduce((a, b) => a + b, 0) / metrics.reactionTimesMs.length;
    updatedReactionMs = Math.round(prevProfile.averageReactionMs * 0.7 + sessionAvg * 0.3);
  }

  const rawReactionSkill = Math.max(1, Math.min(10, Math.round(11 - (updatedReactionMs - 200) / 90)));

  // 2. Movement Skill Calculation (1 to 10)
  // Evaluates distance travelled, accuracy, combo fluidity, and retries
  let sessionMovementScore = 5;
  if (metrics.gameId === 'web_swing') {
    const distBonus = Math.min(5, (metrics.distanceTravelled || 0) / 300);
    const accuracyBonus = (metrics.accuracy / 100) * 3;
    const comboBonus = Math.min(2, metrics.maxCombo * 0.3);
    sessionMovementScore = Math.max(1, Math.min(10, Math.round(distBonus + accuracyBonus + comboBonus)));
  } else {
    // For spider sense, accuracy and combo represent movement/positioning evasions
    const accuracyScore = (metrics.accuracy / 100) * 7;
    const comboScore = Math.min(3, metrics.maxCombo * 0.4);
    sessionMovementScore = Math.max(1, Math.min(10, Math.round(accuracyScore + comboScore)));
  }
  const updatedMovementSkill = Math.max(
    1,
    Math.min(10, Math.round(prevProfile.movementSkill * 0.7 + sessionMovementScore * 0.3))
  );

  // 3. Consistency Calculation (1 to 10)
  // Higher consistency for players who do not swing erratically between huge combos and quick losses
  let consistencyDelta = isWin ? 0.3 : -0.2;
  if (metrics.accuracy > 75) consistencyDelta += 0.2;
  if (metrics.damageTaken === 0) consistencyDelta += 0.3;
  if (metrics.survivalSeconds < 8 && !isWin) consistencyDelta -= 0.3;
  const updatedConsistency = Math.max(
    1,
    Math.min(10, Math.round(prevProfile.consistency * 0.8 + (prevProfile.consistency + consistencyDelta) * 0.2))
  );

  // 4. Hidden Adaptive Performance Score (0 to 100)
  // Weighted blend: 35% reaction, 35% movement, 20% consistency, 10% win streak
  const streakModifier = Math.min(10, newConsecutiveSuccesses * 2.5) - Math.min(12, newConsecutiveFailures * 3);
  const baseScore =
    rawReactionSkill * 3.5 +
    updatedMovementSkill * 3.5 +
    updatedConsistency * 2.0 +
    streakModifier;

  const boundedScore = Math.max(5, Math.min(98, Math.round(baseScore)));
  const rank = getRankFromScore(boundedScore);

  // 5. Recent Performance Trend Detection
  let recentTrend: 'struggling' | 'dominating' | 'balanced' = 'balanced';
  if (newConsecutiveFailures >= 2 || (metrics.accuracy < 40 && !isWin) || (metrics.survivalSeconds < 8 && !isWin)) {
    recentTrend = 'struggling';
  } else if (newConsecutiveSuccesses >= 2 && metrics.accuracy >= 75 && metrics.damageTaken === 0) {
    recentTrend = 'dominating';
  }

  // 6. Overall Skill Level (1 to 10) & Adaptive Difficulty Target
  const overallSkillLevel = Math.max(1, Math.min(10, Math.round(boundedScore / 10)));
  const confidence = Math.min(1.0, Math.round((totalSessions / 15) * 100) / 100);

  // Target difficulty respects anti-frustration scaling
  let targetDifficulty = overallSkillLevel;
  if (newConsecutiveFailures >= 3) {
    targetDifficulty = Math.max(1, targetDifficulty - 2);
  } else if (newConsecutiveFailures >= 1) {
    targetDifficulty = Math.max(1, targetDifficulty - 1);
  } else if (newConsecutiveSuccesses >= 3) {
    targetDifficulty = Math.min(10, targetDifficulty + 1);
  }

  return {
    skillLevel: overallSkillLevel,
    confidence,
    reactionSkill: rawReactionSkill,
    movementSkill: updatedMovementSkill,
    consistency: updatedConsistency,
    currentDifficulty: targetDifficulty,
    performanceScore: boundedScore,
    adaptiveRank: rank,
    totalSessions,
    totalWins,
    totalLosses,
    successRate,
    failureRate,
    totalRetries,
    consecutiveFailures: newConsecutiveFailures,
    consecutiveSuccesses: newConsecutiveSuccesses,
    averageReactionMs: updatedReactionMs,
    bestCombo: Math.max(prevProfile.bestCombo, metrics.maxCombo),
    recentTrend,
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Strict Schema Validation and Bounds Clamping for AI or Local Output
 */
export function validateAndClampChallenge(
  raw: Partial<AdaptiveLevelChallenge>,
  fallback: AdaptiveLevelChallenge
): AdaptiveLevelChallenge {
  const allowedChallengeTypes: ChallengeType[] = [
    'Standard Circuit',
    'Rapid Web Sequence',
    'Drone Ambush',
    'Rooftop Precision',
    'Traffic Rush',
    'Vertical Drop',
    'Spider-Sense Overload',
    'Perfect Swing Challenge',
    'Combo Hunter',
  ];

  const challengeType = allowedChallengeTypes.includes(raw.challengeType as ChallengeType)
    ? (raw.challengeType as ChallengeType)
    : fallback.challengeType;

  const difficulty = Math.max(1, Math.min(10, Math.round(Number(raw.difficulty) || fallback.difficulty)));
  const obstacleSpeed = Math.max(0.65, Math.min(1.85, Number(raw.obstacleSpeed) || fallback.obstacleSpeed));
  const spawnRate = Math.max(0.6, Math.min(1.6, Number(raw.spawnRate) || fallback.spawnRate));
  const reactionWindowMs = Math.max(280, Math.min(1400, Math.round(Number(raw.reactionWindowMs) || fallback.reactionWindowMs)));
  const anchorSize = Math.max(0.7, Math.min(1.5, Number(raw.anchorSize) || fallback.anchorSize));
  const hazardCount = Math.max(4, Math.min(36, Math.round(Number(raw.hazardCount) || fallback.hazardCount)));
  const patternComplexity = Math.max(1, Math.min(10, Math.round(Number(raw.patternComplexity) || fallback.patternComplexity)));
  const collectibleCount = Math.max(6, Math.min(45, Math.round(Number(raw.collectibleCount) || fallback.collectibleCount)));
  const spiderSenseRecharge = Math.max(0.6, Math.min(1.8, Number(raw.spiderSenseRecharge) || fallback.spiderSenseRecharge));
  const secondChanceBoost = Boolean(raw.secondChanceBoost ?? fallback.secondChanceBoost);
  const bonusLife = Math.max(0, Math.min(2, Math.round(Number(raw.bonusLife) || fallback.bonusLife)));

  return {
    gameId: fallback.gameId,
    levelId: fallback.levelId,
    challengeType,
    tacticalBrief: typeof raw.tacticalBrief === 'string' && raw.tacticalBrief.trim()
      ? raw.tacticalBrief.trim()
      : fallback.tacticalBrief,
    aiAssistantVoice: typeof raw.aiAssistantVoice === 'string' && raw.aiAssistantVoice.trim()
      ? raw.aiAssistantVoice.trim()
      : fallback.aiAssistantVoice,
    feedbackBanner: typeof raw.feedbackBanner === 'string' && raw.feedbackBanner.trim()
      ? raw.feedbackBanner.trim()
      : fallback.feedbackBanner,
    difficulty,
    obstacleSpeed,
    spawnRate,
    reactionWindowMs,
    anchorSize,
    hazardCount,
    patternComplexity,
    collectibleCount,
    spiderSenseRecharge,
    secondChanceBoost,
    bonusLife,
    antiFrustrationActive: Boolean(raw.antiFrustrationActive ?? fallback.antiFrustrationActive),
    antiBoredomActive: Boolean(raw.antiBoredomActive ?? fallback.antiBoredomActive),
  };
}

/**
 * Local Deterministic Adaptive Engine (Zero Network Overhead Fallback)
 * Implements Anti-Frustration, Anti-Boredom, and Skill-Tailored Parameters
 */
export function generateLocalAdaptiveChallenge(
  profile: PlayerSkillProfile,
  gameId: 'web_swing' | 'spider_sense',
  levelId: number
): AdaptiveLevelChallenge {
  const isStruggling = profile.consecutiveFailures >= 1;
  const isDominating = profile.consecutiveSuccesses >= 2 && profile.performanceScore > 65;
  const failureStreak = profile.consecutiveFailures;

  // Base parameters scaled by skill level and base level number
  const baseDiff = Math.max(1, Math.min(10, Math.round(levelId * 1.5 + (profile.skillLevel - 5) * 0.5)));

  let obstacleSpeed = 1.0 + (baseDiff - 5) * 0.08;
  let reactionWindowMs = Math.max(300, 1000 - baseDiff * 70);
  let anchorSize = 1.0 - (baseDiff - 5) * 0.04;
  let spawnRate = 1.0 + (baseDiff - 5) * 0.06;
  let spiderSenseRecharge = 1.0;
  let secondChanceBoost = false;
  let bonusLife = 0;
  let antiFrustrationActive = false;
  let antiBoredomActive = false;
  let challengeType: ChallengeType = 'Standard Circuit';
  let feedbackBanner = `🕷️ ADAPTIVE DIFFICULTY: LEVEL ${baseDiff}`;
  let tacticalBrief = 'Maintain steady focus and time your releases with precision.';
  let aiAssistantVoice = 'Spider-Sense active. Synchronizing web tension with your reflex profile.';

  // =========================================================================
  // ANTI-FRUSTRATION SYSTEM (Subtle assistance for struggling players)
  // =========================================================================
  if (isStruggling) {
    antiFrustrationActive = true;
    if (failureStreak === 1) {
      // Normal adjustment
      obstacleSpeed = Math.max(0.7, obstacleSpeed * 0.95);
      reactionWindowMs = Math.min(1200, Math.round(reactionWindowMs * 1.06));
      anchorSize = Math.min(1.3, anchorSize * 1.06);
      feedbackBanner = '🕷️ SPIDER-SENSE ADAPTING...';
      tacticalBrief = 'Minor trajectory recalibration. Web anchor magnetic attraction widened.';
      aiAssistantVoice = 'Take a breath, Spidey. Your instincts are settling into the groove.';
    } else if (failureStreak === 2) {
      // Slightly easier
      obstacleSpeed = Math.max(0.7, obstacleSpeed * 0.9);
      reactionWindowMs = Math.min(1250, Math.round(reactionWindowMs * 1.14));
      anchorSize = Math.min(1.35, anchorSize * 1.15);
      spiderSenseRecharge = 1.25;
      feedbackBanner = '🕷️ DANGER SENSE RECALIBRATED';
      tacticalBrief = 'Slower incoming vectors detected. Extended reflex window active.';
      aiAssistantVoice = 'Tracking hazards earlier so you have ample room to counter.';
    } else if (failureStreak === 3) {
      // Noticeably easier
      obstacleSpeed = Math.max(0.68, obstacleSpeed * 0.82);
      reactionWindowMs = Math.min(1350, Math.round(reactionWindowMs * 1.25));
      anchorSize = Math.min(1.45, anchorSize * 1.25);
      spiderSenseRecharge = 1.4;
      feedbackBanner = '🕷️ INSTINCTS ENGAGED';
      tacticalBrief = 'Stabilized atmospheric currents and widened rooftop anchor zones.';
      aiAssistantVoice = 'Keep swinging, True Believer! Your spider agility will prevail!';
    } else {
      // Failure streak 4+: SECOND CHANCE ASSISTANCE ACTIVATED
      secondChanceBoost = true;
      bonusLife = 1;
      obstacleSpeed = Math.max(0.65, obstacleSpeed * 0.75);
      reactionWindowMs = Math.min(1400, Math.round(reactionWindowMs * 1.35));
      anchorSize = Math.min(1.5, anchorSize * 1.35);
      spiderSenseRecharge = 1.6;
      feedbackBanner = '🕷️ SPIDER-SENSE BOOST: INSTINCTS KICKING IN';
      tacticalBrief = 'Second Chance Assist engaged: +1 Bonus Heart and expanded anchor target radius.';
      aiAssistantVoice = 'Your spider-sense is surging! You have a bonus life shield—let instinct take over.';
    }
  }

  // =========================================================================
  // ANTI-BOREDOM SYSTEM (Dynamic challenges for dominating players)
  // =========================================================================
  if (isDominating && !isStruggling) {
    antiBoredomActive = true;
    obstacleSpeed = Math.min(1.75, obstacleSpeed * 1.18);
    reactionWindowMs = Math.max(280, Math.round(reactionWindowMs * 0.88));
    anchorSize = Math.max(0.75, anchorSize * 0.88);
    spawnRate = Math.min(1.5, spawnRate * 1.2);

    const dominatingChallengeTypes: ChallengeType[] =
      gameId === 'web_swing'
        ? ['Drone Ambush', 'Rooftop Precision', 'Rapid Web Sequence', 'Traffic Rush', 'Vertical Drop']
        : ['Spider-Sense Overload', 'Combo Hunter', 'Drone Ambush', 'Perfect Swing Challenge'];

    challengeType = dominatingChallengeTypes[Math.floor(Math.random() * dominatingChallengeTypes.length)];
    feedbackBanner = `⚡ NEW THREAT PATTERN: ${challengeType.toUpperCase()}`;
    tacticalBrief = 'High player mastery detected: Syndicate deployed erratic flight vectors and high-speed drones.';
    aiAssistantVoice = "You're getting predictable... let's see how you handle this ambush!";
  } else if (!isStruggling) {
    // Standard balanced challenges based on level and profile strengths
    if (gameId === 'web_swing') {
      if (profile.reactionSkill > profile.movementSkill) {
        challengeType = 'Rooftop Precision';
        tacticalBrief = 'Tight building spacing with rapid rooftop water tower anchors.';
      } else {
        challengeType = 'Rapid Web Sequence';
        tacticalBrief = 'Long rhythmic swing lanes rewarding high momentum combos.';
      }
    } else {
      if (profile.reactionSkill >= 7) {
        challengeType = 'Spider-Sense Overload';
        tacticalBrief = 'Fast sub-second multi-directional projectiles.';
      } else {
        challengeType = 'Combo Hunter';
        tacticalBrief = 'Chain consecutive perfect dodges to maximize score multipliers.';
      }
    }
  }

  // Construct fallback candidate and clamp
  const candidate: AdaptiveLevelChallenge = {
    gameId,
    levelId,
    challengeType,
    tacticalBrief,
    aiAssistantVoice,
    feedbackBanner,
    difficulty: Math.max(1, Math.min(10, Math.round(baseDiff))),
    obstacleSpeed: Math.round(obstacleSpeed * 100) / 100,
    spawnRate: Math.round(spawnRate * 100) / 100,
    reactionWindowMs: Math.round(reactionWindowMs),
    anchorSize: Math.round(anchorSize * 100) / 100,
    hazardCount: Math.min(32, Math.max(6, Math.round(levelId * 4 + baseDiff * 1.5))),
    patternComplexity: Math.min(10, Math.max(1, baseDiff)),
    collectibleCount: Math.min(40, Math.max(10, Math.round(levelId * 5 + 10))),
    spiderSenseRecharge: Math.round(spiderSenseRecharge * 100) / 100,
    secondChanceBoost,
    bonusLife,
    antiFrustrationActive,
    antiBoredomActive,
  };

  return validateAndClampChallenge(candidate, candidate);
}

/**
 * Fetch Adaptive Challenge from AI Game Master server endpoint
 * Seamlessly falls back to Local Deterministic Engine if API is offline or slow
 */
export async function fetchAdaptiveLevelChallenge(
  gameId: 'web_swing' | 'spider_sense',
  levelId: number,
  profile: PlayerSkillProfile,
  recentMetrics?: GamePerformanceMetrics
): Promise<AdaptiveLevelChallenge> {
  const localFallback = generateLocalAdaptiveChallenge(profile, gameId, levelId);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch('/api/ai-game-master', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        gameId,
        levelId,
        skillProfile: {
          skillLevel: profile.skillLevel,
          confidence: profile.confidence,
          reactionSkill: profile.reactionSkill,
          movementSkill: profile.movementSkill,
          consistency: profile.consistency,
          currentDifficulty: profile.currentDifficulty,
          performanceScore: profile.performanceScore,
          adaptiveRank: profile.adaptiveRank,
          consecutiveFailures: profile.consecutiveFailures,
          consecutiveSuccesses: profile.consecutiveSuccesses,
          averageReactionMs: profile.averageReactionMs,
        },
        recentMetrics: recentMetrics
          ? {
              score: recentMetrics.score,
              accuracy: recentMetrics.accuracy,
              damageTaken: recentMetrics.damageTaken,
              maxCombo: recentMetrics.maxCombo,
              averageReactionMs: recentMetrics.averageReactionMs,
              distanceTravelled: recentMetrics.distanceTravelled,
              success: recentMetrics.success,
            }
          : undefined,
      }),
    }).finally(() => clearTimeout(timeoutId));

    if (!res.ok) {
      return localFallback;
    }

    const data = await res.json();
    if (!data || typeof data !== 'object') {
      return localFallback;
    }

    return validateAndClampChallenge(data, localFallback);
  } catch {
    // On any network delay or AI outage: return deterministic local adaptation instantly
    return localFallback;
  }
}

/**
 * Generate a Personalized Daily Challenge based on player's strengths & weaknesses
 */
export function generatePersonalizedDailyChallenge(
  profile: PlayerSkillProfile
): PersonalizedDailyChallenge {
  const todayKey = new Date().toISOString().split('T')[0];

  // If player excels at swinging, give an endurance or combo challenge
  if (profile.movementSkill >= profile.reactionSkill) {
    const targetDist = Math.round(800 + profile.movementSkill * 150);
    return {
      id: `daily_${todayKey}_swing`,
      dateKey: todayKey,
      title: 'SKY-HIGH MULTIVERSE COMMUTE',
      gameId: 'web_swing',
      objective: `Travel ${targetDist}m in Web Swing while chaining at least a x3 combo.`,
      targetMetric: 'distance',
      targetValue: targetDist,
      targetUnit: 'm',
      xpReward: 350 + profile.skillLevel * 30,
      scoreBonus: 2500,
      tacticalTip: 'Release at the top of each pendulum arc to preserve forward kinetic energy.',
      completed: false,
    };
  }

  // If player excels at reaction, give a high-speed dodge challenge
  const targetDodges = Math.round(10 + profile.reactionSkill * 2);
  return {
    id: `daily_${todayKey}_sense`,
    dateKey: todayKey,
    title: 'SUB-SECOND SENSORY GAUNTLET',
    gameId: 'spider_sense',
    objective: `Clear ${targetDodges} incoming hazards in Spider-Sense with sub-second reflexes.`,
    targetMetric: 'dodges',
    targetValue: targetDodges,
    targetUnit: 'dodges',
    xpReward: 350 + profile.skillLevel * 30,
    scoreBonus: 2500,
    tacticalTip: 'Watch for directional color flashes on your HUD before initiating the counter-web.',
    completed: false,
  };
}

/**
 * Persistence: Load Player Skill Profile from Firestore or LocalStorage
 */
export async function loadGameMasterProfile(userId?: string | null): Promise<PlayerSkillProfile> {
  // 1. Try Firestore if logged in
  if (userId) {
    try {
      const docRef = doc(db, 'users', userId, 'gameMaster', 'profile');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data() as PlayerSkillProfile;
        // Cache to local storage
        try {
          localStorage.setItem(LOCAL_STORAGE_PROFILE_KEY, JSON.stringify(data));
        } catch {
          // ignore
        }
        return data;
      }
    } catch (err) {
      console.warn('[GameMaster] Firestore profile load error, reading local cache:', err);
    }
  }

  // 2. Fall back to localStorage (guest / offline)
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_PROFILE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // ignore
  }

  return DEFAULT_SKILL_PROFILE;
}

/**
 * Persistence: Save Player Skill Profile to Firestore & LocalStorage
 */
export async function saveGameMasterProfile(
  profile: PlayerSkillProfile,
  userId?: string | null
): Promise<void> {
  // Always update localStorage
  try {
    localStorage.setItem(LOCAL_STORAGE_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }

  // Sync to Firestore if authenticated
  if (userId) {
    try {
      const docRef = doc(db, 'users', userId, 'gameMaster', 'profile');
      await setDoc(docRef, profile, { merge: true });
    } catch (err) {
      console.warn('[GameMaster] Firestore profile save error:', err);
    }
  }
}
