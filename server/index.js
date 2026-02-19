require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_KEY = process.env.GEMINI_API_KEY;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*';

if (!GEMINI_KEY) {
  console.error('Missing GEMINI_API_KEY in environment. Copy .env.example to .env and set GEMINI_API_KEY.');
}

app.use(helmet());
app.use(express.json({ limit: '50kb' }));
app.use(cors({ origin: CLIENT_ORIGIN }));

// Basic rate limiter
const limiter = rateLimit({ windowMs: 60 * 1000, max: 60 });
app.use(limiter);

// Simple in-memory cache
const cache = new Map();
function cacheGet(key){ const e = cache.get(key); if(!e) return null; if(e.expires < Date.now()){ cache.delete(key); return null } return e.value }
function cacheSet(key, val, ttl=300000){ cache.set(key, { value: val, expires: Date.now()+ttl }) }

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

function buildPrompt(topic, lang){
  return `You are an expert ${lang} developer.\nGenerate ONLY the code for ${topic} in ${lang} language. No explanations, no comments, no markdown, no backticks. Return only the code.`;
}

app.post('/api/generate', async (req, res) => {
  try{
    const { topic, language } = req.body || {};
    if (!topic || !language) return res.status(400).json({ error: 'Missing topic or language' });
    const key = `g:${topic}:${language}`;
    const cached = cacheGet(key);
    if (cached) return res.json({ output: cached, cached: true });

    const prompt = buildPrompt(topic, language);
    const body = { contents: [{ parts: [{ text: prompt }] }] };

    const resp = await axios.post(`${GEMINI_URL}?key=${GEMINI_KEY}`, body, { timeout: 30000 });
    const data = resp.data;
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || data?.output || null;
    if (!text) return res.status(502).json({ error: 'No response from LLM' });
    let code = String(text).trim();
    const m = code.match(/```(?:\w+)?\s*([\s\S]*?)```/);
    if (m) code = m[1].trim();

    // Basic sanitization: remove accidental system tokens
    if (/password|secret|api_key|private_key/i.test(code)){
      return res.status(400).json({ error: 'Output contains disallowed content' });
    }

    cacheSet(key, code, 1000 * 60 * 5);
    res.json({ output: code });
  }catch(err){
    console.error('Generate error', err.message || err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Serve static files for convenience (optional)
app.use('/', express.static(path.join(__dirname, '..')));

app.listen(PORT, ()=> console.log(`Proxy server listening on ${PORT}`));
