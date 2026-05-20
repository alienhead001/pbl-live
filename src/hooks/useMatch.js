import { useEffect, useState } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from '../lib/firebase'

export function useMatch(matchId) {
  const [match, setMatch] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!matchId) {
      setLoading(false)
      return
    }
    const matchRef = ref(db, `matches/${matchId}`)
    const unsub = onValue(
      matchRef,
      (snapshot) => {
        setMatch(snapshot.val())
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      }
    )
    return () => unsub()
  }, [matchId])

  return { match, loading, error }
}
