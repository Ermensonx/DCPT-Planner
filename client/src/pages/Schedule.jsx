import { useState, useEffect } from 'react'
import { useApp } from '../App'

function Schedule() {
    const { schedule, currentWeek } = useApp()
    const [selectedWeek, setSelectedWeek] = useState(currentWeek?.week?.id || 1)
    const [showChecklist, setShowChecklist] = useState(false)
    const [showReportTemplate, setShowReportTemplate] = useState(false)
    const [completedSlots, setCompletedSlots] = useState({})
    const [editMode, setEditMode] = useState(false)
    const [editingSlot, setEditingSlot] = useState(null)
    const [customSchedule, setCustomSchedule] = useState({})

    // Load data from localStorage
    useEffect(() => {
        const savedCompleted = localStorage.getItem('dcpt-completed-slots')
        if (savedCompleted) {
            setCompletedSlots(JSON.parse(savedCompleted))
        }
        const savedCustom = localStorage.getItem('dcpt-custom-schedule')
        if (savedCustom) {
            setCustomSchedule(JSON.parse(savedCustom))
        }
    }, [])

    // Save completed slots
    const toggleSlotCompletion = (dayDate, slotIndex) => {
        if (editMode) return // Don't toggle in edit mode
        const key = `${dayDate}-${slotIndex}`
        const newCompletedSlots = {
            ...completedSlots,
            [key]: !completedSlots[key]
        }
        setCompletedSlots(newCompletedSlots)
        localStorage.setItem('dcpt-completed-slots', JSON.stringify(newCompletedSlots))
    }

    // Get slot with custom overrides
    const getSlot = (dayDate, slotIndex, originalSlot) => {
        const key = `${dayDate}-${slotIndex}`
        return customSchedule[key] || originalSlot
    }

    // Save custom slot
    const saveCustomSlot = (dayDate, slotIndex, newSlot) => {
        const key = `${dayDate}-${slotIndex}`
        const newCustomSchedule = {
            ...customSchedule,
            [key]: newSlot
        }
        setCustomSchedule(newCustomSchedule)
        localStorage.setItem('dcpt-custom-schedule', JSON.stringify(newCustomSchedule))
        setEditingSlot(null)
    }

    // Delete custom slot (revert to original)
    const revertSlot = (dayDate, slotIndex) => {
        const key = `${dayDate}-${slotIndex}`
        const newCustomSchedule = { ...customSchedule }
        delete newCustomSchedule[key]
        setCustomSchedule(newCustomSchedule)
        localStorage.setItem('dcpt-custom-schedule', JSON.stringify(newCustomSchedule))
        setEditingSlot(null)
    }

    // Add new slot to a day
    const addNewSlot = (dayDate) => {
        const newSlot = {
            time: 'Novo horário',
            activity: 'Nova atividade',
            icon: '📝',
            isCustom: true
        }
        const existingSlots = customSchedule[`${dayDate}-newslots`] || []
        const key = `${dayDate}-newslots`
        const newCustomSchedule = {
            ...customSchedule,
            [key]: [...existingSlots, newSlot]
        }
        setCustomSchedule(newCustomSchedule)
        localStorage.setItem('dcpt-custom-schedule', JSON.stringify(newCustomSchedule))
    }

    const isSlotCompleted = (dayDate, slotIndex) => {
        const key = `${dayDate}-${slotIndex}`
        return completedSlots[key] || false
    }

    const getCompletedCount = (day) => {
        if (!day.schedule) return { completed: 0, total: 0 }
        const extraSlots = customSchedule[`${day.date}-newslots`] || []
        const total = day.schedule.length + extraSlots.length
        let completed = day.schedule.filter((_, i) => isSlotCompleted(day.date, i)).length
        completed += extraSlots.filter((_, i) => isSlotCompleted(day.date, `new-${i}`)).length
        return { completed, total }
    }

    const week = schedule?.weeks?.find(w => w.id === selectedWeek)

    const iconOptions = ['📚', '💻', '💪', '🏠', '☕', '🇺🇸', '⛪', '📖', '🔐', '📝', '🧠', '🎮', '😴', '👨‍👩‍👦', '🙏', '🚶', '🖥️', '🎯']

    if (!schedule) {
        return (
            <div className="empty-state">
                <div className="empty-state-icon">📅</div>
                <div className="empty-state-title">Carregando cronograma...</div>
            </div>
        )
    }

    return (
        <div className="animate-fade-in">
            {/* Quick Actions */}
            <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)', flexWrap: 'wrap' }}>
                <button
                    className={`btn ${showChecklist ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => { setShowChecklist(!showChecklist); setShowReportTemplate(false); }}
                >
                    ✅ Checklist Mental
                </button>
                <button
                    className={`btn ${showReportTemplate ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => { setShowReportTemplate(!showReportTemplate); setShowChecklist(false); }}
                >
                    📝 Template Relatório
                </button>
                <button
                    className={`btn ${editMode ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setEditMode(!editMode)}
                    style={{ marginLeft: 'auto' }}
                >
                    {editMode ? '✓ Concluir Edição' : '✏️ Editar Agenda'}
                </button>
            </div>

            {/* Edit Mode Banner */}
            {editMode && (
                <div style={{
                    background: 'rgba(255, 193, 7, 0.15)',
                    border: '1px solid var(--gold-500)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-md)',
                    marginBottom: 'var(--space-lg)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-md)'
                }}>
                    <span style={{ fontSize: '1.5rem' }}>✏️</span>
                    <div>
                        <div style={{ color: 'var(--gold-500)', fontWeight: '600' }}>Modo Edição Ativo</div>
                        <div style={{ color: 'var(--gray-400)', fontSize: '0.85rem' }}>
                            Clique em qualquer horário para editar. Suas alterações são salvas automaticamente.
                        </div>
                    </div>
                </div>
            )}

            {/* Checklist Mental */}
            {showChecklist && schedule.examChecklist && (
                <div className="card animate-slide-up" style={{ marginBottom: 'var(--space-xl)', background: 'linear-gradient(135deg, var(--gray-900), var(--gray-850))' }}>
                    <div className="card-header">
                        <div className="card-title">✅ Checklist Mental DCPT (1 Página)</div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-lg)' }}>
                        {Object.entries(schedule.examChecklist).map(([key, items]) => (
                            <div key={key}>
                                <div style={{
                                    fontSize: '0.8rem',
                                    fontWeight: '600',
                                    color: 'var(--gold-500)',
                                    textTransform: 'uppercase',
                                    marginBottom: 'var(--space-sm)',
                                    borderBottom: '1px solid var(--gray-800)',
                                    paddingBottom: 'var(--space-xs)'
                                }}>
                                    {key === 'recon' ? '🔹 Recon Inicial' :
                                        key === 'infra' ? '🔹 Infra / Serviços' :
                                            key === 'web' ? '🔹 Web' :
                                                key === 'exploitation' ? '🔹 Exploração' :
                                                    key === 'privesc' ? '🔹 PrivEsc' :
                                                        key === 'postExploit' ? '🔹 Pós-exploração' :
                                                            '🔹 Relatório'}
                                </div>
                                <ul style={{ listStyle: 'none', padding: 0 }}>
                                    {items.map((item, i) => (
                                        <li key={i} style={{
                                            padding: 'var(--space-xs) 0',
                                            fontSize: '0.85rem',
                                            color: 'var(--gray-300)',
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: 'var(--space-sm)'
                                        }}>
                                            <span style={{ color: 'var(--gray-600)' }}>○</span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    {schedule.examStrategy && (
                        <div style={{ marginTop: 'var(--space-xl)', padding: 'var(--space-lg)', background: 'var(--gray-850)', borderRadius: 'var(--radius-lg)' }}>
                            <div style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--white)', marginBottom: 'var(--space-md)' }}>
                                ⏱️ Estrutura Mental do Tempo
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-md)' }}>
                                <div style={{ padding: 'var(--space-md)', background: 'rgba(76, 175, 80, 0.1)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--success)' }}>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: '600' }}>🟢 FASE 1 ({schedule.examStrategy.phase1.percentage})</div>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--white)', margin: 'var(--space-xs) 0' }}>{schedule.examStrategy.phase1.name}</div>
                                </div>
                                <div style={{ padding: 'var(--space-md)', background: 'rgba(255, 193, 7, 0.1)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--warning)' }}>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--warning)', fontWeight: '600' }}>🟡 FASE 2 ({schedule.examStrategy.phase2.percentage})</div>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--white)', margin: 'var(--space-xs) 0' }}>{schedule.examStrategy.phase2.name}</div>
                                </div>
                                <div style={{ padding: 'var(--space-md)', background: 'rgba(33, 150, 243, 0.1)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--info)' }}>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--info)', fontWeight: '600' }}>🔵 FASE 3 ({schedule.examStrategy.phase3.percentage})</div>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--white)', margin: 'var(--space-xs) 0' }}>{schedule.examStrategy.phase3.name}</div>
                                </div>
                            </div>
                            <div style={{ marginTop: 'var(--space-md)', padding: 'var(--space-md)', background: 'rgba(244, 67, 54, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid var(--error)' }}>
                                <strong style={{ color: 'var(--error)' }}>🧠 Regra de Ouro:</strong>
                                <span style={{ color: 'var(--gray-200)', marginLeft: 'var(--space-sm)' }}>{schedule.examStrategy.goldenRule}</span>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Report Template */}
            {showReportTemplate && (
                <div className="card animate-slide-up" style={{ marginBottom: 'var(--space-xl)', background: 'linear-gradient(135deg, var(--gray-900), var(--gray-850))' }}>
                    <div className="card-header">
                        <div className="card-title">📝 Template de Relatório DCPT</div>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--gray-300)' }}>
                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <h4 style={{ color: 'var(--gold-500)', marginBottom: 'var(--space-sm)' }}>📌 1. Executive Summary</h4>
                            <p style={{ color: 'var(--gray-400)', fontStyle: 'italic' }}>Resumo do impacto encontrado...</p>
                        </div>
                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <h4 style={{ color: 'var(--gold-500)', marginBottom: 'var(--space-sm)' }}>📌 2. Escopo</h4>
                            <p style={{ color: 'var(--gray-400)' }}>Alvo(s), tipo de teste, limitações</p>
                        </div>
                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <h4 style={{ color: 'var(--gold-500)', marginBottom: 'var(--space-sm)' }}>📌 3. Metodologia</h4>
                            <p style={{ color: 'var(--gray-400)' }}>Recon → Enum → Exploit → Pós-exploit</p>
                        </div>
                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <h4 style={{ color: 'var(--gold-500)', marginBottom: 'var(--space-sm)' }}>📌 4. Achados</h4>
                            <p style={{ color: 'var(--gray-400)' }}>Descrição, Impacto, Evidência, Mitigação</p>
                        </div>
                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <h4 style={{ color: 'var(--gold-500)', marginBottom: 'var(--space-sm)' }}>📌 5. Cadeia de Ataque</h4>
                            <p style={{ color: 'var(--gray-400)' }}>Recon → Exploit → Privesc → Impacto</p>
                        </div>
                        <div>
                            <h4 style={{ color: 'var(--gold-500)', marginBottom: 'var(--space-sm)' }}>📌 6. Conclusão</h4>
                            <p style={{ color: 'var(--gray-400)' }}>Resumo + recomendações</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Week Selector */}
            <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)', flexWrap: 'wrap' }}>
                {schedule.weeks.map(w => (
                    <button
                        key={w.id}
                        className={`btn ${selectedWeek === w.id ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setSelectedWeek(w.id)}
                        style={{ position: 'relative' }}
                    >
                        {w.id === currentWeek?.week?.id && (
                            <span style={{
                                position: 'absolute', top: '-8px', right: '-8px',
                                background: 'var(--gold-500)', color: 'var(--black)',
                                borderRadius: '50%', width: '20px', height: '20px',
                                fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>★</span>
                        )}
                        {w.isFinal ? '🎯 Final' : `Sem ${w.id}`}
                    </button>
                ))}
            </div>

            {/* Week Header */}
            {week && (
                <>
                    <div className="week-card" style={{ '--week-color': week.color, marginBottom: 'var(--space-xl)' }}>
                        <div className="week-card-header">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <div className="week-number">Semana {week.id} • {week.dateRange}</div>
                                    <div className="week-title">{week.title}</div>
                                    <div className="week-subtitle">{week.subtitle}</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>Meta de Labs</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: week.color }}>{week.labsTarget}</div>
                                </div>
                            </div>
                        </div>
                        <div className="week-card-body">
                            <div className="week-goal">
                                <div className="week-goal-label">🎯 Objetivo</div>
                                <div className="week-goal-text">{week.goal}</div>
                            </div>
                            <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap', marginTop: 'var(--space-sm)' }}>
                                {week.focus.map((f, i) => (
                                    <span key={i} className="focus-tag">{f}</span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Daily Schedule */}
                    <h3 style={{ marginBottom: 'var(--space-lg)' }}>📅 Agenda {editMode ? '(Modo Edição)' : 'com Checklist'}</h3>
                    <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                        {week.days.map((day, dayIndex) => {
                            const progress = getCompletedCount(day)
                            const progressPercent = progress.total > 0 ? (progress.completed / progress.total) * 100 : 0
                            const extraSlots = customSchedule[`${day.date}-newslots`] || []

                            return (
                                <div
                                    key={dayIndex}
                                    className="card"
                                    style={{
                                        borderLeft: `4px solid ${day.isExamDay ? 'var(--gold-500)' :
                                                day.labType === 'rest' ? 'var(--lab-rest)' :
                                                    day.labType === 'hard' ? 'var(--lab-hard)' :
                                                        day.labType === 'medium' ? 'var(--lab-medium)' :
                                                            'var(--lab-easy)'
                                            }`,
                                        background: progressPercent === 100 ? 'linear-gradient(135deg, rgba(76, 175, 80, 0.1), var(--gray-900))' : undefined
                                    }}
                                >
                                    {/* Day Header */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                            <div style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--white)' }}>
                                                {day.dayOfWeek}
                                            </div>
                                            <div style={{ fontSize: '0.9rem', color: 'var(--gray-400)' }}>{day.date}</div>
                                            <span className={`lab-badge ${day.labType}`}>{day.labType}</span>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                            {/* Add slot button in edit mode */}
                                            {editMode && (
                                                <button
                                                    onClick={() => addNewSlot(day.date)}
                                                    style={{
                                                        background: 'var(--gold-500)',
                                                        color: 'var(--black)',
                                                        border: 'none',
                                                        borderRadius: 'var(--radius-sm)',
                                                        padding: '4px 12px',
                                                        fontSize: '0.8rem',
                                                        fontWeight: '600',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    + Adicionar
                                                </button>
                                            )}

                                            {/* Progress */}
                                            {progress.total > 0 && !editMode && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                                    <div style={{ width: '80px', height: '6px', background: 'var(--gray-700)', borderRadius: 'var(--radius-full)' }}>
                                                        <div style={{ width: `${progressPercent}%`, height: '100%', background: progressPercent === 100 ? 'var(--success)' : 'var(--gold-500)', transition: 'width 0.3s' }} />
                                                    </div>
                                                    <span style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>{progress.completed}/{progress.total}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Time Slots */}
                                    {day.schedule && (
                                        <div style={{ display: 'grid', gap: 'var(--space-xs)' }}>
                                            {day.schedule.map((originalSlot, slotIndex) => {
                                                const slot = getSlot(day.date, slotIndex, originalSlot)
                                                const isCompleted = isSlotCompleted(day.date, slotIndex)
                                                const isEditing = editingSlot === `${day.date}-${slotIndex}`
                                                const isCustomized = customSchedule[`${day.date}-${slotIndex}`]

                                                if (isEditing) {
                                                    return (
                                                        <div key={slotIndex} style={{
                                                            background: 'var(--gray-800)',
                                                            borderRadius: 'var(--radius-md)',
                                                            padding: 'var(--space-md)',
                                                            border: '2px solid var(--gold-500)'
                                                        }}>
                                                            <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
                                                                <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                                                                    <select
                                                                        value={slot.icon}
                                                                        onChange={(e) => setEditingSlot({ ...editingSlot, icon: e.target.value })}
                                                                        className="input select"
                                                                        style={{ width: '60px' }}
                                                                        id={`icon-${slotIndex}`}
                                                                    >
                                                                        {iconOptions.map(icon => (
                                                                            <option key={icon} value={icon}>{icon}</option>
                                                                        ))}
                                                                    </select>
                                                                    <input
                                                                        type="text"
                                                                        defaultValue={slot.time}
                                                                        className="input"
                                                                        style={{ width: '120px' }}
                                                                        id={`time-${slotIndex}`}
                                                                        placeholder="Horário"
                                                                    />
                                                                    <input
                                                                        type="text"
                                                                        defaultValue={slot.activity}
                                                                        className="input"
                                                                        style={{ flex: 1 }}
                                                                        id={`activity-${slotIndex}`}
                                                                        placeholder="Atividade"
                                                                    />
                                                                </div>
                                                                <div style={{ display: 'flex', gap: 'var(--space-sm)', justifyContent: 'flex-end' }}>
                                                                    {isCustomized && (
                                                                        <button
                                                                            onClick={() => revertSlot(day.date, slotIndex)}
                                                                            className="btn btn-ghost"
                                                                            style={{ color: 'var(--error)', fontSize: '0.8rem' }}
                                                                        >
                                                                            Restaurar Original
                                                                        </button>
                                                                    )}
                                                                    <button
                                                                        onClick={() => setEditingSlot(null)}
                                                                        className="btn btn-secondary"
                                                                        style={{ fontSize: '0.8rem' }}
                                                                    >
                                                                        Cancelar
                                                                    </button>
                                                                    <button
                                                                        onClick={() => {
                                                                            const newSlot = {
                                                                                time: document.getElementById(`time-${slotIndex}`).value,
                                                                                activity: document.getElementById(`activity-${slotIndex}`).value,
                                                                                icon: document.getElementById(`icon-${slotIndex}`).value
                                                                            }
                                                                            saveCustomSlot(day.date, slotIndex, newSlot)
                                                                        }}
                                                                        className="btn btn-primary"
                                                                        style={{ fontSize: '0.8rem' }}
                                                                    >
                                                                        Salvar
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )
                                                }

                                                return (
                                                    <div
                                                        key={slotIndex}
                                                        onClick={() => editMode ? setEditingSlot(`${day.date}-${slotIndex}`) : toggleSlotCompletion(day.date, slotIndex)}
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 'var(--space-md)',
                                                            padding: 'var(--space-sm) var(--space-md)',
                                                            background: isCompleted ? 'rgba(76, 175, 80, 0.15)' : 'var(--gray-850)',
                                                            borderRadius: 'var(--radius-md)',
                                                            cursor: 'pointer',
                                                            border: isCustomized ? '1px solid var(--gold-500)' : isCompleted ? '1px solid var(--success)' : '1px solid transparent',
                                                            opacity: isCompleted ? 0.8 : 1
                                                        }}
                                                    >
                                                        {/* Checkbox or Edit icon */}
                                                        {editMode ? (
                                                            <span style={{ fontSize: '1rem', color: 'var(--gold-500)' }}>✏️</span>
                                                        ) : (
                                                            <div style={{
                                                                width: '22px', height: '22px', borderRadius: 'var(--radius-sm)',
                                                                border: isCompleted ? '2px solid var(--success)' : '2px solid var(--gray-600)',
                                                                background: isCompleted ? 'var(--success)' : 'transparent',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                                                            }}>
                                                                {isCompleted && <span style={{ color: 'var(--white)', fontSize: '12px' }}>✓</span>}
                                                            </div>
                                                        )}

                                                        <span style={{ fontSize: '1.25rem', flexShrink: 0 }}>{slot.icon}</span>
                                                        <span style={{
                                                            fontSize: '0.8rem', color: isCompleted ? 'var(--success)' : 'var(--gold-500)',
                                                            fontWeight: '600', minWidth: '100px', flexShrink: 0,
                                                            textDecoration: isCompleted ? 'line-through' : 'none'
                                                        }}>{slot.time}</span>
                                                        <span style={{
                                                            fontSize: '0.9rem', color: isCompleted ? 'var(--gray-500)' : 'var(--gray-200)',
                                                            textDecoration: isCompleted ? 'line-through' : 'none', flex: 1
                                                        }}>{slot.activity}</span>

                                                        {isCustomized && !editMode && (
                                                            <span style={{ fontSize: '0.7rem', color: 'var(--gold-500)', background: 'rgba(255,193,7,0.2)', padding: '2px 6px', borderRadius: '4px' }}>
                                                                editado
                                                            </span>
                                                        )}
                                                        {isCompleted && !editMode && (
                                                            <span style={{ fontSize: '0.7rem', color: 'var(--success)', background: 'rgba(76,175,80,0.2)', padding: '2px 6px', borderRadius: '4px' }}>
                                                                ✓
                                                            </span>
                                                        )}
                                                    </div>
                                                )
                                            })}

                                            {/* Extra custom slots */}
                                            {extraSlots.map((slot, i) => (
                                                <div
                                                    key={`extra-${i}`}
                                                    onClick={() => !editMode && toggleSlotCompletion(day.date, `new-${i}`)}
                                                    style={{
                                                        display: 'flex', alignItems: 'center', gap: 'var(--space-md)',
                                                        padding: 'var(--space-sm) var(--space-md)',
                                                        background: 'var(--gray-850)', borderRadius: 'var(--radius-md)',
                                                        cursor: 'pointer', border: '1px dashed var(--gold-500)'
                                                    }}
                                                >
                                                    <span style={{ fontSize: '1.25rem' }}>{slot.icon}</span>
                                                    <span style={{ fontSize: '0.8rem', color: 'var(--gold-500)', fontWeight: '600', minWidth: '100px' }}>{slot.time}</span>
                                                    <span style={{ fontSize: '0.9rem', color: 'var(--gray-200)', flex: 1 }}>{slot.activity}</span>
                                                    <span style={{ fontSize: '0.7rem', color: 'var(--gold-500)' }}>novo</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>

                    {/* Final Week Warning */}
                    {week.isFinal && (
                        <div style={{
                            marginTop: 'var(--space-xl)',
                            background: 'rgba(255, 193, 7, 0.1)',
                            border: '1px solid var(--gold-500)',
                            borderRadius: 'var(--radius-xl)',
                            padding: 'var(--space-xl)'
                        }}>
                            <h4 style={{ color: 'var(--gold-500)', marginBottom: 'var(--space-md)' }}>⚠️ SEMANA FINAL</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-xl)' }}>
                                <div>
                                    <div style={{ color: 'var(--success)', fontWeight: '600', marginBottom: 'var(--space-sm)' }}>✅ FAZER:</div>
                                    <div style={{ color: 'var(--gray-300)', fontSize: '0.85rem' }}>Refazer labs • Dormir bem • Treino leve</div>
                                </div>
                                <div>
                                    <div style={{ color: 'var(--error)', fontWeight: '600', marginBottom: 'var(--space-sm)' }}>❌ NÃO FAZER:</div>
                                    <div style={{ color: 'var(--gray-300)', fontSize: '0.85rem' }}>Conteúdo novo • Maratona • Pânico</div>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

export default Schedule
