import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Compass,
  Home,
  Menu,
  MessageSquare,
  Moon,
  Newspaper,
  Search,
  Sun,
  Trophy,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "./components/BrandLogo";
import { ChatInterface } from "./components/ChatInterface";
import { Footer } from "./components/Footer";
import { GameRecommenderView } from "./components/GameRecommenderView";
import { KnowledgeCenterView } from "./components/KnowledgeCenterView";
import { LandingView } from "./components/LandingView";
import { NewsView } from "./components/NewsView";
import { ProfileView } from "./components/ProfileView";
import { QuizView } from "./components/QuizView";
import type {
  ActiveView,
  ChatMessage,
  ChatSession,
  FeedbackEntry,
  UserProfile,
} from "./types/gaming";
import {
  createChatSession,
  deriveSessionTitle,
  prepareRegenerateSlice,
} from "./utils/gamingLogic";

const STORAGE_KEYS = {
  theme: "gameverse_theme",
  sessions: "gameverse_chat_sessions",
  favorites: "gameverse_favorites",
  profile: "gameverse_profile",
  feedback: "gameverse_feedback",
};

const DEFAULT_PROFILE: UserProfile = {
  handle: "CommanderNova",
  favoritePlatform: "PC",
  playstyle: "Competitive & Co-op",
  avatarIndex: 0,
  quizzesCompleted: 0,
  bestQuizAccuracy: 0,
  completedChallengeIds: [],
};

const NAV_ITEMS: Array<{ id: ActiveView; label: string; icon: typeof Home }> = [
  { id: "home", label: "Home", icon: Home },
  { id: "chat", label: "AI Chat", icon: MessageSquare },
  { id: "discover", label: "Discover", icon: Compass },
  { id: "knowledge", label: "Knowledge", icon: BookOpen },
  { id: "news", label: "News", icon: Newspaper },
  { id: "quiz", label: "Quiz", icon: Trophy },
  { id: "profile", label: "Profile", icon: User },
];

