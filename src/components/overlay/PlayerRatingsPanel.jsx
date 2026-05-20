import { useRef } from 'react'
import { getRatingColor, getRatingArrow } from '../../lib/ratingEngine'

export default function PlayerRatingsPanel({ playerRatings, teams }) {
  const prevRatingsRef = useRef({})

  if (!playerRatings) return null

  const sorted = Object.entries(playerRatings)
    .sort(([, a], [, b]) => b.rating - a.rating)
    .slice(0, 6)

  const rows = sorted.map(([pid, data]) => {
    const prev = prevRatingsRef.current[pid]?.rating ?? data.rating
    const arrow = getRatingArrow(prev, data.rating)
    const team = teams[data.teamId] ?? { name: data.teamId, color: '#888' }
    return { pid, data, arrow, team }
  })

  // Update prev after render
  Object.entries(playerRatings).forEach(([pid, data]) => {
    prevRatingsRef.current[pid] = data
  })

  return (
    <div
      className="fixed right-6 top-1/2 -translate-y-1/2 rounded-2xl px-5 py-5 w-64 z-40"
      style={{ backgroundColor: '#000000CC' }}
    >
      <div className="text-xs font-extrabold text-white/50 uppercase tracking-widest mb-3">
        Player Ratings
      </div>
      <div className="h-px bg-white/10 mb-3" />
      <div className="space-y-2">
        {rows.map(({ pid, data, arrow, team }) => (
          <div key={pid} className="flex items-center gap-3">
            <span
              className="text-lg font-extrabold tabular-nums w-10"
              style={{ color: getRatingColor(data.rating) }}
            >
              {data.rating.toFixed(1)}
            </span>
            <span className="text-xs w-3 text-white/50">{arrow}</span>
            <span className="flex-1 text-sm font-medium text-white truncate">{data.name}</span>
            <span
              className="h-2 w-2 rounded-sm flex-shrink-0"
              style={{ backgroundColor: team.color }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
