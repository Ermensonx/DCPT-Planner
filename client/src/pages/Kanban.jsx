import { useState } from 'react'
import { useApp } from '../App'

function Kanban() {
    const { tasks, addTask, updateTask, deleteTask, schedule, currentWeek } = useApp()
    const [showModal, setShowModal] = useState(false)
    const [editingTask, setEditingTask] = useState(null)
    const [selectedWeek, setSelectedWeek] = useState(1)
    const [selectedDay, setSelectedDay] = useState(null) // null = today, or specific day
    const [viewMode, setViewMode] = useState('week') // 'week' or 'status'
    const [draggedTask, setDraggedTask] = useState(null)

    const columns = [
        { id: 'backlog', title: 'Backlog', icon: '📋', color: 'var(--gray-500)' },
        { id: 'in-progress', title: 'Em Progresso', icon: '🔄', color: 'var(--info)' },
        { id: 'review', title: 'Revisão', icon: '🔍', color: 'var(--warning)' },
        { id: 'done', title: 'Concluído', icon: '✅', color: 'var(--success)' }
    ]

    const week = schedule?.weeks?.find(w => w.id === selectedWeek)

    // Get today's info
    const today = currentWeek?.today
    const todayDayOfWeek = today?.dayOfWeek || ''
    const todayDate = today?.date || ''

    // Get active day (selected or today)
    const activeDay = selectedDay || week?.days?.find(d => d.date === todayDate) || week?.days?.[0]
    const activeDayOfWeek = activeDay?.dayOfWeek || ''
    const activeDayDate = activeDay?.date || ''

    // Filter tasks by selected week
    const weekTasks = tasks.filter(t => t.week === selectedWeek)

    // Get active day's tasks that are in backlog
    const getActiveDayBacklogTasks = () => {
        return weekTasks.filter(t =>
            t.status === 'backlog' &&
            (t.day?.includes(activeDayOfWeek) || t.day?.includes(activeDayDate))
        )
    }

    // Start the day - move active day's backlog tasks to in-progress
    const startActiveDay = () => {
        const dayTasks = getActiveDayBacklogTasks()
        dayTasks.forEach(task => {
            updateTask(task.id, { ...task, status: 'in-progress' })
        })
    }

    // Group tasks by day
    const getTasksByDay = (dayOfWeek) => {
        return weekTasks.filter(t => t.day?.includes(dayOfWeek) || t.dayOfWeek === dayOfWeek)
    }

    // Group tasks by status (filter by active day if one is selected)
    const getTasksByStatus = (status) => {
        if (selectedDay) {
            return weekTasks.filter(t =>
                t.status === status &&
                (t.day?.includes(activeDayOfWeek) || t.day?.includes(activeDayDate))
            )
        }
        return weekTasks.filter(t => t.status === status)
    }

    const handleDragStart = (e, task) => {
        setDraggedTask(task)
        e.dataTransfer.effectAllowed = 'move'
    }

    const handleDragOver = (e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
    }

    const handleDrop = (e, newStatus) => {
        e.preventDefault()
        if (draggedTask && draggedTask.status !== newStatus) {
            updateTask(draggedTask.id, { ...draggedTask, status: newStatus })
        }
        setDraggedTask(null)
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        const formData = new FormData(e.target)
        const taskData = {
            title: formData.get('title'),
            description: formData.get('description'),
            type: formData.get('type'),
            priority: formData.get('priority'),
            week: parseInt(formData.get('week')),
            day: formData.get('day'),
            timeSlot: formData.get('timeSlot'),
            status: editingTask?.status || 'backlog'
        }

        if (editingTask) {
            updateTask(editingTask.id, { ...editingTask, ...taskData })
        } else {
            addTask(taskData)
        }

        setShowModal(false)
        setEditingTask(null)
    }

    const openEditModal = (task) => {
        setEditingTask(task)
        setShowModal(true)
    }

    const TaskCard = ({ task }) => (
        <div
            draggable
            onDragStart={(e) => handleDragStart(e, task)}
            className="kanban-card"
            style={{
                borderLeft: `3px solid ${task.type === 'lab' ? 'var(--gold-500)' :
                    task.type === 'revision' ? 'var(--info)' :
                        task.type === 'owasp' ? '#BA68C8' :
                            'var(--gray-500)'
                    }`,
                opacity: task.status === 'done' ? 0.7 : 1
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-sm)' }}>
                <span className={`task-type ${task.type}`}>
                    {task.type === 'lab' ? '💻' : task.type === 'revision' ? '📚' : task.type === 'owasp' ? '🔐' : '📝'} {task.type}
                </span>
                <span className={`priority-badge ${task.priority}`}>{task.priority}</span>
            </div>

            <div className="kanban-card-title">{task.title}</div>

            {task.description && (
                <div className="kanban-card-desc">{task.description}</div>
            )}

            <div style={{ display: 'flex', gap: 'var(--space-xs)', marginTop: 'var(--space-sm)', flexWrap: 'wrap' }}>
                {task.timeSlot && (
                    <span style={{
                        fontSize: '0.7rem',
                        background: 'var(--gray-700)',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        color: 'var(--gold-500)'
                    }}>
                        ⏰ {task.timeSlot}
                    </span>
                )}
                {task.day && (
                    <span style={{
                        fontSize: '0.7rem',
                        background: 'var(--gray-700)',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        color: 'var(--gray-300)'
                    }}>
                        📅 {task.day}
                    </span>
                )}
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-md)' }}>
                <button
                    onClick={() => openEditModal(task)}
                    style={{
                        background: 'none', border: 'none', color: 'var(--gray-400)',
                        cursor: 'pointer', fontSize: '0.8rem', padding: '4px 8px',
                        borderRadius: '4px', transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.background = 'var(--gray-700)'}
                    onMouseOut={(e) => e.target.style.background = 'none'}
                >
                    ✏️ Editar
                </button>
                <button
                    onClick={() => deleteTask(task.id)}
                    style={{
                        background: 'none', border: 'none', color: 'var(--error)',
                        cursor: 'pointer', fontSize: '0.8rem', padding: '4px 8px',
                        borderRadius: '4px', transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.background = 'rgba(244,67,54,0.1)'}
                    onMouseOut={(e) => e.target.style.background = 'none'}
                >
                    🗑️
                </button>
            </div>
        </div>
    )

    return (
        <div className="animate-fade-in">
            {/* Header with Week Selector and View Toggle */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
                <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                    {schedule?.weeks?.map(w => (
                        <button
                            key={w.id}
                            className={`btn ${selectedWeek === w.id ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setSelectedWeek(w.id)}
                            style={{ fontSize: '0.85rem' }}
                        >
                            {w.isFinal ? '🎯 Final' : `Sem ${w.id}`}
                        </button>
                    ))}
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                    <button
                        className={`btn ${viewMode === 'week' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setViewMode('week')}
                        style={{ fontSize: '0.85rem' }}
                    >
                        📅 Por Dia
                    </button>
                    <button
                        className={`btn ${viewMode === 'status' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setViewMode('status')}
                        style={{ fontSize: '0.85rem' }}
                    >
                        📊 Por Status
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={() => { setEditingTask(null); setShowModal(true); }}
                    >
                        + Nova Tarefa
                    </button>
                </div>
            </div>

            {/* Week Info Card */}
            {week && (
                <div style={{
                    background: 'linear-gradient(135deg, var(--gray-900), var(--gray-850))',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-lg)',
                    marginBottom: 'var(--space-xl)',
                    borderLeft: `4px solid ${week.color}`
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>Semana {week.id} • {week.dateRange}</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--white)' }}>{week.title}</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--gray-400)', marginTop: 'var(--space-xs)' }}>{week.subtitle}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>🎯 Objetivo</div>
                            <div style={{ fontSize: '0.9rem', color: week.color, fontWeight: '600' }}>{week.goal}</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--gray-300)', marginTop: 'var(--space-xs)' }}>
                                Meta: {week.labsTarget}
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-md)', flexWrap: 'wrap' }}>
                        {week.focus.map((f, i) => (
                            <span key={i} style={{
                                background: 'var(--gray-800)',
                                padding: '4px 10px',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '0.8rem',
                                color: 'var(--gray-300)'
                            }}>{f}</span>
                        ))}
                    </div>
                </div>
            )}

            {/* View by Day */}
            {viewMode === 'week' && week && (
                <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                    {week.days.map((day, dayIndex) => {
                        const dayTasks = getTasksByDay(day.dayOfWeek)
                        const completedTasks = dayTasks.filter(t => t.status === 'done').length

                        return (
                            <div
                                key={dayIndex}
                                style={{
                                    background: 'var(--gray-900)',
                                    borderRadius: 'var(--radius-lg)',
                                    padding: 'var(--space-md)',
                                    borderLeft: `4px solid ${day.labType === 'rest' ? 'var(--lab-rest)' :
                                        day.labType === 'hard' ? 'var(--lab-hard)' :
                                            day.labType === 'medium' ? 'var(--lab-medium)' :
                                                day.labType === 'review' ? 'var(--lab-review)' :
                                                    'var(--lab-easy)'
                                        }`
                                }}
                            >
                                {/* Day Header */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                        <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--white)' }}>{day.dayOfWeek}</span>
                                        <span style={{ fontSize: '0.85rem', color: 'var(--gray-400)' }}>{day.date}</span>
                                        <span className={`lab-badge ${day.labType}`}>{day.labType}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                        {dayTasks.length > 0 && (
                                            <span style={{
                                                fontSize: '0.8rem',
                                                color: completedTasks === dayTasks.length ? 'var(--success)' : 'var(--gray-400)'
                                            }}>
                                                {completedTasks}/{dayTasks.length} tarefas
                                            </span>
                                        )}
                                        <button
                                            onClick={() => {
                                                setEditingTask(null)
                                                setShowModal(true)
                                                // Pre-fill form will be done via hidden fields
                                            }}
                                            className="btn btn-ghost"
                                            style={{ fontSize: '0.8rem', padding: '4px 8px' }}
                                        >
                                            + Adicionar
                                        </button>
                                    </div>
                                </div>

                                {/* Day Schedule Summary */}
                                <div style={{
                                    background: 'var(--gray-850)',
                                    padding: 'var(--space-sm) var(--space-md)',
                                    borderRadius: 'var(--radius-sm)',
                                    marginBottom: 'var(--space-md)',
                                    fontSize: '0.8rem',
                                    color: 'var(--gray-400)'
                                }}>
                                    <strong style={{ color: 'var(--gold-500)' }}>📚 Revisão:</strong> {day.revision} |
                                    <strong style={{ color: 'var(--gold-500)', marginLeft: '8px' }}>💻 Lab:</strong> {day.lab}
                                </div>

                                {/* Tasks */}
                                {dayTasks.length > 0 ? (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-sm)' }}>
                                        {dayTasks.map(task => (
                                            <TaskCard key={task.id} task={task} />
                                        ))}
                                    </div>
                                ) : (
                                    <div style={{
                                        textAlign: 'center',
                                        padding: 'var(--space-lg)',
                                        color: 'var(--gray-500)',
                                        fontSize: '0.85rem'
                                    }}>
                                        Nenhuma tarefa para este dia
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}

            {/* View by Status (Traditional Kanban) */}
            {viewMode === 'status' && (
                <>
                    {/* Day Selector */}
                    {week && (
                        <div style={{
                            display: 'flex',
                            gap: 'var(--space-xs)',
                            marginBottom: 'var(--space-md)',
                            flexWrap: 'wrap'
                        }}>
                            <button
                                className={`btn ${!selectedDay ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setSelectedDay(null)}
                                style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                            >
                                📅 Todos os Dias
                            </button>
                            {week.days.map((day, i) => {
                                const isToday = day.date === todayDate
                                const isSelected = selectedDay?.date === day.date
                                return (
                                    <button
                                        key={i}
                                        className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                                        onClick={() => setSelectedDay(day)}
                                        style={{
                                            fontSize: '0.8rem',
                                            padding: '6px 12px',
                                            position: 'relative',
                                            borderColor: isToday && !isSelected ? 'var(--gold-500)' : undefined
                                        }}
                                    >
                                        {isToday && (
                                            <span style={{
                                                position: 'absolute',
                                                top: '-6px',
                                                right: '-6px',
                                                background: 'var(--gold-500)',
                                                color: 'var(--black)',
                                                fontSize: '0.55rem',
                                                fontWeight: '700',
                                                padding: '1px 4px',
                                                borderRadius: '4px'
                                            }}>HOJE</span>
                                        )}
                                        {day.dayOfWeek.slice(0, 3)}
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    {/* Active Day Banner */}
                    {activeDay && (
                        <div style={{
                            background: selectedDay
                                ? 'linear-gradient(135deg, rgba(33, 150, 243, 0.15), var(--gray-900))'
                                : 'linear-gradient(135deg, rgba(255, 193, 7, 0.15), var(--gray-900))',
                            border: `1px solid ${selectedDay ? 'var(--info)' : 'var(--gold-500)'}`,
                            borderRadius: 'var(--radius-lg)',
                            padding: 'var(--space-md) var(--space-lg)',
                            marginBottom: 'var(--space-lg)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div>
                                <div style={{
                                    color: selectedDay ? 'var(--info)' : 'var(--gold-500)',
                                    fontWeight: '700',
                                    fontSize: '1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}>
                                    📅 {activeDayOfWeek} {activeDayDate}
                                    {!selectedDay && <span style={{
                                        background: 'var(--gold-500)',
                                        color: 'var(--black)',
                                        fontSize: '0.65rem',
                                        padding: '2px 6px',
                                        borderRadius: '4px'
                                    }}>HOJE</span>}
                                    {activeDay.labType && (
                                        <span className={`lab-badge ${activeDay.labType}`} style={{ fontSize: '0.7rem' }}>
                                            {activeDay.labType}
                                        </span>
                                    )}
                                </div>
                                <div style={{ color: 'var(--gray-400)', fontSize: '0.85rem', marginTop: '4px' }}>
                                    {getActiveDayBacklogTasks().length} tarefa(s) no backlog
                                    {activeDay.revision && ` • 📚 ${activeDay.revision}`}
                                </div>
                            </div>
                            {getActiveDayBacklogTasks().length > 0 && (
                                <button
                                    onClick={startActiveDay}
                                    className="btn btn-primary"
                                    style={{
                                        background: selectedDay ? 'var(--info)' : 'var(--gold-500)',
                                        color: selectedDay ? 'var(--white)' : 'var(--black)',
                                        fontWeight: '700',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    🚀 Iniciar {selectedDay ? 'Dia' : 'Hoje'} ({getActiveDayBacklogTasks().length})
                                </button>
                            )}
                        </div>
                    )}

                    <div className="kanban-board">
                        {columns.map(column => {
                            const columnTasks = getTasksByStatus(column.id)

                            return (
                                <div
                                    key={column.id}
                                    className="kanban-column"
                                    onDragOver={handleDragOver}
                                    onDrop={(e) => handleDrop(e, column.id)}
                                >
                                    <div className="kanban-column-header" style={{ borderTopColor: column.color }}>
                                        <span>{column.icon} {column.title}</span>
                                        <span className="task-count">{columnTasks.length}</span>
                                    </div>

                                    <div className="kanban-column-body">
                                        {columnTasks.map(task => {
                                            const isTodayTask = task.day?.includes(todayDayOfWeek) || task.day?.includes(todayDate)

                                            return (
                                                <div
                                                    key={task.id}
                                                    style={{
                                                        position: 'relative',
                                                        borderRadius: 'var(--radius-md)',
                                                        background: isTodayTask && column.id === 'backlog' ? 'rgba(255, 193, 7, 0.1)' : undefined,
                                                        border: isTodayTask && column.id === 'backlog' ? '1px dashed var(--gold-500)' : undefined,
                                                        padding: isTodayTask && column.id === 'backlog' ? '4px' : undefined
                                                    }}
                                                >
                                                    {isTodayTask && column.id === 'backlog' && (
                                                        <div style={{
                                                            position: 'absolute',
                                                            top: '-8px',
                                                            right: '8px',
                                                            background: 'var(--gold-500)',
                                                            color: 'var(--black)',
                                                            fontSize: '0.65rem',
                                                            fontWeight: '700',
                                                            padding: '2px 6px',
                                                            borderRadius: '4px'
                                                        }}>
                                                            HOJE
                                                        </div>
                                                    )}
                                                    <TaskCard task={task} />
                                                </div>
                                            )
                                        })}

                                        {columnTasks.length === 0 && (
                                            <div style={{
                                                textAlign: 'center',
                                                padding: 'var(--space-xl)',
                                                color: 'var(--gray-500)',
                                                fontSize: '0.85rem'
                                            }}>
                                                Arraste tarefas aqui
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </>
            )}

            {/* Task Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{editingTask ? 'Editar Tarefa' : 'Nova Tarefa'}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Título</label>
                                <input
                                    type="text"
                                    name="title"
                                    className="input"
                                    defaultValue={editingTask?.title}
                                    placeholder="Ex: Revisão curl + wget"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Descrição</label>
                                <textarea
                                    name="description"
                                    className="input"
                                    rows="2"
                                    defaultValue={editingTask?.description}
                                    placeholder="Detalhes da tarefa..."
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                                <div className="form-group">
                                    <label>Tipo</label>
                                    <select name="type" className="input select" defaultValue={editingTask?.type || 'revision'}>
                                        <option value="revision">📚 Revisão</option>
                                        <option value="lab">💻 Lab DCPT</option>
                                        <option value="owasp">🔐 OWASP</option>
                                        <option value="other">📝 Outro</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Prioridade</label>
                                    <select name="priority" className="input select" defaultValue={editingTask?.priority || 'medium'}>
                                        <option value="high">🔴 Alta</option>
                                        <option value="medium">🟡 Média</option>
                                        <option value="low">🟢 Baixa</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                                <div className="form-group">
                                    <label>Semana</label>
                                    <select name="week" className="input select" defaultValue={editingTask?.week || selectedWeek}>
                                        <option value="1">Semana 1</option>
                                        <option value="2">Semana 2</option>
                                        <option value="3">Semana 3</option>
                                        <option value="4">Semana 4</option>
                                        <option value="5">Semana Final</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Dia</label>
                                    <select name="day" className="input select" defaultValue={editingTask?.day || ''}>
                                        <option value="">Selecionar dia</option>
                                        {week?.days.map(d => (
                                            <option key={d.date} value={`${d.dayOfWeek} ${d.date}`}>
                                                {d.dayOfWeek} ({d.date})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Horário</label>
                                <input
                                    type="text"
                                    name="timeSlot"
                                    className="input"
                                    defaultValue={editingTask?.timeSlot}
                                    placeholder="Ex: 09:00-12:00"
                                />
                            </div>

                            <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end', marginTop: 'var(--space-lg)' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingTask ? 'Salvar' : 'Criar Tarefa'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Kanban
