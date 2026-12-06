import React, { useState, useEffect } from 'react';
import { CanonEventCaseFile } from '../../data/canonArchivesData';
import { playSound } from '../../utils/audio';
import { LikeButton } from '../common/LikeButton';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Globe2,
  BookOpen,
  Sparkles,
  Users,
  AlertTriangle,
  FileText,
  Volume2,
  CheckCircle2,
  Share2,
  Zap,
  Bookmark
} from 'lucide-react';

interface CanonCaseFileModalProps {
  event: CanonEventCaseFile;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onTriggerWeb?: (e: React.MouseEvent) => void;
  onRecordFact?: (factTitle: string) => void;
}

export const CanonCaseFileModal: React.FC<CanonCaseFileModalProps> = ({
  event,
  onClose,
  onNext,
  onPrev,
  onTriggerWeb,
  onRecordFact
}) => {
  const [activeTab, setActiveTab] = useState<'dossier' | 'evidence' | 'quote'>('dossier');
  const [isWebStamped, setIsWebStamped] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  useEffect(() => {
    document.body.classList.add('modal-open');

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playSound('click');
        onClose();
      } else if (e.key === 'ArrowRight') {
        playSound('thwip');
        onNext();
      } else if (e.key === 'ArrowLeft') {
        playSound('thwip');
        onPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, onNext, onPrev]);

  useEffect(() => {
    setIsWebStamped(false);
  }, [event.id]);

  const handleWebStamp = (e: React.MouseEvent) => {
    playSound('thwip');
    setIsWebStamped(true);
    if (onTriggerWeb) {
      onTriggerWeb(e);
    }
    if (onRecordFact) {
      onRecordFact(event.title);
    }
  };

  const handleShareCitation = () => {
    playSound('click');
    const textToCopy = `CANON ARCHIVE FILE #${event.eventNumber}: ${event.title} (${event.keyIssue}) - Verified Spider-Verse Continuity.`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-file-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#050507]/85 backdrop-blur-md overflow-hidden animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col my-auto spidey-glass bg-[#0a0a0d]/85 text-[#f2efe6] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="bg-[#050507]/85 px-4 sm:px-6 py-3 flex items-center justify-between border-b border-[#dc2626]/30">
          <div className="flex items-center gap-3">
            <span className="spidey-mono text-[10px] text-[#ff3b2f]">
              CLASSIFIED ARCHIVE
            </span>
            <span className="text-[#f2efe6]/20 hidden sm:inline" aria-hidden="true">/</span>
            <span className="spidey-mono text-[10px] text-[#f2efe6]/75 hidden sm:inline">
              CASE FILE #{event.eventNumber} · {event.keyIssue.split('(')[0].trim().toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playSound('thwip');
                onPrev();
              }}
              title="Previous Case File (Left Arrow)"
              className="min-h-[38px] px-2.5 border border-[#dc2626]/35 hover:border-[#ff3b2f] text-[#f2efe6]/80 hover:text-[#f2efe6] spidey-mono text-[10px] cursor-pointer inline-flex items-center gap-1 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PREV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('thwip');
                onNext();
              }}
              title="Next Case File (Right Arrow)"
              className="min-h-[38px] px-2.5 border border-[#dc2626]/35 hover:border-[#ff3b2f] text-[#f2efe6]/80 hover:text-[#f2efe6] spidey-mono text-[10px] cursor-pointer inline-flex items-center gap-1 transition-colors"
            >
              <span className="hidden sm:inline">NEXT</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('click');
                onClose();
              }}
              className="min-w-[38px] min-h-[38px] border border-[#dc2626]/40 hover:border-[#ff3b2f] text-[#f2efe6]/80 hover:text-[#ff3b2f] flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Close Case File"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Citation Sub-Bar */}
        <div className="bg-[#140507]/70 px-4 sm:px-6 py-2.5 border-b border-[#dc2626]/20 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="spidey-mono text-[10px] text-[#f2efe6]/80 bg-[#050507]/75 px-2 py-0.5 border border-[#dc2626]/30">
              #{event.id.toUpperCase()}
            </span>
            <span className="spidey-mono text-[10px] text-[#f2efe6]/60 hidden sm:inline">
              {event.keyIssue}
            </span>
          </div>

          {event.statusBadge === 'CANON_CONFIRMED' ? (
            <div className="inline-flex items-center gap-1.5 spidey-mono text-[10px] text-[#f2efe6]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#ff3b2f]" />
              <span>CANON CONFIRMED · {event.universe}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 spidey-mono text-[10px] text-[#ff3b2f]">
              <Globe2 className="w-3.5 h-3.5" />
              <span>ALTERNATE UNIVERSE · {event.universeTag}</span>
            </div>
          )}
        </div>

        {/* Main Content Grid */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Left Column: Art & Specs */}
            <div className="md:col-span-5 flex flex-col space-y-4">
              <div className="border border-[#dc2626]/30 bg-[#050507]/70 overflow-hidden">
                <div className="relative h-56 sm:h-64 overflow-hidden">
                  <img
                    src={event.coverImageUrl}
                    alt={event.title}
                    className="w-full h-full object-cover opacity-90 hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 bg-[#050507]/85 border border-[#dc2626]/40 text-[#ff3b2f] spidey-mono text-[10px] px-2 py-0.5">
                    {event.soundEffect}
                  </div>
                  <div className="absolute top-3 right-3 bg-[#050507]/85 border border-[#f2efe6]/25 text-[#f2efe6] spidey-mono text-[10px] px-2 py-0.5">
                    #{event.eventNumber}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="spidey-mono text-[9px] text-[#ff3b2f]">
                      {event.publicationEra}
                    </span>
                    <h4 className="font-comic text-xl tracking-wide text-[#f2efe6] mt-0.5">
                      {event.comicStoryline}
                    </h4>
                  </div>
                </div>

                <div className="p-3 bg-[#0a0a0d]/85 border-t border-[#dc2626]/25 flex items-center justify-between gap-2">
                  <LikeButton
                    id={`modal-canon-${event.id}`}
                    initialLikes={840 + parseInt(event.eventNumber, 10) * 45}
                    label="LIKE"
                    compact
                  />

                  <button
                    type="button"
                    onClick={handleWebStamp}
                    className={`min-h-[38px] px-3 py-1.5 spidey-mono text-[10px] border cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                      isWebStamped
                        ? 'border-[#ff3b2f] bg-[#dc2626] text-[#f2efe6]'
                        : 'border-[#dc2626]/55 text-[#ff3b2f] hover:bg-[#dc2626]/20'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{isWebStamped ? 'STAMPED' : 'STAMP FILE'}</span>
                  </button>
                </div>
              </div>

              {/* Specifications */}
              <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-4 space-y-3 text-xs">
                <div className="flex items-center gap-2 spidey-mono text-[10px] text-[#ff3b2f] pb-2 border-b border-[#dc2626]/20">
                  <FileText className="w-3.5 h-3.5" />
                  <span>SPECIFICATIONS</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">KEY ISSUE</span>
                    <span className="text-[#f2efe6]/90 font-normal">{event.keyIssue}</span>
                  </div>
                  <div>
                    <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block">ERA</span>
                    <span className="text-[#f2efe6]/90 font-normal">{event.publicationEra}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#dc2626]/20">
                  <span className="spidey-mono text-[9px] text-[#f2efe6]/50 block mb-1.5">
                    PRIMARY CHARACTERS
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {event.importantCharacters.map((char, i) => (
                      <span
                        key={i}
                        className="border border-[#dc2626]/25 bg-[#0a0a0d]/80 text-[#f2efe6]/85 px-2 py-0.5 spidey-mono text-[9px]"
                      >
                        {char}
                      </span>
                    ))}
                  </div>
                </div>

                {event.villainAntagonist && (
                  <div className="pt-2 border-t border-[#dc2626]/20">
                    <span className="spidey-mono text-[9px] text-[#ff3b2f] inline-flex items-center gap-1 mb-1">
                      <AlertTriangle className="w-3 h-3" />
                      ANTAGONIST
                    </span>
                    <span className="block text-xs font-normal text-[#f2efe6]/85">
                      {event.villainAntagonist}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Tabs & Lore */}
            <div className="md:col-span-7 flex flex-col space-y-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                    CANON EVENT #{event.eventNumber}
                  </span>
                  <span className="text-[#f2efe6]/25" aria-hidden="true">/</span>
                  <span className="spidey-mono text-[10px] text-[#f2efe6]/70">
                    {event.universeTag}
                  </span>
                </div>
                <h3 id="case-file-title" className="font-comic text-3xl sm:text-4xl tracking-wide text-[#f2efe6] mt-1 leading-tight">
                  {event.title}
                </h3>
                <p className="text-xs font-normal text-[#f2efe6]/60 mt-1">
                  Storyline: {event.comicStoryline}
                </p>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap border-b border-[#dc2626]/25 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setActiveTab('dossier');
                  }}
                  className={`min-h-[40px] px-3.5 py-2 spidey-mono text-[10px] border-b-2 cursor-pointer transition-colors ${
                    activeTab === 'dossier'
                      ? 'border-[#ff3b2f] text-[#f2efe6]'
                      : 'border-transparent text-[#f2efe6]/50 hover:text-[#f2efe6]'
                  }`}
                >
                  INCIDENT REPORT
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setActiveTab('evidence');
                  }}
                  className={`min-h-[40px] px-3.5 py-2 spidey-mono text-[10px] border-b-2 cursor-pointer transition-colors ${
                    activeTab === 'evidence'
                      ? 'border-[#ff3b2f] text-[#f2efe6]'
                      : 'border-transparent text-[#f2efe6]/50 hover:text-[#f2efe6]'
                  }`}
                >
                  CANON EVIDENCE
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSound('spider-sense');
                    setActiveTab('quote');
                  }}
                  className={`min-h-[40px] px-3.5 py-2 spidey-mono text-[10px] border-b-2 cursor-pointer transition-colors ${
                    activeTab === 'quote'
                      ? 'border-[#ff3b2f] text-[#ff3b2f]'
                      : 'border-transparent text-[#f2efe6]/50 hover:text-[#f2efe6]'
                  }`}
                >
                  CANON QUOTE
                </button>
              </div>

              {activeTab === 'dossier' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-4 sm:p-5">
                    <div className="flex items-center gap-2 spidey-mono text-[10px] text-[#ff3b2f] mb-2">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>WHAT HAPPENED</span>
                    </div>
                    <p className="text-sm font-normal text-[#f2efe6]/85 leading-relaxed">
                      {event.whatHappened}
                    </p>
                  </div>

                  <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-4 sm:p-5">
                    <div className="flex items-center gap-2 spidey-mono text-[10px] text-[#ff3b2f] mb-2">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>WHY IT MATTERS</span>
                    </div>
                    <p className="text-sm font-normal text-[#f2efe6]/85 leading-relaxed">
                      {event.whyItMatters}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'evidence' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="border border-[#dc2626]/40 bg-[#050507]/65 p-4 sm:p-5">
                    <div className="flex items-center gap-2 spidey-mono text-[10px] text-[#ff3b2f] mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>VERIFIED CANON FACT</span>
                    </div>
                    <p className="text-sm font-normal text-[#f2efe6]/90 leading-relaxed">
                      {event.canonFact}
                    </p>
                  </div>

                  <div className="border border-[#dc2626]/25 bg-[#050507]/60 p-4 sm:p-5">
                    <div className="flex items-center gap-2 spidey-mono text-[10px] text-[#ff3b2f] mb-2">
                      <Users className="w-3.5 h-3.5" />
                      <span>CREATOR ARCHIVE NOTES</span>
                    </div>
                    <p className="text-sm font-normal text-[#f2efe6]/80 leading-relaxed">
                      {event.editorialSecret}
                    </p>
                    <div className="mt-3 pt-3 border-t border-[#dc2626]/20 flex justify-between items-center spidey-mono text-[9px] text-[#f2efe6]/50">
                      <span>VERIFIED BY</span>
                      <span className="text-[#f2efe6]/90">{event.verifiedBy}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'quote' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="border border-[#dc2626]/35 bg-[#050507]/65 p-5 sm:p-6">
                    <div className="flex justify-between items-center mb-3">
                      <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                        SPEAKER: {event.speechQuote.speaker.toUpperCase()}
                      </span>
                      <span className="spidey-mono text-[9px] text-[#f2efe6]/50">
                        {event.speechQuote.caption}
                      </span>
                    </div>

                    <div className="my-2 pl-4 border-l-2 border-[#ff3b2f]">
                      <p className="font-comic text-2xl sm:text-3xl tracking-wide text-[#f2efe6] leading-relaxed">
                        “{event.speechQuote.text}”
                      </p>
                    </div>

                    <div className="flex justify-between items-center mt-4 pt-3 border-t border-[#dc2626]/20">
                      <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                        {event.keyIssue}
                      </span>
                      <button
                        type="button"
                        onClick={() => playSound('spider-sense')}
                        className="inline-flex items-center gap-1.5 spidey-mono text-[10px] text-[#f2efe6]/80 hover:text-[#ff3b2f] cursor-pointer min-h-[36px]"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#ff3b2f]" />
                        <span>REPLAY SFX</span>
                      </button>
                    </div>
                  </div>

                  <div className="border border-[#dc2626]/25 bg-[#050507]/55 p-3 spidey-mono text-[10px] text-[#f2efe6]/65 flex items-center justify-between">
                    <span>{event.isMainCanon ? 'Earth-616 Anchor' : 'Multiverse Branch'}</span>
                    <span className="text-[#f2efe6]/90">{event.universeTag}</span>
                  </div>
                </div>
              )}

              {/* Bottom Footer Actions */}
              <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#dc2626]/20">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleShareCitation}
                    className="min-h-[40px] px-3.5 py-2 border border-[#dc2626]/35 hover:border-[#ff3b2f] text-[#f2efe6]/85 hover:text-[#f2efe6] spidey-mono text-[10px] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#ff3b2f]" />
                    <span>{copiedLink ? 'COPIED' : 'COPY CITATION'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleWebStamp}
                    className="min-h-[40px] px-3.5 py-2 border border-[#dc2626]/50 hover:border-[#ff3b2f] text-[#ff3b2f] spidey-mono text-[10px] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>LOG ENTRY</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playSound('thwip');
                    onNext();
                  }}
                  className="min-h-[40px] px-4 py-2 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] spidey-mono text-[10px] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>NEXT FILE</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Status Bar */}
        <div className="bg-[#050507]/90 text-[#f2efe6]/60 px-4 sm:px-6 py-2.5 border-t border-[#dc2626]/25 flex items-center justify-between spidey-mono text-[10px]">
          <span>SPIDER-VERSE CONTINUITY ARCHIVE</span>
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="hover:text-[#ff3b2f] cursor-pointer"
          >
            CLOSE (ESC)
          </button>
        </div>
      </div>
    </div>
  );
};
