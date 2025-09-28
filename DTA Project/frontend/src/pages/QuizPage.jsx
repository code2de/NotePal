import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import Confetti from 'react-confetti'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

export default function QuizPage() {
	const [inputText, setInputText] = useState('')
	const [quiz, setQuiz] = useState(null)
	const [currentQuestion, setCurrentQuestion] = useState(0)
	const [selectedAnswers, setSelectedAnswers] = useState({})
	const [showResults, setShowResults] = useState(false)
	const [score, setScore] = useState(0)
	const [isLoading, setIsLoading] = useState(false)
	const [quizStarted, setQuizStarted] = useState(false)
	const [showConfetti, setShowConfetti] = useState(false)
	const [timeLeft, setTimeLeft] = useState(30)
	const [timerActive, setTimerActive] = useState(false)

	// Timer effect
	useEffect(() => {
		let interval = null
		if (timerActive && timeLeft > 0) {
			interval = setInterval(() => {
				setTimeLeft(timeLeft => timeLeft - 1)
			}, 1000)
		} else if (timeLeft === 0) {
			handleNextQuestion()
		}
		return () => clearInterval(interval)
	}, [timerActive, timeLeft])

	const generateQuiz = async () => {
		if (!inputText.trim()) {
			toast.error('Please enter some text to generate a quiz!')
			return
		}

		setIsLoading(true)
		try {
			const response = await axios.post(`${API_BASE}/api/quiz`, {
				text: inputText,
				userId: 'demo-user',
				subject: 'General'
			})
			
			setQuiz(response.data.quiz)
			setCurrentQuestion(0)
			setSelectedAnswers({})
			setShowResults(false)
			setScore(0)
			toast.success('🎮 Neon quiz generated! Ready to test your knowledge?')
		} catch (error) {
			console.error('Quiz generation error:', error)
			toast.error('Failed to generate quiz. Please try again!')
		} finally {
			setIsLoading(false)
		}
	}

	const startQuiz = () => {
		setQuizStarted(true)
		setTimerActive(true)
		setTimeLeft(30)
		toast.success('🚀 Quiz started! You have 30 seconds per question!')
	}

	const selectAnswer = (questionIndex, answerIndex) => {
		setSelectedAnswers({
			...selectedAnswers,
			[questionIndex]: answerIndex
		})
	}

	const handleNextQuestion = () => {
		setTimerActive(false)
		
		if (currentQuestion < quiz.length - 1) {
			setCurrentQuestion(currentQuestion + 1)
			setTimeLeft(30)
			setTimerActive(true)
		} else {
			finishQuiz()
		}
	}

	const finishQuiz = () => {
		setTimerActive(false)
		let correctAnswers = 0
		
		quiz.forEach((question, index) => {
			if (selectedAnswers[index] === question.correct) {
				correctAnswers++
			}
		})
		
		setScore(correctAnswers)
		setShowResults(true)
		setQuizStarted(false)
		
		// Show confetti for good scores
		if (correctAnswers / quiz.length >= 0.7) {
			setShowConfetti(true)
			setTimeout(() => setShowConfetti(false), 5000)
		}
		
		const percentage = Math.round((correctAnswers / quiz.length) * 100)
		if (percentage >= 90) {
			toast.success('🔥 Amazing! You\'re a quiz master!')
		} else if (percentage >= 70) {
			toast.success('✨ Great job! Keep it up!')
		} else {
			toast('📚 Good effort! Review and try again!')
		}
	}

	const resetQuiz = () => {
		setQuiz(null)
		setCurrentQuestion(0)
		setSelectedAnswers({})
		setShowResults(false)
		setScore(0)
		setQuizStarted(false)
		setTimerActive(false)
		setTimeLeft(30)
		setInputText('')
	}

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			className="min-h-screen"
		>
			{showConfetti && <Confetti />}
			
			{!quiz ? (
				// Quiz Generation Interface
				<div className="max-w-4xl mx-auto space-y-8">
					<motion.div
						initial={{ y: 30, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						className="text-center"
					>
						<h1 className="text-5xl font-bold text-gradient mb-4">
							🧠 Neon Quiz Generator
						</h1>
						<p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
							Transform your notes into stunning interactive quizzes with GenZ neon vibes! 
							Perfect for testing knowledge and making studying fun ✨
						</p>
					</motion.div>

					<motion.div
						initial={{ y: 50, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						transition={{ delay: 0.2 }}
						className="card-neon p-8"
					>
						<label className="block text-lg font-semibold text-gradient mb-4">
							📝 Paste your study material here:
						</label>
						<textarea
							value={inputText}
							onChange={(e) => setInputText(e.target.value)}
							placeholder="Enter your notes, textbook content, or any material you want to create a quiz from..."
							className="w-full h-64 p-6 rounded-2xl bg-gray-900/50 border-2 border-neon-purple/30 text-white placeholder-gray-400 focus:border-neon-pink focus:outline-none focus:shadow-neon transition-all duration-300 backdrop-blur-sm"
							disabled={isLoading}
						/>
						
						<div className="mt-6 flex justify-center">
							<motion.button
								onClick={generateQuiz}
								disabled={isLoading || !inputText.trim()}
								className="btn-neon text-xl px-12 py-4 disabled:opacity-50 disabled:cursor-not-allowed"
								whileHover={{ scale: 1.05 }}
								whileTap={{ scale: 0.95 }}
							>
								{isLoading ? (
									<>
										<motion.div
											className="inline-block w-6 h-6 border-2 border-white border-t-transparent rounded-full mr-3"
											animate={{ rotate: 360 }}
											transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
										/>
										Generating Neon Quiz...
									</>
								) : (
									'🎮 Generate Neon Quiz'
								)}
							</motion.button>
						</div>
					</motion.div>
				</div>
			) : !quizStarted && !showResults ? (
				// Quiz Preview
				<div className="max-w-4xl mx-auto space-y-8">
					<motion.div
						initial={{ scale: 0.9, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						className="text-center"
					>
						<h2 className="text-4xl font-bold text-gradient mb-4">
							🎯 Quiz Ready!
						</h2>
						<p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
							Your neon quiz has {quiz.length} questions. You'll have 30 seconds per question.
							Are you ready to test your knowledge?
						</p>
					</motion.div>

					<motion.div
						initial={{ y: 30, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						transition={{ delay: 0.2 }}
						className="quiz-card text-center"
					>
						<div className="text-6xl mb-6">🚀</div>
						<h3 className="text-2xl font-bold text-white mb-4">Ready to Start?</h3>
						<p className="text-gray-300 mb-8">
							{quiz.length} questions • 30 seconds each • Neon vibes activated
						</p>
						
						<div className="flex gap-4 justify-center">
							<motion.button
								onClick={startQuiz}
								className="btn-neon text-xl px-8 py-4"
								whileHover={{ scale: 1.05 }}
								whileTap={{ scale: 0.95 }}
							>
								🎮 Start Quiz
							</motion.button>
							<motion.button
								onClick={resetQuiz}
								className="btn-secondary text-xl px-8 py-4"
								whileHover={{ scale: 1.05 }}
								whileTap={{ scale: 0.95 }}
							>
								📝 New Quiz
							</motion.button>
						</div>
					</motion.div>
				</div>
			) : quizStarted ? (
				// Quiz Interface
				<div className="quiz-container p-8">
					<div className="max-w-4xl mx-auto">
						{/* Progress Bar */}
						<motion.div
							initial={{ width: 0 }}
							animate={{ width: `${((currentQuestion + 1) / quiz.length) * 100}%` }}
							className="h-2 bg-gradient-to-r from-neon-purple to-neon-pink rounded-full mb-8"
						/>

						{/* Timer */}
						<motion.div
							className="text-center mb-8"
							animate={{ scale: timeLeft <= 5 ? [1, 1.1, 1] : 1 }}
							transition={{ duration: 0.5, repeat: timeLeft <= 5 ? Infinity : 0 }}
						>
							<div className={`text-4xl font-bold ${timeLeft <= 5 ? 'text-red-400' : 'text-neon-cyan'}`}>
								⏰ {timeLeft}s
							</div>
						</motion.div>

						{/* Question */}
						<AnimatePresence mode="wait">
							<motion.div
								key={currentQuestion}
								initial={{ x: 300, opacity: 0 }}
								animate={{ x: 0, opacity: 1 }}
								exit={{ x: -300, opacity: 0 }}
								transition={{ type: "spring", stiffness: 300, damping: 30 }}
								className="quiz-card"
							>
								<div className="mb-6">
									<div className="text-neon-cyan text-sm font-semibold mb-2">
										Question {currentQuestion + 1} of {quiz.length}
									</div>
									<h3 className="text-2xl font-bold text-white mb-8">
										{quiz[currentQuestion].question}
									</h3>
								</div>

								<div className="space-y-4">
									{quiz[currentQuestion].options.map((option, index) => (
										<motion.button
											key={index}
											onClick={() => selectAnswer(currentQuestion, index)}
											className={`quiz-option w-full text-left ${
												selectedAnswers[currentQuestion] === index ? 'selected' : ''
											}`}
											whileHover={{ scale: 1.02 }}
											whileTap={{ scale: 0.98 }}
											initial={{ x: -50, opacity: 0 }}
											animate={{ x: 0, opacity: 1 }}
											transition={{ delay: index * 0.1 }}
										>
											<div className="flex items-center">
												<div className="w-8 h-8 rounded-full bg-neon-blue/30 flex items-center justify-center mr-4 text-sm font-bold">
													{String.fromCharCode(65 + index)}
												</div>
												<span>{option}</span>
											</div>
										</motion.button>
									))}
								</div>

								<div className="mt-8 text-center">
									<motion.button
										onClick={handleNextQuestion}
										disabled={selectedAnswers[currentQuestion] === undefined}
										className="btn-neon px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
										whileHover={{ scale: 1.05 }}
										whileTap={{ scale: 0.95 }}
									>
										{currentQuestion === quiz.length - 1 ? '🏁 Finish Quiz' : '➡️ Next Question'}
									</motion.button>
								</div>
							</motion.div>
						</AnimatePresence>
					</div>
				</div>
			) : (
				// Results
				<div className="max-w-4xl mx-auto space-y-8">
					<motion.div
						initial={{ scale: 0.8, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						className="text-center"
					>
						<div className="text-8xl mb-4">
							{score / quiz.length >= 0.9 ? '🏆' : score / quiz.length >= 0.7 ? '🎉' : '📚'}
						</div>
						<h2 className="text-4xl font-bold text-gradient mb-4">
							Quiz Complete!
						</h2>
						<div className="text-6xl font-bold text-neon-pink mb-2">
							{score}/{quiz.length}
						</div>
						<div className="text-2xl text-gray-600 dark:text-gray-300">
							{Math.round((score / quiz.length) * 100)}% Correct
						</div>
					</motion.div>

					<motion.div
						initial={{ y: 30, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						transition={{ delay: 0.3 }}
						className="quiz-card"
					>
						<h3 className="text-2xl font-bold text-white mb-6">📊 Detailed Results</h3>
						<div className="space-y-4">
							{quiz.map((question, index) => (
								<div
									key={index}
									className={`p-4 rounded-2xl border-2 ${
										selectedAnswers[index] === question.correct
											? 'border-neon-green bg-neon-green/10'
											: 'border-red-500 bg-red-500/10'
									}`}
								>
									<div className="font-semibold mb-2">{question.question}</div>
									<div className="text-sm text-gray-300">
										Your answer: {question.options[selectedAnswers[index]] || 'No answer'}
									</div>
									{selectedAnswers[index] !== question.correct && (
										<div className="text-sm text-neon-green">
											Correct answer: {question.options[question.correct]}
										</div>
									)}
								</div>
							))}
						</div>

						<div className="mt-8 flex gap-4 justify-center">
							<motion.button
								onClick={resetQuiz}
								className="btn-neon px-8 py-3"
								whileHover={{ scale: 1.05 }}
								whileTap={{ scale: 0.95 }}
							>
								🎮 New Quiz
							</motion.button>
							<motion.button
								onClick={() => {
									setQuizStarted(false)
									setShowResults(false)
									setCurrentQuestion(0)
									setSelectedAnswers({})
									setScore(0)
								}}
								className="btn-secondary px-8 py-3"
								whileHover={{ scale: 1.05 }}
								whileTap={{ scale: 0.95 }}
							>
								🔄 Retake Quiz
							</motion.button>
						</div>
					</motion.div>
				</div>
			)}
		</motion.div>
	)
}
