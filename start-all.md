# How to Run Both Apps Simultaneously

Galaxy Code and Ballpit UI apps are configured to run on separate ports without conflicts.

## Setup (First Time Only)

```bash
# Install root dependencies (for Galaxy Code backend)
npm install

# Install ui-app dependencies
cd ui-app
npm install
cd ..
```

## Running Both Apps

Open **two separate terminal windows** and run these commands:

### Terminal 1 — Galaxy Code Backend (Port 3000)

```bash
npm start
```

This starts the Express backend server on **http://localhost:3000**
- Serves the Galaxy Code frontend
- Proxies API requests to Gemini API securely
- Loads API key from `.env` file

### Terminal 2 — Ballpit UI (Port 3001)

```bash
cd ui-app
npm run dev
```

This starts the Next.js dev server on **http://localhost:3001**
- Runs the Ballpit UI with hot reload
- Independent from Galaxy Code

## Access the Apps

- **Galaxy Code**: Open browser to http://localhost:3000
- **Ballpit UI**: Open browser to http://localhost:3001

## Configuration

### Galaxy Code (.env file)

Create a `.env` file in the root directory:

```env
GEMINI_KEY=your_actual_api_key_here
PORT=3000
```

Get your API key from [Google AI Studio](https://aistudio.google.com)

### Ballpit UI

The dev port is automatically configured to 3001 in `ui-app/package.json`:

```json
"scripts": {
  "dev": "next dev -- --port 3001"
}
```

## Troubleshooting

### Port Already in Use

If port 3000 or 3001 is already in use:

**For Galaxy Code (change in server.js):**
```javascript
const PORT = process.env.PORT || 3000;  // Change 3000 to another port
```

**For Ballpit UI (change in package.json):**
```json
"dev": "next dev -- --port 3001"  // Change 3001 to another port
```

### API Key Not Working

- Verify the API key in `.env` is correct
- Check that `.env` file exists in the root directory
- Restart the server after updating `.env`

### Dependencies Not Installed

Make sure you ran:
```bash
npm install
cd ui-app
npm install
cd ..
```

## Project Structure

```
├── server.js                 # Galaxy Code backend
├── app.js                    # Galaxy Code frontend
├── index.html                # Galaxy Code UI
├── style.css                 # Galaxy Code styles
├── .env                      # Environment variables
├── package.json              # Root dependencies
├── start-all.md              # This file
│
└── ui-app/                   # Ballpit UI (separate Next.js app)
    ├── package.json          # Dev: port 3001
    ├── app/
    ├── components/
    └── pages/
```

## Notes

- Both apps run independently without interfering with each other
- Galaxy Code backend is required for the frontend to work
- Ballpit UI works standalone without Galaxy Code
- Stop either app anytime with `Ctrl+C` in the terminal
