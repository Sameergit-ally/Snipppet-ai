// Snippet AI Backend — Groq API Proxy
// API key stored securely in .env — never exposed to browser
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const GROQ_KEY = process.env.GROQ_API_KEY;
if (!GROQ_KEY) {
  console.error('[snippet-ai] ERROR: GROQ_API_KEY not set in .env. Exiting.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type'] }));
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname)));

// ── Health check ──
app.get('/api/health', (_req, res) => res.json({ status: 'ok', model: 'groq/llama-3.3-70b-versatile' }));

// ── Groq code-generation proxy ──
app.post('/api/generate', async (req, res) => {
  const { prompt } = req.body || {};

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: { message: 'A non-empty prompt is required.' } });
  }

  const body = {
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: [
          'You are an elite programming assistant with 20 years of experience.',
          'Rules:',
          '- Output ONLY raw code, no markdown fences, no triple backticks, no language tags.',
          '- Add clear inline comments explaining key logic.',
          '- Use best practices and modern syntax for the requested language.',
          '- Handle edge cases and errors properly.',
          '- If writing a function, add a usage example at the bottom as a comment.',
        ].join('\n')
      },
      {
        role: 'user',
        content: prompt.trim()
      }
    ],
    temperature: 0.25,
    max_tokens: 4096,
    top_p: 0.9,
    stream: false
  };

  try {
    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_KEY}`
      },
      body: JSON.stringify(body)
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      console.error('[snippet-ai] Groq error:', upstream.status, JSON.stringify(data).slice(0, 300));
      return res.status(upstream.status).json(data);
    }

    // Groq uses OpenAI format: choices[0].message.content
    return res.json(data);

  } catch (err) {
    console.error('[snippet-ai] Groq proxy error:', err.message);
    return res.status(502).json({ error: { message: 'Upstream Groq request failed.' } });
  }
});

// ── SPA fallback ──
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.listen(PORT, () => {
  console.log(`\n✨ Snippet AI server running → http://localhost:${PORT}`);
  console.log(`   Model: llama-3.3-70b-versatile (Groq)\n`);
});
