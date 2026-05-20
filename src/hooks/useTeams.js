import { useEffect, useState } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from '../lib/firebase'

export function useTeams() {
  const [teams, setTeams] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const teamsRef = ref(db, 'teams')
    const unsub = onValue(teamsRef, (snapshot) => {
      setTeams(snapshot.val() ?? {})
      setLoading(false)
    })
    return () => unsub()
  }, [])

  return { teams, loading }
}
