import { useState } from 'react'
import { useApp } from '../../App'

function DailyQuote() {
    const { dailyQuote, refreshQuote } = useApp()
    const [isVisible, setIsVisible] = useState(true)
    const [isAnimating, setIsAnimating] = useState(false)

    if (!dailyQuote) return null

    const categoryIcons = {
        hacking: '💻',
        filosofia: '🧠',
        fitness: '💪',
        geral: '✨',
        biblica: '📖'
    }

    const categoryLabels = {
        hacking: 'Hacking',
        filosofia: 'Filosofia',
        fitness: 'Fitness',
        geral: 'Motivação',
        biblica: 'Bíblica'
    }

    const handleNewQuote = () => {
        setIsAnimating(true)
        setIsVisible(false)

        setTimeout(() => {
            refreshQuote()
            setTimeout(() => {
                setIsVisible(true)
                setTimeout(() => {
                    setIsAnimating(false)
                }, 500)
            }, 100)
        }, 300)
    }

    return (
        <div className="quote-card" style={{ overflow: 'hidden' }}>
            <div
                style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'translateY(0) scale(1)' : 'translateY(-20px) scale(0.95)',
                    transition: 'all 0.3s ease-out',
                    animation: isVisible && !isAnimating ? 'float 3s ease-in-out infinite' : 'none'
                }}
            >
                <div className="quote-text" style={{
                    fontSize: '1rem',
                    fontStyle: 'italic',
                    lineHeight: '1.6',
                    color: 'var(--gray-200)'
                }}>
                    "{dailyQuote.text}"
                </div>
                <div className="quote-author" style={{
                    marginTop: 'var(--space-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 'var(--space-sm)'
                }}>
                    <span style={{ color: 'var(--gold-500)', fontWeight: '600' }}>
                        — {dailyQuote.author}
                    </span>
                    <span style={{
                        background: dailyQuote.category === 'biblica' ? 'rgba(156, 39, 176, 0.2)' :
                            dailyQuote.category === 'filosofia' ? 'rgba(33, 150, 243, 0.2)' :
                                dailyQuote.category === 'hacking' ? 'rgba(255, 193, 7, 0.2)' :
                                    dailyQuote.category === 'fitness' ? 'rgba(76, 175, 80, 0.2)' :
                                        'rgba(255, 255, 255, 0.1)',
                        color: dailyQuote.category === 'biblica' ? '#BA68C8' :
                            dailyQuote.category === 'filosofia' ? 'var(--info)' :
                                dailyQuote.category === 'hacking' ? 'var(--gold-500)' :
                                    dailyQuote.category === 'fitness' ? 'var(--success)' :
                                        'var(--gray-300)',
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.75rem',
                        fontWeight: '600'
                    }}>
                        {categoryIcons[dailyQuote.category] || '✨'} {categoryLabels[dailyQuote.category] || dailyQuote.category}
                    </span>
                </div>
            </div>

            <button
                onClick={handleNewQuote}
                className="btn btn-ghost"
                disabled={isAnimating}
                style={{
                    marginTop: 'var(--space-lg)',
                    width: '100%',
                    opacity: isAnimating ? 0.5 : 1
                }}
            >
                {isAnimating ? '⏳' : '🔄'} Nova Frase
            </button>

            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-5px); }
                }
            `}</style>
        </div>
    )
}

export default DailyQuote
