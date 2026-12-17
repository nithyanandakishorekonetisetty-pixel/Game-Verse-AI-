export type ActiveView =
  | "home"
  | "chat"
  | "discover"
  | "knowledge"
  | "news"
  | "quiz"
  | "profile";

export type PlatformType = "PC" | "Android" | "iOS" | "PlayStation" | "Xbox";

export type PlayModeType = "Single-player" | "Multiplayer" | "Co-op" | "Both";

export type PricingType = "Free" | "Paid";

export type QuizDifficulty = "beginner" | "intermediate" | "advanced";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: number;
  error?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  mode?: "chat" | "setup_advisor" | "category";
  contextLabel?: string;
  messages: ChatMessage[];
}

export interface CategoryItem {
  id: string;
  title: string;
  description: string;
  prompt: string;
  image?: string;
  accentFrom: string;
  accentTo: string;
  emblem: "sword" | "compass" | "gauge" | "target" | "skull" | "trophy" | "cpu" | "users" | "chess" | "globe";
}

export interface GameItem {
  id: string;
  title: string;
  genre: string;
  platforms: PlatformType[];
  playMode: PlayModeType;
  pricing: PricingType;
  description: string;
  keyFeatures: string[];
  officialUrl: string;
  specsNote: string;
  releaseEra: string;
  difficultyRating: "Accessible" | "Moderate" | "Demanding";
  featured?: boolean;
  image?: string;
  accentColor: string;
}

export interface GameFilterOptions {
  platform: PlatformType | "All";
  genre: string;
  playMode: PlayModeType | "All";
  pricing: PricingType | "All";
  search: string;
}

export interface KnowledgeGuide {
  id: string;
  section:
    | "Tutorials"
    | "Beginner Guides"
    | "Advanced Strategies"
    | "Tips & Tricks"
    | "PC Optimization"
    | "Setup Recommendations"
    | "Esports"
    | "Game Development";
  title: string;
  readTime: string;
  summary: string;
  takeaways: string[];
  aiPrompt: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  category: string;
  definition: string;
  example: string;
}

export interface NewsArticle {
  id: string;
  category:
    | "Announcements"
    | "New Releases"
    | "Industry Updates"
    | "Esports"
    | "Updates & Patches"
    | "Gaming Tech";
  title: string;
  summary: string;
  publishedLabel: string;
  readTime: string;
  sourceNote: string;
  image?: string;
  aiPrompt: string;
}

export interface QuizQuestion {
  id: string;
  difficulty: QuizDifficulty;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface DailyChallenge {
  id: string;
  title: string;
  category: string;
  objective: string;
  bonusPrompt: string;
  xpReward: number;
}

export interface UserProfile {
  handle: string;
  favoritePlatform: PlatformType;
  playstyle: string;
  avatarIndex: number;
  quizzesCompleted: number;
  bestQuizAccuracy: number;
  completedChallengeIds: string[];
}

export interface FeedbackEntry {
  id: string;
  rating: number;
  category: string;
  comment: string;
  createdAt: number;
}