export default function App() {
  const [reducedMotion] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );

  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window === "undefined") return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") === "1") return false;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    return true;
  });

  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window === "undefined") return "dark";
    const stored = localStorage.getItem(STORAGE_KEYS.theme);
    return stored === "light" ? "light" : "dark";
  });

  const [activeView, setActiveView] = useState<ActiveView>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);

  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.sessions);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatSession[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore corrupt localStorage
    }
    return [createChatSession("session-initial", "Welcome Session")];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(
    () => sessions[0]?.id ?? "session-initial"
  );

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.favorites);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore
    }
    return ["elden-ring", "valorant"];
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.profile);
      if (raw) return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
    } catch {
      // Ignore
    }
    return DEFAULT_PROFILE;
  });

  const [feedbackList, setFeedbackList] = useState<FeedbackEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.feedback);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore
    }
    return [];
  });

  // Brief non-blocking boot animation
  useEffect(() => {
    if (!showSplash) return;
    const timer = window.setTimeout(() => setShowSplash(false), 550);
    return () => window.clearTimeout(timer);
  }, [showSplash]);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sessions, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.feedback, JSON.stringify(feedbackList));
  }, [feedbackList]);

  const navigateTo = (view: ActiveView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const streamReplyToSession = async (
    sessionId: string,
    promptText: string,
    priorHistory: Array<{ role: "user" | "assistant"; text: string }>,
    mode: ChatSession["mode"] = "chat",
    contextLabel?: string
  ) => {
    const assistantMsgId = `msg-ai-${Date.now()}`;
    const placeholderMsg: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      text: "",
      timestamp: Date.now(),
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? { ...s, messages: [...s.messages, placeholderMsg], updatedAt: Date.now() }
          : s
      )
    );
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: promptText,
          history: priorHistory,
          conversationId: sessionId,
          mode,
          contextLabel,
          stream: true,
        }),
      });

      if (!response.ok || !response.body) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || `Server error (${response.status})`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";

        for (const chunk of chunks) {
          const line = chunk.trim();
          if (!line.startsWith("data:")) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          const evt = JSON.parse(jsonStr) as {
            type: "delta" | "done" | "error";
            text?: string;
            fullText?: string;
            error?: string;
          };

          if (evt.type === "error") {
            throw new Error(evt.error || "Failed to stream AI response.");
          }
          if (evt.type === "delta" && evt.text) {
            accumulated += evt.text;
            const snapshotText = accumulated;
            setSessions((prev) =>
              prev.map((s) =>
                s.id === sessionId
                  ? {
                      ...s,
                      updatedAt: Date.now(),
                      messages: s.messages.map((m) =>
                        m.id === assistantMsgId ? { ...m, text: snapshotText } : m
                      ),
                    }
                  : s
              )
            );
          }
        }
      }

      if (!accumulated.trim()) {
        throw new Error("GAMEVERSE AI returned an empty response. Please try again.");
      }
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Unable to reach GAMEVERSE AI right now.";
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                messages: s.messages.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: errorMsg, error: true } : m
                ),
              }
            : s
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const current = sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
    const targetId = current.id;
    const priorHistory = current.messages
      .filter((m) => !m.error && m.text.trim())
      .map((m) => ({ role: m.role, text: m.text }));

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: Date.now(),
    };

    const nextTitle =
      current.messages.length === 0 ? deriveSessionTitle(trimmed) : current.title;

    setSessions((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              title: nextTitle,
              updatedAt: Date.now(),
              messages: [...s.messages, userMsg],
            }
          : s
      )
    );

    await streamReplyToSession(
      targetId,
      trimmed,
      priorHistory,
      current.mode,
      current.contextLabel
    );
  };

  const handleRegenerate = async () => {
    if (isStreaming) return;
    const current = sessions.find((s) => s.id === activeSessionId);
    if (!current) return;

    const { keptMessages, lastUserPrompt } = prepareRegenerateSlice(current.messages);
    if (!lastUserPrompt) return;

    const historyBeforeLastUser = keptMessages
      .slice(0, -1)
      .filter((m) => !m.error && m.text.trim())
      .map((m) => ({ role: m.role, text: m.text }));

    setSessions((prev) =>
      prev.map((s) => (s.id === current.id ? { ...s, messages: keptMessages } : s))
    );

    await streamReplyToSession(
      current.id,
      lastUserPrompt,
      historyBeforeLastUser,
      current.mode,
      current.contextLabel
    );
  };

  const handleNewSession = () => {
    const newId = `session-${Date.now()}`;
    const next = createChatSession(newId, "New Gaming Session");
    setSessions((prev) => [next, ...prev]);
    setActiveSessionId(newId);
    navigateTo("chat");
  };

  const handleClearSession = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId ? { ...s, messages: [], title: "New Gaming Session", updatedAt: Date.now() } : s
      )
    );
  };

  const handleDeleteSession = (sessionId: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== sessionId);
      if (remaining.length === 0) {
        const fresh = createChatSession(`session-${Date.now()}`, "New Gaming Session");
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (activeSessionId === sessionId) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleStartChatWithPrompt = (
    initialPrompt?: string,
    contextLabel?: string,
    mode: ChatSession["mode"] = "chat"
  ) => {
    if (!initialPrompt) {
      navigateTo("chat");
      return;
    }

    const newId = `session-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: "user",
      text: initialPrompt,
      timestamp: Date.now(),
    };

    const newSession: ChatSession = {
      id: newId,
      title: contextLabel ? contextLabel : deriveSessionTitle(initialPrompt),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      mode,
      contextLabel,
      messages: [userMsg],
    };

    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newId);
    navigateTo("chat");

    void streamReplyToSession(newId, initialPrompt, [], mode, contextLabel);
  };

  const handleToggleFavorite = (gameId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [...prev, gameId]
    );
  };

  const handleCompleteQuiz = (accuracyPercent: number) => {
    setProfile((prev) => ({
      ...prev,
      quizzesCompleted: prev.quizzesCompleted + 1,
      bestQuizAccuracy: Math.max(prev.bestQuizAccuracy, accuracyPercent),
    }));
  };

  const handleToggleChallenge = (challengeId: string) => {
    setProfile((prev) => ({
      ...prev,
      completedChallengeIds: prev.completedChallengeIds.includes(challengeId)
        ? prev.completedChallengeIds
        : [...prev.completedChallengeIds, challengeId],
    }));
  };

  const handleSubmitFeedback = (entry: Omit<FeedbackEntry, "id" | "createdAt">) => {
    setFeedbackList((prev) => [
      { ...entry, id: `fb-${Date.now()}`, createdAt: Date.now() },
      ...prev,
    ]);
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    if (activeView === "home" || activeView === "chat" || activeView === "quiz" || activeView === "profile") {
      navigateTo("discover");
    }
  };

  return (
    <div
      data-active-view={activeView}
      className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#F4F7FC] dark:bg-[#080B18] text-[#0B1026] dark:text-white transition-colors duration-200"
    >
      {/* Animated Loading Intro */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080B18] text-white space-y-4"
            aria-label="Loading GAMEVERSE AI"
          >
            <BrandLogo />
            <div className="w-48 h-1 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "0%" }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="w-full h-full bg-gradient-to-r from-[#3A0CA3] via-[#00B4D8] to-[#90E0EF]"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation Bar (Compact on mobile <= 15% viewport height) */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#080B18]/95">
        <div className="h-full max-w-[1440px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-8">
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo("home")}
              className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#48CAE4] shrink-0"
            >
              <BrandLogo />
            </button>
          </div>

          <form onSubmit={handleGlobalSearchSubmit} className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <label htmlFor="global-search-input" className="sr-only">
              Search games, guides, or terms
            </label>
            <input
              id="global-search-input"
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search games, guides, glossary, or news..."
              className="w-full pl-10 pr-4 py-2 rounded-xl text-xs border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0F142B] text-[#0B1026] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#00B4D8]"
            />
          </form>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="p-2 rounded-xl border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-[#00B4D8] transition-colors cursor-pointer"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-[#90E0EF]" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => handleStartChatWithPrompt()}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#3A0CA3] to-[#00B4D8] text-white hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="sm:hidden">Chat</span>
              <span className="hidden sm:inline">Start Chatting</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace with Responsive Sidebar */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-slate-200 dark:border-white/10 p-4 space-y-6">
          <nav aria-label="Primary navigation" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-[#3A0CA3] text-white"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/5 hover:text-[#0B1026] dark:hover:text-white"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#90E0EF]" : ""}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1226] space-y-2">
            <p className="font-display text-xs font-bold text-[#0B1026] dark:text-[#90E0EF]">
              Quick Profile
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 truncate">{profile.handle}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {profile.favoritePlatform} · {favoriteIds.length} Favorites
            </p>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/60"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 w-72 max-w-[82vw] h-full bg-white dark:bg-[#0D1226] border-r border-slate-200 dark:border-white/10 p-5 flex flex-col space-y-6">
              <div className="flex items-center justify-between">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav aria-label="Mobile navigation" className="space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#3A0CA3] text-white"
                          : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Active View Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {activeView === "home" && (
            <LandingView
              onStartChat={(prompt, label) => handleStartChatWithPrompt(prompt, label)}
              onNavigate={navigateTo}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              reducedMotion={reducedMotion}
            />
          )}

          {activeView === "chat" && (
            <ChatInterface
              sessions={sessions}
              activeSessionId={activeSessionId}
              onSelectSession={setActiveSessionId}
              onNewSession={handleNewSession}
              onClearSession={handleClearSession}
              onDeleteSession={handleDeleteSession}
              onSendMessage={handleSendMessage}
              onRegenerate={handleRegenerate}
              isStreaming={isStreaming}
              profile={profile}
              reducedMotion={reducedMotion}
            />
          )}

          {activeView === "discover" && (
            <GameRecommenderView
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onStartChat={(prompt, label) => handleStartChatWithPrompt(prompt, label)}
              globalSearch={globalSearch}
            />
          )}

          {activeView === "knowledge" && (
            <KnowledgeCenterView
              onStartChat={(prompt, label, mode) => handleStartChatWithPrompt(prompt, label, mode)}
              globalSearch={globalSearch}
            />
          )}

          {activeView === "news" && (
            <NewsView
              onStartChat={(prompt, label) => handleStartChatWithPrompt(prompt, label)}
              globalSearch={globalSearch}
            />
          )}

          {activeView === "quiz" && (
            <QuizView
              profile={profile}
              onCompleteQuiz={handleCompleteQuiz}
              onToggleChallenge={handleToggleChallenge}
              onStartChat={(prompt, label) => handleStartChatWithPrompt(prompt, label)}
            />
          )}

          {activeView === "profile" && (
            <ProfileView
              profile={profile}
              onUpdateProfile={setProfile}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              chatCount={sessions.length}
              feedbackList={feedbackList}
              onSubmitFeedback={handleSubmitFeedback}
              onStartChat={(prompt, label) => handleStartChatWithPrompt(prompt, label)}
              onNavigate={navigateTo}
            />
          )}
        </main>
      </div>

      <Footer
        onNavigate={navigateTo}
        onStartChat={(prompt, label) => handleStartChatWithPrompt(prompt, label)}
      />
    </div>
  );
}
