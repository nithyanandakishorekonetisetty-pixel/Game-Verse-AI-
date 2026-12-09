import { useState } from 'react';
import { Cpu, Gauge, Headphones, Monitor, Send } from 'lucide-react';

interface SetupLabViewProps {
  onSendSetupPrompt: (prompt: string) => void;
}

const BUDGETS = ['$700 Budget', '$1,100 Sweet Spot', '$1,600 Enthusiast', '$2,500+ Ultra'];
const RESOLUTIONS = ['1080p Competitive', '1440p Crisp & Fast', '4K Ultra Visuals'];
const TARGET_FPS = ['60+ FPS', '144+ FPS', '240+ FPS'];

const PERIPHERAL_GUIDES = [
  {
    title: 'Gaming Mouse & Keyboard',
    desc: 'Lightweight esports mice, mechanical switches & polling rates',
    icon: Cpu,
    prompt:
      'Recommend the best gaming mouse and mechanical keyboard options across budget, mid-range, and pro tiers, explaining DPI, sensor quality, switch types, and polling rate.',
  },
  {
    title: 'Monitors & Refresh Rate',
    desc: '144Hz vs 240Hz, IPS vs OLED, response time & G-Sync/FreeSync',
    icon: Monitor,
    prompt:
      'Help me pick the right gaming monitor. Explain refresh rate (144Hz vs 240Hz), response time, panel types (IPS vs VA vs OLED), and what pairs best with my FPS target.',
  },
  {
    title: 'Headsets & Controllers',
    desc: 'Spatial audio for footsteps, low-latency wireless & hall-effect sticks',
    icon: Headphones,
    prompt:
      'Recommend top gaming headsets for directional footstep audio and reliable controllers for PC/console, across budget and premium tiers.',
  },
  {
    title: 'FPS, Ping & Graphics Tuning',
    desc: 'Maximize frame rates, cut input lag & stabilize network ping',
    icon: Gauge,
    prompt:
      'Give me a complete, practical guide to optimizing gaming performance: boosting FPS, picking smart graphics settings, reducing input lag, and lowering network ping without sketchy software.',
  },
];

export function SetupLabView({ onSendSetupPrompt }: SetupLabViewProps) {
  const [budget, setBudget] = useState(BUDGETS[1]);
  const [resolution, setResolution] = useState(RESOLUTIONS[1]);
  const [targetFps, setTargetFps] = useState(TARGET_FPS[1]);
  const [gamesFocus, setGamesFocus] = useState('');

  const handleBuildPc = () => {
    const gamesClause = gamesFocus.trim()
      ? ` Main games I play: ${gamesFocus.trim()}.`
      : '';
    const prompt = `Build me a balanced gaming PC configuration for a ${budget} budget targeting ${resolution} at ${targetFps}.${gamesClause} Please provide a structured component table (CPU, GPU, Motherboard, RAM, SSD, PSU, Case, Cooling), explain why the parts pair well without bottlenecks, and include quick BIOS/Windows optimization tips.`;
    onSendSetupPrompt(prompt);
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Gaming Setup & PC Lab
          </h1>
          <p className="mt-1.5 text-sm text-[#BAE6FD]">
            Configure a custom gaming PC part list or launch an instant gear and FPS
            optimization guide with GameVerse AI.
          </p>
        </div>

        {/* PC Build Configurator */}
        <div className="rounded-2xl bg-[#151B3D] p-5 sm:p-7 ring-1 ring-[#38BDF8]/16 space-y-6">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Custom Gaming PC Builder
            </h2>
            <p className="mt-1 text-xs text-[#BAE6FD]/80">
              Select your target tier and GameVerse AI will assemble a balanced parts table.
            </p>
          </div>

          <div className="space-y-3">
            <span className="block font-display text-sm font-semibold text-white">
              Target Budget
            </span>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {BUDGETS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBudget(b)}
                  className={`rounded-xl px-3 py-2.5 font-mono text-xs font-semibold tabular-nums transition-all ${
                    budget === b
                      ? 'bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] text-white'
                      : 'bg-[#0B112E] text-[#BAE6FD] ring-1 ring-white/10 hover:bg-[#1B234E]'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-white/8 pt-5 md:grid-cols-2">
            <div className="space-y-3">
              <span className="block font-display text-sm font-semibold text-white">
                Target Resolution
              </span>
              <div className="space-y-2">
                {RESOLUTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setResolution(r)}
                    className={`w-full rounded-xl px-4 py-2.5 text-left text-sm font-medium transition-all ${
                      resolution === r
                        ? 'bg-gradient-to-r from-[#4F46E5]/35 to-[#0EA5E9]/25 text-white ring-1 ring-[#38BDF8]/50'
                        : 'bg-[#0B112E] text-[#BAE6FD] ring-1 ring-white/8 hover:bg-[#1B234E]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <span className="block font-display text-sm font-semibold text-white">
                Target Frame Rate
              </span>
              <div className="space-y-2">
                {TARGET_FPS.map((fps) => (
                  <button
                    key={fps}
                    type="button"
                    onClick={() => setTargetFps(fps)}
                    className={`w-full rounded-xl px-4 py-2.5 text-left font-mono text-sm font-medium tabular-nums transition-all ${
                      targetFps === fps
                        ? 'bg-gradient-to-r from-[#4F46E5]/35 to-[#0EA5E9]/25 text-white ring-1 ring-[#38BDF8]/50'
                        : 'bg-[#0B112E] text-[#BAE6FD] ring-1 ring-white/8 hover:bg-[#1B234E]'
                    }`}
                  >
                    {fps}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-white/8 pt-5">
            <label
              htmlFor="pc-games-input"
              className="block font-display text-sm font-semibold text-white"
            >
              Primary Games You Want to Run (Optional)
            </label>
            <input
              id="pc-games-input"
              type="text"
              value={gamesFocus}
              onChange={(e) => setGamesFocus(e.target.value)}
              placeholder="e.g., CS2, Cyberpunk 2077, Fortnite, Apex Legends, GTA..."
              className="w-full rounded-xl bg-[#080D24] px-4 py-3 text-sm text-white placeholder:text-[#BAE6FD]/45 ring-1 ring-[#38BDF8]/20 focus:ring-[#38BDF8]/60 focus:outline-none"
            />
          </div>

          <div className="flex justify-end border-t border-white/8 pt-5">
            <button
              type="button"
              onClick={handleBuildPc}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] px-6 py-3 text-sm font-semibold text-white gv-glow-primary transition-transform hover:-translate-y-0.5 whitespace-nowrap"
            >
              <span>Generate PC Build Plan</span>
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Peripherals & Optimization Guides */}
        <section className="space-y-3" aria-label="Peripherals and optimization topics">
          <h2 className="font-display text-base font-semibold text-white px-1">
            Peripherals & Performance Guides
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PERIPHERAL_GUIDES.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onSendSetupPrompt(item.prompt)}
                  className="group flex items-start gap-4 rounded-2xl bg-[#151B3D] p-4 sm:p-5 text-left ring-1 ring-[#38BDF8]/14 hover:bg-[#1B234E] hover:ring-[#38BDF8]/45 transition-all duration-150"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5]/35 to-[#0EA5E9]/25 text-[#38BDF8] ring-1 ring-[#38BDF8]/30">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-white group-hover:text-[#BAE6FD]">
                      {item.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#BAE6FD]/75">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
