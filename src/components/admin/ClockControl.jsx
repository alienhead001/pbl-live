export default function ClockControl({ seconds, isRunning, onStart, onPause, onReset }) {
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <div className="flex items-center gap-4">
      <span className="text-3xl font-extrabold tabular-nums text-white tracking-tight">
        {mm}:{ss}
      </span>
      <div className="flex gap-2">
        {isRunning ? (
          <button
            onClick={onPause}
            className="rounded-lg bg-[#2A2A2A] px-4 py-2 text-sm font-bold text-white hover:bg-[#333] transition-colors min-h-[48px]"
          >
            ⏸ Pause
          </button>
        ) : (
          <button
            onClick={onStart}
            className="rounded-lg bg-[#D4FF00] px-4 py-2 text-sm font-bold text-black hover:bg-yellow-300 transition-colors min-h-[48px]"
          >
            ▶ Start
          </button>
        )}
        <button
          onClick={onReset}
          className="rounded-lg border border-[#2A2A2A] px-4 py-2 text-sm font-bold text-gray-400 hover:text-white transition-colors min-h-[48px]"
        >
          ↺ Reset
        </button>
      </div>
    </div>
  )
}
