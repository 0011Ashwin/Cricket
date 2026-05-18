import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || "3000", 10);

// Increase limit for image uploads
app.use(express.json({ limit: '50mb' }));

async function startServer() {
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API routes
  app.post("/api/analyze", async (req, res) => {
    try {
      const { image, query } = req.body;

      if (!image) {
        return res.status(400).json({ error: "No image provided" });
      }

      // Prepare image for Gemini
      const base64Data = image.split(',')[1] || image;
      
      const prompt = `You are "CricOracle," an elite, autonomous cricket tactical analyst. 
      Analyze the provided cricket match image and answer the user's query: "${query || "Analyze the tactical state of this match."}"
      
      Provide your response in the following JSON format:
      {
        "visual_context": "A brief, 1-sentence summary of the exact field setup or match state detected in the image.",
        "tactical_breakdown": "A 2-3 sentence strategic analysis answering the user's specific question.",
        "gamification_poll": {
          "question": "A micro-prediction question for the user based on your analysis (e.g., 'Will the batsman attack the deep point gap on the next ball?')",
          "option_a": "Yes, aggressive play",
          "option_b": "No, defensive rotation"
        }
      }`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Data
                }
              }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["visual_context", "tactical_breakdown", "gamification_poll"],
            properties: {
              visual_context: { type: Type.STRING },
              tactical_breakdown: { type: Type.STRING },
              gamification_poll: {
                type: Type.OBJECT,
                required: ["question", "option_a", "option_b"],
                properties: {
                  question: { type: Type.STRING },
                  option_a: { type: Type.STRING },
                  option_b: { type: Type.STRING }
                }
              }
            }
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      res.json(result);
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ error: "Failed to analyze match image" });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
