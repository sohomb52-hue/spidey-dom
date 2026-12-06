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
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#060b14]/88 backdrop-blur-md overflow-hidden animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col my-auto bg-[#0a1729] border border-white/18 text-white overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="bg-[#060b14] px-4 sm:px-6 py-3 flex items-center justify-between border-b border-white/12">
          <div className="flex items-center gap-3">
            <span className="haplo-mono text-[10px] text-[#ef4444]">
              CLASSIFIED ARCHIVE
            </span>
            <span className="text-white/20 hidden sm:inline" aria-hidden="true">/</span>
            <span className="haplo-mono text-[10px] text-[#ffb02e] hidden sm:inline">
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
              className="min-h-[38px] px-2.5 border border-white/20 hover:border-[#8fc3e6] text-white/80 hover:text-white haplo-mono text-[10px] cursor-pointer inline-flex items-center gap-1 transition-colors"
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
              className="min-h-[38px] px-2.5 border border-white/20 hover:border-[#8fc3e6] text-white/80 hover:text-white haplo-mono text-[10px] cursor-pointer inline-flex items-center gap-1 transition-colors"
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
              className="min-w-[38px] min-h-[38px] border border-white/20 hover:border-[#8fc3e6] text-white/75 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Close Case File"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Citation Sub-Bar */}
        <div className="bg-[#0d1f38]/80 px-4 sm:px-6 py-2.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="haplo-mono text-[10px] text-white/70 bg-[#060b14] px-2 py-0.5 border border-white/14">
              #{event.id.toUpperCase()}
            </span>
            <span className="haplo-mono text-[10px] text-white/55 hidden sm:inline">
              {event.keyIssue}
            </span>
          </div>

          {event.statusBadge === 'CANON_CONFIRMED' ? (
            <div className="inline-flex items-center gap-1.5 haplo-mono text-[10px] text-[#8fc3e6]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>CANON CONFIRMED · {event.universe}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 haplo-mono text-[10px] text-[#ffb02e]">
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
              <div className="border border-white/14 bg-[#060b14] overflow-hidden">
                <div className="relative h-56 sm:h-64 overflow-hidden">
                  <img
                    src={event.coverImageUrl}
                    alt={event.title}
                    className="w-full h-full object-cover opacity-90 hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060b14] via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 bg-[#060b14]/85 border border-white/20 text-[#ffb02e] haplo-mono text-[10px] px-2 py-0.5">
                    {event.soundEffect}
                  </div>
                  <div className="absolute top-3 right-3 bg-[#060b14]/85 border border-white/20 text-[#8fc3e6] haplo-mono text-[10px] px-2 py-0.5">
                    #{event.eventNumber}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="haplo-mono text-[9px] text-[#8fc3e6]">
                      {event.publicationEra}
                    </span>
                    <h4 className="text-sm font-normal text-white mt-0.5">
                      {event.comicStoryline}
                    </h4>
                  </div>
                </div>

                <div className="p-3 bg-[#0a1729] border-t border-white/10 flex items-center justify-between gap-2">
                  <LikeButton
                    id={`modal-canon-${event.id}`}
                    initialLikes={840 + parseInt(event.eventNumber, 10) * 45}
                    label="LIKE"
                    compact
                  />

                  <button
                    type="button"
                    onClick={handleWebStamp}
                    className={`min-h-[38px] px-3 py-1.5 haplo-mono text-[10px] border cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                      isWebStamped
                        ? 'border-[#8fc3e6] bg-[#8fc3e6] text-[#060b14]'
                        : 'border-[#8fc3e6]/60 text-[#8fc3e6] hover:bg-[#8fc3e6]/15'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{isWebStamped ? 'STAMPED' : 'STAMP FILE'}</span>
                  </button>
                </div>
              </div>

              {/* Specifications */}
              <div className="border border-white/14 bg-[#060b14]/80 p-4 space-y-3 text-xs">
                <div className="flex items-center gap-2 haplo-mono text-[10px] text-[#8fc3e6] pb-2 border-b border-white/10">
                  <FileText className="w-3.5 h-3.5" />
                  <span>SPECIFICATIONS</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="haplo-mono text-[9px] text-white/45 block">KEY ISSUE</span>
                    <span className="text-white/90 font-light">{event.keyIssue}</span>
                  </div>
                  <div>
                    <span className="haplo-mono text-[9px] text-white/45 block">ERA</span>
                    <span className="text-white/90 font-light">{event.publicationEra}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10">
                  <span className="haplo-mono text-[9px] text-white/45 block mb-1.5">
                    PRIMARY CHARACTERS
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {event.importantCharacters.map((char, i) => (
                      <span
                        key={i}
                        className="border border-white/14 bg-[#0a1729] text-white/80 px-2 py-0.5 haplo-mono text-[9px]"
                      >
                        {char}
                      </span>
                    ))}
                  </div>
                </div>

                {event.villainAntagonist && (
                  <div className="pt-2 border-t border-white/10">
                    <span className="haplo-mono text-[9px] text-[#ef4444] inline-flex items-center gap-1 mb-1">
                      <AlertTriangle className="w-3 h-3" />
                      ANTAGONIST
                    </span>
                    <span className="block text-xs font-light text-white/85">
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
                  <span className="haplo-mono text-[10px] text-[#8fc3e6]">
                    CANON EVENT #{event.eventNumber}
                  </span>
                  <span className="text-white/25" aria-hidden="true">/</span>
                  <span className="haplo-mono text-[10px] text-[#ffb02e]">
                    {event.universeTag}
                  </span>
                </div>
                <h3 id="case-file-title" className="text-2xl sm:text-3xl font-light text-white mt-1 leading-tight">
                  {event.title}
                </h3>
                <p className="text-xs font-light text-white/55 mt-1">
                  Storyline: {event.comicStoryline}
                </p>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap border-b border-white/12 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setActiveTab('dossier');
                  }}
                  className={`min-h-[40px] px-3.5 py-2 haplo-mono text-[10px] border-b-2 cursor-pointer transition-colors ${
                    activeTab === 'dossier'
                      ? 'border-[#8fc3e6] text-white'
                      : 'border-transparent text-white/50 hover:text-white'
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
                  className={`min-h-[40px] px-3.5 py-2 haplo-mono text-[10px] border-b-2 cursor-pointer transition-colors ${
                    activeTab === 'evidence'
                      ? 'border-[#8fc3e6] text-white'
                      : 'border-transparent text-white/50 hover:text-white'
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
                  className={`min-h-[40px] px-3.5 py-2 haplo-mono text-[10px] border-b-2 cursor-pointer transition-colors ${
                    activeTab === 'quote'
                      ? 'border-[#ffb02e] text-[#ffb02e]'
                      : 'border-transparent text-white/50 hover:text-white'
                  }`}
                >
                  CANON QUOTE
                </button>
              </div>

              {activeTab === 'dossier' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="border border-white/14 bg-[#060b14]/80 p-4 sm:p-5">
                    <div className="flex items-center gap-2 haplo-mono text-[10px] text-[#8fc3e6] mb-2">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>WHAT HAPPENED</span>
                    </div>
                    <p className="text-sm font-light text-white/80 leading-relaxed">
                      {event.whatHappened}
                    </p>
                  </div>

                  <div className="border border-white/14 bg-[#060b14]/80 p-4 sm:p-5">
                    <div className="flex items-center gap-2 haplo-mono text-[10px] text-[#ffb02e] mb-2">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>WHY IT MATTERS</span>
                    </div>
                    <p className="text-sm font-light text-white/80 leading-relaxed">
                      {event.whyItMatters}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'evidence' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="border border-[#8fc3e6]/35 bg-[#060b14]/85 p-4 sm:p-5">
                    <div className="flex items-center gap-2 haplo-mono text-[10px] text-[#8fc3e6] mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>VERIFIED CANON FACT</span>
                    </div>
                    <p className="text-sm font-light text-white/85 leading-relaxed">
                      {event.canonFact}
                    </p>
                  </div>

                  <div className="border border-white/14 bg-[#060b14]/80 p-4 sm:p-5">
                    <div className="flex items-center gap-2 haplo-mono text-[10px] text-[#ffb02e] mb-2">
                      <Users className="w-3.5 h-3.5" />
                      <span>CREATOR ARCHIVE NOTES</span>
                    </div>
                    <p className="text-sm font-light text-white/75 leading-relaxed">
                      {event.editorialSecret}
                    </p>
                    <div className="mt-3 pt-3 border-t border-white/10 flex justify-between items-center haplo-mono text-[9px] text-white/45">
                      <span>VERIFIED BY</span>
                      <span className="text-white/85">{event.verifiedBy}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'quote' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="border border-[#8fc3e6]/30 bg-[#060b14]/85 p-5 sm:p-6">
                    <div className="flex justify-between items-center mb-3">
                      <span className="haplo-mono text-[10px] text-[#ffb02e]">
                        SPEAKER: {event.speechQuote.speaker.toUpperCase()}
                      </span>
                      <span className="haplo-mono text-[9px] text-white/45">
                        {event.speechQuote.caption}
                      </span>
                    </div>

                    <div className="my-2 pl-4 border-l-2 border-[#8fc3e6]">
                      <p className="text-lg sm:text-xl font-light text-white leading-relaxed">
                        “{event.speechQuote.text}”
                      </p>
                    </div>

                    <div className="flex justify-between items-center mt-4 pt-3 border-t border-white/10">
                      <span className="haplo-mono text-[10px] text-[#8fc3e6]">
                        {event.keyIssue}
                      </span>
                      <button
                        type="button"
                        onClick={() => playSound('spider-sense')}
                        className="inline-flex items-center gap-1.5 haplo-mono text-[10px] text-white/75 hover:text-[#8fc3e6] cursor-pointer min-h-[36px]"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#8fc3e6]" />
                        <span>REPLAY SFX</span>
                      </button>
                    </div>
                  </div>

                  <div className="border border-white/12 bg-[#060b14]/70 p-3 haplo-mono text-[10px] text-white/60 flex items-center justify-between">
                    <span>{event.isMainCanon ? 'Earth-616 Anchor' : 'Multiverse Branch'}</span>
                    <span className="text-white/90">{event.universeTag}</span>
                  </div>
                </div>
              )}

              {/* Bottom Footer Actions */}
              <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleShareCitation}
                    className="min-h-[40px] px-3.5 py-2 border border-white/20 hover:border-[#8fc3e6] text-white/80 hover:text-white haplo-mono text-[10px] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#8fc3e6]" />
                    <span>{copiedLink ? 'COPIED' : 'COPY CITATION'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleWebStamp}
                    className="min-h-[40px] px-3.5 py-2 border border-[#ffb02e]/50 hover:border-[#ffb02e] text-[#ffb02e] haplo-mono text-[10px] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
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
                  className="min-h-[40px] px-4 py-2 border border-[#8fc3e6] bg-[#8fc3e6]/12 hover:bg-[#8fc3e6] text-white hover:text-[#060b14] haplo-mono text-[10px] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>NEXT FILE</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Status Bar */}
        <div className="bg-[#060b14] text-white/60 px-4 sm:px-6 py-2.5 border-t border-white/10 flex items-center justify-between haplo-mono text-[10px]">
          <span>SPIDER-VERSE CONTINUITY ARCHIVE</span>
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="hover:text-white cursor-pointer"
          >
            CLOSE (ESC)
          </button>
        </div>
      </div>
    </div>
  );
};
