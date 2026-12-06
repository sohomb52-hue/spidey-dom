import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Zap,
  Minimize2,
  Maximize2,
  Trash2,
  Volume2,
  VolumeX,
  Copy,
  Check,
  RefreshCw,
  AlertTriangle,
  ArrowRight,
  MessageSquare
} from 'lucide-react';
import { WebPageId } from '../../types';
import { playSound } from '../../utils/audio';
import { useSpiderAuth } from '../../context/AuthContext';
import {
  GAME_THUMB_WEB_THROWER,
  GAME_THUMB_FACT_ATTACK,
  GAME_THUMB_SPIDER_SENSE
} from '../../data/spiderArtAssets';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'spidey';
  text: string;
  timestamp: string;
  isError?: boolean;
  retryPrompt?: string;
  reaction?: 'thwip' | 'bam' | null;
  richCards?: RichCardPreview[];
  sources?: Array<{ title: string; url: string }>;
  searchQueries?: string[];
}

export interface RichCardPreview {
  type: 'web_swing' | 'spider_sense' | 'canon_timeline' | 'vault';
  title: string;
  subtitle: string;
  badge: string;
  page: WebPageId;
  image?: string;
  buttonText: string;
}

interface SpideyChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  onNavigatePage: (page: WebPageId) => void;
}

type TopicCategory = 'all' | 'prompts' | 'games' | 'canon' | 'villains';

const QUICK_ACTIONS = [
  {
    label: 'Canon Fact',
    badge: 'Prompt',
    query: 'Give me one surprising but accurate Spider-Man canon fact. Do not repeat a fact from earlier in this conversation.'
  },
  {
    label: 'Quiz Me',
    badge: 'Trivia',
    query: 'Create one Spider-Man trivia question appropriate for my current conversation. Wait for my answer.'
  },
  {
    label: 'Joke',
    badge: 'Humor',
    query: 'Tell me a short Spider-Man-style joke.'
  },
  {
    label: 'Recommend Game',
    badge: 'Arcade',
    query: 'Based on the available arcade games and my current progress, recommend something I can play.'
  },
  {
    label: 'Open Arcade',
    badge: 'Go',
    page: 'arcade' as WebPageId
  },
  {
    label: 'Canon Archives',
    badge: 'Go',
    page: 'canon' as WebPageId
  },
  {
    label: 'Badges Vault',
    badge: 'Go',
    page: 'vault' as WebPageId
  }
];

const TOPIC_CHIPS: Array<{ category: TopicCategory; label: string; query: string }> = [
  { category: 'prompts', label: 'Random Obscure Fact', query: 'Give me one surprising but accurate Spider-Man canon fact. Do not repeat a fact from earlier in this conversation.' },
  { category: 'prompts', label: 'Trivia Challenge', query: 'Create one Spider-Man trivia question appropriate for my current conversation. Wait for my answer.' },
  { category: 'prompts', label: 'Spidey Joke', query: 'Tell me a short Spider-Man-style joke.' },
  { category: 'games', label: 'Recommend a Game', query: 'Based on the available arcade games and my current progress, recommend something I can play.' },
  { category: 'games', label: 'Web Swing Tips', query: 'What is the best technique to survive and score high in Web Swing?' },
  { category: 'canon', label: 'Earth-616 vs 1610', query: 'Explain the difference between Earth-616 and the Ultimate Universe (Earth-1610).' },
  { category: 'canon', label: 'Night Gwen Stacy Died', query: 'What happened to Gwen Stacy in Amazing Spider-Man #121?' },
  { category: 'canon', label: 'How Spider-Sense Works', query: 'Explain how Spider-Mans spider-sense works in comic canon.' },
  { category: 'villains', label: 'Goblin vs Doc Ock', query: 'Who would win in a fight: Green Goblin or Doctor Octopus?' },
  { category: 'villains', label: 'Venom & Eddie Brock', query: 'Tell me about Venom and Eddie Brocks comic origin.' },
  { category: 'all', label: 'Suggest Something', query: 'Im bored. What should I explore or play on this website?' }
];

