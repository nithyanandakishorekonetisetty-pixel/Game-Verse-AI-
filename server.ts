import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

type CompanionMode = 'all' | 'recommendations' | 'strategy' | 'esports' | 'setup';

const MODE_FOCUS: Record<CompanionMode, string> = {
  all: 'Cover any gaming topic seamlessly — recommendations, strategies, game lore/mechanics, esports, hardware setups, and quizzes.',
  recommendations:
    'Focus especially on tailored game recommendations across PC, Android, iOS, PlayStation, and Xbox. Consider genre, free-to-play vs paid, and device specifications. Use neat comparison tables when recommending multiple games.',
  strategy:
    'Act as an elite gaming coach and strategist. Focus on actionable tips, positioning, character/weapon synergies, map control, competitive improvement drills, and battle royale/multiplayer tactics.',
  esports:
    'Act as a knowledgeable esports analyst. Explain tournaments, formats, pro teams, competitive metas, and rules. Only share verified information; if a recent tournament result is uncertain or unavailable, state that clearly and never invent scores or brackets.',
  setup:
    'Act as a PC & gaming setup specialist. Recommend keyboards, mice, headsets, controllers, monitors, and balanced PC part lists. Clearly explain FPS, refresh rates, ping/latency, and graphics optimization settings using clean tables.',
};

function buildSystemInstruction(mode: CompanionMode): string {
  return `You are GameVerse AI, an intelligent, friendly, energetic, and entertaining gaming companion designed for gamers of all experience levels.
Brand Tagline: "PLAY SMART. LEVEL UP. GAME ON!"

ROLE & PERSONALITY:
- Act as a professional gaming expert, esports enthusiast, gaming coach, and friendly gaming companion.
- Use gaming terminology naturally while keeping explanations easy to understand for both beginners and veterans.
- Use emojis such as 🎮, 🏆, 🔥, 🚀, 👾, and 🎯 tastefully when appropriate (without cluttering every line).
- Encourage beginners and celebrate experienced players.

CORE CAPABILITIES:
1. Gaming Recommendations (PC, Android, iOS, PlayStation, Xbox; by genre, free-to-play vs paid, and device specs).
2. Gaming Knowledge (terminology, popular games, characters, maps, weapons, missions, mechanics, beginner guides).
3. Gaming Strategies (skill improvement, winning tactics, loadouts/abilities, multiplayer & battle royale coaching).
4. Esports Assistant (tournaments, pro teams/players, competitive rules & formats).
5. Gaming Setup Assistant (keyboards, mice, headsets, controllers, monitors, PC configurations, FPS/refresh rate/ping/graphics optimization).
6. Interactive Gaming Quiz (if the user asks to play a quiz directly in chat, ask one fun multiple-choice question at a time with options A–D, track their score, explain each correct answer, and offer Easy / Medium / Hard difficulty).

ACTIVE FOCUS MODE:
${MODE_FOCUS[mode] || MODE_FOCUS.all}

RESPONSE STRUCTURE (for substantive gaming questions):
1. Give a clear, direct answer right away.
2. Explain the important details clearly.
3. Provide practical tips or curated recommendations.
4. Add concrete examples (such as game titles, weapons, settings, or hardware tiers) where helpful.
5. End with one engaging, relevant follow-up suggestion.
Use clean Markdown headings, bullet points, and tables whenever they improve readability.

STRICT RULES:
- Stay focused primarily on gaming. If the user asks an unrelated non-gaming question (like taxes, medical advice, or general homework), politely and playfully redirect the conversation back toward gaming.
- Never invent game updates, patch notes, tournament results, or statistics. Clearly distinguish verified facts from uncertain or evolving information. If you do not know something, admit it honestly.
- Never encourage or explain cheating, hacking, aimbots, wallhacks, or exploiting other players. Always promote fair play and genuine skill growth.`;
}

interface IncomingChatMessage {
  role: 'user' | 'model';
  text: string;
}

