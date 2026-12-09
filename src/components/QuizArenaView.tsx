import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { QUIZ_DIFFICULTIES, QUIZ_TOPICS } from '../constants';
import { QuizBestRecord, QuizData, QuizDifficulty } from '../types';

interface QuizArenaViewProps {
  quizStats: QuizBestRecord;
  onCompleteQuiz: (score: number, total: number, maxStreak: number) => void;
  onAskInChat: (prompt: string) => void;
}

export function QuizArenaView({
  quizStats,
  onCompleteQuiz,
  onAskInChat,
}: QuizArenaViewProps) {
  const [selectedTopic, setSelectedTopic] = useState(QUIZ_TOPICS[0]);
  const [customTopic, setCustomTopic] = useState('');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('Pro');
  const [questionCount, setQuestionCount] = useState<number>(5);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<QuizData | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [answersLog, setAnswersLog] = useState<
    Array<{ questionIndex: number; chosenIndex: number; isCorrect: boolean }>
  >([]);

  const startQuiz = async () => {
    const topicToUse = customTopic.trim() || selectedTopic;
    setIsLoading(true);
    setErrorMsg(null);
    setQuiz(null);
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setFinished(false);
    setAnswersLog([]);

    try {
      const response = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topicToUse,
          difficulty,
          count: questionCount,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to generate quiz.');
      }
      setQuiz(data as QuizData);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not start the quiz right now. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleChooseOption = (optionIndex: number) => {
    if (!quiz || selectedAnswer !== null) return;
    const currentQ = quiz.questions[currentIdx];
    const isCorrect = optionIndex === currentQ.correctIndex;

    setSelectedAnswer(optionIndex);
    const nextScore = isCorrect ? score + 1 : score;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const nextMaxStreak = Math.max(maxStreak, nextStreak);

    setScore(nextScore);
    setStreak(nextStreak);
    setMaxStreak(nextMaxStreak);
    setAnswersLog((prev) => [
      ...prev,
      { questionIndex: currentIdx, chosenIndex: optionIndex, isCorrect },
    ]);
  };

  const handleNext = () => {
    if (!quiz) return;
    if (currentIdx + 1 < quiz.questions.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedAnswer(null);
    } else {
      setFinished(true);
      onCompleteQuiz(score, quiz.questions.length, maxStreak);
    }
  };

  const handleResetToSetup = () => {
    setQuiz(null);
    setFinished(false);
    setSelectedAnswer(null);
    setErrorMsg(null);
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Quiz Setup Screen */}
        {!quiz && !isLoading && (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  Interactive Gaming Quiz Arena
                </h1>
                <p className="mt-1.5 text-sm text-[#BAE6FD]">
                  Test your gaming IQ with AI-generated multiple-choice challenges, live
                  scoring, and instant coach explanations.
                </p>
              </div>
              {quizStats.quizzesCompleted > 0 && (
                <div className="flex items-center gap-4 text-xs text-[#BAE6FD]">
                  <span>
                    Completed:{' '}
                    <strong className="font-mono tabular-nums text-white">
                      {quizStats.quizzesCompleted}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Best:{' '}
                    <strong className="font-mono tabular-nums text-[#38BDF8]">
                      {quizStats.bestScore}/{quizStats.totalQuestions}
                    </strong>
                  </span>
                </div>
              )}
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-[#2A1530] px-4 py-3 text-sm text-rose-100 ring-1 ring-rose-400/35">
                {errorMsg}
              </div>
            )}

            <div className="rounded-2xl bg-[#151B3D] p-5 sm:p-7 ring-1 ring-[#38BDF8]/16 space-y-6">
              {/* Topic Selection */}
              <div className="space-y-3">
                <label className="block font-display text-sm font-semibold text-white">
                  1. Choose a Gaming Category
                </label>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {QUIZ_TOPICS.map((topic) => {
                    const isSelected = customTopic.trim() === '' && selectedTopic === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => {
                          setSelectedTopic(topic);
                          setCustomTopic('');
                        }}
                        className={`rounded-xl px-4 py-3 text-left text-sm font-medium transition-all duration-150 ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#4F46E5]/35 to-[#0EA5E9]/25 text-white ring-1 ring-[#38BDF8]/50'
                            : 'bg-[#0B112E] text-[#BAE6FD] ring-1 ring-white/8 hover:bg-[#1B234E] hover:text-white'
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
                <div className="pt-1">
                  <input
                    type="text"
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    placeholder="Or enter any specific game (e.g., BGMI, Elden Ring, GTA V, Minecraft, Valorant)..."
                    className="w-full rounded-xl bg-[#080D24] px-4 py-3 text-sm text-white placeholder:text-[#BAE6FD]/45 ring-1 ring-[#38BDF8]/20 focus:ring-[#38BDF8]/60 focus:outline-none"
                  />
                </div>
              </div>

              {/* Difficulty & Length */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3 border-t border-white/8 pt-6">
                <div className="md:col-span-2 space-y-3">
                  <span className="block font-display text-sm font-semibold text-white">
                    2. Select Difficulty
                  </span>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {QUIZ_DIFFICULTIES.map((tier) => {
                      const active = difficulty === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setDifficulty(tier.id)}
                          className={`rounded-xl p-3.5 text-left transition-all duration-150 ${
                            active
                              ? 'bg-gradient-to-br from-[#4F46E5]/35 to-[#0EA5E9]/20 text-white ring-1 ring-[#38BDF8]/55'
                              : 'bg-[#0B112E] text-[#BAE6FD] ring-1 ring-white/8 hover:bg-[#1B234E]'
                          }`}
                        >
                          <div className="font-display text-sm font-semibold text-white">
                            {tier.id}
                          </div>
                          <div className="mt-1 text-xs text-[#BAE6FD]/75">
                            {tier.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="block font-display text-sm font-semibold text-white">
                    3. Round Length
                  </span>
                  <div className="flex gap-2">
                    {[5, 7].map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setQuestionCount(count)}
                        className={`flex-1 rounded-xl py-3 font-mono text-sm font-semibold tabular-nums transition-all ${
                          questionCount === count
                            ? 'bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] text-white'
                            : 'bg-[#0B112E] text-[#BAE6FD] ring-1 ring-white/8 hover:bg-[#1B234E]'
                        }`}
                      >
                        {count} Qs
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/8 pt-5">
                <p className="text-xs text-[#BAE6FD]/75">
                  Questions are freshly generated with detailed explanations after every pick.
                </p>
                <button
                  type="button"
                  onClick={startQuiz}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] px-6 py-3 text-sm font-semibold text-white gv-glow-primary transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Start Quiz</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#151B3D] px-6 py-20 text-center ring-1 ring-[#38BDF8]/18">
            <Loader2 className="h-10 w-10 animate-spin text-[#38BDF8]" />
            <h2 className="mt-4 font-display text-xl font-bold text-white">
              Loading Your Quiz Arena
            </h2>
            <p className="mt-1.5 text-sm text-[#BAE6FD]">
              Crafting {questionCount} {difficulty.toLowerCase()} questions on{' '}
              <span className="text-white font-medium">
                {customTopic.trim() || selectedTopic}
              </span>
              ...
            </p>
          </div>
        )}

        {/* Active Quiz Question */}
        {quiz && !finished && (
          <div className="space-y-5">
            {/* Top Progress Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#38BDF8]">
                  {quiz.difficulty} · {quiz.questions[currentIdx].gameTag}
                </p>
                <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                  {quiz.title}
                </h1>
              </div>
              <div className="flex items-center gap-4 font-mono text-sm tabular-nums text-[#BAE6FD]">
                <span>
                  Question{' '}
                  <strong className="text-white">
                    {currentIdx + 1}/{quiz.questions.length}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Score <strong className="text-[#38BDF8]">{score}</strong>
                </span>
                {streak > 1 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300">Streak {streak}</span>
                  </>
                )}
              </div>
            </div>

            {/* Linear Progress Bar */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#151B3D]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#38BDF8] transition-all duration-300"
                style={{
                  width: `${((currentIdx + (selectedAnswer !== null ? 1 : 0)) / quiz.questions.length) * 100}%`,
                }}
              />
            </div>

            {/* Question Card */}
            <div className="rounded-2xl bg-[#151B3D] p-5 sm:p-7 ring-1 ring-[#38BDF8]/18 space-y-6">
              <h2 className="font-display text-lg font-semibold leading-snug text-white sm:text-xl">
                {quiz.questions[currentIdx].question}
              </h2>

              <div className="grid grid-cols-1 gap-3">
                {quiz.questions[currentIdx].options.map((opt, optIdx) => {
                  const isRevealed = selectedAnswer !== null;
                  const isCorrectOpt = optIdx === quiz.questions[currentIdx].correctIndex;
                  const isChosen = optIdx === selectedAnswer;
                  const letter = String.fromCharCode(65 + optIdx);

                  let stateStyle =
                    'bg-[#0B112E] text-white ring-1 ring-white/10 hover:bg-[#1B234E] hover:ring-[#38BDF8]/45';
                  if (isRevealed) {
                    if (isCorrectOpt) {
                      stateStyle =
                        'bg-emerald-500/15 text-emerald-100 ring-1 ring-emerald-400/60';
                    } else if (isChosen) {
                      stateStyle = 'bg-rose-500/15 text-rose-100 ring-1 ring-rose-400/60';
                    } else {
                      stateStyle = 'bg-[#0B112E]/60 text-[#BAE6FD]/50 ring-1 ring-white/6';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isRevealed}
                      onClick={() => handleChooseOption(optIdx)}
                      className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-left text-sm font-medium transition-all duration-150 ${stateStyle}`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/8 font-mono text-xs font-semibold">
                          {letter}
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </div>
                      {isRevealed && isCorrectOpt && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                      )}
                      {isRevealed && isChosen && !isCorrectOpt && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation Panel */}
              {selectedAnswer !== null && (
                <div className="rounded-xl bg-[#080D24] p-4 sm:p-5 ring-1 ring-[#38BDF8]/22 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-display text-sm font-bold ${
                        selectedAnswer === quiz.questions[currentIdx].correctIndex
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {selectedAnswer === quiz.questions[currentIdx].correctIndex
                        ? 'Correct! Nice play!'
                        : 'Not quite — here is the breakdown:'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onAskInChat(
                          `Tell me more about this gaming quiz topic: "${quiz.questions[currentIdx].question}" (Answer: ${quiz.questions[currentIdx].options[quiz.questions[currentIdx].correctIndex]}). Give me interesting tips or deeper lore!`
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38BDF8] hover:text-white transition-colors whitespace-nowrap"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      <span>Ask Coach</span>
                    </button>
                  </div>
                  <p className="text-sm leading-relaxed text-[#BAE6FD]">
                    {quiz.questions[currentIdx].explanation}
                  </p>
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] px-5 py-2.5 text-sm font-semibold text-white gv-glow-primary transition-transform hover:-translate-y-0.5 whitespace-nowrap"
                    >
                      <span>
                        {currentIdx + 1 < quiz.questions.length
                          ? 'Next Question'
                          : 'View Final Score'}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quiz Summary Results */}
        {quiz && finished && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-[#151B3D] p-6 sm:p-8 text-center ring-1 ring-[#38BDF8]/24 space-y-5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#0EA5E9] text-white gv-glow-primary">
                <Trophy className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#38BDF8]">
                  QUIZ COMPLETE · {quiz.difficulty}
                </p>
                <h1 className="mt-1 font-display text-3xl font-bold text-white">
                  You Scored{' '}
                  <span className="font-mono tabular-nums text-[#38BDF8]">
                    {score}/{quiz.questions.length}
                  </span>
                </h1>
                <p className="mt-2 text-sm text-[#BAE6FD]">
                  {score === quiz.questions.length
                    ? 'Flawless victory! True gaming legend performance.'
                    : score >= Math.ceil(quiz.questions.length * 0.7)
                      ? 'Strong GG! You clearly know your gaming meta.'
                      : 'Solid warm-up round! Review the explanations below and queue up again.'}
                </p>
              </div>

              <div className="mx-auto grid max-w-md grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl bg-[#0B112E] p-3 ring-1 ring-white/8">
                  <div className="text-xs text-[#BAE6FD]/70">Accuracy</div>
                  <div className="mt-1 font-mono text-lg font-bold tabular-nums text-white">
                    {Math.round((score / quiz.questions.length) * 100)}%
                  </div>
                </div>
                <div className="rounded-xl bg-[#0B112E] p-3 ring-1 ring-white/8">
                  <div className="text-xs text-[#BAE6FD]/70">Best Streak</div>
                  <div className="mt-1 font-mono text-lg font-bold tabular-nums text-[#38BDF8]">
                    {maxStreak}
                  </div>
                </div>
                <div className="rounded-xl bg-[#0B112E] p-3 ring-1 ring-white/8">
                  <div className="text-xs text-[#BAE6FD]/70">Questions</div>
                  <div className="mt-1 font-mono text-lg font-bold tabular-nums text-white">
                    {quiz.questions.length}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={startQuiz}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] px-5 py-2.5 text-sm font-semibold text-white gv-glow-primary whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Play New Round</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetToSetup}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B112E] px-5 py-2.5 text-sm font-semibold text-[#BAE6FD] ring-1 ring-white/12 hover:bg-[#1B234E] hover:text-white whitespace-nowrap"
                >
                  Change Topic or Difficulty
                </button>
              </div>
            </div>

            {/* Answer Review List */}
            <div className="space-y-3">
              <h2 className="font-display text-base font-semibold text-white px-1">
                Round Breakdown
              </h2>
              {quiz.questions.map((q, idx) => {
                const entry = answersLog.find((a) => a.questionIndex === idx);
                const correct = entry?.isCorrect ?? false;
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl bg-[#151B3D] p-4 sm:p-5 ring-1 ring-white/8 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-white">
                        {idx + 1}. {q.question}
                      </p>
                      {correct ? (
                        <span className="shrink-0 text-xs font-semibold text-emerald-300">
                          Correct
                        </span>
                      ) : (
                        <span className="shrink-0 text-xs font-semibold text-rose-300">
                          Missed
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#38BDF8]">
                      Correct Answer: {q.options[q.correctIndex]}
                    </p>
                    <p className="text-xs leading-relaxed text-[#BAE6FD]/85">
                      {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
