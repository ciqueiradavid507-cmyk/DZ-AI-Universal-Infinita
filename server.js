const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100
}));

app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    project: "DZ AI UNIVERSAL INFINITA",
    version: "1.0.0"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Digite uma mensagem válida."
      });
    }

    if (!process.env.AI_API_KEY) {
      return res.status(503).json({
        error: "A inteligência artificial ainda não foi configurada."
      });
    }

    const response = await fetch(
      process.env.AI_API_URL || "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.AI_API_KEY}`
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "Você é a DZ AI UNIVERSAL INFINITA, uma assistente útil, clara e responsável. Responda em português brasileiro."
            },
            {
              role: "user",
              content: message.slice(0, 8000)
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "Não foi possível obter resposta da IA."
      });
    }

    res.json({
      reply: data.choices?.[0]?.message?.content || "Não foi possível gerar uma resposta."
    });

  } catch (error) {
    res.status(500).json({
      error: "Erro interno no servidor."
    });
  }
});

app.listen(PORT, () => {
  console.log(`DZ AI UNIVERSAL INFINITA rodando na porta ${PORT}`);
});
