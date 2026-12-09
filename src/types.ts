export type CompanionMode =
  | 'all'
  | 'recommendations'
  | 'strategy'
  | 'esports'
  | 'setup';

export type AppView = 'chat' | 'quiz' | 'setup' | 'finder';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  mode?: CompanionMode;
  sources?: GroundingSource[];
  isError?: boolean;
}

export type QuizDifficulty = 'Beginner' | 'Pro' | 'Esports Legend';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  gameTag: string;
}

export interface QuizData {
  title: string;
  topic: string;
  difficulty: QuizDifficulty;
  questions: QuizQuestion[];
}

export interface QuizBestRecord {
  bestScore: number;
  totalQuestions: number;
  quizzesCompleted: number;
  bestStreak: number;
}
