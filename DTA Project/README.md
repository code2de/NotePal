# Notepal

AI-powered text summarization and translation app with React + Tailwind (frontend) and Node.js + Express (backend).

## Prerequisites
- Node.js 18+
- npm 9+

## Setup

### 1) Backend
```bash
cd backend
npm install
copy .env.example .env  # On Windows PowerShell: copy .env.example .env
npm run dev
```
- Server runs at `http://localhost:5000` (configurable via `.env`).
- Endpoints:
  - `POST /summarize` with JSON body `{ "text": "..." }` → `{ "summary": "..." }`
  - `POST /translate` with JSON body `{ "text": "...", "targetLang": "hi" }` → `{ "translation": "..." }`
  - `GET /languages` → `{ languages: { code: name } }`
- Adjust `FRONTEND_ORIGIN` in `.env` if needed.

### 2) Frontend
```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```
- App runs at `http://localhost:5173`.
- Configure `VITE_API_BASE` in `.env` to match backend URL.

## Using the App
1. Paste your notes in the left panel and click "Summarize".
2. Pick a language from the dropdown (e.g., Hindi, Telugu, Tamil, Kannada, Bengali).
3. Click "Translate" to translate the generated summary.
4. The translated output appears below the summary.

## Notes on Models
- Summarization: simple placeholder heuristic in `backend/src/summarizer.js`.
- Translation: placeholder in `backend/src/translator.js`. Replace with an open-source model (e.g., MarianMT) or a service.

## Modular Design
The UI is structured so additional features like Flashcards, Quizzes, and Glossary can be added as separate tabs/panels later.

## Development
- Backend: `npm run dev` (nodemon)
- Frontend: `npm run dev` (Vite)

## License
MIT 