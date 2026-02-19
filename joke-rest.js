// Node.js utility script — run separately with: node joke-rest.js
// This is a backend utility for testing the Gemini API via REST
// Do NOT use API keys in production code. Set GEMINI_KEY in .env instead.

// Get API key from environment variable
const apiKey = process.env.GEMINI_KEY;
if (!apiKey) {
  console.error('Error: GEMINI_KEY environment variable not set.');
  console.log('Set your API key in .env file or as an environment variable.');
  process.exit(1);
}

const model = "gemini-1.5-flash";

async function generateContent() {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: "Bhai, ek mast sa joke sunao coding ke upar.",
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    
    if (response.ok) {
      console.log("AI ka Jawab:");
      console.log(data.candidates[0].content.parts[0].text);
    } else {
      console.error("Error:", data.error?.message || JSON.stringify(data));
    }
  } catch (error) {
    console.error("Oops! Error aa gaya:", error.message);
  }
}

generateContent();
