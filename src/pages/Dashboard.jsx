import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ref, onValue, push, set } from 'firebase/database'
import { db } from '../lib/firebase'
import Modal from '../components/shared/Modal'
import StatusBadge from '../components/shared/StatusBadge'

export default function Dashboard() {
  const [matches, setMatches] = useState({})
  const [teams, setTeams] = useState({})
  const [showModal, setShowModal] = useState(false)
  const [homeTeamId, setHomeTeamId] = useState('')
  const [awayTeamId, setAwayTeamId] = useState('')
  const [matchDate, setMatchDate] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const unsub1 = onValue(ref(db, 'matches'), (s) => setMatches(s.val() ?? {}))
    const unsub2 = onValue(ref(db, 'teams'), (s) => setTeams(s.val() ?? {}))
    return () => { unsub1(); unsub2() }
  }, [])

  const teamList = Object.entries(teams)

  function handleCreateMatch() {
    if (!homeTeamId || !awayTeamId || homeTeamId === awayTeamId) return
    const newRef = push(ref(db, 'matches'))
    set(newRef, {
      status: 'upcoming',
      homeTeamId,
      awayTeamId,
      clock: 0,
      matchDate: matchDate || null,
      score: { home: 0, away: 0 },
      showRatingsPanel: false,
    })
    setShowModal(false)
    setHomeTeamId('')
    setAwayTeamId('')
    setMatchDate('')
  }

  const matchEntries = Object.entries(matches)
  const live = matchEntries.filter(([, m]) => m.status === 'live')
  const upcoming = matchEntries.filter(([, m]) => m.status === 'upcoming')
  const finished = matchEntries.filter(([, m]) => m.status === 'finished')

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[#2A2A2A] px-6 py-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#D4FF00]">
          PBL Live
        </h1>
        <div className="flex items-center gap-4">
          <Link
            to="/setup"
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            Manage Teams
          </Link>
          <button
            onClick={() => setShowModal(true)}
            className="rounded-lg bg-[#D4FF00] px-4 py-2 text-sm font-bold text-black hover:bg-yellow-300 transition-colors"
          >
            + New Match
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8 space-y-8">
        {live.length > 0 && (
          <Section title="🔴 LIVE" matches={live} teams={teams} />
        )}
        {upcoming.length > 0 && (
          <Section title="Upcoming" matches={upcoming} teams={teams} />
        )}
        {finished.length > 0 && (
          <Section title="Finished" matches={finished} teams={teams} />
        )}
        {matchEntries.length === 0 && (
          <div className="text-center py-24 text-gray-600">
            <p className="text-4xl mb-3">⚽</p>
            <p className="text-lg">No matches yet. Create one to get started.</p>
          </div>
        )}
      </main>

      {/* New Match Modal */}
      {showModal && (
        <Modal title="New Match" onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Home Team</label>
              <select
                value={homeTeamId}
                onChange={(e) => setHomeTeamId(e.target.value)}
                className="w-full rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] text-white px-3 py-2 text-sm"
              >
                <option value="">Select team…</option>
                {teamList.map(([id, t]) => (
                  <option key={id} value={id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Away Team</label>
              <select
                value={awayTeamId}
                onChange={(e) => setAwayTeamId(e.target.value)}
                className="w-full rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] text-white px-3 py-2 text-sm"
              >
                <option value="">Select team…</option>
                {teamList.map(([id, t]) => (
                  <option key={id} value={id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Match Date &amp; Time (optional)</label>
              <input
                type="datetime-local"
                value={matchDate}
                onChange={(e) => setMatchDate(e.target.value)}
                className="w-full rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] text-white px-3 py-2 text-sm"
              />
            </div>
            {homeTeamId && awayTeamId && homeTeamId === awayTeamId && (
              <p className="text-xs text-red-400">Home and away must be different teams.</p>
            )}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleCreateMatch}
                disabled={!homeTeamId || !awayTeamId || homeTeamId === awayTeamId}
                className="flex-1 rounded-lg bg-[#D4FF00] py-2 text-sm font-bold text-black disabled:opacity-40 hover:bg-yellow-300 transition-colors"
              >
                Create Match
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 rounded-lg border border-[#2A2A2A] py-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function Section({ title, matches, teams }) {
  return (
    <section>
      <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-gray-500">
        {title}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map(([id, m]) => (
          <MatchCard key={id} matchId={id} match={m} teams={teams} />
        ))}
      </div>
    </section>
  )
}

function MatchCard({ matchId, match, teams }) {
  const home = teams[match.homeTeamId] ?? { name: '?', color: '#555' }
  const away = teams[match.awayTeamId] ?? { name: '?', color: '#555' }
  const isLive = match.status === 'live'

  return (
    <div className="rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-5 flex flex-col gap-4">
      {/* Teams row */}
      <div className="flex items-center justify-between">
        <TeamName team={home} />
        <div className="text-center">
          <div className="text-2xl font-extrabold text-white tabular-nums">
            {match.score?.home ?? 0} — {match.score?.away ?? 0}
          </div>
          {isLive && (
            <div className="flex items-center justify-center gap-1 mt-1">
              <span
                className="h-2 w-2 rounded-full bg-[#FF3B3B] animate-pulse-live inline-block"
              />
              <span className="text-xs font-bold text-[#FF3B3B]">LIVE</span>
            </div>
          )}
        </div>
        <TeamName team={away} right />
      </div>

      {/* Date */}
      {match.matchDate && (
        <p className="text-xs text-gray-500 text-center">
          {new Date(match.matchDate).toLocaleString()}
        </p>
      )}

      {/* Status + actions */}
      <div className="flex items-center justify-between">
        <StatusBadge status={match.status} />
        <div className="flex gap-2">
          <a
            href={`/admin?matchId=${matchId}`}
            className="rounded bg-[#2A2A2A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#333] transition-colors"
          >
            Admin
          </a>
          <a
            href={`/overlay?matchId=${matchId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded bg-[#2A2A2A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#333] transition-colors"
          >
            Overlay ↗
          </a>
        </div>
      </div>
    </div>
  )
}

function TeamName({ team, right }) {
  return (
    <div className={`flex items-center gap-2 ${right ? 'flex-row-reverse' : ''}`}>
      <span
        className="h-3 w-3 rounded-sm flex-shrink-0"
        style={{ backgroundColor: team.color }}
      />
      <span className="text-sm font-semibold text-white max-w-[80px] truncate">
        {team.name}
      </span>
    </div>
  )
}
