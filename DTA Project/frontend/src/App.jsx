import React, { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import Home from './pages/Home.jsx'
import SummarizerPage from './pages/Summarizer.jsx'
import GlossaryPage from './pages/GlossaryPage.jsx'
import QuizPage from './pages/QuizPage.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import { VoicePage } from './pages/Placeholders.jsx'

// Floating Navigation Component
function FloatingNav({ theme, setTheme }) {
	const location = useLocation()
	
	const navItems = [
		{ path: '/', icon: '🏠', label: 'Home' },
		{ path: '/summarizer', icon: '📝', label: 'Summarizer' },
		{ path: '/glossary', icon: '📘', label: 'Glossary' },
		{ path: '/quiz', icon: '🧠', label: 'Quiz' },
		{ path: '/calendar', icon: '📅', label: 'Calendar' },
		{ path: '/voice', icon: '🎤', label: 'Voice' },
	]

	return (
		<motion.nav 
			className="floating-nav"
			initial={{ y: -100, opacity: 0 }}
			animate={{ y: 0, opacity: 1 }}
			transition={{ duration: 0.5, ease: "easeOut" }}
		>
			<div className="flex items-center gap-1">
				<Link to="/" className="flex items-center gap-2 mr-4">
					<motion.span 
						className="text-2xl"
						animate={{ rotate: [0, 10, -10, 0] }}
						transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
					>
						📚
					</motion.span>
					<span className="font-bold text-gradient hidden sm:block">Notepal</span>
				</Link>
				
				<div className="flex items-center gap-1">
					{navItems.map((item) => (
						<Link
							key={item.path}
							to={item.path}
							className={`relative px-3 py-2 rounded-full transition-all duration-300 ${
								location.pathname === item.path
									? 'bg-gradient-to-r from-neon-purple to-neon-pink text-white shadow-neon'
									: 'hover:bg-gray-100 dark:hover:bg-gray-800'
							}`}
						>
							<span className="text-lg">{item.icon}</span>
							<span className="hidden md:inline ml-1 text-sm font-medium">{item.label}</span>
							{location.pathname === item.path && (
								<motion.div
									className="absolute inset-0 bg-gradient-to-r from-neon-purple to-neon-pink rounded-full"
									layoutId="activeTab"
									style={{ zIndex: -1 }}
								/>
							)}
						</Link>
					))}
				</div>

				<button 
					onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} 
					className="ml-4 p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-300"
					aria-label="Toggle theme"
				>
					<motion.span
						key={theme}
						initial={{ rotate: -180, opacity: 0 }}
						animate={{ rotate: 0, opacity: 1 }}
						transition={{ duration: 0.3 }}
					>
						{theme === 'dark' ? '🌞' : '🌙'}
					</motion.span>
				</button>
			</div>
		</motion.nav>
	)
}

export default function App() {
	const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light')

	useEffect(() => {
		const root = document.documentElement
		if (theme === 'dark') root.classList.add('dark')
		else root.classList.remove('dark')
		localStorage.setItem('theme', theme)
	}, [theme])

	return (
		<BrowserRouter>
			<div className="min-h-screen theme-gradient text-gray-900 dark:text-gray-100 relative overflow-x-hidden">
				<FloatingNav theme={theme} setTheme={setTheme} />
				
				{/* Background decorative elements */}
				<div className="fixed inset-0 overflow-hidden pointer-events-none">
					<motion.div 
						className="absolute top-20 left-10 w-32 h-32 bg-neon-purple/10 rounded-full blur-xl"
						animate={{ 
							scale: [1, 1.2, 1],
							opacity: [0.3, 0.6, 0.3]
						}}
						transition={{ duration: 4, repeat: Infinity }}
					/>
					<motion.div 
						className="absolute top-40 right-20 w-24 h-24 bg-neon-pink/10 rounded-full blur-xl"
						animate={{ 
							scale: [1.2, 1, 1.2],
							opacity: [0.6, 0.3, 0.6]
						}}
						transition={{ duration: 3, repeat: Infinity }}
					/>
					<motion.div 
						className="absolute bottom-20 left-1/3 w-40 h-40 bg-neon-blue/10 rounded-full blur-xl"
						animate={{ 
							scale: [1, 1.3, 1],
							opacity: [0.2, 0.5, 0.2]
						}}
						transition={{ duration: 5, repeat: Infinity }}
					/>
				</div>

				<main className="pt-20 pb-8 px-4 max-w-7xl mx-auto relative z-10">
					<AnimatePresence mode="wait">
						<Routes>
							<Route path="/" element={<Home />} />
							<Route path="/summarizer" element={<SummarizerPage />} />
							<Route path="/glossary" element={<GlossaryPage />} />
							<Route path="/quiz" element={<QuizPage />} />
							<Route path="/calendar" element={<CalendarPage />} />
							<Route path="/voice" element={<VoicePage />} />
							<Route path="*" element={<Home />} />
						</Routes>
					</AnimatePresence>
				</main>

				<footer className="relative z-10 border-t border-gray-200/50 dark:border-gray-700/50 py-8 text-center">
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ delay: 0.5 }}
						className="text-sm text-gray-600 dark:text-gray-400"
					>
						© {new Date().getFullYear()} Notepal · Your AI Study Companion
						<div className="mt-2 flex justify-center gap-4 text-xs">
							<span>Built with ❤️ for learners</span>
							<span>•</span>
							<span className="text-gradient">GenZ Study Café Vibes</span>
						</div>
					</motion.div>
				</footer>

				<Toaster 
					position="bottom-right"
					toastOptions={{
						duration: 3000,
						style: {
							background: 'rgba(255, 255, 255, 0.9)',
							backdropFilter: 'blur(10px)',
							border: '1px solid rgba(139, 92, 246, 0.3)',
							borderRadius: '16px',
						},
					}}
				/>
			</div>
		</BrowserRouter>
	)
}