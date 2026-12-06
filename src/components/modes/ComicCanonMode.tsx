import React, { useState, useMemo, useRef } from 'react';
import { CANON_EVENTS, CanonEventCaseFile, CanonCategory } from '../../data/canonArchivesData';
import { arcadeGamesList } from '../../data/spiderCharactersData';
import { WebPageId, GameMode } from '../../types';
import { ComicTiltCard } from '../ComicTiltCard';
import { CanonCaseFileModal } from './CanonCaseFileModal';
import { WebOfHistoryTimeline } from './WebOfHistoryTimeline';
import { playSound } from '../../utils/audio';
import { LikeButton } from '../common/LikeButton';
import { useSpiderAuth } from '../../context/AuthContext';
import {
  Search,
  SlidersHorizontal,
  Shuffle,
  ShieldCheck,
  Globe2,
  ArrowRight,
  Sparkles,
  Compass,
  ChevronDown,
  Gamepad2,
  LayoutGrid
} from 'lucide-react';

interface ComicCanonModeProps {
  onTriggerWeb: (e: React.MouseEvent) => void;
  onNavigatePage?: (page: WebPageId, triviaMode?: GameMode) => void;
}

type SortOption = 'CHRONOLOGICAL' | 'MOST_IMPORTANT' | 'RANDOM';

