import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMatch } from '../hooks/useMatch'
import { useTeams } from '../hooks/useTeams'
import ScoreboardBar from '../components/overlay/ScoreboardBar'
import GoalAlert from '../components/overlay/GoalAlert'
import CardAlert from '../components/overlay/CardAlert'
import PlayerRatingsPanel from '../components/overlay/PlayerRatingsPanel'

export default function Overlay() {
  const [searchParams] = useSearchParams()
  const matchId = searchParams.get('matchId')
  const { match, loading } = useMatch(matchId)
  const { teams } = useTeams()

  // Set 1920px viewport for OBS and transparent body
  useEffect(() => {
    const existing = document.querySelector('meta[name="viewport"]')
    if (existing) existing.setAttribute('content', 'width=1920')
    document.body.style.background = 'transparent'
    document.documentElement.style.background = 'transparent'
    document.getElementById('root').style.background = 'transparent'
    return () => {
      if (existing) existing.setAttribute('content', 'width=device-width, initial-scale=1.0')
      document.body.style.background = ''
      document.documentElement.style.background = ''
    }
  }, [])

  if (!matchId || loading || !match) return null

  const homeTeam = teams[match.homeTeamId] ?? { name: 'Home', color: '#888', players: {} }
  const awayTeam = teams[match.awayTeamId] ?? { name: 'Away', color: '#888', players: {} }

  return (
    <div className="relative w-full h-screen" style={{ background: 'transparent' }}>
      <ScoreboardBar match={match} homeTeam={homeTeam} awayTeam={awayTeam} />

      <GoalAlert
        events={match.events}
        score={match.score}
        teams={teams}
        matchHomeTeamId={match.homeTeamId}
      />

      <CardAlert events={match.events} teams={teams} />

      {match.showRatingsPanel && (
        <PlayerRatingsPanel playerRatings={match.playerRatings} teams={teams} />
      )}
    </div>
  )
}
