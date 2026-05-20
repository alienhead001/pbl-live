import { useEffect, useRef, useState } from 'react'

export default function GoalAlert({ events, score, teams, matchHomeTeamId }) {
  const prevCountRef = useRef(0)
  const [alert, setAlert] = useState(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!events) return
    const goals = Object.values(events).filter(e => e.type === 'goal')
    if (goals.length > prevCountRef.current) {
      const latest = goals.reduce((a, b) => (b.timestamp > a.timestamp ? b : a))
      const team = teams[latest.teamId] ?? { name: latest.teamId, color: '#D4FF00' }
      setAlert({ ...latest, teamName: team.name, teamColor: team.color })
      setVisible(true)
      setTimeout(() => setVisible(false), 6000)
    }
    prevCountRef.current = goals.length
  }, [events])

  if (!visible || !alert) return null

  return (
    <div
      className="fixed left-0 right-0 top-1/3 animate-goal-banner flex items-center justify-center py-8 z-50"
      style={{ backgroundColor: alert.teamColor + 'DD' }}
    >
      <div className="flex items-center gap-6 px-12">
        <span className="text-6xl">⚽</span>
        <div>
          <div className="text-3xl font-extrabold text-white uppercase tracking-widest">GOAL!</div>
          <div className="text-xl font-bold text-white/90 mt-1">
            {alert.playerName}
            <span className="text-base font-normal text-white/70 ml-2">({alert.teamName})</span>
          </div>
        </div>
        <div className="text-center border-l border-white/30 pl-6">
          <div className="text-4xl font-extrabold text-white tabular-nums">
            {score?.home ?? 0} — {score?.away ?? 0}
          </div>
          <div className="text-sm text-white/70 mt-1">{alert.minute ?? 0}'</div>
        </div>
      </div>
    </div>
  )
}
