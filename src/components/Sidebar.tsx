import {
  Compass,
  Cpu,
  Gamepad2,
  MessageSquare,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { AppView, CompanionMode, QuizBestRecord } from '../types';
import { BRAND_TAGLINE, COMPANION_MODES } from '../constants';

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  activeMode: CompanionMode;
  onSelectMode: (mode: CompanionMode) => void;
  onQuickPrompt: (prompt: string, mode: CompanionMode) => void;
  onClearChat: () => void;
  messageCount: number;
  quizStats: QuizBestRecord;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const MODE_ICONS: Record<CompanionMode, typeof Gamepad2> = {
  all: Gamepad2,
  recommendations: Compass,
  strategy: Swords,
  esports: Trophy,
  setup: Cpu,
};

export function Sidebar({
  activeView,
  onSelectView,
  activeMode,
  onSelectMode,
  onQuickPrompt,
  onClearChat,
  messageCount,
  quizStats,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const currentModeDef =
    COMPANION_MODES.find((m) => m.id === activeMode) ?? COMPANION_MODES[0];

  const handleModeClick = (mode: CompanionMode) => {
    onSelectMode(mode);
    onSelectView('chat');
    onCloseMobile();
  };

  const handlePromptClick = (prompt: string) => {
    onQuickPrompt(prompt, activeMode);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B112E] border-r border-[#38BDF8]/12">
      {/* Mobile Drawer Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/8 lg:hidden">
        <span className="font-display text-base font-bold text-white">
          Companion Hub
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-[#BAE6FD] hover:bg-white/8 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
        {/* Mobile View Switcher */}
        <div className="lg:hidden space-y-1.5">
          <p className="px-2 text-xs font-medium text-[#BAE6FD]/70">Workspaces</p>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'chat', label: 'Chat', icon: MessageSquare },
                { id: 'quiz', label: 'Quiz Arena', icon: Sparkles },
                { id: 'finder', label: 'Game Finder', icon: Compass },
                { id: 'setup', label: 'Setup Lab', icon: Cpu },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectView(id);
                  onCloseMobile();
                }}
                className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all whitespace-nowrap ${
                  activeView === id
                    ? 'bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] text-white'
                    : 'bg-[#151B3D] text-[#BAE6FD] hover:bg-[#1B234E] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Companion Focus Modes */}
        <div>
          <p className="px-2 pb-2.5 text-xs font-semibold text-[#BAE6FD]/75">
            Companion Focus
          </p>
          <nav className="space-y-1" aria-label="Companion Focus Modes">
            {COMPANION_MODES.map((mode) => {
              const Icon = MODE_ICONS[mode.id];
              const isSelected = activeView === 'chat' && activeMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => handleModeClick(mode.id)}
                  className={`group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-150 ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#4F46E5]/30 to-[#0EA5E9]/20 text-white ring-1 ring-[#38BDF8]/35'
                      : 'text-[#BAE6FD]/85 hover:bg-[#151B3D] hover:text-white'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#4F46E5] to-[#0EA5E9] text-white'
                        : 'bg-[#151B3D] text-[#38BDF8] group-hover:bg-[#1E2759]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold leading-tight">
                      {mode.title}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-xs text-[#BAE6FD]/65">
                      {mode.shortDesc}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Contextual Quick Prompts */}
        <div className="border-t border-white/8 pt-5">
          <p className="px-2 pb-2.5 text-xs font-semibold text-[#BAE6FD]/75">
            Quick Starters
          </p>
          <div className="space-y-2">
            {currentModeDef.quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handlePromptClick(prompt)}
                className="w-full rounded-xl bg-[#151B3D]/80 px-3.5 py-2.5 text-left text-xs leading-relaxed text-[#BAE6FD] ring-1 ring-white/6 hover:bg-[#1B234E] hover:text-white hover:ring-[#38BDF8]/30 transition-all duration-150"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Player Quiz Stats (Real local progress only) */}
        {quizStats.quizzesCompleted > 0 && (
          <div className="border-t border-white/8 pt-5">
            <p className="px-2 pb-2 text-xs font-semibold text-[#BAE6FD]/75">
              Your Quiz Record
            </p>
            <div className="grid grid-cols-2 gap-2 px-1">
              <div className="rounded-xl bg-[#151B3D] px-3 py-2.5 ring-1 ring-white/6">
                <div className="text-[11px] text-[#BAE6FD]/70">Best Score</div>
                <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-white">
                  {quizStats.bestScore}/{quizStats.totalQuestions}
                </div>
              </div>
              <div className="rounded-xl bg-[#151B3D] px-3 py-2.5 ring-1 ring-white/6">
                <div className="text-[11px] text-[#BAE6FD]/70">Best Streak</div>
                <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[#38BDF8]">
                  {quizStats.bestStreak}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls & Brand Tagline */}
      <div className="border-t border-white/8 p-4 space-y-3">
        {messageCount > 0 && (
          <button
            type="button"
            onClick={() => {
              onClearChat();
              onCloseMobile();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#151B3D] px-4 py-2.5 text-xs font-semibold text-[#BAE6FD] ring-1 ring-white/10 hover:bg-[#1E2759] hover:text-white transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Conversation</span>
          </button>
        )}
        <p className="text-center font-display text-[11px] font-semibold tracking-[0.14em] text-[#38BDF8]/85">
          {BRAND_TAGLINE}
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-[272px] lg:shrink-0 h-full">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="GameVerse AI navigation"
        >
          <div
            className="fixed inset-0 bg-[#040714]/80 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-[290px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
