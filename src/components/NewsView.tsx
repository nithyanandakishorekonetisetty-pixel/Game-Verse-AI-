import { useMemo, useState } from "react";
import { Info, Newspaper, Sparkles } from "lucide-react";
import { SAMPLE_NEWS_ARTICLES } from "../data/gamingCatalog";
import type { NewsArticle } from "../types/gaming";

interface NewsViewProps {
  onStartChat: (prompt: string, contextLabel?: string) => void;
  globalSearch: string;
}

const NEWS_CATEGORIES: Array<NewsArticle["category"] | "All"> = [
  "All",
  "Announcements",
  "New Releases",
  "Industry Updates",
  "Esports",
  "Updates & Patches",
  "Gaming Tech",
];

export function NewsView({ onStartChat, globalSearch }: NewsViewProps) {
  const [category, setCategory] = useState<NewsArticle["category"] | "All">("All");
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return SAMPLE_NEWS_ARTICLES.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (q) {
        const hay = `${item.title} ${item.summary} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, globalSearch]);

  return (
    <div className="space-y-8 pb-12">
      <header className="rounded-2xl border border-slate-200 dark:border-[#48CAE4]/25 bg-white dark:bg-[#0D1226] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1026] dark:text-white">
              Gaming News &amp; Briefings
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Curated sample briefings spanning hardware tech, esports formats, patch balance design, and release trends.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Newspaper className="w-4 h-4 text-[#00B4D8]" />
            <span>Sample Editorial Feed</span>
          </div>
        </div>

        {/* Transparent non-live data disclosure */}
        <div className="flex items-start gap-3 p-3.5 rounded-xl border border-[#00B4D8]/35 bg-[#00B4D8]/10 text-xs text-[#0B1026] dark:text-[#90E0EF]">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#00B4D8]" />
          <p>
            <strong>Sample Briefing Archive:</strong> No external live news wire is connected in this workspace. The articles below are clearly labelled sample briefings so nothing is fabricated as breaking real-time news.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {NEWS_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                category === cat
                  ? "bg-[#3A0CA3] text-white"
                  : "bg-slate-100 dark:bg-[#131A38] text-slate-600 dark:text-slate-300 hover:text-[#0B1026] dark:hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((article) => {
          const hasImage = Boolean(article.image && !imgErrors[article.id]);
          return (
            <article
              key={article.id}
              className="flex flex-col justify-between rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F142B]"
            >
              <div>
                <div className="relative h-44 w-full bg-[#080B18] overflow-hidden">
                  {hasImage ? (
                    <img
                      src={article.image}
                      alt={article.title}
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((prev) => ({ ...prev, [article.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#240046] via-[#3A0CA3] to-[#00B4D8]">
                      <Newspaper className="w-9 h-9 text-white/85" />
                    </div>
                  )}
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    <span>{article.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{article.publishedLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{article.readTime}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#0B1026] dark:text-white leading-snug">
                    {article.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {article.summary}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-white/5">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{article.sourceNote}</span>
                <button
                  type="button"
                  onClick={() => onStartChat(article.aiPrompt, article.title)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#3A0CA3] text-white hover:bg-[#7209B7] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Discuss with AI</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
