import { useState } from 'react'

function TaskSelector({ tasks, selectedTask, onSelectTask, customMinutes, onSetMinutes, onStartPomodoro }) {
    const [focusMode, setFocusMode] = useState('free') // 'free' or 'task'

    // Get today's label (e.g., "Segunda 05/01")
    const getTodayLabel = () => {
        const now = new Date()
        const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
        const day = days[now.getDay()]
        const date = now.getDate().toString().padStart(2, '0')
        const month = (now.getMonth() + 1).toString().padStart(2, '0')
        return `${day} ${date}/${month}`
    }

    // Filter tasks for today
    const todayLabel = getTodayLabel()
    const todayTasks = tasks.filter(t => {
        // Match various day formats
        return t.day && (
            t.day.includes(todayLabel.split(' ')[0]) || // Match day name
            t.day === todayLabel // Exact match
        )
    })

    // Task type badges
    const typeColors = {
        lab: { bg: 'rgba(156, 39, 176, 0.2)', color: '#ce93d8', label: 'LAB' },
        revision: { bg: 'rgba(33, 150, 243, 0.2)', color: '#64b5f6', label: 'REV' },
        owasp: { bg: 'rgba(255, 152, 0, 0.2)', color: '#ffb74d', label: 'OWASP' },
        other: { bg: 'rgba(158, 158, 158, 0.2)', color: '#bdbdbd', label: 'OUTRO' }
    }

    const handleStartClick = () => {
        if (focusMode === 'free') {
            onSelectTask(null)
        }
        onStartPomodoro()
    }

    return (
        <div className="card animate-slide-up" style={{ marginBottom: 'var(--space-xl)', maxWidth: '500px', width: '100%' }}>
            <div className="card-header">
                <div className="card-title">🎯 Modo de Foco</div>
            </div>

            {/* Focus Mode Toggle */}
            <div style={{
                display: 'flex',
                gap: 'var(--space-sm)',
                marginBottom: 'var(--space-lg)',
                background: 'var(--gray-900)',
                padding: 'var(--space-xs)',
                borderRadius: 'var(--radius-md)'
            }}>
                <button
                    className={`btn ${focusMode === 'free' ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => {
                        setFocusMode('free')
                        onSelectTask(null)
                    }}
                    style={{ flex: 1 }}
                >
                    🆓 Foco Livre
                </button>
                <button
                    className={`btn ${focusMode === 'task' ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setFocusMode('task')}
                    style={{ flex: 1 }}
                >
                    📋 Vincular Task
                </button>
            </div>

            {/* Task Selection (when task mode) */}
            {focusMode === 'task' && (
                <div style={{ marginBottom: 'var(--space-lg)' }}>
                    <label style={{
                        fontSize: '0.8rem',
                        color: 'var(--gray-400)',
                        marginBottom: 'var(--space-xs)',
                        display: 'block'
                    }}>
                        Tasks de Hoje ({todayLabel})
                    </label>

                    {todayTasks.length === 0 ? (
                        <div style={{
                            padding: 'var(--space-md)',
                            background: 'var(--gray-900)',
                            borderRadius: 'var(--radius-md)',
                            textAlign: 'center',
                            color: 'var(--gray-500)'
                        }}>
                            Nenhuma task para hoje. Use "Foco Livre" ou crie uma task.
                        </div>
                    ) : (
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 'var(--space-xs)',
                            maxHeight: '200px',
                            overflowY: 'auto'
                        }}>
                            {todayTasks.map(task => {
                                const typeStyle = typeColors[task.type] || typeColors.other
                                const isSelected = selectedTask?.id === task.id

                                return (
                                    <button
                                        key={task.id}
                                        onClick={() => onSelectTask(task)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: 'var(--space-sm) var(--space-md)',
                                            background: isSelected ? 'var(--gold-500)' : 'var(--gray-800)',
                                            border: isSelected ? '2px solid var(--gold-400)' : '2px solid transparent',
                                            borderRadius: 'var(--radius-md)',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                            color: isSelected ? 'var(--black)' : 'var(--white)',
                                            textAlign: 'left'
                                        }}
                                    >
                                        <span style={{
                                            fontSize: '0.9rem',
                                            fontWeight: isSelected ? '600' : '400',
                                            flex: 1,
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {task.title}
                                        </span>
                                        <span style={{
                                            fontSize: '0.7rem',
                                            padding: '2px 8px',
                                            borderRadius: 'var(--radius-sm)',
                                            background: typeStyle.bg,
                                            color: typeStyle.color,
                                            marginLeft: 'var(--space-sm)',
                                            fontWeight: '600'
                                        }}>
                                            {typeStyle.label}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Custom Time Input */}
            <div style={{ marginBottom: 'var(--space-lg)' }}>
                <label style={{
                    fontSize: '0.8rem',
                    color: 'var(--gray-400)',
                    marginBottom: 'var(--space-xs)',
                    display: 'block'
                }}>
                    ⏱️ Tempo de Foco (minutos)
                </label>
                <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                    {[15, 25, 45, 60].map(mins => (
                        <button
                            key={mins}
                            onClick={() => onSetMinutes(mins)}
                            className={`btn ${customMinutes === mins ? 'btn-primary' : 'btn-secondary'}`}
                            style={{
                                minWidth: '50px',
                                background: customMinutes === mins ? 'var(--gold-500)' : undefined,
                                color: customMinutes === mins ? 'var(--black)' : undefined
                            }}
                        >
                            {mins}
                        </button>
                    ))}
                    <input
                        type="number"
                        className="input"
                        value={customMinutes || ''}
                        onChange={(e) => onSetMinutes(parseInt(e.target.value) || 25)}
                        placeholder="Custom"
                        min="5"
                        max="120"
                        style={{ width: '80px', textAlign: 'center' }}
                    />
                </div>
            </div>

            {/* Start Button */}
            <button
                className="btn btn-primary"
                onClick={handleStartClick}
                disabled={focusMode === 'task' && !selectedTask && todayTasks.length > 0}
                style={{
                    width: '100%',
                    padding: 'var(--space-md)',
                    fontSize: '1.1rem',
                    fontWeight: '700',
                    background: 'linear-gradient(135deg, var(--gold-500), var(--gold-600))',
                    color: 'var(--black)'
                }}
            >
                ▶️ INICIAR POMODORO
                {selectedTask && (
                    <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: '400', marginTop: '4px' }}>
                        {selectedTask.title}
                    </span>
                )}
            </button>
        </div>
    )
}

export default TaskSelector
