/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BadgeItem } from '../../types';
import { LikeButton } from '../common/LikeButton';
import { CHAR_PETER_616 } from '../../data/spiderArtAssets';
import {
  Zap,
  Flame,
  Building2,
  Radio,
  LogOut,
  LogIn,
  UserCheck,
  Gamepad2,
  Sparkles,
  Trophy,
  Award
} from 'lucide-react';
import { playSound } from '../../utils/audio';
import { useSpiderAuth } from '../../context/AuthContext';

interface ProfileModeProps {
  score: number;
  triviaCleared: number;
  streak: number;
  badges: BadgeItem[];
  onNavigateToAuth?: () => void;
}

export const ProfileMode: React.FC<ProfileModeProps> = ({
  score: localScore,
  triviaCleared: localTriviaCleared,
  streak: localStreak,
  badges,
  onNavigateToAuth
}) => {
  const {
    user,
    userProfile,
    unlockedAchievementIds,
    discoveredFactIds,
    recentGameSessions,
    logOut
  } = useSpiderAuth();

  const [loggingOut, setLoggingOut] = useState(false);

  const isAuth = Boolean(user && userProfile);
  const displayName = isAuth
    ? userProfile?.displayName || user?.displayName || 'True Believer'
    : 'Guest Explorer';

  const totalScore = isAuth ? userProfile?.totalScore ?? localScore : localScore;
  const currentStreak = isAuth ? userProfile?.currentStreak ?? localStreak : localStreak;
  const bestStreak = isAuth ? userProfile?.bestStreak ?? Math.max(localStreak, 8) : Math.max(localStreak, 8);
  const factsDiscovered = isAuth ? (userProfile?.factsDiscovered ?? discoveredFactIds.length) : localTriviaCleared;
  const gamesPlayed = isAuth ? userProfile?.gamesPlayed ?? 1 : 1;
  const totalQuestions = isAuth ? userProfile?.totalQuestions ?? Math.max(localTriviaCleared, 1) : Math.max(localTriviaCleared, 1);
  const correctAnswers = isAuth ? userProfile?.correctAnswers ?? localTriviaCleared : localTriviaCleared;

  const accuracy = totalQuestions > 0
    ? Math.min(100, Math.round((correctAnswers / totalQuestions) * 100))
    : Math.min(94, 60 + Math.min(localTriviaCleared * 3, 34));

  const xp = isAuth ? (userProfile?.totalXP ?? Math.floor(totalScore * 0.8)) : Math.floor(localScore * 0.8);
  const unlockedBadgesCount = isAuth ? unlockedAchievementIds.length : badges.filter((b) => b.unlocked).length;
  const cityProgressPercent = Math.min(100, Math.round((totalScore / 5000) * 100));

  const handleLogoutClick = async () => {
    playSound('thwip');
    setLoggingOut(true);
    try {
      await logOut();
      if (onNavigateToAuth) {
        onNavigateToAuth();
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <section className="space-y-6" id="profile-section" aria-label="Web-Slinger Hero HQ">
      <div className="spidey-glass p-6 sm:p-8 animate-panel-enter">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between border-b border-[#dc2626]/25 pb-4 mb-6 gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                HERO TELEMETRY DOSSIER
              </span>
              <span className="text-[#f2efe6]/25" aria-hidden="true">/</span>
              {isAuth ? (
                <span className="spidey-mono text-[10px] text-[#f2efe6] inline-flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-[#ff3b2f]" />
                  <span>FIRESTORE SYNC ACTIVE</span>
                </span>
              ) : (
                <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                  UNLINKED GUEST SESSION
                </span>
              )}
            </div>
            <h2 className="font-comic text-3xl sm:text-4xl tracking-wide text-[#f2efe6] mt-1">
              Web-Slinger Hero HQ
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="border border-[#dc2626]/40 bg-[#050507]/70 px-3 py-1.5 spidey-mono text-[10px] text-[#ff3b2f]">
              RANK: {totalScore >= 2000 ? 'MULTIVERSE VETERAN' : 'FRIENDLY NEIGHBORHOOD'}
            </span>
            {isAuth ? (
              <button
                type="button"
                onClick={handleLogoutClick}
                disabled={loggingOut}
                className="min-h-[40px] border border-[#ff3b2f]/60 hover:border-[#ff3b2f] bg-[#dc2626]/20 hover:bg-[#dc2626] text-[#f2efe6] px-3.5 py-1.5 spidey-mono text-[10px] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>SIGN OUT</span>
              </button>
            ) : (
              onNavigateToAuth && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('thwip');
                    onNavigateToAuth();
                  }}
                  className="min-h-[40px] border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] px-3.5 py-1.5 spidey-mono text-[10px] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>SIGN IN / SYNC</span>
                </button>
              )
            )}
          </div>
        </div>

        {!isAuth && onNavigateToAuth && (
          <div className="mb-6 border border-[#dc2626]/45 bg-[#050507]/65 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="spidey-mono text-[10px] text-[#ff3b2f]">
                LOCAL SESSION — CLOUD SYNC DISCONNECTED
              </p>
              <p className="text-xs font-normal text-[#f2efe6]/75 mt-1">
                Sign in or create an account to persist your score, streaks, XP, and unlocked records to Cloud Firestore.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound('thwip');
                onNavigateToAuth();
              }}
              className="min-h-[40px] px-4 py-2 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] spidey-mono text-[10px] whitespace-nowrap cursor-pointer transition-colors"
            >
              CONNECT ACCOUNT
            </button>
          </div>
        )}

        {/* Top Grid: Avatar & Telemetry */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start mb-6">
          <div className="md:col-span-4 border border-[#dc2626]/30 bg-[#050507]/65 p-4 flex flex-col items-center">
            <span className="spidey-mono text-[9px] text-[#f2efe6]/55 mb-2">
              SPIDER-VERSE AVATAR
            </span>
            <div className="w-40 h-40 border border-[#dc2626]/40 bg-[#0a0a0d] overflow-hidden">
              <img
                src={CHAR_PETER_616}
                alt="Player Spider-Verse Avatar"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
              />
            </div>

            <div className="mt-3 pt-3 border-t border-[#dc2626]/20 w-full flex justify-center">
              <LikeButton
                id="player-avatar"
                initialLikes={1610}
                label="ENDORSE"
                compact
              />
            </div>
          </div>

          <div className="md:col-span-8 space-y-4">
            <div className="border border-[#dc2626]/30 bg-[#050507]/65 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                  IDENTITY FREQUENCY 616
                </span>
                <span className="spidey-mono text-[10px] text-[#f2efe6]/50">
                  {user?.email || 'OFFLINE PROFILE'}
                </span>
              </div>
              <h3 className="font-comic text-3xl sm:text-4xl tracking-wide text-[#f2efe6] mt-1.5">
                {displayName}
              </h3>
              <p className="text-xs font-normal text-[#f2efe6]/65 mt-1">
                Telemetry calibrated across trivia investigations and 3D Manhattan patrol modules.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-3.5 text-center">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">SCORE</span>
                <span className="spidey-mono text-xl text-[#f2efe6] tabular-nums mt-1 block">
                  {totalScore.toLocaleString()}
                </span>
              </div>

              <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-3.5 text-center">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">FACTS</span>
                <span className="spidey-mono text-xl text-[#ff3b2f] tabular-nums mt-1 block">
                  {factsDiscovered} / 100
                </span>
              </div>

              <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-3.5 text-center">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">STREAK</span>
                <span className="spidey-mono text-xl text-[#ff3b2f] tabular-nums mt-1 inline-flex items-center justify-center gap-1">
                  <Flame className="w-4 h-4" /> ×{currentStreak.toString().padStart(2, '0')}
                </span>
              </div>

              <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-3.5 text-center">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">BEST STREAK</span>
                <span className="spidey-mono text-xl text-[#f2efe6] tabular-nums mt-1 inline-flex items-center justify-center gap-1">
                  <Trophy className="w-4 h-4 text-[#ff3b2f]" /> ×{bestStreak.toString().padStart(2, '0')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-3.5 text-center">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">HERO XP</span>
                <span className="spidey-mono text-lg text-[#ff3b2f] tabular-nums mt-1 inline-flex items-center justify-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> {xp.toLocaleString()}
                </span>
              </div>

              <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-3.5 text-center">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">SESSIONS</span>
                <span className="spidey-mono text-lg text-[#f2efe6] tabular-nums mt-1 inline-flex items-center justify-center gap-1">
                  <Gamepad2 className="w-3.5 h-3.5 text-[#ff3b2f]" /> {gamesPlayed}
                </span>
              </div>

              <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-3.5 text-center">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">ACCURACY</span>
                <span className="spidey-mono text-lg text-[#f2efe6] tabular-nums mt-1 block">
                  {accuracy}%
                </span>
              </div>

              <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-3.5 text-center">
                <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">BADGES</span>
                <span className="spidey-mono text-lg text-[#ff3b2f] tabular-nums mt-1 inline-flex items-center justify-center gap-1">
                  <Award className="w-3.5 h-3.5" /> {unlockedBadgesCount}/{badges.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Meters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-5 border-t border-[#dc2626]/25">
          <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="spidey-mono text-[10px] text-[#ff3b2f] inline-flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5" /> SPIDER-SENSE ACCURACY
              </span>
              <span className="spidey-mono text-xs text-[#f2efe6] tabular-nums">{accuracy}%</span>
            </div>
            <div className="w-full bg-[#0a0a0d] border border-[#dc2626]/25 h-2 overflow-hidden">
              <div
                className="h-full transition-all duration-500"
                style={{ width: `${accuracy}%`, background: 'linear-gradient(90deg, #dc2626, #ff3b2f, #f2efe6)' }}
              />
            </div>
            <p className="text-[11px] font-normal text-[#f2efe6]/60 mt-2">
              Measures signal precision against Mysterio continuity distortions.
            </p>
          </div>

          <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="spidey-mono text-[10px] text-[#ff3b2f] inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> STREAK CHAIN
              </span>
              <span className="spidey-mono text-xs text-[#f2efe6] tabular-nums">{currentStreak} LINKS</span>
            </div>
            <div className="flex items-center gap-1.5 py-1">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 h-2 border transition-colors ${
                    i < currentStreak
                      ? 'border-[#ff3b2f] bg-[#ff3b2f]'
                      : 'border-[#dc2626]/25 bg-[#0a0a0d]'
                  }`}
                />
              ))}
            </div>
            <p className="text-[11px] font-normal text-[#f2efe6]/60 mt-2">
              Consecutive continuity confirmations without error.
            </p>
          </div>

          <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="spidey-mono text-[10px] text-[#f2efe6] inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#ff3b2f]" /> NYC PATROL COVERAGE
              </span>
              <span className="spidey-mono text-xs text-[#f2efe6] tabular-nums">{cityProgressPercent}%</span>
            </div>
            <div className="w-full bg-[#0a0a0d] border border-[#dc2626]/25 h-2 overflow-hidden">
              <div
                className="h-full bg-[#ff3b2f] transition-all duration-500"
                style={{ width: `${cityProgressPercent}%` }}
              />
            </div>
            <p className="text-[11px] font-normal text-[#f2efe6]/60 mt-2">
              Active patrol progress across Queens, Brooklyn, and Manhattan.
            </p>
          </div>
        </div>

        {/* Firestore Sessions Log */}
        {isAuth && recentGameSessions.length > 0 && (
          <div className="mt-6 pt-5 border-t border-[#dc2626]/25">
            <div className="flex items-center justify-between mb-3">
              <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                FIRESTORE SESSION TELEMETRY
              </span>
              <span className="spidey-mono text-[10px] text-[#f2efe6]/50">
                LAST {recentGameSessions.length} RUNS
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recentGameSessions.slice(0, 6).map((session) => (
                <div
                  key={session.id}
                  className="bg-[#050507]/65 border border-[#dc2626]/25 p-3.5 flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="spidey-mono text-[10px] text-[#ff3b2f] block">
                        {session.gameMode}
                      </span>
                      <span className="spidey-mono text-[9px] text-[#f2efe6]/50">
                        {new Date(session.completedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="spidey-mono text-[10px] text-[#f2efe6] border border-[#dc2626]/40 px-2 py-0.5">
                      +{session.score} PTS
                    </span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-[#dc2626]/20 flex items-center justify-between spidey-mono text-[9px] text-[#f2efe6]/65">
                    <span>ACCURACY {session.accuracy}%</span>
                    <span>STREAK ×{session.bestStreak}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
