import React, { useState, useEffect } from 'react';
import { TFQuestion } from '../../types';
import { SpideyWithMic } from '../icons/SpiderVerseBadges';
import { CheckCircle2, XCircle, Lightbulb, HelpCircle, Radio, ArrowRight } from 'lucide-react';
import { LikeButton } from '../common/LikeButton';
import { playSound } from '../../utils/audio';
import { ComicImpactBurst, ComicWebPullEffect } from '../ComicActionOverlay';

interface FactAttackModeProps {
  question: TFQuestion;
  currentIndex: number;
  totalQuestions: number;
  combo: number;
  streak: number;
  onAnswer: (userChoice: boolean) => void;
  onTriggerWeb: (e: React.MouseEvent) => void;
}

export const FactAttackMode: React.FC<FactAttackModeProps> = ({
  question,
  currentIndex,
  totalQuestions,
  combo,
  streak: _streak,
  onAnswer,
  onTriggerWeb
}) => {
  const [showHint, setShowHint] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [spiderSenseTension, setSpiderSenseTension] = useState(false);

  const [narrativeState, setNarrativeState] = useState<'challenge' | 'impact' | 'reveal'>('challenge');
  const [activeChoice, setActiveChoice] = useState<{ choice: boolean; isCorrect: boolean } | null>(null);
  const [webPullActive, setWebPullActive] = useState(false);

  const [impact, setImpact] = useState<{
    type: 'correct' | 'wrong' | null;
    text: string;
    subtext: string;
    points?: number;
    combo?: number;
  } | null>(null);

  useEffect(() => {
    setNarrativeState('challenge');
    setActiveChoice(null);
    setShowHint(false);
    setImpact(null);
    setWebPullActive(false);

    if (question.difficulty === 'Multiverse Veteran' || currentIndex % 2 === 1) {
      setSpiderSenseTension(true);
      playSound('spider-sense');
      const timer = setTimeout(() => {
        setSpiderSenseTension(false);
      }, 750);
      return () => clearTimeout(timer);
    }
  }, [question.id, currentIndex, question.difficulty]);

  const handleChoice = (choice: boolean, e: React.MouseEvent) => {
    if (activeChoice !== null || narrativeState !== 'challenge') return;
    onTriggerWeb(e);

    const isCorrect = choice === question.isTrue;
    setActiveChoice({ choice, isCorrect });
    setNarrativeState('impact');

    const pointsGained = isCorrect ? 200 * Math.max(combo, 1) : 0;

    if (isCorrect) {
      playSound('bam');
      setImpact({
        type: 'correct',
        text: 'VERIFIED',
        subtext: 'CANON TRUTH CONFIRMED',
        points: pointsGained,
        combo
      });
    } else {
      playSound('wrong');
      setShaking(true);
      setImpact({
        type: 'wrong',
        text: 'ILLUSION',
        subtext: 'MYSTERIO DISTORTION',
        points: 0
      });
      setTimeout(() => setShaking(false), 450);
    }

    setTimeout(() => {
      setImpact(null);
      setNarrativeState('reveal');
      playSound(isCorrect ? 'correct' : 'click');
    }, 450);
  };

  const handleAdvanceNext = (e: React.MouseEvent) => {
    if (!activeChoice) return;
    onTriggerWeb(e);
    playSound('thwip');
    setWebPullActive(true);

    setTimeout(() => {
      onAnswer(activeChoice.choice);
    }, 280);
  };

  return (
    <section className="space-y-4 relative" aria-label="Spider-Verse Fact Attack Challenge">
      {impact && (
        <ComicImpactBurst
          type={impact.type}
          text={impact.text}
          subtext={impact.subtext}
          points={impact.points}
          combo={impact.combo}
        />
      )}

      <ComicWebPullEffect active={webPullActive} />

      {spiderSenseTension && (
        <div
          role="status"
          aria-live="polite"
          className="border border-[#ffb02e]/50 bg-[#0a1729]/90 px-4 py-2.5 flex items-center justify-between"
        >
          <span className="haplo-mono text-[10px] text-[#ffb02e] inline-flex items-center gap-2">
            <Radio className="w-4 h-4 animate-pulse" />
            SPIDER-SENSE SIGNAL DETECTED — ANALYZING CANON STATEMENT
          </span>
          <span className="haplo-mono text-[10px] text-[#8fc3e6] hidden sm:inline">
            INTUITION BOOST
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Main Statement Panel */}
        <article
          key={`${question.id}-${narrativeState}`}
          className={`lg:col-span-8 border border-white/14 bg-[#0a1729]/85 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between min-h-[430px] animate-panel-enter ${
            shaking ? 'shake-comic' : ''
          }`}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="haplo-mono text-[10px] text-[#8fc3e6]">
                  FACT #{String(currentIndex + 1).padStart(2, '0')} OF {totalQuestions}
                </span>
                <span className="text-white/25" aria-hidden="true">/</span>
                <span className="haplo-mono text-[10px] text-white/55">
                  {question.issueRef}
                </span>
              </div>
              <span className="haplo-mono text-[10px] text-[#ffb02e] border border-[#ffb02e]/35 px-2.5 py-0.5">
                {question.difficulty}
              </span>
            </div>

            {narrativeState !== 'reveal' ? (
              <div className="pt-6">
                <span className="haplo-mono text-[10px] text-white/45 block mb-3">
                  VERIFICATION PROMPT — CANON FACT OR MYTH?
                </span>
                <div className="border border-white/14 bg-[#060b14]/85 p-5 sm:p-7">
                  <h3 className="text-xl sm:text-2xl lg:text-[1.75rem] font-light text-white leading-[1.35]">
                    “{question.statement}”
                  </h3>
                </div>

                {showHint && (
                  <div className="mt-4 border border-[#ffb02e]/40 bg-[#0d1f38]/80 p-4 flex items-start gap-3">
                    <Lightbulb className="w-4 h-4 text-[#ffb02e] flex-shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm font-light text-white/85 leading-relaxed">
                      <span className="haplo-mono text-[10px] text-[#ffb02e] mr-2">SPIDEY HINT:</span>
                      {question.spideyHint}
                    </p>
                  </div>
                )}

                <p className="text-xs font-light text-white/55 mt-4">
                  Evaluate the statement against Earth-616 continuity and lock in your verdict below.
                </p>
              </div>
            ) : (
              <div className="pt-6 animate-panel-enter space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`haplo-mono text-[10px] px-3 py-1 border ${
                      activeChoice?.isCorrect
                        ? 'border-[#8fc3e6] text-[#8fc3e6] bg-[#8fc3e6]/10'
                        : 'border-[#ef4444] text-[#ef4444] bg-[#ef4444]/10'
                    }`}
                  >
                    {activeChoice?.isCorrect ? '✓ CANON ACCURACY VERIFIED' : '✕ ILLUSION EXPOSED'}
                  </span>
                  <span className="haplo-mono text-[10px] text-white/50">
                    VERDICT: {question.isTrue ? 'CANON TRUE' : 'CANON FICTION'}
                  </span>
                </div>

                <div className="border border-[#8fc3e6]/30 bg-[#060b14]/90 p-5">
                  <span className="haplo-mono text-[10px] text-[#8fc3e6] block mb-1.5">
                    ARCHIVAL ENTRY
                  </span>
                  <h3 className="text-lg sm:text-xl font-normal text-white">
                    {question.storyTitle}
                  </h3>
                  <p className="text-sm font-light text-white/75 leading-relaxed mt-3">
                    {question.storyBody}
                  </p>
                </div>
              </div>
            )}
          </div>

          {narrativeState !== 'reveal' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 mt-6 border-t border-white/10">
              <button
                type="button"
                onClick={(e) => handleChoice(true, e)}
                disabled={activeChoice !== null}
                className={`min-h-[56px] border py-3.5 px-5 flex items-center justify-center gap-3 cursor-pointer transition-colors ${
                  activeChoice?.choice === true
                    ? activeChoice.isCorrect
                      ? 'border-[#8fc3e6] bg-[#8fc3e6]/20 text-white'
                      : 'border-[#ef4444] bg-[#ef4444]/20 text-white'
                    : 'border-white/20 hover:border-[#8fc3e6] bg-[#060b14]/80 hover:bg-[#8fc3e6]/10 text-white'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 text-[#8fc3e6]" />
                <div className="text-left">
                  <span className="haplo-mono text-[9px] text-white/50 block">CANON RECORD</span>
                  <span className="text-sm font-medium tracking-wide">TRUE</span>
                </div>
              </button>

              <button
                type="button"
                onClick={(e) => handleChoice(false, e)}
                disabled={activeChoice !== null}
                className={`min-h-[56px] border py-3.5 px-5 flex items-center justify-center gap-3 cursor-pointer transition-colors ${
                  activeChoice?.choice === false
                    ? activeChoice.isCorrect
                      ? 'border-[#8fc3e6] bg-[#8fc3e6]/20 text-white'
                      : 'border-[#ef4444] bg-[#ef4444]/20 text-white'
                    : 'border-white/20 hover:border-[#ffb02e] bg-[#060b14]/80 hover:bg-[#ffb02e]/10 text-white'
                }`}
              >
                <XCircle className="w-5 h-5 text-[#ffb02e]" />
                <div className="text-left">
                  <span className="haplo-mono text-[9px] text-white/50 block">FABRICATION</span>
                  <span className="text-sm font-medium tracking-wide">FALSE</span>
                </div>
              </button>
            </div>
          ) : (
            <div className="pt-5 mt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="haplo-mono text-[10px] text-[#ffb02e]">
                  REWARD: {activeChoice?.isCorrect ? `+${200 * Math.max(combo, 1)} PTS` : '0 PTS'}
                </span>
                {combo > 1 && activeChoice?.isCorrect && (
                  <span className="haplo-mono text-[10px] text-[#8fc3e6]">
                    COMBO ×{combo}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleAdvanceNext}
                className="min-h-[44px] border border-[#8fc3e6] bg-[#8fc3e6]/12 hover:bg-[#8fc3e6] text-white hover:text-[#060b14] haplo-mono text-[10px] px-5 py-2.5 inline-flex items-center gap-2 cursor-pointer transition-colors ml-auto"
              >
                <span>NEXT ENTRY</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </article>

        {/* Commentary & Telemetry Sidebar */}
        <aside
          aria-label="Spidey's Commentary"
          className="lg:col-span-4 border border-white/14 bg-[#0a1729]/75 backdrop-blur-md p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <span className="haplo-mono text-[10px] text-[#8fc3e6]">
                SPIDER-SENSE RADAR
              </span>
              <span className="haplo-mono text-[9px] text-white/50">
                LIVE FEED
              </span>
            </div>

            <div className="border border-white/12 bg-[#060b14]/85 p-4 mb-4">
              <p className="text-xs sm:text-sm font-light text-white/85 leading-relaxed">
                {narrativeState === 'reveal'
                  ? activeChoice?.isCorrect
                    ? 'Clean intercept. Your continuity calibration held under pressure.'
                    : 'Mysterio slipped past the sensor array on that statement. Review the archive log and recalibrate.'
                  : showHint
                  ? question.spideyHint
                  : 'Listen closely to the signal. Toggle the tactical hint below if you need a continuity cross-check.'}
              </p>
            </div>

            <div className="border border-white/12 bg-[#060b14]/70 flex flex-col items-center justify-center p-4">
              <SpideyWithMic
                className="w-32 h-32"
                text={
                  narrativeState === 'reveal'
                    ? activeChoice?.isCorrect
                      ? '"BULLSEYE!"'
                      : '"RECALIBRATE!"'
                    : showHint
                    ? '"HINT READY"'
                    : '"ON STANDBY"'
                }
              />
              <div className="mt-3 pt-3 border-t border-white/10 w-full flex justify-center">
                <LikeButton
                  id={`spidey-guide-${question.id}`}
                  initialLikes={1240}
                  label="ENDORSE"
                  compact
                />
              </div>
            </div>

            {narrativeState !== 'reveal' && (
              <button
                type="button"
                onClick={() => setShowHint(!showHint)}
                className="w-full min-h-[44px] mt-4 border border-white/20 hover:border-[#ffb02e] bg-[#060b14]/75 py-2.5 px-4 haplo-mono text-[10px] text-[#ffb02e] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{showHint ? 'HIDE TACTICAL HINT' : 'REQUEST TACTICAL HINT'}</span>
              </button>
            )}
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-between items-center haplo-mono text-[10px] text-white/55 mt-4">
            <span>
              MULTIPLIER <strong className="text-[#ffb02e] ml-1">×{combo}.0</strong>
            </span>
            <span className="text-[#8fc3e6]">
              {narrativeState === 'reveal' ? 'READY' : 'ACTIVE'}
            </span>
          </div>
        </aside>
      </div>
    </section>
  );
};
