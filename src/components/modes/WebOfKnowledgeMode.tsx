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
        className="spidey-glass p-6 sm:p-8 animate-panel-enter"
      >
        <div className="flex flex-wrap justify-between items-center pb-4 border-b border-[#dc2626]/25 gap-2">
          <span className="spidey-mono text-[10px] text-[#ff3b2f]">
            WEB OF KNOWLEDGE · QUESTION #{currentIndex + 1} OF {totalQuestions}
          </span>
          <span className="spidey-mono text-[10px] text-[#f2efe6]/70">
            {question.archiveRef}
          </span>
        </div>

        <div className="my-6 border border-[#dc2626]/30 bg-[#050507]/60 p-5 sm:p-7">
          <span className="spidey-mono text-[10px] text-[#f2efe6]/50 block mb-2">
            DAILY BUGLE ARCHIVE INQUIRY
          </span>
          <h3 className="font-comic text-2xl sm:text-3xl lg:text-4xl tracking-wide text-[#f2efe6] leading-snug">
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
                      ? 'border-[#f2efe6] bg-[#f2efe6]/18 text-[#f2efe6]'
                      : 'border-[#ff3b2f] bg-[#dc2626]/30 text-[#f2efe6]'
                    : 'border-[#dc2626]/30 hover:border-[#ff3b2f] bg-[#050507]/65 hover:bg-[#dc2626]/15 text-[#f2efe6]'
                }`}
              >
                <span
                  className={`w-8 h-8 flex items-center justify-center spidey-mono text-xs flex-shrink-0 border ${
                    isChosen
                      ? 'border-[#f2efe6]/70 bg-[#f2efe6]/10 text-[#f2efe6]'
                      : 'border-[#dc2626]/45 text-[#ff3b2f]'
                  }`}
                >
                  {letters[idx]}
                </span>
                <span className="text-sm sm:text-base font-normal leading-snug">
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
