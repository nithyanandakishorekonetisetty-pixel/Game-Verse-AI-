import { useState } from 'react';
import { Compass, Send } from 'lucide-react';

interface GameFinderViewProps {
  onSendRecommendationPrompt: (prompt: string) => void;
}

const PLATFORMS = ['PC', 'Android', 'iOS', 'PlayStation', 'Xbox'];
const GENRES = [
  'Action & Shooter',
  'Battle Royale',
  'RPG & Open World',
  'Multiplayer Co-Op',
  'Strategy & MOBA',
  'Sports & Racing',
  'Story & Indie',
];
const PRICING = ['Both Free & Paid', 'Free-to-Play Only', 'Paid / Premium'];
const SPEC_TIERS = [
  { id: 'Low-Spec / Entry', desc: 'Integrated graphics, 4–8GB RAM, or budget phone' },
  { id: 'Mid-Range', desc: 'GTX/RTX mid-tier GPU, 16GB RAM, or modern phone' },
  { id: 'High-End / Next-Gen', desc: 'High-FPS PC rig, PS5, Xbox Series X, or flagship mobile' },
];

export function GameFinderView({ onSendRecommendationPrompt }: GameFinderViewProps) {
  const [platform, setPlatform] = useState('PC');
  const [genre, setGenre] = useState('Action & Shooter');
  const [pricing, setPricing] = useState('Both Free & Paid');
  const [specTier, setSpecTier] = useState(SPEC_TIERS[1].id);
  const [favorites, setFavorites] = useState('');

  const handleGenerate = () => {
    const favPart = favorites.trim()
      ? ` Games I already enjoy: ${favorites.trim()}.`
      : '';
    const prompt = `Recommend the top 5 games for me on ${platform} in the ${genre} genre (${pricing}). My device/hardware tier is: ${specTier}.${favPart} Please include a clean comparison table with why each game fits my setup, whether it's free or paid, and beginner tips to get started.`;
    onSendRecommendationPrompt(prompt);
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Smart Game Finder
          </h1>
          <p className="mt-1.5 text-sm text-[#BAE6FD]">
            Dial in your platform, favorite genre, budget, and hardware specs — GameVerse AI
            will build a tailored game list for you.
          </p>
        </div>

        <div className="rounded-2xl bg-[#151B3D] p-5 sm:p-7 ring-1 ring-[#38BDF8]/16 space-y-6">
          {/* Platform */}
          <div className="space-y-3">
            <span className="block font-display text-sm font-semibold text-white">
              Platform
            </span>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatform(p)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-all whitespace-nowrap ${
                    platform === p
                      ? 'bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] text-white'
                      : 'bg-[#0B112E] text-[#BAE6FD] ring-1 ring-white/10 hover:bg-[#1B234E] hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Genre */}
          <div className="space-y-3 border-t border-white/8 pt-5">
            <span className="block font-display text-sm font-semibold text-white">
              Preferred Genre
            </span>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenre(g)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-all whitespace-nowrap ${
                    genre === g
                      ? 'bg-gradient-to-r from-[#4F46E5]/40 to-[#0EA5E9]/30 text-white ring-1 ring-[#38BDF8]/55'
                      : 'bg-[#0B112E] text-[#BAE6FD] ring-1 ring-white/8 hover:bg-[#1B234E] hover:text-white'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Pricing & Specs */}
          <div className="grid grid-cols-1 gap-6 border-t border-white/8 pt-5 md:grid-cols-2">
            <div className="space-y-3">
              <span className="block font-display text-sm font-semibold text-white">
                Price Model
              </span>
              <div className="space-y-2">
                {PRICING.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPricing(opt)}
                    className={`w-full rounded-xl px-4 py-2.5 text-left text-sm font-medium transition-all ${
                      pricing === opt
                        ? 'bg-gradient-to-r from-[#4F46E5]/35 to-[#0EA5E9]/25 text-white ring-1 ring-[#38BDF8]/50'
                        : 'bg-[#0B112E] text-[#BAE6FD] ring-1 ring-white/8 hover:bg-[#1B234E]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <span className="block font-display text-sm font-semibold text-white">
                Device / Spec Tier
              </span>
              <div className="space-y-2">
                {SPEC_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSpecTier(tier.id)}
                    className={`w-full rounded-xl px-4 py-2.5 text-left transition-all ${
                      specTier === tier.id
                        ? 'bg-gradient-to-r from-[#4F46E5]/35 to-[#0EA5E9]/25 text-white ring-1 ring-[#38BDF8]/50'
                        : 'bg-[#0B112E] text-[#BAE6FD] ring-1 ring-white/8 hover:bg-[#1B234E]'
                    }`}
                  >
                    <div className="text-sm font-semibold text-white">{tier.id}</div>
                    <div className="text-xs text-[#BAE6FD]/70">{tier.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Favorite Games */}
          <div className="space-y-2 border-t border-white/8 pt-5">
            <label
              htmlFor="favorite-games-input"
              className="block font-display text-sm font-semibold text-white"
            >
              Games You Already Love (Optional)
            </label>
            <input
              id="favorite-games-input"
              type="text"
              value={favorites}
              onChange={(e) => setFavorites(e.target.value)}
              placeholder="e.g., Valorant, Elden Ring, BGMI, Hades, Rocket League..."
              className="w-full rounded-xl bg-[#080D24] px-4 py-3 text-sm text-white placeholder:text-[#BAE6FD]/45 ring-1 ring-[#38BDF8]/20 focus:ring-[#38BDF8]/60 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/8 pt-5">
            <div className="flex items-center gap-2 text-xs text-[#BAE6FD]">
              <Compass className="h-4 w-4 text-[#38BDF8]" />
              <span>
                {platform} · {genre} · {specTier}
              </span>
            </div>
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] px-6 py-3 text-sm font-semibold text-white gv-glow-primary transition-transform hover:-translate-y-0.5 whitespace-nowrap"
            >
              <span>Get Recommendations in Chat</span>
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
