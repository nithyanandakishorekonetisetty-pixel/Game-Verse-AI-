import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, Trash2 } from 'lucide-react';
import {
  AppView,
  ChatMessage,
  CompanionMode,
  GroundingSource,
  QuizBestRecord,
} from './types';
import { Avatar } from './components/Avatar';
import { Sidebar } from './components/Sidebar';
import { ChatView } from './components/ChatView';
import { QuizArenaView } from './components/QuizArenaView';
import { GameFinderView } from './components/GameFinderView';
import { SetupLabView } from './components/SetupLabView';

const STORAGE_MESSAGES_KEY = 'gameverse_ai_messages_v1';
const STORAGE_QUIZ_STATS_KEY = 'gameverse_ai_quiz_stats_v1';

const DEFAULT_QUIZ_STATS: QuizBestRecord = {
  bestScore: 0,
  totalQuestions: 5,
  quizzesCompleted: 0,
  bestStreak: 0,
};

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadSavedMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_MESSAGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadQuizStats(): QuizBestRecord {
  try {
    const raw = localStorage.getItem(STORAGE_QUIZ_STATS_KEY);
    if (!raw) return DEFAULT_QUIZ_STATS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_QUIZ_STATS, ...parsed };
  } catch {
    return DEFAULT_QUIZ_STATS;
  }
}

