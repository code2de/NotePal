import OpenAI from 'openai';
import axios from 'axios';

// Initialize OpenAI client only if API key is available
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

// Fallback to Hugging Face if OpenAI is not available
const HUGGINGFACE_API_URL = 'https://api-inference.huggingface.co/models';
const HUGGINGFACE_TOKEN = process.env.HUGGINGFACE_API_TOKEN;

export async function summarizeText(text) {
  try {
    // Try OpenAI first if API key is available
    if (openai && process.env.OPENAI_API_KEY) {
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that creates concise, accurate summaries. Summarize the following text in 2-3 sentences while preserving key information:"
          },
          {
            role: "user",
            content: text
          }
        ],
        max_tokens: 200,
        temperature: 0.3
      });
      
      return response.choices[0].message.content.trim();
    }
    
    // Fallback to Hugging Face
    if (HUGGINGFACE_TOKEN) {
      const response = await axios.post(
        `${HUGGINGFACE_API_URL}/facebook/bart-large-cnn`,
        { inputs: text },
        {
          headers: {
            'Authorization': `Bearer ${HUGGINGFACE_TOKEN}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      return response.data[0].summary_text;
    }
    
    // Final fallback to simple heuristic
    return fallbackSummarize(text);
    
  } catch (error) {
    console.error('AI summarization error:', error);
    return fallbackSummarize(text);
  }
}

export async function generateGlossary(text) {
  try {
    if (openai && process.env.OPENAI_API_KEY) {
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that extracts key terms and their definitions from text. Return a JSON array of objects with 'term' and 'definition' properties. Extract 5-10 important terms with clear, concise definitions."
          },
          {
            role: "user",
            content: `Extract key terms and definitions from this text:\n\n${text}`
          }
        ],
        max_tokens: 500,
        temperature: 0.3
      });
      
      const content = response.choices[0].message.content.trim();
      try {
        return JSON.parse(content);
      } catch (parseError) {
        // If JSON parsing fails, try to extract terms manually
        return extractTermsFromText(content);
      }
    }
    
    // Fallback to simple term extraction
    return extractTermsFromText(text);
    
  } catch (error) {
    console.error('Glossary generation error:', error);
    return extractTermsFromText(text);
  }
}

export async function generateQuiz(text) {
  try {
    if (openai && process.env.OPENAI_API_KEY) {
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that creates multiple choice questions. Return a JSON array of objects with 'question', 'options' (array of 4 options), and 'correct' (index of correct option, 0-based). Generate 5-7 questions based on the text."
          },
          {
            role: "user",
            content: `Create multiple choice questions based on this text:\n\n${text}`
          }
        ],
        max_tokens: 800,
        temperature: 0.4
      });
      
      const content = response.choices[0].message.content.trim();
      try {
        return JSON.parse(content);
      } catch (parseError) {
        // If JSON parsing fails, create fallback questions
        return createFallbackQuiz(text);
      }
    }
    
    // Fallback to simple quiz generation
    return createFallbackQuiz(text);
    
  } catch (error) {
    console.error('Quiz generation error:', error);
    return createFallbackQuiz(text);
  }
}

// Fallback functions
function fallbackSummarize(text) {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(Boolean);
  
  if (sentences.length <= 3) return text;
  
  // Return first 3 sentences as summary
  return sentences.slice(0, 3).join(' ');
}

function extractTermsFromText(text) {
  // Simple term extraction - look for capitalized words and technical terms
  const words = text.split(/\s+/);
  const terms = new Set();
  
  // Find capitalized words that appear multiple times
  const wordCount = {};
  words.forEach(word => {
    const cleanWord = word.replace(/[^\w]/g, '').toLowerCase();
    if (cleanWord.length > 3) {
      wordCount[cleanWord] = (wordCount[cleanWord] || 0) + 1;
    }
  });
  
  // Extract terms that appear 2+ times and are capitalized in original text
  Object.entries(wordCount).forEach(([word, count]) => {
    if (count >= 2) {
      const originalWord = words.find(w => 
        w.replace(/[^\w]/g, '').toLowerCase() === word && 
        /^[A-Z]/.test(w.replace(/[^\w]/g, ''))
      );
      if (originalWord) {
        terms.add(originalWord.replace(/[^\w]/g, ''));
      }
    }
  });
  
  // Convert to array of term objects
  return Array.from(terms).slice(0, 8).map(term => ({
    term: term,
    definition: `Definition for ${term} based on context`
  }));
}

function createFallbackQuiz(text) {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 20);
  const questions = [];
  
  // Create simple questions from first few sentences
  sentences.slice(0, 5).forEach((sentence, index) => {
    const words = sentence.split(' ');
    if (words.length > 5) {
      const keyWord = words[Math.floor(words.length / 2)];
      questions.push({
        question: `What is mentioned about "${keyWord}" in the text?`,
        options: [
          `It is important in the context`,
          `It is not relevant`,
          `It needs further explanation`,
          `It is a key concept`
        ],
        correct: 0
      });
    }
  });
  
  return questions.slice(0, 5);
}