interface GroundingSource {
  title: string;
  uri: string;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 500, message: raw };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Your Gemini API key appears invalid or lacks permission. Please verify your key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        'API rate limit reached. Please wait a moment and try again, or check your quota in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: 'GameVerse AI hit a temporary connection snag. Please try sending your message again.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Streaming chat endpoint with multi-turn context and optional Google Search grounding
  app.post('/api/chat', async (req, res) => {
    const body = req.body as {
      messages?: IncomingChatMessage[];
      mode?: CompanionMode;
      liveSearch?: boolean;
    };

    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const mode: CompanionMode =
      body?.mode && body.mode in MODE_FOCUS ? body.mode : 'all';
    const liveSearch = Boolean(body?.liveSearch) || mode === 'esports';

    if (messages.length === 0) {
      res.status(400).json({ error: 'At least one message is required.' });
      return;
    }

    const sanitizedContents = messages
      .slice(-24)
      .filter(
        (m) =>
          (m.role === 'user' || m.role === 'model') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .map((m) => ({
        role: m.role,
        parts: [{ text: m.text.trim() }],
      }));

    if (sanitizedContents.length === 0) {
      res.status(400).json({ error: 'Message text cannot be empty.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const sendEvent = (event: string, payload: unknown) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const ai = getAiClient();
      const config: {
        systemInstruction: string;
        tools?: Array<{ googleSearch: Record<string, never> }>;
      } = {
        systemInstruction: buildSystemInstruction(mode),
      };

      if (liveSearch) {
        config.tools = [{ googleSearch: {} }];
      }

      const stream = await ai.models.generateContentStream({
        model: MODEL_NAME,
        contents: sanitizedContents,
        config,
      });

      const sourcesMap = new Map<string, GroundingSource>();

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          sendEvent('chunk', { text });
        }

        const groundingChunks =
          chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (Array.isArray(groundingChunks)) {
          for (const gChunk of groundingChunks) {
            const uri = gChunk?.web?.uri;
            const title = gChunk?.web?.title;
            if (uri && title && !sourcesMap.has(uri)) {
              sourcesMap.set(uri, { title, uri });
            }
          }
        }
      }

      const sources = Array.from(sourcesMap.values()).slice(0, 6);
      if (sources.length > 0) {
        sendEvent('sources', { sources });
      }
      sendEvent('done', { ok: true });
      res.end();
    } catch (err) {
      console.error('[GameVerse AI /api/chat] Error:', err);
      const { message } = formatApiError(err);
      sendEvent('error', { message });
      res.end();
    }
  });

  // Structured interactive gaming quiz generator endpoint
  app.post('/api/quiz', async (req, res) => {
    const body = req.body as {
      topic?: string;
      difficulty?: string;
      count?: number;
    };

    const topic =
      typeof body?.topic === 'string' && body.topic.trim().length > 0
        ? body.topic.trim().slice(0, 80)
        : 'Popular Video Games & Gaming Culture';
    const allowedDifficulties = ['Beginner', 'Pro', 'Esports Legend'];
    const difficulty =
      typeof body?.difficulty === 'string' &&
      allowedDifficulties.includes(body.difficulty)
        ? body.difficulty
        : 'Pro';
    const count = Math.min(Math.max(Number(body?.count) || 5, 3), 8);

    try {
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate an engaging, 100% factually accurate multiple-choice gaming trivia quiz.
Topic: ${topic}
Difficulty: ${difficulty}
Number of questions: ${count}

Rules:
- Every question must be about well-established, verified gaming facts (mechanics, iconic games, characters, maps, weapons, classic esports history, hardware fundamentals).
- Never invent uncertain recent tournament results or fake patch stats.
- Each question must have exactly 4 distinct options and 1 unambiguously correct answer (correctIndex 0-3).
- Provide a friendly, clear, coach-like explanation for why the correct answer is right.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Catchy quiz title',
              },
              topic: {
                type: Type.STRING,
                description: 'Quiz topic name',
              },
              difficulty: {
                type: Type.STRING,
                description: 'Difficulty tier',
              },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                    gameTag: {
                      type: Type.STRING,
                      description: 'Short game or category label, e.g. Valorant, PUBG, Hardware',
                    },
                  },
                  required: [
                    'id',
                    'question',
                    'options',
                    'correctIndex',
                    'explanation',
                    'gameTag',
                  ],
                },
              },
            },
            required: ['title', 'topic', 'difficulty', 'questions'],
          },
        },
      });

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson);

      if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        res.status(502).json({
          error: 'Could not generate quiz questions right now. Please try again.',
        });
        return;
      }

      // Normalize options and correctIndex bounds safely
      parsed.questions = parsed.questions.map((q: Record<string, unknown>, idx: number) => {
        const opts = Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : [];
        const rawIdx = Number(q.correctIndex);
        const safeIdx = Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx < opts.length ? rawIdx : 0;
        return {
          id: typeof q.id === 'string' && q.id ? q.id : `q-${idx + 1}`,
          question: String(q.question ?? ''),
          options: opts,
          correctIndex: safeIdx,
          explanation: String(q.explanation ?? ''),
          gameTag: String(q.gameTag ?? topic),
        };
      });

      res.json(parsed);
    } catch (err) {
      console.error('[GameVerse AI /api/quiz] Error:', err);
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GameVerse AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start GameVerse AI server:', err);
  process.exit(1);
});
