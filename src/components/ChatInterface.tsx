import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  History,
  Mic,
  MicOff,
  Plus,
  RefreshCw,
  Send,
  Smile,
  Trash2,
  User,
  X,
} from "lucide-react";
import { AI_AVATAR_IMAGE } from "../data/gamingCatalog";
import type { ChatMessage, ChatSession, UserProfile } from "../types/gaming";
import { formatTimestamp } from "../utils/gamingLogic";

interface ChatInterfaceProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onClearSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onSendMessage: (text: string) => Promise<void>;
  onRegenerate: () => Promise<void>;
  isStreaming: boolean;
  profile: UserProfile;
  reducedMotion: boolean;
}

const SUGGESTED_QUESTIONS = [
  "What are the best competitive settings for 1440p FPS gaming?",
  "Recommend a co-op RPG for 3 friends on PC and PlayStation.",
  "How do I stop tilting in ranked matches and review my gameplay?",
  "Compare Hall-effect keyboards vs standard mechanical switches.",
];

const QUICK_EMOJIS = ["🎮", "🕹️", "🏆", "⚡", "🔥", "🛡️", "⚔️", "🚀"];

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed break-words">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith("### ") || trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
          const clean = trimmed.replace(/^#{1,3}\s+/, "");
          return (
            <h4 key={i} className="font-display font-bold text-base text-[#0B1026] dark:text-[#90E0EF] pt-1">
              {clean}
            </h4>
          );
        }
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-[#00B4D8] mt-1.5 text-[10px]">◆</span>
              <span>{renderInlineBold(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

function renderInlineBold(line: string) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[#0B1026] dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function ChatInterface({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onClearSession,
  onDeleteSession,
  onSendMessage,
  onRegenerate,
  isStreaming,
  profile,
  reducedMotion,
}: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showEmojis, setShowEmojis] = useState(false);
  const [historyOpenMobile, setHistoryOpenMobile] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const feedRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  const messages = activeSession?.messages ?? [];

  const speechSupported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  useEffect(() => {
    const el = feedRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages.length, messages[messages.length - 1]?.text]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleSubmit = async () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    setInput("");
    setShowEmojis(false);
    await onSendMessage(trimmed);
  };

  const handleCopy = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleToggleVoice = () => {
    if (!speechSupported) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const hasAssistantMessage = messages.some((m) => m.role === "assistant");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[calc(100vh-8.5rem)] lg:min-h-[560px] lg:max-h-[760px]">
      {/* Chat History Sidebar (Desktop docked + Mobile drawer) */}
      <aside
        className={`${
          historyOpenMobile ? "fixed inset-0 z-50 flex" : "hidden lg:flex lg:col-span-3"
        } flex-col`}
      >
        {historyOpenMobile && (
          <div
            className="fixed inset-0 bg-black/60 lg:hidden"
            onClick={() => setHistoryOpenMobile(false)}
            aria-hidden="true"
          />
        )}
        <div className="relative z-10 w-80 max-w-[85vw] lg:w-full h-full flex flex-col rounded-none lg:rounded-2xl border-r lg:border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1226] p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-base text-[#0B1026] dark:text-white">
              Chat History
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onNewSession();
                  setHistoryOpenMobile(false);
                }}
                aria-label="New conversation"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#3A0CA3] text-white hover:bg-[#7209B7] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Chat</span>
              </button>
              {historyOpenMobile && (
                <button
                  type="button"
                  onClick={() => setHistoryOpenMobile(false)}
                  aria-label="Close history drawer"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 lg:hidden cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[55vh] lg:max-h-[60vh]">
            {sessions.map((session) => {
              const active = session.id === activeSession?.id;
              return (
                <div
                  key={session.id}
                  className={`group flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-colors ${
                    active
                      ? "border-[#00B4D8] bg-[#00B4D8]/10 dark:bg-[#3A0CA3]/30"
                      : "border-transparent hover:bg-slate-100 dark:hover:bg-white/5"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSession(session.id);
                      setHistoryOpenMobile(false);
                    }}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-[#0B1026] dark:text-white truncate">
                      {session.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                      {session.messages.length} msgs · {formatTimestamp(session.updatedAt)}
                    </p>
                  </button>
                  {sessions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteSession(session.id)}
                      aria-label={`Delete conversation ${session.title}`}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Interactive Chat Window */}
      <section className="lg:col-span-9 flex flex-col rounded-2xl border border-slate-200 dark:border-[#48CAE4]/25 bg-white dark:bg-[#0D1226] overflow-hidden">
        {/* Chat Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-[#111733]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setHistoryOpenMobile(true)}
              aria-label="Open chat history"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <History className="w-4 h-4" />
            </button>

            <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#48CAE4]/40 bg-[#240046] shrink-0 flex items-center justify-center">
              {!avatarError ? (
                <img
                  src={AI_AVATAR_IMAGE}
                  alt="GAMEVERSE AI Assistant"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-display font-bold text-xs text-[#90E0EF]">GV</span>
              )}
            </div>

            <div className="min-w-0">
              <h1 className="font-display font-bold text-base text-[#0B1026] dark:text-white truncate">
                GAMEVERSE AI Companion
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {activeSession?.contextLabel
                  ? `Topic: ${activeSession.contextLabel}`
                  : "Strategy, Hardware, Discovery & Esports Advisor"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onNewSession}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-[#00B4D8] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New</span>
            </button>
            <button
              type="button"
              onClick={() => activeSession && onClearSession(activeSession.id)}
              disabled={messages.length === 0 || isStreaming}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-rose-400 hover:text-rose-500 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Chat</span>
            </button>
          </div>
        </header>

        {/* Message Feed */}
        <div
          ref={feedRef}
          data-testid="chat-message-feed"
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 min-h-[340px]"
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-8 px-4 space-y-5">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#48CAE4]/40 bg-[#240046] flex items-center justify-center">
                {!avatarError ? (
                  <img
                    src={AI_AVATAR_IMAGE}
                    alt="GAMEVERSE AI"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-display font-bold text-lg text-[#90E0EF]">GV</span>
                )}
              </div>
              <div className="max-w-lg space-y-2">
                <h2 className="font-display text-xl font-bold text-[#0B1026] dark:text-white">
                  Ready to level up, {profile.handle}?
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Ask about PC builds, controller or mouse setups, game recommendations for any platform, boss strategies, esports macro, or game development concepts.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-2xl">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onSendMessage(q)}
                    className="text-left p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131A38] hover:border-[#00B4D8] text-xs text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              const isLastAssistant = !isUser && idx === messages.length - 1;
              return (
                <motion.div
                  key={msg.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-9 h-9 rounded-xl shrink-0 overflow-hidden flex items-center justify-center border ${
                      isUser
                        ? "bg-[#3A0CA3] border-[#7209B7] text-white"
                        : "bg-[#080B18] border-[#48CAE4]/40 text-[#90E0EF]"
                    }`}
                  >
                    {isUser ? (
                      <User className="w-4 h-4" />
                    ) : !avatarError ? (
                      <img
                        src={AI_AVATAR_IMAGE}
                        alt="GAMEVERSE AI"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-xs font-bold">AI</span>
                    )}
                  </div>

                  {/* Bubble */}
                  <div className={`max-w-[82%] space-y-1.5 ${isUser ? "items-end flex flex-col" : ""}`}>
                    <div
                      className={`px-4 py-3 rounded-2xl border ${
                        isUser
                          ? "bg-[#3A0CA3] text-white border-[#7209B7]/60"
                          : msg.error
                          ? "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700"
                          : "bg-slate-50 dark:bg-[#141C3D] text-[#0B1026] dark:text-slate-100 border-slate-200 dark:border-white/10"
                      }`}
                    >
                      {isUser ? (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      ) : msg.text ? (
                        renderFormattedText(msg.text)
                      ) : (
                        <div className="flex items-center gap-1.5 py-1" aria-label="GAMEVERSE AI is typing">
                          <span className="w-2 h-2 rounded-full bg-[#48CAE4] animate-bounce" />
                          <span
                            className="w-2 h-2 rounded-full bg-[#00B4D8] animate-bounce"
                            style={{ animationDelay: "140ms" }}
                          />
                          <span
                            className="w-2 h-2 rounded-full bg-[#7209B7] animate-bounce"
                            style={{ animationDelay: "280ms" }}
                          />
                          <span className="text-xs text-slate-400 ml-1">Thinking...</span>
                        </div>
                      )}
                    </div>

                    {/* Message footer actions & timestamp */}
                    <div className="flex items-center gap-3 px-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">{formatTimestamp(msg.timestamp)}</span>
                      {!isUser && msg.text && !msg.error && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCopy(msg)}
                            aria-label="Copy AI response"
                            className="inline-flex items-center gap-1 hover:text-[#00B4D8] transition-colors cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-500" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          {isLastAssistant && hasAssistantMessage && !isStreaming && (
                            <button
                              type="button"
                              onClick={onRegenerate}
                              aria-label="Regenerate AI response"
                              className="inline-flex items-center gap-1 hover:text-[#00B4D8] transition-colors cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Regenerate</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Suggested quick prompts strip when conversation is active */}
        {messages.length > 0 && (
          <div className="px-4 py-2 border-t border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#0B1024] flex items-center gap-2 overflow-x-auto">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isStreaming}
                onClick={() => onSendMessage(q)}
                className="px-3 py-1 rounded-lg text-xs border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141C3D] text-slate-700 dark:text-slate-300 hover:border-[#00B4D8] whitespace-nowrap shrink-0 disabled:opacity-40 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Glowing Animated Input Box */}
        <div className="p-4 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1226]">
          {showEmojis && (
            <div className="mb-2 flex flex-wrap items-center gap-1.5 p-2 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38]">
              {QUICK_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setInput((prev) => `${prev}${emoji}`)}
                  className="px-2 py-1 text-base rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          <div className="p-[1.5px] rounded-2xl chat-glow-border">
            <div className="flex items-end gap-2 p-2.5 rounded-[14.5px] bg-white dark:bg-[#090D1D]">
              <div className="flex items-center gap-1 shrink-0 pb-1">
                <button
                  type="button"
                  onClick={() => setShowEmojis((e) => !e)}
                  aria-label="Toggle emoji picker"
                  className="p-2 rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Smile className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  disabled={!speechSupported}
                  title={
                    speechSupported
                      ? isListening
                        ? "Stop voice input"
                        : "Start voice input"
                      : "Voice input not supported in this browser"
                  }
                  aria-label={isListening ? "Stop voice input" : "Voice input"}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    isListening
                      ? "bg-rose-500 text-white"
                      : "text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-35"
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              </div>

              <label htmlFor="chat-prompt-input" className="sr-only">
                Ask GAMEVERSE AI
              </label>
              <textarea
                id="chat-prompt-input"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSubmit();
                  }
                }}
                placeholder="Ask GAMEVERSE AI about games, builds, tactics, or gear..."
                className="flex-1 resize-none bg-transparent text-sm text-[#0B1026] dark:text-white placeholder:text-slate-400 focus:outline-none py-2 max-h-32"
              />

              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={!input.trim() || isStreaming}
                aria-label="Send message"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#3A0CA3] to-[#00B4D8] text-white hover:brightness-110 disabled:opacity-40 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
