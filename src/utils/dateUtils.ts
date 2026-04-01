export function nowISO(): string {
  return new Date().toISOString()
}

export function formatEntryTitle(energyLevel: number, colorHex: string, timestamp: string): string {
  const date = new Date(timestamp)
  const formatted = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  return `Energy ${energyLevel} — ${colorHex} — ${formatted}`
}
