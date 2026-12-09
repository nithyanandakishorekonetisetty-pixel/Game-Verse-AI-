import { CompanionMode, QuizDifficulty } from './types';

export const ASSETS = {
  aiAvatar: '/src/assets/images/gameverse_ai_avatar_1796807148359.jpg',
  userAvatar: '/src/assets/images/gamer_player_avatar_1796807149326.jpg',
  welcomeBanner: '/src/assets/images/gameverse_welcome_banner_1796807151570.jpg',
};

export const WELCOME_MESSAGE =
  'Welcome to GameVerse AI! Ready to level up your gaming experience?';

export const BRAND_TAGLINE = 'PLAY SMART. LEVEL UP. GAME ON!';

export interface SuggestedPromptItem {
  id: string;
  label: string;
  prompt: string;
  mode: CompanionMode;
  launchQuizArena?: boolean;
}

export const SUGGESTED_QUESTIONS: SuggestedPromptItem[] = [
  {
    id: 'pc-games',
    label: '🎮 Recommend the best PC games.',
    prompt: 'Recommend the best PC games across different genres, including both free-to-play and paid picks.',
    mode: 'recommendations',
  },
  {
    id: 'pubg-tips',
    label: '🔥 Give me PUBG/BGMI tips.',
    prompt: 'Give me practical PUBG/BGMI tips to improve my survival, gunplay, rotations, and chicken dinner win rate.',
    mode: 'strategy',
  },
  {
    id: 'multiplayer',
    label: '🏆 What are the best multiplayer games?',
    prompt: 'What are the best multiplayer games to play right now across PC, console, and mobile?',
    mode: 'recommendations',
  },
  {
    id: 'build-pc',
    label: '🚀 Help me build a gaming PC.',
    prompt: 'Help me build a balanced gaming PC. Break down budget, mid-range, and high-end tiers with key specs and expected FPS.',
    mode: 'setup',
  },
  {
    id: 'quiz',
    label: '👾 Start a gaming quiz.',
    prompt: 'Start an interactive gaming quiz! Ask me Question 1 with 4 multiple-choice options and keep track of my score.',
    mode: 'all',
  },
  {
    id: 'improve-skills',
    label: '🎯 How can I improve my gaming skills?',
    prompt: 'How can I improve my competitive gaming skills, aim, game sense, and decision-making consistently?',
    mode: 'strategy',
  },
];

export interface ModeDefinition {
  id: CompanionMode;
  title: string;
  shortDesc: string;
  placeholder: string;
  quickPrompts: string[];
}

export const COMPANION_MODES: ModeDefinition[] = [
  {
    id: 'all',
    title: 'All-Round Companion',
    shortDesc: 'Games, lore, strategies, esports, setups & quizzes',
    placeholder: 'Ask GameVerse AI about games, strategies, PC builds, or esports...',
    quickPrompts: [
      'Explain popular gaming terms like K/D, Meta, Buff, Nerf, and Ping',
      'What are the top story-driven RPGs for beginners?',
    ],
  },
  {
    id: 'recommendations',
    title: 'Game Recommendations',
    shortDesc: 'PC, Android, iOS, PlayStation & Xbox picks',
    placeholder: 'Tell me your platform, favorite genres, budget, or PC specs...',
    quickPrompts: [
      'Best free-to-play games for a low-spec laptop (8GB RAM, integrated graphics)',
      'Top co-op games to play with friends on PlayStation and Xbox',
    ],
  },
  {
    id: 'strategy',
    title: 'Strategy Coach',
    shortDesc: 'Aim drills, loadouts, maps & competitive tactics',
    placeholder: 'Ask for tips, character combos, map rotations, or rank-up guides...',
    quickPrompts: [
      'Best Valorant agent combinations for attacking on Ascent',
      'How to win more 1v1 clutch situations in Battle Royale games',
    ],
  },
  {
    id: 'esports',
    title: 'Esports Analyst',
    shortDesc: 'Tournaments, pro formats, teams & live search',
    placeholder: 'Ask about esports tournaments, formats, pro teams, or competitive metas...',
    quickPrompts: [
      'Explain how major Valorant Champions Tour (VCT) tournaments are formatted',
      'How do League of Legends Worlds and CS2 Majors work?',
    ],
  },
  {
    id: 'setup',
    title: 'PC & Setup Assistant',
    shortDesc: 'Peripherals, PC builds, FPS, refresh rate & ping',
    placeholder: 'Ask about gaming mice, monitors, PC builds, or FPS optimization...',
    quickPrompts: [
      'Explain 144Hz vs 240Hz monitors, FPS, and how to lower ping',
      'Best mechanical keyboard, mouse, and headset combo under $200',
    ],
  },
];

export const QUIZ_TOPICS = [
  'All-Time Gaming Classics & Modern Hits',
  'FPS & Battle Royale (PUBG, Valorant, CS2, Apex)',
  'Esports History & Competitive Gaming',
  'RPGs & Open World Adventures',
  'PlayStation, Xbox & Nintendo Icons',
  'Gaming Hardware, FPS & PC Tech',
];

export const QUIZ_DIFFICULTIES: Array<{
  id: QuizDifficulty;
  description: string;
}> = [
  { id: 'Beginner', description: 'Accessible staples & popular titles' },
  { id: 'Pro', description: 'Mechanics, loadouts & deeper lore' },
  { id: 'Esports Legend', description: 'Competitive meta, tech & tough trivia' },
];
