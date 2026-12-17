import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Cpu,
  Gamepad2,
  Globe,
  Heart,
  MessageSquare,
  Pause,
  Play,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Users,
  Gauge,
} from "lucide-react";
import {
  GAMING_CATEGORIES,
  GAMES_CATALOG,
  HERO_BACKDROP_IMAGE,
  POPULAR_TOPICS,
} from "../data/gamingCatalog";
import type { ActiveView, CategoryItem, GameItem } from "../types/gaming";
import { HeroScene3D } from "./HeroScene3D";

interface LandingViewProps {
  onStartChat: (initialPrompt?: string, contextLabel?: string) => void;
  onNavigate: (view: ActiveView) => void;
  favoriteIds: string[];
  onToggleFavorite: (gameId: string) => void;
  reducedMotion: boolean;
}

function CategoryEmblem({ emblem }: { emblem: CategoryItem["emblem"] }) {
  const cls = "w-7 h-7 text-[#90E0EF]";
  switch (emblem) {
    case "sword":
      return <Swords className={cls} />;
    case "compass":
      return <Compass className={cls} />;
    case "gauge":
      return <Gauge className={cls} />;
    case "target":
      return <Target className={cls} />;
    case "skull":
      return <Skull className={cls} />;
    case "trophy":
      return <Trophy className={cls} />;
    case "cpu":
      return <Cpu className={cls} />;
    case "users":
      return <Users className={cls} />;
    case "chess":
      return <Shield className={cls} />;
    default:
      return <Globe className={cls} />;
  }
}

