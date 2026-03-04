import { useApp } from '../../App'

function Sidebar() {
    const { currentPage, setCurrentPage, schedule, pomodoroStats } = useApp()

    const navItems = [
        { id: 'dashboard', icon: '📊', label: 'Dashboard' },
        { id: 'schedule', icon: '📅', label: 'Cronograma' },
        { id: 'kanban', icon: '📋', label: 'Kanban' },
        { id: 'calendar', icon: '🗓️', label: 'Calendário' },
        { id: 'pomodoro', icon: '🍅', label: 'Pomodoro' },
        { id: 'notes', icon: '📝', label: 'Notas' },
    ]

    // Calculate progress
    const totalLabs = schedule?.labGoals?.total?.max || 28
    const completedLabs = 0 // Will be fetched from progress

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">🎯</div>
                    <div className="sidebar-logo-text">
                        <span>DCPT</span> Planner
                    </div>
                </div>
            </div>

            <nav className="sidebar-nav">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
                        onClick={() => setCurrentPage(item.id)}
                    >
                        <span className="nav-item-icon">{item.icon}</span>
                        <span>{item.label}</span>
                    </button>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-stats">
                    <div className="sidebar-stat">
                        <div className="sidebar-stat-value">{pomodoroStats?.today?.sessions || 0}</div>
                        <div className="sidebar-stat-label">Pomodoros Hoje</div>
                    </div>
                    <div className="sidebar-stat">
                        <div className="sidebar-stat-value">{completedLabs}/{totalLabs}</div>
                        <div className="sidebar-stat-label">Labs</div>
                    </div>
                    <div className="sidebar-stat">
                        <div className="sidebar-stat-value">{pomodoroStats?.week?.sessions || 0}</div>
                        <div className="sidebar-stat-label">Pomodoros Semana</div>
                    </div>
                    <div className="sidebar-stat">
                        <div className="sidebar-stat-value">{Math.round((pomodoroStats?.total?.minutes || 0) / 60)}h</div>
                        <div className="sidebar-stat-label">Total Estudo</div>
                    </div>
                </div>
            </div>
        </aside>
    )
}

export default Sidebar
