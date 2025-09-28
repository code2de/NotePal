import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { summarizeText } from './summarizer.js';
import { translateText, SupportedLanguages } from './translator.js';
import { summarizeText as aiSummarize, generateGlossary, generateQuiz } from './aiService.js';
import supabase from './supabaseClient.js';
import { createObjectCsvStringifier } from 'csv-writer';
import fs from 'fs';
import path from 'path';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const allowedOrigin = process.env.FRONTEND_ORIGIN || /^http:\/\/localhost:\d+$/;

// Supabase

app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: '1mb' }));

// Root route for quick manual checks in browser
app.get('/', (req, res) => {
    res.send('✅ Notepal Backend is running! Use /health for JSON status.');
});

app.get('/health', (req, res) => {
	res.json({ status: 'ok' });
});

// Deep health check (includes Supabase status)
app.get('/api/health/full', async (req, res) => {
  const supabaseConfigured = Boolean(supabase);
  let supabaseCanQuery = false;
  let supabaseError = null;
  if (supabaseConfigured) {
    try {
      // Simple query to validate connectivity; table may or may not exist yet
      const { error } = await supabase.from('glossaries').select('id').limit(1);
      if (!error) supabaseCanQuery = true;
      else supabaseError = error.message || String(error);
    } catch (e) {
      supabaseError = e?.message || String(e);
    }
  }
  return res.json({
    status: 'ok',
    supabase: {
      configured: supabaseConfigured,
      canQuery: supabaseCanQuery,
      error: supabaseError,
    },
  });
});

// Debug: Check env presence as seen by the running process (no secrets exposed)
app.get('/api/debug/env', (req, res) => {
  const hasUrl = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_URL.trim());
  const hasKey = Boolean(process.env.SUPABASE_KEY && process.env.SUPABASE_KEY.trim());
  return res.json({
    SUPABASE_URL_present: hasUrl,
    SUPABASE_KEY_present: hasKey,
    cwd: process.cwd(),
  });
});

// Legacy route for backward compatibility
app.post('/summarize', async (req, res) => {
	try {
		const { text, userId, subject, sessionId } = req.body || {};
		if (!text || typeof text !== 'string' || text.trim().length === 0) {
			return res.status(400).json({ error: 'Missing or invalid text in request body' });
		}

		const summary = await summarizeText(text);

		// Store to Supabase (legacy endpoint storage)
		if (supabase) {
			const id = uuidv4();
			await supabase
				.from('summaries')
				.insert({ id, user_id: userId || null, session_id: sessionId || null, subject: subject || null, original_text: text, summary_text: summary });
		}

		return res.json({ summary });
	} catch (err) {
		console.error('Summarize error:', err);
		return res.status(500).json({ error: 'Failed to summarize text' });
	}
});

// New AI-powered API routes
app.post('/api/summarize', async (req, res) => {
	try {
		const { text, userId, subject, sessionId } = req.body || {};
		if (!text || typeof text !== 'string' || text.trim().length === 0) {
			return res.status(400).json({ error: 'Missing or invalid text in request body' });
		}

		const summary = await aiSummarize(text);

		// Store to Supabase
		if (supabase) {
			const id = uuidv4();
			const { error } = await supabase
				.from('summaries')
				.insert({ id, user_id: userId || null, session_id: sessionId || null, subject: subject || null, original_text: text, summary_text: summary });
			if (error) throw error;
		}

		return res.json({ summary });
	} catch (err) {
		console.error('AI Summarize error:', err);
		return res.status(500).json({ error: 'Failed to summarize text' });
	}
});

// Retrieve summaries history
app.get('/api/summaries', async (req, res) => {
	try {
		if (!supabase) return res.json({ summaries: [] });
		const { userId, sessionId } = req.query || {};
		let query = supabase.from('summaries').select('*').order('created_at', { ascending: false }).limit(100);
		if (userId) query = query.eq('user_id', userId);
		if (sessionId) query = query.eq('session_id', sessionId);
		const { data, error } = await query;
		if (error) throw error;
		return res.json({ summaries: data });
	} catch (err) {
		return res.status(500).json({ error: 'Failed to fetch summaries' });
	}
});

