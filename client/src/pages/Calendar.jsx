import { useState } from 'react'
import { useApp } from '../App'

function Calendar() {
    const { schedule, currentWeek } = useApp()
    const [currentDate, setCurrentDate] = useState(new Date())

    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    const monthNames = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ]

    const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

    // Get first day of month and total days
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const daysInPrevMonth = new Date(year, month, 0).getDate()

    // Generate calendar days
    const calendarDays = []

    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
        calendarDays.push({
            day: daysInPrevMonth - i,
            isCurrentMonth: false
        })
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
        calendarDays.push({
            day: i,
            isCurrentMonth: true
        })
    }

    // Next month days
    const remainingDays = 42 - calendarDays.length
    for (let i = 1; i <= remainingDays; i++) {
        calendarDays.push({
            day: i,
            isCurrentMonth: false
        })
    }

    // Get events for a day
    const getEventsForDay = (day) => {
        if (!schedule || month !== 0) return [] // Only January for now

        const dateStr = `${day.toString().padStart(2, '0')}/01`
        const events = []

        schedule.weeks.forEach(week => {
            week.days.forEach(dayData => {
                if (dayData.date === dateStr) {
                    if (dayData.lab && dayData.lab !== '—') {
                        events.push({ type: 'lab', text: dayData.lab })
                    }
                    if (dayData.revision && dayData.revision !== 'Descanso' && dayData.revision !== 'Descanso total') {
                        events.push({ type: 'revision', text: dayData.revision })
                    }
                    if (dayData.evening && (dayData.evening.includes('Culto') || dayData.evening.includes('Evangelismo') || dayData.evening.includes('Vinha'))) {
                        events.push({ type: 'church', text: dayData.evening })
                    }
                }
            })
        })

        return events
    }

    // Check if day is today
    const isToday = (day) => {
        const today = new Date()
        return day === today.getDate() && month === today.getMonth() && year === today.getFullYear()
    }

    // Navigation
    const prevMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1))
    }

    const nextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1))
    }

    const goToToday = () => {
        setCurrentDate(new Date())
    }

    return (
        <div className="animate-fade-in">
            <div className="calendar-container">
                {/* Header */}
                <div className="calendar-header">
                    <div className="calendar-nav">
                        <button className="calendar-nav-btn" onClick={prevMonth}>←</button>
                        <div className="calendar-title">{monthNames[month]} {year}</div>
                        <button className="calendar-nav-btn" onClick={nextMonth}>→</button>
                    </div>
                    <button className="btn btn-secondary" onClick={goToToday}>
                        Hoje
                    </button>
                </div>

                {/* Day headers */}
                <div className="calendar-grid">
                    {dayNames.map(day => (
                        <div key={day} className="calendar-day-header">{day}</div>
                    ))}

                    {/* Calendar days */}
                    {calendarDays.map((dayData, index) => {
                        const events = dayData.isCurrentMonth ? getEventsForDay(dayData.day) : []

                        return (
                            <div
                                key={index}
                                className={`calendar-day ${!dayData.isCurrentMonth ? 'other-month' : ''} ${dayData.isCurrentMonth && isToday(dayData.day) ? 'today' : ''}`}
                            >
                                <div className="calendar-day-number">{dayData.day}</div>
                                {events.slice(0, 3).map((event, i) => (
                                    <div key={i} className={`calendar-event ${event.type}`}>
                                        {event.type === 'lab' ? '💻' : event.type === 'revision' ? '📚' : '⛪'} {event.text.substring(0, 20)}{event.text.length > 20 ? '...' : ''}
                                    </div>
                                ))}
                                {events.length > 3 && (
                                    <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)', padding: '2px' }}>
                                        +{events.length - 3} mais
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Legend */}
            <div className="card" style={{ marginTop: 'var(--space-lg)' }}>
                <div className="card-header">
                    <div className="card-title">📌 Legenda</div>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-xl)', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                        <div style={{ width: '12px', height: '12px', background: 'rgba(255, 193, 7, 0.3)', borderRadius: '2px' }}></div>
                        <span style={{ fontSize: '0.85rem', color: 'var(--gray-300)' }}>💻 Lab DCPT</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                        <div style={{ width: '12px', height: '12px', background: 'rgba(33, 150, 243, 0.3)', borderRadius: '2px' }}></div>
                        <span style={{ fontSize: '0.85rem', color: 'var(--gray-300)' }}>📚 Revisão</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                        <div style={{ width: '12px', height: '12px', background: 'rgba(156, 39, 176, 0.3)', borderRadius: '2px' }}></div>
                        <span style={{ fontSize: '0.85rem', color: 'var(--gray-300)' }}>⛪ Igreja</span>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-lg)', marginTop: 'var(--space-lg)' }}>
                {schedule?.weeks?.map(week => (
                    <div key={week.id} className="card" style={{ borderLeft: `4px solid ${week.color}` }}>
                        <div style={{ fontSize: '0.75rem', color: week.color, fontWeight: '600', textTransform: 'uppercase' }}>
                            Semana {week.id}
                        </div>
                        <div style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--white)', margin: 'var(--space-xs) 0' }}>
                            {week.title}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                            {week.dateRange} • {week.labsTarget}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Calendar
