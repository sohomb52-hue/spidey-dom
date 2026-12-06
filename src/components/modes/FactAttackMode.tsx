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
          className="spidey-glass border-[#ff3b2f]/60 px-4 py-2.5 flex items-center justify-between"
        >
          <span className="spidey-mono text-[10px] text-[#ff3b2f] inline-flex items-center gap-2">
            <Radio className="w-4 h-4 animate-pulse" />
            SPIDER-SENSE SIGNAL DETECTED — ANALYZING CANON STATEMENT
          </span>
          <span className="spidey-mono text-[10px] text-[#f2efe6]/75 hidden sm:inline">
            INTUITION BOOST
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Main Statement Panel */}
        <article
          key={`${question.id}-${narrativeState}`}
          className={`lg:col-span-8 spidey-glass p-6 sm:p-8 flex flex-col justify-between min-h-[430px] animate-panel-enter ${
            shaking ? 'shake-comic' : ''
          }`}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#dc2626]/25">
              <div className="flex items-center gap-2.5">
                <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                  FACT #{String(currentIndex + 1).padStart(2, '0')} OF {totalQuestions}
                </span>
                <span className="text-[#f2efe6]/25" aria-hidden="true">/</span>
                <span className="spidey-mono text-[10px] text-[#f2efe6]/60">
                  {question.issueRef}
                </span>
              </div>
              <span className="spidey-mono text-[10px] text-[#ff3b2f] border border-[#dc2626]/45 bg-[#050507]/55 px-2.5 py-0.5">
                {question.difficulty}
              </span>
            </div>

            {narrativeState !== 'reveal' ? (
              <div className="pt-6">
                <span className="spidey-mono text-[10px] text-[#f2efe6]/55 block mb-3">
                  VERIFICATION PROMPT — CANON FACT OR MYTH?
                </span>
                <div className="border border-[#dc2626]/30 bg-[#050507]/60 p-5 sm:p-7">
                  <h3 className="font-comic text-2xl sm:text-3xl lg:text-[2.1rem] tracking-wide text-[#f2efe6] leading-[1.2]">
                    “{question.statement}”
                  </h3>
                </div>

                {showHint && (
                  <div className="mt-4 border border-[#ff3b2f]/45 bg-[#140507]/65 p-4 flex items-start gap-3">
                    <Lightbulb className="w-4 h-4 text-[#ff3b2f] flex-shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm font-normal text-[#f2efe6]/85 leading-relaxed">
                      <span className="spidey-mono text-[10px] text-[#ff3b2f] mr-2">SPIDEY HINT:</span>
                      {question.spideyHint}
                    </p>
                  </div>
                )}

                <p className="text-xs font-normal text-[#f2efe6]/60 mt-4">
                  Evaluate the statement against Earth-616 continuity and lock in your verdict below.
                </p>
              </div>
            ) : (
              <div className="pt-6 animate-panel-enter space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`spidey-mono text-[10px] px-3 py-1 border ${
                      activeChoice?.isCorrect
                        ? 'border-[#f2efe6]/70 text-[#f2efe6] bg-[#f2efe6]/12'
                        : 'border-[#ff3b2f] text-[#ff3b2f] bg-[#dc2626]/20'
                    }`}
                  >
                    {activeChoice?.isCorrect ? '✓ CANON ACCURACY VERIFIED' : '✕ ILLUSION EXPOSED'}
                  </span>
                  <span className="spidey-mono text-[10px] text-[#f2efe6]/60">
                    VERDICT: {question.isTrue ? 'CANON TRUE' : 'CANON FICTION'}
                  </span>
                </div>

                <div className="border border-[#dc2626]/35 bg-[#050507]/65 p-5">
                  <span className="spidey-mono text-[10px] text-[#ff3b2f] block mb-1.5">
                    ARCHIVAL ENTRY
                  </span>
                  <h3 className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6]">
                    {question.storyTitle}
                  </h3>
                  <p className="text-sm font-normal text-[#f2efe6]/75 leading-relaxed mt-3">
                    {question.storyBody}
                  </p>
                </div>
              </div>
            )}
          </div>

          {narrativeState !== 'reveal' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 mt-6 border-t border-[#dc2626]/25">
              <button
                type="button"
                onClick={(e) => handleChoice(true, e)}
                disabled={activeChoice !== null}
                className={`min-h-[56px] border py-3.5 px-5 flex items-center justify-center gap-3 cursor-pointer transition-colors ${
                  activeChoice?.choice === true
                    ? activeChoice.isCorrect
                      ? 'border-[#f2efe6] bg-[#f2efe6]/20 text-[#f2efe6]'
                      : 'border-[#ff3b2f] bg-[#dc2626]/30 text-[#f2efe6]'
                    : 'border-[#f2efe6]/20 hover:border-[#f2efe6] bg-[#050507]/65 hover:bg-[#f2efe6]/10 text-[#f2efe6]'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 text-[#f2efe6]" />
                <div className="text-left">
                  <span className="spidey-mono text-[9px] text-[#f2efe6]/55 block">CANON RECORD</span>
                  <span className="font-comic text-xl tracking-wider leading-none">TRUE</span>
                </div>
              </button>

              <button
                type="button"
                onClick={(e) => handleChoice(false, e)}
                disabled={activeChoice !== null}
                className={`min-h-[56px] border py-3.5 px-5 flex items-center justify-center gap-3 cursor-pointer transition-colors ${
                  activeChoice?.choice === false
                    ? activeChoice.isCorrect
                      ? 'border-[#f2efe6] bg-[#f2efe6]/20 text-[#f2efe6]'
                      : 'border-[#ff3b2f] bg-[#dc2626]/30 text-[#f2efe6]'
                    : 'border-[#dc2626]/45 hover:border-[#ff3b2f] bg-[#050507]/65 hover:bg-[#dc2626]/20 text-[#f2efe6]'
                }`}
              >
                <XCircle className="w-5 h-5 text-[#ff3b2f]" />
                <div className="text-left">
                  <span className="spidey-mono text-[9px] text-[#f2efe6]/55 block">FABRICATION</span>
                  <span className="font-comic text-xl tracking-wider leading-none">FALSE</span>
                </div>
              </button>
            </div>
          ) : (
            <div className="pt-5 mt-6 border-t border-[#dc2626]/25 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                  REWARD: {activeChoice?.isCorrect ? `+${200 * Math.max(combo, 1)} PTS` : '0 PTS'}
                </span>
                {combo > 1 && activeChoice?.isCorrect && (
                  <span className="spidey-mono text-[10px] text-[#f2efe6]">
                    COMBO ×{combo}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleAdvanceNext}
                className="min-h-[44px] border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] spidey-mono text-[10px] px-5 py-2.5 inline-flex items-center gap-2 cursor-pointer transition-colors ml-auto"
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
          className="lg:col-span-4 spidey-glass p-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#dc2626]/25 mb-4">
              <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                SPIDER-SENSE RADAR
              </span>
              <span className="spidey-mono text-[9px] text-[#f2efe6]/55">
                LIVE FEED
              </span>
            </div>

            <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-4 mb-4">
              <p className="text-xs sm:text-sm font-normal text-[#f2efe6]/85 leading-relaxed">
                {narrativeState === 'reveal'
                  ? activeChoice?.isCorrect
                    ? 'Clean intercept. Your continuity calibration held under pressure.'
                    : 'Mysterio slipped past the sensor array on that statement. Review the archive log and recalibrate.'
                  : showHint
                  ? question.spideyHint
                  : 'Listen closely to the signal. Toggle the tactical hint below if you need a continuity cross-check.'}
              </p>
            </div>

            <div className="border border-[#dc2626]/25 bg-[#050507]/55 flex flex-col items-center justify-center p-4">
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
              <div className="mt-3 pt-3 border-t border-[#dc2626]/20 w-full flex justify-center">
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
                className="w-full min-h-[44px] mt-4 border border-[#dc2626]/40 hover:border-[#ff3b2f] bg-[#050507]/65 py-2.5 px-4 spidey-mono text-[10px] text-[#ff3b2f] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{showHint ? 'HIDE TACTICAL HINT' : 'REQUEST TACTICAL HINT'}</span>
              </button>
            )}
          </div>

          <div className="pt-4 border-t border-[#dc2626]/25 flex justify-between items-center spidey-mono text-[10px] text-[#f2efe6]/60 mt-4">
            <span>
              MULTIPLIER <strong className="text-[#ff3b2f] ml-1">×{combo}.0</strong>
            </span>
            <span className="text-[#f2efe6]">
              {narrativeState === 'reveal' ? 'READY' : 'ACTIVE'}
            </span>
          </div>
        </aside>
      </div>
    </section>
  );
};
