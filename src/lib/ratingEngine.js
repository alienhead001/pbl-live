const DELTAS = {
  goal: 1.5,
  assist: 1.0,
  shot_on_target: 0.2,
  key_pass: 0.2,
  tackle: 0.15,
  interception: 0.15,
  shot_off_target: -0.05,
  foul: -0.1,
  missed_chance: -0.4,
  yellow_card: -0.5,
  red_card: -1.5,
}

export function applyEvent(currentRating = 6.0, eventType) {
  const delta = DELTAS[eventType] ?? 0
  const raw = currentRating + delta
  return Math.round(Math.min(10.0, Math.max(1.0, raw)) * 10) / 10
}

export function getRatingColor(rating) {
  if (rating > 7.5) return '#60a5fa'
  if (rating >= 6.5) return '#4ade80'
  return '#9ca3af'
}

export function getRatingBadgeClass(rating) {
  if (rating > 7.5) return 'text-blue-400'
  if (rating >= 6.5) return 'text-green-400'
  return 'text-gray-400'
}

export function getRatingArrow(prev, curr) {
  if (curr > prev) return '⬆'
  if (curr < prev) return '⬇'
  return '—'
}

export const STAT_KEYS = [
  'goals', 'assists', 'yellowCards', 'redCards',
  'shotsOnTarget', 'shotsOffTarget', 'keyPasses',
  'tackles', 'interceptions', 'foulsCommitted', 'missedChances',
]

export const EVENT_TO_STAT = {
  goal: 'goals',
  assist: 'assists',
  yellow_card: 'yellowCards',
  red_card: 'redCards',
  shot_on_target: 'shotsOnTarget',
  shot_off_target: 'shotsOffTarget',
  key_pass: 'keyPasses',
  tackle: 'tackles',
  interception: 'interceptions',
  foul: 'foulsCommitted',
  missed_chance: 'missedChances',
}

export function emptyStats() {
  return Object.fromEntries(STAT_KEYS.map(k => [k, 0]))
}