const NAV_TABS: Array<{ id: AppView; label: string }> = [
  { id: 'chat', label: 'Chat' },
  { id: 'quiz', label: 'Quiz Arena' },
  { id: 'finder', label: 'Game Finder' },
  { id: 'setup', label: 'Setup Lab' },
];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('chat');
  const [activeMode, setActiveMode] = useState<CompanionMode>('all');
  const [liveSearch, setLiveSearch] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(loadSavedMessages);
  const [quizStats, setQuizStats] = useState<QuizBestRecord>(loadQuizStats);
  const [isStreaming, setIsStreaming] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QUIZ_STATS_KEY, JSON.stringify(quizStats));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [quizStats]);

  const stopStreaming = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const streamAssistantResponse = useCallback(
    async (
      historyForApi: Array<{ role: 'user' | 'model'; text: string }>,
      assistantId: string,
      modeToUse: CompanionMode,
      useLiveSearch: boolean
    ) => {
      const controller = new AbortController();
      abortRef.current = controller;
      setIsStreaming(true);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: historyForApi,
            mode: modeToUse,
            liveSearch: useLiveSearch,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          let errText = 'Could not reach GameVerse AI. Please try again.';
          try {
            const errJson = await res.json();
            if (errJson?.error) errText = errJson.error;
          } catch {
            // fallback message
          }
          throw new Error(errText);
        }

        if (!res.body) {
          throw new Error('Streaming response body was unavailable.');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        const processEventBlock = (block: string) => {
          const lines = block.split('\n');
          let eventName = 'message';
          let dataLine = '';

          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLine += line.slice(5).trim();
            }
          }
          if (!dataLine) return;

          let parsed: Record<string, unknown>;
          try {
            parsed = JSON.parse(dataLine);
          } catch {
            return;
          }

          if (eventName === 'chunk' && typeof parsed.text === 'string') {
            const chunkText = parsed.text;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, text: m.text + chunkText } : m
              )
            );
          } else if (eventName === 'sources' && Array.isArray(parsed.sources)) {
            const sources = parsed.sources as GroundingSource[];
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, sources } : m))
            );
          } else if (eventName === 'error' && typeof parsed.message === 'string') {
            const errorMessage = parsed.message;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      text: m.text ? `${m.text}\n\n${errorMessage}` : errorMessage,
                      isError: true,
                    }
                  : m
              )
            );
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split('\n\n');
          buffer = blocks.pop() ?? '';
          for (const block of blocks) {
            if (block.trim()) processEventBlock(block);
          }
        }

        if (buffer.trim()) {
          processEventBlock(buffer);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'GameVerse AI encountered a connection error. Please try again.';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, text: message, isError: true } : m
          )
        );
      } finally {
        abortRef.current = null;
        setIsStreaming(false);
      }
    },
    []
  );

  const handleSendMessage = useCallback(
    (rawText: string, overrideMode?: CompanionMode) => {
      const text = rawText.trim();
      if (!text || isStreaming) return;

      const modeToUse = overrideMode ?? activeMode;
      if (overrideMode) {
        setActiveMode(overrideMode);
      }
      setActiveView('chat');

      const userMsg: ChatMessage = {
        id: createId(),
        role: 'user',
        text,
        timestamp: formatTime(),
        mode: modeToUse,
      };
      const assistantId = createId();
      const assistantPlaceholder: ChatMessage = {
        id: assistantId,
        role: 'model',
        text: '',
        timestamp: formatTime(),
        mode: modeToUse,
      };

      const historyForApi = [
        ...messagesRef.current
          .filter((m) => !m.isError && m.text.trim().length > 0)
          .map((m) => ({ role: m.role, text: m.text })),
        { role: 'user' as const, text },
      ];

      setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
      void streamAssistantResponse(historyForApi, assistantId, modeToUse, liveSearch);
    },
    [activeMode, isStreaming, liveSearch, streamAssistantResponse]
  );

  const handleRetryLast = useCallback(() => {
    if (isStreaming) return;
    const current = messagesRef.current;
    const lastUserIdx = [...current].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;

    const actualUserIdx = current.length - 1 - lastUserIdx;
    const trimmedHistory = current.slice(0, actualUserIdx + 1);
    const assistantId = createId();
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: 'model',
      text: '',
      timestamp: formatTime(),
      mode: activeMode,
    };

    const historyForApi = trimmedHistory
      .filter((m) => !m.isError && m.text.trim().length > 0)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages([...trimmedHistory, assistantPlaceholder]);
    void streamAssistantResponse(historyForApi, assistantId, activeMode, liveSearch);
  }, [activeMode, isStreaming, liveSearch, streamAssistantResponse]);

  const handleClearChat = useCallback(() => {
    stopStreaming();
    setMessages([]);
    setActiveView('chat');
  }, [stopStreaming]);

  const handleCompleteQuiz = useCallback(
    (score: number, total: number, maxStreak: number) => {
      setQuizStats((prev) => {
        const prevRatio = prev.totalQuestions > 0 ? prev.bestScore / prev.totalQuestions : 0;
        const newRatio = total > 0 ? score / total : 0;
        const beatBest =
          prev.quizzesCompleted === 0 ||
          newRatio > prevRatio ||
          (newRatio === prevRatio && score > prev.bestScore);

        return {
          bestScore: beatBest ? score : prev.bestScore,
          totalQuestions: beatBest ? total : prev.totalQuestions,
          quizzesCompleted: prev.quizzesCompleted + 1,
          bestStreak: Math.max(prev.bestStreak, maxStreak),
        };
      });
    },
    []
  );

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#080D24] text-white">
      {/* Subtle top indigo ambient glow */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-64 bg-gradient-to-b from-[#4F46E5]/16 via-[#0EA5E9]/5 to-transparent"
        aria-hidden="true"
      />

      {/* Strict 3-Zone Top Bar */}
      <header className="relative z-30 flex h-16 shrink-0 items-center justify-between gap-8 border-b border-[#38BDF8]/14 bg-[#080D24]/90 px-4 sm:px-6 backdrop-blur-md">
        {/* Zone 1: Brand Title (single-line) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open companion menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#BAE6FD] hover:bg-[#151B3D] hover:text-white transition-colors lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveView('chat')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] rounded-lg"
          >
            <Avatar kind="ai" size="sm" />
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              GameVerse <span className="text-[#38BDF8]">AI</span>
            </span>
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary workspaces"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-[#BAE6FD]/80 hover:text-white'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#38BDF8]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          {activeView === 'chat' ? (
            <button
              type="button"
              onClick={handleClearChat}
              disabled={messages.length === 0 && !isStreaming}
              className="inline-flex items-center gap-2 rounded-xl bg-[#151B3D] px-4 py-2 text-xs font-semibold text-[#BAE6FD] ring-1 ring-[#38BDF8]/24 hover:bg-[#1B234E] hover:text-white transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Chat</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveView('chat')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] px-4 py-2 text-xs font-semibold text-white gv-glow-primary transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              Back to Chat
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace Split */}
      <div className="relative z-10 flex min-h-0 flex-1 overflow-hidden">
        <Sidebar
          activeView={activeView}
          onSelectView={setActiveView}
          activeMode={activeMode}
          onSelectMode={setActiveMode}
          onQuickPrompt={(prompt, mode) => handleSendMessage(prompt, mode)}
          onClearChat={handleClearChat}
          messageCount={messages.length}
          quizStats={quizStats}
          isOpenMobile={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="min-w-0 flex-1 overflow-hidden">
          {activeView === 'chat' && (
            <ChatView
              messages={messages}
              activeMode={activeMode}
              liveSearch={liveSearch}
              onToggleLiveSearch={() => setLiveSearch((prev) => !prev)}
              isStreaming={isStreaming}
              onSendMessage={handleSendMessage}
              onStopStreaming={stopStreaming}
              onRetryLast={handleRetryLast}
              onOpenQuizArena={() => setActiveView('quiz')}
            />
          )}

          {activeView === 'quiz' && (
            <QuizArenaView
              quizStats={quizStats}
              onCompleteQuiz={handleCompleteQuiz}
              onAskInChat={(prompt) => handleSendMessage(prompt, 'all')}
            />
          )}

          {activeView === 'finder' && (
            <GameFinderView
              onSendRecommendationPrompt={(prompt) =>
                handleSendMessage(prompt, 'recommendations')
              }
            />
          )}

          {activeView === 'setup' && (
            <SetupLabView
              onSendSetupPrompt={(prompt) => handleSendMessage(prompt, 'setup')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
