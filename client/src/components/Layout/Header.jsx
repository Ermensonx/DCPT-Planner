import { useState, useEffect } from 'react'
import { useApp } from '../../App'

function Header() {
    const { currentPage, dailyQuote, refreshQuote, setSidebarOpen, sidebarOpen } = useApp()
    const [showQuote, setShowQuote] = useState(true)
    const [isAnimating, setIsAnimating] = useState(false)

    const pageTitles = {
        dashboard: 'Dashboard',
        schedule: 'Cronograma DCPT',
        kanban: 'Kanban Board',
        calendar: 'Calendário',
        pomodoro: 'Pomodoro Timer'
    }

    const pageIcons = {
        dashboard: '📊',
        schedule: '📅',
        kanban: '📋',
        calendar: '🗓️',
        pomodoro: '🍅'
    }

    // Auto-hide quote after 5 seconds
    useEffect(() => {
        if (showQuote && dailyQuote) {
            const timer = setTimeout(() => {
                setShowQuote(false)
            }, 5000)
            return () => clearTimeout(timer)
        }
    }, [showQuote, dailyQuote])

    const handleNewQuote = () => {
        setIsAnimating(true)
        setShowQuote(false)

        setTimeout(() => {
            refreshQuote()
            setTimeout(() => {
                setShowQuote(true)
                setIsAnimating(false)
            }, 200)
        }, 300)
    }

    return (
        <header className="header">
            <div className="header-title">
                <button
                    className="btn btn-ghost btn-icon mobile-menu"
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    style={{ display: 'none' }}
                >
                    ☰
                </button>
                <span style={{ fontSize: '1.5rem' }}>{pageIcons[currentPage]}</span>
                <h1>{pageTitles[currentPage]}</h1>
            </div>

            {dailyQuote && (
                <div
                    className="header-quote"
                    onClick={handleNewQuote}
                    style={{
                        cursor: 'pointer',
                        opacity: showQuote ? 1 : 0,
                        transform: showQuote ? 'translateY(0)' : 'translateY(-10px)',
                        transition: 'all 0.3s ease-out',
                        animation: showQuote && !isAnimating ? 'headerFloat 2.5s ease-in-out infinite' : 'none',
                        pointerEvents: showQuote ? 'auto' : 'none'
                    }}
                >
                    <div className="header-quote-text">"{dailyQuote.text}"</div>
                    <div className="header-quote-author">— {dailyQuote.author}</div>
                </div>
            )}

            <div className="header-actions">
                <button
                    className="btn btn-secondary"
                    onClick={handleNewQuote}
                    disabled={isAnimating}
                    style={{ opacity: isAnimating ? 0.5 : 1 }}
                >
                    {isAnimating ? '⏳' : '🔄'} Nova Frase
                </button>
            </div>

            <style>{`
                @keyframes headerFloat {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-3px); }
                }
            `}</style>
        </header>
    )
}

export default Header
