import { useState } from "react";
import { Github, Globe, Mail, Share2, X } from "lucide-react";
import type { ActiveView } from "../types/gaming";
import { BrandLogo } from "./BrandLogo";

interface FooterProps {
  onNavigate: (view: ActiveView) => void;
  onStartChat: (prompt?: string, contextLabel?: string) => void;
}

type LegalModalTopic = "about" | "contact" | "privacy" | "terms" | null;

const MODAL_COPY: Record<Exclude<LegalModalTopic, null>, { title: string; body: string[] }> = {
  about: {
    title: "About GAMEVERSE AI",
    body: [
      "GAMEVERSE AI is a unified gaming intelligence platform combining a Gemini-powered AI Gaming Companion, interactive 3D hardware showcase, multi-platform game recommender, knowledge center, and skill-testing quiz.",
      "Built for PC, console, and mobile players, every recommendation and guide prioritizes practical mechanics, honest hardware expectations, and clear strategy.",
    ],
  },
  contact: {
    title: "Contact & Support",
    body: [
      "Have a feature suggestion or feedback on recommendations? Use the Feedback & Platform Rating form inside your Profile tab, or start a conversation directly with GAMEVERSE AI.",
      "Community inquiries: support@gameverse-ai.example",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    body: [
      "Your chat history, saved favorite games, quiz scores, and profile preferences are stored locally in your browser's localStorage.",
      "Messages sent to the AI assistant are processed securely through the server endpoint to generate responses without exposing API keys in client code.",
    ],
  },
  terms: {
    title: "Terms & Conditions",
    body: [
      "GAMEVERSE AI provides informational gaming guidance, strategy breakdowns, and curated game discovery.",
      "Because live store pricing, patch numbers, and server statuses change continuously, real-time figures are never fabricated and should be confirmed on official game storefronts.",
    ],
  },
};

export function Footer({ onNavigate, onStartChat }: FooterProps) {
  const [modalTopic, setModalTopic] = useState<LegalModalTopic>(null);

  return (
    <footer className="mt-12 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#090D1D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-xs font-semibold text-[#3A0CA3] dark:text-[#48CAE4]">
              LEVEL UP YOUR GAMING EXPERIENCE WITH THE POWER OF AI.
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              GAMEVERSE AI – YOUR WORLD. YOUR GAME. YOUR AI.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#0B1026] dark:text-white">
              Gaming Categories
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => onStartChat("Recommend top Action and Adventure games for me.", "Action & Adventure")}
                  className="hover:text-[#00B4D8] cursor-pointer"
                >
                  Action &amp; Adventure
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onStartChat("Teach me winning Battle Royale & Shooter strategies.", "Battle Royale & Shooters")}
                  className="hover:text-[#00B4D8] cursor-pointer"
                >
                  Battle Royale &amp; Shooters
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onStartChat("Suggest top Racing and Sports games.", "Racing & Sports")}
                  className="hover:text-[#00B4D8] cursor-pointer"
                >
                  Racing &amp; Sports
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onStartChat("Recommend immersive RPG and Open World games.", "RPG & Open World")}
                  className="hover:text-[#00B4D8] cursor-pointer"
                >
                  RPG &amp; Open World
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#0B1026] dark:text-white">
              Platform Features
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <button type="button" onClick={() => onNavigate("chat")} className="hover:text-[#00B4D8] cursor-pointer">
                  AI Gaming Chatbot
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("discover")} className="hover:text-[#00B4D8] cursor-pointer">
                  Game Recommender &amp; Compare
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("knowledge")} className="hover:text-[#00B4D8] cursor-pointer">
                  Knowledge Center &amp; Setup Advisor
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate("quiz")} className="hover:text-[#00B4D8] cursor-pointer">
                  Gaming Quiz &amp; Daily Challenge
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#0B1026] dark:text-white">
              Company &amp; Legal
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <button type="button" onClick={() => setModalTopic("about")} className="hover:text-[#00B4D8] cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setModalTopic("contact")} className="hover:text-[#00B4D8] cursor-pointer">
                  Contact
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setModalTopic("privacy")} className="hover:text-[#00B4D8] cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setModalTopic("terms")} className="hover:text-[#00B4D8] cursor-pointer">
                  Terms &amp; Conditions
                </button>
              </li>
            </ul>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalTopic("about")}
                aria-label="GAMEVERSE AI Portal"
                className="p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:border-[#00B4D8] cursor-pointer"
              >
                <Globe className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setModalTopic("contact")}
                aria-label="Email Contact"
                className="p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:border-[#00B4D8] cursor-pointer"
              >
                <Mail className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("profile")}
                aria-label="Community Feedback"
                className="p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:border-[#00B4D8] cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("knowledge")}
                aria-label="Game Dev Resources"
                className="p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:border-[#00B4D8] cursor-pointer"
              >
                <Github className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>© {new Date().getFullYear()} GAMEVERSE AI. All rights reserved.</span>
          <span>GAMEVERSE AI – YOUR WORLD. YOUR GAME. YOUR AI.</span>
        </div>
      </div>

      {modalTopic && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-[#48CAE4]/30 bg-white dark:bg-[#0D1226] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 id="footer-modal-title" className="font-display text-lg font-bold text-[#0B1026] dark:text-white">
                {MODAL_COPY[modalTopic].title}
              </h2>
              <button
                type="button"
                onClick={() => setModalTopic(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {MODAL_COPY[modalTopic].body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setModalTopic(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#3A0CA3] text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
