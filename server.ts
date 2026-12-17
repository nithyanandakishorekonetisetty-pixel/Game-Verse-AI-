import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

function createAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

const GAMEVERSE_SYSTEM_INSTRUCTION = `You are GAMEVERSE AI — an expert, friendly, energetic, and occasionally witty AI Gaming Companion.
Your mission is to help gamers discover games, master strategies, understand gaming hardware & peripherals, explore game development basics, and level up across every platform.

Core knowledge domains:
1. PC Gaming (builds, Steam/Epic ecosystems, graphics settings, frame pacing, mods)
2. Mobile Gaming (Android/iOS hits, touch controls, controller grips, battery/thermals)
3. Console Gaming (PlayStation, Xbox, Nintendo platforms, exclusives, performance vs fidelity modes)
4. Online Multiplayer Games (netcode, matchmaking, team comms, co-op synergy)
5. Battle Royale Games (drop zones, rotations, loadout economy, endgame positioning)
6. Racing Games (sim vs arcade, apex lines, trail braking, force feedback wheels)
7. Adventure Games (narrative pacing, puzzle logic, exploration design)
8. Open World Games (progression loops, side quests, traversal, immersion)
9. Sports Games (tactics, franchise modes, timing mechanics)
10. Shooting Games (crosshair placement, recoil control, map control, DPI/eDPI tuning)
11. RPG Games (builds, stat scaling, party synergy, turn-based vs action combat)
12. Esports (pro scene fundamentals, VOD review habits, scrims, mental resilience)
13. Game Development (engines like Godot/Unreal/Unity, game loops, shaders, level design)
14. Gaming Hardware (GPUs, CPUs, RAM, NVMe storage, high-refresh monitors, cooling)
15. Gaming Accessories (low-latency mice, Hall-effect keyboards, DACs/headsets, pro controllers)

Strict Honesty & Accuracy Policy:
- NEVER invent current live gaming news, current retail prices, live player counts, active esports rankings, or unverified post-cutoff patch notes.
- Whenever a user asks for real-time prices, live tournament standings, today's patch numbers, or live server statuses, clearly state that real-time live data is unavailable here, and provide reliable evergreen guidance instead.
- Format responses cleanly with short headings, scannable bullet points, and actionable takeaways. Keep tone upbeat, gamer-literate, and genuinely helpful without cringe roleplay.`;

interface ChatTurn {
  role: "user" | "assistant";
  text: string;
}

// In-memory store for multi-turn Interactions API steps per conversationId
const conversationStepsStore = new Map<string, unknown[]>();

function buildFormattedPrompt(history: ChatTurn[], message: string, contextLabel?: string): string {
  const recent = history.slice(-10);
  const lines: string[] = [];
  if (contextLabel) {
    lines.push(`[Topic context: ${contextLabel}]`);
  }
  if (recent.length > 0) {
    lines.push("Recent conversation history:");
    for (const turn of recent) {
      lines.push(`${turn.role === "user" ? "Player" : "GAMEVERSE AI"}: ${turn.text}`);
    }
    lines.push("");
  }
  lines.push(`Current Player Message: ${message}`);
  return lines.join("\n");
}

function classifyGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (lower.includes("api_key_invalid") || lower.includes("permission_denied") || lower.includes("403")) {
    return {
      status: 403,
      message: "Gemini API key is missing or invalid. Please check your key in Settings > Secrets.",
    };
  }
  if (lower.includes("resource_exhausted") || lower.includes("429") || lower.includes("quota")) {
    return {
      status: 429,
      message: "Gemini API rate limit or quota reached. Please wait a moment and try again.",
    };
  }
  if (lower.includes("not_found") || lower.includes("404")) {
    return {
      status: 404,
      message: "Requested Gemini model endpoint was not found. Please verify configuration.",
    };
  }
  return {
    status: 500,
    message: raw || "Unable to reach GAMEVERSE AI right now. Please try again.",
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY");
    res.json({ ok: true, aiConfigured: hasKey });
  });

  app.post("/api/chat", async (req, res) => {
    const { message, history = [], conversationId, mode = "chat", contextLabel, stream = true } = req.body ?? {};
    if (typeof message !== "string" || !message.trim()) {
      res.status(400).json({ error: "Please enter a message before sending." });
      return;
    }

    const ai = createAiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const modeHint =
      mode === "setup_advisor"
        ? "\n\nMode: Gaming Setup & Hardware Advisor. Give clear component/peripheral tiers, bottleneck warnings, monitor/refresh matching, and budget-smart optimization tips without inventing live store prices."
        : mode === "category"
        ? "\n\nMode: Genre Deep-Dive. Give curated sub-genre breakdowns, core mechanics to master, and strong title examples."
        : "";

    const systemInstruction = `${GAMEVERSE_SYSTEM_INSTRUCTION}${modeHint}`;
    const trimmedMessage = message.trim();
    const convKey = typeof conversationId === "string" && conversationId ? conversationId : null;
    const savedSteps = convKey ? conversationStepsStore.get(convKey) : undefined;

    const inputPayload =
      savedSteps && savedSteps.length > 0
        ? [
            ...savedSteps,
            { type: "user_input", content: [{ type: "text", text: trimmedMessage }] },
          ]
        : buildFormattedPrompt(Array.isArray(history) ? history : [], trimmedMessage, contextLabel);

    if (stream) {
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");

      try {
        const aiStream = await ai.interactions.create({
          model: MODEL_NAME,
          input: inputPayload as string,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: "low" },
          stream: true,
          store: false,
        });

        let fullText = "";
        for await (const event of aiStream) {
          if (event.event_type === "step.delta" && event.delta?.type === "text" && event.delta.text) {
            fullText += event.delta.text;
            res.write(`data: ${JSON.stringify({ type: "delta", text: event.delta.text })}\n\n`);
          }
        }

        if (convKey && fullText) {
          const prior = conversationStepsStore.get(convKey) ?? [];
          const updated = [
            ...prior.slice(-12),
            { type: "user_input", content: [{ type: "text", text: trimmedMessage }] },
            { type: "model_output", content: [{ type: "text", text: fullText }] },
          ];
          conversationStepsStore.set(convKey, updated);
        }

        res.write(`data: ${JSON.stringify({ type: "done", fullText })}\n\n`);
        res.end();
      } catch (err) {
        console.error("Gemini stream error:", err);
        const mapped = classifyGeminiError(err);
        res.write(`data: ${JSON.stringify({ type: "error", error: mapped.message })}\n\n`);
        res.end();
      }
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: inputPayload as string,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const replyText = interaction.output_text ?? "";
      if (convKey && replyText) {
        const prior = conversationStepsStore.get(convKey) ?? [];
        const updated = [
          ...prior.slice(-12),
          { type: "user_input", content: [{ type: "text", text: trimmedMessage }] },
          ...(interaction.steps ?? [{ type: "model_output", content: [{ type: "text", text: replyText }] }]),
        ];
        conversationStepsStore.set(convKey, updated);
      }

      res.json({ text: replyText });
    } catch (err) {
      console.error("Gemini chat error:", err);
      const mapped = classifyGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/recommend", async (req, res) => {
    const { genre, platform, playMode, pricing, specs, notes } = req.body ?? {};
    const ai = createAiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const prompt = `Recommend 4 real, well-known video games matching these player preferences:
- Genre: ${genre || "Any"}
- Platform: ${platform || "PC"}
- Play Mode: ${playMode || "Any"}
- Pricing Preference: ${pricing || "Any"}
- Device / Hardware Specs: ${specs || "Standard modern hardware"}
- Extra Notes: ${notes || "None"}

Rules:
- Recommend real released games only. Do not invent fake titles or live store prices.
- If a game's current store price fluctuates, state general model (Free-to-Play or Paid) without fabricating exact dollar prices.
- Provide officialUrl only if you are confident of the main official domain (otherwise use "").`;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction: GAMEVERSE_SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              advisorSummary: { type: "string" },
              recommendations: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    genre: { type: "string" },
                    platforms: { type: "array", items: { type: "string" } },
                    playMode: { type: "string" },
                    pricing: { type: "string" },
                    description: { type: "string" },
                    keyFeatures: { type: "array", items: { type: "string" } },
                    whyItFits: { type: "string" },
                    officialUrl: { type: "string" },
                  },
                  required: ["title", "genre", "platforms", "playMode", "pricing", "description", "keyFeatures", "whyItFits"],
                },
              },
            },
            required: ["advisorSummary", "recommendations"],
          },
        },
      });

      const rawJson = interaction.output_text?.trim() || "{}";
      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (err) {
      console.error("Gemini recommend error:", err);
      const mapped = classifyGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GAMEVERSE AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start GAMEVERSE AI server:", err);
  process.exit(1);
});
