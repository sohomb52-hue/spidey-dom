import React, { useState } from 'react';
import { WhoSaidItQuestion } from '../../types';
import { LikeButton } from '../common/LikeButton';
import { Quote } from 'lucide-react';
import { playSound } from '../../utils/audio';
import { ComicImpactBurst } from '../ComicActionOverlay';

interface WhoSaidItModeProps {
  question: WhoSaidItQuestion;
  currentIndex: number;
  totalQuestions: number;
  onAnswer: (choiceIndex: number) => void;
  onTriggerWeb: (e: React.MouseEvent) => void;
}

export const WhoSaidItMode: React.FC<WhoSaidItModeProps> = ({
  question,
  currentIndex,
  totalQuestions,
  onAnswer,
  onTriggerWeb
}) => {
  const [selectedIdx, setSelectedIdx] = useState<{ index: number; isCorrect: boolean } | null>(null);
  const [impact, setImpact] = useState<{
    type: 'correct' | 'wrong' | null;
    text: string;
    subtext: string;
    points?: number;
  } | null>(null);

  const handleSelect = (idx: number, e: React.MouseEvent) => {
    if (selectedIdx !== null) return;
    const isCorrect = idx === question.correctIndex;
    setSelectedIdx({ index: idx, isCorrect });
    onTriggerWeb(e);

    if (isCorrect) {
      playSound('bam');
      setImpact({
        type: 'correct',
        text: 'IDENTIFIED',
        subtext: 'SPEAKER VERIFIED',
        points: 200
      });
    } else {
      playSound('wrong');
      setImpact({
        type: 'wrong',
        text: 'MISMATCH',
        subtext: 'WRONG VOICE SIGNATURE',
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
    <section className="space-y-4 relative" aria-label="Who Said It Dialogue Challenge">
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
        <div className="flex flex-wrap items-center justify-between border-b border-[#dc2626]/25 pb-4 mb-6 gap-2">
          <div>
            <span className="spidey-mono text-[10px] text-[#ff3b2f]">
              QUOTE CHALLENGE · #{currentIndex + 1} OF {totalQuestions}
            </span>
            <h3 className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6] mt-1">
              Who Spoke These Words in Canon?
            </h3>
          </div>
          <span className="spidey-mono text-[10px] text-[#ff3b2f] border border-[#dc2626]/45 bg-[#050507]/60 px-2.5 py-1">
            {question.issueRef}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mb-6 items-center">
          <div className="md:col-span-4 border border-[#dc2626]/30 bg-[#050507]/65 p-4 flex flex-col items-center">
            <span className="spidey-mono text-[9px] text-[#f2efe6]/55 mb-2">
              SPEAKER VISUAL ARCHIVE
            </span>
            <div className="w-full h-44 border border-[#dc2626]/30 overflow-hidden bg-[#050507]">
              <img
                src={question.characterImage}
                alt="Mystery Speaker Artwork"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-90 hover:scale-[1.03] transition-transform duration-300"
              />
            </div>

            <div className="mt-3 pt-3 border-t border-[#dc2626]/20 w-full flex justify-center">
              <LikeButton
                id={`who-said-it-img-${question.id}`}
                initialLikes={720 + question.id * 85}
                label="ENDORSE"
                compact
              />
            </div>
          </div>

          <div className="md:col-span-8 border border-[#dc2626]/40 bg-[#050507]/65 p-6 sm:p-7">
            <Quote className="w-6 h-6 text-[#ff3b2f]/65 mb-3" />
            <h4 className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6] leading-relaxed">
              “{question.quote}”
            </h4>
            <div className="mt-4 pt-3 border-t border-[#dc2626]/20 flex items-center justify-between spidey-mono text-[9px] text-[#f2efe6]/50">
              <span>TRANSCRIPT ARCHIVE</span>
              <span className="text-[#ff3b2f]">CANON DIALOGUE</span>
            </div>
          </div>
        </div>

        <div className="border border-[#dc2626]/25 bg-[#050507]/55 p-4 sm:p-5">
          <span className="spidey-mono text-[10px] text-[#f2efe6]/60 block mb-3">
            SELECT CANONICAL SPEAKER
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options.map((opt, idx) => {
              const isSelected = selectedIdx?.index === idx;
              const isCorrect = selectedIdx?.isCorrect;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => handleSelect(idx, e)}
                  className={`min-h-[52px] border p-3.5 text-left flex items-center gap-3 cursor-pointer transition-colors ${
                    isSelected
                      ? isCorrect
                        ? 'border-[#f2efe6] bg-[#f2efe6]/18 text-[#f2efe6]'
                        : 'border-[#ff3b2f] bg-[#dc2626]/30 text-[#f2efe6]'
                      : 'border-[#dc2626]/30 hover:border-[#ff3b2f] bg-[#0a0a0d]/70 hover:bg-[#dc2626]/15 text-[#f2efe6]'
                  }`}
                >
                  <span className="w-7 h-7 flex items-center justify-center spidey-mono text-xs flex-shrink-0 border border-[#dc2626]/45 text-[#ff3b2f]">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-sm sm:text-base font-normal leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
