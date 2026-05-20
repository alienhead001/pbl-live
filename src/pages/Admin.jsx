import { useState, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ref, push, set, remove, update } from 'firebase/database'
import { db } from '../lib/firebase'
import { useMatch } from '../hooks/useMatch'
import { useTeams } from '../hooks/useTeams'
import { applyEvent, EVENT_TO_STAT, emptyStats } from '../lib/ratingEngine'
import ClockControl from '../components/admin/ClockControl'
import TeamPanel from '../components/admin/TeamPanel'
import LogActionModal from '../components/admin/LogActionModal'
import EventLogSidebar from '../components/admin/EventLogSidebar'
import Modal from '../components/shared/Modal'

export default function Admin() {
  const [searchParams] = useSearchParams()
  const matchId = searchParams.get('matchId')
  const { match, loading } = useMatch(matchId)
  const { teams } = useTeams()

  // Clock state
  const [seconds, setSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const timerRef = useRef(null)
  const syncRef = useRef(0)
  const clockInitialized = useRef(false)

  // Sync clock from Firebase on first load
  useEffect(() => {
    if (match && !clockInitialized.current) {
      setSeconds(match.clock ?? 0)
      clockInitialized.current = true
    }
  }, [match])

  // Tick
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setSeconds(s => {
          const next = s + 1
          syncRef.current += 1
          if (syncRef.current >= 10) {
            syncRef.current = 0
            set(ref(db, `matches/${matchId}/clock`), next).catch(() => {})
          }
          return next
        })
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [isRunning, matchId])

  function handleStart() {
    setIsRunning(true)
    if (match?.status !== 'live') {
      set(ref(db, `matches/${matchId}/status`), 'live')
    }
  }

  function handlePause() {
    setIsRunning(false)
    set(ref(db, `matches/${matchId}/clock`), seconds)
  }

  function handleReset() {
    setIsRunning(false)
    setSeconds(0)
    syncRef.current = 0
    set(ref(db, `matches/${matchId}/clock`), 0)
  }

  // Log action modal state
  const [modalState, setModalState] = useState(null) // { teamId, playerId, player }
  const [lastEventKey, setLastEventKey] = useState(null)
  const [lastEventData, setLastEventData] = useState(null)

  // End match confirm
  const [showEndConfirm, setShowEndConfirm] = useState(false)

  // Ratings panel toggle
  const [showRatingsPanel, setShowRatingsPanel] = useState(match?.showRatingsPanel ?? false)
  useEffect(() => {
    if (match) setShowRatingsPanel(match.showRatingsPanel ?? false)
  }, [match?.showRatingsPanel])

  async function handleLogAction(payload) {
    const { type, teamId, playerId, playerName, assistPlayerId, assistPlayerName } = payload
    const minute = Math.floor(seconds / 60)

    // Write primary event
    const evRef = push(ref(db, `matches/${matchId}/events`))
    const eventData = { type, teamId, playerId, playerName, minute, timestamp: Date.now() }
    await set(evRef, eventData)
    setLastEventKey(evRef.key)
    setLastEventData({ key: evRef.key, event: eventData, scoreSnapshot: { ...match?.score } })

    // Update score if goal
    if (type === 'goal') {
      const side = teamId === match?.homeTeamId ? 'home' : 'away'
      const current = match?.score?.[side] ?? 0
      set(ref(db, `matches/${matchId}/score/${side}`), current + 1)
    }

    // Update player rating and stats
    await updatePlayerRating(teamId, playerId, playerName, type)

    // Assist: write assist event + update assister rating
    if (assistPlayerId && assistPlayerName) {
      const assistEvRef = push(ref(db, `matches/${matchId}/events`))
      await set(assistEvRef, {
        type: 'assist', teamId, playerId: assistPlayerId,
        playerName: assistPlayerName, minute, timestamp: Date.now() + 1,
      })
      await updatePlayerRating(teamId, assistPlayerId, assistPlayerName, 'assist')
    }

    setModalState(null)
  }

  async function updatePlayerRating(teamId, playerId, playerName, eventType) {
    const current = match?.playerRatings?.[playerId] ?? {
      name: playerName, teamId, rating: 6.0, stats: emptyStats(),
    }
    const newRating = applyEvent(current.rating, eventType)
    const statKey = EVENT_TO_STAT[eventType]
    const newStats = { ...emptyStats(), ...(current.stats ?? {}) }
    if (statKey) newStats[statKey] = (newStats[statKey] ?? 0) + 1

    await set(ref(db, `matches/${matchId}/playerRatings/${playerId}`), {
      name: playerName, teamId, rating: newRating, stats: newStats,
    })
  }

  async function handleUndo() {
    if (!lastEventKey || !lastEventData) return
    const { key, event, scoreSnapshot } = lastEventData

    // Remove event
    await remove(ref(db, `matches/${matchId}/events/${key}`))

    // Reverse score if goal
    if (event.type === 'goal' && scoreSnapshot) {
      await set(ref(db, `matches/${matchId}/score`), scoreSnapshot)
    }

    // Reverse rating
    const REVERSE_DELTAS = {
      goal: -1.5, assist: -1.0, shot_on_target: -0.2, key_pass: -0.2,
      tackle: -0.15, interception: -0.15, shot_off_target: 0.05,
      foul: 0.1, missed_chance: 0.4, yellow_card: 0.5, red_card: 1.5,
    }
    const current = match?.playerRatings?.[event.playerId]
    if (current) {
      const delta = REVERSE_DELTAS[event.type] ?? 0
      const reversed = Math.round(Math.min(10.0, Math.max(1.0, current.rating + delta)) * 10) / 10
      const statKey = EVENT_TO_STAT[event.type]
      const newStats = { ...emptyStats(), ...(current.stats ?? {}) }
      if (statKey && newStats[statKey] > 0) newStats[statKey] -= 1
      await set(ref(db, `matches/${matchId}/playerRatings/${event.playerId}`), {
        ...current, rating: reversed, stats: newStats,
      })
    }

    setLastEventKey(null)
    setLastEventData(null)
  }

  function handleEndMatch() {
    setIsRunning(false)
    set(ref(db, `matches/${matchId}/status`), 'finished')
    set(ref(db, `matches/${matchId}/clock`), seconds)
    setShowEndConfirm(false)
  }

  function toggleRatingsPanel(val) {
    setShowRatingsPanel(val)
    set(ref(db, `matches/${matchId}/showRatingsPanel`), val)
  }

  if (!matchId) return <ErrorScreen msg="No matchId in URL. Go back to Dashboard." />
  if (loading) return <LoadingScreen />
  if (!match) return <ErrorScreen msg="Match not found." />

  const homeTeam = teams[match.homeTeamId] ?? { name: 'Home', color: '#888', players: {} }
  const awayTeam = teams[match.awayTeamId] ?? { name: 'Away', color: '#888', players: {} }
  const homePlayers = Object.entries(homeTeam.players ?? {})
  const awayPlayers = Object.entries(awayTeam.players ?? {})

  return (
    <div className="h-screen bg-[#0D0D0D] text-white flex flex-col overflow-hidden">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-[#2A2A2A] px-6 py-3 flex-shrink-0 gap-4">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-[#D4FF00] font-extrabold text-lg tracking-tight">
            PBL Live
          </Link>
          <span className="text-gray-500 text-sm hidden sm:block">
            {homeTeam.name} vs {awayTeam.name}
          </span>
        </div>

        <ClockControl
          seconds={seconds}
          isRunning={isRunning}
          onStart={handleStart}
          onPause={handlePause}
          onReset={handleReset}
        />

        {/* Score */}
        <div className="flex items-center gap-3">
          <div className="text-center">
            <div className="flex items-center gap-4 text-3xl font-extrabold tabular-nums">
              <span style={{ color: homeTeam.color }}>{match.score?.home ?? 0}</span>
              <span className="text-gray-600">—</span>
              <span style={{ color: awayTeam.color }}>{match.score?.away ?? 0}</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer">
            <div
              onClick={() => toggleRatingsPanel(!showRatingsPanel)}
              className={`w-10 h-5 rounded-full transition-colors cursor-pointer ${showRatingsPanel ? 'bg-[#D4FF00]' : 'bg-[#2A2A2A]'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white m-0.5 transition-transform ${showRatingsPanel ? 'translate-x-5' : 'translate-x-0'}`} />
            </div>
            Ratings Panel
          </label>
          <button
            onClick={() => setShowEndConfirm(true)}
            className="rounded-lg border border-red-600 px-3 py-2 text-xs font-bold text-red-500 hover:bg-red-600 hover:text-white transition-colors min-h-[48px]"
          >
            End Match
          </button>
        </div>
      </header>

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Home side */}
        <div className="flex-1 flex flex-col overflow-hidden p-4">
          <TeamPanel
            team={homeTeam}
            teamId={match.homeTeamId}
            players={homePlayers}
            playerRatings={match.playerRatings}
            onLogAction={(teamId, pid, player) =>
              setModalState({ teamId, playerId: pid, player, players: homeTeam.players ?? {} })
            }
          />
        </div>

        {/* Divider */}
        <div className="w-px bg-[#2A2A2A] flex-shrink-0 self-stretch my-4" />

        {/* Away side */}
        <div className="flex-1 flex flex-col overflow-hidden p-4">
          <TeamPanel
            team={awayTeam}
            teamId={match.awayTeamId}
            players={awayPlayers}
            playerRatings={match.playerRatings}
            onLogAction={(teamId, pid, player) =>
              setModalState({ teamId, playerId: pid, player, players: awayTeam.players ?? {} })
            }
          />
        </div>

        {/* Event log */}
        <EventLogSidebar
          events={match.events}
          lastEventKey={lastEventKey}
          onUndo={handleUndo}
        />
      </div>

      {/* Log action modal */}
      {modalState && (
        <LogActionModal
          teamId={modalState.teamId}
          playerId={modalState.playerId}
          player={modalState.player}
          players={modalState.players}
          onConfirm={handleLogAction}
          onClose={() => setModalState(null)}
        />
      )}

      {/* End match confirm */}
      {showEndConfirm && (
        <Modal title="End Match?" onClose={() => setShowEndConfirm(false)}>
          <p className="text-gray-400 text-sm mb-6">
            This will set the match status to Finished. The clock will stop.
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleEndMatch}
              className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-bold text-white hover:bg-red-500 transition-colors"
            >
              End Match
            </button>
            <button
              onClick={() => setShowEndConfirm(false)}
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

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center text-gray-500">
      Loading match…
    </div>
  )
}

function ErrorScreen({ msg }) {
  return (
    <div className="min-h-screen bg-[#0D0D0D] flex flex-col items-center justify-center gap-4 text-gray-500">
      <p>{msg}</p>
      <Link to="/" className="text-[#D4FF00] text-sm hover:underline">← Back to Dashboard</Link>
    </div>
  )
}
