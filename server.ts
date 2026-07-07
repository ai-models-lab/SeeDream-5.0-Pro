import express from 'express';
import { GoogleGenAI } from "@google/genai";
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '50mb' }));

// Lazy initializer for GoogleGenAI to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not configured in the environment settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST API Endpoints

// 1. Generate Image
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, aspectRatio = "1:1", imageSize = "1K", model = "gemini-3.1-flash-lite-image" } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getAiClient();

    // Call generateContent with image model and configuration
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio,
          imageSize
        }
      }
    });

    let imageUrl = null;
    let textOutput = "";

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          imageUrl = `data:image/png;base64,${base64EncodeString}`;
        } else if (part.text) {
          textOutput += part.text;
        }
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ 
        error: "No image was returned by the model. Check if your prompt violates safety filters.",
        text: textOutput 
      });
    }

    res.json({ imageUrl, text: textOutput });
  } catch (error: any) {
    console.error("API /api/generate-image error:", error);
    res.status(500).json({ error: error.message || "Failed to generate image" });
  }
});

// 2. Edit Image (Image-to-Image / Inpainting)
app.post('/api/edit-image', async (req, res) => {
  try {
    const { image, prompt, model = "gemini-3.1-flash-lite-image" } = req.body;
    
    if (!image) {
      return res.status(400).json({ error: "Base image (base64 string) is required for editing" });
    }
    if (!prompt) {
      return res.status(400).json({ error: "Prompt instruction is required for editing" });
    }

    const ai = getAiClient();

    // Clean base64 header if present
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    // Extract mime type
    const mimeMatch = image.match(/^data:(image\/\w+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : "image/png";

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          },
          {
            text: prompt
          }
        ]
      }
    });

    let imageUrl = null;
    let textOutput = "";

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          imageUrl = `data:image/png;base64,${base64EncodeString}`;
        } else if (part.text) {
          textOutput += part.text;
        }
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ 
        error: "No image was returned by the editing model.", 
        text: textOutput 
      });
    }

    res.json({ imageUrl, text: textOutput });
  } catch (error: any) {
    console.error("API /api/edit-image error:", error);
    res.status(500).json({ error: error.message || "Failed to edit image" });
  }
});

// 3. Prompt Optimizer / Enhancer
app.post('/api/enhance-prompt', async (req, res) => {
  try {
    const { prompt, style = "cinematic" } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getAiClient();

    const systemInstruction = `You are SeeDream 5.0 Pro's Advanced Prompt Optimization Agent.
Your job is to transform the user's raw, simple image prompt into an incredibly detailed, descriptive prompt optimized for AI Text-to-Image models.
Formulate the prompt in English. Enrich it based on the style requested: "${style}".
Incorporate high-quality cinematic properties, material surface textures, professional lighting conditions (e.g. "soft volumetric sunlight, dramatic warm rim lighting, dust motes floating"), and photorealistic camera settings (e.g. "captured on 85mm cinematic lens, f/1.4, raytraced reflections").
Crucially, keep the final description cohesive and physical-consistent.
Do NOT write any conversational fluff, introduction, or markdown boxes. Output only the final optimized prompt text directly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.85,
      }
    });

    res.json({ enhancedPrompt: response.text });
  } catch (error: any) {
    console.error("API /api/enhance-prompt error:", error);
    res.status(500).json({ error: error.message || "Failed to enhance prompt" });
  }
});

// Serve built static assets in production
const isProd = process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'prod';

if (isProd) {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
} else {
  // In development, let's load Vite middleware
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[SeeDream 5.0 Server] Running on http://0.0.0.0:${PORT} in ${isProd ? 'Production' : 'Development'} mode.`);
});