app.post('/api/glossary', async (req, res) => {
    try {
        const { text, userId, sessionId } = req.body || {};
        if (!text || typeof text !== 'string' || text.trim().length === 0) {
            return res.status(400).json({ error: 'Missing or invalid text in request body' });
        }

        const glossary = await generateGlossary(text);

        if (supabase) {
            const id = uuidv4();
            const { data, error } = await supabase
                .from('glossaries')
                .insert({ id, user_id: userId || null, session_id: sessionId || null, source_text: text, terms: glossary })
                .select()
                .single();
            if (error) throw error;
            return res.json({ glossary, id: data.id });
        }
        return res.json({ glossary, id: null });
    } catch (err) {
        console.error('Glossary generation error:', err);
        return res.status(500).json({ error: 'Failed to generate glossary', detail: err?.message || String(err) });
    }
});

// Retrieve glossaries
app.get('/api/glossaries', async (req, res) => {
	try {
		if (!supabase) return res.json({ glossaries: [] });
		const { userId, sessionId } = req.query || {};
		let query = supabase.from('glossaries').select('*').order('created_at', { ascending: false }).limit(50);
		if (userId) query = query.eq('user_id', userId);
		if (sessionId) query = query.eq('session_id', sessionId);
		const { data, error } = await query;
		if (error) throw error;
		return res.json({ glossaries: data });
	} catch (err) {
		console.error('Glossaries fetch error:', err);
		return res.status(500).json({ error: 'Failed to fetch glossaries' });
	}
});

// Download glossary as TXT
app.get('/api/glossary/:id/download/txt', async (req, res) => {
	try {
		if (!supabase) return res.status(503).json({ error: 'Supabase not configured' });
		const { id } = req.params;
		const { data, error } = await supabase.from('glossaries').select('*').eq('id', id).single();
		if (error) throw error;
		
		let txtContent = `Glossary - Generated on ${new Date(data.created_at).toLocaleDateString()}\n`;
		txtContent += '='.repeat(50) + '\n\n';
		
		data.terms.forEach((term, index) => {
			txtContent += `${index + 1}. ${term.term}\n`;
			txtContent += `   ${term.definition}\n\n`;
		});
		
		res.setHeader('Content-Type', 'text/plain');
		res.setHeader('Content-Disposition', `attachment; filename="glossary-${id}.txt"`);
		return res.send(txtContent);
	} catch (err) {
		console.error('Glossary TXT download error:', err);
		return res.status(500).json({ error: 'Failed to download glossary' });
	}
});

// Download glossary as CSV
app.get('/api/glossary/:id/download/csv', async (req, res) => {
	try {
		if (!supabase) return res.status(503).json({ error: 'Supabase not configured' });
		const { id } = req.params;
		const { data, error } = await supabase.from('glossaries').select('*').eq('id', id).single();
		if (error) throw error;
		
		const csvWriter = createObjectCsvStringifier({
			header: [
				{ id: 'term', title: 'Term' },
				{ id: 'definition', title: 'Definition' }
			]
		});
		
		const csvContent = csvWriter.getHeaderString() + csvWriter.stringifyRecords(data.terms);
		
		res.setHeader('Content-Type', 'text/csv');
		res.setHeader('Content-Disposition', `attachment; filename="glossary-${id}.csv"`);
		return res.send(csvContent);
	} catch (err) {
		console.error('Glossary CSV download error:', err);
		return res.status(500).json({ error: 'Failed to download glossary' });
	}
});

app.post('/api/quiz', async (req, res) => {
	try {
		const { text, userId, subject, sessionId } = req.body || {};
		if (!text || typeof text !== 'string' || text.trim().length === 0) {
			return res.status(400).json({ error: 'Missing or invalid text in request body' });
		}

		const quiz = await generateQuiz(text);

		if (supabase) {
			const id = uuidv4();
			const { error } = await supabase
				.from('quizzes')
				.insert({ id, user_id: userId || null, session_id: sessionId || null, subject: subject || null, source_text: text, quiz_items: quiz });
			if (error) throw error;
		}

		return res.json({ quiz });
	} catch (err) {
		console.error('Quiz generation error:', err);
		return res.status(500).json({ error: 'Failed to generate quiz' });
	}
});

