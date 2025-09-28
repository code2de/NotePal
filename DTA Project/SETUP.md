# Notepal - AI-Powered Study Assistant

A React + Tailwind + Node/Express application with AI-powered features for text summarization, glossary generation, and quiz creation.

## Features

### 1. Summarizer (/summarizer)
- **Frontend**: Textarea input + "Summarize" button
- **Backend**: POST API `/api/summarize` that uses AI models (OpenAI or Hugging Face) to generate concise summaries
- **Display**: Results card with Copy, Download TXT, and Clear options

### 2. Glossary Maker (/glossary)
- **Frontend**: Textarea input + "Generate Glossary" button
- **Backend**: POST API `/api/glossary` that extracts keywords and definitions using NLP/LLM
- **Display**: Glossary terms in a table format (Term | Definition)

### 3. Quiz Generator (/quiz)
- **Frontend**: Textarea input + "Generate Quiz" button
- **Backend**: POST API `/api/quiz` that generates 5–10 MCQs with options and correct answers
- **Display**: MCQs in card format with radio buttons for quiz attempts
- **Features**: Correct/incorrect feedback after submission with scoring

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd "DTA Project/backend"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory with the following variables:
   ```env
   # OpenAI API Key (optional - for AI-powered features)
   # Get your API key from: https://platform.openai.com/api-keys
   OPENAI_API_KEY=your_openai_api_key_here

   # Hugging Face API Token (optional - fallback for AI features)
   # Get your token from: https://huggingface.co/settings/tokens
   HUGGINGFACE_API_TOKEN=your_huggingface_token_here

   # Server Configuration
   PORT=5000
   FRONTEND_ORIGIN=http://localhost:5173
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd "DTA Project/frontend"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Summarizer
- **POST** `/api/summarize`
- **Body**: `{ "text": "your text here" }`
- **Response**: `{ "summary": "generated summary" }`

### Glossary
- **POST** `/api/glossary`
- **Body**: `{ "text": "your text here" }`
- **Response**: `{ "glossary": [{ "term": "term1", "definition": "definition1" }] }`

### Quiz
- **POST** `/api/quiz`
- **Body**: `{ "text": "your text here" }`
- **Response**: `{ "quiz": [{ "question": "question", "options": ["a", "b", "c", "d"], "correct": 0 }] }`

## AI Integration

The application supports multiple AI providers:

1. **OpenAI GPT-3.5-turbo** (Primary) - Requires `OPENAI_API_KEY`
2. **Hugging Face BART** (Fallback) - Requires `HUGGINGFACE_API_TOKEN`
3. **Simple Heuristics** (Final Fallback) - No API key required

If no API keys are provided, the application will use simple heuristic-based approaches for all features.

## Usage

1. Start both backend and frontend servers
2. Navigate to `http://localhost:5173`
3. Choose from the available features:
   - **Summarizer**: Paste text and get AI-generated summaries
   - **Glossary Maker**: Extract key terms and definitions
   - **Quiz Generator**: Create interactive multiple-choice quizzes
   - **Voice-to-Text**: Transcribe speech to text (existing feature)

## Technology Stack

- **Frontend**: React 18, React Router, Tailwind CSS, Axios
- **Backend**: Node.js, Express.js, OpenAI API, Hugging Face API
- **AI Models**: GPT-3.5-turbo, BART-large-cnn
- **Development**: Vite, Nodemon

## Notes

- All outputs are stored temporarily in local state (no database required)
- The UI is mobile-responsive and follows a consistent design pattern
- Error handling is implemented for API failures and fallback mechanisms
- The application gracefully degrades to simple heuristics if AI services are unavailable
