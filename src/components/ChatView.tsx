import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  RotateCcw,
  Send,
  Sparkles,
  Square,
} from 'lucide-react';
import { ChatMessage, CompanionMode } from '../types';
import {
  ASSETS,
  BRAND_TAGLINE,
  COMPANION_MODES,
  SUGGESTED_QUESTIONS,
  WELCOME_MESSAGE,
} from '../constants';
import { Avatar } from './Avatar';

interface ChatViewProps {
  messages: ChatMessage[];
  activeMode: CompanionMode;
  liveSearch: boolean;
  onToggleLiveSearch: () => void;
  isStreaming: boolean;
  onSendMessage: (text: string, overrideMode?: CompanionMode) => void;
  onStopStreaming: () => void;
  onRetryLast: () => void;
  onOpenQuizArena: () => void;
}

export function ChatView({
  messages,
  activeMode,
  liveSearch,
  onToggleLiveSearch,
  isStreaming,
  onSendMessage,
  onStopStreaming,
  onRetryLast,
  onOpenQuizArena,
}: ChatViewProps) {
  const [inputValue, setInputValue] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bannerFailed, setBannerFailed] = useState(false);

  const scrollAnchorRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const currentModeDef =
    COMPANION_MODES.find((m) => m.id === activeMode) ?? COMPANION_MODES[0];

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
  }, [inputValue]);

  const handleSubmit = () => {
    const trimmed = inputValue.trim();
    if (!trimmed || isStreaming) return;
    onSendMessage(trimmed);
    setInputValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard permission denials cleanly
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Scrollable Chat Viewport */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          {isEmpty ? (
            <div className="space-y-8 py-2 sm:py-4">
              {/* Futuristic Welcome Hero Card */}
              <div className="relative overflow-hidden rounded-2xl bg-[#151B3D] gv-glow-subtle">
                {!bannerFailed && (
                  <img
                    src={ASSETS.welcomeBanner}
                    alt="GameVerse AI futuristic gaming arena backdrop"
                    referrerPolicy="no-referrer"
                    onError={() => setBannerFailed(true)}
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-r from-[#080D24]/92 via-[#151B3D]/82 to-[#080D24]/70"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4 sm:gap-5 max-w-2xl">
                    <Avatar kind="ai" size="lg" className="gv-glow-primary" />
                    <div className="space-y-2">
                      <p className="font-display text-xs font-semibold tracking-[0.16em] text-[#38BDF8]">
                        {BRAND_TAGLINE}
                      </p>
                      <h1 className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
                        {WELCOME_MESSAGE}
                      </h1>
                      <p className="text-sm leading-relaxed text-[#BAE6FD]">
                        Discover games across every platform, master winning tactics, follow
                        esports formats, build your dream PC setup, or test your skills in a
                        gaming quiz.
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={onOpenQuizArena}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] px-5 py-3 text-sm font-semibold text-white gv-glow-primary transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Play Quiz Arena</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Suggested Questions Grid */}
              <section aria-label="Suggested gaming prompts" className="space-y-3.5">
                <div className="flex items-center justify-between px-1">
                  <h2 className="font-display text-base font-semibold text-white">
                    Jump Right In
                  </h2>
                  <span className="text-xs text-[#BAE6FD]/75">
                    Pick a prompt or type your own question below
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {SUGGESTED_QUESTIONS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSendMessage(item.prompt, item.mode)}
                      className="group flex flex-col justify-between rounded-2xl bg-[#151B3D] p-4 text-left ring-1 ring-[#38BDF8]/14 hover:bg-[#1B234E] hover:ring-[#38BDF8]/45 transition-all duration-150 hover:-translate-y-0.5"
                    >
                      <span className="font-display text-[15px] font-semibold leading-snug text-white group-hover:text-[#BAE6FD] transition-colors">
                        {item.label}
                      </span>
                      <span className="mt-3 text-xs text-[#38BDF8]/85 group-hover:text-[#38BDF8]">
                        Ask GameVerse AI →
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="space-y-6 pb-4">
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const isLastMessage = idx === messages.length - 1;
                const isPendingEmpty =
                  !isUser && isLastMessage && isStreaming && msg.text.length === 0;

                return (
                  <article
                    key={msg.id}
                    className={`flex items-start gap-3 sm:gap-4 ${
                      isUser ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <Avatar kind={isUser ? 'user' : 'ai'} size="md" />

                    <div
                      className={`flex min-w-0 max-w-[88%] flex-col sm:max-w-[82%] ${
                        isUser ? 'items-end' : 'items-start'
                      }`}
                    >
                      {/* Clean unboxed sender metadata */}
                      <div
                        className={`mb-1.5 flex items-center gap-2 text-xs text-[#BAE6FD]/70 ${
                          isUser ? 'flex-row-reverse' : 'flex-row'
                        }`}
                      >
                        <span className="font-semibold text-white/90">
                          {isUser ? 'You' : 'GameVerse AI'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time className="font-mono text-[11px] tabular-nums">
                          {msg.timestamp}
                        </time>
                      </div>

                      {/* Message Bubble */}
                      <div
                        className={`w-full rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 ${
                          isUser
                            ? 'bg-gradient-to-br from-[#4F46E5] to-[#0EA5E9] text-white shadow-lg shadow-[#4F46E5]/20'
                            : msg.isError
                              ? 'bg-[#2A1530] text-rose-100 ring-1 ring-rose-400/35'
                              : 'bg-[#151B3D] text-white ring-1 ring-[#38BDF8]/16'
                        }`}
                      >
                        {isPendingEmpty ? (
                          <div
                            className="flex items-center gap-2 py-1 text-sm text-[#BAE6FD]"
                            aria-label="GameVerse AI is thinking"
                          >
                            <span>Powering up response</span>
                            <span className="inline-flex items-center gap-1">
                              <span className="gv-typing-dot h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                              <span className="gv-typing-dot h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                              <span className="gv-typing-dot h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                            </span>
                          </div>
                        ) : isUser ? (
                          <p className="whitespace-pre-wrap text-[15px] leading-relaxed">
                            {msg.text}
                          </p>
                        ) : (
                          <div className="gv-markdown">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {msg.text}
                            </ReactMarkdown>
                            {isLastMessage && isStreaming && (
                              <span
                                className="ml-1 inline-block h-4 w-1.5 animate-pulse rounded-xs bg-[#38BDF8] align-middle"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        )}

                        {/* Grounding Web Sources when Live Search returned references */}
                        {!isUser && msg.sources && msg.sources.length > 0 && (
                          <div className="mt-4 border-t border-white/10 pt-3">
                            <p className="mb-2 text-xs font-semibold text-[#BAE6FD]/80">
                              Verified Web Sources
                            </p>
                            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                              {msg.sources.map((src) => (
                                <a
                                  key={src.uri}
                                  href={src.uri}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs text-[#38BDF8] hover:text-[#BAE6FD] underline underline-offset-2"
                                >
                                  <span className="max-w-[220px] truncate">
                                    {src.title}
                                  </span>
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Subtle action bar below completed AI messages */}
                      {!isUser && !isPendingEmpty && !(isLastMessage && isStreaming) && (
                        <div className="mt-1.5 flex items-center gap-3 px-1">
                          {!msg.isError && (
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.text)}
                              className="inline-flex items-center gap-1.5 text-xs text-[#BAE6FD]/70 hover:text-white transition-colors"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-[#38BDF8]" />
                                  <span className="text-[#38BDF8]">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          )}
                          {msg.isError && isLastMessage && (
                            <button
                              type="button"
                              onClick={onRetryLast}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38BDF8] hover:text-white transition-colors"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Retry message</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
              <div ref={scrollAnchorRef} />
            </div>
          )}
        </div>
      </div>

      {/* Modern Glowing Chat Input Dock */}
      <div className="shrink-0 border-t border-[#38BDF8]/12 bg-[#080D24]/95 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl space-y-2">
          <div className="gv-input-glow flex items-end gap-2 rounded-2xl bg-[#151B3D] p-2 ring-1 ring-[#38BDF8]/22 transition-shadow duration-150">
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={currentModeDef.placeholder}
              aria-label="Message GameVerse AI"
              className="max-h-[150px] min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] text-white placeholder:text-[#BAE6FD]/50 focus:outline-none"
            />

            {isStreaming ? (
              <button
                type="button"
                onClick={onStopStreaming}
                aria-label="Stop response"
                className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#1E2759] px-4 text-sm font-semibold text-white ring-1 ring-[#38BDF8]/40 hover:bg-[#273373] transition-colors"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span className="hidden sm:inline">Stop</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={inputValue.trim().length === 0}
                aria-label="Send message"
                className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] px-4 sm:px-5 text-sm font-semibold text-white gv-glow-primary transition-all duration-150 disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed hover:brightness-110 active:scale-[0.98]"
              >
                <span className="hidden sm:inline">Send</span>
                <Send className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Clean single-line utility row below input */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#BAE6FD]/70">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onToggleLiveSearch}
                aria-pressed={liveSearch || activeMode === 'esports'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  liveSearch || activeMode === 'esports'
                    ? 'bg-[#0EA5E9]/20 text-[#38BDF8] ring-1 ring-[#38BDF8]/40'
                    : 'text-[#BAE6FD]/75 hover:bg-[#151B3D] hover:text-white'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>
                  Web Search{' '}
                  {liveSearch || activeMode === 'esports' ? 'On' : 'Off'}
                </span>
              </button>
              <span className="hidden sm:inline text-[#BAE6FD]/55">
                Focus: {currentModeDef.title}
              </span>
            </div>
            <span className="hidden sm:inline text-[#BAE6FD]/55">
              Press Enter to send · Shift+Enter for new line
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
