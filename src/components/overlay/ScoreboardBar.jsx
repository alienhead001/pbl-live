export default function ScoreboardBar({ match, homeTeam, awayTeam }) {
  const mm = String(Math.floor((match.clock ?? 0) / 60)).padStart(2, '0')
  const ss = String((match.clock ?? 0) % 60).padStart(2, '0')
  const isLive = match.status === 'live'

  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center rounded-2xl overflow-hidden shadow-2xl"
      style={{ backgroundColor: '#000000CC', minWidth: 520 }}
    >
      {/* Home color accent */}
      <div className="h-full w-2 self-stretch" style={{ backgroundColor: homeTeam.color }} />

      {/* Home team */}
      <div className="flex items-center gap-3 px-5 py-3">
        <span className="text-base font-extrabold text-white tracking-wide uppercase">
          {homeTeam.name}
        </span>
      </div>

      {/* Score + clock */}
      <div className="flex flex-col items-center px-6 py-2 border-x border-white/10">
        <div className="flex items-center gap-4 text-4xl font-extrabold tabular-nums text-white">
          <span>{match.score?.home ?? 0}</span>
          <span className="text-white/40 text-2xl">—</span>
          <span>{match.score?.away ?? 0}</span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-sm font-bold text-white/70 tabular-nums">{mm}:{ss}</span>
          {isLive && (
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B3B] animate-pulse-live" />
              <span className="text-xs font-bold text-[#FF3B3B] tracking-widest">LIVE</span>
            </span>
          )}
        </div>
      </div>

      {/* Away team */}
      <div className="flex items-center gap-3 px-5 py-3">
        <span className="text-base font-extrabold text-white tracking-wide uppercase">
          {awayTeam.name}
        </span>
      </div>

      {/* Away color accent */}
      <div className="h-full w-2 self-stretch" style={{ backgroundColor: awayTeam.color }} />
    </div>
  )
}