export function LandingView({
  onStartChat,
  onNavigate,
  favoriteIds,
  onToggleFavorite,
  reducedMotion,
}: LandingViewProps) {
  const [motionPaused, setMotionPaused] = useState(reducedMotion);
  const [sceneFocus, setSceneFocus] = useState<"controller" | "companion">("controller");
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const featuredGames: GameItem[] = GAMES_CATALOG.filter((g) => g.featured);

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Command Room */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-[#48CAE4]/20 bg-white dark:bg-[#0D1226]">
        <div
          className="absolute inset-0 opacity-15 dark:opacity-30 pointer-events-none bg-cover bg-center"
          style={{ backgroundImage: `url(${HERO_BACKDROP_IMAGE})` }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-white/95 via-white/90 to-[#EBF4FF]/90 dark:from-[#080B18]/92 dark:via-[#240046]/55 dark:to-[#080B18]/95 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8 p-6 sm:p-10 lg:p-12">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <p className="text-sm font-medium tracking-wide text-[#3A0CA3] dark:text-[#48CAE4]">
              Your Ultimate AI Gaming Companion
            </p>
            <h1
              className="font-display font-bold tracking-tight text-[#0B1026] dark:text-white leading-[1.06]"
              style={{ fontSize: "clamp(2.25rem, 4vw, 3.65rem)", textWrap: "balance" }}
            >
              ENTER THE WORLD OF GAMING.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Discover standout titles across PC, console, and mobile, sharpen competitive mechanics, tune your hardware setup, and quiz your gaming mastery with an intelligent Gemini-powered companion.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartChat()}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-[#3A0CA3] via-[#7209B7] to-[#00B4D8] hover:brightness-110 transition-all shadow-lg shadow-[#3A0CA3]/25 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#48CAE4]"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Start Chatting</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("discover")}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold border border-slate-300 dark:border-[#48CAE4]/35 bg-white/80 dark:bg-[#121936] text-[#0B1026] dark:text-white hover:border-[#00B4D8] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#48CAE4]"
              >
                <Gamepad2 className="w-4 h-4 text-[#00B4D8] dark:text-[#48CAE4]" />
                <span>Explore Games</span>
              </button>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
              <span>15+ Gaming Domains</span>
              <span aria-hidden="true">·</span>
              <span>5 Platforms Covered</span>
              <span aria-hidden="true">·</span>
              <span>Strategy, Hardware &amp; Esports</span>
            </div>
          </motion.div>

          {/* 3D Interactive Stage */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative h-[320px] sm:h-[380px] lg:h-full lg:min-h-[410px] rounded-2xl overflow-hidden border border-slate-200 dark:border-[#48CAE4]/25 bg-[#080B18]">
              <HeroScene3D motionPaused={motionPaused} accentMode={sceneFocus} />

              {/* Solid rgba control bar (no backdrop-filter over WebGL) */}
              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#080B18]/90 border border-white/15">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSceneFocus("controller")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      sceneFocus === "controller"
                        ? "bg-[#00B4D8] text-[#080B18]"
                        : "text-slate-300 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    3D Controller
                  </button>
                  <button
                    type="button"
                    onClick={() => setSceneFocus("companion")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      sceneFocus === "companion"
                        ? "bg-[#7209B7] text-white"
                        : "text-slate-300 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    AI Companion
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setMotionPaused((p) => !p)}
                  aria-label={motionPaused ? "Resume 3D animation" : "Pause 3D animation"}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {motionPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  <span>{motionPaused ? "Resume 3D" : "Pause 3D"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Gaming Topics */}
      <section aria-labelledby="popular-topics-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="popular-topics-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#0B1026] dark:text-white">
              Popular Gaming Topics
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Jump directly into focused strategy, hardware, and mechanics conversations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("knowledge")}
            className="text-sm font-semibold text-[#3A0CA3] dark:text-[#48CAE4] hover:underline whitespace-nowrap cursor-pointer"
          >
            Open Knowledge Center
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {POPULAR_TOPICS.map((topic) => (
            <button
              key={topic.label}
              type="button"
              onClick={() => onStartChat(topic.prompt, topic.label)}
              className="group text-left p-5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F142B] hover:border-[#00B4D8] dark:hover:border-[#48CAE4]/60 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#48CAE4]"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display font-semibold text-base text-[#0B1026] dark:text-white group-hover:text-[#3A0CA3] dark:group-hover:text-[#90E0EF] transition-colors">
                  {topic.label}
                </h3>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#00B4D8] group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                {topic.prompt}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Gaming Categories Dashboard */}
      <section aria-labelledby="categories-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="categories-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#0B1026] dark:text-white">
              Gaming Categories
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Select any genre to launch GAMEVERSE AI with tailored mechanics advice and curated titles.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {GAMING_CATEGORIES.map((cat) => {
            const hasImage = Boolean(cat.image && !imgErrors[cat.id]);
            return (
              <div
                key={cat.id}
                className="group flex flex-col rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F142B] hover:border-[#00B4D8] dark:hover:border-[#48CAE4]/60 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="relative h-32 w-full overflow-hidden bg-[#080B18]">
                  {hasImage ? (
                    <img
                      src={cat.image}
                      alt={cat.title}
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((prev) => ({ ...prev, [cat.id]: true }))}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center relative"
                      style={{
                        background: `linear-gradient(135deg, ${cat.accentFrom}, ${cat.accentTo})`,
                      }}
                    >
                      <div className="p-3 rounded-xl bg-[#080B18]/45 border border-white/20">
                        <CategoryEmblem emblem={cat.emblem} />
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080B18]/75 via-transparent to-transparent pointer-events-none" />
                </div>

                <div className="flex-1 flex flex-col justify-between p-4 space-y-3">
                  <div>
                    <h3 className="font-display font-semibold text-base text-[#0B1026] dark:text-white">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartChat(cat.prompt, cat.title)}
                    aria-label={`Explore ${cat.title}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#192042] text-[#0B1026] dark:text-[#90E0EF] hover:bg-[#00B4D8] hover:text-[#080B18] dark:hover:bg-[#00B4D8] dark:hover:text-[#080B18] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Games Showcase */}
      <section aria-labelledby="featured-games-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="featured-games-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#0B1026] dark:text-white">
              Featured Games
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Standout cross-genre experiences selected for strategy depth, feel, and replay value.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("discover")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3A0CA3] dark:text-[#48CAE4] hover:underline whitespace-nowrap cursor-pointer"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {featuredGames.map((game) => {
            const isFav = favoriteIds.includes(game.id);
            const hasImage = Boolean(game.image && !imgErrors[game.id]);
            return (
              <article
                key={game.id}
                className="flex flex-col rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F142B]"
              >
                <div className="relative h-40 w-full bg-[#080B18] overflow-hidden">
                  {hasImage ? (
                    <img
                      src={game.image}
                      alt={game.title}
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((prev) => ({ ...prev, [game.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#240046] to-[#00B4D8]/60">
                      <Gamepad2 className="w-10 h-10 text-[#90E0EF]" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(game.id)}
                    aria-label={isFav ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
                    className="absolute top-3 right-3 p-2 rounded-lg bg-[#080B18]/80 text-white hover:bg-[#00B4D8] hover:text-[#080B18] transition-colors cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? "fill-[#48CAE4] text-[#48CAE4]" : ""}`} />
                  </button>
                </div>

                <div className="flex-1 flex flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span>{game.genre}</span>
                      <span aria-hidden="true">·</span>
                      <span>{game.pricing}</span>
                      <span aria-hidden="true">·</span>
                      <span>{game.platforms.join(", ")}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#0B1026] dark:text-white">
                      {game.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {game.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onStartChat(
                          `Give me beginner tips, optimal settings, and what makes ${game.title} stand out.`,
                          game.title
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#3A0CA3] text-white hover:bg-[#7209B7] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask AI Tips</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate("discover")}
                      className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-white/15 text-[#0B1026] dark:text-slate-200 hover:border-[#00B4D8] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
