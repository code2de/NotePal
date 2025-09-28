import React, { useState, useMemo } from 'react'
import axios from 'axios'

const apiBase = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

const LANGS = {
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
}

export default function SummarizerPage() {
	const [text, setText] = useState('')
	const [summary, setSummary] = useState('')
	const [translation, setTranslation] = useState('')
	const [loading, setLoading] = useState(false)
	const [tLoading, setTLoading] = useState(false)
	const [error, setError] = useState('')
	const [tError, setTError] = useState('')
	const [targetLang, setTargetLang] = useState('hi')

	const languages = useMemo(() => LANGS, [])

	async function handleSummarize() {
		setError('')
		setSummary('')
		setTranslation('')
		if (!text.trim()) {
			setError('Please paste some text to summarize.')
			return
		}
		setLoading(true)
		try {
			const res = await axios.post(`${apiBase}/api/summarize`, { text })
			setSummary(res.data.summary || '')
		} catch (e) {
			setError('Failed to summarize. Ensure backend is running.')
		} finally {
			setLoading(false)
		}
	}

	async function handleTranslate() {
		setTError('')
		setTranslation('')
		if (!summary.trim()) {
			setTError('No summary to translate. Please summarize first.')
			return
		}
		setTLoading(true)
		try {
			const res = await axios.post(`${apiBase}/translate`, { text: summary, targetLang })
			setTranslation(res.data.translation || '')
		} catch (e) {
			setTError('Failed to translate. Ensure backend is running.')
		} finally {
			setTLoading(false)
		}
	}

	function handleCopySummary() {
		if (!summary.trim()) return
		navigator.clipboard?.writeText(summary)
	}

	function handleDownloadSummary() {
		if (!summary.trim()) return
		const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' })
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = 'summary.txt'
		a.click()
		URL.revokeObjectURL(url)
	}

	function handleClearSummary() {
		setSummary('')
		setTranslation('')
	}

	return (
		<div className="min-h-screen bg-gray-50 text-gray-900">
			<header className="border-b bg-white">
				<div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
					<h1 className="text-xl font-semibold">Notepal</h1>
					<nav className="text-sm text-gray-600">AI Summarizer & Translator</nav>
				</div>
			</header>
			<main className="max-w-5xl mx-auto px-4 py-8">
				<div className="grid md:grid-cols-2 gap-6">
					<section>
						<label className="block text-sm font-medium mb-2">Paste text or lecture notes</label>
						<textarea
							className="w-full h-64 p-3 rounded border focus:outline-none focus:ring-2 focus:ring-blue-500"
							value={text}
							onChange={(e)=>setText(e.target.value)}
							placeholder="Paste your notes here..."
						></textarea>
						<div className="mt-3 flex items-center gap-3">
							<button
								onClick={handleSummarize}
								disabled={loading}
								className="inline-flex items-center px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
							>
								{loading ? 'Summarizing…' : 'Summarize'}
							</button>
							{error && <span className="text-sm text-red-600">{error}</span>}
						</div>
					</section>
					<section>
						<label className="block text-sm font-medium mb-2">Summary</label>
						<div className="w-full min-h-64 p-3 rounded border bg-white">
							{summary ? (
								<p className="whitespace-pre-wrap leading-relaxed">{summary}</p>
							) : (
								<p className="text-gray-500">Your summary will appear here.</p>
							)}
						</div>
						
						{/* Summary Action Buttons */}
						{summary && (
							<div className="mt-3 flex flex-wrap items-center gap-2">
								<button
									onClick={handleCopySummary}
									className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm"
								>
									Copy
								</button>
								<button
									onClick={handleDownloadSummary}
									className="px-3 py-1 rounded bg-indigo-600 text-white hover:bg-indigo-700 text-sm"
								>
									Download TXT
								</button>
								<button
									onClick={handleClearSummary}
									className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 text-sm"
								>
									Clear
								</button>
							</div>
						)}
						
						<div className="mt-4 flex items-center gap-3">
							<select
								className="border rounded px-2 py-2 bg-white"
								value={targetLang}
								onChange={(e)=>setTargetLang(e.target.value)}
							>
								{Object.entries(languages).map(([code, name]) => (
									<option key={code} value={code}>{name}</option>
								))}
							</select>
							<button
								onClick={handleTranslate}
								disabled={tLoading || !summary}
								className="inline-flex items-center px-4 py-2 rounded bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
							>
								{tLoading ? 'Translating…' : 'Translate'}
							</button>
							{tError && <span className="text-sm text-red-600">{tError}</span>}
						</div>
						<div className="mt-3">
							<label className="block text-sm font-medium mb-2">Translated Output</label>
							<div className="w-full min-h-40 p-3 rounded border bg-white">
								{translation ? (
									<p className="whitespace-pre-wrap leading-relaxed">{translation}</p>
								) : (
									<p className="text-gray-500">Translation will appear here.</p>
								)}
							</div>
						</div>
					</section>
				</div>
			</main>
			<footer className="py-6 text-center text-sm text-gray-500">© {new Date().getFullYear()} Notepal</footer>
		</div>
	)
} 