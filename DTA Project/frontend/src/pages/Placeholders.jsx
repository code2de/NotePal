import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'

export function VoicePage() {
	const [recognition, setRecognition] = useState(null)
	const [isRecording, setIsRecording] = useState(false)
	const [interim, setInterim] = useState('')
	const [transcript, setTranscript] = useState('')
	const [notes, setNotes] = useState([])
	const fileInputRef = useRef(null)

	useEffect(() => {
		const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
		if (!SpeechRecognition) return
		const rec = new SpeechRecognition()
		rec.continuous = true
		rec.interimResults = true
		rec.lang = 'en-US'
		rec.onresult = (event) => {
			let interimText = ''
			let finalText = ''
			for (let i = event.resultIndex; i < event.results.length; i++) {
				const chunk = event.results[i][0].transcript
				if (event.results[i].isFinal) {
					finalText += chunk
				} else {
					interimText += chunk
				}
			}
			if (finalText) setTranscript(prev => (prev ? prev + ' ' : '') + finalText.trim())
			setInterim(interimText)
		}
		rec.onerror = () => {
			setIsRecording(false)
		}
		setRecognition(rec)
		return () => {
			rec.abort()
		}
	}, [])

	function toggleRecording() {
		if (!recognition) return
		if (isRecording) {
			recognition.stop()
			setIsRecording(false)
		} else {
			try {
				recognition.start()
				setIsRecording(true)
			} catch {
				// ignore repeated start
			}
		}
	}

	function handleCopy() {
		if (!transcript && !interim) return
		navigator.clipboard?.writeText(`${transcript} ${interim}`.trim())
	}

	function handleDownload() {
		const text = `${transcript} ${interim}`.trim()
		if (!text) return
		const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = 'transcription.txt'
		a.click()
		URL.revokeObjectURL(url)
	}

	function handleClear() {
		setInterim('')
		setTranscript('')
	}

	function handleSaveNote() {
		const text = `${transcript} ${interim}`.trim()
		if (!text) return
		setNotes(prev => [{ id: Date.now(), text }, ...prev])
	}

	async function handleFileChange(e) {
		const file = e.target.files?.[0]
		if (!file) return
		// Placeholder: read file and simulate a transcription result
		const arrayBuffer = await file.arrayBuffer().catch(() => null)
		const sizeKb = arrayBuffer ? Math.round(arrayBuffer.byteLength / 1024) : 0
		const simulated = `[Simulated transcription from ${file.name} ~${sizeKb}KB]`
		setTranscript(prev => (prev ? prev + '\n' : '') + simulated)
		if (fileInputRef.current) fileInputRef.current.value = ''
	}

	return (
		<div className="min-h-screen bg-gray-50 text-gray-900">
			<header className="border-b bg-white">
				<div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
					<h1 className="text-xl font-semibold">Voice-to-Text</h1>
				</div>
			</header>
			<main className="max-w-5xl mx-auto px-4 py-8">
				<div className="mx-auto max-w-3xl bg-white border rounded-xl shadow-sm p-6">
					<div className="flex flex-col sm:flex-row items-center justify-between gap-4">
						<button
							onClick={toggleRecording}
							className={`inline-flex items-center gap-2 px-4 py-2 rounded text-white ${isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
						>
							<span className="text-lg" aria-hidden>🎤</span>
							{isRecording ? 'Stop Recording' : 'Start Recording'}
						</button>
						<div className="flex items-center gap-3">
							<input ref={fileInputRef} type="file" accept="audio/*" onChange={handleFileChange} className="text-sm" />
						</div>
					</div>

					<div className="mt-5">
						<label className="block text-sm font-medium mb-2">Live Transcription</label>
						<div className="min-h-40 whitespace-pre-wrap leading-relaxed p-3 border rounded bg-gray-50">
							{transcript || interim ? (
								<p>{`${transcript}${interim ? (transcript ? ' ' : '') + interim : ''}`}</p>
							) : (
								<p className="text-gray-500">Press Start Recording and begin speaking. Grant microphone permissions if prompted.</p>
							)}
						</div>
					</div>

					<div className="mt-4 flex flex-wrap items-center gap-3">
						<button onClick={handleCopy} className="px-3 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm">Copy Text</button>
						<button onClick={handleDownload} className="px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 text-sm">Download as TXT</button>
						<button onClick={handleClear} className="px-3 py-2 rounded bg-gray-200 hover:bg-gray-300 text-sm">Clear</button>
						<button onClick={handleSaveNote} className="px-3 py-2 rounded bg-emerald-600 text-white hover:bg-emerald-700 text-sm">Save as Note</button>
					</div>

					{notes.length > 0 && (
						<div className="mt-6">
							<h3 className="text-sm font-semibold mb-2">Saved Notes</h3>
							<ul className="space-y-2">
								{notes.map(n => (
									<li key={n.id} className="p-3 border rounded bg-white">
										<p className="text-sm whitespace-pre-wrap">{n.text}</p>
									</li>
								))}
							</ul>
						</div>
					)}
				</div>
			</main>
		</div>
	)
}

export function GlossaryPage() {
	const [text, setText] = useState('')
	const [glossary, setGlossary] = useState([])
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState('')

	const apiBase = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

	async function handleGenerateGlossary() {
		setError('')
		setGlossary([])
		if (!text.trim()) {
			setError('Please paste some text to generate a glossary.')
			return
		}
		setLoading(true)
		try {
			const res = await axios.post(`${apiBase}/api/glossary`, { text })
			setGlossary(res.data.glossary || [])
		} catch (e) {
			setError('Failed to generate glossary. Ensure backend is running.')
		} finally {
			setLoading(false)
		}
	}

	function handleCopyGlossary() {
		if (!glossary.length) return
		const text = glossary.map(item => `${item.term}: ${item.definition}`).join('\n')
		navigator.clipboard?.writeText(text)
	}

	function handleDownloadGlossary() {
		if (!glossary.length) return
		const text = glossary.map(item => `${item.term}: ${item.definition}`).join('\n')
		const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = 'glossary.txt'
		a.click()
		URL.revokeObjectURL(url)
	}

	function handleClearGlossary() {
		setGlossary([])
		setText('')
	}

	return (
		<div className="min-h-screen bg-gray-50 text-gray-900">
			<header className="border-b bg-white">
				<div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
					<h1 className="text-xl font-semibold">Notepal</h1>
					<nav className="text-sm text-gray-600">Glossary Maker</nav>
				</div>
			</header>
			<main className="max-w-5xl mx-auto px-4 py-8">
				<div className="grid md:grid-cols-2 gap-6">
					<section>
						<label className="block text-sm font-medium mb-2">Paste text or lecture notes</label>
						<textarea
							className="w-full h-64 p-3 rounded border focus:outline-none focus:ring-2 focus:ring-blue-500"
							value={text}
							onChange={(e) => setText(e.target.value)}
							placeholder="Paste your notes here to extract key terms and definitions..."
						></textarea>
						<div className="mt-3 flex items-center gap-3">
							<button
								onClick={handleGenerateGlossary}
								disabled={loading}
								className="inline-flex items-center px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
							>
								{loading ? 'Generating…' : 'Generate Glossary'}
							</button>
							{error && <span className="text-sm text-red-600">{error}</span>}
						</div>
					</section>
					<section>
						<label className="block text-sm font-medium mb-2">Generated Glossary</label>
						{glossary.length > 0 ? (
							<div className="w-full max-h-64 overflow-y-auto border rounded bg-white">
								<table className="w-full">
									<thead className="bg-gray-50">
										<tr>
											<th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Term</th>
											<th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Definition</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-gray-200">
										{glossary.map((item, index) => (
											<tr key={index} className="hover:bg-gray-50">
												<td className="px-3 py-2 text-sm font-medium text-gray-900">{item.term}</td>
												<td className="px-3 py-2 text-sm text-gray-700">{item.definition}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						) : (
							<div className="w-full min-h-64 p-3 rounded border bg-white flex items-center justify-center">
								<p className="text-gray-500">Your glossary will appear here.</p>
							</div>
						)}
						
						{/* Glossary Action Buttons */}
						{glossary.length > 0 && (
							<div className="mt-3 flex flex-wrap items-center gap-2">
								<button
									onClick={handleCopyGlossary}
									className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm"
								>
									Copy
								</button>
								<button
									onClick={handleDownloadGlossary}
									className="px-3 py-1 rounded bg-indigo-600 text-white hover:bg-indigo-700 text-sm"
								>
									Download TXT
								</button>
								<button
									onClick={handleClearGlossary}
									className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 text-sm"
								>
									Clear
								</button>
							</div>
						)}
					</section>
				</div>
			</main>
			<footer className="py-6 text-center text-sm text-gray-500">© {new Date().getFullYear()} Notepal</footer>
		</div>
	)
}

export function QuizPage() {
	const [text, setText] = useState('')
	const [quiz, setQuiz] = useState([])
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState('')
	const [answers, setAnswers] = useState({})
	const [submitted, setSubmitted] = useState(false)
	const [score, setScore] = useState(null)

	const apiBase = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

	async function handleGenerateQuiz() {
		setError('')
		setQuiz([])
		setAnswers({})
		setSubmitted(false)
		setScore(null)
		if (!text.trim()) {
			setError('Please paste some text to generate a quiz.')
			return
		}
		setLoading(true)
		try {
			const res = await axios.post(`${apiBase}/api/quiz`, { text })
			setQuiz(res.data.quiz || [])
		} catch (e) {
			setError('Failed to generate quiz. Ensure backend is running.')
		} finally {
			setLoading(false)
		}
	}

	function handleAnswerChange(questionIndex, answerIndex) {
		setAnswers(prev => ({
			...prev,
			[questionIndex]: answerIndex
		}))
	}

	function handleSubmitQuiz() {
		if (Object.keys(answers).length !== quiz.length) {
			alert('Please answer all questions before submitting.')
			return
		}
		
		let correct = 0
		quiz.forEach((question, index) => {
			if (answers[index] === question.correct) {
				correct++
			}
		})
		
		setScore({ correct, total: quiz.length, percentage: Math.round((correct / quiz.length) * 100) })
		setSubmitted(true)
	}

	function handleResetQuiz() {
		setQuiz([])
		setAnswers({})
		setSubmitted(false)
		setScore(null)
		setText('')
	}

	function getQuestionStatus(questionIndex) {
		if (!submitted) return ''
		const isCorrect = answers[questionIndex] === quiz[questionIndex].correct
		return isCorrect ? 'correct' : 'incorrect'
	}

	return (
		<div className="min-h-screen bg-gray-50 text-gray-900">
			<header className="border-b bg-white">
				<div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
					<h1 className="text-xl font-semibold">Notepal</h1>
					<nav className="text-sm text-gray-600">Quiz Generator</nav>
				</div>
			</header>
			<main className="max-w-5xl mx-auto px-4 py-8">
				{quiz.length === 0 ? (
					<div className="max-w-2xl mx-auto">
						<section>
							<label className="block text-sm font-medium mb-2">Paste text or lecture notes</label>
							<textarea
								className="w-full h-64 p-3 rounded border focus:outline-none focus:ring-2 focus:ring-blue-500"
								value={text}
								onChange={(e) => setText(e.target.value)}
								placeholder="Paste your notes here to generate a quiz..."
							></textarea>
							<div className="mt-3 flex items-center gap-3">
								<button
									onClick={handleGenerateQuiz}
									disabled={loading}
									className="inline-flex items-center px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
								>
									{loading ? 'Generating…' : 'Generate Quiz'}
								</button>
								{error && <span className="text-sm text-red-600">{error}</span>}
							</div>
						</section>
					</div>
				) : (
					<div className="space-y-6">
						{/* Quiz Header */}
						<div className="flex items-center justify-between">
							<h2 className="text-lg font-semibold">Generated Quiz ({quiz.length} questions)</h2>
							<button
								onClick={handleResetQuiz}
								className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 text-sm"
							>
								New Quiz
							</button>
						</div>

						{/* Quiz Questions */}
						<div className="space-y-4">
							{quiz.map((question, questionIndex) => (
								<div
									key={questionIndex}
									className={`p-4 border rounded-lg bg-white ${
										submitted 
											? getQuestionStatus(questionIndex) === 'correct' 
												? 'border-green-500 bg-green-50' 
												: 'border-red-500 bg-red-50'
											: 'border-gray-200'
									}`}
								>
									<h3 className="font-medium mb-3">
										{questionIndex + 1}. {question.question}
									</h3>
									<div className="space-y-2">
										{question.options.map((option, optionIndex) => (
											<label
												key={optionIndex}
												className={`flex items-center p-2 rounded cursor-pointer ${
													submitted
														? optionIndex === question.correct
															? 'bg-green-100 text-green-800'
															: answers[questionIndex] === optionIndex
															? 'bg-red-100 text-red-800'
															: 'bg-gray-50'
														: answers[questionIndex] === optionIndex
														? 'bg-blue-50'
														: 'hover:bg-gray-50'
												}`}
											>
												<input
													type="radio"
													name={`question-${questionIndex}`}
													value={optionIndex}
													checked={answers[questionIndex] === optionIndex}
													onChange={() => handleAnswerChange(questionIndex, optionIndex)}
													disabled={submitted}
													className="mr-3"
												/>
												<span>{option}</span>
												{submitted && optionIndex === question.correct && (
													<span className="ml-auto text-green-600 font-medium">✓ Correct</span>
												)}
												{submitted && answers[questionIndex] === optionIndex && optionIndex !== question.correct && (
													<span className="ml-auto text-red-600 font-medium">✗ Your Answer</span>
												)}
											</label>
										))}
									</div>
								</div>
							))}
						</div>

						{/* Submit Button */}
						{!submitted && (
							<div className="flex justify-center">
								<button
									onClick={handleSubmitQuiz}
									disabled={Object.keys(answers).length !== quiz.length}
									className="px-6 py-2 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
								>
									Submit Quiz
								</button>
							</div>
						)}

						{/* Results */}
						{submitted && score && (
							<div className="text-center p-6 bg-white border rounded-lg">
								<h3 className="text-lg font-semibold mb-2">Quiz Results</h3>
								<div className="text-3xl font-bold text-blue-600 mb-2">
									{score.correct}/{score.total}
								</div>
								<div className="text-lg text-gray-600 mb-4">
									{score.percentage}% Correct
								</div>
								<div className={`text-sm font-medium ${
									score.percentage >= 80 ? 'text-green-600' :
									score.percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
								}`}>
									{score.percentage >= 80 ? 'Excellent!' :
									 score.percentage >= 60 ? 'Good job!' : 'Keep studying!'}
								</div>
							</div>
						)}
					</div>
				)}
			</main>
			<footer className="py-6 text-center text-sm text-gray-500">© {new Date().getFullYear()} Notepal</footer>
		</div>
	)
} 