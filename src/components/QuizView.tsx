import { useMemo, useState } from "react";
import { Award, CheckCircle2, Flame, RotateCcw, Sparkles, XCircle } from "lucide-react";
import { DAILY_CHALLENGES, QUIZ_QUESTIONS } from "../data/gamingCatalog";
import type { QuizDifficulty, UserProfile } from "../types/gaming";
import {
  calculateQuizSummary,
  getDailyChallengeForDate,
  getQuestionsByDifficulty,
} from "../utils/gamingLogic";

interface QuizViewProps {
  profile: UserProfile;
  onCompleteQuiz: (accuracyPercent: number) => void;
  onToggleChallenge: (challengeId: string) => void;
  onStartChat: (prompt: string, contextLabel?: string) => void;
}

const DIFFICULTIES: Array<{ id: QuizDifficulty; label: string; desc: string }> = [
  { id: "beginner", label: "Beginner", desc: "Core terms, genres & fundamentals" },
  { id: "intermediate", label: "Intermediate", desc: "eDPI, frame pacing, tactics & hardware" },
  { id: "advanced", label: "Advanced", desc: "Netcode, frame data, GPU/CPU limits" },
];

export function QuizView({
  profile,
  onCompleteQuiz,
  onToggleChallenge,
  onStartChat,
}: QuizViewProps) {
  const [difficulty, setDifficulty] = useState<QuizDifficulty>("beginner");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const dailyChallenge = useMemo(() => getDailyChallengeForDate(DAILY_CHALLENGES), []);
  const questions = useMemo(() => getQuestionsByDifficulty(QUIZ_QUESTIONS, difficulty), [difficulty]);
  const currentQuestion = questions[currentIndex];
  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;
  const hasAnswered = selectedOption !== undefined;

  const summary = useMemo(
    () => calculateQuizSummary(questions, answers, difficulty),
    [questions, answers, difficulty]
  );

  const handleSelectDifficulty = (next: QuizDifficulty) => {
    setDifficulty(next);
    setCurrentIndex(0);
    setAnswers({});
    setFinished(false);
  };

  const handlePickOption = (optionIndex: number) => {
    if (!currentQuestion || hasAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      const finalStats = calculateQuizSummary(questions, answers, difficulty);
      onCompleteQuiz(finalStats.accuracyPercent);
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setAnswers({});
    setFinished(false);
  };

  const isChallengeDone = dailyChallenge
    ? profile.completedChallengeIds.includes(dailyChallenge.id)
    : false;

  return (
    <div className="space-y-8 pb-12">
      {/* Daily Gaming Challenge */}
      {dailyChallenge && (
        <section className="rounded-2xl border border-[#7209B7]/30 dark:border-[#48CAE4]/30 bg-gradient-to-r from-indigo-50 via-slate-50 to-cyan-50 dark:from-[#240046] dark:via-[#1B1248] dark:to-[#0F1B3D] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#7209B7] dark:text-[#48CAE4]">
              <Flame className="w-4 h-4" />
              <span>Daily Gaming Challenge · {dailyChallenge.category} · +{dailyChallenge.xpReward} XP</span>
            </div>
            <h2 className="font-display text-xl font-bold text-[#0B1026] dark:text-white">
              {dailyChallenge.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              {dailyChallenge.objective}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleChallenge(dailyChallenge.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isChallengeDone
                  ? "bg-emerald-600 text-white"
                  : "bg-[#3A0CA3] text-white hover:bg-[#7209B7]"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isChallengeDone ? "Completed Today" : "Mark Challenge Complete"}</span>
            </button>

            <button
              type="button"
              onClick={() => onStartChat(dailyChallenge.bonusPrompt, dailyChallenge.title)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-white/20 text-[#0B1026] dark:text-white hover:border-[#00B4D8] whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#00B4D8]" />
              <span>Get AI Drill</span>
            </button>
          </div>
        </section>
      )}

      {/* Interactive Gaming Quiz */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#48CAE4]/25 bg-white dark:bg-[#0D1226] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1026] dark:text-white">
              Gaming Mastery Quiz
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Test your knowledge across Beginner, Intermediate, and Advanced gaming tracks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#131A38] border border-slate-200 dark:border-white/10">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => handleSelectDifficulty(d.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  difficulty === d.id
                    ? "bg-[#3A0CA3] text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#0B1026] dark:hover:text-white"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {!finished && currentQuestion ? (
          <div className="space-y-6">
            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                <span>
                  Question {currentIndex + 1} of {questions.length} · {currentQuestion.topic}
                </span>
                <span>Score: {summary.scorePoints} pts</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#141C3D] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#3A0CA3] via-[#7209B7] to-[#00B4D8] transition-all duration-300"
                  style={{ width: `${((currentIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question */}
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0B1026] dark:text-white leading-snug">
                {currentQuestion.question}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  let btnStyle =
                    "border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131A38] text-[#0B1026] dark:text-slate-100 hover:border-[#00B4D8]";
                  if (hasAnswered) {
                    if (isCorrect) {
                      btnStyle =
                        "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200";
                    } else if (isSelected) {
                      btnStyle =
                        "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200";
                    } else {
                      btnStyle =
                        "border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#10152E] text-slate-400";
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => handlePickOption(idx)}
                      className={`text-left p-4 rounded-xl border text-sm font-medium transition-colors flex items-start justify-between gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
                    >
                      <span>{opt}</span>
                      {hasAnswered && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      )}
                      {hasAnswered && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Answer Explanation & Next */}
            {hasAnswered && (
              <div className="p-4 rounded-xl border border-[#48CAE4]/35 bg-[#00B4D8]/5 dark:bg-[#121A3B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#0077B6] dark:text-[#90E0EF]">
                    {selectedOption === currentQuestion.correctIndex ? "Correct!" : "Explanation"}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-200">
                    {currentQuestion.explanation}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#3A0CA3] text-white hover:bg-[#7209B7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {currentIndex + 1 < questions.length ? "Next Question" : "Finish Quiz"}
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Final Results Screen */
          <div data-testid="quiz-results-screen" className="py-6 text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#3A0CA3] to-[#00B4D8] flex items-center justify-center text-white">
              <Award className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#0077B6] dark:text-[#48CAE4]">
                Quiz Complete · {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Track
              </p>
              <h2 className="font-display text-3xl font-bold text-[#0B1026] dark:text-white">
                Rank Achieved: {summary.rankTitle}
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131A38]">
                <p className="text-xs text-slate-500 dark:text-slate-400">Correct</p>
                <p className="font-mono tabular-nums text-xl font-bold text-[#0B1026] dark:text-white mt-1">
                  {summary.correctCount}/{summary.totalCount}
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131A38]">
                <p className="text-xs text-slate-500 dark:text-slate-400">Accuracy</p>
                <p className="font-mono tabular-nums text-xl font-bold text-[#00B4D8] mt-1">
                  {summary.accuracyPercent}%
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#131A38]">
                <p className="text-xs text-slate-500 dark:text-slate-400">Score</p>
                <p className="font-mono tabular-nums text-xl font-bold text-[#7209B7] dark:text-[#90E0EF] mt-1">
                  {summary.scorePoints}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#3A0CA3] text-white hover:bg-[#7209B7] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart Quiz</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onStartChat(
                    `I scored ${summary.accuracyPercent}% on the ${difficulty} gaming quiz. Suggest 3 advanced topics I should study next.`,
                    "Quiz Coaching"
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-white/20 text-[#0B1026] dark:text-white hover:border-[#00B4D8] cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#00B4D8]" />
                <span>Ask AI for Study Plan</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
