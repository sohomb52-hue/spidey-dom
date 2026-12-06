import React, { useState, useMemo, useRef } from 'react';
import { CanonEventCaseFile } from '../../data/canonArchivesData';
import { playSound } from '../../utils/audio';
import { LikeButton } from '../common/LikeButton';
import {
  Sparkles,
  ShieldCheck,
  Globe2,
  ArrowRight,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';

interface WebOfHistoryTimelineProps {
  events: CanonEventCaseFile[];
  onSelectEvent: (event: CanonEventCaseFile, e: React.MouseEvent) => void;
  onTriggerWeb: (e: React.MouseEvent) => void;
}

type EraKey = 'ALL' | 'SILVER' | 'BRONZE' | 'MODERN' | 'MILLENNIUM' | 'MULTIVERSE';

interface EraDefinition {
  key: EraKey;
  label: string;
  sublabel: string;
  startYear: number;
  endYear: number;
}

const ERAS: EraDefinition[] = [
  { key: 'ALL', label: 'ALL ERAS', sublabel: '1962 – 2022', startYear: 1960, endYear: 2030 },
  { key: 'SILVER', label: 'SILVER AGE', sublabel: '1962 – 1970', startYear: 1962, endYear: 1970 },
  { key: 'BRONZE', label: 'BRONZE AGE', sublabel: '1971 – 1983', startYear: 1971, endYear: 1983 },
  { key: 'MODERN', label: 'SYMBIOTE & 90s', sublabel: '1984 – 1999', startYear: 1984, endYear: 1999 },
  { key: 'MILLENNIUM', label: 'NEW MILLENNIUM', sublabel: '2000 – 2013', startYear: 2000, endYear: 2013 },
  { key: 'MULTIVERSE', label: 'SPIDER-VERSE', sublabel: '2014 – PRESENT', startYear: 2014, endYear: 2030 }
];

export const WebOfHistoryTimeline: React.FC<WebOfHistoryTimelineProps> = ({
  events,
  onSelectEvent,
  onTriggerWeb
}) => {
  const chronologicalEvents = useMemo(() => {
    return [...events].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return parseInt(a.eventNumber, 10) - parseInt(b.eventNumber, 10);
    });
  }, [events]);

  const [activeEventId, setActiveEventId] = useState<string>(
    chronologicalEvents[0]?.id || 'canon-01'
  );
  const [selectedEra, setSelectedEra] = useState<EraKey>('ALL');

  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const currentEraDef = useMemo(() => {
    return ERAS.find((e) => e.key === selectedEra) || ERAS[0];
  }, [selectedEra]);

  const filteredTimelineEvents = useMemo(() => {
    if (selectedEra === 'ALL') return chronologicalEvents;
    return chronologicalEvents.filter(
      (ev) => ev.year >= currentEraDef.startYear && ev.year <= currentEraDef.endYear
    );
  }, [chronologicalEvents, selectedEra, currentEraDef]);

  const activeEvent = useMemo(() => {
    return (
      chronologicalEvents.find((e) => e.id === activeEventId) ||
      chronologicalEvents[0]
    );
  }, [chronologicalEvents, activeEventId]);

  const activeIndex = useMemo(() => {
    return chronologicalEvents.findIndex((e) => e.id === activeEventId);
  }, [chronologicalEvents, activeEventId]);

  const scrollToNode = (id: string) => {
    const el = nodeRefs.current[id];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handlePrevMilestone = () => {
    if (activeIndex > 0) {
      const prev = chronologicalEvents[activeIndex - 1];
      setActiveEventId(prev.id);
      playSound('thwip');
      scrollToNode(prev.id);
    }
  };

  const handleNextMilestone = () => {
    if (activeIndex < chronologicalEvents.length - 1) {
      const next = chronologicalEvents[activeIndex + 1];
      setActiveEventId(next.id);
      playSound('thwip');
      scrollToNode(next.id);
    }
  };

  const handleNodeClick = (event: CanonEventCaseFile, e: React.MouseEvent) => {
    setActiveEventId(event.id);
    playSound('thwip');
    onTriggerWeb(e);
  };

  return (
    <section className="space-y-8 animate-fadeIn" id="web-of-history-timeline">
      {/* 1. HEADER & ERA RAIL */}
      <div className="border border-white/14 bg-[#0a1729]/85 backdrop-blur-md p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="haplo-mono text-[10px] text-[#8fc3e6]">
              GREAT WEB CHRONOLOGY
            </span>
            <span className="text-white/25 hidden sm:inline" aria-hidden="true">/</span>
            <span className="haplo-mono text-[10px] text-white/55 hidden sm:inline">
              1962 — PRESENT
            </span>
          </div>
          <span className="haplo-mono text-[10px] text-[#ffb02e] border border-[#ffb02e]/35 px-3 py-1">
            MILESTONE {activeIndex + 1} / {chronologicalEvents.length} · {activeEvent?.year}
          </span>
        </div>

        <div>
          <h2 className="text-3xl sm:text-4xl font-light text-white leading-tight">
            Web of <span className="text-[#8fc3e6]">History</span>
          </h2>
          <p className="text-xs sm:text-sm font-light text-white/65 mt-2 max-w-2xl leading-relaxed">
            Trace the continuous Spider-Man timeline from the 1962 origin bite through Earth-616 and alternate multiverse nodes.
          </p>
        </div>

        <div className="pt-1">
          <span className="haplo-mono text-[10px] text-white/45 block mb-2.5">
            FILTER PUBLICATION ERA
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {ERAS.map((era) => {
              const isSelected = selectedEra === era.key;
              return (
                <button
                  key={era.key}
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setSelectedEra(era.key);
                  }}
                  className={`min-h-[38px] px-3 py-1.5 border haplo-mono text-[10px] transition-colors cursor-pointer inline-flex items-center gap-2 ${
                    isSelected
                      ? 'border-[#8fc3e6] bg-[#8fc3e6] text-[#060b14]'
                      : 'border-white/16 bg-[#060b14]/80 text-white/75 hover:border-[#8fc3e6]/50 hover:text-white'
                  }`}
                >
                  <span>{era.label}</span>
                  <span className="opacity-65">{era.sublabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrubber */}
        <div className="pt-3 border-t border-white/10">
          <div className="flex items-center justify-between haplo-mono text-[10px] text-white/45 mb-2">
            <span>YEAR SCRUBBER</span>
            <span>1962 — 2022</span>
          </div>
          <div className="bg-[#060b14] border border-white/14 p-2 flex items-center gap-1.5 overflow-x-auto">
            {chronologicalEvents.map((ev) => {
              const isActive = ev.id === activeEventId;
              return (
                <button
                  key={ev.id}
                  type="button"
                  title={`${ev.year}: ${ev.title}`}
                  onClick={(e) => {
                    setActiveEventId(ev.id);
                    playSound('thwip');
                    onTriggerWeb(e);
                    scrollToNode(ev.id);
                  }}
                  className={`flex-shrink-0 px-2.5 py-1.5 border haplo-mono text-[10px] transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#8fc3e6] bg-[#8fc3e6] text-[#060b14]'
                      : 'border-white/14 bg-[#0a1729] text-white/70 hover:text-white hover:border-[#8fc3e6]/50'
                  }`}
                >
                  {ev.year}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. ACTIVE SPOTLIGHT */}
      {activeEvent && (
        <div className="border border-[#8fc3e6]/40 bg-[#0a1729]/85 p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row items-stretch gap-6">
            <div className="w-full lg:w-72 flex-shrink-0 flex flex-col justify-between">
              <div className="border border-white/14 bg-[#060b14] overflow-hidden relative">
                <img
                  src={activeEvent.coverImageUrl}
                  alt={activeEvent.title}
                  className="w-full h-56 sm:h-64 object-cover opacity-90"
                />
                <div className="absolute top-2.5 right-2.5 bg-[#060b14]/85 border border-white/20 text-[#ffb02e] haplo-mono text-[9px] px-2 py-0.5">
                  {activeEvent.soundEffect}
                </div>
                <div className="absolute bottom-2.5 left-2.5 bg-[#060b14]/85 border border-[#8fc3e6]/40 text-[#8fc3e6] haplo-mono text-[10px] px-2.5 py-0.5">
                  YEAR {activeEvent.year}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <LikeButton
                  id={`timeline-active-${activeEvent.id}`}
                  initialLikes={720 + parseInt(activeEvent.eventNumber, 10) * 45}
                  label="LIKE"
                  compact
                />

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={activeIndex === 0}
                    onClick={handlePrevMilestone}
                    aria-label="Previous milestone"
                    className="min-w-[38px] min-h-[38px] flex items-center justify-center border border-white/20 hover:border-[#8fc3e6] text-white disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex === chronologicalEvents.length - 1}
                    onClick={handleNextMilestone}
                    aria-label="Next milestone"
                    className="min-w-[38px] min-h-[38px] flex items-center justify-center border border-white/20 hover:border-[#8fc3e6] text-white disabled:opacity-30 disabled:pointer-events-none cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 mb-2">
                  <span className="haplo-mono text-[10px] text-[#ffb02e]">
                    EVENT #{activeEvent.eventNumber} · {activeEvent.publicationEra}
                  </span>
                  {activeEvent.isMainCanon ? (
                    <span className="haplo-mono text-[10px] text-[#8fc3e6] inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      CANON CONFIRMED
                    </span>
                  ) : (
                    <span className="haplo-mono text-[10px] text-[#ffb02e] inline-flex items-center gap-1">
                      <Globe2 className="w-3.5 h-3.5" />
                      {activeEvent.universe}
                    </span>
                  )}
                  <span className="haplo-mono text-[10px] text-white/55">
                    {activeEvent.keyIssue}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-light text-white leading-tight">
                  {activeEvent.title}
                </h3>
                <p className="haplo-mono text-[10px] text-[#8fc3e6] mt-1">
                  {activeEvent.comicStoryline}
                </p>

                <div className="mt-4 border border-white/12 bg-[#060b14]/80 p-4">
                  <span className="haplo-mono text-[9px] text-white/45 block mb-1">
                    INCIDENT REPORT
                  </span>
                  <p className="text-xs sm:text-sm font-light text-white/80 leading-relaxed">
                    {activeEvent.whatHappened}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  <div className="border border-white/12 bg-[#060b14]/70 p-3">
                    <div className="flex items-center gap-1.5 haplo-mono text-[9px] text-[#8fc3e6] mb-1">
                      <Sparkles className="w-3 h-3" />
                      <span>CANON FACT</span>
                    </div>
                    <p className="text-xs font-light text-white/75 leading-relaxed line-clamp-3">
                      {activeEvent.canonFact}
                    </p>
                  </div>

                  <div className="border border-white/12 bg-[#060b14]/70 p-3">
                    <span className="haplo-mono text-[9px] text-[#ffb02e] block mb-1">
                      WHY IT MATTERS
                    </span>
                    <p className="text-xs font-light text-white/75 leading-relaxed line-clamp-3">
                      {activeEvent.whyItMatters}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-light text-white/60">
                  <span className="haplo-mono text-[9px] text-white/45 mr-2">CHARACTERS:</span>
                  {activeEvent.importantCharacters.slice(0, 3).join(', ')}
                </div>

                <button
                  type="button"
                  onClick={(e) => onSelectEvent(activeEvent, e)}
                  className="min-h-[42px] px-4 py-2 border border-[#8fc3e6] bg-[#8fc3e6]/12 hover:bg-[#8fc3e6] text-white hover:text-[#060b14] haplo-mono text-[10px] cursor-pointer inline-flex items-center gap-2 transition-colors"
                >
                  <span>OPEN DOSSIER</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. CHRONOLOGICAL STRAND */}
      <div className="border border-white/14 bg-[#0a1729]/75 p-5 sm:p-8">
        <div className="text-center max-w-xl mx-auto mb-8">
          <span className="haplo-mono text-[10px] text-[#8fc3e6]">
            CHRONOLOGICAL STRAND
          </span>
          <h3 className="text-2xl sm:text-3xl font-light text-white mt-1.5">
            Follow the Webbed Nodes
          </h3>
          <p className="text-xs font-light text-white/60 mt-1">
            Select any milestone below to anchor the dossier inspector above.
          </p>
        </div>

        <div className="relative max-w-4xl mx-auto space-y-6">
          {filteredTimelineEvents.map((event, idx) => {
            const isActive = event.id === activeEventId;
            const isAlt = !event.isMainCanon;

            return (
              <div
                key={event.id}
                ref={(el) => {
                  nodeRefs.current[event.id] = el;
                }}
                className="relative"
              >
                <div className="flex items-center justify-center mb-3">
                  <button
                    type="button"
                    onClick={(e) => handleNodeClick(event, e)}
                    className={`px-3.5 py-1.5 border haplo-mono text-[10px] transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#8fc3e6] bg-[#8fc3e6] text-[#060b14]'
                        : 'border-white/20 bg-[#060b14] text-white/75 hover:border-[#8fc3e6]/60'
                    }`}
                  >
                    #{event.eventNumber} · {event.year}
                  </button>
                </div>

                <div
                  onClick={(e) => handleNodeClick(event, e)}
                  className={`border p-4 sm:p-5 cursor-pointer transition-colors ${
                    isActive
                      ? 'border-[#8fc3e6] bg-[#0d1f38]/90'
                      : 'border-white/14 bg-[#060b14]/80 hover:border-white/30'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-20 h-20 flex-shrink-0 bg-[#060b14] border border-white/14 overflow-hidden">
                        <img
                          src={event.coverImageUrl}
                          alt={event.title}
                          className="w-full h-full object-cover opacity-90"
                        />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="haplo-mono text-[9px] text-[#ffb02e]">{event.year}</span>
                          <span className="haplo-mono text-[9px] text-white/50">{event.keyIssue}</span>
                          <span className="haplo-mono text-[9px] text-[#8fc3e6]">
                            {isAlt ? event.universe : 'EARTH-616 CANON'}
                          </span>
                        </div>

                        <h4 className="text-base sm:text-lg font-normal text-white leading-snug">
                          {event.title}
                        </h4>
                        <p className="text-xs font-light text-white/65 line-clamp-2 mt-1">
                          {event.whatHappened}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(event, e);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 border border-white/20 hover:border-[#8fc3e6] text-white haplo-mono text-[10px] cursor-pointer inline-flex items-center gap-1.5 flex-shrink-0 self-end sm:self-center transition-colors"
                    >
                      <span>READ FILE</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {idx < filteredTimelineEvents.length - 1 && (
                  <div className="mx-auto w-px h-6 bg-white/16 mt-2" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
