// Node.js utility script — run separately with: node joke.js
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

async function run() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = "Bhai, ek mast sa joke sunao coding ke upar.";
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log("AI ka Jawab:");
    console.log(text);
  } catch (error) {
    console.error("Oops! Error aa gaya:", error.message);
  }
}

run();
