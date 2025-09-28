import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import axios from 'axios'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths } from 'date-fns'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

const CATEGORIES = [
	{ id: 'study', name: 'Study Session', color: 'neon-purple', emoji: '📚' },
	{ id: 'assignment', name: 'Assignment', color: 'neon-pink', emoji: '📝' },
	{ id: 'exam', name: 'Exam', color: 'neon-blue', emoji: '🎯' },
	{ id: 'project', name: 'Project', color: 'neon-green', emoji: '🚀' },
	{ id: 'deadline', name: 'Deadline', color: 'neon-yellow', emoji: '⏰' },
	{ id: 'personal', name: 'Personal', color: 'neon-cyan', emoji: '🌟' }
]

export default function CalendarPage() {
	const [currentDate, setCurrentDate] = useState(new Date())
	const [tasks, setTasks] = useState([])
	const [selectedDate, setSelectedDate] = useState(new Date())
	const [showTaskModal, setShowTaskModal] = useState(false)
	const [editingTask, setEditingTask] = useState(null)
	const [isLoading, setIsLoading] = useState(false)
	const [viewMode, setViewMode] = useState('calendar') // 'calendar' or 'list'

	const [taskForm, setTaskForm] = useState({
		title: '',
		description: '',
		category: 'study',
		startAt: '',
		endAt: '',
		allDay: false
	})

	useEffect(() => {
		fetchTasks()
	}, [])

	const fetchTasks = async () => {
		try {
			const response = await axios.get(`${API_BASE}/api/tasks?userId=demo-user`)
			setTasks(response.data.tasks || [])
		} catch (error) {
			console.error('Failed to fetch tasks:', error)
			toast.error('Failed to load tasks')
		}
	}

	const createTask = async () => {
		if (!taskForm.title.trim()) {
			toast.error('Please enter a task title!')
			return
		}

		setIsLoading(true)
		try {
			const taskData = {
				...taskForm,
				userId: 'demo-user',
				startAt: taskForm.startAt || selectedDate.toISOString(),
				endAt: taskForm.endAt || null
			}

			const response = await axios.post(`${API_BASE}/api/tasks`, taskData)
			setTasks([...tasks, response.data.task])
			setShowTaskModal(false)
			resetTaskForm()
			toast.success('✨ Task created successfully!')
		} catch (error) {
			console.error('Failed to create task:', error)
			toast.error('Failed to create task')
		} finally {
			setIsLoading(false)
		}
	}

	const updateTask = async () => {
		if (!taskForm.title.trim()) {
			toast.error('Please enter a task title!')
			return
		}

		setIsLoading(true)
		try {
			const response = await axios.patch(`${API_BASE}/api/tasks/${editingTask.id}`, taskForm)
			setTasks(tasks.map(task => task.id === editingTask.id ? response.data.task : task))
			setShowTaskModal(false)
			setEditingTask(null)
			resetTaskForm()
			toast.success('✅ Task updated successfully!')
		} catch (error) {
			console.error('Failed to update task:', error)
			toast.error('Failed to update task')
		} finally {
			setIsLoading(false)
		}
	}

	const deleteTask = async (taskId) => {
		try {
			await axios.delete(`${API_BASE}/api/tasks/${taskId}`)
			setTasks(tasks.filter(task => task.id !== taskId))
			toast.success('🗑️ Task deleted successfully!')
		} catch (error) {
			console.error('Failed to delete task:', error)
			toast.error('Failed to delete task')
		}
	}

	const resetTaskForm = () => {
		setTaskForm({
			title: '',
			description: '',
			category: 'study',
			startAt: '',
			endAt: '',
			allDay: false
		})
	}

	const openTaskModal = (date = null, task = null) => {
		if (task) {
			setEditingTask(task)
			setTaskForm({
				title: task.title,
				description: task.description || '',
				category: task.category,
				startAt: task.start_at ? format(new Date(task.start_at), "yyyy-MM-dd'T'HH:mm") : '',
				endAt: task.end_at ? format(new Date(task.end_at), "yyyy-MM-dd'T'HH:mm") : '',
				allDay: task.all_day || false
			})
		} else {
			setEditingTask(null)
			resetTaskForm()
			if (date) {
				setSelectedDate(date)
				setTaskForm(prev => ({
					...prev,
					startAt: format(date, "yyyy-MM-dd'T'09:00")
				}))
			}
		}
		setShowTaskModal(true)
	}

	const getTasksForDate = (date) => {
		return tasks.filter(task => {
			const taskDate = new Date(task.start_at)
			return isSameDay(taskDate, date)
		})
	}

	const getUpcomingTasks = () => {
		const now = new Date()
		return tasks
			.filter(task => new Date(task.start_at) >= now)
			.sort((a, b) => new Date(a.start_at) - new Date(b.start_at))
			.slice(0, 5)
	}

	const getCategoryInfo = (categoryId) => {
		return CATEGORIES.find(cat => cat.id === categoryId) || CATEGORIES[0]
	}

	const monthStart = startOfMonth(currentDate)
	const monthEnd = endOfMonth(currentDate)
	const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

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
					📅 Study Calendar & Tasks
				</h1>
				<p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
					Organize your study schedule, track deadlines, and manage tasks with drag & drop magic! 
					Stay on top of your academic game ✨
				</p>
			</motion.div>

			{/* Controls */}
			<div className="flex flex-col sm:flex-row justify-between items-center gap-4">
				<div className="flex items-center gap-4">
					<motion.button
						onClick={() => setCurrentDate(subMonths(currentDate, 1))}
						className="btn-secondary p-3"
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
					>
						←
					</motion.button>
					<h2 className="text-2xl font-bold text-gradient min-w-48 text-center">
						{format(currentDate, 'MMMM yyyy')}
					</h2>
					<motion.button
						onClick={() => setCurrentDate(addMonths(currentDate, 1))}
						className="btn-secondary p-3"
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
					>
						→
					</motion.button>
				</div>

				<div className="flex items-center gap-3">
					<div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
						<button
							onClick={() => setViewMode('calendar')}
							className={`px-4 py-2 rounded-lg transition-all ${
								viewMode === 'calendar' 
									? 'bg-gradient-to-r from-neon-purple to-neon-pink text-white' 
									: 'text-gray-600 dark:text-gray-300'
							}`}
						>
							📅 Calendar
						</button>
						<button
							onClick={() => setViewMode('list')}
							className={`px-4 py-2 rounded-lg transition-all ${
								viewMode === 'list' 
									? 'bg-gradient-to-r from-neon-purple to-neon-pink text-white' 
									: 'text-gray-600 dark:text-gray-300'
							}`}
						>
							📋 List
						</button>
					</div>
					
					<motion.button
						onClick={() => openTaskModal(selectedDate)}
						className="btn-primary"
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
					>
						➕ Add Task
					</motion.button>
				</div>
			</div>

			<div className="grid lg:grid-cols-4 gap-8">
				{/* Main Content */}
				<div className="lg:col-span-3">
					{viewMode === 'calendar' ? (
						/* Calendar View */
						<motion.div
							initial={{ x: -50, opacity: 0 }}
							animate={{ x: 0, opacity: 1 }}
							className="calendar-container"
						>
							{/* Calendar Header */}
							<div className="grid grid-cols-7 gap-2 mb-4">
								{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
									<div key={day} className="text-center font-semibold text-gray-600 dark:text-gray-300 py-2">
										{day}
									</div>
								))}
							</div>

							{/* Calendar Grid */}
							<div className="grid grid-cols-7 gap-2">
								{monthDays.map(day => {
									const dayTasks = getTasksForDate(day)
									const isSelected = isSameDay(day, selectedDate)
									const isCurrentDay = isToday(day)

									return (
										<motion.div
											key={day.toISOString()}
											onClick={() => setSelectedDate(day)}
											onDoubleClick={() => openTaskModal(day)}
											className={`
												min-h-24 p-2 rounded-xl cursor-pointer transition-all duration-300 border-2
												${isSelected 
													? 'border-neon-purple bg-neon-purple/10' 
													: 'border-gray-200 dark:border-gray-700 hover:border-neon-blue/50'
												}
												${isCurrentDay ? 'bg-neon-blue/10' : 'bg-white/50 dark:bg-gray-800/50'}
											`}
											whileHover={{ scale: 1.02 }}
											whileTap={{ scale: 0.98 }}
										>
											<div className={`text-sm font-semibold mb-1 ${
												isCurrentDay ? 'text-neon-blue' : 'text-gray-700 dark:text-gray-300'
											}`}>
												{format(day, 'd')}
											</div>
											
											<div className="space-y-1">
												{dayTasks.slice(0, 2).map(task => {
													const category = getCategoryInfo(task.category)
													return (
														<motion.div
															key={task.id}
															onClick={(e) => {
																e.stopPropagation()
																openTaskModal(null, task)
															}}
															className={`text-xs p-1 rounded bg-${category.color}/20 border border-${category.color}/30 truncate hover:bg-${category.color}/30 transition-colors`}
															whileHover={{ scale: 1.05 }}
														>
															{category.emoji} {task.title}
														</motion.div>
													)
												})}
												{dayTasks.length > 2 && (
													<div className="text-xs text-gray-500 text-center">
														+{dayTasks.length - 2} more
													</div>
												)}
											</div>
										</motion.div>
									)
								})}
							</div>
						</motion.div>
					) : (
						/* List View */
						<motion.div
							initial={{ x: -50, opacity: 0 }}
							animate={{ x: 0, opacity: 1 }}
							className="card p-6"
						>
							<h3 className="text-2xl font-bold text-gradient mb-6">📋 All Tasks</h3>
							
							{tasks.length > 0 ? (
								<div className="space-y-4">
									{tasks
										.sort((a, b) => new Date(a.start_at) - new Date(b.start_at))
										.map((task, index) => {
											const category = getCategoryInfo(task.category)
											const taskDate = new Date(task.start_at)
											
											return (
												<motion.div
													key={task.id}
													initial={{ y: 20, opacity: 0 }}
													animate={{ y: 0, opacity: 1 }}
													transition={{ delay: index * 0.05 }}
													className="p-4 rounded-2xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-l-4 border-neon-blue hover:shadow-lg transition-all duration-300"
												>
													<div className="flex justify-between items-start">
														<div className="flex-1">
															<div className="flex items-center gap-2 mb-2">
																<span className="text-lg">{category.emoji}</span>
																<span className={`px-2 py-1 rounded-full text-xs font-semibold bg-${category.color}/20 text-${category.color}`}>
																	{category.name}
																</span>
															</div>
															<h4 className="font-bold text-lg mb-1">{task.title}</h4>
															{task.description && (
																<p className="text-gray-600 dark:text-gray-300 mb-2">{task.description}</p>
															)}
															<div className="text-sm text-gray-500">
																📅 {format(taskDate, 'MMM dd, yyyy')}
																{!task.all_day && (
																	<span> at {format(taskDate, 'HH:mm')}</span>
																)}
															</div>
														</div>
														<div className="flex gap-2">
															<motion.button
																onClick={() => openTaskModal(null, task)}
																className="btn-secondary text-sm px-3 py-1"
																whileHover={{ scale: 1.05 }}
																whileTap={{ scale: 0.95 }}
															>
																✏️ Edit
															</motion.button>
															<motion.button
																onClick={() => deleteTask(task.id)}
																className="btn-secondary text-sm px-3 py-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
																whileHover={{ scale: 1.05 }}
																whileTap={{ scale: 0.95 }}
															>
																🗑️
															</motion.button>
														</div>
													</div>
												</motion.div>
											)
										})}
								</div>
							) : (
								<div className="text-center py-12">
									<div className="text-6xl mb-4">📋</div>
									<div className="text-gray-500">No tasks yet. Create your first task!</div>
								</div>
							)}
						</motion.div>
					)}
				</div>

				{/* Sidebar */}
				<motion.div
					initial={{ x: 50, opacity: 0 }}
					animate={{ x: 0, opacity: 1 }}
					transition={{ delay: 0.2 }}
					className="space-y-6"
				>
					{/* Upcoming Tasks */}
					<div className="card p-6">
						<h3 className="text-xl font-bold text-gradient mb-4">🔮 Upcoming</h3>
						<div className="space-y-3">
							{getUpcomingTasks().map((task, index) => {
								const category = getCategoryInfo(task.category)
								const taskDate = new Date(task.start_at)
								
								return (
									<motion.div
										key={task.id}
										initial={{ x: 20, opacity: 0 }}
										animate={{ x: 0, opacity: 1 }}
										transition={{ delay: index * 0.1 }}
										className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
										onClick={() => openTaskModal(null, task)}
									>
										<div className="flex items-center gap-2 mb-1">
											<span>{category.emoji}</span>
											<span className="font-medium text-sm truncate">{task.title}</span>
										</div>
										<div className="text-xs text-gray-500">
											{format(taskDate, 'MMM dd')}
											{!task.all_day && (
												<span> • {format(taskDate, 'HH:mm')}</span>
											)}
										</div>
									</motion.div>
								)
							})}
							{getUpcomingTasks().length === 0 && (
								<div className="text-center py-6 text-gray-500">
									<div className="text-3xl mb-2">🎉</div>
									<div className="text-sm">All caught up!</div>
								</div>
							)}
						</div>
					</div>

					{/* Categories */}
					<div className="card p-6">
						<h3 className="text-xl font-bold text-gradient mb-4">🏷️ Categories</h3>
						<div className="space-y-2">
							{CATEGORIES.map(category => {
								const count = tasks.filter(task => task.category === category.id).length
								return (
									<div key={category.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
										<div className="flex items-center gap-2">
											<span>{category.emoji}</span>
											<span className="text-sm font-medium">{category.name}</span>
										</div>
										<span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded-full">
											{count}
										</span>
									</div>
								)
							})}
						</div>
					</div>
				</motion.div>
			</div>

			{/* Task Modal */}
			<AnimatePresence>
				{showTaskModal && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
						onClick={() => setShowTaskModal(false)}
					>
						<motion.div
							initial={{ scale: 0.9, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							exit={{ scale: 0.9, opacity: 0 }}
							className="card p-8 max-w-md w-full"
							onClick={(e) => e.stopPropagation()}
						>
							<h3 className="text-2xl font-bold text-gradient mb-6">
								{editingTask ? '✏️ Edit Task' : '➕ Create Task'}
							</h3>

							<div className="space-y-4">
								<div>
									<label className="block text-sm font-medium mb-2">Title</label>
									<input
										type="text"
										value={taskForm.title}
										onChange={(e) => setTaskForm({...taskForm, title: e.target.value})}
										placeholder="Enter task title..."
										className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 focus:border-neon-purple focus:outline-none transition-all duration-300"
									/>
								</div>

								<div>
									<label className="block text-sm font-medium mb-2">Description</label>
									<textarea
										value={taskForm.description}
										onChange={(e) => setTaskForm({...taskForm, description: e.target.value})}
										placeholder="Optional description..."
										rows={3}
										className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 focus:border-neon-purple focus:outline-none transition-all duration-300 resize-none"
									/>
								</div>

								<div>
									<label className="block text-sm font-medium mb-2">Category</label>
									<select
										value={taskForm.category}
										onChange={(e) => setTaskForm({...taskForm, category: e.target.value})}
										className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 focus:border-neon-purple focus:outline-none transition-all duration-300"
									>
										{CATEGORIES.map(category => (
											<option key={category.id} value={category.id}>
												{category.emoji} {category.name}
											</option>
										))}
									</select>
								</div>

								<div>
									<label className="block text-sm font-medium mb-2">Start Date & Time</label>
									<input
										type="datetime-local"
										value={taskForm.startAt}
										onChange={(e) => setTaskForm({...taskForm, startAt: e.target.value})}
										className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 focus:border-neon-purple focus:outline-none transition-all duration-300"
									/>
								</div>

								<div>
									<label className="block text-sm font-medium mb-2">End Date & Time (Optional)</label>
									<input
										type="datetime-local"
										value={taskForm.endAt}
										onChange={(e) => setTaskForm({...taskForm, endAt: e.target.value})}
										className="w-full px-4 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 focus:border-neon-purple focus:outline-none transition-all duration-300"
									/>
								</div>

								<div className="flex items-center gap-2">
									<input
										type="checkbox"
										id="allDay"
										checked={taskForm.allDay}
										onChange={(e) => setTaskForm({...taskForm, allDay: e.target.checked})}
										className="rounded border-gray-300 text-neon-purple focus:ring-neon-purple"
									/>
									<label htmlFor="allDay" className="text-sm font-medium">All Day Event</label>
								</div>
							</div>

							<div className="flex gap-3 mt-8">
								<motion.button
									onClick={editingTask ? updateTask : createTask}
									disabled={isLoading}
									className="btn-primary flex-1 disabled:opacity-50"
									whileHover={{ scale: 1.02 }}
									whileTap={{ scale: 0.98 }}
								>
									{isLoading ? 'Saving...' : (editingTask ? '✅ Update' : '➕ Create')}
								</motion.button>
								<motion.button
									onClick={() => setShowTaskModal(false)}
									className="btn-secondary px-6"
									whileHover={{ scale: 1.02 }}
									whileTap={{ scale: 0.98 }}
								>
									Cancel
								</motion.button>
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</motion.div>
	)
}
