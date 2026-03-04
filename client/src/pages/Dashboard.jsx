import { useApp } from '../App'
import DailyQuote from '../components/Quotes/DailyQuote'

function Dashboard() {
    const { schedule, currentWeek, pomodoroStats, tasks, setCurrentPage } = useApp()

    // Calculate stats
    const totalTasks = tasks?.length || 0
    const completedTasks = tasks?.filter(t => t.status === 'done')?.length || 0
    const inProgressTasks = tasks?.filter(t => t.status === 'in-progress')?.length || 0

    return (
        <div className="animate-fade-in">
            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card" style={{ '--stat-bg': 'rgba(255, 193, 7, 0.2)' }}>
                    <div className="stat-icon">📅</div>
                    <div className="stat-content">
                        <div className="stat-value">Semana {currentWeek?.week?.id || 1}</div>
                        <div className="stat-label">{currentWeek?.week?.title || 'Carregando...'}</div>
                    </div>
                </div>

                <div className="stat-card" style={{ '--stat-bg': 'rgba(76, 175, 80, 0.2)' }}>
                    <div className="stat-icon">🍅</div>
                    <div className="stat-content">
                        <div className="stat-value">{pomodoroStats?.today?.sessions || 0}</div>
                        <div className="stat-label">Pomodoros Hoje</div>
                        <div className="stat-change positive">
                            +{pomodoroStats?.today?.minutes || 0} min
                        </div>
                    </div>
                </div>

                <div className="stat-card" style={{ '--stat-bg': 'rgba(33, 150, 243, 0.2)' }}>
                    <div className="stat-icon">✅</div>
                    <div className="stat-content">
                        <div className="stat-value">{completedTasks}/{totalTasks}</div>
                        <div className="stat-label">Tarefas Concluídas</div>
                    </div>
                </div>

                <div className="stat-card" style={{ '--stat-bg': 'rgba(156, 39, 176, 0.2)' }}>
                    <div className="stat-icon">💻</div>
                    <div className="stat-content">
                        <div className="stat-value">0/{schedule?.labGoals?.total?.max || 28}</div>
                        <div className="stat-label">Labs DCPT</div>
                    </div>
                </div>
            </div>

            {/* Main Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-xl)' }}>
                {/* Left Column */}
                <div>
                    {/* Today's Schedule */}
                    {currentWeek?.today && (
                        <div className="day-schedule animate-slide-up">
                            <div className="day-schedule-header">
                                <div className="day-schedule-date">{currentWeek.dayOfWeek}, {currentWeek.date}</div>
                                <div className="day-schedule-title">Agenda de Hoje</div>
                            </div>
                            <div className="day-schedule-body">
                                <div className="schedule-item">
                                    <div className="schedule-item-icon">📚</div>
                                    <div className="schedule-item-content">
                                        <div className="schedule-item-time">09:00 - 12:00</div>
                                        <div className="schedule-item-title">Revisão</div>
                                        <div className="schedule-item-description">{currentWeek.today.revision}</div>
                                    </div>
                                </div>

                                <div className="schedule-item">
                                    <div className="schedule-item-icon">💻</div>
                                    <div className="schedule-item-content">
                                        <div className="schedule-item-time">14:00 - 17:00</div>
                                        <div className="schedule-item-title">Lab DCPT</div>
                                        <div className="schedule-item-description">
                                            {currentWeek.today.lab}
                                            <span className={`lab-badge ${currentWeek.today.labType}`} style={{ marginLeft: '8px' }}>
                                                {currentWeek.today.labType}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="schedule-item">
                                    <div className="schedule-item-icon">🌙</div>
                                    <div className="schedule-item-content">
                                        <div className="schedule-item-time">Noite</div>
                                        <div className="schedule-item-title">{currentWeek.today.evening}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Week Overview */}
                    <h3 style={{ margin: 'var(--space-xl) 0 var(--space-md)' }}>Visão Geral das Semanas</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-lg)' }}>
                        {schedule?.weeks?.map(week => (
                            <div
                                key={week.id}
                                className="week-card"
                                style={{ '--week-color': week.color }}
                                onClick={() => setCurrentPage('schedule')}
                            >
                                <div className="week-card-header">
                                    <div className="week-number">Semana {week.id}</div>
                                    <div className="week-title">{week.title}</div>
                                    <div className="week-subtitle">{week.subtitle}</div>
                                </div>
                                <div className="week-card-body">
                                    <div className="week-goal">
                                        <div className="week-goal-label">🎯 Objetivo</div>
                                        <div className="week-goal-text">{week.goal}</div>
                                    </div>
                                    <div className="week-focus">
                                        {week.focus?.slice(0, 3).map((f, i) => (
                                            <span key={i} className="focus-tag">{f}</span>
                                        ))}
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                                        <span>📅 {week.dateRange}</span>
                                        <span>💻 {week.labsTarget}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Column */}
                <div>
                    {/* Daily Quote */}
                    <DailyQuote />

                    {/* Quick Actions */}
                    <div className="card" style={{ marginTop: 'var(--space-lg)' }}>
                        <div className="card-header">
                            <div className="card-title">Ações Rápidas</div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                            <button className="btn btn-primary" onClick={() => setCurrentPage('pomodoro')}>
                                🍅 Iniciar Pomodoro
                            </button>
                            <button className="btn btn-secondary" onClick={() => setCurrentPage('kanban')}>
                                ➕ Nova Tarefa
                            </button>
                            <button className="btn btn-secondary" onClick={() => setCurrentPage('schedule')}>
                                📅 Ver Cronograma
                            </button>
                        </div>
                    </div>

                    {/* Philosophy */}
                    {schedule?.philosophy && (
                        <div className="card" style={{ marginTop: 'var(--space-lg)' }}>
                            <div className="card-header">
                                <div className="card-title">💡 Filosofia do Plano</div>
                            </div>
                            <ul style={{ listStyle: 'none', padding: 0 }}>
                                {schedule.philosophy.map((p, i) => (
                                    <li key={i} style={{ padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--gray-800)', color: 'var(--gray-300)', fontSize: '0.85rem' }}>
                                        ✓ {p}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Daily Routine */}
                    <div className="card" style={{ marginTop: 'var(--space-lg)' }}>
                        <div className="card-header">
                            <div className="card-title">⏰ Rotina Diária</div>
                        </div>
                        {schedule?.dailyRoutine?.weekday?.map((item, i) => (
                            <div key={i} style={{ display: 'flex', gap: 'var(--space-md)', padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--gray-850)' }}>
                                <span style={{ fontSize: '1.25rem' }}>{item.icon}</span>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--gold-500)' }}>{item.time}</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--gray-300)' }}>{item.activity}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
