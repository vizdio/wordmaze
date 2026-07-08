export function getUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10)
}

export function getPreviousDateKey(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}