const INITIAL_WELCOME: ChatMessage = {
  id: 'msg-welcome',
  sender: 'spidey',
  timestamp: 'Live Channel',
  text: `Hey there, True Believer. I'm Spidey, your AI companion on Spider-Verse Fact Attack.

Ask me anything — comic canon, multiverse lore, movie vs comic differences, arcade strategy, or general trivia.`,
  richCards: [
    {
      type: 'web_swing',
      title: 'Web Swing Arcade',
      subtitle: '3D physics swinging simulation',
      badge: 'Arcade',
      page: 'arcade',
      image: GAME_THUMB_WEB_THROWER,
      buttonText: 'Open Arcade'
    },
    {
      type: 'canon_timeline',
      title: 'Web of History',
      subtitle: '60+ years of comic milestones',
      badge: 'Timeline',
      page: 'canon',
      image: GAME_THUMB_FACT_ATTACK,
      buttonText: 'Open Archives'
    }
  ]
};

export const SpideyChatDrawer: React.FC<SpideyChatDrawerProps> = ({
  isOpen,
  onClose,
  onOpen,
  onNavigatePage
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [activeCategory, setActiveCategory] = useState<TopicCategory>('all');
  const [sfxMuted, setSfxMuted] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tingleBurst, setTingleBurst] = useState(false);

  const { userProfile } = useSpiderAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  useEffect(() => {
    if (!isOpen) return;
    textareaRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const playSfx = (name: 'thwip' | 'spider-sense' | 'click' | 'correct' | 'bam') => {
    if (!sfxMuted) {
      playSound(name);
    }
  };

  const extractRichCards = (text: string): RichCardPreview[] => {
    const cards: RichCardPreview[] = [];
    const lower = text.toLowerCase();

    if (lower.includes('web swing') || (lower.includes('swing') && lower.includes('arcade'))) {
      cards.push({
        type: 'web_swing',
        title: 'Web Swing Arcade',
        subtitle: 'Stay airborne across dark Manhattan',
        badge: 'Arcade',
        page: 'arcade',
        image: GAME_THUMB_WEB_THROWER,
        buttonText: 'Launch Arcade'
      });
    }

    if (lower.includes('spider-sense reaction') || (lower.includes('reflex') && lower.includes('dodge'))) {
      cards.push({
        type: 'spider_sense',
        title: 'Spider-Sense Reaction',
        subtitle: 'Millisecond 3D dodge calibration',
        badge: 'Reflex',
        page: 'arcade',
        image: GAME_THUMB_SPIDER_SENSE,
        buttonText: 'Test Reflexes'
      });
    }

    if (lower.includes('web of history') || lower.includes('canon archive') || lower.includes('timeline')) {
      cards.push({
        type: 'canon_timeline',
        title: 'Web of History',
        subtitle: 'Explore verified comic chronology',
        badge: 'Canon',
        page: 'canon',
        image: GAME_THUMB_FACT_ATTACK,
        buttonText: 'Open Timeline'
      });
    }

    if (lower.includes('achievement') || lower.includes('vault') || lower.includes('badge')) {
      cards.push({
        type: 'vault',
        title: 'Badges Vault',
        subtitle: 'Inspect unlocked trophies',
        badge: 'Vault',
        page: 'vault',
        buttonText: 'View Vault'
      });
    }

    return cards.slice(0, 2);
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = (customPrompt || inputText).trim();
    if (!textToSend || isLoading) return;

    playSfx('thwip');

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const historyPayload = messages
      .filter((m) => !m.isError && m.text.trim())
      .map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
          userStats: userProfile
            ? {
                displayName: userProfile.displayName,
                totalXP: userProfile.totalXP,
                totalScore: userProfile.totalScore,
                currentStreak: userProfile.currentStreak,
                bestStreak: userProfile.bestStreak,
                factsDiscovered: userProfile.factsDiscovered,
                achievementsUnlocked: userProfile.achievementsUnlocked
              }
            : undefined
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.error || `Server communication issue (${response.status})`);
      }

      const data = await response.json();
      if (!data || !data.reply) {
        throw new Error(data?.error || 'Empty reply received from Spidey AI network');
      }

      playSfx('spider-sense');

      const spideyMsg: ChatMessage = {
        id: `spd-${Date.now()}`,
        sender: 'spidey',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        richCards: extractRichCards(data.reply),
        sources: Array.isArray(data.sources) && data.sources.length > 0 ? data.sources : undefined,
        searchQueries:
          Array.isArray(data.searchQueries) && data.searchQueries.length > 0
            ? data.searchQueries
            : undefined
      };

      setMessages((prev) => [...prev, spideyMsg]);
    } catch {
      playSfx('bam');
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'spidey',
        text: 'Spider-Sense encountered a temporary network delay. Try sending again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
        retryPrompt: textToSend
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopyText = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    playSfx('click');
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddReaction = (msgId: string, type: 'thwip' | 'bam') => {
    playSfx(type === 'thwip' ? 'correct' : 'bam');
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId ? { ...m, reaction: m.reaction === type ? null : type } : m
      )
    );
  };

  const handleSpiderSenseTingle = () => {
    setTingleBurst(true);
    playSfx('spider-sense');
    setTimeout(() => setTingleBurst(false), 700);
    handleSendMessage('Tell me what your spider-sense is tingling about right now!');
  };

  const filteredChips =
    activeCategory === 'all'
      ? TOPIC_CHIPS
      : TOPIC_CHIPS.filter((c) => c.category === activeCategory);

  return (
    <>
      {/* Frosted Bottom-Left AI Trigger */}
      <div className="fixed bottom-3 left-3 sm:bottom-5 sm:left-5 z-30">
        <button
          type="button"
          onClick={() => {
            playSfx('thwip');
            if (isOpen) onClose();
            else onOpen();
          }}
          className={`spidey-glass min-h-[38px] px-3.5 text-xs flex items-center gap-2 cursor-pointer ${
            tingleBurst ? 'border-[#ff3b2f] text-[#ff3b2f]' : 'text-[#f2efe6]'
          }`}
          title="Chat with Spidey — AI Companion"
          aria-label="Open Spidey AI Assistant"
        >
          <MessageSquare className="w-3.5 h-3.5 text-[#ff3b2f]" />
          <span className="font-medium">Ask Spidey</span>
        </button>
      </div>

      {/* Obsidian & Crimson Frosted AI Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Spidey AI Companion"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end sm:p-5 bg-[#050507]/78 backdrop-blur-md"
        >
          <div
            className={`w-full spidey-glass bg-[#08080c]/90 flex flex-col transition-all duration-200 relative overflow-hidden ${
              isMaximized
                ? 'sm:max-w-4xl h-[94dvh] max-h-[94dvh]'
                : 'sm:max-w-md md:max-w-lg h-[90dvh] sm:h-[640px] max-h-[90dvh]'
            }`}
          >
            {/* Header */}
            <div className="bg-[#050507]/85 px-4 py-3 border-b border-[#dc2626]/30 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={handleSpiderSenseTingle}
                  className="w-9 h-9 border border-[#dc2626]/55 bg-[#dc2626]/15 flex items-center justify-center text-[#ff3b2f] hover:border-[#ff3b2f] transition-colors cursor-pointer shrink-0"
                  title="Pulse Spider-Sense"
                >
                  <Zap className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-comic text-xl tracking-wider text-[#f2efe6] truncate">Spidey AI</h3>
                    <span className="spidey-mono text-[9px] uppercase tracking-widest text-[#ff3b2f]">
                      Fact Checker
                    </span>
                  </div>
                  <p className="text-[11px] text-[#f2efe6]/55 truncate">
                    Live lore, citations &amp; strategy
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSfxMuted(!sfxMuted)}
                  className="w-8 h-8 border border-[#f2efe6]/14 hover:border-[#ff3b2f] text-[#f2efe6]/70 hover:text-[#ff3b2f] flex items-center justify-center cursor-pointer"
                  title={sfxMuted ? 'Unmute audio' : 'Mute audio'}
                >
                  {sfxMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setMessages([INITIAL_WELCOME]);
                  }}
                  className="w-8 h-8 border border-[#f2efe6]/14 hover:border-[#ff3b2f] text-[#f2efe6]/70 hover:text-[#ff3b2f] flex items-center justify-center cursor-pointer"
                  title="Reset thread"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setIsMaximized(!isMaximized);
                  }}
                  className="hidden sm:flex w-8 h-8 border border-[#f2efe6]/14 hover:border-[#ff3b2f] text-[#f2efe6]/70 hover:text-[#ff3b2f] items-center justify-center cursor-pointer"
                  title={isMaximized ? 'Restore size' : 'Expand'}
                >
                  {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    onClose();
                  }}
                  aria-label="Close Spidey Chat"
                  className="w-8 h-8 border border-[#dc2626]/45 hover:border-[#ff3b2f] text-[#f2efe6]/80 hover:text-[#ff3b2f] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Actions Strip */}
            <div className="bg-[#050507]/70 border-b border-[#dc2626]/20 px-3 py-2 flex items-center gap-1.5 overflow-x-auto touch-scroll-x flex-shrink-0">
              {QUICK_ACTIONS.map((action, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (action.page) {
                      playSfx('thwip');
                      onNavigatePage(action.page);
                      onClose();
                    } else if (action.query) {
                      handleSendMessage(action.query);
                    }
                  }}
                  disabled={isLoading}
                  className="px-2.5 py-1 border border-[#dc2626]/30 hover:border-[#ff3b2f] bg-[#0a0a0d]/70 text-[11px] text-[#f2efe6]/85 hover:text-[#ff3b2f] whitespace-nowrap flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <span>{action.label}</span>
                  <span className="spidey-mono text-[9px] text-[#ff3b2f]">{action.badge}</span>
                </button>
              ))}
            </div>

            {/* Topic Category Tabs */}
            <div className="bg-[#0a0a0d]/55 border-b border-[#dc2626]/20 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto touch-scroll-x flex-shrink-0">
              {(['all', 'prompts', 'games', 'canon', 'villains'] as TopicCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setActiveCategory(cat);
                  }}
                  className={`spidey-mono text-[10px] uppercase tracking-wider px-2.5 py-1 border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeCategory === cat
                      ? 'border-[#ff3b2f] bg-[#dc2626]/25 text-[#f2efe6]'
                      : 'border-transparent text-[#f2efe6]/55 hover:text-[#f2efe6]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1 spidey-mono text-[10px] text-[#f2efe6]/45 uppercase">
                    <span className={msg.sender === 'spidey' ? 'text-[#ff3b2f]' : 'text-[#f2efe6]'}>
                      {msg.sender === 'user' ? 'You' : 'Spidey'}
                    </span>
                    <span>·</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  <div
                    className={`max-w-[88%] px-3.5 py-2.5 border text-xs sm:text-[13px] leading-relaxed ${
                      msg.sender === 'user'
                        ? 'border-[#ff3b2f]/60 bg-[#dc2626]/20 text-[#f2efe6]'
                        : msg.isError
                        ? 'border-[#ff3b2f] bg-[#dc2626]/15 text-[#f2efe6]'
                        : 'border-[#dc2626]/28 bg-[#050507]/70 text-[#f2efe6]/90'
                    }`}
                  >
                    {msg.isError ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-xs text-[#ff3b2f] font-medium">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Signal Interrupted</span>
                        </div>
                        <p className="text-xs text-[#f2efe6]/75">{msg.text}</p>
                        {msg.retryPrompt && (
                          <button
                            type="button"
                            onClick={() => handleSendMessage(msg.retryPrompt)}
                            disabled={isLoading}
                            className="px-3 py-1 border border-[#ff3b2f] text-xs text-[#ff3b2f] flex items-center gap-1.5 cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Try Again</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="whitespace-pre-line space-y-2">
                        {msg.text.split('\n\n').map((paragraph, idx) => (
                          <p key={idx}>{paragraph}</p>
                        ))}
                      </div>
                    )}

                    {!msg.isError && (msg.searchQueries || msg.sources) && (
                      <div className="mt-3 pt-2.5 border-t border-[#dc2626]/20 space-y-1.5">
                        {msg.searchQueries && msg.searchQueries.length > 0 && (
                          <div className="spidey-mono text-[10px] text-[#ff3b2f]">
                            Query: {msg.searchQueries.join(', ')}
                          </div>
                        )}
                        {msg.sources && msg.sources.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {msg.sources.map((src, idx) => (
                              <a
                                key={idx}
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="border border-[#dc2626]/35 hover:border-[#ff3b2f] px-2 py-0.5 text-[10px] text-[#f2efe6]/85 hover:text-[#ff3b2f] truncate max-w-[200px]"
                              >
                                {src.title || src.url}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {msg.richCards && msg.richCards.length > 0 && !msg.isError && (
                      <div className="mt-3 pt-2.5 border-t border-[#dc2626]/20 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {msg.richCards.map((card, cardIdx) => (
                          <div
                            key={cardIdx}
                            className="border border-[#dc2626]/30 bg-[#050507]/75 p-2.5 flex flex-col justify-between gap-2"
                          >
                            <div className="flex items-start gap-2">
                              {card.image && (
                                <img
                                  src={card.image}
                                  alt={card.title}
                                  className="w-9 h-9 object-cover border border-[#dc2626]/30 shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <span className="spidey-mono text-[9px] text-[#ff3b2f] uppercase">
                                  {card.badge}
                                </span>
                                <h4 className="text-xs font-medium text-[#f2efe6] truncate">
                                  {card.title}
                                </h4>
                                <p className="text-[10px] text-[#f2efe6]/55 line-clamp-1">
                                  {card.subtitle}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                playSfx('thwip');
                                onNavigatePage(card.page);
                                onClose();
                              }}
                              className="w-full py-1 border border-[#dc2626]/65 hover:bg-[#dc2626] text-[10px] text-[#f2efe6] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                            >
                              <span>{card.buttonText}</span>
                              <ArrowRight className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.sender === 'spidey' && !msg.isError && (
                      <div className="mt-2.5 pt-2 border-t border-[#dc2626]/20 flex items-center justify-between spidey-mono text-[10px]">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleAddReaction(msg.id, 'thwip')}
                            className={`px-2 py-0.5 border transition-colors cursor-pointer ${
                              msg.reaction === 'thwip'
                                ? 'border-[#ff3b2f] text-[#ff3b2f] bg-[#dc2626]/18'
                                : 'border-[#f2efe6]/14 text-[#f2efe6]/55 hover:text-[#f2efe6]'
                            }`}
                          >
                            Thwip
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddReaction(msg.id, 'bam')}
                            className={`px-2 py-0.5 border transition-colors cursor-pointer ${
                              msg.reaction === 'bam'
                                ? 'border-[#ff3b2f] text-[#ff3b2f] bg-[#dc2626]/18'
                                : 'border-[#f2efe6]/14 text-[#f2efe6]/55 hover:text-[#f2efe6]'
                            }`}
                          >
                            Bam
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyText(msg.id, msg.text)}
                          className="flex items-center gap-1 text-[#f2efe6]/55 hover:text-[#ff3b2f] cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-[#ff3b2f]" />
                              <span className="text-[#ff3b2f]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="border border-[#dc2626]/35 bg-[#050507]/75 px-3.5 py-2.5 max-w-[75%] spidey-mono text-xs text-[#ff3b2f]">
                  Tracing Spider-Sense signal…
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Topic Chips */}
            <div className="bg-[#050507]/65 border-t border-[#dc2626]/20 px-3 py-2 overflow-x-auto touch-scroll-x flex gap-1.5 flex-shrink-0">
              {filteredChips.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(chip.query)}
                  disabled={isLoading}
                  className="border border-[#dc2626]/30 hover:border-[#ff3b2f] bg-[#0a0a0d]/70 px-2.5 py-1 text-[11px] text-[#f2efe6]/80 hover:text-[#ff3b2f] whitespace-nowrap cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-[#050507]/90 border-t border-[#dc2626]/25 flex gap-2 items-center flex-shrink-0">
              <textarea
                ref={textareaRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder="Ask Spidey anything about Spider-Verse lore or games..."
                disabled={isLoading}
                className="flex-1 bg-[#0a0a0d] border border-[#f2efe6]/18 focus:border-[#ff3b2f] px-3 py-2 text-xs sm:text-sm text-[#f2efe6] placeholder:text-[#f2efe6]/35 outline-none resize-none max-h-24"
              />
              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={isLoading || !inputText.trim()}
                className="min-h-[38px] px-4 border border-[#ff3b2f] bg-[#dc2626] hover:bg-[#ff3b2f] text-xs font-semibold text-[#f2efe6] flex items-center gap-1.5 transition-colors disabled:opacity-45 cursor-pointer shrink-0"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
