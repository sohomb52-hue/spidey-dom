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
      <div className="relative spidey-glass p-6 sm:p-10 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-12 -right-12 w-80 h-80 sm:w-96 sm:h-96 opacity-15 pointer-events-none select-none text-[#dc2626]"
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
              <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                SPIDER-VERSE // CLASSIFIED ARCHIVE
              </span>
              <span className="text-[#f2efe6]/25 hidden sm:inline" aria-hidden="true">/</span>
              <span className="spidey-mono text-[10px] text-[#f2efe6]/60 hidden sm:inline">
                EARTH-616 & MULTIVERSE CONTINUITY
              </span>
            </div>

            <div className="border border-[#dc2626]/35 bg-[#050507]/65 px-3 py-1.5 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#ff3b2f]" aria-hidden="true" />
              <span className="spidey-mono text-[10px] text-[#f2efe6]/85">
                CANON DATABASE · {CANON_EVENTS.length} VERIFIED FILES
              </span>
            </div>
          </div>

          <h1 className="font-comic text-5xl sm:text-6xl lg:text-7xl text-[#f2efe6] tracking-wide leading-[1.02]">
            Canon <span className="text-[#ff3b2f]">Archives</span>
          </h1>

          <p className="spidey-mono text-[11px] text-[#ff3b2f] mt-3">
            “The defining continuity milestones across Earth-616 and the Spider-Verse.”
          </p>

          <p className="text-sm sm:text-base font-normal text-[#f2efe6]/75 mt-3 max-w-2xl leading-relaxed">
            From the radioactive bite of 1962 to the modern Spider-Verse nexus, inspect every watershed case file with verified issue citations and behind-the-scenes editorial notes.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              type="button"
              onClick={handleExploreClick}
              className="min-h-[44px] px-5 py-2.5 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] spidey-mono text-[10px] transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <Compass className="w-4 h-4" />
              <span>EXPLORE ARCHIVE</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleRandomEventClick}
              className="min-h-[44px] px-5 py-2.5 border border-[#dc2626]/40 hover:border-[#ff3b2f] bg-[#050507]/60 text-[#f2efe6] spidey-mono text-[10px] transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <Shuffle className="w-4 h-4 text-[#ff3b2f]" />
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
              className="min-h-[44px] px-5 py-2.5 border border-[#f2efe6]/25 hover:border-[#ff3b2f] bg-[#050507]/60 text-[#f2efe6] hover:text-[#ff3b2f] spidey-mono text-[10px] transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <span>WEB OF HISTORY TIMELINE</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. TRAINING SIMULATIONS */}
      <div className="spidey-glass p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#dc2626]/25 pb-5 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                CANON CHALLENGE GAMES
              </span>
              <span className="text-[#f2efe6]/25 hidden sm:inline" aria-hidden="true">/</span>
              <span className="spidey-mono text-[10px] text-[#f2efe6]/55 hidden sm:inline">
                INTERACTIVE CONTINUITY DRILLS
              </span>
            </div>
            <h2 className="font-comic text-3xl sm:text-4xl tracking-wide text-[#f2efe6]">
              Training Simulations: The Mask in Action
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              setShowAllGames(!showAllGames);
            }}
            className="min-h-[44px] border border-[#dc2626]/40 hover:border-[#ff3b2f] bg-[#050507]/65 text-[#f2efe6] px-4 py-2 spidey-mono text-[10px] cursor-pointer inline-flex items-center gap-2 transition-colors self-start sm:self-auto"
          >
            <Gamepad2 className="w-4 h-4 text-[#ff3b2f]" />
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
                className="h-full border border-[#dc2626]/30 hover:border-[#ff3b2f] bg-[#050507]/65 flex flex-col justify-between group cursor-pointer overflow-hidden transition-colors"
              >
                <div>
                  <div className="bg-[#0a0a0d]/85 px-3.5 py-2 flex items-center justify-between border-b border-[#dc2626]/20">
                    <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                      #{game.number} · {game.category}
                    </span>
                    <span
                      className={`spidey-mono text-[9px] px-1.5 py-0.5 border ${
                        game.difficulty === 'EXTREME'
                          ? 'border-[#ff3b2f]/60 text-[#ff3b2f]'
                          : game.difficulty === 'HARD'
                          ? 'border-[#dc2626]/50 text-[#f2efe6]'
                          : 'border-[#f2efe6]/20 text-[#f2efe6]/75'
                      }`}
                    >
                      {game.difficulty}
                    </span>
                  </div>

                  <div className="relative h-40 overflow-hidden border-b border-[#dc2626]/20 bg-[#050507]">
                    <img
                      src={game.coverImage}
                      alt={game.title}
                      loading="lazy"
                      className="w-full h-full object-cover opacity-90 group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute bottom-2.5 left-2.5 bg-[#050507]/85 border border-[#dc2626]/40 text-[#ff3b2f] spidey-mono text-[9px] px-2 py-0.5">
                      {game.tagline}
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-comic text-xl tracking-wide text-[#f2efe6] group-hover:text-[#ff3b2f] leading-snug transition-colors">
                      {game.title}
                    </h3>
                    <p className="text-xs font-normal text-[#f2efe6]/65 mt-1.5 line-clamp-2">
                      {game.features.join(' · ')}
                    </p>
                  </div>
                </div>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="p-3 bg-[#0a0a0d]/70 border-t border-[#dc2626]/20 flex items-center justify-between"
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
                    className="spidey-mono text-[10px] text-[#ff3b2f] hover:text-[#f2efe6] inline-flex items-center gap-1 cursor-pointer min-h-[36px] px-2"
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
        className="spidey-glass p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#dc2626]/25">
          <div className="relative flex-1 max-w-xl">
            <label htmlFor="canon-search-input" className="sr-only">
              Search the Canon Archive
            </label>
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-[#ff3b2f]" />
            </div>
            <input
              id="canon-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search character, villain, issue, universe, or keyword..."
              className="w-full min-h-[44px] pl-10 pr-16 py-2.5 bg-[#050507]/75 border border-[#dc2626]/35 text-xs sm:text-sm font-normal text-[#f2efe6] placeholder-[#f2efe6]/35 focus:outline-none focus:border-[#ff3b2f]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 px-3 spidey-mono text-[10px] text-[#f2efe6]/60 hover:text-[#ff3b2f] cursor-pointer"
              >
                CLEAR
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View Mode Toggle */}
            <div className="flex items-center border border-[#dc2626]/35 bg-[#050507]/75 p-0.5">
              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setViewMode('GRID');
                }}
                className={`min-h-[38px] px-3 py-1.5 spidey-mono text-[10px] transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  viewMode === 'GRID'
                    ? 'bg-[#dc2626] text-[#f2efe6]'
                    : 'text-[#f2efe6]/70 hover:text-[#f2efe6]'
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
                className={`min-h-[38px] px-3 py-1.5 spidey-mono text-[10px] transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  viewMode === 'TIMELINE'
                    ? 'bg-[#dc2626] text-[#f2efe6]'
                    : 'text-[#f2efe6]/70 hover:text-[#f2efe6]'
                }`}
              >
                <span>TIMELINE</span>
              </button>
            </div>

            {/* Sorting */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="spidey-mono text-[10px] text-[#f2efe6]/50 inline-flex items-center gap-1 mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                SORT
              </span>

              <button
                type="button"
                onClick={() => {
                  playSound('click');
                  setSortBy('CHRONOLOGICAL');
                }}
                className={`min-h-[38px] px-2.5 py-1.5 spidey-mono text-[10px] border cursor-pointer transition-colors ${
                  sortBy === 'CHRONOLOGICAL'
                    ? 'border-[#ff3b2f] text-[#ff3b2f] bg-[#dc2626]/15'
                    : 'border-[#dc2626]/25 text-[#f2efe6]/65 hover:text-[#f2efe6]'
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
                className={`min-h-[38px] px-2.5 py-1.5 spidey-mono text-[10px] border cursor-pointer transition-colors ${
                  sortBy === 'MOST_IMPORTANT'
                    ? 'border-[#ff3b2f] text-[#ff3b2f] bg-[#dc2626]/15'
                    : 'border-[#dc2626]/25 text-[#f2efe6]/65 hover:text-[#f2efe6]'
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
                className={`min-h-[38px] px-2.5 py-1.5 spidey-mono text-[10px] border cursor-pointer transition-colors ${
                  sortBy === 'RANDOM'
                    ? 'border-[#f2efe6] text-[#f2efe6] bg-[#f2efe6]/12'
                    : 'border-[#dc2626]/25 text-[#f2efe6]/65 hover:text-[#f2efe6]'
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
                className={`min-h-[38px] px-3.5 py-1.5 spidey-mono text-[10px] border cursor-pointer transition-colors ${
                  isActive
                    ? 'border-[#ff3b2f] bg-[#dc2626] text-[#f2efe6]'
                    : 'border-[#dc2626]/25 bg-[#050507]/60 text-[#f2efe6]/75 hover:border-[#ff3b2f]/60 hover:text-[#f2efe6]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-3 spidey-mono text-[10px] text-[#f2efe6]/55 border-t border-[#dc2626]/20">
          <div>
            DISPLAYING <span className="text-[#ff3b2f]">{filteredEvents.length}</span> OF {CANON_EVENTS.length} CASE FILES
            {searchQuery && (
              <span className="ml-2 text-[#f2efe6]">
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
          <div className="spidey-glass p-10 text-center space-y-4">
            <h3 className="font-comic text-3xl tracking-wide text-[#f2efe6]">
              No canon files match your search
            </h3>
            <p className="text-xs font-normal text-[#f2efe6]/65 max-w-md mx-auto">
              No archived continuity records matched “{searchQuery}”. Reset the category or search filters to restore all dossiers.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('ALL');
              }}
              className="min-h-[44px] px-5 py-2 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-[#f2efe6] spidey-mono text-[10px] cursor-pointer transition-colors"
            >
              RESET FILTERS
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <article
                key={event.id}
                className="spidey-glass flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="bg-[#050507]/75 px-4 py-2.5 flex items-center justify-between border-b border-[#dc2626]/25">
                    <div className="flex items-center gap-2">
                      <span className="spidey-mono text-[10px] text-[#ff3b2f]">
                        #{event.eventNumber}
                      </span>
                      <span className="spidey-mono text-[10px] text-[#f2efe6]/75">
                        {event.universeTag}
                      </span>
                    </div>

                    {event.statusBadge === 'CANON_CONFIRMED' ? (
                      <span className="spidey-mono text-[9px] text-[#f2efe6] inline-flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-[#ff3b2f]" />
                        <span>CANON</span>
                      </span>
                    ) : (
                      <span className="spidey-mono text-[9px] text-[#ff3b2f] inline-flex items-center gap-1">
                        <Globe2 className="w-3 h-3" />
                        <span>ALTERNATE</span>
                      </span>
                    )}
                  </div>

                  <div className="relative border-b border-[#dc2626]/25 bg-[#050507] h-44 overflow-hidden group">
                    <img
                      src={event.coverImageUrl}
                      alt={event.title}
                      loading="lazy"
                      className="w-full h-full object-cover opacity-90 group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/25 to-transparent" />

                    <div className="absolute top-2.5 left-2.5 bg-[#050507]/85 border border-[#dc2626]/40 text-[#ff3b2f] spidey-mono text-[9px] px-2 py-0.5">
                      {event.soundEffect}
                    </div>

                    <div className="absolute top-2.5 right-2.5 bg-[#050507]/85 border border-[#f2efe6]/20 text-[#f2efe6]/85 spidey-mono text-[9px] px-2 py-0.5">
                      {event.publicationEra}
                    </div>

                    <div className="absolute bottom-2.5 left-3 right-3 text-[#f2efe6]">
                      <div className="spidey-mono text-[9px] text-[#ff3b2f]">
                        {event.comicStoryline}
                      </div>
                      <div className="spidey-mono text-[10px] text-[#f2efe6]/90 truncate">
                        {event.keyIssue}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 space-y-3.5">
                    <h3 className="font-comic text-2xl tracking-wide text-[#f2efe6] leading-snug">
                      {event.title}
                    </h3>

                    <div className="border-l-2 border-[#ff3b2f]/75 pl-3">
                      <span className="spidey-mono text-[9px] text-[#ff3b2f] block">
                        INCIDENT SUMMARY
                      </span>
                      <p className="text-xs font-normal text-[#f2efe6]/75 leading-relaxed line-clamp-3 mt-1">
                        {event.whatHappened}
                      </p>
                    </div>

                    <div className="border border-[#dc2626]/25 bg-[#050507]/55 p-3">
                      <div className="flex items-center gap-1.5 spidey-mono text-[9px] text-[#ff3b2f]">
                        <Sparkles className="w-3 h-3" />
                        <span>VERIFIED CANON FACT</span>
                      </div>
                      <p className="text-xs font-normal text-[#f2efe6]/75 leading-relaxed mt-1 line-clamp-3">
                        {event.canonFact}
                      </p>
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {event.importantCharacters.slice(0, 3).map((char, i) => (
                          <span
                            key={i}
                            className="border border-[#dc2626]/25 bg-[#050507]/65 text-[#f2efe6]/80 spidey-mono text-[9px] px-1.5 py-0.5"
                          >
                            {char}
                          </span>
                        ))}
                      </div>

                      {event.villainAntagonist && (
                        <div className="flex items-center gap-1.5 spidey-mono text-[9px]">
                          <span className="text-[#f2efe6]/50">THREAT</span>
                          <span className="text-[#ff3b2f] truncate max-w-[200px]">
                            {event.villainAntagonist}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-[#050507]/65 border-t border-[#dc2626]/25 flex items-center justify-between gap-2">
                  <LikeButton
                    id={`canon-card-${event.id}`}
                    initialLikes={450 + parseInt(event.eventNumber, 10) * 35}
                    label="LIKE"
                    compact
                  />

                  <button
                    type="button"
                    onClick={(e) => handleOpenEvent(event, e)}
                    className="min-h-[38px] px-3.5 py-1.5 border border-[#ff3b2f] bg-[#dc2626]/20 hover:bg-[#dc2626] text-[#f2efe6] spidey-mono text-[10px] cursor-pointer inline-flex items-center gap-1.5 transition-colors"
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
