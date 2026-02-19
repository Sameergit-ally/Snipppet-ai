// Node.js utility script — run separately with: node chat.js
// This is a backend utility for testing the Gemini API
// Do NOT use API keys in production code. Set GEMINI_KEY in .env instead.

const { GoogleGenerativeAI } = require("@google/generative-ai");

// Get API key from environment variable
const apiKey = process.env.GEMINI_KEY;
if (!apiKey) {
  console.error('Error: GEMINI_KEY environment variable not set.');
  console.log('Set your API key in .env file or as an environment variable.');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

async function startChat() {
  const chat = model.startChat({
    history: [
      {
        role: "user",
        parts: [{ text: "Hello, main Preet hoon." }],
      },
      {
        role: "model",
        parts: [{ text: "Namaste Preet! Main aapki kaise madad kar sakta hoon?" }],
      },
    ],
  });

  const msg = "Mera naam kya hai aur hum kya kar rahe hain?";
  const result = await chat.sendMessage(msg);
  console.log(result.response.text());
}

startChat().catch(console.error);
