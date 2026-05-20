import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

function buildMatchShape(matchRow, eventsRows, ratingsRows) {
  const events = {}
  eventsRows?.forEach(e => {
    events[e.id] = {
      ...e,
      teamId: e.team_id,
      playerId: e.player_id,
      playerName: e.player_name,
      timestamp: new Date(e.created_at).getTime(),
    }
  })

  const playerRatings = {}
  ratingsRows?.forEach(r => {
    playerRatings[r.player_id] = {
      name: r.name,
      teamId: r.team_id,
      rating: parseFloat(r.rating),
      stats: {
        goals: r.goals, assists: r.assists,
        yellowCards: r.yellow_cards, redCards: r.red_cards,
        shotsOnTarget: r.shots_on_target, shotsOffTarget: r.shots_off_target,
        keyPasses: r.key_passes, tackles: r.tackles,
        interceptions: r.interceptions, foulsCommitted: r.fouls_committed,
        missedChances: r.missed_chances,
      },
    }
  })

  return {
    ...matchRow,
    homeTeamId: matchRow.home_team_id,
    awayTeamId: matchRow.away_team_id,
    score: { home: matchRow.score_home, away: matchRow.score_away },
    showRatingsPanel: matchRow.show_ratings_panel,
    events,
    playerRatings,
  }
}

export function useMatch(matchId) {
  const [match, setMatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchMatch = useCallback(async () => {
    if (!matchId) return
    const [matchRes, eventsRes, ratingsRes] = await Promise.all([
      supabase.from('matches').select('*').eq('id', matchId).single(),
      supabase.from('match_events').select('*').eq('match_id', matchId).order('created_at'),
      supabase.from('player_ratings').select('*').eq('match_id', matchId),
    ])
    if (matchRes.error) { setError(matchRes.error.message); setLoading(false); return }
    setMatch(buildMatchShape(matchRes.data, eventsRes.data ?? [], ratingsRes.data ?? []))
    setLoading(false)
  }, [matchId])

  useEffect(() => {
    if (!matchId) { setLoading(false); return }
    fetchMatch()
    const channel = supabase.channel(`match-${matchId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches', filter: `id=eq.${matchId}` }, fetchMatch)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'match_events', filter: `match_id=eq.${matchId}` }, fetchMatch)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'player_ratings', filter: `match_id=eq.${matchId}` }, fetchMatch)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [matchId, fetchMatch])

  return { match, loading, error }
}
