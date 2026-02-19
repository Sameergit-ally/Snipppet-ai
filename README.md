# Galaxy Code — AI Code Generator with Secure Backend

A browser-based AI code generator that uses the Google Gemini API to generate code snippets in multiple programming languages (Python, JavaScript, TypeScript, Java, Go, C++, Rust, HTML, CSS).

## Features

- 🚀 **9 Programming Languages**: Python, JavaScript, TypeScript, Java, Go, C++, Rust, HTML, CSS
- 🔐 **Secure Backend**: API key protected via backend proxy (never exposed to frontend)
- 🎨 **Modern UI**: Galaxy-themed interface with smooth animations
- 💾 **Copy & Download**: Copy code to clipboard or download as file
- 📱 **Mobile Responsive**: Works beautifully on desktop and mobile devices
- 🎯 **Mind Sharpener**: Tips for writing better prompts

## Security

⚠️ **IMPORTANT**: This project uses a **secure backend proxy** to protect your API key. The API key is **never** exposed to the browser.

- API keys are loaded from `.env` file on the server
- Frontend calls `/api/generate` endpoint (not Gemini directly)
- Your API key stays safe on your backend server

## Setup

### 1. Get Your Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com)
2. Click "Get API Key"
3. Create a new API key
4. Copy your API key

### 2. Install Dependencies

```bash
npm install
```

This installs:
- `express` — Backend server
- `cors` — Handle cross-origin requests
- `dotenv` — Load environment variables from .env
- `@google/generative-ai` — Gemini API client

### 3. Set Up Environment Variables

Create a `.env` file in the project root:

```bash
GEMINI_KEY=your_gemini_api_key_here
PORT=3000
```

**Do NOT commit `.env` to git** — it's already in `.gitignore`.

### 4. Run the Server

```bash
npm start
```

The app will run on `http://localhost:3000`

### 5. Use the App

- Enter a prompt (e.g., "Python function to reverse a string")
- Select a programming language
- Click "Generate"
- Copy or download the generated code

## Utility Scripts

These are Node.js scripts for testing the Gemini API directly:

```bash
# Run individual scripts
node chat.js        # Test chat functionality
node joke.js        # Generate a coding joke
node joke-rest.js   # Test REST API directly
node list-models.js # List available Gemini models
```

⚠️ All scripts require `GEMINI_KEY` environment variable set.

## Project Structure

```
├── server.js              # Express backend (API proxy)
├── app.js                 # Frontend JavaScript logic
├── index.html             # Frontend HTML
├── style.css              # Frontend styles
├── package.json           # Dependencies
├── .env                   # Environment variables (git-ignored)
├── .gitignore             # Git ignore rules
├── chat.js                # Utility: Chat demo
├── joke.js                # Utility: Joke generator
├── joke-rest.js           # Utility: REST API test
└── list-models.js         # Utility: List models
```

## API Documentation

### POST /api/generate

Generate code using the Gemini API.

**Request:**
```json
{
  "prompt": "Python function to calculate factorial"
}
```

**Response:**
```json
{
  "candidates": [
    {
      "content": {
        "parts": [
          {
            "text": "def factorial(n):\\n    if n <= 1:\\n        return 1\\n    return n * factorial(n - 1)"
          }
        ]
      }
    }
  ]
}
```

## Troubleshooting

### "API key not configured" error
- Make sure `.env` file exists in the project root
- Check that `GEMINI_KEY=...` is set in `.env`
- Restart the server after updating `.env`

### CORS errors
- These should be handled by the backend proxy
- Check that the server is running on the correct port
- Verify `Access-Control-Allow-Origin` headers

### API returns errors
- Verify your API key is valid in [Google AI Studio](https://aistudio.google.com)
- Check that you have quota remaining
- Review error message in browser console

## Notes

- **Deprecated Model**: Old code used `text-bison-001` (deprecated). This project uses `gemini-1.5-flash`.
- **Demo Fallback**: If the API fails, the app shows example code snippets
- **Input Validation**: Prompts must be at least 3 characters long
- **Code Cleanup**: Markdown code fences are automatically removed from responses

## License

ISC
