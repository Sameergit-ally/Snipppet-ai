// Galaxy Code Backend Server — Proxies requests to Gemini API
require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const path    = require('path');

// Fail fast if the API key is missing
const GEMINI_KEY = process.env.GEMINI_KEY;
if (!GEMINI_KEY) {
  console.error('[galaxy-code] ERROR: GEMINI_KEY is not set in .env. Exiting.');
  process.exit(1);
}

const app  = express();
const PORT = process.env.PORT || 3000;

// ---- Middleware ----
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json({ limit: '2mb' }));

// ---- Static frontend ----
app.use(express.static(path.join(__dirname)));

// ---- Health check ----
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// ---- Gemini proxy ----
app.post('/api/generate', async (req, res) => {
  const { prompt } = req.body || {};

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: { message: 'A non-empty prompt is required.' } });
  }

  const geminiUrl =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${GEMINI_KEY}`;

  const body = {
    systemInstruction: {
      parts: [{
        text: 'You are an expert programming assistant. Always output only clean, production-ready code with helpful inline comments. Never include markdown fences, triple backticks, or language tags in your output. Output raw code only.'
      }]
    },
    contents: [{
      parts: [{ text: prompt.trim() }]
    }],
    generationConfig: {
      temperature:      0.3,
      topP:             0.8,
      topK:             40,
      maxOutputTokens:  4096
    }
  };

  try {
    const upstream = await fetch(geminiUrl, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body)
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      console.error('[galaxy-code] Gemini error:', upstream.status, JSON.stringify(data).slice(0, 300));
      return res.status(upstream.status).json(data);
    }

    return res.json(data);
  } catch (err) {
    console.error('[galaxy-code] Gemini proxy error:', err.message);
    return res.status(502).json({ error: { message: 'Upstream request to Gemini failed.' } });
  }
});

// ---- SPA fallback ----
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Galaxy Code server running on http://localhost:${PORT}`);
});
