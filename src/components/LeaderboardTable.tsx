interface LeaderboardEntry {
  userId: string
  displayName: string
  timeMs: number
}

interface LeaderboardTableProps {
  entries: LeaderboardEntry[]
}

function formatMs(timeMs: number): string {
  const totalSeconds = Math.floor(timeMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const hundredths = Math.floor((timeMs % 1000) / 10)
  return `${minutes}:${seconds.toString().padStart(2, '0')}.${hundredths
    .toString()
    .padStart(2, '0')}`
}

export function LeaderboardTable({ entries }: LeaderboardTableProps) {
  return (
    <section className="panel leaderboard-panel">
      <h2>Daily Leaderboard</h2>
      {entries.length === 0 ? (
        <p className="notice">No times recorded yet for today.</p>
      ) : (
        <ol className="leaderboard">
          {entries.map((entry) => (
            <li key={entry.userId}>
              <span>{entry.displayName}</span>
              <strong>{formatMs(entry.timeMs)}</strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
