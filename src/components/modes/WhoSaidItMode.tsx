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
        className="border border-white/14 bg-[#0a1729]/85 backdrop-blur-md p-6 sm:p-8 animate-panel-enter"
      >
        <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-4 mb-6 gap-2">
          <div>
            <span className="haplo-mono text-[10px] text-[#8fc3e6]">
              QUOTE CHALLENGE · #{currentIndex + 1} OF {totalQuestions}
            </span>
            <h3 className="text-xl sm:text-2xl font-light text-white mt-1">
              Who Spoke These Words in Canon?
            </h3>
          </div>
          <span className="haplo-mono text-[10px] text-[#ffb02e] border border-[#ffb02e]/35 px-2.5 py-1">
            {question.issueRef}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mb-6 items-center">
          <div className="md:col-span-4 border border-white/14 bg-[#060b14]/90 p-4 flex flex-col items-center">
            <span className="haplo-mono text-[9px] text-white/50 mb-2">
              SPEAKER VISUAL ARCHIVE
            </span>
            <div className="w-full h-44 border border-white/14 overflow-hidden bg-[#060b14]">
              <img
                src={question.characterImage}
                alt="Mystery Speaker Artwork"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-90 hover:scale-[1.03] transition-transform duration-300"
              />
            </div>

            <div className="mt-3 pt-3 border-t border-white/10 w-full flex justify-center">
              <LikeButton
                id={`who-said-it-img-${question.id}`}
                initialLikes={720 + question.id * 85}
                label="ENDORSE"
                compact
              />
            </div>
          </div>

          <div className="md:col-span-8 border border-[#8fc3e6]/30 bg-[#060b14]/85 p-6 sm:p-7">
            <Quote className="w-6 h-6 text-[#8fc3e6]/50 mb-3" />
            <h4 className="text-xl sm:text-2xl font-light text-white leading-relaxed">
              “{question.quote}”
            </h4>
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between haplo-mono text-[9px] text-white/45">
              <span>TRANSCRIPT ARCHIVE</span>
              <span className="text-[#8fc3e6]">CANON DIALOGUE</span>
            </div>
          </div>
        </div>

        <div className="border border-white/12 bg-[#060b14]/75 p-4 sm:p-5">
          <span className="haplo-mono text-[10px] text-white/55 block mb-3">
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
                        ? 'border-[#8fc3e6] bg-[#8fc3e6]/20 text-white'
                        : 'border-[#ef4444] bg-[#ef4444]/20 text-white'
                      : 'border-white/18 hover:border-[#8fc3e6] bg-[#0a1729] hover:bg-[#0d1f38] text-white'
                  }`}
                >
                  <span className="w-7 h-7 flex items-center justify-center haplo-mono text-xs flex-shrink-0 border border-white/20 text-[#8fc3e6]">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-sm sm:text-base font-light leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
