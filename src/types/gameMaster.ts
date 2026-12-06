/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AdaptiveRank = 'Beginner' | 'Learning' | 'Intermediate' | 'Advanced' | 'Expert';

export type ChallengeType =
  | 'Standard Circuit'
  | 'Rapid Web Sequence'
  | 'Drone Ambush'
  | 'Rooftop Precision'
  | 'Traffic Rush'
  | 'Vertical Drop'
  | 'Spider-Sense Overload'
  | 'Perfect Swing Challenge'
  | 'Combo Hunter';

export interface PlayerSkillProfile {
  skillLevel: number; // 1 to 10
  confidence: number; // 0 to 1
  reactionSkill: number; // 1 to 10
  movementSkill: number; // 1 to 10
  consistency: number; // 1 to 10
  currentDifficulty: number; // 1 to 10
  performanceScore: number; // 0 to 100 hidden rating
  adaptiveRank: AdaptiveRank;
  totalSessions: number;
  totalWins: number;
  totalLosses: number;
  successRate?: number; // 0 to 100%
  failureRate?: number; // 0 to 100%
  totalRetries?: number;
  consecutiveFailures: number;
  consecutiveSuccesses: number;
  averageReactionMs: number;
  bestCombo: number;
  recentTrend?: 'struggling' | 'dominating' | 'balanced';
  lastUpdated: string;
}

export interface GamePerformanceMetrics {
  gameId: 'web_swing' | 'spider_sense';
  levelId: number;
  success: boolean;
  score: number;
  reactionTimesMs?: number[];
  averageReactionMs?: number;
  currentCombo: number;
  maxCombo: number;
  accuracy: number; // 0 to 100
  damageTaken: number;
  distanceTravelled?: number;
  levelCompletionTime: number; // seconds
  retries: number;
  survivalSeconds: number;
}

export interface AdaptiveLevelChallenge {
  gameId: 'web_swing' | 'spider_sense';
  levelId: number;
  challengeType: ChallengeType;
  tacticalBrief: string;
  aiAssistantVoice: string;
  feedbackBanner: string;
  difficulty: number; // 1 to 10
  obstacleSpeed: number; // 0.65 to 1.85 (scale factor)
  spawnRate: number; // 0.60 to 1.60
  reactionWindowMs: number; // 280 to 1400 (milliseconds)
  anchorSize: number; // 0.70 to 1.50 (scale factor for web anchor target radius)
  hazardCount: number; // 4 to 36
  patternComplexity: number; // 1 to 10
  collectibleCount: number; // 6 to 45
  spiderSenseRecharge: number; // 0.6 to 1.8 (recharge speed multiplier)
  secondChanceBoost: boolean; // True when anti-frustration assist is active
  bonusLife: number; // 0 or 1 bonus heart
  antiFrustrationActive: boolean;
  antiBoredomActive: boolean;
}

export interface PersonalizedDailyChallenge {
  id: string;
  dateKey: string;
  title: string;
  gameId: 'web_swing' | 'spider_sense';
  objective: string;
  targetMetric: 'distance' | 'combo' | 'dodges' | 'survival_time' | 'accuracy';
  targetValue: number;
  targetUnit: string;
  xpReward: number;
  scoreBonus: number;
  tacticalTip: string;
  completed: boolean;
}
