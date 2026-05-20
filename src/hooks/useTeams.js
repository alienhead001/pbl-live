import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

function buildTeamsMap(teamsData) {
  const map = {}
  teamsData.forEach(team => {
    const players = {}
    team.players?.forEach(p => { players[p.id] = p })
    map[team.id] = { ...team, players }
  })
  return map
}

export function useTeams() {
  const [teams, setTeams] = useState({})
  const [loading, setLoading] = useState(true)

  const fetchTeams = useCallback(async () => {
    const { data } = await supabase
      .from('teams')
      .select('*, players(*)')
      .order('created_at')
    if (data) setTeams(buildTeamsMap(data))
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchTeams()
    const channel = supabase.channel('teams-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'teams' }, fetchTeams)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, fetchTeams)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [fetchTeams])

  return { teams, loading }
}
