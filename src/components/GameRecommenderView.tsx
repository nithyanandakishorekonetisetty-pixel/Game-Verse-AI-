import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ExternalLink,
  Gamepad2,
  Heart,
  Search,
  Shuffle,
  Sparkles,
  X,
} from "lucide-react";
import { GAMES_CATALOG } from "../data/gamingCatalog";
import type { GameItem, PlatformType, PlayModeType, PricingType } from "../types/gaming";
import { buildGameComparison, filterGames, pickRandomGame } from "../utils/gamingLogic";

interface GameRecommenderViewProps {
  favoriteIds: string[];
  onToggleFavorite: (gameId: string) => void;
  onStartChat: (prompt: string, contextLabel?: string) => void;
  globalSearch: string;
}

interface AiRecommendedGame {
  title: string;
  genre: string;
  platforms: string[];
  playMode: string;
  pricing: string;
  description: string;
  keyFeatures: string[];
  whyItFits: string;
  officialUrl?: string;
}

const PLATFORMS: Array<PlatformType | "All"> = ["All", "PC", "Android", "iOS", "PlayStation", "Xbox"];

export function GameRecommenderView({
  favoriteIds,
  onToggleFavorite,
  onStartChat,
  globalSearch,
}: GameRecommenderViewProps) {
  // Catalog Filters
  const [platform, setPlatform] = useState<PlatformType | "All">("All");
  const [genreFilter, setGenreFilter] = useState<string>("All");
  const [playModeFilter, setPlayModeFilter] = useState<PlayModeType | "All">("All");
  const [pricingFilter, setPricingFilter] = useState<PricingType | "All">("All");
  const [localSearch, setLocalSearch] = useState("");
  const [randomHighlight, setRandomHighlight] = useState<GameItem | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  // AI Personalized Recommendation Form State
  const [aiGenre, setAiGenre] = useState("Action / RPG");
  const [aiPlatform, setAiPlatform] = useState<PlatformType>("PC");
  const [aiPlayMode, setAiPlayMode] = useState("Multiplayer or Co-op");
  const [aiPricing, setAiPricing] = useState("Free or Paid");
  const [aiSpecs, setAiSpecs] = useState("Mid-range GPU / 16GB RAM");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<{
    advisorSummary: string;
    recommendations: AiRecommendedGame[];
  } | null>(null);

  const genres = useMemo(() => {
    const unique = Array.from(new Set(GAMES_CATALOG.map((g) => g.genre)));
    return ["All", ...unique];
  }, []);

  const combinedSearch = localSearch.trim() || globalSearch.trim();

  const filteredGames = useMemo(
    () =>
      filterGames(GAMES_CATALOG, {
        platform,
        genre: genreFilter,
        playMode: playModeFilter,
        pricing: pricingFilter,
        search: combinedSearch,
      }),
    [platform, genreFilter, playModeFilter, pricingFilter, combinedSearch]
  );

  const handlePickRandom = () => {
    const pool = filteredGames.length > 0 ? filteredGames : GAMES_CATALOG;
    const picked = pickRandomGame(pool, randomHighlight?.id);
    if (picked) setRandomHighlight(picked);
  };

  const handleToggleCompare = (gameId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(gameId)) return prev.filter((id) => id !== gameId);
      if (prev.length >= 2) return [prev[1], gameId];
      return [...prev, gameId];
    });
  };

  const comparedGames = compareIds
    .map((id) => GAMES_CATALOG.find((g) => g.id === id))
    .filter((g): g is GameItem => Boolean(g));

  const comparisonRows =
    comparedGames.length === 2 ? buildGameComparison(comparedGames[0], comparedGames[1]) : [];

  const handleRunAiRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          genre: aiGenre,
          platform: aiPlatform,
          playMode: aiPlayMode,
          pricing: aiPricing,
          specs: aiSpecs,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to fetch AI recommendations.");
      }
      setAiResult(data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Failed to generate recommendations.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-10 pb-12">
      {/* AI Personalized Recommendation Engine */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#48CAE4]/25 bg-white dark:bg-[#0D1226] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1026] dark:text-white">
              Intelligent Game Recommender
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Tell GAMEVERSE AI your genre, platform, play mode, pricing, and device specs for tailored picks.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePickRandom}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-[#00B4D8]/50 text-[#0077B6] dark:text-[#90E0EF] hover:bg-[#00B4D8]/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
            <span>Random Game Generator</span>
          </button>
        </div>

        <form onSubmit={handleRunAiRecommend} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ai-genre" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Preferred Genre
            </label>
            <input
              id="ai-genre"
              type="text"
              value={aiGenre}
              onChange={(e) => setAiGenre(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-white focus:outline-none focus:border-[#00B4D8]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ai-platform" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Platform
            </label>
            <select
              id="ai-platform"
              value={aiPlatform}
              onChange={(e) => setAiPlatform(e.target.value as PlatformType)}
              className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-white focus:outline-none focus:border-[#00B4D8]"
            >
              <option value="PC">PC</option>
              <option value="Android">Android</option>
              <option value="iOS">iOS</option>
              <option value="PlayStation">PlayStation</option>
              <option value="Xbox">Xbox</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ai-playmode" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Mode Preference
            </label>
            <select
              id="ai-playmode"
              value={aiPlayMode}
              onChange={(e) => setAiPlayMode(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-white focus:outline-none focus:border-[#00B4D8]"
            >
              <option value="Multiplayer or Co-op">Multiplayer / Co-op</option>
              <option value="Single-player">Single-player</option>
              <option value="Competitive PvP">Competitive PvP</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ai-pricing" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Pricing
            </label>
            <select
              id="ai-pricing"
              value={aiPricing}
              onChange={(e) => setAiPricing(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-white focus:outline-none focus:border-[#00B4D8]"
            >
              <option value="Free or Paid">Free or Paid</option>
              <option value="Free-to-Play only">Free-to-Play only</option>
              <option value="Premium Paid">Premium Paid</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ai-specs" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Device Specs
            </label>
            <input
              id="ai-specs"
              type="text"
              value={aiSpecs}
              onChange={(e) => setAiSpecs(e.target.value)}
              placeholder="e.g. RTX 3060 or iPhone 14"
              className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-white focus:outline-none focus:border-[#00B4D8]"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Powered by GAMEVERSE AI · Real-time store prices are not fetched; pricing shows general model only.
            </p>
            <button
              type="submit"
              disabled={aiLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#3A0CA3] to-[#00B4D8] text-white hover:brightness-110 disabled:opacity-50 transition-all whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{aiLoading ? "Finding Matches..." : "Get AI Recommendations"}</span>
            </button>
          </div>
        </form>

        {aiError && (
          <div className="p-4 rounded-xl border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-800 dark:text-rose-200">
            {aiError}
          </div>
        )}

        {aiResult && (
          <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-white/10">
            <p className="text-sm text-[#0B1026] dark:text-[#90E0EF] font-medium">
              {aiResult.advisorSummary}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiResult.recommendations.map((rec) => (
                <div
                  key={rec.title}
                  className="p-5 rounded-xl border border-[#48CAE4]/30 bg-slate-50 dark:bg-[#121836] space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {rec.genre} · {rec.playMode} · {rec.pricing}
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0B1026] dark:text-white mt-0.5">
                        {rec.title}
                      </h3>
                    </div>
                    {rec.officialUrl && rec.officialUrl.startsWith("http") && (
                      <a
                        href={rec.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0077B6] dark:text-[#48CAE4] hover:underline whitespace-nowrap"
                      >
                        <span>Official Site</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rec.description}
                  </p>
                  <p className="text-xs text-[#3A0CA3] dark:text-[#90E0EF]">
                    Why it fits: {rec.whyItFits}
                  </p>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {rec.platforms.join(" · ")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Random Game Spotlight */}
      {randomHighlight && (
        <section
          data-testid="random-game-spotlight"
          className="rounded-2xl border border-[#7209B7]/30 dark:border-[#48CAE4]/30 bg-gradient-to-r from-indigo-50 via-slate-50 to-cyan-50 dark:from-[#240046] dark:via-[#1B1248] dark:to-[#0F1B3D] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#7209B7] dark:text-[#48CAE4]">
              Random Game Pick · {randomHighlight.genre} · {randomHighlight.pricing}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#0B1026] dark:text-white">
              {randomHighlight.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              {randomHighlight.description}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onStartChat(
                  `Tell me why ${randomHighlight.title} is worth playing and share 3 starter tips.`,
                  randomHighlight.title
                )
              }
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#00B4D8] text-[#080B18] hover:brightness-110 whitespace-nowrap cursor-pointer"
            >
              Ask AI About This
            </button>
            <button
              type="button"
              onClick={() => setRandomHighlight(null)}
              aria-label="Dismiss random pick"
              className="p-2 rounded-xl border border-slate-300 dark:border-white/15 text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* Side-by-Side Game Comparison Drawer */}
      {comparedGames.length > 0 && (
        <section
          data-testid="game-comparison-panel"
          className="rounded-2xl border border-[#48CAE4]/35 bg-white dark:bg-[#0D1226] p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="w-5 h-5 text-[#00B4D8]" />
              <h2 className="font-display text-xl font-bold text-[#0B1026] dark:text-white">
                Game Comparison ({comparedGames.length}/2 selected)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs font-semibold text-slate-500 hover:text-rose-500 cursor-pointer"
            >
              Clear Comparison
            </button>
          </div>

          {comparedGames.length === 1 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Selected <strong>{comparedGames[0].title}</strong>. Click &ldquo;Compare&rdquo; on one more game card below to view a full breakdown.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10">
                    <th className="py-2.5 pr-4 text-xs font-semibold text-slate-500 dark:text-slate-400">Attribute</th>
                    <th className="py-2.5 px-4 font-display font-bold text-[#0B1026] dark:text-[#90E0EF]">
                      {comparedGames[0].title}
                    </th>
                    <th className="py-2.5 pl-4 font-display font-bold text-[#0B1026] dark:text-[#90E0EF]">
                      {comparedGames[1].title}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {comparisonRows.map((row) => (
                    <tr key={row.label}>
                      <td className="py-2.5 pr-4 text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {row.label}
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-700 dark:text-slate-200">{row.leftValue}</td>
                      <td className="py-2.5 pl-4 text-xs text-slate-700 dark:text-slate-200">{row.rightValue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Multi-Platform Filterable Game Catalog */}
      <section className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0F142B] border border-slate-200 dark:border-white/10">
            {PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatform(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  platform === p
                    ? "bg-[#3A0CA3] text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#0B1026] dark:hover:text-white"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <label htmlFor="catalog-search" className="sr-only">
                Filter games
              </label>
              <input
                id="catalog-search"
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filter catalog..."
                className="pl-9 pr-3 py-1.5 rounded-xl text-xs border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0F142B] text-[#0B1026] dark:text-white focus:outline-none focus:border-[#00B4D8]"
              />
            </div>

            <select
              aria-label="Filter by genre"
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl text-xs border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0F142B] text-[#0B1026] dark:text-white"
            >
              {genres.map((g) => (
                <option key={g} value={g}>
                  {g === "All" ? "All Genres" : g}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by play mode"
              value={playModeFilter}
              onChange={(e) => setPlayModeFilter(e.target.value as PlayModeType | "All")}
              className="px-3 py-1.5 rounded-xl text-xs border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0F142B] text-[#0B1026] dark:text-white"
            >
              <option value="All">All Modes</option>
              <option value="Single-player">Single-player</option>
              <option value="Multiplayer">Multiplayer</option>
            </select>

            <select
              aria-label="Filter by pricing"
              value={pricingFilter}
              onChange={(e) => setPricingFilter(e.target.value as PricingType | "All")}
              className="px-3 py-1.5 rounded-xl text-xs border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0F142B] text-[#0B1026] dark:text-white"
            >
              <option value="All">Free &amp; Paid</option>
              <option value="Free">Free</option>
              <option value="Paid">Paid</option>
            </select>
          </div>
        </div>

        {filteredGames.length === 0 ? (
          <div className="p-10 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1226] text-center space-y-3">
            <p className="font-display font-bold text-lg text-[#0B1026] dark:text-white">
              No games match those filters
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Try resetting your platform or genre filter, or ask GAMEVERSE AI above for custom picks.
            </p>
            <button
              type="button"
              onClick={() => {
                setPlatform("All");
                setGenreFilter("All");
                setPlayModeFilter("All");
                setPricingFilter("All");
                setLocalSearch("");
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#3A0CA3] text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredGames.map((game) => {
              const isFav = favoriteIds.includes(game.id);
              const isComparing = compareIds.includes(game.id);
              return (
                <article
                  key={game.id}
                  data-testid="catalog-game-card"
                  className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F142B] p-5 space-y-4 hover:border-[#00B4D8]/60 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-11 h-11 rounded-xl shrink-0 flex items-center justify-center border border-white/15"
                          style={{
                            background: `linear-gradient(135deg, #240046, ${game.accentColor})`,
                          }}
                        >
                          <Gamepad2 className="w-5 h-5 text-white" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-base text-[#0B1026] dark:text-white truncate">
                            {game.title}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {game.genre} · {game.playMode} · {game.pricing}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleFavorite(game.id)}
                        aria-label={isFav ? `Remove ${game.title} from favorites` : `Save ${game.title} to favorites`}
                        className="p-2 rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#00B4D8] cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFav ? "fill-[#48CAE4] text-[#48CAE4]" : "text-slate-400"
                          }`}
                        />
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {game.description}
                    </p>

                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {game.keyFeatures.map((feat) => (
                        <li key={feat} className="flex items-center gap-1.5">
                          <span className="text-[#00B4D8]">◆</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      Platforms: {game.platforms.join(" · ")}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() =>
                        onStartChat(
                          `Share optimal settings, starter strategy, and tips for ${game.title}.`,
                          game.title
                        )
                      }
                      className="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#3A0CA3] text-white hover:bg-[#7209B7] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Ask AI
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleCompare(game.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                        isComparing
                          ? "border-[#00B4D8] bg-[#00B4D8]/15 text-[#0077B6] dark:text-[#90E0EF]"
                          : "border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:border-[#00B4D8]"
                      }`}
                    >
                      {isComparing ? "Selected" : "Compare"}
                    </button>

                    {game.officialUrl && (
                      <a
                        href={game.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit official website for ${game.title}`}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300 hover:border-[#00B4D8]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
