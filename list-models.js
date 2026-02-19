// Node.js utility script — run separately with: node list-models.js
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

async function listModels() {
  try {
    const models = await genAI.listModels();
    console.log("Available Models:");
    models.forEach((model) => {
      console.log(`- ${model.name}`);
    });
  } catch (error) {
    console.error("Error listing models:", error.message);
  }
}

listModels();
