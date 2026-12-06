import React, { useEffect, useState, useRef } from 'react';
import { SpeedQuestion } from '../../types';
import { playSound } from '../../utils/audio';
import { Zap } from 'lucide-react';
import { ComicImpactBurst } from '../ComicActionOverlay';

interface SpeedModeProps {
  question: SpeedQuestion;
  currentIndex: number;
  totalQuestions: number;
  onAnswer: (choiceIndex: number, timeLeft: number) => void;
  onTimeExpired: () => void;
  onTriggerWeb: (e: React.MouseEvent) => void;
}

export const SpeedMode: React.FC<SpeedModeProps> = ({
  question,
  currentIndex,
  totalQuestions: _totalQuestions,
  onAnswer,
  onTimeExpired,
  onTriggerWeb
}) => {
  const [timeLeft, setTimeLeft] = useState<number>(10.0);
  const timerRef = useRef<number | null>(null);

  const [selectedIdx, setSelectedIdx] = useState<{ index: number; isCorrect: boolean } | null>(null);
  const [impact, setImpact] = useState<{
    type: 'correct' | 'wrong' | null;
    text: string;
    subtext: string;
    points?: number;
  } | null>(null);

  useEffect(() => {
    setTimeLeft(10.0);
    setSelectedIdx(null);
    setImpact(null);
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.15) {
          if (timerRef.current) clearInterval(timerRef.current);
          onTimeExpired();
          return 0.0;
        }
        const next = Math.max(0, prev - 0.1);
        if (Math.round(next * 10) % 10 === 0 && next <= 3) {
          playSound('tick');
        }
        return parseFloat(next.toFixed(1));
      });
    }, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [question, onTimeExpired]);

  const handleChoose = (idx: number, e: React.MouseEvent) => {
    if (timerRef.current) clearInterval(timerRef.current);
    const isCorrect = idx === question.correctIndex;
    setSelectedIdx({ index: idx, isCorrect });
    onTriggerWeb(e);

    if (isCorrect) {
      playSound('bam');
      setImpact({
        type: 'correct',
        text: 'LOCKED',
        subtext: 'REFLEX RECORD',
        points: Math.round(100 + timeLeft * 20)
      });
    } else {
      playSound('wrong');
      setImpact({
        type: 'wrong',
        text: 'MISSED',
        subtext: 'OUTPACED',
        points: 0
      });
    }

    setTimeout(() => {
      setImpact(null);
      setSelectedIdx(null);
      onAnswer(idx, timeLeft);
    }, 450);
  };

  const percent = (timeLeft / 10.0) * 100;

  return (
    <section className="space-y-4 relative" aria-label="Spider-Sense Timed Challenge">
      {impact && (
        <ComicImpactBurst
          type={impact.type}
          text={impact.text}
          subtext={impact.subtext}
          points={impact.points}
        />
      )}

      <div
        key={question.id}
        className="spidey-glass p-6 sm:p-8 animate-panel-enter"
      >
        <div className="flex flex-wrap items-center justify-between border-b border-[#dc2626]/25 pb-4 mb-5 gap-2">
          <div className="flex items-center gap-2.5">
            <Zap className="text-[#ff3b2f] w-5 h-5" />
            <h3 className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6]">
              Spider-Sense Timed Challenge #{currentIndex + 1}
            </h3>
          </div>
          <div className="border border-[#dc2626]/55 bg-[#050507]/75 px-3 py-1 spidey-mono text-base text-[#ff3b2f] tabular-nums">
            {timeLeft.toFixed(1)}s
          </div>
        </div>

        {/* Hairline Timer Meter */}
        <div className="w-full bg-[#050507]/75 border border-[#dc2626]/30 h-2.5 mb-6 overflow-hidden">
          <div
            className="h-full transition-all duration-100"
            style={{
              width: `${percent}%`,
              background:
                percent > 35
                  ? 'linear-gradient(90deg, #dc2626, #ff3b2f, #f2efe6)'
                  : '#ff3b2f'
            }}
          />
        </div>

        <div className="border border-[#dc2626]/30 bg-[#050507]/60 p-6 text-center mb-6">
          <span className="spidey-mono text-[10px] text-[#ff3b2f] block mb-2">
            RAPID-FIRE REFLEX TEST
          </span>
          <h4 className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6] leading-snug">
            {question.prompt}
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {question.options.map((opt, idx) => {
            const isSelected = selectedIdx?.index === idx;
            const isCorrect = selectedIdx?.isCorrect;
            return (
              <button
                key={idx}
                type="button"
                onClick={(e) => handleChoose(idx, e)}
                className={`min-h-[56px] border py-4 px-4 text-sm sm:text-base font-medium text-center cursor-pointer transition-colors ${
                  isSelected
                    ? isCorrect
                      ? 'border-[#f2efe6] bg-[#f2efe6]/18 text-[#f2efe6]'
                      : 'border-[#ff3b2f] bg-[#dc2626]/30 text-[#f2efe6]'
                    : 'border-[#dc2626]/35 hover:border-[#ff3b2f] bg-[#050507]/65 hover:bg-[#dc2626]/18 text-[#f2efe6]'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
