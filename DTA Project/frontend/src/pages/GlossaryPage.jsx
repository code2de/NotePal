import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import axios from 'axios'
import { saveAs } from 'file-saver'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

export default function GlossaryPage() {
	const [inputText, setInputText] = useState('')
	const [glossary, setGlossary] = useState(null)
	const [glossaryHistory, setGlossaryHistory] = useState([])
	const [isLoading, setIsLoading] = useState(false)
	const [searchTerm, setSearchTerm] = useState('')
	const [selectedGlossary, setSelectedGlossary] = useState(null)

	useEffect(() => {
		fetchGlossaryHistory()
	}, [])

	const fetchGlossaryHistory = async () => {
		try {
			const response = await axios.get(`${API_BASE}/api/glossaries?userId=demo-user`)
			setGlossaryHistory(response.data.glossaries || [])
		} catch (error) {
			console.error('Failed to fetch glossary history:', error)
		}
	}

	const generateGlossary = async () => {
		if (!inputText.trim()) {
			return
		}

		setIsLoading(true)
		try {
			const response = await axios.post(`${API_BASE}/api/glossary`, {
				text: inputText,
				userId: 'demo-user',
				sessionId: 'demo-session'
			})
			
			setGlossary(response.data.glossary)
			setSelectedGlossary({
				id: response.data.id,
				terms: response.data.glossary,
				created_at: new Date().toISOString()
			})
			toast.success('📘 Smart glossary generated successfully!')
			
			// Refresh history
			fetchGlossaryHistory()
		} catch (error) {
			console.error('Glossary generation error:', error)
			toast.error('Failed to generate glossary. Please try again!')
		} finally {
			setIsLoading(false)
		}
	}

	const downloadTXT = async (glossaryId) => {
		try {
			const response = await axios.get(`${API_BASE}/api/glossary/${glossaryId}/download/txt`, {
				responseType: 'blob'
			})
			
			const blob = new Blob([response.data], { type: 'text/plain' })
			saveAs(blob, `glossary-${glossaryId}.txt`)
			toast.success('📄 TXT file downloaded!')
		} catch (error) {
			console.error('Download error:', error)
			toast.error('Failed to download TXT file')
		}
	}

	const downloadCSV = async (glossaryId) => {
		try {
			const response = await axios.get(`${API_BASE}/api/glossary/${glossaryId}/download/csv`, {
				responseType: 'blob'
			})
			
			const blob = new Blob([response.data], { type: 'text/csv' })
			saveAs(blob, `glossary-${glossaryId}.csv`)
			toast.success('📊 CSV file downloaded!')
		} catch (error) {
			console.error('Download error:', error)
			toast.error('Failed to download CSV file')
		}
	}

	const filteredTerms = selectedGlossary?.terms?.filter(term =>
		term.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
		term.definition.toLowerCase().includes(searchTerm.toLowerCase())
	) || []

	const clearAll = () => {
		setInputText('')
		setGlossary(null)
		setSelectedGlossary(null)
		setSearchTerm('')
	}

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			className="space-y-8"
		>
			{/* Header */}
			<motion.div
				initial={{ y: 30, opacity: 0 }}
				animate={{ y: 0, opacity: 1 }}
				className="text-center"
			>
				<h1 className="text-5xl font-bold text-gradient mb-4">
					📘 Smart Glossary Maker
				</h1>
				<p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
					Extract key terms and definitions automatically from your study material. 
					Download as TXT or CSV for easy sharing and studying! ✨
				</p>
			</motion.div>

			<div className="grid lg:grid-cols-2 gap-8">
				{/* Input Section */}
				<motion.div
					initial={{ x: -50, opacity: 0 }}
					animate={{ x: 0, opacity: 1 }}
					transition={{ delay: 0.2 }}
					className="space-y-6"
				>
					<div className="card p-6">
						<h2 className="text-2xl font-bold text-gradient mb-4">
							📝 Input Your Study Material
						</h2>
						
						<textarea
							value={inputText}
							onChange={(e) => setInputText(e.target.value)}
							placeholder="Paste your textbook content, lecture notes, or any study material here. The AI will automatically extract key terms and their definitions..."
							className="w-full h-64 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 focus:border-neon-blue focus:outline-none transition-all duration-300 resize-none"
							disabled={isLoading}
						/>
						
						<div className="flex gap-3 mt-4">
							<motion.button
								onClick={generateGlossary}
								disabled={isLoading || !inputText.trim()}
								className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
								whileHover={{ scale: 1.02 }}
								whileTap={{ scale: 0.98 }}
							>
								{isLoading ? (
									<>
										<motion.div
											className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
											animate={{ rotate: 360 }}
											transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
										/>
										Generating...
									</>
								) : (
									'🧠 Generate Glossary'
								)}
							</motion.button>
							
							<motion.button
								onClick={clearAll}
								className="btn-secondary px-6"
								whileHover={{ scale: 1.02 }}
								whileTap={{ scale: 0.98 }}
							>
								🗑️ Clear
							</motion.button>
						</div>
					</div>

					{/* History Section */}
					{glossaryHistory.length > 0 && (
						<div className="card p-6">
							<h3 className="text-xl font-bold text-gradient mb-4">
								📚 Recent Glossaries
							</h3>
							<div className="space-y-2 max-h-64 overflow-y-auto">
								{glossaryHistory.slice(0, 5).map((item, index) => (
									<motion.div
										key={item.id}
										initial={{ x: -20, opacity: 0 }}
										animate={{ x: 0, opacity: 1 }}
										transition={{ delay: index * 0.1 }}
										className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
										onClick={() => setSelectedGlossary(item)}
									>
										<div className="flex justify-between items-center">
											<div>
												<div className="font-medium text-sm">
													{item.terms?.length || 0} terms
												</div>
												<div className="text-xs text-gray-500">
													{new Date(item.created_at).toLocaleDateString()}
												</div>
											</div>
											<div className="text-neon-blue">→</div>
										</div>
									</motion.div>
								))}
							</div>
						</div>
					)}
				</motion.div>

				{/* Results Section */}
				<motion.div
					initial={{ x: 50, opacity: 0 }}
					animate={{ x: 0, opacity: 1 }}
					transition={{ delay: 0.4 }}
					className="space-y-6"
				>
					{selectedGlossary ? (
						<>
							{/* Search and Download Controls */}
							<div className="card p-6">
								<div className="flex flex-col sm:flex-row gap-4 mb-4">
									<input
										type="text"
										value={searchTerm}
										onChange={(e) => setSearchTerm(e.target.value)}
										placeholder="🔍 Search terms..."
										className="flex-1 px-4 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 focus:border-neon-purple focus:outline-none transition-all duration-300"
									/>
								</div>
								
								<div className="flex gap-3">
									<motion.button
										onClick={() => downloadTXT(selectedGlossary.id)}
										className="btn-secondary flex-1"
										whileHover={{ scale: 1.02 }}
										whileTap={{ scale: 0.98 }}
									>
										📄 Download TXT
									</motion.button>
									<motion.button
										onClick={() => downloadCSV(selectedGlossary.id)}
										className="btn-secondary flex-1"
										whileHover={{ scale: 1.02 }}
										whileTap={{ scale: 0.98 }}
									>
										📊 Download CSV
									</motion.button>
								</div>
							</div>

							{/* Glossary Terms */}
							<div className="card p-6">
								<div className="flex justify-between items-center mb-6">
									<h3 className="text-2xl font-bold text-gradient">
										📖 Glossary Terms
									</h3>
									<div className="text-sm text-gray-500">
										{filteredTerms.length} terms
									</div>
								</div>

								<AnimatePresence>
									{filteredTerms.length > 0 ? (
										<div className="space-y-4 max-h-96 overflow-y-auto">
											{filteredTerms.map((term, index) => (
												<motion.div
													key={`${term.term}-${index}`}
													initial={{ y: 20, opacity: 0 }}
													animate={{ y: 0, opacity: 1 }}
													exit={{ y: -20, opacity: 0 }}
													transition={{ delay: index * 0.05 }}
													className="p-4 rounded-2xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-l-4 border-neon-blue hover:shadow-lg transition-all duration-300"
												>
													<div className="font-bold text-lg text-neon-purple mb-2">
														{term.term}
													</div>
													<div className="text-gray-700 dark:text-gray-300 leading-relaxed">
														{term.definition}
													</div>
												</motion.div>
											))}
										</div>
									) : (
										<motion.div
											initial={{ opacity: 0 }}
											animate={{ opacity: 1 }}
											className="text-center py-12"
										>
											<div className="text-6xl mb-4">🔍</div>
											<div className="text-gray-500">
												{searchTerm ? 'No terms match your search' : 'No terms found'}
											</div>
										</motion.div>
									)}
								</AnimatePresence>
							</div>
						</>
					) : (
						<motion.div
							initial={{ opacity: 0, scale: 0.9 }}
							animate={{ opacity: 1, scale: 1 }}
							className="card p-12 text-center"
						>
							<div className="text-8xl mb-6 animate-float">📘</div>
							<h3 className="text-2xl font-bold text-gradient mb-4">
								Ready to Extract Key Terms?
							</h3>
							<p className="text-gray-600 dark:text-gray-300 mb-6">
								Paste your study material on the left and click "Generate Glossary" 
								to automatically extract important terms and definitions.
							</p>
							<div className="flex justify-center gap-4 text-sm text-gray-500">
								<span>✨ AI-Powered</span>
								<span>•</span>
								<span>📄 TXT Export</span>
								<span>•</span>
								<span>📊 CSV Export</span>
							</div>
						</motion.div>
					)}
				</motion.div>
			</div>

			{/* Features Info */}
			<motion.div
				initial={{ y: 30, opacity: 0 }}
				animate={{ y: 0, opacity: 1 }}
				transition={{ delay: 0.6 }}
				className="grid md:grid-cols-3 gap-6"
			>
				<div className="card p-6 text-center">
					<div className="text-4xl mb-3">🧠</div>
					<h4 className="font-bold text-gradient mb-2">AI-Powered Extraction</h4>
					<p className="text-sm text-gray-600 dark:text-gray-300">
						Advanced AI identifies key terms and generates clear definitions automatically
					</p>
				</div>
				<div className="card p-6 text-center">
					<div className="text-4xl mb-3">📁</div>
					<h4 className="font-bold text-gradient mb-2">Multiple Formats</h4>
					<p className="text-sm text-gray-600 dark:text-gray-300">
						Download your glossaries as TXT files for reading or CSV for spreadsheets
					</p>
				</div>
				<div className="card p-6 text-center">
					<div className="text-4xl mb-3">🔍</div>
					<h4 className="font-bold text-gradient mb-2">Smart Search</h4>
					<p className="text-sm text-gray-600 dark:text-gray-300">
						Quickly find specific terms or definitions with real-time search
					</p>
				</div>
			</motion.div>
		</motion.div>
	)
}
