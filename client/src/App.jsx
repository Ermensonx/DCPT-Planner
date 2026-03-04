import { useState, useEffect, createContext, useContext } from 'react'
import './index.css'

// Components
import Sidebar from './components/Layout/Sidebar'
import Header from './components/Layout/Header'
import Dashboard from './pages/Dashboard'
import Kanban from './pages/Kanban'
import Calendar from './pages/Calendar'
import Pomodoro from './pages/Pomodoro'
import Schedule from './pages/Schedule'
import Notes from './pages/Notes'

// Context for app state
export const AppContext = createContext()

export const useApp = () => useContext(AppContext)

// API Base URL
const API_URL = 'http://localhost:3001/api'

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [dailyQuote, setDailyQuote] = useState(null)
  const [schedule, setSchedule] = useState(null)
  const [currentWeek, setCurrentWeek] = useState(null)
  const [pomodoroStats, setPomodoroStats] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch daily quote
        const quoteRes = await fetch(`${API_URL}/quotes/daily`)
        if (quoteRes.ok) {
          const quote = await quoteRes.json()
          setDailyQuote(quote)
        }

        // Fetch schedule
        const scheduleRes = await fetch(`${API_URL}/schedule`)
        if (scheduleRes.ok) {
          const scheduleData = await scheduleRes.json()
          setSchedule(scheduleData)
        }

        // Fetch current week
        const currentRes = await fetch(`${API_URL}/schedule/current`)
        if (currentRes.ok) {
          const current = await currentRes.json()
          setCurrentWeek(current)
        }

        // Fetch pomodoro stats
        const pomoRes = await fetch(`${API_URL}/pomodoro/stats`)
        if (pomoRes.ok) {
          const stats = await pomoRes.json()
          setPomodoroStats(stats)
        }

        // Fetch tasks
        const tasksRes = await fetch(`${API_URL}/tasks`)
        if (tasksRes.ok) {
          const tasksData = await tasksRes.json()
          setTasks(tasksData)
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Refresh quote
  const refreshQuote = async () => {
    try {
      const res = await fetch(`${API_URL}/quotes/random`)
      if (res.ok) {
        const quote = await res.json()
        setDailyQuote(quote)
      }
    } catch (error) {
      console.error('Error fetching quote:', error)
    }
  }

  // Add task
  const addTask = async (taskData) => {
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      })
      if (res.ok) {
        const newTask = await res.json()
        setTasks(prev => [...prev, newTask])
        return newTask
      }
    } catch (error) {
      console.error('Error adding task:', error)
    }
  }

  // Update task
  const updateTask = async (taskId, updates) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })
      if (res.ok) {
        const updated = await res.json()
        setTasks(prev => prev.map(t => t.id === taskId ? updated : t))
        return updated
      }
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  // Delete task
  const deleteTask = async (taskId) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'DELETE'
      })
      if (res.ok) {
        setTasks(prev => prev.filter(t => t.id !== taskId))
      }
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  // Update task status (for drag & drop)
  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })
      if (res.ok) {
        const updated = await res.json()
        setTasks(prev => prev.map(t => t.id === taskId ? updated : t))
        return updated
      }
    } catch (error) {
      console.error('Error updating task status:', error)
    }
  }

  // Log pomodoro session
  const logPomodoroSession = async (sessionData) => {
    try {
      const res = await fetch(`${API_URL}/pomodoro/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessionData)
      })
      if (res.ok) {
        // Refresh stats
        const statsRes = await fetch(`${API_URL}/pomodoro/stats`)
        if (statsRes.ok) {
          const stats = await statsRes.json()
          setPomodoroStats(stats)
        }
      }
    } catch (error) {
      console.error('Error logging pomodoro:', error)
    }
  }

  // Context value
  const contextValue = {
    currentPage,
    setCurrentPage,
    dailyQuote,
    refreshQuote,
    schedule,
    currentWeek,
    pomodoroStats,
    tasks,
    addTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    logPomodoroSession,
    loading,
    sidebarOpen,
    setSidebarOpen,
    API_URL
  }

  // Render current page
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />
      case 'kanban':
        return <Kanban />
      case 'calendar':
        return <Calendar />
      case 'pomodoro':
        return <Pomodoro />
      case 'schedule':
        return <Schedule />
      case 'notes':
        return <Notes />
      default:
        return <Dashboard />
    }
  }

  return (
    <AppContext.Provider value={contextValue}>
      <div className="app-container">
        <Sidebar />
        <Header />
        <main className="main-content">
          {loading ? (
            <div className="empty-state">
              <div className="empty-state-icon animate-pulse">⏳</div>
              <div className="empty-state-title">Carregando...</div>
            </div>
          ) : (
            renderPage()
          )}
        </main>
      </div>
    </AppContext.Provider>
  )
}

export default App
