import { useEffect, useRef, useState } from 'react'

const CARD_TYPES = new Set(['yellow_card', 'red_card'])

export default function CardAlert({ events, teams }) {
  const prevCountRef = useRef(0)
  const [alert, setAlert] = useState(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!events) return
    const cards = Object.values(events).filter(e => CARD_TYPES.has(e.type))
    if (cards.length > prevCountRef.current) {
      const latest = cards.reduce((a, b) => (b.timestamp > a.timestamp ? b : a))
      const team = teams[latest.teamId] ?? { name: latest.teamId }
      setAlert({ ...latest, teamName: team.name })
      setVisible(true)
      setTimeout(() => setVisible(false), 5000)
    }
    prevCountRef.current = cards.length
  }, [events])

  if (!visible || !alert) return null

  const isYellow = alert.type === 'yellow_card'

  return (
    <div
      className="fixed top-6 right-6 animate-card-popup z-50 rounded-xl px-5 py-4 shadow-2xl"
      style={{ backgroundColor: '#000000CC', border: `2px solid ${isYellow ? '#fbbf24' : '#ef4444'}` }}
    >
      <div className="flex items-center gap-3">
        <span className="text-3xl">{isYellow ? '🟡' : '🔴'}</span>
        <div>
          <div className="text-sm font-extrabold text-white uppercase tracking-wide">
            {isYellow ? 'Yellow Card' : 'Red Card'}
          </div>
          <div className="text-base font-bold text-white">{alert.playerName}</div>
          <div className="text-xs text-white/60">{alert.teamName} · {alert.minute ?? 0}'</div>
        </div>
      </div>
    </div>
  )
}
