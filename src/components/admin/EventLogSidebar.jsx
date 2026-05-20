const EVENT_EMOJI = {
  goal: '⚽', assist: '🅰️', yellow_card: '🟡', red_card: '🔴',
  shot_on_target: '👟', shot_off_target: '❌', key_pass: '🔑',
  tackle: '💪', interception: '✋', missed_chance: '🚫', foul: '⚠️',
  substitution: '🔄',
}

export default function EventLogSidebar({ events, lastEventKey, onUndo }) {
  const entries = events
    ? Object.entries(events).sort(([, a], [, b]) => b.timestamp - a.timestamp)
    : []

  return (
    <div className="w-64 flex-shrink-0 flex flex-col border-l border-[#2A2A2A] bg-[#0D0D0D]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2A2A2A]">
        <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Event Log</span>
        {lastEventKey && (
          <button
            onClick={onUndo}
            className="text-xs text-orange-400 hover:text-orange-300 font-medium transition-colors"
          >
            Undo last
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {entries.length === 0 && (
          <p className="text-xs text-gray-600 text-center py-8">No events yet.</p>
        )}
        {entries.map(([key, ev]) => (
          <div
            key={key}
            className={`flex items-start gap-2 rounded px-2 py-2 text-xs ${
              key === lastEventKey ? 'bg-[#1A1A1A] border border-[#D4FF00]/30' : ''
            }`}
          >
            <span className="text-gray-500 tabular-nums w-8 flex-shrink-0">
              [{ev.minute ?? 0}']
            </span>
            <span className="text-base leading-none flex-shrink-0">
              {EVENT_EMOJI[ev.type] ?? '•'}
            </span>
            <span className="text-gray-300 leading-tight">
              {ev.playerName}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
