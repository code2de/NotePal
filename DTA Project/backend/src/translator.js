// Placeholder translator. Replace with a real model or API later.
// Supported languages map (extend as needed)
import supabase from './supabaseClient.js';
export const SupportedLanguages = {
	en: 'English',
	hi: 'Hindi',
	te: 'Telugu',
	ta: 'Tamil',
	kn: 'Kannada',
	bn: 'Bengali',
	mr: 'Marathi',
	gu: 'Gujarati',
	pa: 'Punjabi',
	ml: 'Malayalam',
	or: 'Odia',
	as: 'Assamese',
	ur: 'Urdu',
};

export async function translateText(inputText, targetLang) {
	const text = String(inputText ?? '').trim();
	if (!text) return '';
	const lang = String(targetLang ?? '').toLowerCase();
	// Simulate translation by tagging. In production, integrate MarianMT or an API.
	return `[${SupportedLanguages[lang] || lang || 'Unknown'} translation] ` + text;
} 