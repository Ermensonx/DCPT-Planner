import { useState, useEffect, useRef, useCallback } from 'react'
import { useApp } from '../App'
import TaskSelector from '../components/Pomodoro/TaskSelector'

function Pomodoro() {
    const { logPomodoroSession, pomodoroStats, tasks } = useApp()

    // Timer settings
    const [settings, setSettings] = useState({
        workDuration: 25,
        shortBreak: 5,
        longBreak: 15,
        sessionsBeforeLongBreak: 4
    })

    // Timer state
    const [mode, setMode] = useState('work') // work, shortBreak, longBreak
    const [timeLeft, setTimeLeft] = useState(settings.workDuration * 60)
    const [isRunning, setIsRunning] = useState(false)
    const [sessionCount, setSessionCount] = useState(0)
    const [showSettings, setShowSettings] = useState(false)

    // Task integration state
    const [selectedTask, setSelectedTask] = useState(null)
    const [customMinutes, setCustomMinutes] = useState(25)
    const [showTaskSelector, setShowTaskSelector] = useState(true)

    const intervalRef = useRef(null)
    const audioRef = useRef(null)

    // Calculate progress percentage
    const totalTime = mode === 'work'
        ? (customMinutes || settings.workDuration) * 60
        : mode === 'shortBreak'
            ? settings.shortBreak * 60
            : settings.longBreak * 60

    const progress = ((totalTime - timeLeft) / totalTime) * 100

    // Format time display
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }

    // Request notification permission
    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission()
        }
    }, [])

    // Timer logic
    useEffect(() => {
        if (isRunning && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => prev - 1)
            }, 1000)
        } else if (timeLeft === 0) {
            handleTimerComplete()
        }

        return () => clearInterval(intervalRef.current)
    }, [isRunning, timeLeft])

    // Handle timer complete
    const handleTimerComplete = useCallback(() => {
        setIsRunning(false)

        // Play sound
        if (audioRef.current) {
            audioRef.current.play().catch(() => { })
        }

        // Show notification
        if ('Notification' in window && Notification.permission === 'granted') {
            const title = mode === 'work'
                ? '🍅 Pomodoro Concluído!'
                : '☕ Pausa Finalizada!'
            const body = mode === 'work'
                ? selectedTask
                    ? `Sessão de "${selectedTask.title}" finalizada!`
                    : 'Hora de uma pausa. Você merece!'
                : 'Pronto para mais um round?'

            new Notification(title, { body, icon: '🍅' })
        }

        // Log work session with task info
        if (mode === 'work') {
            logPomodoroSession({
                type: 'work',
                duration: customMinutes || settings.workDuration,
                completed: true,
                taskId: selectedTask?.id || null,
                taskTitle: selectedTask?.title || null
            })

            const newCount = sessionCount + 1
            setSessionCount(newCount)

            // Determine next break type
            if (newCount % settings.sessionsBeforeLongBreak === 0) {
                setMode('longBreak')
                setTimeLeft(settings.longBreak * 60)
            } else {
                setMode('shortBreak')
                setTimeLeft(settings.shortBreak * 60)
            }

            // Show task selector for next session
            setShowTaskSelector(true)
        } else {
            // After break, go back to work
            setMode('work')
            setTimeLeft((customMinutes || settings.workDuration) * 60)
        }
    }, [mode, sessionCount, settings, logPomodoroSession, selectedTask, customMinutes])

    // Start pomodoro with task
    const startPomodoro = () => {
        setShowTaskSelector(false)
        setMode('work')
        setTimeLeft((customMinutes || settings.workDuration) * 60)
        setIsRunning(true)
    }

    // Controls
    const toggleTimer = () => setIsRunning(!isRunning)

    const resetTimer = () => {
        setIsRunning(false)
        setTimeLeft(mode === 'work'
            ? (customMinutes || settings.workDuration) * 60
            : mode === 'shortBreak'
                ? settings.shortBreak * 60
                : settings.longBreak * 60
        )
    }

    const stopAndReturn = () => {
        setIsRunning(false)
        setShowTaskSelector(true)
        setSelectedTask(null)
        setTimeLeft((customMinutes || settings.workDuration) * 60)
    }

    const skipToNext = () => {
        setIsRunning(false)
        if (mode === 'work') {
            setMode('shortBreak')
            setTimeLeft(settings.shortBreak * 60)
        } else {
            setMode('work')
            setTimeLeft((customMinutes || settings.workDuration) * 60)
            setShowTaskSelector(true)
        }
    }

    const switchMode = (newMode) => {
        setIsRunning(false)
        setMode(newMode)
        switch (newMode) {
            case 'work':
                setTimeLeft((customMinutes || settings.workDuration) * 60)
                break
            case 'shortBreak':
                setTimeLeft(settings.shortBreak * 60)
                break
            case 'longBreak':
                setTimeLeft(settings.longBreak * 60)
                break
        }
    }

    // Update settings
    const updateSettings = (key, value) => {
        const newSettings = { ...settings, [key]: parseInt(value) || 0 }
        setSettings(newSettings)

        // Update current timer if not running
        if (!isRunning) {
            if (mode === 'work') setTimeLeft(newSettings.workDuration * 60)
            else if (mode === 'shortBreak') setTimeLeft(newSettings.shortBreak * 60)
            else setTimeLeft(newSettings.longBreak * 60)
        }
    }

    const modeLabels = {
        work: selectedTask ? `📋 ${selectedTask.title}` : '🍅 FOCO',
        shortBreak: '☕ PAUSA CURTA',
        longBreak: '🌴 PAUSA LONGA'
    }

    const modeColors = {
        work: 'var(--gold-500)',
        shortBreak: 'var(--success)',
        longBreak: 'var(--info)'
    }

    return (
        <div className="animate-fade-in">
            {/* Hidden audio element for notification sound */}
            <audio ref={audioRef} preload="auto">
                <source src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleVwbV7XG5p5MEhBbmM3jnkwEC3qi2+qoaCdCp9fxnWMGAHSj4uuySh9CpNj0p2wNDYSq5/HKeyd3qt33rWwbKY+w6urIcjKAq+LmtHQZEXut5emzei6Dre/6yYA2GJGt4+ixahxCp9rypWoBAHyb1eSiYB48rOftuGEHBnSb1+eociVpruf1yIYsLJaz5vDPj0JMsOPntXEgI4Ki2OCqcxVguOrttnsVFIOh1OCoaxttq+XzxYU5L4yq4eu0dTB9sO/4zYhBRJe03PS5hDVxruDqrHAaInKa0t6sZyJysuPyvHklKnud1OSvaxlms9ztw4MyNZG46/bVhjo=" type="audio/wav" />
            </audio>

            <div className="pomodoro-container">
                {/* Task Selector (shown before starting) */}
                {showTaskSelector && mode === 'work' && !isRunning && (
                    <TaskSelector
                        tasks={tasks}
                        selectedTask={selectedTask}
                        onSelectTask={setSelectedTask}
                        customMinutes={customMinutes}
                        onSetMinutes={setCustomMinutes}
                        onStartPomodoro={startPomodoro}
                    />
                )}

                {/* Mode Tabs */}
                <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)' }}>
                    {['work', 'shortBreak', 'longBreak'].map(m => (
                        <button
                            key={m}
                            className={`btn ${mode === m ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => switchMode(m)}
                            style={{
                                background: mode === m ? modeColors[m] : undefined,
                                color: mode === m ? 'var(--black)' : undefined
                            }}
                        >
                            {m === 'work' ? '🍅 Foco' : m === 'shortBreak' ? '☕ Curta' : '🌴 Longa'}
                        </button>
                    ))}
                </div>

                {/* Linked Task Badge */}
                {selectedTask && mode === 'work' && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-sm)',
                        padding: 'var(--space-sm) var(--space-md)',
                        background: 'rgba(255, 193, 7, 0.15)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 'var(--space-lg)',
                        border: '1px solid var(--gold-500)'
                    }}>
                        <span style={{ color: 'var(--gold-500)' }}>🎯</span>
                        <span style={{ color: 'var(--gray-200)', fontSize: '0.9rem' }}>
                            Focando em: <strong style={{ color: 'var(--gold-400)' }}>{selectedTask.title}</strong>
                        </span>
                    </div>
                )}

                {/* Timer Circle */}
                <div className="pomodoro-timer" style={{ '--progress-color': modeColors[mode] }}>
                    {/* Background circle */}
                    <svg style={{ position: 'absolute', width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                        <circle
                            cx="150"
                            cy="150"
                            r="140"
                            fill="none"
                            stroke="var(--gray-800)"
                            strokeWidth="8"
                        />
                        <circle
                            cx="150"
                            cy="150"
                            r="140"
                            fill="none"
                            stroke={modeColors[mode]}
                            strokeWidth="8"
                            strokeDasharray={2 * Math.PI * 140}
                            strokeDashoffset={2 * Math.PI * 140 * (1 - progress / 100)}
                            strokeLinecap="round"
                            style={{ transition: 'stroke-dashoffset 1s linear' }}
                        />
                    </svg>

                    {/* Timer display */}
                    <div style={{ textAlign: 'center', zIndex: 1 }}>
                        <div className="pomodoro-time" style={{ color: modeColors[mode] }}>
                            {formatTime(timeLeft)}
                        </div>
                        <div className="pomodoro-label" style={{
                            maxWidth: '200px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                        }}>
                            {modeLabels[mode]}
                        </div>
                    </div>
                </div>

                {/* Controls */}
                <div className="pomodoro-controls">
                    <button className="pomodoro-btn" onClick={resetTimer} title="Reset">
                        🔄
                    </button>
                    <button
                        className="pomodoro-btn primary"
                        onClick={toggleTimer}
                        style={{ background: `linear-gradient(135deg, ${modeColors[mode]}, ${modeColors[mode]}dd)` }}
                    >
                        {isRunning ? '⏸️' : '▶️'}
                    </button>
                    <button className="pomodoro-btn" onClick={skipToNext} title="Skip">
                        ⏭️
                    </button>
                </div>

                {/* Stop & Return button when running */}
                {isRunning && (
                    <button
                        className="btn btn-ghost"
                        onClick={stopAndReturn}
                        style={{ marginTop: 'var(--space-md)', color: 'var(--danger)' }}
                    >
                        ⏹️ Parar e Trocar Task
                    </button>
                )}

                {/* Session Counter */}
                <div style={{ marginTop: 'var(--space-xl)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--gray-400)' }}>
                        Sessões completadas: <span style={{ color: 'var(--gold-500)', fontWeight: '700' }}>{sessionCount}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)', marginTop: 'var(--space-xs)' }}>
                        Próxima pausa longa em {settings.sessionsBeforeLongBreak - (sessionCount % settings.sessionsBeforeLongBreak)} sessões
                    </div>
                </div>

                {/* Settings Toggle */}
                <button
                    className="btn btn-ghost"
                    onClick={() => setShowSettings(!showSettings)}
                    style={{ marginTop: 'var(--space-xl)' }}
                >
                    ⚙️ Configurações
                </button>

                {/* Settings Panel */}
                {showSettings && (
                    <div className="card animate-slide-up" style={{ marginTop: 'var(--space-lg)', width: '100%', maxWidth: '400px' }}>
                        <div className="card-header">
                            <div className="card-title">⚙️ Configurações do Timer</div>
                        </div>
                        <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginBottom: 'var(--space-xs)', display: 'block' }}>
                                    Duração do Foco (minutos)
                                </label>
                                <input
                                    type="number"
                                    className="input"
                                    value={settings.workDuration}
                                    onChange={(e) => updateSettings('workDuration', e.target.value)}
                                    min="1"
                                    max="60"
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginBottom: 'var(--space-xs)', display: 'block' }}>
                                    Pausa Curta (minutos)
                                </label>
                                <input
                                    type="number"
                                    className="input"
                                    value={settings.shortBreak}
                                    onChange={(e) => updateSettings('shortBreak', e.target.value)}
                                    min="1"
                                    max="30"
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginBottom: 'var(--space-xs)', display: 'block' }}>
                                    Pausa Longa (minutos)
                                </label>
                                <input
                                    type="number"
                                    className="input"
                                    value={settings.longBreak}
                                    onChange={(e) => updateSettings('longBreak', e.target.value)}
                                    min="1"
                                    max="60"
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginBottom: 'var(--space-xs)', display: 'block' }}>
                                    Sessões antes da pausa longa
                                </label>
                                <input
                                    type="number"
                                    className="input"
                                    value={settings.sessionsBeforeLongBreak}
                                    onChange={(e) => updateSettings('sessionsBeforeLongBreak', e.target.value)}
                                    min="1"
                                    max="10"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-lg)', marginTop: 'var(--space-2xl)', maxWidth: '600px', margin: 'var(--space-2xl) auto' }}>
                <div className="stat-card" style={{ '--stat-bg': 'rgba(255, 193, 7, 0.2)' }}>
                    <div className="stat-icon">🍅</div>
                    <div className="stat-content">
                        <div className="stat-value">{pomodoroStats?.today?.sessions || 0}</div>
                        <div className="stat-label">Sessões Hoje</div>
                    </div>
                </div>
                <div className="stat-card" style={{ '--stat-bg': 'rgba(76, 175, 80, 0.2)' }}>
                    <div className="stat-icon">⏱️</div>
                    <div className="stat-content">
                        <div className="stat-value">{pomodoroStats?.today?.minutes || 0}</div>
                        <div className="stat-label">Minutos Hoje</div>
                    </div>
                </div>
                <div className="stat-card" style={{ '--stat-bg': 'rgba(156, 39, 176, 0.2)' }}>
                    <div className="stat-icon">🔥</div>
                    <div className="stat-content">
                        <div className="stat-value">{pomodoroStats?.week?.sessions || 0}</div>
                        <div className="stat-label">Esta Semana</div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Pomodoro

