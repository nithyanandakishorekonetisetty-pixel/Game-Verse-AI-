import { useState } from "react";
import { Gamepad2, Heart, MessageSquare, Star, Trash2, User } from "lucide-react";
import { GAMES_CATALOG } from "../data/gamingCatalog";
import type { ActiveView, FeedbackEntry, PlatformType, UserProfile } from "../types/gaming";

interface ProfileViewProps {
  profile: UserProfile;
  onUpdateProfile: (next: UserProfile) => void;
  favoriteIds: string[];
  onToggleFavorite: (gameId: string) => void;
  chatCount: number;
  feedbackList: FeedbackEntry[];
  onSubmitFeedback: (entry: Omit<FeedbackEntry, "id" | "createdAt">) => void;
  onStartChat: (prompt: string, contextLabel?: string) => void;
  onNavigate: (view: ActiveView) => void;
}

export function ProfileView({
  profile,
  onUpdateProfile,
  favoriteIds,
  onToggleFavorite,
  chatCount,
  feedbackList,
  onSubmitFeedback,
  onStartChat,
  onNavigate,
}: ProfileViewProps) {
  const [handleInput, setHandleInput] = useState(profile.handle);
  const [platformInput, setPlatformInput] = useState<PlatformType>(profile.favoritePlatform);
  const [playstyleInput, setPlaystyleInput] = useState(profile.playstyle);
  const [savedBanner, setSavedBanner] = useState(false);

  // Feedback form
  const [rating, setRating] = useState(5);
  const [feedbackCat, setFeedbackCat] = useState("AI Companion Quality");
  const [comment, setComment] = useState("");
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackDone, setFeedbackDone] = useState(false);

  const favoriteGames = GAMES_CATALOG.filter((g) => favoriteIds.includes(g.id));

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = handleInput.trim() || "PlayerOne";
    onUpdateProfile({
      ...profile,
      handle: cleaned,
      favoritePlatform: platformInput,
      playstyle: playstyleInput.trim() || "All-Rounder",
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2200);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 5) {
      setFeedbackError("Please write at least 5 characters of feedback.");
      return;
    }
    setFeedbackError(null);
    onSubmitFeedback({
      rating,
      category: feedbackCat,
      comment: comment.trim(),
    });
    setComment("");
    setFeedbackDone(true);
    setTimeout(() => setFeedbackDone(false), 2500);
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Gamer Profile Header & Stats */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#48CAE4]/25 bg-white dark:bg-[#0D1226] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#3A0CA3] to-[#00B4D8] flex items-center justify-center text-white">
              <User className="w-7 h-7" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0B1026] dark:text-white">
                {profile.handle}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Primary Platform: {profile.favoritePlatform} · Style: {profile.playstyle}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto">
            <div className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131A38]">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Favorites</p>
              <p className="font-mono tabular-nums text-lg font-bold text-[#0B1026] dark:text-white">
                {favoriteGames.length}
              </p>
            </div>
            <div className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131A38]">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Quizzes</p>
              <p className="font-mono tabular-nums text-lg font-bold text-[#00B4D8]">
                {profile.quizzesCompleted}
              </p>
            </div>
            <div className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131A38]">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Best Quiz</p>
              <p className="font-mono tabular-nums text-lg font-bold text-[#7209B7] dark:text-[#90E0EF]">
                {profile.bestQuizAccuracy}%
              </p>
            </div>
            <div className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131A38]">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Chat Threads</p>
              <p className="font-mono tabular-nums text-lg font-bold text-[#0B1026] dark:text-white">
                {chatCount}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-white/10">
          <div className="space-y-1">
            <label htmlFor="profile-handle" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Gamer Handle
            </label>
            <input
              id="profile-handle"
              type="text"
              value={handleInput}
              onChange={(e) => setHandleInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="profile-platform" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Primary Platform
            </label>
            <select
              id="profile-platform"
              value={platformInput}
              onChange={(e) => setPlatformInput(e.target.value as PlatformType)}
              className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-white"
            >
              <option value="PC">PC</option>
              <option value="PlayStation">PlayStation</option>
              <option value="Xbox">Xbox</option>
              <option value="Android">Android</option>
              <option value="iOS">iOS</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="profile-style" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Playstyle Focus
            </label>
            <input
              id="profile-style"
              type="text"
              value={playstyleInput}
              onChange={(e) => setPlaystyleInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-white"
            />
          </div>

          <div className="sm:col-span-3 flex items-center justify-between gap-3">
            {savedBanner ? (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Profile preferences saved locally.
              </span>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Saved directly in your browser storage.
              </span>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#3A0CA3] text-white hover:bg-[#7209B7] transition-colors cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Favorite Games List */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1226] p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#48CAE4]" />
            <h2 className="font-display text-xl font-bold text-[#0B1026] dark:text-white">
              Favorite Games
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("discover")}
            className="text-xs font-semibold text-[#3A0CA3] dark:text-[#48CAE4] hover:underline cursor-pointer"
          >
            Browse Catalog
          </button>
        </div>

        {favoriteGames.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-white/15 text-center space-y-2">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              You haven&apos;t saved any favorite games yet.
            </p>
            <button
              type="button"
              onClick={() => onNavigate("discover")}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#3A0CA3] text-white cursor-pointer"
            >
              Explore Games
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {favoriteGames.map((game) => (
              <div
                key={game.id}
                className="flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131A38]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#240046] flex items-center justify-center shrink-0">
                    <Gamepad2 className="w-5 h-5 text-[#48CAE4]" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-[#0B1026] dark:text-white truncate">
                      {game.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {game.genre} · {game.platforms.join(", ")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onStartChat(`Give me advanced strategies for ${game.title}.`, game.title)
                    }
                    aria-label={`Ask AI about ${game.title}`}
                    className="p-2 rounded-lg bg-[#3A0CA3] text-white hover:bg-[#7209B7] cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(game.id)}
                    aria-label={`Remove ${game.title} from favorites`}
                    className="p-2 rounded-lg border border-slate-200 dark:border-white/15 text-slate-500 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Feedback and Rating System */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1226] p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0B1026] dark:text-white">
            Feedback &amp; Platform Rating
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Rate your experience with GAMEVERSE AI and log suggestions.
          </p>
        </div>

        <form onSubmit={handleFeedbackSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1" role="group" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} out of 5 stars`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating
                        ? "fill-[#48CAE4] text-[#48CAE4]"
                        : "text-slate-300 dark:text-slate-600"
                    }`}
                  />
                </button>
              ))}
            </div>

            <select
              aria-label="Feedback category"
              value={feedbackCat}
              onChange={(e) => setFeedbackCat(e.target.value)}
              className="px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-white"
            >
              <option value="AI Companion Quality">AI Companion Quality</option>
              <option value="Game Recommendations">Game Recommendations</option>
              <option value="3D Visuals & UI">3D Visuals &amp; UI</option>
              <option value="Quiz & Knowledge">Quiz &amp; Knowledge</option>
            </select>
          </div>

          <div>
            <label htmlFor="feedback-comment" className="sr-only">
              Feedback comments
            </label>
            <textarea
              id="feedback-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what worked well or features you'd like expanded..."
              className="w-full p-3 rounded-xl text-sm border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-white focus:outline-none focus:border-[#00B4D8]"
            />
          </div>

          {feedbackError && <p className="text-xs text-rose-500">{feedbackError}</p>}
          {feedbackDone && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              Thank you! Your rating has been recorded locally.
            </p>
          )}

          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#3A0CA3] text-white hover:bg-[#7209B7] transition-colors cursor-pointer"
          >
            Submit Feedback
          </button>
        </form>

        {feedbackList.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-white/10">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Recent Submissions ({feedbackList.length})
            </h3>
            {feedbackList.slice(0, 3).map((fb) => (
              <div
                key={fb.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-[#131A38] text-xs space-y-1"
              >
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#0B1026] dark:text-white">{fb.category}</span>
                  <span className="font-mono">{fb.rating}/5 ★</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300">{fb.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
