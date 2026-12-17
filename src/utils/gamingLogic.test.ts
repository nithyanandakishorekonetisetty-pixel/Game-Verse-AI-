import test from "node:test";
import assert from "node:assert/strict";
import {
  buildGameComparison,
  calculateQuizSummary,
  createChatSession,
  deriveSessionTitle,
  filterGames,
  getDailyChallengeForDate,
  getQuestionsByDifficulty,
  pickRandomGame,
  prepareRegenerateSlice,
} from "./gamingLogic";
import { DAILY_CHALLENGES, GAMES_CATALOG, QUIZ_QUESTIONS } from "../data/gamingCatalog";

test("filterGames filters by platform, pricing, playMode, and search text", () => {
  const pcFree = filterGames(GAMES_CATALOG, {
    platform: "PC",
    genre: "All",
    playMode: "Multiplayer",
    pricing: "Free",
    search: "",
  });
  assert.ok(pcFree.length >= 3);
  for (const g of pcFree) {
    assert.ok(g.platforms.includes("PC"));
    assert.equal(g.pricing, "Free");
    assert.ok(g.playMode === "Multiplayer" || g.playMode === "Both");
  }

  const searchRes = filterGames(GAMES_CATALOG, {
    platform: "All",
    genre: "All",
    playMode: "All",
    pricing: "All",
    search: "elden",
  });
  assert.equal(searchRes.length, 1);
  assert.equal(searchRes[0].id, "elden-ring");
});

test("pickRandomGame avoids repeating the excluded game when multiple exist", () => {
  const first = GAMES_CATALOG[0];
  const picked = pickRandomGame(GAMES_CATALOG, first.id, () => 0);
  assert.ok(picked !== null);
  assert.notEqual(picked.id, first.id);
});

test("quiz difficulty filtering and scoring calculate rank accurately", () => {
  const advanced = getQuestionsByDifficulty(QUIZ_QUESTIONS, "advanced");
  assert.equal(advanced.length, 10);

  const answers: Record<string, number> = {};
  advanced.forEach((q, idx) => {
    answers[q.id] = idx < 9 ? q.correctIndex : (q.correctIndex + 1) % 4;
  });
  const summary = calculateQuizSummary(advanced, answers, "advanced");
  assert.equal(summary.correctCount, 9);
  assert.equal(summary.accuracyPercent, 90);
  assert.equal(summary.scorePoints, 9 * 150);
  assert.equal(summary.rankTitle, "Grandmaster");
});

test("buildGameComparison creates aligned spec comparison rows", () => {
  const rows = buildGameComparison(GAMES_CATALOG[0], GAMES_CATALOG[1]);
  assert.ok(rows.length >= 7);
  assert.equal(rows[0].label, "Genre");
  assert.equal(rows[0].leftValue, GAMES_CATALOG[0].genre);
  assert.equal(rows[0].rightValue, GAMES_CATALOG[1].genre);
});

test("getDailyChallengeForDate selects deterministically by UTC calendar day", () => {
  const d1 = new Date("2026-12-17T08:00:00Z");
  const d2 = new Date("2026-12-18T08:00:00Z");
  const c1 = getDailyChallengeForDate(DAILY_CHALLENGES, d1);
  const c2 = getDailyChallengeForDate(DAILY_CHALLENGES, d2);
  assert.ok(c1 !== null && c2 !== null);
  assert.notEqual(c1.id, c2.id);
});

test("chat session helpers derive concise titles and slice cleanly for regenerate", () => {
  const s = createChatSession("s1");
  assert.equal(s.id, "s1");
  assert.equal(deriveSessionTitle("   Best   FPS  mouse?  "), "Best FPS mouse?");
  const { keptMessages, lastUserPrompt } = prepareRegenerateSlice([
    { id: "1", role: "user", text: "Hello", timestamp: 1 },
    { id: "2", role: "assistant", text: "Hi there", timestamp: 2 },
  ]);
  assert.equal(keptMessages.length, 1);
  assert.equal(lastUserPrompt, "Hello");
});
