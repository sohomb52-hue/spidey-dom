import React, { useState } from 'react';
import { RogueDossier } from '../../types';
import { LikeButton } from '../common/LikeButton';
import { playSound } from '../../utils/audio';
import { ComicImpactBurst } from '../ComicActionOverlay';

interface WhoIsItModeProps {
  dossier: RogueDossier;
  currentIndex: number;
  totalDossiers: number;
  onGuess: (suspectId: string) => void;
  onTriggerWeb: (e: React.MouseEvent) => void;
}

export const WhoIsItMode: React.FC<WhoIsItModeProps> = ({
  dossier,
  currentIndex,
  totalDossiers,
  onGuess,
  onTriggerWeb
}) => {
  const [activeGuess, setActiveGuess] = useState<{ id: string; isCorrect: boolean } | null>(null);
  const [impact, setImpact] = useState<{
    type: 'correct' | 'wrong' | null;
    text: string;
    subtext: string;
    points?: number;
  } | null>(null);

  const handleGuess = (id: string, e: React.MouseEvent) => {
    if (activeGuess !== null) return;
    const isCorrect = id === dossier.id;
    setActiveGuess({ id, isCorrect });
    onTriggerWeb(e);

    if (isCorrect) {
      playSound('bam');
      setImpact({
        type: 'correct',
        text: 'CAPTURED',
        subtext: 'ADVERSARY IDENTIFIED',
        points: 250
      });
    } else {
      playSound('wrong');
      setImpact({
        type: 'wrong',
        text: 'MISMATCH',
        subtext: 'INNOCENT ALIBI',
        points: 0
      });
    }

    setTimeout(() => {
      setImpact(null);
      setActiveGuess(null);
      onGuess(id);
    }, 450);
  };

  return (
    <section className="space-y-4 relative" aria-label="Who Is It Rogues Gallery Challenge">
      {impact && (
        <ComicImpactBurst
          type={impact.type}
          text={impact.text}
          subtext={impact.subtext}
          points={impact.points}
        />
      )}

      <div
        key={dossier.id}
        className="border-t border-[#dc2626]/35 pt-6 animate-panel-enter"
      >
        <div className="flex flex-wrap items-center justify-between border-b border-[#dc2626]/25 pb-4 mb-6 gap-2">
          <div>
            <span className="spidey-mono text-[10px] text-[#ff3b2f]">
              ROGUES GALLERY · DOSSIER #{currentIndex + 1} OF {totalDossiers}
            </span>
            <h3 className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6] mt-1">
              Identify the Multiverse Adversary
            </h3>
          </div>
          <span className="spidey-mono text-[10px] text-[#ff3b2f]">
            3 EVIDENCE CLUES
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 items-stretch">
          <div className="lg:col-span-4 border-t border-[#dc2626]/25 pt-4 flex flex-col items-center justify-between">
            <div className="w-full flex items-center justify-between mb-3">
              <span className="spidey-mono text-[9px] text-[#f2efe6]/60">
                SURVEILLANCE FEED
              </span>
              <span className="spidey-mono text-[9px] text-[#ff3b2f]">
                CAM #07
              </span>
            </div>
            <div className="relative w-full h-44 overflow-hidden border-y border-[#dc2626]/25 bg-transparent">
              <img
                src={dossier.image}
                alt="Classified suspect surveillance"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-90 hover:scale-[1.03] transition-transform duration-300"
              />
            </div>
            <div className="mt-3 pt-3 w-full flex justify-center">
              <LikeButton
                id={`rogue-dossier-${dossier.id}`}
                initialLikes={890}
                label="ENDORSE"
                compact
              />
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {dossier.clues.map((clue, idx) => (
              <div
                key={idx}
                className="border-t border-[#dc2626]/30 pt-4 flex flex-col justify-between"
              >
                <div>
                  <span className="spidey-mono text-[10px] text-[#ff3b2f] block mb-2">
                    CLUE 0{idx + 1}
                  </span>
                  <p className="text-sm font-normal text-[#f2efe6]/90 leading-relaxed">
                    “{clue}”
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-[#dc2626]/20 flex justify-end spidey-mono text-[9px] text-[#f2efe6]/50">
                  ARCHIVE RECORD
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#dc2626]/25 pt-5">
          <span className="spidey-mono text-[10px] text-[#f2efe6]/65 block mb-3">
            SELECT SUSPECT IDENTITY
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {dossier.options.map((opt) => {
              const isSelected = activeGuess?.id === opt.id;
              const isCorrect = activeGuess?.isCorrect;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={(e) => handleGuess(opt.id, e)}
                  className={`min-h-[48px] border bg-transparent p-3.5 text-sm font-medium text-center cursor-pointer transition-colors ${
                    isSelected
                      ? isCorrect
                        ? 'border-[#f2efe6] bg-[#f2efe6]/16 text-[#f2efe6]'
                        : 'border-[#ff3b2f] bg-[#dc2626]/22 text-[#f2efe6]'
                      : 'border-[#dc2626]/45 hover:border-[#ff3b2f] hover:bg-[#dc2626]/14 text-[#f2efe6]'
                  }`}
                >
                  {opt.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
