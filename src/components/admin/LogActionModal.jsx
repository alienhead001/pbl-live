import { useState } from 'react'
import Modal from '../shared/Modal'

const ACTIONS = [
  { type: 'goal',           label: 'Goal',           emoji: '⚽' },
  { type: 'assist',         label: 'Assist',          emoji: '🅰️' },
  { type: 'yellow_card',    label: 'Yellow Card',     emoji: '🟡' },
  { type: 'red_card',       label: 'Red Card',        emoji: '🔴' },
  { type: 'shot_on_target', label: 'Shot On Target',  emoji: '👟' },
  { type: 'shot_off_target',label: 'Shot Off Target', emoji: '❌' },
  { type: 'key_pass',       label: 'Key Pass',        emoji: '🔑' },
  { type: 'tackle',         label: 'Tackle',          emoji: '💪' },
  { type: 'interception',   label: 'Interception',    emoji: '✋' },
  { type: 'missed_chance',  label: 'Missed Chance',   emoji: '🚫' },
  { type: 'foul',           label: 'Foul',            emoji: '⚠️' },
]

export default function LogActionModal({ teamId, playerId, player, players, onConfirm, onClose }) {
  const [step, setStep] = useState(1)
  const [actionType, setActionType] = useState(null)
  const [selectedPlayerId, setSelectedPlayerId] = useState(playerId || '')
  const [assistPlayerId, setAssistPlayerId] = useState('')
  const [addAssist, setAddAssist] = useState(false)

  const allPlayers = Object.entries(players || {})
  const otherPlayers = allPlayers.filter(([id]) => id !== selectedPlayerId)

  function handleActionSelect(type) {
    setActionType(type)
    // If opened from a specific player button, skip player selection
    if (playerId) {
      setStep(type === 'goal' ? 2.5 : 3)
    } else {
      setStep(2)
    }
  }

  function handlePlayerSelect() {
    if (!selectedPlayerId) return
    if (actionType === 'goal') {
      setStep(2.5)
    } else {
      setStep(3)
    }
  }

  function handleConfirm() {
    const action = ACTIONS.find(a => a.type === actionType)
    onConfirm({
      type: actionType,
      teamId,
      playerId: selectedPlayerId,
      playerName: players[selectedPlayerId]?.name ?? player?.name ?? '',
      assistPlayerId: addAssist && assistPlayerId ? assistPlayerId : null,
      assistPlayerName: addAssist && assistPlayerId ? players[assistPlayerId]?.name : null,
      label: action?.label,
      emoji: action?.emoji,
    })
  }

  const selectedPlayer = players[selectedPlayerId] ?? player
  const action = ACTIONS.find(a => a.type === actionType)

  return (
    <Modal onClose={onClose}>
      {/* Step 1 — Select action */}
      {step === 1 && (
        <div>
          <h2 className="text-lg font-bold mb-4 text-white">Select Action</h2>
          {player && (
            <p className="text-sm text-gray-400 mb-4">
              For: <span className="text-white font-medium">{player.name}</span>
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            {ACTIONS.map(({ type, label, emoji }) => (
              <button
                key={type}
                onClick={() => handleActionSelect(type)}
                className="flex items-center gap-3 rounded-xl bg-[#0D0D0D] border border-[#2A2A2A] px-4 py-3 text-left hover:border-[#D4FF00] hover:text-[#D4FF00] transition-colors min-h-[52px]"
              >
                <span className="text-xl">{emoji}</span>
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2 — Select player */}
      {step === 2 && (
        <div>
          <button onClick={() => setStep(1)} className="text-xs text-gray-500 hover:text-white mb-4 block">
            ← Back
          </button>
          <h2 className="text-lg font-bold mb-1 text-white">
            {action?.emoji} {action?.label}
          </h2>
          <p className="text-sm text-gray-400 mb-4">Select player</p>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {allPlayers
              .sort(([, a], [, b]) => (a.number ?? 0) - (b.number ?? 0))
              .map(([pid, p]) => (
                <button
                  key={pid}
                  onClick={() => setSelectedPlayerId(pid)}
                  className={`w-full flex items-center gap-3 rounded-lg px-4 py-3 text-left transition-colors min-h-[48px] ${
                    selectedPlayerId === pid
                      ? 'bg-[#D4FF00] text-black'
                      : 'bg-[#0D0D0D] border border-[#2A2A2A] text-white hover:border-[#D4FF00]'
                  }`}
                >
                  <span className="w-6 text-xs font-mono">#{p.number}</span>
                  <span className="text-sm font-medium">{p.name}</span>
                  <span className="ml-auto text-xs opacity-60">{p.position}</span>
                </button>
              ))}
          </div>
          <button
            onClick={handlePlayerSelect}
            disabled={!selectedPlayerId}
            className="mt-4 w-full rounded-lg bg-[#D4FF00] py-2 text-sm font-bold text-black disabled:opacity-40 hover:bg-yellow-300 transition-colors"
          >
            Next →
          </button>
        </div>
      )}

      {/* Step 2.5 — Goal assist? */}
      {step === 2.5 && (
        <div>
          <button onClick={() => setStep(playerId ? 1 : 2)} className="text-xs text-gray-500 hover:text-white mb-4 block">
            ← Back
          </button>
          <h2 className="text-lg font-bold mb-1 text-white">⚽ Goal — Add Assist?</h2>
          <p className="text-sm text-gray-400 mb-4">
            Scorer: <span className="text-white">{selectedPlayer?.name}</span>
          </p>
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => setAddAssist(true)}
              className={`flex-1 rounded-lg py-2 text-sm font-bold transition-colors min-h-[48px] ${
                addAssist ? 'bg-[#D4FF00] text-black' : 'bg-[#2A2A2A] text-white hover:bg-[#333]'
              }`}
            >
              Yes, add assist
            </button>
            <button
              onClick={() => { setAddAssist(false); setAssistPlayerId('') }}
              className={`flex-1 rounded-lg py-2 text-sm font-bold transition-colors min-h-[48px] ${
                !addAssist ? 'bg-[#2A2A2A] text-white' : 'border border-[#2A2A2A] text-gray-400 hover:text-white'
              }`}
            >
              No assist
            </button>
          </div>
          {addAssist && (
            <div className="space-y-1 max-h-40 overflow-y-auto mb-4">
              {otherPlayers
                .sort(([, a], [, b]) => (a.number ?? 0) - (b.number ?? 0))
                .map(([pid, p]) => (
                  <button
                    key={pid}
                    onClick={() => setAssistPlayerId(pid)}
                    className={`w-full flex items-center gap-3 rounded-lg px-4 py-2 text-left transition-colors min-h-[44px] ${
                      assistPlayerId === pid
                        ? 'bg-[#D4FF00] text-black'
                        : 'bg-[#0D0D0D] border border-[#2A2A2A] text-white hover:border-[#D4FF00]'
                    }`}
                  >
                    <span className="w-6 text-xs font-mono">#{p.number}</span>
                    <span className="text-sm">{p.name}</span>
                  </button>
                ))}
            </div>
          )}
          <button
            onClick={() => setStep(3)}
            disabled={addAssist && !assistPlayerId}
            className="w-full rounded-lg bg-[#D4FF00] py-2 text-sm font-bold text-black disabled:opacity-40 hover:bg-yellow-300 transition-colors"
          >
            Next →
          </button>
        </div>
      )}

      {/* Step 3 — Confirm */}
      {step === 3 && (
        <div>
          <button
            onClick={() => setStep(actionType === 'goal' ? 2.5 : (playerId ? 1 : 2))}
            className="text-xs text-gray-500 hover:text-white mb-4 block"
          >
            ← Back
          </button>
          <h2 className="text-lg font-bold mb-4 text-white">Confirm Action</h2>
          <div className="rounded-xl bg-[#0D0D0D] border border-[#2A2A2A] p-4 space-y-2 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Action</span>
              <span className="font-bold">{action?.emoji} {action?.label}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Player</span>
              <span className="font-medium">{selectedPlayer?.name}</span>
            </div>
            {addAssist && assistPlayerId && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Assist</span>
                <span className="font-medium">{players[assistPlayerId]?.name}</span>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleConfirm}
              className="flex-1 rounded-lg bg-[#D4FF00] py-3 text-sm font-bold text-black hover:bg-yellow-300 transition-colors min-h-[48px]"
            >
              ✓ Confirm
            </button>
            <button
              onClick={onClose}
              className="flex-1 rounded-lg border border-[#2A2A2A] py-3 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
