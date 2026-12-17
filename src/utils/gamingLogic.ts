import type {
  ChatMessage,
  ChatSession,
  DailyChallenge,
  GameFilterOptions,
  GameItem,
  QuizDifficulty,
  QuizQuestion,
} from "../types/gaming";

export function filterGames(games: GameItem[], filters: GameFilterOptions): GameItem[] {
  const query = filters.search.trim().toLowerCase();
  return games.filter((game) => {
    if (filters.platform !== "All" && !game.platforms.includes(filters.platform)) {
      return false;
    }
    if (filters.genre !== "All" && game.genre.toLowerCase() !== filters.genre.toLowerCase()) {
      return false;
    }
    if (filters.playMode !== "All") {
      if (filters.playMode === "Both") {
        if (game.playMode !== "Both") return false;
      } else if (game.playMode !== filters.playMode && game.playMode !== "Both") {
        return false;
      }
    }
    if (filters.pricing !== "All" && game.pricing !== filters.pricing) {
      return false;
    }
    if (query) {
      const haystack = `${game.title} ${game.genre} ${game.description} ${game.platforms.join(" ")} ${game.keyFeatures.join(" ")}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function pickRandomGame(
  games: GameItem[],
  excludeId?: string,
  rng: () => number = Math.random
): GameItem | null {
  if (games.length === 0) return null;
  const pool = excludeId && games.length > 1 ? games.filter((g) => g.id !== excludeId) : games;
  const index = Math.floor(rng() * pool.length);
  return pool[Math.max(0, Math.min(pool.length - 1, index))];
}

export function getQuestionsByDifficulty(
  questions: QuizQuestion[],
  difficulty: QuizDifficulty
): QuizQuestion[] {
  return questions.filter((q) => q.difficulty === difficulty);
}

export interface QuizSummary {
  correctCount: number;
  totalCount: number;
  accuracyPercent: number;
  scorePoints: number;
  rankTitle: string;
}

export function calculateQuizSummary(
  questions: QuizQuestion[],
  answers: Record<string, number>,
  difficulty: QuizDifficulty
): QuizSummary {
  const totalCount = questions.length;
  if (totalCount === 0) {
    return {
      correctCount: 0,
      totalCount: 0,
      accuracyPercent: 0,
      scorePoints: 0,
      rankTitle: "Rookie",
    };
  }
  let correctCount = 0;
  for (const q of questions) {
    if (answers[q.id] === q.correctIndex) {
      correctCount += 1;
    }
  }
  const accuracyPercent = Math.round((correctCount / totalCount) * 100);
  const multiplier = difficulty === "advanced" ? 150 : difficulty === "intermediate" ? 120 : 100;
  const scorePoints = correctCount * multiplier;

  let rankTitle = "Scout";
  if (accuracyPercent >= 90) {
    rankTitle = "Grandmaster";
  } else if (accuracyPercent >= 70) {
    rankTitle = "Tactician";
  } else if (accuracyPercent >= 50) {
    rankTitle = "Contender";
  }

  return {
    correctCount,
    totalCount,
    accuracyPercent,
    scorePoints,
    rankTitle,
  };
}

export interface ComparisonRow {
  label: string;
  leftValue: string;
  rightValue: string;
}

export function buildGameComparison(left: GameItem, right: GameItem): ComparisonRow[] {
  return [
    { label: "Genre", leftValue: left.genre, rightValue: right.genre },
    { label: "Platforms", leftValue: left.platforms.join(", "), rightValue: right.platforms.join(", ") },
    { label: "Play Mode", leftValue: left.playMode, rightValue: right.playMode },
    { label: "Pricing Model", leftValue: left.pricing, rightValue: right.pricing },
    { label: "Skill Curve", leftValue: left.difficultyRating, rightValue: right.difficultyRating },
    { label: "Era / Focus", leftValue: left.releaseEra, rightValue: right.releaseEra },
    { label: "Hardware Note", leftValue: left.specsNote, rightValue: right.specsNote },
    { label: "Key Strengths", leftValue: left.keyFeatures.join(" · "), rightValue: right.keyFeatures.join(" · ") },
  ];
}

export function getDailyChallengeForDate(
  challenges: DailyChallenge[],
  date: Date = new Date()
): DailyChallenge | null {
  if (challenges.length === 0) return null;
  const dayNumber = Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000
  );
  return challenges[Math.abs(dayNumber) % challenges.length];
}

export function createChatSession(
  id: string,
  title = "New Gaming Session",
  now: number = Date.now(),
  mode: ChatSession["mode"] = "chat",
  contextLabel?: string
): ChatSession {
  return {
    id,
    title,
    createdAt: now,
    updatedAt: now,
    mode,
    contextLabel,
    messages: [],
  };
}

export function deriveSessionTitle(text: string): string {
  const cleaned = text.trim().replace(/\s+/g, " ");
  if (!cleaned) return "New Gaming Session";
  return cleaned.length > 40 ? `${cleaned.slice(0, 40)}...` : cleaned;
}

export function prepareRegenerateSlice(messages: ChatMessage[]): {
  keptMessages: ChatMessage[];
  lastUserPrompt: string | null;
} {
  let lastUserIdx = -1;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].role === "user") {
      lastUserIdx = i;
      break;
    }
  }
  if (lastUserIdx === -1) {
    return { keptMessages: messages, lastUserPrompt: null };
  }
  return {
    keptMessages: messages.slice(0, lastUserIdx + 1),
    lastUserPrompt: messages[lastUserIdx].text,
  };
}

export function formatTimestamp(ts: number): string {
  const d = new Date(ts);
  const hours = String(d.getHours()).padStart(2, "0");
  const mins = String(d.getMinutes()).padStart(2, "0");
  return `${hours}:${mins}`;
}
