import React, { useState } from 'react';
import { MCQQuestion } from '../../types';
import { playSound } from '../../utils/audio';
import { ComicImpactBurst } from '../ComicActionOverlay';

interface WebOfKnowledgeModeProps {
  question: MCQQuestion;
  currentIndex: number;
  totalQuestions: number;
  onAnswer: (index: number) => void;
  onTriggerWeb: (e: React.MouseEvent) => void;
}

export const WebOfKnowledgeMode: React.FC<WebOfKnowledgeModeProps> = ({
  question,
  currentIndex,
  totalQuestions,
  onAnswer,
  onTriggerWeb
}) => {
  const letters = ['A', 'B', 'C', 'D'];
  const [selectedIdx, setSelectedIdx] = useState<{ index: number; isCorrect: boolean } | null>(null);
  const [impact, setImpact] = useState<{
    type: 'correct' | 'wrong' | null;
    text: string;
    subtext: string;
    points?: number;
  } | null>(null);

  const handleClick = (idx: number, e: React.MouseEvent) => {
    if (selectedIdx !== null) return;
    const isCorrect = idx === question.correctIndex;
    setSelectedIdx({ index: idx, isCorrect });
    onTriggerWeb(e);

    if (isCorrect) {
      playSound('bam');
      setImpact({
        type: 'correct',
        text: 'MATCHED',
        subtext: 'ARCHIVE CONFIRMED',
        points: 300
      });
    } else {
      playSound('wrong');
      setImpact({
        type: 'wrong',
        text: 'MISMATCH',
        subtext: 'CONTINUITY ERROR',
        points: 0
      });
    }

    setTimeout(() => {
      setImpact(null);
      setSelectedIdx(null);
      onAnswer(idx);
    }, 450);
  };

  return (
    <section className="space-y-4 relative" aria-label="Web of Knowledge Challenge">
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
        <div className="flex flex-wrap justify-between items-center pb-4 border-b border-white/10 gap-2">
          <span className="haplo-mono text-[10px] text-[#8fc3e6]">
            WEB OF KNOWLEDGE · QUESTION #{currentIndex + 1} OF {totalQuestions}
          </span>
          <span className="haplo-mono text-[10px] text-[#ffb02e]">
            {question.archiveRef}
          </span>
        </div>

        <div className="my-6 border border-white/14 bg-[#060b14]/85 p-5 sm:p-7">
          <span className="haplo-mono text-[10px] text-white/45 block mb-2">
            DAILY BUGLE ARCHIVE INQUIRY
          </span>
          <h3 className="text-xl sm:text-2xl lg:text-3xl font-light text-white leading-snug">
            {question.question}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.options.map((opt, idx) => {
            const isChosen = selectedIdx?.index === idx;
            const isCorrect = selectedIdx?.isCorrect;
            return (
              <button
                key={idx}
                type="button"
                onClick={(e) => handleClick(idx, e)}
                className={`min-h-[56px] border p-4 text-left flex items-center gap-3.5 cursor-pointer transition-colors ${
                  isChosen
                    ? isCorrect
                      ? 'border-[#8fc3e6] bg-[#8fc3e6]/20 text-white'
                      : 'border-[#ef4444] bg-[#ef4444]/20 text-white'
                    : 'border-white/16 hover:border-[#8fc3e6] bg-[#060b14]/80 hover:bg-[#0d1f38] text-white'
                }`}
              >
                <span
                  className={`w-8 h-8 flex items-center justify-center haplo-mono text-xs flex-shrink-0 border ${
                    isChosen
                      ? 'border-white/60 bg-white/10 text-white'
                      : 'border-white/20 text-[#8fc3e6]'
                  }`}
                >
                  {letters[idx]}
                </span>
                <span className="text-sm sm:text-base font-light leading-snug">
                  {opt}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
