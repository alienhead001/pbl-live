import { getRatingBadgeClass } from '../../lib/ratingEngine'

export default function TeamPanel({ team, teamId, players, playerRatings, onLogAction }) {
  const sorted = [...players].sort(([, a], [, b]) => (a.number ?? 0) - (b.number ?? 0))

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Team header */}
      <div
        className="flex items-center gap-3 rounded-t-xl px-4 py-3"
        style={{ backgroundColor: team.color + '22', borderBottom: `2px solid ${team.color}` }}
      >
        <span className="h-4 w-4 rounded" style={{ backgroundColor: team.color }} />
        <span className="font-bold text-white">{team.name}</span>
      </div>

      {/* Player list */}
      <div className="flex-1 overflow-y-auto space-y-1 p-3 bg-[#1A1A1A] rounded-b-xl">
        {sorted.map(([pid, player]) => {
          const rating = playerRatings?.[pid]?.rating ?? 6.0
          return (
            <div
              key={pid}
              className="flex items-center gap-3 rounded-lg px-3 py-3 bg-[#0D0D0D] border border-[#2A2A2A]"
            >
              <span className="w-7 text-center text-xs text-gray-500 font-mono">
                #{player.number}
              </span>
              <span className="flex-1 text-sm font-medium text-white truncate">
                {player.name}
              </span>
              <span className="text-xs text-gray-500">{player.position}</span>
              <span className={`text-sm font-bold tabular-nums w-8 text-right ${getRatingBadgeClass(rating)}`}>
                {rating.toFixed(1)}
              </span>
              <button
                onClick={() => onLogAction(teamId, pid, player)}
                className="rounded-lg bg-[#2A2A2A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#D4FF00] hover:text-black transition-colors min-h-[36px]"
              >
                + Log
              </button>
            </div>
          )
        })}
        {players.length === 0 && (
          <p className="text-xs text-gray-600 text-center py-8">No players on roster.</p>
        )}
      </div>
    </div>
  )
}
