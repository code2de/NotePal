import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

const features = [
	{
		title: 'AI Summarizer',
		desc: 'Transform lengthy notes into concise, digestible summaries with AI magic ✨',
		icon: '📝',
		to: '/summarizer',
		gradient: 'from-neon-purple to-neon-pink',
		delay: 0.1
	},
	{
		title: 'Smart Glossary',
		desc: 'Extract key terms and definitions automatically. Download as TXT or CSV 📄',
		icon: '📘',
		to: '/glossary',
		gradient: 'from-neon-blue to-neon-cyan',
		delay: 0.2
	},
	{
		title: 'Neon Quiz Generator',
		desc: 'Create stunning interactive quizzes with GenZ vibes and neon styling 🎮',
		icon: '🧠',
		to: '/quiz',
		gradient: 'from-neon-pink to-neon-yellow',
		delay: 0.3
	},
	{
		title: 'Study Calendar',
		desc: 'Organize deadlines, tasks, and study sessions with drag & drop magic 📅',
		icon: '📅',
		to: '/calendar',
		gradient: 'from-neon-green to-neon-cyan',
		delay: 0.4
	},
	{
		title: 'Voice Notes',
		desc: 'Transcribe speech into accurate text notes for hands-free studying 🎤',
		icon: '🎤',
		to: '/voice',
		gradient: 'from-neon-yellow to-neon-pink',
		delay: 0.5
	}
]

const stats = [
	{ number: '10K+', label: 'Notes Summarized', icon: '📊' },
	{ number: '5K+', label: 'Quizzes Created', icon: '🎯' },
	{ number: '2K+', label: 'Study Sessions', icon: '⏰' },
	{ number: '99%', label: 'Student Satisfaction', icon: '💯' }
]

export default function Home() {
	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			className="space-y-16"
		>
			{/* Hero Section */}
			<section className="text-center py-16 relative">
				<motion.div
					initial={{ y: 50, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					transition={{ duration: 0.8, ease: "easeOut" }}
				>
					<h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight mb-6">
						<span className="text-gradient">Your AI Study</span>
						<br />
						<span className="text-cafe">Café Companion</span>
					</h1>
					<p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
						Welcome to the coziest digital study space! ☕ Summarize notes, create neon quizzes, 
						build glossaries, and organize your study life with GenZ vibes and AI magic.
					</p>
				</motion.div>

				<motion.div
					initial={{ y: 30, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					transition={{ delay: 0.3, duration: 0.6 }}
					className="mt-8 flex flex-col sm:flex-row gap-4 justify-center items-center"
				>
					<Link to="/summarizer" className="btn-primary text-lg px-8 py-4">
						Start Studying ✨
					</Link>
					<Link to="/quiz" className="btn-neon text-lg px-8 py-4">
						Try Neon Quiz 🎮
					</Link>
				</motion.div>
			</section>

			{/* Stats Section */}
			<section className="py-12">
				<div className="grid grid-cols-2 md:grid-cols-4 gap-6">
					{stats.map((stat, index) => (
						<motion.div
							key={stat.label}
							initial={{ scale: 0.8, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							transition={{ delay: 0.1 * index, duration: 0.5 }}
							className="text-center p-6 card hover:card-neon group"
						>
							<div className="text-3xl mb-2 group-hover:animate-bounce">{stat.icon}</div>
							<div className="text-3xl font-bold text-gradient mb-1">{stat.number}</div>
							<div className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</div>
						</motion.div>
					))}
				</div>
			</section>

			{/* Features Section */}
			<section id="features" className="py-12">
				<motion.div
					initial={{ y: 30, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					transition={{ delay: 0.2 }}
					className="text-center mb-12"
				>
					<h2 className="text-4xl font-bold text-gradient mb-4">Study Tools That Spark Joy</h2>
					<p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
						Everything you need for an amazing study experience, designed with GenZ aesthetics and powered by AI
					</p>
				</motion.div>

				<div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
					{features.map((feature, index) => (
						<motion.div
							key={feature.title}
							initial={{ y: 50, opacity: 0 }}
							animate={{ y: 0, opacity: 1 }}
							transition={{ delay: feature.delay, duration: 0.6 }}
							className="group"
						>
							<Link to={feature.to} className="block">
								<div className="card p-8 h-full hover:shadow-2xl transition-all duration-500 group-hover:scale-105 relative overflow-hidden">
									{/* Gradient background on hover */}
									<div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
									
									<div className="relative z-10">
										<motion.div 
											className="text-5xl mb-4 group-hover:animate-float"
											whileHover={{ scale: 1.2, rotate: 10 }}
											transition={{ type: "spring", stiffness: 300 }}
										>
											{feature.icon}
										</motion.div>
										<h3 className="text-xl font-bold mb-3 group-hover:text-gradient transition-all duration-300">
											{feature.title}
										</h3>
										<p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
											{feature.desc}
										</p>
										<div className={`inline-flex items-center text-sm font-semibold bg-gradient-to-r ${feature.gradient} bg-clip-text text-transparent group-hover:animate-pulse`}>
											Explore Feature →
										</div>
									</div>
								</div>
							</Link>
						</motion.div>
					))}
				</div>
			</section>

			{/* CTA Section */}
			<section className="py-16 text-center">
				<motion.div
					initial={{ scale: 0.9, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					transition={{ delay: 0.5, duration: 0.6 }}
					className="card-neon p-12 max-w-4xl mx-auto"
				>
					<h2 className="text-3xl font-bold text-gradient mb-4">
						Ready to Transform Your Study Game? 🚀
					</h2>
					<p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
						Join thousands of students who've made studying fun, efficient, and aesthetically pleasing 
						with our AI-powered study café experience.
					</p>
					<div className="flex flex-col sm:flex-row gap-4 justify-center">
						<Link to="/summarizer" className="btn-primary text-lg px-8 py-4">
							Start Your Study Session ☕
						</Link>
						<Link to="/calendar" className="btn-secondary text-lg px-8 py-4">
							Plan Your Schedule 📋
						</Link>
					</div>
				</motion.div>
			</section>
		</motion.div>
	)
}