// Retrieve quizzes
app.get('/api/quizzes', async (req, res) => {
	try {
		if (!supabase) return res.json({ quizzes: [] });
		const { userId, sessionId, subject } = req.query || {};
		let query = supabase.from('quizzes').select('*').order('created_at', { ascending: false }).limit(50);
		if (userId) query = query.eq('user_id', userId);
		if (sessionId) query = query.eq('session_id', sessionId);
		if (subject) query = query.eq('subject', subject);
		const { data, error } = await query;
		if (error) throw error;
		return res.json({ quizzes: data });
	} catch (err) {
		console.error('Quizzes fetch error:', err);
		return res.status(500).json({ error: 'Failed to fetch quizzes' });
	}
});

// Calendar / Tasks endpoints
app.get('/api/tasks', async (req, res) => {
	try {
		if (!supabase) return res.json({ tasks: [] });
		const { userId } = req.query || {};
		let query = supabase.from('tasks').select('*').order('start_at', { ascending: true }).limit(200);
		if (userId) query = query.eq('user_id', userId);
		const { data, error } = await query;
		if (error) throw error;
		return res.json({ tasks: data });
	} catch (err) {
		console.error('Tasks fetch error:', err);
		return res.status(500).json({ error: 'Failed to fetch tasks' });
	}
});

app.post('/api/tasks', async (req, res) => {
	try {
		if (!supabase) return res.status(503).json({ error: 'Supabase not configured' });
		const { title, description, category, startAt, endAt, allDay, userId } = req.body || {};
		if (!title || !startAt) return res.status(400).json({ error: 'Missing title or startAt' });
		const id = uuidv4();
		const { data, error } = await supabase
			.from('tasks')
			.insert({ id, user_id: userId || null, title, description: description || null, category: category || 'general', start_at: startAt, end_at: endAt || null, all_day: Boolean(allDay) })
			.select()
			.single();
		if (error) throw error;
		return res.json({ task: data });
	} catch (err) {
		console.error('Task create error:', err);
		return res.status(500).json({ error: 'Failed to create task' });
	}
});

app.patch('/api/tasks/:id', async (req, res) => {
	try {
		if (!supabase) return res.status(503).json({ error: 'Supabase not configured' });
		const { id } = req.params;
		const { title, description, category, startAt, endAt, allDay } = req.body || {};
		const updates = {};
		if (title !== undefined) updates.title = title;
		if (description !== undefined) updates.description = description;
		if (category !== undefined) updates.category = category;
		if (startAt !== undefined) updates.start_at = startAt;
		if (endAt !== undefined) updates.end_at = endAt;
		if (allDay !== undefined) updates.all_day = Boolean(allDay);
		const { data, error } = await supabase
			.from('tasks')
			.update(updates)
			.eq('id', id)
			.select()
			.single();
		if (error) throw error;
		return res.json({ task: data });
	} catch (err) {
		console.error('Task update error:', err);
		return res.status(500).json({ error: 'Failed to update task' });
	}
});

app.delete('/api/tasks/:id', async (req, res) => {
	try {
		if (!supabase) return res.status(503).json({ error: 'Supabase not configured' });
		const { id } = req.params;
		const { error } = await supabase.from('tasks').delete().eq('id', id);
		if (error) throw error;
		return res.json({ ok: true });
	} catch (err) {
		console.error('Task delete error:', err);
		return res.status(500).json({ error: 'Failed to delete task' });
	}
});

app.post('/translate', async (req, res) => {
	try {
		const { text, targetLang } = req.body || {};
		if (!text || typeof text !== 'string' || text.trim().length === 0) {
			return res.status(400).json({ error: 'Missing or invalid text in request body' });
		}
		if (!targetLang || typeof targetLang !== 'string') {
			return res.status(400).json({ error: 'Missing targetLang' });
		}

		const translation = await translateText(text, targetLang);
		return res.json({ translation });
	} catch (err) {
		console.error('Translate error:', err);
		return res.status(500).json({ error: 'Failed to translate text' });
	}
});

app.get('/languages', (req, res) => {
	res.json({ languages: SupportedLanguages });
});

app.listen(port, () => {
	console.log(`Notepal backend listening on http://localhost:${port}`);
}); 