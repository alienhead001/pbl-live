export default function StatusBadge({ status }) {
  const map = {
    live: { label: 'LIVE', bg: 'bg-[#FF3B3B]', text: 'text-white' },
    upcoming: { label: 'UPCOMING', bg: 'bg-[#2A2A2A]', text: 'text-gray-400' },
    finished: { label: 'FINISHED', bg: 'bg-[#2A2A2A]', text: 'text-gray-500' },
  }
  const { label, bg, text } = map[status] ?? map.upcoming
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold tracking-wider ${bg} ${text}`}>
      {label}
    </span>
  )
}
