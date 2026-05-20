import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Modal from '../components/shared/Modal'
import StatusBadge from '../components/shared/StatusBadge'

export default function Dashboard() {
  const [matches, setMatches] = useState([])
  const [teams, setTeams] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [homeTeamId, setHomeTeamId] = useState('')
  const [awayTeamId, setAwayTeamId] = useState('')
  const [matchDate, setMatchDate] = useState('')

  const fetchAll = useCallback(async () => {
    const [{ data: matchData }, { data: teamData }] = await Promise.all([
      supabase.from('matches').select('*, home_team:teams!home_team_id(*), away_team:teams!away_team_id(*)').order('created_at', { ascending: false }),
      supabase.from('teams').select('*').order('created_at'),
    ])
    if (matchData) setMatches(matchData)
    if (teamData) setTeams(teamData)
  }, [])

  useEffect(() => {
    fetchAll()
    const channel = supabase.channel('dashboard-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches' }, fetchAll)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [fetchAll])

  async function handleCreateMatch() {
    if (!homeTeamId || !awayTeamId || homeTeamId === awayTeamId) return
    await supabase.from('matches').insert({
      status: 'upcoming',
      home_team_id: homeTeamId,
      away_team_id: awayTeamId,
      clock: 0,
      score_home: 0,
      score_away: 0,
      match_date: matchDate || null,
      show_ratings_panel: false,
    })
    setShowModal(false)
    setHomeTeamId('')
    setAwayTeamId('')
    setMatchDate('')
  }

  const live = matches.filter(m => m.status === 'live')
  const upcoming = matches.filter(m => m.status === 'upcoming')
  const finished = matches.filter(m => m.status === 'finished')

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white">
      <header className="flex items-center justify-between border-b border-[#2A2A2A] px-6 py-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#D4FF00]">PBL Live</h1>
        <div className="flex items-center gap-4">
          <Link to="/setup" className="text-sm text-gray-400 hover:text-white transition-colors">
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
        {live.length > 0 && <Section title="🔴 LIVE" matches={live} />}
        {upcoming.length > 0 && <Section title="Upcoming" matches={upcoming} />}
        {finished.length > 0 && <Section title="Finished" matches={finished} />}
        {matches.length === 0 && (
          <div className="text-center py-24 text-gray-600">
            <p className="text-4xl mb-3">⚽</p>
            <p className="text-lg">No matches yet. Create one to get started.</p>
          </div>
        )}
      </main>

      {showModal && (
        <Modal title="New Match" onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Home Team</label>
              <select
                value={homeTeamId}
                onChange={e => setHomeTeamId(e.target.value)}
                className="w-full rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] text-white px-3 py-2 text-sm"
              >
                <option value="">Select team…</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Away Team</label>
              <select
                value={awayTeamId}
                onChange={e => setAwayTeamId(e.target.value)}
                className="w-full rounded-lg bg-[#0D0D0D] border border-[#2A2A2A] text-white px-3 py-2 text-sm"
              >
                <option value="">Select team…</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Match Date &amp; Time (optional)</label>
              <input
                type="datetime-local"
                value={matchDate}
                onChange={e => setMatchDate(e.target.value)}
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

function Section({ title, matches }) {
  return (
    <section>
      <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-gray-500">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map(m => <MatchCard key={m.id} match={m} />)}
      </div>
    </section>
  )
}

function MatchCard({ match }) {
  const home = match.home_team ?? { name: '?', color: '#555' }
  const away = match.away_team ?? { name: '?', color: '#555' }
  const isLive = match.status === 'live'

  return (
    <div className="rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <TeamName team={home} />
        <div className="text-center">
          <div className="text-2xl font-extrabold text-white tabular-nums">
            {match.score_home ?? 0} — {match.score_away ?? 0}
          </div>
          {isLive && (
            <div className="flex items-center justify-center gap-1 mt-1">
              <span className="h-2 w-2 rounded-full bg-[#FF3B3B] animate-pulse-live inline-block" />
              <span className="text-xs font-bold text-[#FF3B3B]">LIVE</span>
            </div>
          )}
        </div>
        <TeamName team={away} right />
      </div>
      {match.match_date && (
        <p className="text-xs text-gray-500 text-center">
          {new Date(match.match_date).toLocaleString()}
        </p>
      )}
      <div className="flex items-center justify-between">
        <StatusBadge status={match.status} />
        <div className="flex gap-2">
          <a
            href={`/admin?matchId=${match.id}`}
            className="rounded bg-[#2A2A2A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#333] transition-colors"
          >
            Admin
          </a>
          <a
            href={`/overlay?matchId=${match.id}`}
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
      <span className="h-3 w-3 rounded-sm flex-shrink-0" style={{ backgroundColor: team.color }} />
      <span className="text-sm font-semibold text-white max-w-[80px] truncate">{team.name}</span>
    </div>
  )
}
