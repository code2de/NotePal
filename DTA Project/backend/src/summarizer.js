// Simple heuristic summarizer: return up to 3 sentences or first 200 words
import supabase from './supabaseClient.js';
export async function summarizeText(inputText) {
	const text = String(inputText).replace(/\s+/g, ' ').trim();
	if (text.length === 0) return '';

	// If short, return as-is
	if (text.length <= 280) return text;

	// Split into sentences
	const sentences = text
		.split(/(?<=[.!?])\s+/)
		.map(s => s.trim())
		.filter(Boolean);

	if (sentences.length > 0) {
		// Return top 3 sentences by length as a naive proxy for informativeness
		const top = [...sentences]
			.sort((a, b) => b.length - a.length)
			.slice(0, 3)
			.sort((a, b) => sentences.indexOf(a) - sentences.indexOf(b));
		return top.join(' ');
	}

	// Fallback: truncate to first 200 words
	const words = text.split(' ');
	return words.slice(0, 200).join(' ') + (words.length > 200 ? '…' : '');
} 