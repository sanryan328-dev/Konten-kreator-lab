import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not defined. Gemini calls may fail.");
}

const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Robust Gemini execution helper with automatic retries and model fallback
async function generateContentWithRetry(params: {
  contents: any;
  config?: any;
}) {
  const models = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];
  let lastError: any = null;

  for (const model of models) {
    let retries = 2; // 3 attempts total per model
    while (retries >= 0) {
      try {
        console.log(`Calling Gemini API using model: ${model} (${retries} retries left)`);
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });
        return response;
      } catch (error: any) {
        lastError = error;
        console.error(`Error with model ${model} during generateContent:`, error);

        const errorMessage = String(error.message || "").toUpperCase();
        const errorStack = String(error.stack || "").toUpperCase();
        const errorStatus = error.status;
        const errorCause = error.cause ? String(error.cause.message || error.cause || "").toUpperCase() : "";

        // Check if the error is transient (e.g., rate limits, network timeouts, or high demand)
        const isTransient = 
          errorMessage.includes("503") || 
          errorMessage.includes("UNAVAILABLE") || 
          errorMessage.includes("RATE_LIMIT") || 
          errorMessage.includes("429") || 
          errorMessage.includes("TEMPORARY") ||
          errorMessage.includes("HIGH DEMAND") ||
          errorMessage.includes("TIMEOUT") ||
          errorMessage.includes("FETCH FAILED") ||
          errorStack.includes("TIMEOUT") ||
          errorStack.includes("FETCH") ||
          errorCause.includes("TIMEOUT") ||
          errorCause.includes("FETCH") ||
          errorStatus === 503 || 
          errorStatus === 429;

        if (isTransient && retries > 0) {
          retries--;
          const delay = 2000;
          console.warn(`Transient error encountered: "${error.message || error}". Retrying in ${delay / 1000} seconds...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        } else {
          // If not transient or no retries left for this model, break to try the fallback model (or fail)
          break;
        }
      }
    }
  }

  throw lastError || new Error("Failed to generate content with Gemini API (all models exhausted)");
}

// Endpoint 1: Brainstorm 3 distinct angles
app.post("/api/brainstorm", async (req, res) => {
  try {
    const { idea, niche, tone } = req.body;
    if (!idea || !niche || !tone) {
      return res.status(400).json({ error: "Missing required parameters: idea, niche, tone" });
    }

    const systemInstruction = `You are CreatorFlow AI, an elite vertical video content strategist (TikTok, Reels, Shorts).
Your task is to generate 3 distinct, highly specific content angles based on the user's raw idea, niche, and tone.
Avoid generic suggestions. Target a clear psychological trigger for each (e.g., Curiosity, FOMO, Relatability, Urgency).
Respond strictly in JSON format.`;

    const prompt = `Raw Idea: "${idea}"
Niche: "${niche}"
Content Tone/Style: "${tone}"

Generate exactly 3 unique, high-potential viral video angles. Make them extremely engaging and descriptive.`;

    const response = await generateContentWithRetry({
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            angles: {
              type: Type.ARRAY,
              description: "List of exactly 3 content angles",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  title: { type: Type.STRING, description: "Catchy Indonesian/English hybrid working title" },
                  trigger: { type: Type.STRING, description: "Psychological trigger targeted (e.g., Curiosity, FOMO, Relatability, Urgency)" },
                  summary: { type: Type.STRING, description: "Short description of the concept, scroll-stopper focus, and why it appeals to this audience" }
                },
                required: ["id", "title", "trigger", "summary"]
              }
            }
          },
          required: ["angles"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini API");
    }
    const data = JSON.parse(text.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Brainstorm error:", error);
    res.status(500).json({ error: error.message || "Failed to generate ideas" });
  }
});

// Endpoint 2: Develop selected angle into full 6-step viral package
app.post("/api/develop", async (req, res) => {
  try {
    const { idea, niche, tone, selectedAngle } = req.body;
    if (!idea || !niche || !tone || !selectedAngle) {
      return res.status(400).json({ error: "Missing required parameters" });
    }

    const systemInstruction = `You are CreatorFlow AI, an elite vertical video content strategist and short-form co-writer.
Develop the chosen angle into a complete, viral-ready production package including:
- STEP 2: Viral Research (3 SEO Keywords, Hook Strategy explanation, Retention Strategy pattern interrupt description)
- STEP 3: Full 2-column Script. Follow Hook (0-3s), Agitate/Body (4-25s), and CTA (26-35s) framework for a high-retention Reels/Shorts format (strictly maximum 35 seconds).
  IMPORTANT STYLE CONSTRAINT: Spoken Dialogue MUST be in natural, conversational casual Indonesian (bahasa santai/gaul, e.g., 'lu/gue/buat/aja/bikin/deh/gitu' - NEVER textbook or formal Indonesian like 'Anda/saya/adalah/untuk/saja'). Write EXACTLY how a highly engaging real human content creator talks. Keep sentences short, punchy, and lively.
- STEP 4: 2 SEO-Optimized Caption Options (Short & Punchy vs. Storytelling), naturally integrating SEO keywords in the first 2 lines. Include clear save/share CTA.
- STEP 5: Exactly 5-7 hybrid hashtags (2 Macro, 2 Micro, 1-2 Content-specific). Do NOT use generic spam tags like #fyp or #viral.
- STEP 6: 2 Pinned Comment options (Option A: Polarizing discussion starter, Option B: Value-packed or Loop Builder pointing back to video detail to drive re-watches).

Respond strictly in JSON format matching the schema.`;

    const prompt = `Raw Idea: "${idea}"
Niche: "${niche}"
Tone: "${tone}"
Chosen Angle Title: "${selectedAngle.title}"
Chosen Angle Trigger: "${selectedAngle.trigger}"
Chosen Angle Description: "${selectedAngle.summary}"

Produce the highly detailed production package for this selected angle. Make sure the spoken dialogue is completely natural Indonesian slang/casual speech.`;

    const response = await generateContentWithRetry({
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            seoKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 3 high-volume search terms related to the topic"
            },
            hookStrategy: {
              type: Type.STRING,
              description: "Scroll-stopping script hook explanation for the first 3 seconds"
            },
            retentionStrategy: {
              type: Type.STRING,
              description: "Mid-video pattern interrupt suggestion (visual shift, sudden question, zoom-in, sound shift) to keep viewers hooked"
            },
            script: {
              type: Type.ARRAY,
              description: "2-column script matching Hook (0-3s), Body (4-25s), and CTA (26-35s) blocks",
              items: {
                type: Type.OBJECT,
                properties: {
                  timeRange: { type: Type.STRING, description: "e.g., '0-3s', '4-12s', '13-25s', '26-35s'" },
                  visualCue: { type: Type.STRING, description: "Visual or audio cue (e.g., zoom-in, sound effect, gesture, text on screen)" },
                  spokenDialogue: { type: Type.STRING, description: "Spoken dialogue in highly conversational Indonesian (bahasa santai/gaul/natural)" }
                },
                required: ["timeRange", "visualCue", "spokenDialogue"]
              }
            },
            captionShort: {
              type: Type.STRING,
              description: "Short & Punchy caption option blending keywords and clear save/share CTA"
            },
            captionStory: {
              type: Type.STRING,
              description: "Storytelling caption option starting with keyword hooks, detailing the narrative, and clear CTA"
            },
            hashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Exactly 5-7 hybrid hashtags (2 Macro, 2 Micro, 1-2 Content-specific)"
            },
            commentPolarizing: {
              type: Type.STRING,
              description: "Option A: Polarizing or discussion starter pinned comment to spark debate"
            },
            commentValue: {
              type: Type.STRING,
              description: "Option B: Value or loop builder pinned comment (e.g., pointing back to a detail in the video that prompts a re-watch)"
            }
          },
          required: [
            "seoKeywords",
            "hookStrategy",
            "retentionStrategy",
            "script",
            "captionShort",
            "captionStory",
            "hashtags",
            "commentPolarizing",
            "commentValue"
          ]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini API during package development");
    }
    const data = JSON.parse(text.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Develop error:", error);
    res.status(500).json({ error: error.message || "Failed to develop angle" });
  }
});

// Serve frontend assets and start server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CreatorFlow AI server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server startup failed:", err);
});
