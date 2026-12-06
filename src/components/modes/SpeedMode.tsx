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
        className="border border-white/14 bg-[#0a1729]/85 backdrop-blur-md p-6 sm:p-8 animate-panel-enter"
      >
        <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-4 mb-5 gap-2">
          <div className="flex items-center gap-2.5">
            <Zap className="text-[#ffb02e] w-5 h-5" />
            <h3 className="text-xl sm:text-2xl font-light text-white">
              Spider-Sense Timed Challenge #{currentIndex + 1}
            </h3>
          </div>
          <div className="border border-[#ffb02e]/45 bg-[#060b14] px-3 py-1 haplo-mono text-base text-[#ffb02e] tabular-nums">
            {timeLeft.toFixed(1)}s
          </div>
        </div>

        {/* Hairline Timer Meter */}
        <div className="w-full bg-[#060b14] border border-white/14 h-2.5 mb-6 overflow-hidden">
          <div
            className="h-full transition-all duration-100"
            style={{
              width: `${percent}%`,
              background:
                percent > 35
                  ? 'linear-gradient(90deg, #8fc3e6, #ffb02e)'
                  : '#ef4444'
            }}
          />
        </div>

        <div className="border border-white/14 bg-[#060b14]/85 p-6 text-center mb-6">
          <span className="haplo-mono text-[10px] text-[#8fc3e6] block mb-2">
            RAPID-FIRE REFLEX TEST
          </span>
          <h4 className="text-xl sm:text-2xl font-light text-white leading-snug">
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
                className={`min-h-[56px] border py-4 px-4 text-sm sm:text-base font-normal text-center cursor-pointer transition-colors ${
                  isSelected
                    ? isCorrect
                      ? 'border-[#8fc3e6] bg-[#8fc3e6]/20 text-white'
                      : 'border-[#ef4444] bg-[#ef4444]/20 text-white'
                    : 'border-white/18 hover:border-[#8fc3e6] bg-[#060b14]/80 hover:bg-[#0d1f38] text-white'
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
