import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();
const PORT = 3000;
app.use(express.json());

const DB_FILE_PATH = path.join(process.cwd(), "db_simulation.json");

// Helper to read simulated MySQL table from local JSON file
function readDB(): any[] {
  try {
    if (!fs.existsSync(DB_FILE_PATH)) {
      // Seed with some neat inicial realistic data
      const initialData = [
        {
          id: 1,
          user_id: 1,
          amount: 35000,
          category: "Food & Beverage",
          description: "Makan bakso sama es teh",
          created_at: "2026-06-22 12:45:00"
        },
        {
          id: 2,
          user_id: 1,
          amount: 50000,
          category: "Shopping",
          description: "Beli pulsa internet telkomsel",
          created_at: "2026-06-22 13:10:00"
        }
      ];
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const raw = fs.readFileSync(DB_FILE_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

// Helper to write simulated MySQL table
function writeDB(data: any[]) {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error("Gagal menulis database simulasi:", e);
  }
}

// Initialize server-side Gemini AI Client with standard user-agent
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    }
  }
});

// API ROUTE: Fetch all transactions
app.get("/api/transactions", (req, res) => {
  const list = readDB();
  // Sort by latest created_at descending
  const sorted = [...list].sort((a, b) => b.id - a.id);
  res.json(sorted);
});

// API ROUTE: Process and Save transaction using Structured Gemini API Content Generation
app.post("/api/transactions", async (req: express.Request, res: express.Response) => {
  const { text } = req.body;

  if (!text || typeof text !== "string") {
    res.status(400).json({ success: false, error: "Input teks pengeluaran tidak valid!" });
    return;
  }

  try {
    // Call Gemini using structured JSON schema
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Harap analisa teks pengeluaran uang berikut ini dan pecahkan menjadi data nominal terstruktur: "${text}"`,
      config: {
        systemInstruction: "You are an expert bilingual financial extractor companion. Convert Indonesian terms like '35rb', 'goceng', '100 rebu' to numerical values.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: {
              type: Type.INTEGER,
              description: "Jumlah uang tunai atau nominal dalam rupiah (integer bulat tanpa desimal, sen, atau titik)."
            },
            category: {
              type: Type.STRING,
              description: "Kategori pengeluaran transaksi (Food & Beverage, Transport, Utilities, Entertainment, Shopping, Health, Education, Others)."
            },
            description: {
              type: Type.STRING,
              description: "Keterangan label singkat barang atau jasa yang dibeli (diubah menjadi format penulisan proper/rapi, contoh: 'Makan bakso dan es teh')."
            }
          },
          required: ["amount", "category", "description"]
        }
      }
    });

    const parsedText = response.text?.trim() || "";
    const parsedData = JSON.parse(parsedText);

    if (parsedData && typeof parsedData.amount === "number") {
      const records = readDB();
      const newId = records.length > 0 ? Math.max(...records.map(r => r.id)) + 1 : 1;
      
      const newTransaction = {
        id: newId,
        user_id: 1,
        amount: parsedData.amount,
        category: parsedData.category || "Others",
        description: parsedData.description || text,
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };

      records.push(newTransaction);
      writeDB(records);

      res.json({ success: true, data: parsedData });
    } else {
      res.status(500).json({ success: false, error: "Gagal memproses parsing dari respon AI. Silakan coba kembali dengan kalimat yang lebih eksplisit." });
    }
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ success: false, error: error.message || "Gagal terkoneksi dengan Gemini API." });
  }
});

// API ROUTE: Clear database transactions
app.delete("/api/transactions", (req, res) => {
  writeDB([]);
  res.json({ success: true, message: "MySQL simulation cleared" });
});

// Vite server development / production serving middleware
async function startServer() {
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
    console.log(`Server simulator Smart Money Tracker aktif di port ${PORT}`);
  });
}

startServer();
