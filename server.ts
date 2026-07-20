import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";

// Mock PHP backend state for AI Studio preview
const mockDbFile = path.join(process.cwd(), "mock_db.json");

function getMockDb() {
  if (fs.existsSync(mockDbFile)) {
    return JSON.parse(fs.readFileSync(mockDbFile, "utf-8"));
  }
  return {};
}

function saveMockDb(data: any) {
  fs.writeFileSync(mockDbFile, JSON.stringify(data, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // API endpoints
  app.post("/api/review-image", async (req, res) => {
    try {
      const { imageBase64, brandRules } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: "Image is required" });
      }

      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY environment variable is missing.");
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // imageBase64 could be like "data:image/jpeg;base64,....."
      const parts = imageBase64.split(",");
      const data = parts.length === 2 ? parts[1] : parts[0];
      const mimeTypeMatch = imageBase64.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
      const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : "image/jpeg";

      const prompt = `You are a brand compliance AI. Please review the provided image against the following brand rules:
Brand Rules:
${JSON.stringify(brandRules, null, 2)}
Analyze the image carefully and tell me if anything is out of the standard according to these rules. Support your answer with a detailed report.
Provide a clear, easy-to-read compliance report in Portuguese.
If everything is fine, acknowledge it. If not, list the specific violations.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: {
          parts: [
            {
              inlineData: {
                data: data,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      res.json({ report: response.text });
    } catch (error: any) {
      console.error("Error analyzing image:", error);
      res.status(500).json({ error: error.message || "Failed to analyze image" });
    }
  });

  // Mock API.php endpoint for AI Studio Preview
  app.all("/api.php", (req, res) => {
    const endpoint = req.query.endpoint as string;
    if (!endpoint) {
      return res.status(400).json({ error: "Missing endpoint parameter" });
    }

    const db = getMockDb();

    if (req.method === "GET") {
      res.json(db[endpoint] || []);
    } else if (req.method === "POST" || req.method === "PUT") {
      db[endpoint] = req.body;
      saveMockDb(db);
      res.json({ success: true });
    } else if (req.method === "OPTIONS") {
      res.status(200).send();
    } else {
      res.status(405).json({ error: "Method not allowed" });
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
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
