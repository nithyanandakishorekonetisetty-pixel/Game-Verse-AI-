import { useMemo, useState } from "react";
import { BookOpen, Cpu, Search, Sparkles, Terminal } from "lucide-react";
import { GAMING_GLOSSARY, KNOWLEDGE_GUIDES } from "../data/gamingCatalog";
import type { KnowledgeGuide } from "../types/gaming";

interface KnowledgeCenterViewProps {
  onStartChat: (prompt: string, contextLabel?: string, mode?: "chat" | "setup_advisor") => void;
  globalSearch: string;
}

const GUIDE_SECTIONS: Array<KnowledgeGuide["section"] | "All"> = [
  "All",
  "Beginner Guides",
  "Tutorials",
  "Advanced Strategies",
  "Tips & Tricks",
  "PC Optimization",
  "Setup Recommendations",
  "Esports",
  "Game Development",
];

export function KnowledgeCenterView({ onStartChat, globalSearch }: KnowledgeCenterViewProps) {
  const [activeSection, setActiveSection] = useState<KnowledgeGuide["section"] | "All">("All");
  const [glossaryQuery, setGlossaryQuery] = useState("");

  // AI Gaming Setup Advisor state
  const [setupSystem, setSetupSystem] = useState("Desktop PC");
  const [setupTarget, setSetupTarget] = useState("1440p 144Hz+");
  const [setupPrimaryGames, setSetupPrimaryGames] = useState("Competitive FPS + Open World RPGs");
  const [setupBudgetTier, setSetupBudgetTier] = useState("Mid-range balanced");

  const searchLower = globalSearch.trim().toLowerCase();

  const filteredGuides = useMemo(() => {
    return KNOWLEDGE_GUIDES.filter((g) => {
      if (activeSection !== "All" && g.section !== activeSection) return false;
      if (searchLower) {
        const hay = `${g.title} ${g.section} ${g.summary} ${g.takeaways.join(" ")}`.toLowerCase();
        if (!hay.includes(searchLower)) return false;
      }
      return true;
    });
  }, [activeSection, searchLower]);

  const filteredGlossary = useMemo(() => {
    const q = (glossaryQuery.trim() || globalSearch.trim()).toLowerCase();
    if (!q) return GAMING_GLOSSARY;
    return GAMING_GLOSSARY.filter((item) => {
      return (
        item.term.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q)
      );
    });
  }, [glossaryQuery, globalSearch]);

  const handleLaunchSetupAdvisor = (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = `Act as my AI Gaming Setup Advisor.
- System Type: ${setupSystem}
- Target Resolution & Frame Rate: ${setupTarget}
- Primary Games: ${setupPrimaryGames}
- Budget Tier: ${setupBudgetTier}

Recommend a balanced setup (hardware specs, monitor panel type, mouse/keyboard/controller, and audio peripherals), highlight common bottlenecks to avoid, and give quick optimization tips without quoting invented live store prices.`;
    onStartChat(prompt, "AI Setup Advisor", "setup_advisor");
  };

  return (
    <div className="space-y-12 pb-12">
      {/* Header & AI Gaming Setup Advisor */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#48CAE4]/25 bg-white dark:bg-[#0D1226] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1026] dark:text-white">
              Gaming Knowledge Center
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Master fundamentals, PC frame-pacing optimization, esports comms, game development basics, and essential terminology—or launch a custom AI Setup Consultation.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#3A0CA3] dark:text-[#90E0EF]">
            <BookOpen className="w-4 h-4" />
            <span>{KNOWLEDGE_GUIDES.length} Guides · {GAMING_GLOSSARY.length} Terms</span>
          </div>
        </div>

        {/* AI Gaming Setup Advisor */}
        <form
          onSubmit={handleLaunchSetupAdvisor}
          className="rounded-xl border border-[#3A0CA3]/25 dark:border-[#48CAE4]/25 bg-slate-50 dark:bg-[#121836] p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#00B4D8]" />
            <h2 className="font-display text-lg font-bold text-[#0B1026] dark:text-white">
              AI Gaming Setup Advisor
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="space-y-1">
              <label htmlFor="setup-sys" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Platform / Rig
              </label>
              <select
                id="setup-sys"
                value={setupSystem}
                onChange={(e) => setSetupSystem(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1226] text-[#0B1026] dark:text-white"
              >
                <option value="Desktop PC">Desktop PC</option>
                <option value="Gaming Laptop">Gaming Laptop</option>
                <option value="Console Desk (PS5 / Xbox)">Console Desk (PS5 / Xbox)</option>
                <option value="Mobile Esports Kit">Mobile Esports Kit</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="setup-target" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Display Target
              </label>
              <select
                id="setup-target"
                value={setupTarget}
                onChange={(e) => setSetupTarget(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1226] text-[#0B1026] dark:text-white"
              >
                <option value="1080p 240Hz Esports">1080p 240Hz Esports</option>
                <option value="1440p 144Hz+">1440p 144Hz+ Sweet Spot</option>
                <option value="4K 120Hz Fidelity">4K 120Hz Fidelity</option>
                <option value="Portable OLED 120Hz">Portable OLED 120Hz</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="setup-games" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Primary Genres
              </label>
              <input
                id="setup-games"
                type="text"
                value={setupPrimaryGames}
                onChange={(e) => setSetupPrimaryGames(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1226] text-[#0B1026] dark:text-white"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="setup-tier" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Tier Preference
              </label>
              <select
                id="setup-tier"
                value={setupBudgetTier}
                onChange={(e) => setSetupBudgetTier(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1226] text-[#0B1026] dark:text-white"
              >
                <option value="Entry / Value-focused">Entry / Value-focused</option>
                <option value="Mid-range balanced">Mid-range balanced</option>
                <option value="Enthusiast high-refresh">Enthusiast high-refresh</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#3A0CA3] to-[#00B4D8] text-white hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Consult AI Setup Advisor</span>
            </button>
          </div>
        </form>
      </section>

      {/* Guides & Tutorials */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0F142B] border border-slate-200 dark:border-white/10">
          {GUIDE_SECTIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setActiveSection(sec)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeSection === sec
                  ? "bg-[#3A0CA3] text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#0B1026] dark:hover:text-white"
              }`}
            >
              {sec}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredGuides.map((guide) => (
            <article
              key={guide.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F142B] p-6 space-y-4"
            >
              <div className="space-y-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span>{guide.section}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{guide.readTime}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B1026] dark:text-white">
                  {guide.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {guide.summary}
                </p>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {guide.takeaways.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <span className="text-[#00B4D8] mt-0.5">◆</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onStartChat(guide.aiPrompt, guide.title)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#192042] text-[#0B1026] dark:text-[#90E0EF] hover:bg-[#00B4D8] hover:text-[#080B18] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask AI About This Guide</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Gaming Terminology Dictionary */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1226] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-5 h-5 text-[#00B4D8]" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#0B1026] dark:text-white">
                Gaming Terminology Dictionary
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Decode hardware, netcode, shooter, and game design terms quickly.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <label htmlFor="glossary-search" className="sr-only">
              Search gaming terms
            </label>
            <input
              id="glossary-search"
              type="search"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="Search terms (e.g. VRR, eDPI)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-white focus:outline-none focus:border-[#00B4D8]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGlossary.map((entry) => (
            <div
              key={entry.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#121836] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-[#0B1026] dark:text-[#90E0EF]">
                  {entry.term}
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{entry.category}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {entry.definition}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Example: {entry.example}
              </p>
              <button
                type="button"
                onClick={() =>
                  onStartChat(
                    `Explain "${entry.term}" in practical detail and how it affects real gameplay.`,
                    entry.term
                  )
                }
                className="text-xs font-semibold text-[#3A0CA3] dark:text-[#48CAE4] hover:underline cursor-pointer"
              >
                Ask AI for deeper example
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