export const ComicCanonMode: React.FC<ComicCanonModeProps> = ({ onTriggerWeb, onNavigatePage }) => {
  const [activeCategory, setActiveCategory] = useState<CanonCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('CHRONOLOGICAL');
  const [randomSeed, setRandomSeed] = useState<number>(0);
  const [selectedEvent, setSelectedEvent] = useState<CanonEventCaseFile | null>(null);
  const [showAllGames, setShowAllGames] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'GRID' | 'TIMELINE'>('GRID');

  const archiveRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const { recordFact } = useSpiderAuth();

  const filterCategories: { id: CanonCategory; label: string }[] = [
    { id: 'ALL', label: 'ALL EVENTS' },
    { id: 'ORIGIN', label: 'ORIGIN' },
    { id: 'VILLAINS', label: 'VILLAINS' },
    { id: 'ALLIES', label: 'ALLIES' },
    { id: 'LOSS', label: 'LOSS' },
    { id: 'MULTIVERSE', label: 'MULTIVERSE' },
    { id: 'MAJOR_EVENTS', label: 'MAJOR EVENTS' },
    { id: 'LEGACY', label: 'LEGACY' }
  ];

  const filteredEvents = useMemo(() => {
    let result = [...CANON_EVENTS];

    if (activeCategory !== 'ALL') {
      result = result.filter((event) => event.categories.includes(activeCategory));
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter((event) => {
        const titleMatch = event.title.toLowerCase().includes(q);
        const storylineMatch = event.comicStoryline.toLowerCase().includes(q);
        const issueMatch = event.keyIssue.toLowerCase().includes(q);
        const universeMatch =
          event.universe.toLowerCase().includes(q) || event.universeTag.toLowerCase().includes(q);
        const villainMatch = event.villainAntagonist?.toLowerCase().includes(q) || false;
        const charMatch = event.importantCharacters.some((c) => c.toLowerCase().includes(q));
        const whatMatch = event.whatHappened.toLowerCase().includes(q);
        const factMatch = event.canonFact.toLowerCase().includes(q);
        const whyMatch = event.whyItMatters.toLowerCase().includes(q);

        return (
          titleMatch ||
          storylineMatch ||
          issueMatch ||
          universeMatch ||
          villainMatch ||
          charMatch ||
          whatMatch ||
          factMatch ||
          whyMatch
        );
      });
    }

    if (sortBy === 'CHRONOLOGICAL') {
      result.sort((a, b) => a.year - b.year);
    } else if (sortBy === 'MOST_IMPORTANT') {
      result.sort((a, b) => a.importanceRank - b.importanceRank);
    } else if (sortBy === 'RANDOM') {
      result.sort((a, b) => {
        const hashA = (a.id.charCodeAt(6) * 17 + randomSeed) % 100;
        const hashB = (b.id.charCodeAt(6) * 17 + randomSeed) % 100;
        return hashA - hashB;
      });
    }

    return result;
  }, [activeCategory, searchQuery, sortBy, randomSeed]);

  const handleExploreClick = () => {
    playSound('thwip');
    if (archiveRef.current) {
      archiveRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleRandomEventClick = () => {
    playSound('spider-sense');
    const randomIndex = Math.floor(Math.random() * CANON_EVENTS.length);
    const chosen = CANON_EVENTS[randomIndex];
    setSelectedEvent(chosen);
    if (recordFact) {
      recordFact(chosen.title, 'canon');
    }
  };

  const handleNextEvent = () => {
    if (!selectedEvent) return;
    const currentIndex = CANON_EVENTS.findIndex((e) => e.id === selectedEvent.id);
    const nextIndex = (currentIndex + 1) % CANON_EVENTS.length;
    const nextEvent = CANON_EVENTS[nextIndex];
    setSelectedEvent(nextEvent);
    if (recordFact) {
      recordFact(nextEvent.title, 'canon');
    }
  };

  const handlePrevEvent = () => {
    if (!selectedEvent) return;
    const currentIndex = CANON_EVENTS.findIndex((e) => e.id === selectedEvent.id);
    const prevIndex = (currentIndex - 1 + CANON_EVENTS.length) % CANON_EVENTS.length;
    const prevEvent = CANON_EVENTS[prevIndex];
    setSelectedEvent(prevEvent);
    if (recordFact) {
      recordFact(prevEvent.title, 'canon');
    }
  };

  const handleOpenEvent = (event: CanonEventCaseFile, e: React.MouseEvent) => {
    playSound('thwip');
    onTriggerWeb(e);
    setSelectedEvent(event);
    if (recordFact) {
      recordFact(event.title, 'canon');
    }
  };

  return (
    <section className="space-y-8 animate-fadeIn pb-12" aria-label="Spider-Verse Canon Archives">
      {/* 1. HERO SECTION */}
      <div className="relative border border-white/14 bg-[#0a1729]/85 backdrop-blur-md p-6 sm:p-10 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-12 -right-12 w-80 h-80 sm:w-96 sm:h-96 opacity-10 pointer-events-none select-none text-[#8fc3e6]"
        >
          <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
            <path d="M100 0 L100 200 M0 100 L200 100 M29 29 L171 171 M171 29 L29 171" strokeDasharray="3 3" />
            <circle cx="100" cy="100" r="25" />
            <circle cx="100" cy="100" r="50" />
            <circle cx="100" cy="100" r="75" />
            <circle cx="100" cy="100" r="95" />
          </svg>
        </div>

        <div className="relative z-10 max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <span className="haplo-mono text-[10px] text-[#8fc3e6]">
                SPIDER-VERSE // CLASSIFIED ARCHIVE
              </span>
              <span className="text-white/25 hidden sm:inline" aria-hidden="true">/</span>
              <span className="haplo-mono text-[10px] text-white/55 hidden sm:inline">
                EARTH-616 & MULTIVERSE CONTINUITY
              </span>
            </div>

            <div className="border border-white/14 bg-[#060b14]/85 px-3 py-1.5 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#8fc3e6]" aria-hidden="true" />
              <span className="haplo-mono text-[10px] text-white/80">
                CANON DATABASE · {CANON_EVENTS.length} VERIFIED FILES
              </span>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light text-white tracking-tight leading-[1.06]">
            Canon <span className="text-[#8fc3e6]">Archives</span>
          </h1>

          <p className="haplo-mono text-[11px] text-[#ffb02e] mt-3">
            “The defining continuity milestones across Earth-616 and the Spider-Verse.”
          </p>

          <p className="text-sm sm:text-base font-light text-white/70 mt-3 max-w-2xl leading-relaxed">
            From the radioactive bite of 1962 to the modern Spider-Verse nexus, inspect every watershed case file with verified issue citations and behind-the-scenes editorial notes.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              type="button"
              onClick={handleExploreClick}
              className="min-h-[44px] px-5 py-2.5 border border-[#8fc3e6] bg-[#8fc3e6]/12 hover:bg-[#8fc3e6] text-white hover:text-[#060b14] haplo-mono text-[10px] transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <Compass className="w-4 h-4" />
              <span>EXPLORE ARCHIVE</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleRandomEventClick}
              className="min-h-[44px] px-5 py-2.5 border border-white/25 hover:border-[#8fc3e6] bg-[#060b14]/70 text-white haplo-mono text-[10px] transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <Shuffle className="w-4 h-4 text-[#8fc3e6]" />
              <span>RANDOM CASE FILE</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('thwip');
                setViewMode('TIMELINE');
                setTimeout(() => {
                  timelineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 50);
              }}
              className="min-h-[44px] px-5 py-2.5 border border-[#ffb02e]/50 hover:border-[#ffb02e] bg-[#060b14]/70 text-[#ffb02e] haplo-mono text-[10px] transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <span>WEB OF HISTORY TIMELINE</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. TRAINING SIMULATIONS */}
      <div className="border border-white/14 bg-[#0a1729]/75 backdrop-blur-md p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/12 pb-5 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="haplo-mono text-[10px] text-[#ffb02e]">
                CANON CHALLENGE GAMES
              </span>
              <span className="text-white/25 hidden sm:inline" aria-hidden="true">/</span>
              <span className="haplo-mono text-[10px] text-white/50 hidden sm:inline">
                INTERACTIVE CONTINUITY DRILLS
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-light text-white">
              Training Simulations: The Mask in Action
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              setShowAllGames(!showAllGames);
            }}
            className="min-h-[44px] border border-white/25 hover:border-[#8fc3e6] bg-[#060b14]/80 text-white px-4 py-2 haplo-mono text-[10px] cursor-pointer inline-flex items-center gap-2 transition-colors self-start sm:self-auto"
          >
            <Gamepad2 className="w-4 h-4 text-[#8fc3e6]" />
            <span>{showAllGames ? 'SHOW TOP 3 MODULES' : 'VIEW ALL 6 MODULES'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(showAllGames ? arcadeGamesList : arcadeGamesList.slice(0, 3)).map((game) => (
            <ComicTiltCard key={game.id} maxTilt={8} scaleOnHover={1.015} className="h-full">
              <div
                onClick={(e) => {
                  playSound('thwip');
                  onTriggerWeb(e);
                  if (onNavigatePage) {
                    onNavigatePage(game.page, game.triviaSubMode);
                  }
                }}
                className="h-full border border-white/14 hover:border-[#8fc3e6]/60 bg-[#060b14]/80 flex flex-col justify-between group cursor-pointer overflow-hidden transition-colors"
              >
                <div>
                  <div className="bg-[#0a1729] px-3.5 py-2 flex items-center justify-between border-b border-white/10">
                    <span className="haplo-mono text-[10px] text-[#8fc3e6]">
                      #{game.number} · {game.category}
                    </span>
                    <span
                      className={`haplo-mono text-[9px] px-1.5 py-0.5 border ${
                        game.difficulty === 'EXTREME'
                          ? 'border-[#ef4444]/40 text-[#ef4444]'
                          : game.difficulty === 'HARD'
                          ? 'border-[#ffb02e]/40 text-[#ffb02e]'
                          : 'border-white/20 text-white/75'
                      }`}
                    >
                      {game.difficulty}
                    </span>
                  </div>

                  <div className="relative h-40 overflow-hidden border-b border-white/10 bg-[#060b14]">
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      loading="lazy"
                      className="w-full h-full object-cover opacity-90 group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute bottom-2.5 left-2.5 bg-[#060b14]/90 border border-white/20 text-[#8fc3e6] haplo-mono text-[9px] px-2 py-0.5">
                      {game.tagline}
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="text-base sm:text-lg font-normal text-white group-hover:text-[#8fc3e6] leading-snug transition-colors">
                      {game.title}
                    </h3>
                    <p className="text-xs font-light text-white/60 mt-1.5 line-clamp-2">
                      {game.features.join(' · ')}
                    </p>
                  </div>
                </div>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="p-3 bg-[#0a1729]/60 border-t border-white/10 flex items-center justify-between"
                >
                  <LikeButton
                    id={`canon-game-${game.id}`}
                    initialLikes={850 + parseInt(game.number, 10) * 60}
                    label="LIKE"
                    compact
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      playSound('thwip');
                      onTriggerWeb(e);
                      if (onNavigatePage) {
                        onNavigatePage(game.page, game.triviaSubMode);
                      }
                    }}
                    className="haplo-mono text-[10px] text-[#8fc3e6] hover:text-white inline-flex items-center gap-1 cursor-pointer min-h-[36px] px-2"
                  >
                    <span>PLAY MODULE</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </ComicTiltCard>
          ))}
        </div>
      </div>

      {/* 3. INTERACTIVE FILTER & SEARCH SYSTEM */}
      <div
        ref={archiveRef}
        className="border border-white/14 bg-[#0a1729]/80 backdrop-blur-md p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="relative flex-1 max-w-xl">
            <label htmlFor="canon-search-input" className="sr-only">
              Search the Canon Archive
            </label>
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-[#8fc3e6]" />
            </div>
            <input
              id="canon-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search character, villain, issue, universe, or keyword..."
              className="w-full min-h-[44px] pl-10 pr-16 py-2.5 bg-[#060b14] border border-white/20 text-xs sm:text-sm font-light text-white placeholder-white/35 focus:outline-none focus:border-[#8fc3e6]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 px-3 haplo-mono text-[10px] text-white/60 hover:text-[#8fc3e6] cursor-pointer"
              >
                CLEAR
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View Mode Toggle */}
            <div className="flex items-center border border-white/18 bg-[#060b14] p-0.5">
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setViewMode('GRID');
                }}
                className={`min-h-[38px] px-3 py-1.5 haplo-mono text-[10px] transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  viewMode === 'GRID'
                    ? 'bg-[#8fc3e6] text-[#060b14]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>GRID</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('thwip');
                  setViewMode('TIMELINE');
                }}
                className={`min-h-[38px] px-3 py-1.5 haplo-mono text-[10px] transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  viewMode === 'TIMELINE'
                    ? 'bg-[#8fc3e6] text-[#060b14]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                <span>TIMELINE</span>
              </button>
            </div>

            {/* Sorting */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="haplo-mono text-[10px] text-white/45 inline-flex items-center gap-1 mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                SORT
              </span>

              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setSortBy('CHRONOLOGICAL');
                }}
                className={`min-h-[38px] px-2.5 py-1.5 haplo-mono text-[10px] border cursor-pointer transition-colors ${
                  sortBy === 'CHRONOLOGICAL'
                    ? 'border-[#8fc3e6] text-[#8fc3e6] bg-[#8fc3e6]/10'
                    : 'border-white/16 text-white/65 hover:text-white'
                }`}
              >
                CHRONO
              </button>

              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setSortBy('MOST_IMPORTANT');
                }}
                className={`min-h-[38px] px-2.5 py-1.5 haplo-mono text-[10px] border cursor-pointer transition-colors ${
                  sortBy === 'MOST_IMPORTANT'
                    ? 'border-[#8fc3e6] text-[#8fc3e6] bg-[#8fc3e6]/10'
                    : 'border-white/16 text-white/65 hover:text-white'
                }`}
              >
                KEY
              </button>

              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setSortBy('RANDOM');
                  setRandomSeed((s) => s + 1);
                }}
                className={`min-h-[38px] px-2.5 py-1.5 haplo-mono text-[10px] border cursor-pointer transition-colors ${
                  sortBy === 'RANDOM'
                    ? 'border-[#ffb02e] text-[#ffb02e] bg-[#ffb02e]/10'
                    : 'border-white/16 text-white/65 hover:text-white'
                }`}
              >
                SHUFFLE
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {filterCategories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={(e) => {
                  playSound('click');
                  onTriggerWeb(e);
                  setActiveCategory(cat.id);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 haplo-mono text-[10px] border cursor-pointer transition-colors ${
                  isActive
                    ? 'border-[#8fc3e6] bg-[#8fc3e6] text-[#060b14]'
                    : 'border-white/16 bg-[#060b14]/70 text-white/75 hover:border-[#8fc3e6]/50 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-3 haplo-mono text-[10px] text-white/50 border-t border-white/10">
          <div>
            DISPLAYING <span className="text-[#8fc3e6]">{filteredEvents.length}</span> OF {CANON_EVENTS.length} CASE FILES
            {searchQuery && (
              <span className="ml-2 text-[#ffb02e]">
                · QUERY “{searchQuery}”
              </span>
            )}
          </div>
          <span className="hidden sm:inline">
            SELECT ANY DOSSIER FOR FULL ARCHIVE INSPECTION
          </span>
        </div>
      </div>

      {/* 4. CASE FILE GRID OR TIMELINE */}
      <div ref={timelineRef}>
        {viewMode === 'TIMELINE' ? (
          <WebOfHistoryTimeline
            events={filteredEvents.length > 0 ? filteredEvents : CANON_EVENTS}
            onSelectEvent={handleOpenEvent}
            onTriggerWeb={onTriggerWeb}
          />
        ) : filteredEvents.length === 0 ? (
          <div className="border border-white/14 bg-[#0a1729]/85 p-10 text-center space-y-4">
            <h3 className="text-xl font-light text-white">
              No canon files match your search
            </h3>
            <p className="text-xs font-light text-white/60 max-w-md mx-auto">
              No archived continuity records matched “{searchQuery}”. Reset the category or search filters to restore all dossiers.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('ALL');
              }}
              className="min-h-[44px] px-5 py-2 border border-[#8fc3e6] bg-[#8fc3e6]/10 hover:bg-[#8fc3e6] text-white hover:text-[#060b14] haplo-mono text-[10px] cursor-pointer transition-colors"
            >
              RESET FILTERS
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <article
                key={event.id}
                className="border border-white/14 hover:border-[#8fc3e6]/60 bg-[#0a1729]/80 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="bg-[#060b14] px-4 py-2.5 flex items-center justify-between border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="haplo-mono text-[10px] text-[#8fc3e6]">
                        #{event.eventNumber}
                      </span>
                      <span className="haplo-mono text-[10px] text-[#ffb02e]">
                        {event.universeTag}
                      </span>
                    </div>

                    {event.statusBadge === 'CANON_CONFIRMED' ? (
                      <span className="haplo-mono text-[9px] text-[#8fc3e6] inline-flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        <span>CANON</span>
                      </span>
                    ) : (
                      <span className="haplo-mono text-[9px] text-[#ffb02e] inline-flex items-center gap-1">
                        <Globe2 className="w-3 h-3" />
                        <span>ALTERNATE</span>
                      </span>
                    )}
                  </div>

                  <div className="relative border-b border-white/10 bg-[#060b14] h-44 overflow-hidden group">
                    <img
                      src={event.coverImageUrl}
                      alt={event.title}
                      loading="lazy"
                      className="w-full h-full object-cover opacity-90 group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060b14] via-[#060b14]/25 to-transparent" />

                    <div className="absolute top-2.5 left-2.5 bg-[#060b14]/85 border border-white/20 text-[#ffb02e] haplo-mono text-[9px] px-2 py-0.5">
                      {event.soundEffect}
                    </div>

                    <div className="absolute top-2.5 right-2.5 bg-[#060b14]/85 border border-white/20 text-white/80 haplo-mono text-[9px] px-2 py-0.5">
                      {event.publicationEra}
                    </div>

                    <div className="absolute bottom-2.5 left-3 right-3 text-white">
                      <div className="haplo-mono text-[9px] text-[#8fc3e6]">
                        {event.comicStoryline}
                      </div>
                      <div className="haplo-mono text-[10px] text-white/85 truncate">
                        {event.keyIssue}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 space-y-3.5">
                    <h3 className="text-lg font-normal text-white leading-snug">
                      {event.title}
                    </h3>

                    <div className="border-l-2 border-[#8fc3e6]/60 pl-3">
                      <span className="haplo-mono text-[9px] text-[#8fc3e6] block">
                        INCIDENT SUMMARY
                      </span>
                      <p className="text-xs font-light text-white/75 leading-relaxed line-clamp-3 mt-1">
                        {event.whatHappened}
                      </p>
                    </div>

                    <div className="border border-white/12 bg-[#060b14]/70 p-3">
                      <div className="flex items-center gap-1.5 haplo-mono text-[9px] text-[#ffb02e]">
                        <Sparkles className="w-3 h-3" />
                        <span>VERIFIED CANON FACT</span>
                      </div>
                      <p className="text-xs font-light text-white/75 leading-relaxed mt-1 line-clamp-3">
                        {event.canonFact}
                      </p>
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {event.importantCharacters.slice(0, 3).map((char, i) => (
                          <span
                            key={i}
                            className="border border-white/14 bg-[#060b14] text-white/75 haplo-mono text-[9px] px-1.5 py-0.5"
                          >
                            {char}
                          </span>
                        ))}
                      </div>

                      {event.villainAntagonist && (
                        <div className="flex items-center gap-1.5 haplo-mono text-[9px]">
                          <span className="text-white/45">THREAT</span>
                          <span className="text-[#ef4444] truncate max-w-[200px]">
                            {event.villainAntagonist}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-[#060b14]/80 border-t border-white/10 flex items-center justify-between gap-2">
                  <LikeButton
                    id={`canon-card-${event.id}`}
                    initialLikes={450 + parseInt(event.eventNumber, 10) * 35}
                    label="LIKE"
                    compact
                  />

                  <button
                    type="button"
                    onClick={(e) => handleOpenEvent(event, e)}
                    className="min-h-[38px] px-3.5 py-1.5 border border-[#8fc3e6] bg-[#8fc3e6]/10 hover:bg-[#8fc3e6] text-white hover:text-[#060b14] haplo-mono text-[10px] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>OPEN FILE</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedEvent && (
        <CanonCaseFileModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onNext={handleNextEvent}
          onPrev={handlePrevEvent}
          onTriggerWeb={onTriggerWeb}
          onRecordFact={(title) => {
            if (recordFact) {
              recordFact(title, 'canon');
            }
          }}
        />
      )}
    </section>
  );
};
