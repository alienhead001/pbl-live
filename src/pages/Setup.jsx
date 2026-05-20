import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ref, push, set, remove, update } from 'firebase/database'
import { db } from '../lib/firebase'
import { useTeams } from '../hooks/useTeams'
import Modal from '../components/shared/Modal'

const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST']
const PRESET_COLORS = ['#E63946', '#F4A261', '#2A9D8F', '#457B9D', '#8338EC', '#3A86FF', '#FB5607', '#06D6A0']

export default function Setup() {
  const { teams } = useTeams()
  const [selectedTeamId, setSelectedTeamId] = useState(null)

  // Team creation
  const [teamName, setTeamName] = useState('')
  const [teamColor, setTeamColor] = useState(PRESET_COLORS[0])

  // Player creation
  const [playerName, setPlayerName] = useState('')
  const [playerNumber, setPlayerNumber] = useState('')
  const [playerPosition, setPlayerPosition] = useState('ST')

  // Editing player inline
  const [editingPlayerId, setEditingPlayerId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editNumber, setEditNumber] = useState('')
  const [editPosition, setEditPosition] = useState('')

  // Delete confirm
  const [deleteTeamId, setDeleteTeamId] = useState(null)

  const teamEntries = Object.entries(teams)
  const selectedTeam = selectedTeamId ? teams[selectedTeamId] : null
  const players = selectedTeam?.players ? Object.entries(selectedTeam.players) : []

  function createTeam() {
    if (!teamName.trim()) return
    push(ref(db, 'teams'), { name: teamName.trim(), color: teamColor, players: {} })
    setTeamName('')
    setTeamColor(PRESET_COLORS[0])
  }

  function addPlayer() {
    if (!playerName.trim() || !playerNumber || !selectedTeamId) return
    push(ref(db, `teams/${selectedTeamId}/players`), {
      name: playerName.trim(),
      number: parseInt(playerNumber, 10),
      position: playerPosition,
    })
    setPlayerName('')
    setPlayerNumber('')
    setPlayerPosition('ST')
  }

  function startEdit(id, player) {
    setEditingPlayerId(id)
    setEditName(player.name)
    setEditNumber(String(player.number))
    setEditPosition(player.position)
  }

  function saveEdit(playerId) {
    update(ref(db, `teams/${selectedTeamId}/players/${playerId}`), {
      name: editName.trim(),
      number: parseInt(editNumber, 10),
      position: editPosition,
    })
    setEditingPlayerId(null)
  }

  function deletePlayer(playerId) {
    remove(ref(db, `teams/${selectedTeamId}/players/${playerId}`))
  }

  function confirmDeleteTeam() {
    remove(ref(db, `teams/${deleteTeamId}`))
    if (selectedTeamId === deleteTeamId) setSelectedTeamId(null)
    setDeleteTeamId(null)
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white">
      <header className="flex items-center gap-4 border-b border-[#2A2A2A] px-6 py-4">
        <Link to="/" className="text-[#D4FF00] text-xl font-extrabold tracking-tight">
          PBL Live
        </Link>
        <span className="text-gray-600">/</span>
        <span className="text-gray-400 text-sm">Team Setup</span>
      </header>

      <div className="flex h-[calc(100vh-65px)]">
        {/* Left panel — teams */}
        <aside className="w-72 flex-shrink-0 border-r border-[#2A2A2A] flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {teamEntries.length === 0 && (
              <p className="text-xs text-gray-600 text-center py-8">No teams yet.</p>
            )}
            {teamEntries.map(([id, team]) => {
              const count = team.players ? Object.keys(team.players).length : 0
              return (
                <button
                  key={id}
                  onClick={() => setSelectedTeamId(id)}
                  className={`w-full flex items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors ${
                    selectedTeamId === id
                      ? 'bg-[#2A2A2A] text-white'
                      : 'text-gray-300 hover:bg-[#1A1A1A]'
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded flex-shrink-0"
                    style={{ backgroundColor: team.color }}
                  />
                  <span className="flex-1 font-medium text-sm">{team.name}</span>
                  <span className="text-xs text-gray-500">{count}p</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeleteTeamId(id) }}
                    className="text-gray-600 hover:text-red-400 text-xs px-1"
                    title="Delete team"
                  >
                    ✕
                  </button>
                </button>
              )
            })}
          </div>

          {/* New team form */}
          <div className="border-t border-[#2A2A2A] p-4 space-y-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">New Team</p>
            <input
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Team name"
              onKeyDown={(e) => e.key === 'Enter' && createTeam()}
              className="w-full rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] text-white px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-4 gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setTeamColor(c)}
                  className={`h-8 w-full rounded transition-transform ${teamColor === c ? 'ring-2 ring-white scale-110' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <button
              onClick={createTeam}
              disabled={!teamName.trim()}
              className="w-full rounded-lg bg-[#D4FF00] py-2 text-sm font-bold text-black disabled:opacity-40 hover:bg-yellow-300 transition-colors"
            >
              Create Team
            </button>
          </div>
        </aside>

        {/* Right panel — roster */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {!selectedTeam ? (
            <div className="flex-1 flex items-center justify-center text-gray-600">
              <p>Select a team to manage its roster</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-[#2A2A2A] px-6 py-4">
                <span
                  className="h-5 w-5 rounded"
                  style={{ backgroundColor: selectedTeam.color }}
                />
                <h2 className="text-lg font-bold">{selectedTeam.name}</h2>
                <span className="text-sm text-gray-500">— {players.length} players</span>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
                {players.length === 0 && (
                  <p className="text-sm text-gray-600 text-center py-8">No players yet.</p>
                )}
                {players
                  .sort(([, a], [, b]) => (a.number ?? 0) - (b.number ?? 0))
                  .map(([pid, player]) => (
                    <div
                      key={pid}
                      className="flex items-center gap-3 rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] px-4 py-3"
                    >
                      {editingPlayerId === pid ? (
                        <>
                          <input
                            value={editNumber}
                            onChange={(e) => setEditNumber(e.target.value)}
                            className="w-12 rounded bg-[#0D0D0D] border border-[#2A2A2A] text-white px-2 py-1 text-sm text-center"
                            type="number"
                          />
                          <input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="flex-1 rounded bg-[#0D0D0D] border border-[#2A2A2A] text-white px-2 py-1 text-sm"
                          />
                          <select
                            value={editPosition}
                            onChange={(e) => setEditPosition(e.target.value)}
                            className="rounded bg-[#0D0D0D] border border-[#2A2A2A] text-white px-2 py-1 text-sm"
                          >
                            {POSITIONS.map(p => <option key={p}>{p}</option>)}
                          </select>
                          <button onClick={() => saveEdit(pid)} className="text-[#D4FF00] text-sm font-bold px-2">Save</button>
                          <button onClick={() => setEditingPlayerId(null)} className="text-gray-500 text-sm px-2">✕</button>
                        </>
                      ) : (
                        <>
                          <span className="w-8 text-center text-sm font-bold text-gray-500">#{player.number}</span>
                          <span className="flex-1 text-sm font-medium">{player.name}</span>
                          <span className="rounded bg-[#2A2A2A] px-2 py-0.5 text-xs text-gray-400 font-mono">{player.position}</span>
                          <button
                            onClick={() => startEdit(pid, player)}
                            className="text-gray-500 hover:text-white text-xs px-2 min-h-[32px]"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deletePlayer(pid)}
                            className="text-gray-600 hover:text-red-400 text-xs px-2 min-h-[32px]"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  ))}
              </div>

              {/* Add player form */}
              <div className="border-t border-[#2A2A2A] px-6 py-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Add Player</p>
                <div className="flex gap-3">
                  <input
                    value={playerNumber}
                    onChange={(e) => setPlayerNumber(e.target.value)}
                    placeholder="#"
                    type="number"
                    className="w-16 rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] text-white px-3 py-2 text-sm text-center"
                  />
                  <input
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Player name"
                    onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
                    className="flex-1 rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] text-white px-3 py-2 text-sm"
                  />
                  <select
                    value={playerPosition}
                    onChange={(e) => setPlayerPosition(e.target.value)}
                    className="rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] text-white px-3 py-2 text-sm"
                  >
                    {POSITIONS.map(p => <option key={p}>{p}</option>)}
                  </select>
                  <button
                    onClick={addPlayer}
                    disabled={!playerName.trim() || !playerNumber}
                    className="rounded-lg bg-[#D4FF00] px-4 py-2 text-sm font-bold text-black disabled:opacity-40 hover:bg-yellow-300 transition-colors min-h-[48px]"
                  >
                    Add
                  </button>
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      {/* Delete team confirmation */}
      {deleteTeamId && (
        <Modal title="Delete Team?" onClose={() => setDeleteTeamId(null)}>
          <p className="text-gray-400 text-sm mb-6">
            This will permanently delete "{teams[deleteTeamId]?.name}" and all its players.
          </p>
          <div className="flex gap-3">
            <button
              onClick={confirmDeleteTeam}
              className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-bold text-white hover:bg-red-500 transition-colors"
            >
              Delete
            </button>
            <button
              onClick={() => setDeleteTeamId(null)}
              className="flex-1 rounded-lg border border-[#2A2A2A] py-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
